#!/usr/bin/env python3
"""The acceptance gate for a day's collected rows. Standard library only, no network.

  python3 scripts/daily/merge_check.py DATE --dir DIR            merge DIR/DATE.<collector>.json into DIR/DATE.json
  python3 scripts/daily/merge_check.py DATE --dir DIR --scan PATH [PATH...]
  python3 scripts/daily/merge_check.py --selftest

Merge: every row must have the required fields, a known section and an http(s) link; the first collector
to file a link keeps it. Scan: fails if any file under PATH carries the link or title of a row that is not checked.
Exit codes: 0 = clean. 1 = ran, and a row was rejected or the scan found a leak. 2 = did not run (bad arguments,
no shard for the date, unreadable file, crash), so a failed collection can never overwrite a good day.
"""
import glob, json, os, sys

SECTIONS = {"new_ai", "good_bad", "github", "tech"}
REQUIRED = ("section", "title", "url", "source")


def problems(item):
    """Why a row is rejected; an empty list means it passes."""
    out = [f"missing {k}" for k in REQUIRED if not str(item.get(k, "")).strip()]
    if item.get("section") not in SECTIONS:
        out.append(f"bad section {item.get('section')!r}")
    if not str(item.get("url", "")).startswith(("http://", "https://")):
        out.append("url is not http(s)")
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
    for collector, title, why in rejected:
        print(f"  REJECTED [{collector}] {title[:60]}: {'; '.join(why)}")
    sys.exit(1 if rejected else 0)


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except Exception as e:  # a crash must not look like "ran and found problems"
        print(f"merge_check crashed: {type(e).__name__}: {e}", file=sys.stderr)
        sys.exit(2)
