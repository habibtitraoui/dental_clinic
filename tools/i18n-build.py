#!/usr/bin/env python3
"""
PureSmile i18n — bundle the JSON dictionaries into i18n/dictionaries.js

i18n/languages/{fr,en,ar}.json are the editable source of truth.
This tool merges them into a single synchronous file that index.html loads
before script.js, so:

  * the first paint is already in the visitor's language (no key flash),
  * parse-time renders in script.js (quiz, booking form) have strings,
  * the site also works when opened directly from disk (file://).

Run after editing any i18n/languages/*.json:
    python3 tools/i18n-build.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANG_DIR = ROOT / "i18n" / "languages"
OUT = ROOT / "i18n" / "dictionaries.js"
LANGS = ["fr", "en", "ar"]


def main():
    data = {}
    keys_by_lang = {}
    for lang in LANGS:
        path = LANG_DIR / f"{lang}.json"
        data[lang] = json.loads(path.read_text(encoding="utf-8"))
        keys_by_lang[lang] = set(data[lang])

    reference = keys_by_lang["fr"]
    problems = []
    for lang in LANGS:
        missing = sorted(reference - keys_by_lang[lang])
        extra = sorted(keys_by_lang[lang] - reference)
        if missing:
            problems.append(f"{lang}: {len(missing)} missing -> {missing[:8]}")
        if extra:
            problems.append(f"{lang}: {len(extra)} unknown -> {extra[:8]}")
    for p in problems:
        print("!! " + p)

    body = json.dumps(data, ensure_ascii=False, indent=0, sort_keys=False)
    header = (
        "/* ============================================================\n"
        "   PureSmile — bundled dictionaries (GENERATED FILE)\n"
        "   Source: i18n/languages/{fr,en,ar}.json\n"
        "   Rebuild: python3 tools/i18n-build.py\n"
        "   ============================================================ */\n"
    )
    OUT.write_text(header + "window.__I18N_DICTIONARIES__ = " + body + ";\n", encoding="utf-8")
    total = sum(len(v) for v in data.values())
    print(f"wrote {OUT.relative_to(ROOT)} — {len(LANGS)} languages, {len(reference)} keys each ({total} entries)")
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())
