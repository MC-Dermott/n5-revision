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
# course topic -> Skill Gym topics that are its core skills
CORE_FROM = {"Fractions": ["Simplifying Fractions", "Mixed Fractions", "Fractions, Decimals and Percentages"],
             "Percentages": ["Fractions, Decimals and Percentages"]}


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
    return bank


def main(path):
    text = Path(path).read_text()
    bank = json.loads(text[len("window.BANK = "):].rstrip().rstrip(";"))
    restructure(bank)
    Path(path).write_text("window.BANK = " + json.dumps(bank, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(f"{len(bank['topics'])} topics, {len(bank['lessons'])} lessons")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).parent / "site/data/bank.js"))
