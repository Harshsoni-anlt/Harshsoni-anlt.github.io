#!/usr/bin/env python3
"""The acceptance gate for a day's collected rows. Standard library only, no network.

  python3 scripts/daily/merge_check.py DATE --dir DIR            merge DIR/DATE.<collector>.json into DIR/DATE.json
  python3 scripts/daily/merge_check.py DATE --dir DIR --scan PATH [PATH...]
  python3 scripts/daily/merge_check.py --selftest

Merge: every row must have the required fields, a known section and an http(s) link, and no blocked word; the first
collector to file a link keeps it. Scan: fails if any file under PATH carries the link or title of a row that is not checked.
Exit codes: 0 = clean. 1 = ran, and a row was rejected or the scan found a leak. 2 = did not run (bad arguments,
no shard for the date, unreadable file, crash), so a failed collection can never overwrite a good day.
"""
import glob, hashlib, json, os, re, sys

SECTIONS = {"new_ai", "good_bad", "github", "tech"}
REQUIRED = ("section", "title", "url", "source")
# Words and two-word phrases no row may carry, held as SHA-256 digests of the lower-case text so this file does not
# print them. A row's text is lower-cased and split into runs of letters and digits; each word, and each pair of
# neighbouring words, is hashed and looked up.
BLOCKED_SHA256 = {
    "0b9ee0b94db97ea7ab2e42fc62201d578475434f855b5645db5b5cf279c2bff0",
    "2bf9f68f93f0dd7d21f918919c49644512f4bf7d3c79ff9222662caadbf92f48",
    "359b825efc74969d697fbb2be06a74b2b6c43a73ea49817213edf3407eb2f070",
    "4bba6306ccd09e984651d9f9b131192cdfe5ef0d997c4ca003d9458e4dfc397c",
    "84aa3f0adea173220e5a2b88c0b0c792fb78ea5cbbd70568253bccf3183ed04b",
    "90d49ff35eb8dfd8c6fefe7beb908c998efd5fd55a22e4778dacdc3308fcf73c",
}


def blocked(text, digests=BLOCKED_SHA256):
    """True if a word, or a pair of neighbouring words, of the text has a listed digest."""
    words = re.findall(r"[a-z0-9]+", text.lower())
    return any(hashlib.sha256(g.encode()).hexdigest() in digests for g in words + [f"{a} {b}" for a, b in zip(words, words[1:])])


def problems(item):
    """Why a row is rejected; an empty list means it passes."""
    out = [f"missing {k}" for k in REQUIRED if not str(item.get(k, "")).strip()]
    if item.get("section") not in SECTIONS:
        out.append(f"bad section {item.get('section')!r}")
    if not str(item.get("url", "")).startswith(("http://", "https://")):
        out.append("url is not http(s)")
    if blocked(" ".join(str(item.get(k, "")) for k in ("title", "url", "source", "hook", "why"))):
        out.append("carries a blocked word")
    return out


def is_checked(item):
    """Only a row explicitly marked checked may be published. A missing or odd value counts as not checked."""
    return item.get("checked") is True


def scan(date, directory, paths):
    """Leaks: (file, reason) for any unchecked row of the day found under paths. A missing path is a leak."""
    items = json.load(open(os.path.join(directory, f"{date}.json"), encoding="utf-8"))["items"]
    needles = [(n, it["title"][:50]) for it in items if not is_checked(it) for n in (it["url"], it["title"]) if n]
    files = []
    for p in paths:
        files += [os.path.join(r, f) for r, _, fs in os.walk(p) for f in fs] if os.path.isdir(p) else [p]
    leaks = [(p, "nothing to scan here") for p in paths if not os.path.exists(p)]
    for f in files:
        try:
            text = open(f, encoding="utf-8", errors="ignore").read()
        except OSError:
            continue
        leaks += [(f, f"unchecked row: {label}") for n, label in needles if n in text or json.dumps(n)[1:-1] in text]
    return sorted(set(leaks))


def merge(date, directory):
    """(rows, rejected) from every DATE.<collector>.json in the directory; also written to DATE.json."""
    shards = sorted(glob.glob(os.path.join(directory, f"{date}.*.json")))
    if not shards:
        raise FileNotFoundError(f"no shards {date}.<collector>.json in {directory}")
    items, rejected, seen = [], [], set()
    for path in shards:
        collector = os.path.basename(path).split(".")[1]
        data = json.load(open(path, encoding="utf-8"))
        for it in data.get("items", []) if isinstance(data, dict) else data:
            why = problems(it)
            if why:
                rejected.append((collector, it.get("title", "?"), why))
            elif it["url"] not in seen:
                seen.add(it["url"])
                items.append({"checked": False, **it, "by": collector})
    json.dump({"date": date, "items": items}, open(os.path.join(directory, f"{date}.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    return items, rejected


def selftest():
    import tempfile
    good = {"section": "github", "title": "first unchecked row", "url": "https://example.com/a", "source": "s"}
    assert problems(good) == []
    assert problems({**good, "section": "x"}) and problems({**good, "url": "ftp://x"}) and problems({**good, "source": " "})
    # Blocked words: two listed ones by name, and the mechanism with a decoy set.
    assert len(BLOCKED_SHA256) == 6 and all(re.fullmatch(r"[0-9a-f]{64}", d) for d in BLOCKED_SHA256)
    assert problems({**good, "title": "Kyndryl signs a cloud deal"}) == ["carries a blocked word"]
    assert problems({**good, "url": "https://example.com/2026/hindustan-petroleum-results"}) == ["carries a blocked word"]
    assert not blocked("Uploads double at an HCL lab") and not blocked("Foundation models for HCL Tech")
    decoy = {hashlib.sha256(b"qzvdecoy").hexdigest(), hashlib.sha256(b"plum orchard").hexdigest()}
    for t in ("QZVDECOY raises $5M", "qzvdecoy's results", "https://x.org/2026/12/17/qzvdecoy-quarterly/", "A Plum-Orchard tour"):
        assert blocked(t, decoy) and not blocked(t), t
    assert not blocked("qzvdecoyx raises $5M", decoy) and not blocked("plum and orchard", decoy)   # whole words, neighbours only
    d = tempfile.mkdtemp()
    json.dump({"items": [good, {**good, "title": ""}]}, open(f"{d}/2000-01-01.a.json", "w"))
    json.dump([good, {**good, "title": "second checked row", "url": "https://example.com/b", "checked": True}], open(f"{d}/2000-01-01.b.json", "w"))
    items, rejected = merge("2000-01-01", d)
    assert len(items) == 2 and len(rejected) == 1 and items[0]["checked"] is False
    again, _ = merge("2000-01-01", d)                                  # a second run must not read its own output
    assert [(i["by"], i["url"]) for i in again] == [(i["by"], i["url"]) for i in items]
    assert sorted(os.listdir(d)) == ["2000-01-01.a.json", "2000-01-01.b.json", "2000-01-01.json"]
    assert is_checked({**good, "checked": True}) and not is_checked(good) and not is_checked({**good, "checked": "true"})
    json.dump({"items": [items[1]]}, open(f"{d}/clean.json", "w"))
    assert scan("2000-01-01", d, [f"{d}/clean.json"]) == []            # only the checked row: clean
    assert scan("2000-01-01", d, [f"{d}/2000-01-01.json"])             # the full file carries the unchecked row
    assert scan("2000-01-01", d, [f"{d}/nope"]) == [(f"{d}/nope", "nothing to scan here")]
    try:
        merge("1999-01-01", d); raise AssertionError("a date with no shards must not merge")
    except FileNotFoundError:
        pass
    print("selftest ok")


def main():
    if "--selftest" in sys.argv:
        selftest(); sys.exit(0)
    if len(sys.argv) < 4 or sys.argv[1].startswith("-") or "--dir" not in sys.argv:
        print(__doc__); sys.exit(2)
    date, directory = sys.argv[1], sys.argv[sys.argv.index("--dir") + 1]
    if "--scan" in sys.argv:
        leaks = scan(date, directory, [a for a in sys.argv[sys.argv.index("--scan") + 1:] if not a.startswith("--")])
        for f, why in leaks:
            print(f"LEAK {f}: {why}")
        print(f"scan: {'FAIL, ' + str(len(leaks)) + ' leaks' if leaks else 'clean'}")
        sys.exit(1 if leaks else 0)
    items, rejected = merge(date, directory)
    print(f"{date}: {len(items)} rows merged ({sum(map(is_checked, items))} checked), {len(rejected)} rejected")
    for collector, _, why in rejected:          # by reason only: a refused row's title is not printed
        print(f"  REJECTED [{collector}]: {'; '.join(why)}")
    sys.exit(1 if rejected else 0)


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except Exception as e:  # a crash must not look like "ran and found problems"
        print(f"merge_check crashed: {type(e).__name__}: {e}", file=sys.stderr)
        sys.exit(2)
