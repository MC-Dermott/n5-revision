"""Past paper pictures for the site's Past Papers page: one or more pictures per question (question paper and SQA marking
instructions), cut with the same page segments as the past paper booklet. Also reads each question's marks off the paper.

    ~/Documents/Projects/Maths/N5apps/venv/bin/python papers/export_images.py      ->  site/papers/*.webp, papers/meta.json
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
TOOLS = Path.home() / "Library/CloudStorage/OneDrive-GlowScotland/Resources/Apps/.pipeline-tools"
sys.path[:0] = [str(TOOLS / "n5_pp_booklet"), str(TOOLS / "n5_past_papers")]
import n5_pp as N                       # noqa: E402
from tags import EXTRA, ROWS, T, YEARS, tags     # noqa: E402

SEG = json.loads((TOOLS / "n5_pp_booklet/segments.json").read_text())
OUT = HERE.parent / "site/papers"
DPI = 100
_pages = {}


def page(pdf, pg):
    if (pdf, pg) not in _pages:
        d = tempfile.mkdtemp()
        subprocess.run(["pdftoppm", "-r", str(DPI), "-f", str(pg), "-l", str(pg), "-gray", "-png", pdf, d + "/p"], check=True)
        _pages[(pdf, pg)] = np.array(Image.open(next(Path(d).iterdir())).convert("L"))
    return _pages[(pdf, pg)]


def squeeze(a, gap=28):
    """Trim white edges and shrink tall blank answer space."""
    ink = (a < 200).sum(axis=1) > 0
    keep, blank = [], 0
    for i, dark in enumerate(ink):
        blank = 0 if dark else blank + 1
        if blank <= gap:
            keep.append(i)
    a = a[keep]
    rows, cols = np.where((a < 200).any(axis=1))[0], np.where((a < 200).any(axis=0))[0]
    if not len(rows):
        return None
    return a[max(rows[0] - 8, 0):rows[-1] + 9, max(cols[0] - 10, 0):cols[-1] + 11]


def save(a, name):
    Image.fromarray(a).save(OUT / name, "WEBP", quality=72, method=6)
    return {"src": "papers/" + name, "w": int(a.shape[1]), "h": int(a.shape[0])}


def cut(a, kind, lo, hi):
    H, W = a.shape
    if kind == "qp":            # drop page furniture: barcodes, page numbers, the "do not write" margin
        y0, y1, x0, x1 = max(lo, 0.045), min(hi, 0.915), 0.08, 0.895
    else:
        y0, y1, x0, x1 = max(lo, 0.04), min(hi, 0.93), 0.03, 0.97
    return a[int(H * y0):int(H * y1), int(W * x0):int(W * x1)]


def marks(y, p, segs):
    """The mark numbers printed down the right of the question, top to bottom."""
    L, out = N.qp(y, p), []
    for pg, lo, hi in segs:
        P = L.pages[pg - 1]
        for x0, y0, x1, y1, t in sorted(P["words"], key=lambda w: w[1]):
            if t in "123456789" and len(t) == 1 and 0.82 < x0 / P["w"] < 0.89 and lo - 0.005 <= y0 / P["h"] <= hi:
                out.append(int(t))
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    meta = {}
    for y in YEARS:
        for p in (1, 2):
            key = f"{y}-{p}"
            for n in sorted(int(k) for k in SEG[key]["qp"]):
                entry = {"year": y, "paper": p, "n": n, "codes": list(tags(key, n))}
                for kind, pdf in (("qp", N.PP + f"N5_Apps_QP{p}_{y}.pdf"), ("mi", N.PP + f"mi_N5_Apps_P{p}_{y}.pdf")):
                    pics = []
                    for pg, lo, hi in SEG[key][kind][str(n)]:
                        full = page(pdf, pg)
                        if kind == "qp":        # blank out the "do not write in this margin" box on older papers
                            P = N.qp(y, p).pages[pg - 1]
                            box = [w[0] / P["w"] for w in P["words"] if w[4] in ("DO", "MARGIN", "WRITE") and w[0] / P["w"] > 0.85]
                            if box:
                                full = full.copy()
                                full[:, int(full.shape[1] * (min(box) - 0.012)):] = 255
                        if kind == "qp":        # the "MARKS" column heading would be sliced in half by the crop
                            P = N.qp(y, p).pages[pg - 1]
                            for w in P["words"]:
                                if w[4] == "MARKS" and w[0] / P["w"] > 0.8:
                                    full = full.copy()
                                    full[max(int(full.shape[0] * (w[1] / P["h"] - 0.003)), 0):int(full.shape[0] * (w[1] / P["h"] + 0.016)), int(full.shape[1] * 0.8):] = 255
                        a = cut(full, kind, lo, hi)
                        head = SEG[key]["mi_head"].get(str(pg))
                        if kind == "mi" and lo > 0 and head:
                            a = np.vstack([cut(page(pdf, pg), kind, *head), a])
                        a = squeeze(a, 28 if kind == "qp" else 40)
                        if a is not None:
                            pics.append(save(a, f"{kind}-{y}-{p}-{n:02d}-{len(pics)}.webp"))
                    entry[kind] = pics
                entry["marks"] = marks(y, p, SEG[key]["qp"][str(n)])
                meta[f"{key}-{n}"] = entry
            print(y, p, "total marks", sum(sum(v["marks"]) for k, v in meta.items() if k.startswith(key + "-")), flush=True)
    groups = [{"unit": u, "topics": [{"name": t, "codes": c} for t, c in rows]} for u, rows in ROWS]
    (HERE / "meta.json").write_text(json.dumps({"groups": groups, "questions": meta}, indent=1))


main()
