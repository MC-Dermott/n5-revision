/* A "value of 1" table for proportion questions: the pupil fills in the blank boxes, which shows the method
   (the same table as the class worksheets). The numbers come from the question's own text, so no new data is exported.
   tableFor() is pure and used by tests/test_site.js; render() builds the table for the page.
   Not used for Best Value questions (they compare prices, there is no value-of-1 table). */
(function (root) {
  const SKILLS = {
    "Direct Proportion: Table": "direct",
    "Direct Proportion: Unit Conversion": "convert",
    "Indirect Proportion: People and Time": "inverse",
    "Indirect Proportion: Other Contexts": "inverse",
    "Indirect Proportion: People and Work Rate (Hours and Minutes)": "inverse",
    "Indirect Proportion: Speed and Time (Hours and Minutes)": "inverse"
  };
  const plain = html => String(html).replace(/<\/p>|<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "")
    .split("\n").map(s => s.trim()).filter(Boolean);
  const num = s => parseFloat(String(s).replace(/,/g, ""));
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const given = v => ({v});
  const blank = ans => ({ans});

  // "23 bottles of water are needed for 5 runners. How many ... for 15 runners?"
  function direct(p) {
    const a = (p[0] || "").match(/^([\d,.]+) (.+?) are needed (?:to \w+|for) ([\d,.]+) (.+?)\.$/);
    const b = (p[1] || "").match(/ are needed (?:to \w+|for) ([\d,.]+) /);
    if (!a || !b) return null;
    const [item, unit, a1, q1, q2] = [a[2], a[4], num(a[1]), num(a[3]), num(b[1])];
    return {kind: "direct", heads: [cap(unit), cap(item)],
      rows: [[given(q1), given(a1)], [given(1), blank(a1 / q1)], [given(q2), blank(a1 * q2 / q1)]]};
  }

  // "10 ml of pesticide must be used for every 10,000 ml of water ... for 7 litres of water."
  function convert(p) {
    const t = p.join(" ");
    const a = t.match(/([\d,]+) ml of (.+?) must be used for every ([\d,]+) ml of (.+?)\./);
    const b = t.match(/required for ([\d.,]+) litres/);
    if (!a || !b) return null;
    const [dep, indep, a1, q1, litres] = [a[2], a[4], num(a[1]), num(a[3]), num(b[1])];
    const ml = litres * 1000;
    return {kind: "convert", heads: [`${cap(indep)} (ml)`, `${cap(dep)} (ml)`],
      note: `Change ${litres} litres into ml first.`,
      rows: [[given(q1), given(a1)], [given(1), blank(a1 / q1)], [blank(ml), blank(a1 * ml / q1)]]};
  }

  // "It takes 6 weavers 3 days ..." / "A creel lasts 13 seals 4 days" / "11 gardeners can dig ... in 3 hours,"
  // / "At a speed of 9 knots, the ferry crossing ... takes 9 hours."
  function inverse(p) {
    const first = p[0] || "", second = p[1] || "";
    let heads, n1, t1, n2, m;
    if ((m = first.match(/speed of ([\d.]+) (\S+?),.* takes ([\d.]+) (\S+?)\./))) {
      heads = [`Speed (${m[2]})`, `Time (${m[4]})`];
      n1 = num(m[1]); t1 = num(m[3]);
      n2 = (second.match(/speed of ([\d.]+) /) || [])[1];
    } else {
      m = first.match(/^(\d+) (\D+?) can .* in ([\d.]+) (\S+?),/) ||
          (first.match(/(?:takes|lasts) (\d+) (\D+?) ([\d.]+) (\S+?)(?:,| to |\.|$)/));
      if (!m) return null;
      heads = [cap(m[2]), cap(m[4])];
      n1 = num(m[1]); t1 = num(m[3]);
      n2 = (second.match(/([\d.]+) [^\d?]+?\?/) || [])[1];
    }
    if (n2 === undefined) return null;
    n2 = num(n2);
    return {kind: "inverse", heads,
      rows: [[given(n1), given(t1)], [given(1), blank(n1 * t1)], [given(n2), blank(n1 * t1 / n2)]]};
  }

  function tableFor(q, skill) {
    const kind = SKILLS[skill];
    if (!kind || q.parts) return null;
    const p = plain(q.text);
    return (kind === "direct" ? direct : kind === "convert" ? convert : inverse)(p);
  }

  // A terminating decimal must be exact; a recurring one (4.142857...) may be rounded to 3 or more figures.
  function agrees(text, expected) {
    const t = String(text).trim().replace(/,/g, "");
    if (!/^\d+(\.\d+)?$|^\.\d+$/.test(t)) return false;
    const x = parseFloat(t);
    const terminates = Math.abs(expected * 1e6 - Math.round(expected * 1e6)) < 1e-6;
    return terminates ? Math.abs(x - expected) < 1e-9 : Math.abs(x - expected) <= Math.abs(expected) * 0.005;
  }

  const HINTS = {
    direct: ["", "Divide the right-hand number by the left-hand number to find the value of 1.", "Use the value of 1: multiply it by this number."],
    convert: ["", "Divide the right-hand number by the left-hand number to find the value of 1.", "Use the value of 1: multiply it by the ml of water."],
    inverse: ["", "1 would take longer, so multiply the two numbers.", "Share the time for 1 out: divide by this number."]
  };

  function render(parent, tbl) {
    const doc = parent.ownerDocument;
    const make = (tag, attrs = {}, text) => {
      const e = doc.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      if (text !== undefined) e.textContent = text;
      return e;
    };
    const box = make("form", {class: "ptable card"});
    box.appendChild(make("div", {class: "kicker"}, "Fill in the table"));
    box.appendChild(make("p", {class: "small soft"}, "Put the numbers from the question in the table. Find the value of 1 first. " +
      (tbl.note ? tbl.note + " " : "") + "Then type your answer to the question below."));
    const table = make("table");
    const head = make("tr");
    tbl.heads.forEach(h => head.appendChild(make("th", {}, h)));
    table.appendChild(head);
    const inputs = [];
    tbl.rows.forEach((row, i) => {
      const tr = make("tr");
      row.forEach((cell, j) => {
        const td = make("td");
        if (cell.v !== undefined) td.textContent = String(cell.v).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
        else {
          const input = make("input", {type: "text", inputmode: "decimal", autocomplete: "off", size: "8",
            "aria-label": `${tbl.heads[j]}, row ${i + 1}`});
          inputs.push({input, cell, i});
          td.appendChild(input);
        }
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });
    const scroll = make("div", {class: "scroll"});
    scroll.appendChild(table);
    box.appendChild(scroll);
    const row = make("div", {class: "row"});
    const go = make("button", {type: "submit", class: "btn"}, "Check my table");
    row.appendChild(go);
    box.appendChild(row);
    const out = make("div", {"aria-live": "polite"});
    box.appendChild(out);
    box.addEventListener("submit", e => {
      e.preventDefault();
      let empty = 0, wrong = 0, hint = "";
      for (const {input, cell, i} of inputs) {
        input.classList.remove("good", "bad");
        if (!input.value.trim()) { empty++; continue; }
        if (agrees(input.value, cell.ans)) input.classList.add("good");
        else { input.classList.add("bad"); wrong++; hint = hint || HINTS[tbl.kind][i]; }
      }
      out.className = "fb " + (!empty && !wrong ? "good" : "bad");
      out.textContent = !empty && !wrong ? "Table complete. Now type your answer to the question below."
        : wrong ? "Not quite. " + hint : "Fill in every blank box, then check.";
    });
    parent.appendChild(box);
    return box;
  }

  const api = {tableFor, agrees, render, SKILLS};
  root.PROPORTION = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
