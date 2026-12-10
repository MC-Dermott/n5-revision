"""Lessons that follow Luke's worksheets: the same sections, in the same order, with the worksheet's
own worked examples and common-error notes. The worksheets are only read."""
import html
import io
import re
from pathlib import Path

import docx
from docx.oxml.ns import qn

LIBRARY = Path.home() / ("Library/CloudStorage/OneDrive-GlowScotland/Resources/Apps/"
                         "N5 Apps/Worksheets")
M = "{http://schemas.openxmlformats.org/officeDocument/2006/math}"

# worksheet file -> (lesson title, unit, {section: [(app topic, [skills])]}) .  "*" = the ★ section.
# A section's skills supply its method notes and its check questions.
SDT, RP, PC = "Speed, Distance and Time", "Ratio and Proportion", "Pie Charts"
CD, PEF, NI = "Comparing Data Sets", "Probability and Expected Frequency", "National Insurance"
FDP = "Fractions, Decimals and Percentages"
DEC, DMD = "Decimal Addition and Subtraction", "Decimal Multiplication and Division"


def one(topic, *skills):
    return [(topic, list(skills))]


WORKSHEETS = {
    "Numeracy/Questions/Non_Calculator_Skills_Worksheet.docx": ("Non-Calculator Skills", "Numeracy", {
        1: one("Addition", "2-Digit Numbers", "3-Digit Numbers"),
        2: one(DEC, "Same Decimal Places", "Different Decimal Places"),
        3: one("Fractions", "Add Fractions"),
        4: one("Subtraction", "2-Digit Numbers", "3-Digit Numbers"),
        5: one(DEC, "Worded Problems"),
        6: [],
        7: one("Fractions", "Subtract Fractions"),
        8: one("Multiplication", "2-Digit x 1-Digit", "2-Digit x 2-Digit", "3-Digit x 2-Digit"),
        9: one(DMD, "Single-Digit Whole Number"),
        10: one(DMD, "Powers of 10", "Multiples of 10, 100 and 1000"),
        11: one("Perimeter", "Circumference of Circles"),
        12: one("Area", "Area of Circles"),
        13: one("Division", "Exact Division", "Terminating Decimals"),
        14: one(DMD, "Single-Digit Whole Number"),
        15: one(DMD, "Powers of 10", "Multiples of 10, 100 and 1000"),
        16: one(FDP, "Fraction to Decimal / Decimal to Percentage"),
        17: one("Division", "Recurring Decimals"),
        18: [],
    }),
    "Numeracy/Questions/Ratio_Worksheet.docx": ("Ratio", "Numeracy", {
        1: one(RP, "Ratio: Find a Share"),
        2: one(RP, "Ratio: Find the Total"),
        3: one(RP, "Ratio: Using the Difference"),
    }),
    "Numeracy/Questions/Direct_Proportion_Worksheet.docx": ("Direct Proportion", "Numeracy", {
        1: one(RP, "Direct Proportion: Table"),
        2: one(RP, "Direct Proportion: Unit Conversion"),
        3: one(RP, "Direct Proportion: Best Value"),
    }),
    "Numeracy/Questions/Indirect_Proportion_Worksheet.docx": ("Indirect Proportion", "Numeracy", {
        1: one(RP, "Indirect Proportion: People and Time"),
        2: one(RP, "Indirect Proportion: Other Contexts"),
    }),
    "Numeracy/Questions/Time_Conversion_Worksheet.docx": ("Converting Minutes and Hours", "Numeracy", {
        1: one(SDT, "Minutes to Hours: Under 60 Minutes", "Minutes to Hours: 60 Minutes or More"),
        2: one(SDT, "Hours to Hours and Minutes: Under 1 Hour", "Hours to Hours and Minutes: 1 Hour or More"),
        3: one(RP, "Indirect Proportion: People and Work Rate (Hours and Minutes)",
               "Indirect Proportion: Speed and Time (Hours and Minutes)"),
    }),
    "Numeracy/Questions/Speed_Distance_Time_Worksheet.docx": (SDT, "Numeracy", {
        1: one(SDT, "Choosing the Correct Formula"),
        2: one(SDT, "Hours and Minutes"),
        3: one(SDT, "Converting Distance Units"),
        4: one(SDT, "Time Intervals", "Departure and Arrival Times"),
        5: one(SDT, "Journey Times and Time Intervals"),
        "*": one(SDT, "Journeys with Delays and Stops (More Advanced)"),
    }),
    "Numeracy/Questions/Currency_Exchange_Worksheet.docx": ("Currency Exchange", "Numeracy", {
        1: one("Currency Exchange", "Basic Exchange"),
        2: one("Currency Exchange", "Changing, Spending, and Changing Back"),
        3: one("Currency Exchange", "Exchange with Restrictions"),
        4: one("Currency Exchange", "Converting Between Two Currencies"),
        5: one("Currency Exchange", "Calculating the Exchange Rate"),
    }),
    "Numeracy/Questions/Appreciation_Depreciation_Worksheet (1).docx": ("Appreciation and Depreciation", "Numeracy", {
        1: one("Percentages", "Calculating the Multiplier"),
        2: one("Percentages", "Calculating the Multiplier"),
        3: one("Percentages", "Calculating Single Changes"),
        4: one("Percentages", "Appreciation"),
        5: one("Percentages", "Depreciation"),
        6: [("Appreciation and Depreciation", ["Appreciation and Depreciation"])],
        7: one("Percentages", "Mixed Changes"),
    }),
    "Numeracy/Questions/Pie_Charts_Worksheet.docx": (PC, "Numeracy", {
        1: one(PC, "Fraction from the Angle"),
        2: one(PC, "Finding the Missing Angle"),
        3: one(PC, "Calculating the Amount"),
        4: one(PC, "Working from One Segment", "Calculating Angles from Frequencies"),
        5: one(PC, "Comparing Proportions"),
    }),
    "Finance and Statistics/Questions/Income_Tax_and_National_Insurance_Worksheet.docx": (
        "Income Tax and National Insurance", "Finance and Statistics", {
            1: one(NI, "Single Band"),
            2: one(NI, "Two Bands"),
            3: one(NI, "Income Tax"),
            4: one(NI, "Net Pay"),
        }),
    "Finance and Statistics/Questions/Comparing_Data_Sets_Worksheet.docx": (CD, "Finance and Statistics", {
        1: one(CD, "Median and Quartiles"),
        2: one(CD, "Constructing Boxplots", "Comparing Boxplots"),
        3: one(CD, "Interquartile Range and Spread"),
        4: one(CD, "Mean and Standard Deviation"),
        5: one(CD, "Comparing Mean and Standard Deviation"),
        6: one(CD, "Line Graphs"),
        7: one(CD, "Scatter Graphs"),
        8: one(CD, "Quartiles from Stem-and-Leaf Diagrams", "Comparing Back-to-Back Stem-and-Leaf Diagrams"),
    }),
    "Finance and Statistics/Questions/Probability_and_Expected_Frequency_Worksheet.docx": (
        PEF, "Finance and Statistics", {
            1: one(PEF, "Probability as a Fraction, Decimal or Percentage"),
            2: one(PEF, "Probability from Tables and Charts"),
            3: one(PEF, "Combined Events"),
            4: one(PEF, "Expected Frequency"),
            5: one(PEF, "More or Less than Expected", "Bias and Sample Size"),
        }),
    "Geometry and Measure/Questions/Pythagoras_Worksheet.docx": ("Pythagoras Theorem", "Geometry and Measure", {
        1: one("Pythagoras Theorem", "Finding the Hypotenuse"),
        2: one("Pythagoras Theorem", "Finding a Shorter Side"),
        3: one("Pythagoras Theorem", "Isosceles Triangles: Height and Area"),
        4: one("Pythagoras Theorem", "Pythagoras in a Problem"),
        5: one("Pythagoras Theorem", "Two Right-angled Triangles"),
    }),
    "Geometry and Measure/Questions/Perimeter_Worksheet.docx": ("Perimeter", "Geometry and Measure", {
        1: one("Perimeter", "Perimeter of Rectangles and Squares"),
        2: one("Perimeter", "Perimeter of L-Shapes"),
        3: one("Perimeter", "Circumference of Circles"),
        4: one("Perimeter", "Arc Length of Semi-circles"),
        5: one("Perimeter", "Arc Length of Quarter Circles"),
        6: one("Perimeter", "Perimeter of Composite Shapes"),
        7: one("Perimeter", "How Many Do I Need?", "Exam Style: The Cost of a Perimeter"),
    }),
    "Geometry and Measure/Questions/Area_Worksheet.docx": ("Area", "Geometry and Measure", {
        1: one("Area", "Area of Rectangles and Triangles"),
        2: one("Area", "Area of Circles"),
        3: one("Area", "Area of Semi-circles"),
        4: one("Area", "Area of Quarter Circles"),
        5: one("Area", "Area of Composite Shapes"),
        6: one("Area", "How Many Do I Need?", "Exam Style: The Cost of an Area"),
    }),
    "Geometry and Measure/Questions/Volume_Worksheet.docx": ("Volume", "Geometry and Measure", {
        1: one("Volume", "Prisms and Litres"),
        2: one("Volume", "Cylinders"),
        3: one("Volume", "Spheres", "Cones"),
        4: one("Volume", "Composite Solids"),
        5: one("Volume", "Litres and Filling"),
    }),
    "Geometry and Measure/Questions/Gradient_Worksheet.docx": ("Gradient", "Geometry and Measure", {
        1: one("Gradient", "Gradient as a Fraction"),
        2: one("Gradient", "Changing to the Same Units"),
        3: one("Gradient", "Heights Above Sea Level and Coordinates"),
        4: one("Gradient", "Comparing Gradients and Regulations"),
        5: one("Gradient", "Pythagoras and Gradient"),
    }),
    "Geometry and Measure/Questions/Container_Packing_Worksheet.docx": ("Container Packing", "Geometry and Measure", {
        1: one("Container Packing", "Packing Boxes One Way Round"),
        2: one("Container Packing", "Trying Both Ways Round"),
        3: one("Container Packing", "Changing Units and Choosing a Container"),
        4: one("Container Packing", "Tins and Flat Packing"),
        5: one("Container Packing", "How Many Containers? (Rounding Up)"),
    }),
}

# Sections whose diagrams ARE the working (column sums, lattices, time bars, graphs to be drawn), so
# they stay hidden until revealed. Everywhere else a diagram is part of the question. True = every section.
ANSWER_PICTURES = {"Non-Calculator Skills": True, SDT: True, CD: {2, 6, 7}}

SECTION = re.compile(r"^(?:Section (\d+)|(★)[^—]*?)\s*—\s*(.+)$")
BOX = re.compile(r"^\s*(★ More advanced)?\s*(worked )?example", re.I)
ASKS = re.compile(r"\?\s*(\([^)]*\))?\s*$|^(Calculate|Work out|Find|How|Determine|What|Which|Compare|Construct|"
                  r"Show that|Give your|Is |Does |Do )|^(\([a-d]\) )?(Draw|Estimate) |"
                  r"^(Write down |Write [£\d]|Convert [£\d]|Round [£\d])|"
                  r"\b(Calculate|Work out|Give your answer|Determine|Find the)\b[^=]*[.)]\s*$")


def omml(el):
    """The little maths markup the worksheets use: fractions, powers, roots and plain runs."""
    tag = el.tag.replace(M, "")
    kids = lambda name: "".join(omml(c) for c in el.findall(M + name))
    if tag == "t":
        return html.escape(el.text or "")
    if tag == "f":
        return f'<span class="frac"><span>{kids("num")}</span><span>{kids("den")}</span></span>'
    if tag == "sSup":
        return f"{kids('e')}<sup>{kids('sup')}</sup>"
    if tag == "sSub":
        return f"{kids('e')}<sub>{kids('sub')}</sub>"
    if tag == "rad":
        return f'{kids("deg")}√<span class="root">{kids("e")}</span>'
    if tag == "d":
        return "(" + kids("e") + ")"
    return "".join(omml(c) for c in el)


def paragraph(p):
    """(html, plain text) of one paragraph, keeping superscripts and equations."""
    out, plain = [], []
    for el in p.iter(qn("w:r"), M + "oMath"):
        if el.tag == M + "oMath":
            out.append(omml(el))
            plain.append("=")
            continue
        text = "".join((c.text or "") if c.tag == qn("w:t") else " " for c in el
                       if c.tag in (qn("w:t"), qn("w:tab"), qn("w:br")))
        if not text:
            continue
        plain.append(text)
        piece = html.escape(text, quote=False)
        align = el.find(f"{qn('w:rPr')}/{qn('w:vertAlign')}")
        if align is not None and align.get(qn("w:val")) in ("superscript", "subscript"):
            tag = "sup" if align.get(qn("w:val")) == "superscript" else "sub"
            piece = f"<{tag}>{piece}</{tag}>"
        out.append(piece)
    return "".join(out).strip(), "".join(plain).strip()


def pictures(doc, el, save_image):
    out = []
    for blip in el.iter(qn("a:blip")):
        part = doc.part.related_parts.get(blip.get(qn("r:embed")))
        if part is None:
            continue
        width = 360
        drawing = blip
        while drawing is not None and drawing.tag != qn("w:drawing"):
            drawing = drawing.getparent()
        if drawing is not None:
            extent = next(drawing.iter(qn("wp:extent")), None)
            if extent is not None:
                width = min(520, round(int(extent.get("cx")) / 9525))
        image = save_image(part.blob)
        out.append(f'<img src="{image["src"]}" alt="Diagram" style="width:{width}px" loading="lazy">')
    return "".join(out)


def table(doc, tbl, save_image):
    rows = []
    for tr in tbl.findall(qn("w:tr")):
        cells = []
        for tc in tr.findall(qn("w:tc")):
            inner = "<br>".join(filter(None, (paragraph(p)[0] for p in tc.iter(qn("w:p")))))
            cells.append(f"<td>{inner}{pictures(doc, tc, save_image)}</td>")
        rows.append("<tr>" + "".join(cells) + "</tr>")
    return f'<div class="scroll"><table>{"".join(rows)}</table></div>'


def is_layout(tbl):
    """A table used to place a diagram beside text (flatten it), not a table of data (keep it)."""
    return len(tbl.findall(qn("w:tr"))) == 1 or next(tbl.iter(qn("a:blip")), None) is not None


def contents(cell):
    """The paragraphs and data tables of a box, in reading order, looking through layout tables."""
    for child in cell.iterchildren():
        if child.tag == qn("w:p"):
            yield child
        elif child.tag == qn("w:tbl"):
            if is_layout(child):
                for inner in child.iter(qn("w:tc")):
                    if next(inner.iterancestors(qn("w:tbl"))) is child:
                        yield from contents(inner)
            else:
                yield child


def example(doc, box, save_image, answer_pictures=False):
    """Split a worked example box into the question (shown), the working (revealed line by line) and
    any common-error note printed inside the box."""
    blocks, warnings = [], []                       # blocks: (kind, html, plain)
    for child in contents(next(box.iter(qn("w:tc")))):
        if child.tag == qn("w:tbl"):
            blocks.append(("table", table(doc, child, save_image), ""))
            continue
        markup, text = paragraph(child)
        pics = pictures(doc, child, save_image)
        label = re.match(r"^\s*(★ More advanced)?\s*(Worked )?Example(\s*\d+)?\s*(—[^.?]*$)?:?\s*", text)
        if label:
            text = text[label.end():]
            markup = html.escape(text, quote=False)
        if pics:
            blocks.append(("img", pics, text))
        if text.startswith("⚠"):
            warnings.append("<p>" + re.sub(r"^⚠\s*(Common error:\s*)?", "", markup) + "</p>")
        elif markup and text:
            blocks.append(("p", markup, text))
    solution = next((i for i, b in enumerate(blocks) if re.fullmatch(r"(Solution|Working)\s*:?", b[2])), None)
    if solution is not None:
        question, working = blocks[:solution], blocks[solution + 1:]
    else:
        # by default the question runs to the end of the first paragraph of text
        cut = next((i + 1 for i, b in enumerate(blocks) if b[0] == "p"), 1)
        first = blocks[cut - 1][2]
        short = first.startswith(("Calculate ", "Write ")) and len(first) < 70
        for i, (kind, _, text) in enumerate(blocks):
            if kind == "p" and not short and ASKS.search(text):
                cut = i + 1
        while cut < len(blocks) and blocks[cut][0] in ("img", "table") and "=" not in blocks[cut - 1][2]:
            cut += 1
        question, working = blocks[:cut], blocks[cut:]
    # put each diagram on the right side of the reveal, wherever it sat in the box
    if answer_pictures:
        pictures_last = [b for b in question + working if b[0] == "img"]   # finished picture revealed last
        question = [b for b in question if b[0] != "img"]
        working = [b for b in working if b[0] != "img"] + pictures_last
    else:
        question = question + [b for b in working if b[0] == "img"]
        working = [b for b in working if b[0] != "img"]
    render = lambda b: f"<p>{b[1]}</p>" if b[0] == "p" else b[1]
    return {"intro": "".join(map(render, question)), "lines": [render(b) for b in working]}, warnings


def read(path, save_image, answer_pictures=()):
    """[{"number", "title", "examples", "warnings"}] for every teaching section of a worksheet."""
    doc = docx.Document(str(path))
    sections, current = [], None
    for el in doc.element.body.iterchildren():
        if el.tag == qn("w:p"):
            markup, text = paragraph(el)
            heading = SECTION.match(text)
            if heading:
                current = None
                if "spot the mistake" not in text.lower():
                    current = {"number": int(heading[1]) if heading[1] else "*", "title": heading[3].strip(),
                               "examples": [], "warnings": []}
                    sections.append(current)
            elif current and text.startswith("⚠"):
                current["warnings"].append("<p>" + re.sub(r"^⚠\s*(Common error:\s*)?", "", markup) + "</p>")
        elif el.tag == qn("w:tbl") and current:
            head = "".join(t.text or "" for t in el.iter(qn("w:t")))
            if BOX.match(head):
                hide = answer_pictures is True or current["number"] in (answer_pictures or ())
                worked, warnings = example(doc, el, save_image, hide)
                current["examples"].append(worked)
                current["warnings"] += warnings
    return sections
