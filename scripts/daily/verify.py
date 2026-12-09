#!/usr/bin/env python3
"""Decide whether a collected row may be marked checked. No model, no network: the same input gives the same answer.

The collector never marks its own rows. A row is checked only if all of these hold (the third applies only to a
row that carries a model-written hook or why; the daily collector publishes neither):
  1. its own page was fetched in this run and answered with real text;
  2. its title is that page's own headline (so the text is the article, not a consent wall or an error page);
  3. every number and every proper name in the hook and in the why occurs in the part of the page the model was
     shown, the title or the collector's own factual note (stars today, latest release).
A row that fails is dropped, never rewritten. This catches a figure or a name the page never had and a summary
attached to the wrong item.

This is a token check, not a fact check. All of these pass it: a negation dropped or added, a true number attached
to the wrong thing, "billion" for "million", a name that is on the page but not what the sentence says about it.
The headline match is approximate. Whether a sentence is true is not tested anywhere; the page says so to the reader.

  python3 scripts/daily/verify.py --selftest
"""
import re, sys

MIN_PAGE_CHARS = 400
# Ordinary words that open a sentence with a capital; any other capitalised opener is treated as a name.
OPENERS = set("""a an the this that these those it its they their there here he she we what when where why how who which
if in on at by for from to of as and but or so yet with without after before during since until while once now then
no not nor all any both each every few many more most much some such one two three new early late last next first
also still only even just however meanwhile instead although though because unless whether can could may might must
should would will do does did is are was were has have had being""".split())
_words = lambda s: re.findall(r"[a-z0-9]+", s.lower())


def is_headline(title, page, repo=False):
    """True if the page carries this title: as a run of the same words, or (for small edits) nearly all of them."""
    if repo:  # a repository page: its owner/name is its headline
        return title.lower() in _tokens(page)
    t, p = _words(title), _words(page)
    if not t:
        return False
    if " ".join(t) in " ".join(p):
        return True
    have = set(p)
    long = [w for w in t if len(w) > 3]
    return len(long) >= 4 and sum(w in have for w in long) / len(long) >= 0.9


_TOKEN = re.compile(r"[A-Za-z0-9]+(?:[.\-/'][A-Za-z0-9]+)*")
_clean = lambda s: re.sub(r"(?<=\d),(?=\d)", "", s).replace("\u2019", "'")


def _tokens(text):
    """Whole tokens of the text, lower-cased, plus the pieces of compound ones (acme/orbit, GPT-5, v1.3.1)."""
    out = set()
    for t in _TOKEN.findall(_clean(text).lower()):
        t = t.removesuffix("'s")
        out.add(t)
        out.update(x for x in re.split(r"[\-/']", t) if x)
    return out


def unsupported(sentence, shown):
    """Numbers and proper names in the sentence that are not whole tokens of the shown text.

    Whole tokens, so "5" is not supported by "54.5" and "Open" is not supported by "OpenAI"."""
    have = _tokens(shown)
    sentence = _clean(sentence)
    missing = set()
    for m in _TOKEN.finditer(sentence):
        t = m.group(0).removesuffix("'s")
        first = m.start() == 0 or re.search(r"[.!?:]\s+$", sentence[:m.start()])
        number = any(c.isdigit() for c in t)
        # a proper name: capitalised and not opening a sentence, or with a capital after its first letter (OpenAI, GPU)
        name = (t[0].isupper() and len(t) > 2 and not (first and t.lower() in OPENERS)) or any(c.isupper() for c in t[1:])
        if (number or name) and t.lower() not in have:
            missing.add(t)
    return sorted(missing)


def reasons(row, page, note="", shown=None):
    """Why this row may not be marked checked; an empty list means it may.

    page: the whole fetched page, for the headline. shown: the part the model was given, for numbers and names
    (so a name lifted from a related link further down the page does not count). Defaults to the page."""
    out = []
    if len(page) < MIN_PAGE_CHARS:
        return ["its page was not read in this run"]
    if not is_headline(row["title"], page, repo=row["section"] == "github"):
        out.append("the title is not the page's headline")
    shown = " ".join((page if shown is None else shown, row["title"], row["source"], note))
    for field in ("hook", "why"):                       # only rows that carry model-written text; the collector's do not
        if not row.get(field):
            continue
        missing = unsupported(row[field], shown)
        if missing:
            out.append(f"{field} has {', '.join(missing[:4])}, which the page does not")
    return out


def selftest():
    page = ("Acme Labs ships Orbit 2, a small model. " * 3 + "Acme Labs said on Tuesday that Orbit 2 scores 54.5 on the public benchmark, "
            "costs 1,200 dollars a month and runs on one GPU. OpenAI was not involved. " + "More text follows here. " * 20)
    row = {"section": "new_ai", "title": "Acme Labs ships Orbit 2, a small model", "source": "Acme",
           "hook": "Acme Labs says Orbit 2 scores 54.5 on the public benchmark and costs 1,200 dollars a month.",
           "why": "Small models that run on one GPU change how agent systems are costed."}
    assert reasons(row, page) == []
    assert reasons(row, "short") == ["its page was not read in this run"]
    assert reasons(row, "We value your privacy. Accept cookies to continue. " * 20) != []          # a consent wall
    assert reasons({**row, "title": "A different story entirely about something else"}, page) == ["the title is not the page's headline"]
    assert reasons({**row, "hook": row["hook"].replace("54.5", "71")}, page) == ["hook has 71, which the page does not"]
    assert reasons({**row, "hook": "Acme Labs and Globex say Orbit 2 scores 54.5 on the public benchmark."}, page) == ["hook has Globex, which the page does not"]
    assert reasons({**row, "why": "It matters because NVIDIA chips cost less than 9 dollars."}, page) == ["why has 9, NVIDIA, which the page does not"]
    assert reasons({**row, "hook": "Acme Labs says Orbit 2 scores 5 on the public benchmark."}, page) == ["hook has 5, which the page does not"]   # 5 is not 54.5
    assert reasons({**row, "hook": "Acme Labs says Orbit scores 54 on the public benchmark."}, page) == ["hook has 54, which the page does not"]
    assert reasons({**row, "why": "These models from Acme Labs's team change the cost of agents."}, page) == []
    # "Open" is not supported by "OpenAI"; an unlisted capitalised opener that the page lacks is dropped, by design
    assert reasons({**row, "why": "Open models from Acme Labs's team change the cost of agents."}, page) == ["why has Open, which the page does not"]
    assert reasons({**row, "why": "OpenAI was not part of this release."}, page) == []                # sentence-initial name, present
    assert reasons({**row, "why": "DeepMind may respond soon to this release."}, page) != []          # sentence-initial name, absent
    assert reasons({**row, "hook": "Tesla says Orbit 2 scores 54.5 on the public benchmark, far more than before."}, page) == ["hook has Tesla, which the page does not"]
    assert reasons({**row, "why": "However small it looks, one GPU is enough for Orbit 2 to run."}, page) == []   # an ordinary opener
    assert reasons(row, page, shown=page[:100]) != [] and reasons(row, page, shown=page) == []        # only what the model was shown counts
    assert is_headline("Acme Labs ships Orbit 2: a small model", page)                                # punctuation differs
    assert is_headline("Acme Labs ships Orbit 2, a small model today", "Acme Labs ships the Orbit 2 small model today " * 9)  # words moved
    assert is_headline("o/r", "<repo> o/r readme", repo=True) and not is_headline("o/r", "another/repo", repo=True)
    assert reasons({**row, "section": "github", "title": "acme/orbit", "hook": "A small model runner with 344 new stars and release v1.3.1."},
                   page + " acme/orbit", note="Trending on GitHub today with 344 new stars. Latest release v1.3.1 was published on 2026-12-08.") == []
    bare = {k: row[k] for k in ("section", "title", "source")}
    assert reasons(bare, page) == [] and reasons({**bare, "title": "Another story"}, page) == ["the title is not the page's headline"]
    print("selftest ok")


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        selftest()
    else:
        print(__doc__); sys.exit(2)
