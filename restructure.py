"""Reshapes the exported bank for the site (run by export_bank.py; also `python3 restructure.py` on the current site/data/bank.js).
Safe to run twice.

- Drops "Fractions and Percentages of Shapes" (not wanted).
- One Fractions lesson and one Rounding lesson, instead of one per small skill.
- The Skill Gym lessons sit in the Numeracy section of Learn.
- Practice splits a topic into core skills (the small steps) and exam-style questions, with sub-headings: a skill whose name starts
  "Something: ..." is grouped under "Something". `coreFrom` lists Skill Gym topics whose skills are also core skills of a course topic.
"""
import json
import re
import sys
from pathlib import Path

DROP_TOPICS = {"Fractions and Percentages of Shapes"}
# (new title, [lesson titles to join, in order])
MERGE_LESSONS = [("Fractions", ["Simplifying Fractions", "Mixed Fractions"]),
                 ("Rounding", ["Rounding", "Decimal Places", "Rounding Money", "Significant Figures"])]
# The long "Non-Calculator Skills" worksheet lesson is cut into smaller lessons: (new title, [section numbers, counting from 0]).
# Each new lesson keeps "from" and "fromIdx" so the site can carry the plain-English notes over (see plain_lessons_3.js).
SPLIT_LESSONS = {"numeracy-non-calculator-skills": [
    ("Adding and Subtracting", [0, 1, 3, 4, 5]),
    ("Fractions: Add, Subtract and Convert", [2, 6, 15, 16]),
    ("Multiplying", [7, 8, 9]),
    ("Multiplying with π", [10, 11]),
    ("Dividing", [12, 13, 14]),
    ("Order of Operations", [17])]}
# course topic -> Skill Gym topics that are its core skills
CORE_FROM = {"Fractions": ["Simplifying Fractions", "Mixed Fractions", "Fractions, Decimals and Percentages"],
             "Percentages": ["Fractions, Decimals and Percentages"]}


SITE = Path(__file__).resolve().parent / "site"
NC_TOPICS = {"Fractions", "Probability", "Task (Precedence) Diagrams", "Reading Scales and Tables"}   # always non-calculator (see levelMode in app.js)
TOOL_HIDE = "<style>.backBtn, .appContainer h1, .appContainer .sub, .appContainer .foot{display:none!important}</style>"
# scaffold page tool -> the app inside scaffolds.html
EXTRA_TOOLS = {"add": "ca-app", "subtract": "cs-app", "round": "rn-app", "hcf": "hcf-app", "time": "tc-app"}


def write_extra_tools(site=SITE):
    """One small page per extra scaffold, built from the Scaffolds page (the multiply and divide pages come from N5apps)."""
    page = (site / "scaffolds.html").read_text()
    head, _, tail = page.rpartition("</body>")
    (site / "widgets").mkdir(exist_ok=True)
    for op, app in EXTRA_TOOLS.items():
        script = (f"{TOOL_HIDE}<script>window.addEventListener('load',function(){{showApp('{app}');"
                  f"var p=document.querySelector('#{app} .pill[data-mode=\"custom\"]');if(p)p.click();}});</script></body>")
        (site / "widgets" / f"tool-{op}.html").write_text(head + script + tail)


def _text(h):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", re.sub(r"<svg[\s\S]*?</svg>", " ", h or "")))


def tools_for(q):
    """Scaffold buttons a non-calculator question can use, from its wording and working. Keeps the tools it already has."""
    parts = q.get("parts") or [q]
    asked = _text(" ".join([q.get("text", "")] + [p.get("text", "") for p in parts]))
    working = _text(" ".join(x for p in parts for x in list(p.get("sol", [])) + [st["p"] for st in p.get("steps", [])]))
    every = asked + " " + working
    ops = list(q.get("tools", []))
    def want(op, cond):
        if cond and op not in ops:
            ops.append(op)
    want("multiply", "×" in every)
    want("divide", "÷" in every)
    want("add", re.search(r"\d{2,}\s*\+\s*[£\d]|\+\s*£?\d{2,}", every))
    want("subtract", re.search(r"\d{2,}\s*[−-]\s*[£\d]", working) or re.search(r"[−-]\s*£?\d{2,}", working))
    want("round", re.search(r"significant figure|nearest|decimal place|round", every, re.I))
    want("hcf", re.search(r"simplest form|simplify", asked, re.I))
    want("time", re.search(r"24-hour|\b\d{1,2}(:\d\d)? ?(am|pm)\b", asked, re.I))
    return ops[:4]


def add_tools(bank):
    """Non-calculator questions (non-calculator copies, always-non-calculator topics and the Skill Gym) get the scaffold buttons they can use."""
    for t in bank["topics"]:
        for l in t["levels"]:
            if not (l.get("noncalc") or t.get("gym") or t["name"] in NC_TOPICS) or t.get("assess"):
                continue
            for q in l["questions"]:
                ops = tools_for(q)
                if ops:
                    q["tools"] = ops
                else:
                    q.pop("tools", None)


def restructure(bank):
    topics = [t for t in bank["topics"] if t["name"] not in DROP_TOPICS]
    gone = {t["id"] for t in bank["topics"] if t["name"] in DROP_TOPICS}
    bank["topics"] = topics
    lessons = [l for l in bank["lessons"] if l["id"] not in gone]

    gym_lessons = [l for l in lessons if l["unit"] in ("Number skills", "Numeracy") and not l.get("worksheet") and l["id"].startswith(("core-skills-", "rounding-"))]
    for title, names in MERGE_LESSONS:
        parts = [next((l for l in gym_lessons if l["title"] == n), None) for n in names]
        parts = [p for p in parts if p]
        if len(parts) < 2:
            continue
        first = parts[0]
        first["title"] = title
        first["sections"] = [s for p in parts for s in p["sections"]]
        lessons = [l for l in lessons if l not in parts[1:]]
    for l in lessons:
        if l["unit"] == "Number skills":
            l["unit"] = "Numeracy"
    for src, parts in SPLIT_LESSONS.items():
        at = next((i for i, l in enumerate(lessons) if l["id"] == src), None)
        if at is None:
            continue
        old = lessons[at]
        new = [{**{k: v for k, v in old.items() if k != "sections"}, "id": "numeracy-" + re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "pi",
                "title": title, "sections": [old["sections"][i] for i in idx], "from": src, "fromIdx": idx} for title, idx in parts]
        new[3]["id"] = "numeracy-multiplying-with-pi"
        lessons[at:at + 1] = new
    bank["lessons"] = lessons

    by_name = {t["name"]: t for t in topics}
    for t in topics:
        if t["gym"] or t.get("assess"):
            continue
        base = [l for l in t["levels"] if not l.get("noncalc")]
        has_exam = any(l["exam"] for l in base)
        for l in t["levels"]:
            b = next((x for x in base if x["name"] == l.get("base")), None) if l.get("noncalc") else l
            core = bool(has_exam and b and not b["exam"])
            l.pop("kind", None)
            l.pop("group", None)
            if core:
                l["kind"] = "core"
            m = re.match(r"([^:]+): ", (b or l)["name"])
            if m and not (b or l)["name"].startswith("Exam Style"):
                l["group"] = m.group(1)
        t.pop("coreFrom", None)
        srcs = [by_name[n]["id"] for n in CORE_FROM.get(t["name"], []) if n in by_name]
        if srcs:
            t["coreFrom"] = srcs
    add_tools(bank)
    write_extra_tools()
    return bank


def main(path):
    text = Path(path).read_text()
    bank = json.loads(text[len("window.BANK = "):].rstrip().rstrip(";"))
    restructure(bank)
    Path(path).write_text("window.BANK = " + json.dumps(bank, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(f"{len(bank['topics'])} topics, {len(bank['lessons'])} lessons")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).parent / "site/data/bank.js"))
