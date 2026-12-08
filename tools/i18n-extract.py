#!/usr/bin/env python3
"""
PureSmile i18n — extract every translatable string and annotate the sources.

  index.html  -> every translatable text unit gets  data-i18n="<key>"
                 every translatable attribute gets    data-i18n-attr="<attr>:<key>,..."
  script.js   -> strings inside the data objects (servicesData, quizSteps,
                 quizResultCopy, doctorsData) become i18n keys, resolved
                 with t() where they are rendered

The French originals are written to i18n/source.json, which is the base for
i18n/fr.json (the runtime dictionary).  Keys are derived from the string
content (tag + slug), so they stay stable while translations are edited.

Run:  python3 tools/i18n-extract.py      (idempotent: re-running is a no-op)
"""
import json
import re
import subprocess
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML_PATH = ROOT / "index.html"
JS_PATH = ROOT / "script.js"
SOURCE_JSON = ROOT / "i18n" / "source.json"

TEXT_ATTRS = ("alt", "aria-label", "placeholder", "title")
META_ATTRS = ("content",)          # only on <meta>
ATOMIC_TAGS = {"title"}

MERGE_TAGS = {"p", "li", "h1", "h2", "h3", "h4", "h5", "h6", "a", "button",
              "span", "strong", "em", "b", "label", "option", "dt", "dd",
              "th", "td", "figcaption", "q", "small", "abbr", "cite"}
# Inline elements that may stay inside a merged sentence unit.  Icons
# (<i>, <svg>, <img>) are deliberately excluded: they are decorative and
# must not leak into translation values.
INLINE_TAGS = {"strong", "em", "b", "span", "a", "br", "small", "sup",
               "sub", "mark", "u", "abbr", "time", "code", "q", "cite", "wbr"}
DECORATIVE_TAGS = {"i", "svg", "img", "canvas", "iframe", "picture", "video"}
SELF_CLOSING = {"area", "base", "br", "col", "embed", "hr", "img", "input",
                "link", "meta", "param", "source", "track", "wbr"}

WS_RE = re.compile(r"\s+")
HAS_LETTER = re.compile(r"[A-Za-z\u00C0-\u024F\u0600-\u06FF]")
# at least two consecutive letters -> real words, not "#080d18"
HAS_WORD = re.compile(r"[A-Za-z\u00C0-\u024F\u0600-\u06FF]{2,}")
HAS_DECIMAL = re.compile(r"\d,\d")

# Brand assets are identical in every language
BRAND_SKIP = {
    "puresmile", "puresmile dental studio", "dental studio",
    "puresmile · dental studio · alger ·", "puresmile dental studio. tous droits réservés.",
}

TOKEN_RE = re.compile(
    r"(?P<comment><!--.*?-->)"
    r"|(?P<decl><![^>]*>)"
    r"|(?P<close></(?P<cname>[A-Za-z][-\w:]*)\s*>)"
    r"|(?P<open><(?P<oname>[A-Za-z][-\w:]*)(?P<attrs>(?:\s+[^\s=/>]+(?:\s*=\s*(?:\"[^\"]*\"|'[^']*'|[^\s>]+))?)*)\s*(?P<selfclose>/?)>)"
    r"|(?P<text>[^<]+)",
    re.S,
)
ATTR_RE = re.compile(r"""([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?""")


# --------------------------------------------------------------------- utils
def norm(text: str) -> str:
    return WS_RE.sub(" ", text).strip()


def slugify(text: str, max_words: int = 6, max_len: int = 46) -> str:
    t = re.sub(r"<[^>]+>", " ", text)
    t = t.replace("'", " ").replace("\u2019", " ").replace("«", " ").replace("»", " ")
    t = unicodedata.normalize("NFKD", t)
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")
    out = []
    for w in t.split("-"):
        if not w:
            continue
        out.append(w)
        if len(out) >= max_words or len("-".join(out)) >= max_len:
            break
    return ("-".join(out)[:max_len].rstrip("-")) or "label"


class Keyer:
    """Stable, deduplicated keys."""

    def __init__(self):
        self.by_text = {}
        self.used = {}
        self.table = {}

    def key_for(self, hint: str, text_fr: str) -> str:
        n = norm(text_fr)
        if n in self.by_text:
            return self.by_text[n]
        base = re.sub(r"-+", "-", hint).strip("-") or "text"
        key = base
        i = 1
        while key in self.used and norm(self.used[key]) != n:
            i += 1
            key = f"{base}-{i}"
        self.used[key] = text_fr
        self.by_text[n] = key
        self.table[key] = text_fr
        return key


# ------------------------------------------------------------------ parsing
def parse_attr_string(raw: str):
    out = []
    for m in ATTR_RE.finditer(raw):
        name = m.group(1)
        if m.group(2) is not None:
            out.append({"name": name, "value": m.group(2), "quote": '"'})
        elif m.group(3) is not None:
            out.append({"name": name, "value": m.group(3), "quote": "'"})
        elif m.group(4) is not None:
            out.append({"name": name, "value": m.group(4), "quote": '"'})
        else:
            out.append({"name": name, "value": None, "quote": '"'})
    return out


def build_tree(html: str):
    root = {"kind": "root", "tag": "#root", "children": [], "attrs": [], "raw_attrs": ""}
    stack = [root]
    for m in TOKEN_RE.finditer(html):
        if m.group("comment") or m.group("decl"):
            stack[-1]["children"].append({"kind": "comment", "raw": m.group(0),
                                          "children": [], "attrs": []})
        elif m.group("open"):
            tag = m.group("oname").lower()
            node = {
                "kind": "element", "tag": tag,
                "raw_attrs": m.group("attrs") or "",
                "attrs": parse_attr_string(m.group("attrs") or ""),
                "children": [],
                "selfclose": bool(m.group("selfclose")) or tag in SELF_CLOSING,
                "start": m.start(), "open_end": m.end(),
                "inner_end": m.end(),
                "tag_end": m.end() - (2 if m.group("selfclose") else 1),
                "annot": {},
            }
            stack[-1]["children"].append(node)
            if not node["selfclose"]:
                stack.append(node)
        elif m.group("close"):
            tag = m.group("cname").lower()
            for i in range(len(stack) - 1, 0, -1):
                if stack[i]["tag"] == tag:
                    stack[i]["inner_end"] = m.start()
                    del stack[i:]
                    break
        else:
            txt = m.group("text")
            stack[-1]["children"].append({"kind": "text", "text": txt, "raw": txt,
                                          "start": m.start(), "end": m.end(),
                                          "children": [], "attrs": []})
    return root


def text_of(node) -> str:
    """Concatenated raw inner source of a node."""
    if node["kind"] == "text":
        return node["text"]
    return "".join(c if isinstance(c, str) else "" for c in []) or ""


def inner_source(html: str, node) -> str:
    return html[node["open_end"]:node["inner_end"]]


# --------------------------------------------------------------- annotation
def annotate(html: str, root, keyer: Keyer):
    edits = []            # (position, text, order)
    attrs_seen = set()

    def attrs_of(node, extra_attrs):
        parts = []
        for a in extra_attrs:
            parts.append(f'{a["name"]}:{a["key"]}')
        return parts

    # ---------- pass A : attributes ----------
    def want_attr(node, name, value):
        if value is None or not norm(value):
            return False
        if norm(value).lower() in BRAND_SKIP:
            return False
        if not HAS_WORD.search(value):
            return False
        if name in TEXT_ATTRS:
            return True
        if name in META_ATTRS and node["tag"] == "meta":
            return True
        return False

    def walk_attrs(node):
        tagged = []
        for a in node.get("attrs", []):
            if want_attr(node, a["name"], a["value"]):
                key = keyer.key_for(f'{a["name"]}-{slugify(a["value"])}', a["value"])
                tagged.append((a["name"], key))
                a["key"] = key
        if tagged:
            node["annot"]["attr"] = ",".join(f"{n}:{k}" for n, k in tagged)
        for c in node.get("children", []):
            if c["kind"] == "element":
                walk_attrs(c)

    walk_attrs(root)

    # ---------- pass B : text units ----------
    def subtree_has_tagged_attr(node):
        for c in node.get("children", []):
            if c["kind"] != "element":
                continue
            if "attr" in c.get("annot", {}):
                return True
            if subtree_has_tagged_attr(c):
                return True
        return False

    def is_decorative(node):
        if node.get("tag") in DECORATIVE_TAGS:
            return True
        for a in node.get("attrs", []):
            if a["name"] == "aria-hidden" and a["value"] == "true":
                return True
        return False

    def make_key(node, text_src):
        plain = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", text_src))
        klass = ""
        for a in node.get("attrs", []):
            if a["name"] == "class" and a["value"]:
                klass = slugify(a["value"], max_words=1, max_len=14)
                break
        prefix = node["tag"]
        if prefix == "option":
            for a in node.get("attrs", []):
                if a["name"] == "value" and a["value"]:
                    return keyer.key_for(f"option-{a['value']}", norm(text_src))
        hint = f"{prefix}-{klass + '-' if klass and prefix in ('span', 'div') else ''}{slugify(text_src)}"
        return keyer.key_for(hint, norm(text_src))

    def walk_units(node):
        if node["kind"] == "element" and node["tag"] in ("script", "style"):
            return

        children = node.get("children", [])
        texts = [c for c in children if c["kind"] == "text" and c["text"].strip()]

        if node["kind"] == "element":
            # atomic elements -------------------------------------------------
            if node["tag"] in ATOMIC_TAGS and texts:
                src = inner_source(html, node)
                if HAS_LETTER.search(re.sub(r"<[^>]+>", "", src)):
                    node["annot"]["text"] = make_key(node, src)
                    return
            # whole-paragraph units -------------------------------------------
            elif texts and node["tag"] in MERGE_TAGS and not subtree_has_tagged_attr(node):
                blocky = [c for c in children
                          if c["kind"] == "element"
                          and (c["tag"] not in INLINE_TAGS or is_decorative(c))]
                if not blocky:
                    src = inner_source(html, node)
                    plain = re.sub(r"<[^>]+>", "", src)
                    if HAS_LETTER.search(plain) or HAS_DECIMAL.search(plain):
                        node["annot"]["text"] = make_key(node, src)
                        return

        for c in children:
            if c["kind"] == "text":
                t = c["text"]
                if not t.strip():
                    continue
                core = t.strip()
                if norm(core).lower() in BRAND_SKIP:
                    continue
                if HAS_LETTER.search(core) or HAS_DECIMAL.search(core):
                    key = keyer.key_for(f'{parent_tag(node)}-{slugify(core)}', core)
                    node_tag = node.get("tag", "div")
                    key = keyer.key_for(f'{node_tag}-{slugify(core)}', core)
                    c["annot"] = {"key": key}
            elif c["kind"] == "element":
                walk_units(c)

    def parent_tag(node):
        return node.get("tag", "div")

    walk_units(root)

    # ---------- emit edits ----------
    def collect(node):
        if node["kind"] == "element":
            a = node.get("annot", {})
            if a.get("text") or a.get("attr"):
                extra = ""
                if a.get("text"):
                    extra += f' data-i18n="{a["text"]}"'
                if a.get("attr"):
                    extra += f' data-i18n-attr="{a["attr"]}"'
                edits.append((node["tag_end"], extra, 0))
        for c in node.get("children", []):
            if c["kind"] == "text" and c.get("annot", {}).get("key"):
                t = c["text"]
                lead = t[:len(t) - len(t.lstrip())]
                trail = t[len(t.rstrip()):]
                core = t.strip()
                edits.append((c["start"] + len(lead), f'<span data-i18n="{c["annot"]["key"]}">', 0))
                edits.append((c["start"] + len(lead) + len(core), "</span>", 1))
            elif c["kind"] == "element":
                collect(c)

    collect(root)
    return edits


def apply_edits(html: str, edits) -> str:
    edits = sorted(edits, key=lambda e: (e[0], e[2]), reverse=True)
    out = html
    for pos, text, _order in edits:
        out = out[:pos] + text + out[pos:]
    return out


# --------------------------------------------------------------- JS strings
JS_BLOCKS = [
    ("servicesData", "servicesData", "svc"),
    ("quizSteps", "quizSteps", "quiz"),
    ("quizResultCopy", "quizResultCopy", "quizresult"),
    ("doctorsData", "doctorsData", "doc"),
]


def find_block(src: str, name: str):
    m = re.search(rf"(?:const|let|var)\s+{name}\s*=\s*", src)
    if not m:
        return None
    i = m.end()
    depth = 0
    while i < len(src):
        ch = src[i]
        if ch in "[{":
            depth += 1
        elif ch in "]}":
            depth -= 1
            if depth == 0:
                # find end of statement
                j = i + 1
                while j < len(src) and src[j] in " \t":
                    j += 1
                return (m.end(), i + 1)
        elif ch == '"':
            i += 1
            while i < len(src) and src[i] != '"':
                i += 2 if src[i] == "\\" else 1
        elif ch == "'":
            i += 1
            while i < len(src) and src[i] != "'":
                i += 2 if src[i] == "\\" else 1
        elif ch == "`":
            i += 1
            while i < len(src) and src[i] != "`":
                i += 2 if src[i] == "\\" else 1
        i += 1
    return None


def scan_string_literals(src: str, start: int, end: int):
    """Yield (lit_start, lit_end, quote, value) for string literals in a slice."""
    i = start
    out = []
    while i < end:
        ch = src[i]
        if ch in "\"'":
            q = ch
            j = i + 1
            buf = []
            while j < end and src[j] != q:
                if src[j] == "\\":
                    buf.append(src[j:j + 2])
                    j += 2
                    continue
                buf.append(src[j])
                j += 1
            raw = "".join(buf)
            try:
                value = json.loads('"' + raw.replace('\\\'', "'").replace('"', '\\"') + '"')
            except json.JSONDecodeError:
                value = raw
            out.append((i, j + 1, q, value))
            i = j + 1
            continue
        if ch == "`":
            j = i + 1
            while j < end and src[j] != "`":
                j += 2 if src[j] == "\\" else 1
            i = j + 1
            continue
        i += 1
    return out


def process_js():
    src = JS_PATH.read_text(encoding="utf-8")
    if "i18n():script" in src:
        print("script.js already annotated — skipping")
        return {}

    table = {}
    replacements = []

    for var, name, _prefix in JS_BLOCKS:
        span = find_block(src, var)
        if not span:
            print(f"!! block not found: {var}")
            continue
        start, end = span
        block = src[start:end]
        # evaluate the object with node
        js = "const o = " + block.rstrip().rstrip(";") + "; console.log(JSON.stringify(o));"
        res = subprocess.run(["node", "-e", js], capture_output=True, text=True)
        if res.returncode != 0:
            print(f"!! could not evaluate {var}: {res.stderr[:300]}")
            continue
        data = json.loads(res.stdout)

        # build ordered leaf list with translation keys
        leaves = []   # (key, value)
        if var == "servicesData":
            for sk, sv in data.items():
                leaves.append((f"svc.{sk}.title", sv["title"]))
                leaves.append((f"svc.{sk}.subtitle", sv["subtitle"]))
                leaves.append((f"svc.{sk}.price", sv["price"]))
                leaves.append((f"svc.{sk}.duration", sv["duration"]))
                leaves.append((f"svc.{sk}.description", sv["description"]))
                for i, f in enumerate(sv["features"]):
                    leaves.append((f"svc.{sk}.feature.{i+1}", f))
        elif var == "quizSteps":
            for step in data:
                k = step["key"]
                leaves.append((f"quiz.{k}.question", step["question"]))
                for i, opt in enumerate(step["options"]):
                    leaves.append((f"quiz.{k}.opt{i+1}.label", opt["label"]))
                    leaves.append((f"quiz.{k}.opt{i+1}.sub", opt["sub"]))
                    if "note" in opt:
                        leaves.append((f"quiz.{k}.opt{i+1}.note", opt["note"]))
        elif var == "quizResultCopy":
            for sk, v in data.items():
                leaves.append((f"quiz.result.{sk}", v))
        elif var == "doctorsData":
            order = ["name", "role", "img", "alt", "bio", "chips", "creds", "langs", "exp", "quote", "serviceKey"]
            for dk, dv in data.items():
                for prop in order:
                    if prop not in dv:
                        continue
                    if prop == "chips":
                        for i, chip in enumerate(dv["chips"]):
                            leaves.append((f"doc.{dk}.chip.{i+1}", chip))
                    elif prop in ("img", "serviceKey"):
                        continue
                    else:
                        leaves.append((f"doc.{dk}.{prop}", dv[prop]))

        # map literals: skip object keys (literal followed by ':') and
        # non-copy values (paths, service keys, quiz step keys)
        lits = scan_string_literals(src, start, end)
        value_lits = []
        for ls, le, q, val in lits:
            j = le
            while j < end and src[j] in " \t\n\r":
                j += 1
            if j < end and src[j] == ":":
                continue          # object key
            prev = src[max(0, ls - 24):ls]
            if re.search(r"(?:\bkey|\bservice|\bserviceKey)\s*:\s*$", prev):
                continue          # enum value (quiz step key / service key)
            value_lits.append((ls, le, val))

        # sequential, value-based matching against the expected leaf order
        cursor = 0
        matched = []
        for key, leaf_val in leaves:
            found = None
            for idx in range(cursor, len(value_lits)):
                if value_lits[idx][2] == leaf_val:
                    found = idx
                    break
            if found is None:
                print(f"!! {var}: no literal match for {key} ({leaf_val[:60]!r})")
                continue
            ls, le, _v = value_lits[found]
            # data objects store the i18n key; copy is resolved with t() at
            # render time so a language switch can re-render live UI.
            replacements.append((ls, le, json.dumps(key)))
            table[key] = leaf_val
            cursor = found + 1

    if replacements:
        out = src
        for ls, le, new in sorted(replacements, key=lambda r: r[0], reverse=True):
            out = out[:ls] + new + out[le:]
        out = out.replace("// PureSmile — Interactions (premium edition)",
                          "// PureSmile — Interactions (premium edition)\n// "
                          "Static copy: annotated in index.html (data-i18n). Dynamic copy:\n"
                          "// the data objects below store i18n keys, resolved with t() when rendered.\n"
                          "// Dictionaries live in i18n/languages/*.json",
                          1)
        JS_PATH.write_text(out, encoding="utf-8")
        print(f"script.js: wrapped {len(replacements)} strings in t()")
    return table


def main():
    html = HTML_PATH.read_text(encoding="utf-8")
    if 'data-i18n="' in html:
        # already annotated — regenerate source.json only
        print("index.html already annotated — nothing to do")
        return

    root = build_tree(html)
    keyer = Keyer()
    edits = annotate(html, root, keyer)
    new_html = apply_edits(html, edits)
    HTML_PATH.write_text(new_html, encoding="utf-8")

    js_table = process_js()

    source = {}
    source.update(keyer.table)
    source.update(js_table)
    SOURCE_JSON.parent.mkdir(exist_ok=True)
    SOURCE_JSON.write_text(json.dumps(source, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"index.html: {len(keyer.table)} html keys, script.js: {len(js_table)} js keys")
    print(f"wrote {SOURCE_JSON.relative_to(ROOT)} ({len(source)} keys)")


if __name__ == "__main__":
    main()
