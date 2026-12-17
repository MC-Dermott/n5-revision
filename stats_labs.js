/* "Do it yourself" statistics: order data and find the quartiles, draw a boxplot line by line, plot a
   scatter graph with a line of best fit, plot a line graph, and build comparison sentences.
   Each is window.SIMS.<name>(box, data?) and marks itself. Needs extras.js first. */
(function () {
  const SIMS = window.SIMS;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const lower = s => s[0].toLowerCase() + s.slice(1);   // keeps units such as °C
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const median = a => a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2;
  // same method as the app: quartiles are the medians of the lower and upper halves
  const five = data => {
    const a = [...data].sort((x, y) => x - y), n = a.length;
    return {sorted: a, low: a[0], q1: median(a.slice(0, Math.floor(n / 2))), med: median(a), q3: median(a.slice(Math.ceil(n / 2))), high: a[n - 1]};
  };
  const randomData = () => { const base = rnd(15, 30); return Array.from({length: rnd(0, 1) ? 11 : 12}, () => base + rnd(-9, 20)); };
  const el = (parent, tag, cls, html) => {
    const e = parent.appendChild(document.createElement(tag));
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  const press = (parent, label, run, cls = "") => {
    const b = el(parent, "button", ("btn " + cls).trim(), label);
    b.type = "button";
    b.addEventListener("click", run);
    return b;
  };
  const say = (box, good, text) => { box.innerHTML = `<div class="fb ${good ? "good" : "bad"}">${text}</div>`; };

  /* A lab card with a heading and a "New data" button. */
  function lab(box, title, build, data, makeNew) {
    box.classList.add("simbox", "lab");
    const run = d => {
      box.innerHTML = `<h3>${title}</h3>`;
      const body = el(box, "div");
      build(body, d);
      press(el(box, "p", "row"), "New data ↻", () => run(makeNew()));
    };
    run(data || makeNew());
  }

  /* SVG with data coordinates. `click(x, y)` gets the position in data units. */
  function plane(parent, {x0, x1, y0, y1, xStep, yStep, xLabel, yLabel, w = 460, h = 300, xNames}, click) {
    const L = yLabel ? 48 : 14, R = 14, T = 10, B = 40;
    const px = x => L + (w - L - R) * (x - x0) / (x1 - x0), py = y => h - B - (h - B - T) * (y - y0) / (y1 - y0 || 1);
    const NS = "http://www.w3.org/2000/svg";
    const svg = parent.appendChild(document.createElementNS(NS, "svg"));
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("class", "plot");
    let grid = "";
    for (let x = x0; x <= x1 + 1e-9; x += xStep) {
      grid += `<path class="grid" d="M${px(x)} ${T} V${h - B}"/><text x="${px(x)}" y="${h - B + 15}" text-anchor="middle">${xNames ? xNames[x - x0] ?? "" : x}</text>`;
    }
    if (yStep) {
      for (let y = y0; y <= y1 + 1e-9; y += yStep) grid += `<path class="grid" d="M${L} ${py(y)} H${w - R}"/><text x="${L - 6}" y="${py(y) + 4}" text-anchor="end">${y}</text>`;
    }
    svg.innerHTML = grid + `<path class="axis" d="${yStep ? `M${L} ${T} V${h - B}` : `M${L} ${h - B}`} H${w - R}"/>` +
      (xLabel ? `<text x="${(L + w) / 2}" y="${h - 6}" text-anchor="middle">${xLabel}</text>` : "") +
      (yLabel ? `<text x="12" y="${(h - B) / 2}" text-anchor="middle" transform="rotate(-90 12 ${(h - B) / 2})">${yLabel}</text>` : "") +
      `<g></g>`;
    const layer = svg.querySelector("g");
    svg.addEventListener("click", e => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      click(x0 + (p.x - L) / (w - L - R) * (x1 - x0), y0 + (h - B - p.y) / (h - B - T) * (y1 - y0));
    });
    return {svg, layer, px, py};
  }
  const snap = (v, step) => +(Math.round(v / step) * step).toFixed(4);

  window.LAB_KIT = {lab, el, press, say, plane, rnd, shuffle};

  /* ---------- order the data, then place the median and quartiles ---------- */
  SIMS.quartileLab = (box, data) => lab(box, "🔢 Find the median, quartiles and IQR", (body, values) => {
    const f = five(values), n = f.sorted.length;
    el(body, "p", "", "<strong>Step 1.</strong> Tap the numbers in order, smallest first.");
    const pool = el(body, "div", "chips"), line = el(body, "div", "chips ordered"), out = el(body, "div"), next = el(body, "div");
    let placed = 0;
    shuffle(values).forEach(v => press(pool, v, e => {
      const b = e.currentTarget;
      if (v !== f.sorted[placed]) return say(out, false, `✗ Not ${v} yet. There is a smaller number.`);
      b.disabled = true;
      el(line, "span", "chip", v);
      placed++;
      out.innerHTML = "";
      if (placed === n) { pool.hidden = true; findPositions(); }
    }, "chip"));

    function findPositions() {
      line.innerHTML = "";
      el(next, "p", "", "<strong>Step 2.</strong> Pick a marker, then tap a number, or the gap between two numbers, to put it there. Tap again to move it.");
      const kinds = [["Median", "med"], ["Lower quartile (Q1)", "q1"], ["Upper quartile (Q3)", "q3"]];
      const short = {med: "M", q1: "Q1", q3: "Q3"};
      const half = Math.floor(n / 2), upper = Math.ceil(n / 2);
      const want = {med: (n - 1) / 2, q1: (half - 1) / 2, q3: upper + (half - 1) / 2};   // positions 0, 0.5, 1 ... n-1 along the ordered list
      const values = {med: f.med, q1: f.q1, q3: f.q3};
      const picks_ = el(next, "div", "chips"), msg = el(next, "div"), after = el(next, "div");
      const mark = {};
      let sel = 0, status = null, shown = false;
      const picks = kinds.map(([name], i) => press(picks_, name, () => { sel = i; paint(); }, "chip"));
      const slots = [];
      for (let i = 0; i < 2 * n - 1; i++) {
        const onNumber = i % 2 === 0;
        slots.push(press(line, onNumber ? f.sorted[i / 2] : "", () => put(i / 2), onNumber ? "chip" : "gap"));
        slots[i].setAttribute("aria-label", onNumber ? "Number " + f.sorted[i / 2] : `Between ${f.sorted[(i - 1) / 2]} and ${f.sorted[(i + 1) / 2]}`);
      }
      const put = pos => {
        mark[kinds[sel][1]] = pos;
        status = null; shown = false; msg.innerHTML = "";
        const open = kinds.findIndex(([, k]) => mark[k] === undefined);
        if (open >= 0) sel = open;
        paint();
      };
      press(el(next, "p", "row"), "Check my markers", () => {
        const missing = kinds.filter(([, k]) => mark[k] === undefined).map(([name]) => name);
        if (missing.length) return say(msg, false, `Place every marker first. Still to do: ${missing.join(", ")}.`);
        status = {};
        kinds.forEach(([, k]) => { status[k] = mark[k] === want[k]; });
        const wrong = kinds.filter(([, k]) => !status[k]);
        paint();
        if (wrong.length) {
          say(msg, false, wrong[0][1] === "med" ? "✗ The median is in the middle. The same number of values are on each side. The wrong markers are red."
            : `✗ A quartile is the middle of just one half. The wrong markers are red.`);
          press(el(msg, "p", "row"), "Show me where they go", () => { shown = true; paint(); });
        } else { say(msg, true, "✓ All three markers are in the right place."); readValues(); }
      }, "primary");
      function paint() {
        const labels = {};
        for (const [, k] of kinds) if (mark[k] !== undefined) (labels[mark[k] * 2] = labels[mark[k] * 2] || []).push(k);
        slots.forEach((b, i) => {
          const onNumber = i % 2 === 0, ks = labels[i] || [];
          b.classList.remove("med", "quart", "bad", "ghostslot");
          b.style.width = ks.length && !onNumber ? "auto" : "";
          b.style.padding = ks.length && !onNumber ? "0 5px" : "";
          b.innerHTML = (onNumber ? f.sorted[i / 2] : "") + (ks.length ? (onNumber ? " " : "") + `<small>${ks.map(k => short[k]).join("+")}</small>` : "");
          if (ks.length) b.classList.add(status && ks.some(k => !status[k]) ? "bad" : ks.includes("med") ? "med" : "quart");
        });
        if (shown) for (const [, k] of kinds) slots[want[k] * 2].classList.add("ghostslot");
        picks.forEach((b, i) => {
          b.classList.toggle("on", i === sel);
          b.textContent = kinds[i][0] + (mark[kinds[i][1]] === undefined ? "" : " ✓");
        });
      }
      paint();

      /* Step 3: the three values and the interquartile range, all in one go */
      function readValues() {
        after.innerHTML = "";
        el(after, "p", "", "<strong>Step 3.</strong> Write the value of each marker, then work out the interquartile range (Q3 − Q1).");
        const form = el(after, "form", "answer"), fields = [];
        [["Median", values.med], ["Q1", values.q1], ["Q3", values.q3], ["IQR", f.q3 - f.q1]].forEach(([name, value]) => {
          el(form, "label", "", `${name} = `);
          const input = el(form, "input");
          input.type = "text"; input.inputMode = "decimal"; input.setAttribute("aria-label", name); input.style.width = "5em";
          fields.push({name, value, input});
        });
        el(form, "button", "btn primary", "Check").type = "submit";
        const fb = el(after, "div");
        form.addEventListener("submit", e => {
          e.preventDefault();
          const bad = fields.filter(({value, input}) => input.value.trim() === "" || Math.abs(Number(input.value) - value) > 1e-9);
          fields.forEach(({input}) => input.classList.toggle("bad", bad.some(x => x.input === input)));
          if (!bad.length) say(fb, true, `✓ IQR = ${+(f.q3 - f.q1).toFixed(2)}. A bigger IQR means the numbers are more spread out.`);
          else {
            const x = bad[0].name;
            say(fb, false, x === "IQR" ? "✗ Not quite. Subtract Q1 from Q3." : Number.isInteger(want[x === "Median" ? "med" : x.toLowerCase()])
              ? `✗ Check the ${x}: read the number you marked.` : `✗ Check the ${x}: it is halfway between two numbers, so add them and ÷ 2.`);
          }
        });
      }
    }
  }, data, randomData);

  /* ---------- worked example: the median and quartiles are found one step at a time, by the pupil ---------- */
  SIMS.quartileSteps = (box, values) => {
    box.classList.add("simbox");
    const f = five(values), a = f.sorted, n = a.length, half = Math.floor(n / 2), up = Math.ceil(n / 2), odd = n % 2 === 1;
    const num = x => +x.toFixed(2);
    const midOf = (lo, hi) => { const m = hi - lo; return m % 2 ? [lo + (m - 1) / 2] : [lo + m / 2 - 1, lo + m / 2]; };   // index (or two indexes) of the middle of a[lo..hi)
    const how = (lo, hi, name, value) => {
      const [i, j] = midOf(lo, hi), m = hi - lo;
      return j === undefined ? `${name} is the middle of these ${m}: <strong>${num(value)}</strong>.`
        : `These ${m} numbers have two in the middle, so ${name} is halfway between them: (${a[i]} + ${a[j]}) ÷ 2 = <strong>${num(value)}</strong>.`;
    };
    const steps = [
      `Here are the ${n} numbers, in the order they were written down.`,
      "Put them <strong>in order</strong>, smallest first. Always do this first.",
      odd ? `There are ${n} numbers, so the <strong>median</strong> is the middle one, number ${(n + 1) / 2}: <strong>${f.med}</strong>.`
        : `There are ${n} numbers, so the middle is between number ${n / 2} and number ${n / 2 + 1}. The <strong>median</strong> is halfway between them: (${a[n / 2 - 1]} + ${a[n / 2]}) ÷ 2 = <strong>${num(f.med)}</strong>.`,
      `The median splits the list into a <strong>lower half</strong> and an <strong>upper half</strong>${odd ? ", and the median itself is left out" : ""}.`,
      `<strong>Q1</strong> is the middle of the lower half. ${how(0, half, "Q1", f.q1)}`,
      `<strong>Q3</strong> is the middle of the upper half. ${how(up, n, "Q3", f.q3)}`
    ];
    let at = 0;
    const msg = el(box, "div", "fb good"), line = el(box, "div", "chips ordered"), row = el(box, "p", "row");
    const back = press(row, "◀ Back", () => { at--; draw(); }), next = press(row, "Next step ▶", () => { at++; draw(); }, "primary");
    press(row, "Start again", () => { at = 0; draw(); });
    function draw() {
      const list = at === 0 ? values : a;
      const marks = list.map(() => "");
      if (at >= 2) midOf(0, n).forEach(i => { marks[i] = "med"; });
      if (at >= 3) a.forEach((_, i) => { if (!marks[i] || !odd) marks[i] = marks[i] || (i < half ? "lowhalf" : i >= up ? "uphalf" : ""); });
      if (at >= 3 && !odd) midOf(0, n).forEach(i => { marks[i] = i < half ? "lowhalf med" : "uphalf med"; });
      if (at >= 4) midOf(0, half).forEach(i => { marks[i] = "quart"; });
      if (at >= 5) midOf(up, n).forEach(i => { marks[i + 0] = "quart"; });
      line.innerHTML = "";
      list.forEach((v, i) => el(line, "span", "chip " + marks[i], v));
      msg.innerHTML = `<strong>Step ${at + 1} of ${steps.length}.</strong> ${steps[at]}` +
        (at === steps.length - 1 ? ` <strong>Median ${num(f.med)}, Q1 ${num(f.q1)}, Q3 ${num(f.q3)}.</strong> IQR = Q3 − Q1 = ${num(f.q3)} − ${num(f.q1)} = ${num(f.q3 - f.q1)}.` : "");
      back.disabled = at === 0; next.disabled = at >= steps.length - 1;
    }
    draw();
  };

  /* ---------- worked example: mean and standard deviation, one step at a time ---------- */
  SIMS.sdSteps = (box, values) => {
    box.classList.add("simbox");
    const n = values.length, num = x => +x.toFixed(2), total = values.reduce((p, c) => p + c, 0), mean = total / n;
    const dev = values.map(v => num(v - mean)), sq = values.map(v => num((v - mean) ** 2)), ss = num(sq.reduce((p, c) => p + c, 0));
    const s = Math.sqrt(ss / (n - 1));
    const steps = [
      `Here are the ${n} numbers.`,
      `Add them up: Σx = ${values.join(" + ")} = <strong>${num(total)}</strong>.`,
      `<strong>Mean</strong>: x̄ = Σx ÷ n = ${num(total)} ÷ ${n} = <strong>${num(mean)}</strong>.`,
      `Take the mean off each number: <strong>x − x̄</strong>. Some answers are negative.`,
      `Square each answer: <strong>(x − x̄)²</strong>. Now they are all positive. Add them: Σ(x − x̄)² = <strong>${ss}</strong>.`,
      `Divide by <strong>n − 1</strong>, which is ${n - 1} (not ${n}): ${ss} ÷ ${n - 1} = ${num(ss / (n - 1))}.`,
      `Square root it: s = √(${ss} ÷ ${n - 1}) = <strong>${num(s)}</strong>. <strong>The standard deviation is ${num(s)}.</strong>`
    ];
    let at = 0;
    const msg = el(box, "div", "fb good"), holder = el(box, "div", "scroll"), row = el(box, "p", "row");
    const back = press(row, "◀ Back", () => { at--; draw(); }), next = press(row, "Next step ▶", () => { at++; draw(); }, "primary");
    press(row, "Start again", () => { at = 0; draw(); });
    function draw() {
      const cells = list => list.map(v => `<td>${v}</td>`).join("");
      let h = `<tr><th>x</th>${cells(values)}${at >= 1 ? `<th>Σx = ${num(total)}</th>` : ""}</tr>`;
      if (at >= 3) h += `<tr><th>x − x̄</th>${cells(dev)}<td></td></tr>`;
      if (at >= 4) h += `<tr><th>(x − x̄)²</th>${cells(sq)}<th>Σ = ${ss}</th></tr>`;
      holder.innerHTML = `<table class="prop">${h}</table>` + (at >= 2 ? `<p class="sum">Mean x̄ = ${num(mean)}${at >= 5 ? ` &nbsp; ${ss} ÷ ${n - 1} = ${num(ss / (n - 1))}` : ""}${at >= 6 ? ` &nbsp; s = √${num(ss / (n - 1))} = ${num(s)}` : ""}</p>` : "");
      msg.innerHTML = `<strong>Step ${at + 1} of ${steps.length}.</strong> ${steps[at]}`;
      back.disabled = at === 0; next.disabled = at >= steps.length - 1;
    }
    draw();
  };

  /* ---------- draw a boxplot: put the five lines on the grid yourself ---------- */
  SIMS.boxplotLab = (box, data) => lab(box, "📦 Draw the boxplot", (body, values) => {
    const f = five(values);
    el(body, "p", "", `Data: <strong>${values.join(", ")}</strong>`);
    el(body, "p", "soft small", "Work out the five numbers in your jotter. Pick a line below, then tap the scale to put it there. Tap again to move it. Use ◀ ▶ to nudge it.");
    const lo = Math.floor((f.low - 3) / 5) * 5, hi = Math.ceil((f.high + 3) / 5) * 5;
    const parts = [["Lowest value", "low"], ["Lower quartile (Q1)", "q1"], ["Median", "med"], ["Upper quartile (Q3)", "q3"], ["Highest value", "high"]];
    const mine = {};
    let sel = 0, status = null, shown = false;   // status: which lines were marked right after "Check"
    const chips = el(body, "div", "chips"), holder = el(body, "div", "scroll"), controls = el(body, "p", "row"), msg = el(body, "div");
    const picks = parts.map(([name], i) => press(chips, name, () => { sel = i; draw(); }, "chip"));
    const clamp = v => Math.min(hi, Math.max(lo, v));
    const put = v => {
      mine[parts[sel][1]] = clamp(v);
      status = null; shown = false; msg.innerHTML = "";
      const open = parts.findIndex(([, key]) => mine[key] === undefined);
      if (open >= 0) sel = open;
      draw();
    };
    const g = plane(holder, {x0: lo, x1: hi, y0: 0, y1: 1, xStep: 5, w: 520, h: 150}, x => put(snap(x, 0.5)));
    let minor = "";
    for (let x = lo; x <= hi; x++) minor += `<path class="axis" d="M${g.px(x)} 110 v${x % 5 ? 4 : 7}"/>`;
    g.svg.insertAdjacentHTML("beforeend", minor);
    const nudge = d => { const key = parts[sel][1]; put((mine[key] === undefined ? lo : mine[key]) + d); };
    press(controls, "◀", () => nudge(-0.5)).setAttribute("aria-label", "Move line left");
    press(controls, "▶", () => nudge(0.5)).setAttribute("aria-label", "Move line right");
    press(controls, "Check my boxplot", () => {
      if (parts.some(([, key]) => mine[key] === undefined)) return say(msg, false, "Put all five lines on the grid first.");
      status = {};
      parts.forEach(([, key]) => { status[key] = Math.abs(mine[key] - f[key]) < 1e-9; });
      const wrong = parts.filter(([, key]) => !status[key]).map(([name]) => name.toLowerCase());
      if (!wrong.length) say(msg, true, `✓ Your boxplot is correct. The box holds the middle half of the data. IQR = ${f.q3} − ${f.q1} = ${+(f.q3 - f.q1).toFixed(2)}.`);
      else {
        say(msg, false, `✗ Check your ${wrong.join(", ")}. The wrong lines are red. Move them and check again.`);
        press(el(msg, "p", "row"), "Show me the correct boxplot", () => { shown = true; draw(); });
      }
      draw();
    }, "primary");
    function draw() {
      const x = v => g.px(v), stick = (v, cls) => `<path class="${cls}" d="M${x(v)} 40 V80"/>`;
      const shape = (v, cls) => `<path class="${cls}" d="M${x(v.q1)} 40 H${x(v.q3)} M${x(v.q1)} 80 H${x(v.q3)} M${x(v.low)} 60 H${x(v.q1)} M${x(v.q3)} 60 H${x(v.high)}"/>` +
        ["low", "q1", "med", "q3", "high"].map(k => stick(v[k], cls)).join("");
      let s = "";
      if (shown) s += shape(f, "ghost");
      const all = parts.every(([, key]) => mine[key] !== undefined);
      if (all) s += `<path class="mine" d="M${x(mine.q1)} 40 H${x(mine.q3)} M${x(mine.q1)} 80 H${x(mine.q3)} M${x(mine.low)} 60 H${x(mine.q1)} M${x(mine.q3)} 60 H${x(mine.high)}"/>`;
      parts.forEach(([name, key], i) => {
        if (mine[key] === undefined) return;
        const cls = status ? (status[key] ? "mine" : "point") : i === sel ? "try" : "mine";
        s += stick(mine[key], cls) + `<text x="${x(mine[key])}" y="30" text-anchor="middle">${mine[key]}</text>`;
      });
      g.layer.innerHTML = s;
      picks.forEach((b, i) => {
        b.classList.toggle("on", i === sel);
        b.textContent = parts[i][0] + (mine[parts[i][1]] === undefined ? "" : ` · ${mine[parts[i][1]]}`);
      });
    }
    draw();
  }, data, randomData);

  /* ---------- worked example: the boxplot is built one step at a time, by the pupil ---------- */
  SIMS.boxplotSteps = (box, f) => {
    box.classList.add("simbox");
    const lo = Math.floor((f.low - 3) / 5) * 5, hi = Math.ceil((f.high + 3) / 5) * 5;
    const steps = [
      ["Draw a number line that goes from below the lowest value to above the highest. Here it goes from " + lo + " to " + hi + ".", ""],
      [`Mark the <strong>lowest value</strong>: ${f.low}.`, "low"],
      [`Mark the <strong>lower quartile</strong>: Q1 = ${f.q1}.`, "q1"],
      [`Mark the <strong>median</strong>: ${f.med}.`, "med"],
      [`Mark the <strong>upper quartile</strong>: Q3 = ${f.q3}.`, "q3"],
      [`Mark the <strong>highest value</strong>: ${f.high}.`, "high"],
      [`Draw the <strong>box</strong> from Q1 (${f.q1}) to Q3 (${f.q3}), with the line at the median (${f.med}) inside it.`, "box"],
      [`Draw the <strong>whiskers</strong>: from the box out to the lowest (${f.low}) and highest (${f.high}) values.`, "whiskers"]
    ];
    let at = 0;
    const msg = el(box, "div", "fb good"), holder = el(box, "div", "scroll"), row = el(box, "p", "row");
    const g = plane(holder, {x0: lo, x1: hi, y0: 0, y1: 1, xStep: 5, w: 520, h: 150}, () => {});
    let minor = "";
    for (let x = lo; x <= hi; x++) minor += `<path class="axis" d="M${g.px(x)} 110 v${x % 5 ? 4 : 7}"/>`;
    g.svg.insertAdjacentHTML("beforeend", minor);
    const back = press(row, "◀ Back", () => { at--; draw(); }), next = press(row, "Next step ▶", () => { at++; draw(); }, "primary");
    press(row, "Start again", () => { at = 0; draw(); });
    function draw() {
      const x = v => g.px(v), keys = ["low", "q1", "med", "q3", "high"];
      let s = "";
      steps.slice(1, at + 1).forEach(([, k], i) => {
        const now = i + 1 === at;
        if (keys.includes(k)) s += `<path class="${now ? "try" : "mine"}" d="M${x(f[k])} 40 V80"/><text x="${x(f[k])}" y="30" text-anchor="middle">${f[k]}</text>`;
      });
      if (at >= 6) s += `<path class="${at === 6 ? "try" : "mine"}" d="M${x(f.q1)} 40 H${x(f.q3)} M${x(f.q1)} 80 H${x(f.q3)}"/>`;
      if (at >= 7) s += `<path class="try" d="M${x(f.low)} 60 H${x(f.q1)} M${x(f.q3)} 60 H${x(f.high)}"/>`;
      g.layer.innerHTML = s;
      msg.innerHTML = `<strong>Step ${at + 1} of ${steps.length}.</strong> ${steps[at][0]}` +
        (at === steps.length - 1 ? " <strong>The boxplot is finished.</strong> The box holds the middle half of the data." : "");
      back.disabled = at === 0; next.disabled = at >= steps.length - 1;
    }
    draw();
  };

  /* ---------- scatter graph and line of best fit ---------- */
  const SCATTERS = [
    {x: "Temperature (°C)", y: "Ice creams sold", xs: [10, 26, 2], ys: [20, 100, 10], m: 4, c: -12},
    {x: "Age of car (years)", y: "Value (£100s)", xs: [0, 12, 1], ys: [0, 100, 10], m: -7, c: 90},
    {x: "Hours of revision", y: "Test mark (%)", xs: [0, 12, 1], ys: [0, 100, 10], m: 6, c: 25},
    {x: "Height above sea (100 m)", y: "Temperature (°C)", xs: [0, 12, 1], ys: [0, 20, 2], m: -1.2, c: 17}
  ];
  const randomScatter = () => {
    const s = SCATTERS[rnd(0, SCATTERS.length - 1)], [x0, x1, step] = s.xs, [y0, y1, ys] = s.ys, small = ys / 2;
    const xs = shuffle(Array.from({length: (x1 - x0) / step - 1}, (_, i) => x0 + step * (i + 1))).slice(0, 8).sort((a, b) => a - b);
    const points = xs.map(x => [x, Math.min(y1 - small, Math.max(y0 + small, snap(s.m * x + s.c + rnd(-1, 1) * ys * (rnd(0, 1) + 0.5), small)))]);
    return {...s, points};
  };
  SIMS.scatterLab = (box, data) => lab(box, "✏️ Plot the scatter graph", (body, d) => {
    const [x0, x1, xStep] = d.xs, [y0, y1, yStep] = d.ys, half = yStep / 2, n = d.points.length;
    el(body, "div", "scroll", `<table class="prop"><tr><th>${d.x}</th>${d.points.map((p, i) => `<td data-i="${i}">${p[0]}</td>`).join("")}</tr>
      <tr><th>${d.y}</th>${d.points.map((p, i) => `<td data-i="${i}">${p[1]}</td>`).join("")}</tr></table>`);
    const ask = el(body, "p"), holder = el(body, "div"), msg = el(body, "div"), buttons = el(body, "p", "row"), after = el(body, "div");
    const plotted = new Set();
    let ends = [], fitted = null, model = null;
    const mean = i => d.points.reduce((t, p) => t + p[i], 0) / n;
    const slope = d.points.reduce((t, p) => t + (p[0] - mean(0)) * (p[1] - mean(1)), 0) / d.points.reduce((t, p) => t + (p[0] - mean(0)) ** 2, 0);
    const best = x => mean(1) + slope * (x - mean(0));   // the calculated line of best fit: through the mean point
    const g = plane(holder, {x0, x1, y0, y1, xStep, yStep, xLabel: d.x, yLabel: d.y}, (x, y) => {
      const sx = snap(x, xStep), sy = snap(y, half);
      if (sx < x0 || sx > x1 || sy < y0 || sy > y1 || fitted) return;
      if (plotted.size < n) {
        const i = d.points.findIndex(([wx, wy]) => wx === sx && wy === sy);
        if (i < 0) return say(msg, false, `✗ (${sx}, ${sy}) is not in the table. Go along first, then up.`);
        if (plotted.has(i)) return say(msg, false, `✗ You have already plotted (${sx}, ${sy}).`);
        plotted.add(i);
        msg.innerHTML = "";
      } else if (!model) {
        ends = ends.length === 2 ? [[sx, sy]] : [...ends, [sx, sy]];
        msg.innerHTML = "";
      }
      draw();
    });
    const cross = ([x, y]) => `<path class="point" d="M${g.px(x) - 5} ${g.py(y) - 5} l10 10 m0 -10 l-10 10"/>`;
    const first = d.points[0][0], last = d.points[n - 1][0];
    const mineLine = () => {
      if (ends.length < 2 || ends[0][0] === ends[1][0]) return null;
      const [[ax, ay], [bx, by]] = ends, m = (by - ay) / (bx - ax);
      return x => ay + m * (x - ax);
    };
    function draw() {
      const ln = mineLine();
      let s = "";
      if (model) s += `<path class="ghost" d="M${g.px(first)} ${g.py(best(first))} L${g.px(last)} ${g.py(best(last))}"/><circle class="meanpt" cx="${g.px(mean(0))}" cy="${g.py(mean(1))}" r="7"/>`;
      s += [...plotted].map(i => cross(d.points[i])).join("") + ends.map(([x, y]) => `<circle class="end" cx="${g.px(x)}" cy="${g.py(y)}" r="5"/>`).join("");
      if (ln) s += `<path class="${fitted ? "mine" : "try"}" d="M${g.px(first)} ${g.py(ln(first))} L${g.px(last)} ${g.py(ln(last))}"/>`;
      g.layer.innerHTML = s;
      body.querySelectorAll("td").forEach(td => td.classList.toggle("done", plotted.has(+td.dataset.i)));
      buttons.innerHTML = "";
      if (plotted.size < n) ask.innerHTML = `<strong>Step 1.</strong> Plot the points from the table, in any order. Tap the grid at (${d.x.split(" (")[0].toLowerCase()}, ${d.y.toLowerCase()}). <strong>${plotted.size} of ${n}</strong> plotted.`;
      else if (!fitted) {
        ask.innerHTML = `<strong>Step 2.</strong> Draw your line of best fit: tap where it should <strong>start</strong>, then where it should <strong>end</strong>. Tap again to redraw.`;
        if (ln) {
          press(buttons, "Compare with the best line", compare, "primary");
          press(buttons, "Clear my line", () => { ends = []; msg.innerHTML = ""; draw(); });
        }
      } else ask.innerHTML = "";
    }
    /* Compare the pupil's line with the calculated one: how far apart at each end, and the usual checks. */
    function compare() {
      const ln = mineLine(), [[ax], [bx]] = ends;
      model = true;
      const gapL = Math.abs(ln(first) - best(first)), gapR = Math.abs(ln(last) - best(last)), gap = Math.max(gapL, gapR);
      const above = d.points.filter(p => p[1] > ln(p[0])).length, below = d.points.filter(p => p[1] < ln(p[0])).length;
      const notes = [];
      if (Math.abs(bx - ax) < (x1 - x0) / 3) notes.push("Your line is short. Draw it across most of the crosses.");
      if ((ln(last) - ln(first)) * slope <= 0) notes.push("Your line goes the opposite way to the crosses.");
      if (n >= 6 && (above < 2 || below < 2)) notes.push("Aim to have some crosses above your line and some below.");
      const ok = !notes.length && gap <= yStep * 1.25;
      const rating = gap <= yStep * 0.5 ? "Excellent: almost exactly on the best line." : gap <= yStep * 1.25 ? "Good: close to the best line." : "Not close yet: your line is quite far from the best line.";
      say(msg, ok, `${ok ? "✓" : "✗"} ${rating} <br>The green dashed line is the calculated line of best fit. It goes through the mean point (the green ring). At the left end yours is ${+gapL.toFixed(1)} away, at the right end ${+gapR.toFixed(1)} away.` +
        (notes.length ? "<br>" + notes.join(" ") : ""));
      if (ok) { fitted = ln; draw(); questions(); }
      else { draw(); buttons.innerHTML = ""; press(buttons, "Draw my line again", () => { model = null; ends = []; msg.innerHTML = ""; draw(); }, "primary"); }
    }
    function questions() {
      after.innerHTML = "";
      const right = slope => slope > 0 ? "Positive" : "Negative";
      el(after, "p", "", "<strong>Step 3.</strong> How are the two things linked? (This is called correlation.)");
      const row = el(after, "p", "row"), said = el(after, "div");
      ["Positive", "Negative", "No"].forEach(t => press(row, t + " correlation", () => {
        const ok = t === right(d.m);
        say(said, ok, ok ? "✓ Yes." : "✗ Read left to right. Do the crosses go up or down?");
      }));
      const at = x0 + xStep * Math.round((d.points[3][0] + d.points[4][0]) / 2 / xStep - x0 / xStep);
      el(after, "p", "", `<strong>Step 4.</strong> Use <em>your</em> line to estimate the ${lower(d.y)} when the ${lower(d.x)} is ${at}.`);
      const form = el(after, "form", "answer"), input = el(form, "input"), fb = el(form, "span");
      input.type = "text"; input.inputMode = "decimal"; input.setAttribute("aria-label", "Estimate");
      el(form, "button", "btn primary", "Check").type = "submit";
      form.addEventListener("submit", e => {
        e.preventDefault();
        const ok = input.value.trim() !== "" && Math.abs(Number(input.value) - fitted(at)) <= half + 1e-9;
        fb.textContent = ok ? `✓ That matches your line. The best line gives about ${+best(at).toFixed(1)}.` : `✗ Go up from ${at} to your line, then across to the scale.`;
      });
    }
    draw();
  }, data, randomScatter);

  /* ---------- line graph ---------- */
  const randomLine = () => {
    const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    let v = rnd(3, 8) * 10;
    const values = names.map(() => (v = Math.min(190, Math.max(10, v + rnd(-3, 5) * 10))));
    return {names, values};
  };
  SIMS.lineLab = (box, data) => lab(box, "📈 Plot the line graph", (body, d) => {
    const n = d.values.length;
    el(body, "div", "scroll", `<table class="prop"><tr><th>Month</th>${d.names.map((x, i) => `<td data-i="${i}">${x}</td>`).join("")}</tr>
      <tr><th>Visitors</th>${d.values.map((x, i) => `<td data-i="${i}">${x}</td>`).join("")}</tr></table>`);
    const ask = el(body, "p"), holder = el(body, "div"), controls = el(body, "p", "row"), msg = el(body, "div");
    const mine = {};   // month number -> value the pupil has plotted
    let status = null, shown = false;
    const g = plane(holder, {x0: 0, x1: n - 1, y0: 0, y1: 200, xStep: 1, yStep: 20, xLabel: "Month", yLabel: "Visitors", xNames: d.names, w: 460}, (x, y) => {
      const i = Math.round(x), v = snap(y, 10);
      if (i < 0 || i > n - 1 || v < 0 || v > 200) return;
      mine[i] = v;   // tapping a month again moves its point
      status = null; shown = false; msg.innerHTML = "";
      draw();
    });
    const cross = (x, y, cls) => `<path class="${cls}" d="M${x - 5} ${y - 5} l10 10 m0 -10 l-10 10"/>`;
    const joined = (vals, idx, cls) => idx.length > 1 ? `<path class="${cls}" d="M${idx.map(i => `${g.px(i)} ${g.py(vals[i])}`).join(" L")}"/>` : "";
    press(controls, "Check my graph", () => {
      const missing = d.names.filter((_, i) => mine[i] === undefined);
      if (missing.length) return say(msg, false, `Plot every month first. Still to do: ${missing.join(", ")}.`);
      status = d.values.map((v, i) => mine[i] === v);
      const wrong = d.names.filter((_, i) => !status[i]);
      if (!wrong.length) say(msg, true, "✓ Your graph is correct. Points are joined in order with straight lines.");
      else {
        say(msg, false, `✗ Check ${wrong.join(", ")}. The wrong points are red. Tap that month again to move its point.`);
        press(el(msg, "p", "row"), "Show me the correct graph", () => { shown = true; draw(); });
      }
      draw();
    }, "primary");
    press(controls, "Clear", () => { for (const k of Object.keys(mine)) delete mine[k]; status = null; shown = false; msg.innerHTML = ""; draw(); });
    function draw() {
      const have = d.values.map((_, i) => i).filter(i => mine[i] !== undefined);
      let s = "";
      if (shown) s += joined(d.values, d.values.map((_, i) => i), "ghost") + d.values.map((v, i) => `<circle class="meanpt" cx="${g.px(i)}" cy="${g.py(v)}" r="7"/>`).join("");
      s += joined(mine, have, "mine") + have.map(i => cross(g.px(i), g.py(mine[i]), status && status[i] ? "mine" : "point")).join("");
      g.layer.innerHTML = s;
      body.querySelectorAll("td").forEach(td => td.classList.toggle("done", mine[+td.dataset.i] !== undefined));
      ask.innerHTML = have.length < n ? `Plot every point from the table, in any order. Tap the grid above the month, at the right height. <strong>${have.length} of ${n}</strong> plotted.`
        : "All points plotted. Check your graph.";
    }
    draw();
  }, data, randomLine);

  /* ---------- comparison sentences ---------- */
  const CONTEXTS = [["weights of the bags", "Shop A", "Shop B", "kg"], ["race times", "Team X", "Team Y", "seconds"], ["test marks", "Class A", "Class B", "marks"], ["journey times", "Route 1", "Route 2", "minutes"]];
  const randomComparison = () => {
    const [what, a, b, unit] = CONTEXTS[rnd(0, CONTEXTS.length - 1)];
    const m = rnd(20, 50), s = rnd(2, 6);
    return {what, a, b, unit, ma: m, mb: m + (rnd(0, 1) ? 1 : -1) * rnd(2, 9), sa: s, sb: s + rnd(1, 5) * (rnd(0, 1) || s < 4 ? 1 : -1)};
  };
  SIMS.compareLab = box => lab(box, "🗣️ Write the two comparisons", (body, d) => {
    el(body, "table", "prop", `<tr><th></th><th>Mean (${d.unit})</th><th>Standard deviation</th></tr>
      <tr><th>${d.a}</th><td>${d.ma}</td><td>${d.sa}</td></tr><tr><th>${d.b}</th><td>${d.mb}</td><td>${d.sb}</td></tr>`);
    const one = (heading, opener, steps, names) => {
      el(body, "h4", "", heading);
      const area = el(body, "div");
      let k = 0;
      const step = () => {
        if (k >= steps.length) return build();
        const [q, options, right] = steps[k];
        const p = el(area, "div", "step", `<strong>Step ${k + 1}.</strong> ${q}`), row = el(p, "div", "row"), fb = el(p, "div");
        options.forEach(o => press(row, o, e => {
          if (o !== right) return say(fb, false, "✗ Look at the table again.");
          fb.innerHTML = "";
          e.currentTarget.classList.add("on");
          row.querySelectorAll("button").forEach(x => { x.disabled = true; });
          k++;
          step();
        }));
      };
      const build = () => {
        const p = el(area, "div", "step", "<strong>Now write the sentence.</strong>"), line = el(p, "div", "frame"), fb = el(p, "div");
        const pick = choices => {
          const s = el(line, "select");
          s.innerHTML = `<option value="">choose…</option>` + choices.map(c => `<option>${c}</option>`).join("");
          return s;
        };
        line.append(opener);
        const first = pick([names[0], names[1]]);
        line.append(" are ");
        const word = pick(["bigger", "more spread out"]);
        line.append(" than for ");
        const second = pick([names[0], names[1]]);
        line.append(".");
        const winner = steps[1][2], loser = names.find(x => x !== winner), phrase = heading === "Average" ? "bigger" : "more spread out";
        press(el(p, "p", "row"), "Check my sentence", () => {
          const ok = first.value === winner && word.value === phrase && second.value === loser;
          say(fb, ok, ok ? `✓ ${opener}${winner} are ${phrase} than for ${loser}.`
            : !first.value || !word.value || !second.value ? "Fill every blank first."
            : word.value !== phrase ? `✗ This sentence is about ${heading.toLowerCase()}, so which word fits?` : "✗ Check which one has the bigger number.");
        }, "primary");
      };
      step();
    };
    const names = [d.a, d.b], bigMean = d.ma > d.mb ? d.a : d.b, bigSd = d.sa > d.sb ? d.a : d.b;
    one("Average", `On average, the ${d.what} for `, [["Which number tells you about the average?", ["Mean", "Standard deviation"], "Mean"], ["Whose mean is bigger?", names, bigMean]], names);
    one("Spread", `The ${d.what} for `, [["Which number tells you how spread out they are?", ["Mean", "Standard deviation"], "Standard deviation"], ["Whose standard deviation is bigger?", names, bigSd]], names);
  }, null, randomComparison);

  /* ---------- build a stem-and-leaf diagram, order it, then read it ---------- */
  const randomStems = () => {
    const unit = ["minutes", "customers", "marks", "years"][rnd(0, 3)], n = rnd(11, 15);
    return {unit, values: Array.from({length: n}, () => rnd(1, 5) * 10 + rnd(0, 9))};
  };
  SIMS.stemLeafLab = (box, data) => lab(box, "🌿 Build a stem-and-leaf diagram", (body, d) => {
    const {values, unit} = d, sorted = [...values].sort((a, b) => a - b), n = sorted.length;
    const stems = [...new Set(sorted.map(v => Math.floor(v / 10)))];
    const lo = Math.min(...stems), hi = Math.max(...stems), rows = [];
    for (let s = lo; s <= hi; s++) rows.push(s);
    const leaves = Object.fromEntries(rows.map(s => [s, []]));   // leaves in the order the pupil put them
    const done = Object.fromEntries(rows.map(s => [s, 0]));       // how many leaves of the row are in order
    let sel = null, placed = 0;
    el(body, "p", "", "<strong>Step 1.</strong> Tap a number, then tap the row for its tens. Only the units digit goes in the row.");
    const pool = el(body, "div", "chips"), out = el(body, "div"), table = el(body, "table", "prop stem sl"), after = el(body, "div");
    let selChip = null;
    shuffle(values).forEach(v => press(pool, v, e => {
      selChip = e.currentTarget; sel = v;
      pool.querySelectorAll(".chip").forEach(x => x.classList.toggle("med", x === selChip));
      out.innerHTML = "";
    }, "chip"));
    const stage = () => placed < n ? 1 : rows.some(s => done[s] < leaves[s].length) ? 2 : 3;
    const paint = () => {
      table.innerHTML = rows.map(s => {
        const sortedPart = leaves[s].slice(0, done[s]).map(l => `<span class="chip ok">${l}</span>`).join("");
        return `<tr data-s="${s}"><th>${s}</th><td>${sortedPart}<span class="rest"></span></td></tr>`;
      }).join("");
      rows.forEach(s => {
        const tr = table.querySelector(`tr[data-s="${s}"]`), rest = tr.querySelector(".rest");
        if (stage() === 1) { tr.onclick = () => put(s); tr.classList.add("tap"); }
        const todo = leaves[s].slice(done[s]);
        todo.forEach(l => {
          const b = press(rest, l, () => order(s, l, b), "chip");
          b.disabled = stage() === 1;
        });
      });
    };
    const put = s => {
      if (!selChip) return say(out, false, "Tap a number first, then its row.");
      if (Math.floor(sel / 10) !== s) return say(out, false, `✗ ${sel} is ${Math.floor(sel / 10)} ten${Math.floor(sel / 10) === 1 ? "" : "s"} and ${sel % 10} unit${sel % 10 === 1 ? "" : "s"}, so it goes in row ${Math.floor(sel / 10)}.`);
      leaves[s].push(sel % 10); placed++;
      selChip.disabled = true; selChip.classList.remove("med"); selChip = null; sel = null;
      out.innerHTML = "";
      paint();
      if (placed === n) { pool.hidden = true; step2(); }
    };
    const order = (s, l, b) => {
      const left = leaves[s].slice(done[s]);
      if (l !== Math.min(...left)) return say(out, false, `✗ Not ${l} yet. Row ${s} has a smaller leaf still to go.`);
      const at = leaves[s].indexOf(l, done[s]);
      leaves[s].splice(at, 1); leaves[s].splice(done[s], 0, l); done[s]++;
      out.innerHTML = "";
      paint();
      if (stage() === 3) step3();
    };
    function step2() {
      el(after, "p", "", "<strong>Step 2.</strong> Now put each row in order. Tap its leaves, smallest first.");
      // rows with one leaf are already in order
      rows.forEach(s => { if (leaves[s].length <= 1) done[s] = leaves[s].length; });
      paint();
      if (stage() === 3) step3();
    }
    function step3() {
      after.innerHTML = "";
      const mid = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
      const counts = {}; sorted.forEach(v => { counts[v] = (counts[v] || 0) + 1; });
      const top = Math.max(...Object.values(counts)), modes = Object.keys(counts).filter(v => counts[v] === top).map(Number);
      say(out, true, "✓ Diagram finished. Every row is in order.");
      el(after, "p", "", `<strong>Key:</strong> ${lo} | ${sorted[0] % 10} = ${lo * 10 + sorted[0] % 10} ${unit}. <strong>Step 3.</strong> Use your diagram to answer. Give whole values (stem and leaf), not just the leaf.`);
      const ask = [["How many values are there?", "n", [n], "Count every leaf."],
        ["Mode", "mode", top > 1 ? modes : [], "The value that appears most often. Look for the repeated leaf in a row, and give the whole number."],
        ["Median", "median", [mid], `The middle value of the ordered list. With ${n} values, ${n % 2 ? `it is value number ${(n + 1) / 2}` : `it is halfway between values ${n / 2} and ${n / 2 + 1}`}.`],
        ["Range", "range", [sorted[n - 1] - sorted[0]], "Highest value minus lowest value. The lowest is the first leaf, the highest is the last."]];
      const form = el(after, "div", "readvalues"), inputs = ask.map(([label, key, ok, hint]) => {
        const p = el(form, "p", "", `<label>${label} = </label>`), i = el(p, "input");
        i.type = "text"; i.inputMode = "decimal"; i.style.width = "5em";
        if (key === "mode" && !ok.length) { i.placeholder = "none"; }
        return {i, key, ok, hint};
      });
      const msg = el(after, "div");
      press(el(after, "p", "row"), "Check my answers", () => {
        let all = true;
        inputs.forEach(({i, ok, key}) => {
          const raw = i.value.trim().toLowerCase();
          const good = key === "mode" && !ok.length ? (raw === "" || raw === "none" || raw === "no mode") : raw !== "" && ok.includes(+raw);
          i.classList.toggle("bad", !good); if (!good) all = false;
        });
        if (all) return say(msg, true, `✓ All correct. The median is ${mid}, so ${Math.floor(n / 2)} value${Math.floor(n / 2) === 1 ? "" : "s"} are below it and as many above.`);
        const first = inputs.find(({i}) => i.classList.contains("bad"));
        say(msg, false, `✗ The red ones are not right. ${first.hint}`);
      }, "primary");
    }
    paint();
  }, data, randomStems);

  /* Where each one sits: [lesson id, heading, [[section number, picture]]] */
  window.STATS_LABS = [["finance-and-statistics-comparing-data-sets", "Do it yourself",
    [[1, "quartileLab"], [2, "boxplotLab"], [5, "compareLab"], [6, "lineLab"], [7, "scatterLab"]]],
    ["finance-and-statistics-statistical-graphs", "Do it yourself", [[4, "stemLeafLab"]]]];
  /* practice skills that offer a "Plot it yourself" button */
  window.SKILL_LABS = {"Median and Quartiles": "quartileLab", "Interquartile Range and Spread": "quartileLab",
    "Constructing Boxplots": "boxplotLab", "Comparing Boxplots": "boxplotLab", "Scatter Graphs": "scatterLab", "Line Graphs": "lineLab",
    "Comparing Mean and Standard Deviation": "compareLab", "Stem-and-Leaf Diagrams": "stemLeafLab"};
  /* the numbers behind a "Key: 2 | 5 = 25 units" diagram printed in a question */
  window.parseStemLeaf = html => {
    const m = html.match(/<pre>([\s\S]*?)<\/pre>/); if (!m) return undefined;
    const values = [], key = m[1].match(/Key: .*? = \d+ (.+)/);
    m[1].split("\n").forEach(line => { const r = line.match(/^(\d+) \| ([\d ]+)$/); if (r) r[2].trim().split(" ").forEach(l => values.push(+r[1] * 10 + +l)); });
    return values.length ? {values, unit: key ? key[1].trim() : "units"} : undefined;
  };
})();
