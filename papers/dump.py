"""Print the text of one paper's questions and marking instructions (for writing plain/<year>-<paper>.txt).
    python3 dump.py 2024 1"""
import json, re, subprocess, sys
from pathlib import Path
TOOLS = Path.home() / "Library/CloudStorage/OneDrive-GlowScotland/Resources/Apps/.pipeline-tools"
PP = TOOLS.parent / "N5 Apps/Past exam papers"
SEG = json.loads((TOOLS / "n5_pp_booklet/segments.json").read_text())
META = json.loads((Path(__file__).parent / "meta.json").read_text())["questions"]
y, p = sys.argv[1], sys.argv[2]
want = [int(x) for x in sys.argv[3:]]

def text(pdf, segs, kind):
    out = []
    for pg, lo, hi in segs:
        args = ["pdftotext", "-f", str(pg), "-l", str(pg), "-r", "72", "-layout"]
        info = subprocess.run(["pdfinfo", "-f", str(pg), "-l", str(pg), str(pdf)], capture_output=True, text=True).stdout
        W, H = map(float, re.search(r"size:\s+([\d.]+) x ([\d.]+)", info).groups())
        args += ["-x", "0", "-y", str(int(H * lo)), "-W", str(int(W * (0.89 if kind == "qp" else 1))), "-H", str(int(H * (hi - lo)) + 1)]
        out.append(subprocess.run(args + [str(pdf), "-"], capture_output=True, text=True).stdout)
    lines, skip = [], False
    for l in "\n".join(out).split("\n"):
        s = re.sub(r"\s{2,}", "  ", l).strip()
        if not s or re.match(r"(page \d|\*|\[?Turn over|DO NOT|WRITE|THIS|MARGIN|MARKS$)", s):
            continue
        if "Commonly Observed" in s:
            skip = True
        if re.search(r"Generic [Ss]cheme|^\(?[a-h]\)\s|•\s*\d.*Strategy|•\s*\d.*Process|•\s*\d.*Comm|•\s*\d.*Interpret", s):
            skip = False
        if not skip and "Generic scheme" not in s and "Question" != s:
            lines.append(s)
    return "\n".join(lines)

for n in sorted(int(k) for k in SEG[f"{y}-{p}"]["qp"]):
    if want and n not in want:
        continue
    print(f"######## Q{n}  marks {META[f'{y}-{p}-{n}']['marks']}")
    print(text(PP / f"N5_Apps_QP{p}_{y}.pdf", SEG[f"{y}-{p}"]["qp"][str(n)], "qp"))
    print("---- MI")
    print(text(PP / f"mi_N5_Apps_P{p}_{y}.pdf", SEG[f"{y}-{p}"]["mi"][str(n)], "mi"))
