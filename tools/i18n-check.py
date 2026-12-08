#!/usr/bin/env python3
"""
PureSmile i18n — integrity check (runs without a browser).

Verifies
  * fr/en/ar share exactly the same keys (and cover every annotated key),
  * inline markup signature (<br>, <span class=…>, <strong>) is identical
    across languages, so the gold-gradient words keep their styling,
  * placeholders ({name}, {date}…) match across languages,
  * markup is balanced and no raw & / unescaped < slipped in,
  * every data-i18n / data-i18n-attr key used in index.html and every
    t('…') key used in script.js exists in the dictionaries.

Run:  python3 tools/i18n-check.py
Exit code 0 = everything consistent.
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANG_DIR = ROOT / "i18n" / "languages"
LANGS = ["fr", "en", "ar"]
HTML = ROOT / "index.html"
JS = ROOT / "script.js"

TAG_RE = re.compile(r"<(/?)([A-Za-z0-9]+)")
PH_RE = re.compile(r"\{(\w+)\}")
VOID = {"br", "img", "input", "meta", "link", "hr", "source", "area", "base",
        "col", "embed", "param", "track", "wbr"}


def load(lang):
    return json.loads((LANG_DIR / f"{lang}.json").read_text(encoding="utf-8"))


def markup_signature(value):
    return [("/" if closing else "") + tag.lower() for closing, tag in TAG_RE.findall(value)]


def placeholders(value):
    return sorted(PH_RE.findall(value))


def used_keys():
    html = HTML.read_text(encoding="utf-8")
    keys = set()
    for m in re.finditer(r'data-i18n="([^"]+)"', html):
        keys.add(m.group(1))
    for m in re.finditer(r'data-i18n-attr="([^"]+)"', html):
        for pair in m.group(1).split(","):
            keys.add(pair.split(":", 1)[1].strip())
    js = JS.read_text(encoding="utf-8")
    for m in re.finditer(r"\bt\('([^']+)'", js):
        keys.add(m.group(1))
    for m in re.finditer(r't\(`([^`$]+)`', js):
        keys.add(m.group(1))
    # data objects store keys as bare strings ("svc.blanchiment.title")
    for m in re.finditer(r'"((?:svc|quiz|doc)\.[a-z0-9.]+)"', js):
        keys.add(m.group(1))
    return keys


def check_balance(value):
    stack, problems = [], []
    for closing, tag in TAG_RE.findall(value):
        tag = tag.lower()
        if tag in VOID:
            continue
        if closing:
            if not stack or stack[-1] != tag:
                problems.append(f"unbalanced </{tag}>")
                return problems
            stack.pop()
        else:
            stack.append(tag)
    if stack:
        problems.append(f"unclosed {stack}")
    return problems


def main():
    errors, warnings = [], []
    dicts = {lang: load(lang) for lang in LANGS}
    reference = dicts["fr"]

    for lang in LANGS[1:]:
        missing = sorted(set(reference) - set(dicts[lang]))
        extra = sorted(set(dicts[lang]) - set(reference))
        if missing:
            errors.append(f"{lang}: {len(missing)} missing keys -> {missing[:6]}")
        if extra:
            errors.append(f"{lang}: {len(extra)} keys absent from fr -> {extra[:6]}")

    for key, fr_value in reference.items():
        sig = markup_signature(fr_value)
        ph = placeholders(fr_value)
        for problem in check_balance(fr_value):
            errors.append(f"fr:{key}: {problem}")
        if re.search(r"&(?!(amp|lt|gt|quot|apos|#\d+);)", fr_value) and TAG_RE.search(fr_value):
            warnings.append(f"fr:{key}: raw '&' next to markup (use &amp; for strict HTML)")
        for lang in LANGS[1:]:
            value = dicts[lang].get(key)
            if value is None:
                continue
            if markup_signature(value) != sig:
                errors.append(f"{lang}:{key}: markup differs from fr -> {markup_signature(value)} != {sig}")
            if placeholders(value) != ph:
                errors.append(f"{lang}:{key}: placeholders {placeholders(value)} != {ph}")
            for problem in check_balance(value):
                errors.append(f"{lang}:{key}: {problem}")
            if not value.strip():
                errors.append(f"{lang}:{key}: empty translation")

    keys = used_keys()
    unknown = sorted(k for k in keys if k not in reference)
    if unknown:
        errors.append(f"{len(unknown)} keys used in the sources but missing from fr.json -> {unknown[:8]}")
    unused = sorted(k for k in reference if k not in keys and not k.startswith("js.lang.names."))
    if unused:
        warnings.append(f"{len(unused)} dictionary keys never referenced -> {unused[:8]}")

    print(f"keys: {len(reference)} (fr) · checked {len(keys)} references in index.html + script.js")
    for w in warnings:
        print("warning:", w)
    for e in errors:
        print("error:", e)
    print("OK — dictionaries are consistent" if not errors else f"FAILED — {len(errors)} error(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
