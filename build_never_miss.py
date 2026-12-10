"""Writes site/never_miss.js (the never-miss topics and, for the lesson badges, how often every exam topic came up): the exam topics that came up in EVERY sat N5 exam (2018, 2019, 2022-2026), with the site
topics/skills that cover each one and how many marks it is worth a year. Source: the frequency report built from the past papers
(N5 Apps/References/question-type-frequency.json; rebuild that first when a new year's paper is added).
Run: python3 build_never_miss.py"""
import json, pathlib
SRC = pathlib.Path("/Users/luke/Library/CloudStorage/OneDrive-GlowScotland/Resources/Apps/N5 Apps/References/question-type-frequency.json")
OUT = pathlib.Path(__file__).parent / "site" / "never_miss.js"

# exam topic (as named in the report) -> (short name for pupils, [(site topic id, [skill names]; [] = every skill)])
MAP = {
 "Percentages": ("Percentages", [("numeracy-percentages", ["Percentage of an Amount", "One Percentage of Another", "Calculating the Multiplier", "Calculating Single Changes"])]),
 "Fractions, decimals and percentages": ("Fractions", [("numeracy-fractions", [])]),
 "Direct proportion and best value": ("Direct proportion and best value", [("numeracy-ratio-and-proportion", ["Direct Proportion: Table", "Direct Proportion: Best Value", "Direct Proportion: Unit Conversion"])]),
 "Speed, distance, time and time intervals": ("Speed, distance and time", [("numeracy-speed-distance-and-time", [])]),
 "Area": ("Area", [("geometry-and-measure-area", []), ("geometry-and-measure-area-of-a-circle", [])]),
 "Volume": ("Volume", [("geometry-and-measure-volume", [])]),
 "Probability and expected frequency": ("Probability", [("numeracy-probability", []), ("finance-and-statistics-probability-and-expected-frequency", [])]),
 "Appreciation and depreciation; rounding": ("Appreciation and depreciation", [("numeracy-percentages", ["Appreciation", "Depreciation", "Mixed Changes"]), ("finance-and-statistics-appreciation-and-depreciation", [])]),
 "Time zones": ("Time zones", [("geometry-and-measure-time-zones", [])]),
 "National Insurance, deductions and net pay": ("National Insurance and net pay", [("finance-and-statistics-national-insurance", [])]),
 "Perimeter": ("Perimeter", [("geometry-and-measure-perimeter", [])]),
 "Pythagoras": ("Pythagoras", [("geometry-and-measure-pythagoras-theorem", [])]),
 "Mean, standard deviation and comparisons": ("Mean and standard deviation", [("finance-and-statistics-comparing-data-sets", ["Mean and Standard Deviation", "Comparing Mean and Standard Deviation", "Mean, Median, Mode and Range"])]),
 "Ratio": ("Ratio", [("numeracy-ratio-and-proportion", ["Ratio: Writing and Simplifying", "Ratio: Find a Share", "Ratio: Find the Total", "Ratio: Using the Difference"])]),
 "Indirect proportion": ("Indirect proportion", [("numeracy-ratio-and-proportion", ["Indirect Proportion: People and Time", "Indirect Proportion: Other Contexts", "Indirect Proportion: People and Work Rate (Hours and Minutes)", "Indirect Proportion: Speed and Time (Hours and Minutes)"])]),
 "Foreign currency": ("Foreign currency", [("numeracy-currency-exchange", [])]),
 "Gradient": ("Gradient", [("geometry-and-measure-gradient", [])]),
 "Tolerance": ("Tolerance", [("geometry-and-measure-tolerance", [])]),
 "Container packing": ("Container packing", [("geometry-and-measure-container-packing", [])]),
 "Median, quartiles and boxplots": ("Median, quartiles and boxplots", [("finance-and-statistics-comparing-data-sets", ["Median and Quartiles", "Interquartile Range and Spread", "Constructing Boxplots", "Comparing Boxplots", "Quartiles from Stem-and-Leaf Diagrams"])]),
 # "Task (precedence) diagrams" came up every year too, but the site has no lesson or questions for it yet.
}
d = json.load(open(SRC))
every = [r for r in d["topics"] if r["sittings"] == len(d["sat_years"])]
items, missing = [], []
for r in sorted(every, key=lambda r: -r["marks_total"]):
    if r["topic"] not in MAP: missing.append(r["topic"]); continue
    name, src = MAP[r["topic"]]
    items.append({"name": name, "marksPerYear": r["marks_per_year_avg"], "pct": r["pct_of_all_marks"], "p1": r["marks_p1"], "p2": r["marks_p2"],
                  "from": [[tid, sk] for tid, sk in src]})
# lesson id -> exam topic(s) (names as in the frequency report) shown in that lesson's "in the exam" badge
LESSONS = {
 "numeracy-ratio": ["Ratio"], "numeracy-direct-proportion": ["Direct proportion and best value"], "numeracy-indirect-proportion": ["Indirect proportion"],
 "numeracy-converting-minutes-and-hours": ["Speed, distance, time and time intervals"], "numeracy-speed-distance-and-time": ["Speed, distance, time and time intervals"],
 "numeracy-currency-exchange": ["Foreign currency"], "numeracy-appreciation-and-depreciation": ["Appreciation and depreciation; rounding"],
 "numeracy-pie-charts": ["Pie charts"], "finance-and-statistics-income-tax-and-national-insurance": ["National Insurance, deductions and net pay"],
 "finance-and-statistics-comparing-data-sets": ["Mean, standard deviation and comparisons", "Median, quartiles and boxplots", "Scattergraphs"],
 "finance-and-statistics-probability-and-expected-frequency": ["Probability and expected frequency"], "numeracy-probability": ["Probability and expected frequency"],
 "geometry-and-measure-pythagoras-theorem": ["Pythagoras"], "geometry-and-measure-perimeter": ["Perimeter"], "geometry-and-measure-area": ["Area"],
 "geometry-and-measure-area-of-a-circle": ["Area"], "geometry-and-measure-volume": ["Volume"], "geometry-and-measure-gradient": ["Gradient"],
 "geometry-and-measure-container-packing": ["Container packing"], "geometry-and-measure-time-zones": ["Time zones"], "geometry-and-measure-tolerance": ["Tolerance"],
 "finance-and-statistics-wages": ["Pay and wages"], "finance-and-statistics-commission": ["Pay and wages"],
 "finance-and-statistics-hire-purchase": ["Budgeting, saving, payment plans and costs"],
 "finance-and-statistics-statistical-graphs": ["Bar, line and conversion graphs; stem-and-leaf"],
 "core-skills-simplifying-fractions": ["Fractions, decimals and percentages"], "core-skills-mixed-fractions": ["Fractions, decimals and percentages"],
 "core-skills-reading-scales": ["Reading scales and tables"],
}
freq = {}
for r in d["topics"]:
    yrs = sorted({int(k.split()[0]) for k in r["detail"]})
    freq[r["topic"]] = {"sittings": r["sittings"], "marksPerYear": r["marks_per_year_avg"], "pct": r["pct_of_all_marks"], "p1": r["marks_p1"], "p2": r["marks_p2"], "years": yrs}
for lid, names in LESSONS.items():
    for n in names: assert n in freq, n
EXAM = {"years": d["sat_years"], "topics": freq, "lessons": LESSONS}
OUT.write_text("/* Made by build_never_miss.py from the past paper frequency report. Do not edit by hand. */\n"
               f"window.NEVER_MISS = {{years: {len(d['sat_years'])}, first: {d['sat_years'][0]}, items: {json.dumps(items, indent=1)}}};\n"
               f"window.EXAM_FREQ = {json.dumps(EXAM)};\n")
print(len(items), "topics written; not on the site yet:", missing)
print("share of all marks covered:", round(sum(i["pct"] for i in items), 1), "%")
