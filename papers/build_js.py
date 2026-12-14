#!/usr/bin/env python3
"""Join meta.json and plain/*.txt into ../site/data/papers.js. Fails if the mark lines do not match the paper."""
import json, pathlib, re, sys
here = pathlib.Path(__file__).parent
meta = json.load(open(here / "meta.json"))
schemes = {}
for f in sorted((here / "plain").glob("*.txt")):
    cur = None
    for line in f.read_text().splitlines():
        line = line.strip()
        if not line: continue
        if line.startswith("== "):
            cur = schemes.setdefault(f"{f.stem}-{line[3:].strip()}", {"marks": [], "tips": []})
        elif line.startswith("!"):
            p, text = line[1:].split("|", 1); cur["tips"].append([p.strip("-"), text])
        else:
            p, text, eg = line.split("|", 2); cur["marks"].append([p.strip("-"), text, eg])
bad = []
for k, q in meta["questions"].items():
    s = schemes.get(k)
    if not s: bad.append(f"{k}: no scheme"); continue
    if len(s["marks"]) != sum(q["marks"]):
        bad.append(f"{k}: {len(s['marks'])} lines, paper has {sum(q['marks'])} marks {q['marks']}"); continue
    parts = []
    for m in s["marks"]:
        if m[0] not in parts: parts.append(m[0])
    counts = [sum(m[0] == p for m in s["marks"]) for p in parts]
    # each part must end where one of the paper's mark boundaries ends
    ends = {sum(q["marks"][:i + 1]) for i in range(len(q["marks"]))}
    if any(sum(counts[:i + 1]) not in ends for i in range(len(counts))):
        bad.append(f"{k}: parts {dict(zip(parts, counts))} do not fit {q['marks']}")
    q["scheme"] = s
bad += [f"{k}: scheme but no question" for k in schemes if k not in meta["questions"]]
if bad: sys.exit("\n".join(bad))
out = here.parent / "site/data/papers.js"
out.write_text("window.PAPERS = " + json.dumps(meta, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(len(meta["questions"]), "questions,", sum(sum(q["marks"]) for q in meta["questions"].values()), "marks ->", out.name)
