/* Very simple picture simulations for statistics and probability, plus the lesson placements for these
   and for stats_labs.js. Needs extras.js, ratio_sims.js (SIM_KIT) and stats_labs.js first. */
(function () {
  const {sim, icons, plural} = window.SIM_KIT;
  const SIMS = window.SIMS;
  const dp = (v, n = 2) => +v.toFixed(n);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const frac = (n, d) => { const g = gcd(n, d) || 1; return `${n / g}/${d / g}`; };
  const bar = (label, value, max, cls = "", shown = value) =>
    `<div class="vbar"><span>${label}</span><div class="track"><i class="${cls}" style="width:${Math.max(0.5, 100 * value / max)}%"></i></div><strong>${shown}</strong></div>`;
  /* dots stacked on a number line from 0 to 20 */
  const dots = (values, mean, cls = "dot") => {
    const seen = {};
    let s = `<svg class="drawing dotline" viewBox="0 0 440 130"><path class="ink" d="M20 105 H420"/>`;
    for (let x = 0; x <= 20; x += 2) s += `<text x="${20 + 20 * x}" y="122" text-anchor="middle">${x}</text>`;
    for (const v of values) { seen[v] = (seen[v] || 0) + 1; s += `<circle class="${cls}" cx="${20 + 20 * v}" cy="${105 - 15 * seen[v] + 6}" r="7"/>`; }
    return s + (mean === undefined ? "" : `<path class="accent dash" d="M${20 + 20 * mean} 10 V105"/><text class="hi" x="${20 + 20 * mean}" y="10" text-anchor="middle">mean ${dp(mean)}</text>`) + `</svg>`;
  };

  SIMS.balance = box => sim(box, {
    title: "⚖️ The mean is the average", ask: "Five pupils scored these marks. Move the last pupil's mark and watch the mean and median.",
    sliders: [{key: "v", label: "Fifth mark", min: 0, max: 20, value: 8}],
    draw({v}) {
      const data = [5, 7, 8, 10, v], total = data.reduce((a, b) => a + b), sorted = [...data].sort((a, b) => a - b);
      return dots(data, total / 5) + `<p class="sum">Mean = (5 + 7 + 8 + 10 + ${v}) ÷ 5 = <strong>${dp(total / 5)}</strong><br>
        Median (middle of ${sorted.join(", ")}) = <strong>${sorted[2]}</strong><br>One unusual value drags the mean much more than the median.</p>`;
    }
  });

  SIMS.iqrSpread = box => sim(box, {
    title: "↔️ The interquartile range measures the spread of the middle", ask: "Spread the 12 numbers out. Watch the box (Q1 to Q3) and the IQR.",
    sliders: [{key: "k", label: "How spread out", min: 1, max: 5, value: 2}],
    draw({k}) {
      const data = [-4, -3, -2.5, -2, -1, -0.5, 0.5, 1, 2, 2.5, 3, 4].map(o => 10 + Math.round(o * k) / 2);
      const med = a => a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2;
      const q1 = med(data.slice(0, 6)), q3 = med(data.slice(6)), x = v => 20 + 20 * v;
      const picture = dots(data).replace("</svg>", `<rect class="accent" x="${x(q1)}" y="14" width="${x(q3) - x(q1)}" height="26" fill="none" stroke-width="3"/>
        <text x="${x(q1)}" y="10" text-anchor="middle">Q1 ${dp(q1)}</text><text x="${x(q3)}" y="10" text-anchor="middle">Q3 ${dp(q3)}</text></svg>`);
      return picture + bar("Interquartile range", q3 - q1, 12, "less", dp(q3 - q1)) +
        `<p class="sum">IQR = Q3 − Q1 = ${dp(q3)} − ${dp(q1)} = <strong>${dp(q3 - q1)}</strong><br>${q3 - q1 < 2 ? "The middle numbers are close together: not very spread out." : "A bigger IQR → the middle numbers are <strong>more spread out</strong>."}</p>`;
    }
  });

  SIMS.spread = box => sim(box, {
    title: "↔️ Standard deviation measures spread", ask: "The average stays at 10. Spread the dots out.",
    sliders: [{key: "k", label: "How far apart", min: 0, max: 5, value: 2}],
    draw({k}) {
      const data = [10 - 2 * k, 10 - k, 10, 10, 10 + k, 10 + 2 * k];
      const squares = data.reduce((t, x) => t + (x - 10) ** 2, 0), s = Math.sqrt(squares / 5);
      return dots(data, 10) + bar("Standard deviation", s, 7, "less", dp(s)) +
        `<p class="sum">${k === 0 ? "Every value is the same: no spread at all." : "Further from the mean → bigger standard deviation → <strong>more spread out</strong> (less consistent)."}</p>`;
    }
  });

  SIMS.twoSets = box => sim(box, {
    title: "👥 Comparing two groups", ask: "Change each group's average and spread. Read the two sentences.",
    sliders: [{key: "ma", label: "Group A average", min: 5, max: 15, value: 8}, {key: "sa", label: "Group A spread", min: 1, max: 4, value: 1},
      {key: "mb", label: "Group B average", min: 5, max: 15, value: 12}, {key: "sb", label: "Group B spread", min: 1, max: 4, value: 3}],
    draw({ma, sa, mb, sb}) {
      const set = (m, s) => [m - s, m - Math.round(s / 2), m, m, m + Math.round(s / 2), m + s].map(v => Math.max(0, Math.min(20, v)));
      return `<strong>Group A</strong>${dots(set(ma, sa))}<strong>Group B</strong>${dots(set(mb, sb), undefined, "dot b")}
        <p class="sum">${ma === mb ? "The averages are the same." : `On average, Group ${ma > mb ? "A" : "B"} is <strong>bigger than</strong> Group ${ma > mb ? "B" : "A"}.`}<br>
        ${sa === sb ? "The spreads are the same." : `Group ${sa > sb ? "A" : "B"} is <strong>more spread out than</strong> Group ${sa > sb ? "B" : "A"}.`}</p>`;
    }
  });

  /* ---------- probability ---------- */
  SIMS.counters = box => sim(box, {
    title: "🔴 A bag of counters", ask: "What is the chance of picking a red one?",
    sliders: [{key: "r", label: "Red counters", min: 0, max: 10, value: 3}, {key: "b", label: "Blue counters", min: 1, max: 10, value: 7}],
    draw({r, b}) {
      const t = r + b;
      return `<p>${icons(r, "🔴")} ${icons(b, "🔵")}</p><p class="sum">P(red) = red ÷ all = <strong>${r}/${t}</strong>${gcd(r, t) > 1 ? ` = ${frac(r, t)}` : ""}<br>
        as a decimal ${dp(r / t, 3)} &emsp; as a percentage ${dp(100 * r / t, 1)}%</p>`;
    }
  });

  SIMS.twoWay = box => sim(box, {
    title: "🚌 Reading a table", ask: "Thirty pupils: how do they travel? <strong>Which group are you choosing from?</strong>",
    sliders: [{key: "q", label: "Question", min: 1, max: 3, value: 1, show: v => v}],
    draw({q}) {
      const hi = (on, v) => `<td class="${on ? "now" : ""}">${v}</td>`;
      const rows = [["S3", 8, 5, 3], ["S4", 4, 6, 4]];
      const asks = [["A pupil is chosen. P(walks)?", "12/30 = 2/5", "Choose from <strong>everyone</strong> (30)."],
        ["An S4 pupil is chosen. P(travels by car)?", "4/14 = 2/7", "Choose from <strong>S4 only</strong> (14)."],
        ["A bus traveller is chosen. P(is in S3)?", "5/11", "Choose from <strong>bus travellers only</strong> (11)."]][q - 1];
      return `<table class="prop"><tr><th></th><th>Walk</th><th>Bus</th><th>Car</th><th>Total</th></tr>` + rows.map((r, i) =>
        `<tr><th>${r[0]}</th>${[1, 2, 3].map(c => hi((q === 1 && c === 1) || (q === 2 && i === 1) || (q === 3 && c === 2), r[c])).join("")}<td>${r[1] + r[2] + r[3]}</td></tr>`).join("") +
        `<tr><th>Total</th><td>12</td><td>11</td><td>7</td><td>30</td></tr></table><p class="sum">${asks[0]}<br>${asks[2]}<br><strong>${asks[1]}</strong></p>`;
    }
  });

  SIMS.spinners = box => sim(box, {
    title: "🎡 Two spinners together", ask: "Spin both and add the scores. Each square has the same chance.",
    sliders: [{key: "t", label: "Total of at least", min: 2, max: 10, value: 7}],
    draw({t}) {
      let wins = 0, grid = `<table class="prop"><tr><th>+</th>${[1, 2, 3, 4, 5].map(x => `<th>${x}</th>`).join("")}</tr>`;
      for (let a = 1; a <= 5; a++) {
        grid += `<tr><th>${a}</th>`;
        for (let b = 1; b <= 5; b++) { const ok = a + b >= t; wins += ok; grid += `<td class="${ok ? "now" : ""}">${a + b}</td>`; }
        grid += "</tr>";
      }
      return grid + `</table><p class="sum">${wins} of the 25 squares work, so P(at least ${t}) = <strong>${wins}/25</strong></p>`;
    }
  });

  SIMS.expected = box => sim(box, {
    title: "🐑 How many would you expect?", ask: "The chance a ewe has twins is the percentage you choose.",
    sliders: [{key: "p", label: "Chance of twins", min: 5, max: 60, step: 5, value: 20, show: v => v + "%"}, {key: "n", label: "Number of ewes", min: 20, max: 100, step: 20, value: 40}],
    draw({p, n}) {
      const e = Math.round(p * n / 100);
      return `<p>${icons(e, "🐑🐑")}${icons(n - e, "🐑")}</p><p class="sum">Expected = probability × number = ${dp(p / 100)} × ${n} = <strong>${dp(p * n / 100)}</strong><br>
        <span class="soft small">Each double sheep is a ewe expected to have twins.</span></p>`;
    }
  });

  SIMS.rolls = box => {
    box.classList.add("simbox");
    let sixes = 0, rolled = 0;
    const draw = () => {
      const expected = rolled / 6;
      box.querySelector(".stage").innerHTML = bar("Expected sixes", expected, Math.max(expected, sixes, 1), "", dp(expected, 1)) +
        bar("Actual sixes", sixes, Math.max(expected, sixes, 1), "win", sixes) +
        `<p class="sum">${rolled} rolls. ${!rolled ? "Roll the dice." : Math.abs(sixes - expected) < 0.5 ? "Just as expected." : `<strong>${sixes > expected ? "More" : "Fewer"}</strong> sixes than expected.`}
        ${rolled >= 600 ? "<br>Roll lots of times and you get close to what you expect." : ""}</p>`;
    };
    box.innerHTML = `<h3>🎲 More or less than expected?</h3><p>A fair dice should show a six about 1 time in 6.</p><div class="stage" aria-live="polite"></div><p class="row"></p>`;
    for (const [label, n] of [["Roll 6", 6], ["Roll 60", 60], ["Roll 600", 600], ["Clear", 0]]) {
      const b = box.querySelector(".row").appendChild(Object.assign(document.createElement("button"), {type: "button", className: "btn", textContent: label}));
      b.addEventListener("click", () => {
        if (!n) { sixes = 0; rolled = 0; }
        for (let i = 0; i < n; i++) sixes += Math.random() < 1 / 6;
        rolled += n;
        draw();
      });
    }
    draw();
  };

  /* ---------- graphs ---------- */
  SIMS.pie = box => sim(box, {
    title: "🥧 A slice of the pie", ask: "This pie chart shows 240 pupils. A bigger angle means more pupils.",
    sliders: [{key: "a", label: "Angle of slice", min: 15, max: 345, step: 15, value: 90, show: v => v + "°"}],
    draw({a}) {
      const r = a * Math.PI / 180, x = 80 + 70 * Math.sin(r), y = 80 - 70 * Math.cos(r);
      return `<svg class="drawing piechart" viewBox="0 0 160 160"><circle class="fill" cx="80" cy="80" r="70"/><path class="slice" d="M80 80 V10 A70 70 0 ${a > 180 ? 1 : 0} 1 ${x} ${y} Z"/></svg>
        <p class="sum">Fraction = ${a}/360 = <strong>${frac(a, 360)}</strong><br>Number of pupils = ${a} ÷ 360 × 240 = <strong>${dp(a / 360 * 240)}</strong></p>`;
    }
  });

  const clubBars = (v, stacked) => `<div class="columns">${["2022", "2023"].map((year, i) => {
    const j = i ? v.j2 : v.j1, s = i ? v.s2 : v.s1, col = (n, cls) => `<i class="${cls}" style="height:${n * (stacked ? 2.2 : 4)}px"><b>${n}</b></i>`;
    return `<div><div class="${stacked ? "stack" : "pair"}">${col(j, "one")}${col(s, "two")}</div>${year}</div>`;
  }).join("")}</div><p class="key"><span class="net">Junior</span> <span class="ni">Senior</span></p>`;
  const club = [{key: "j1", label: "Juniors 2022", min: 4, max: 40, step: 2, value: 10}, {key: "s1", label: "Seniors 2022", min: 4, max: 40, step: 2, value: 30},
    {key: "j2", label: "Juniors 2023", min: 4, max: 40, step: 2, value: 24}, {key: "s2", label: "Seniors 2023", min: 4, max: 40, step: 2, value: 34}];
  SIMS.pairedBars = box => sim(box, {
    title: "📊 Bars side by side", ask: "Two bars sit side by side, so you can compare them.", sliders: club,
    draw: v => clubBars(v, false) + `<p class="sum">2023 difference: ${Math.max(v.j2, v.s2)} − ${Math.min(v.j2, v.s2)} = <strong>${Math.abs(v.j2 - v.s2)}</strong><br>All juniors: ${v.j1} + ${v.j2} = <strong>${v.j1 + v.j2}</strong></p>`
  });
  SIMS.stackedBars = box => sim(box, {
    title: "🧱 Bars stacked up", ask: "One bar sits on top of the other. Read where each part starts <em>and</em> ends.", sliders: club.slice(0, 2),
    draw: v => clubBars({...v, j2: 24, s2: 34}, true) + `<p class="sum">2022: senior part goes from ${v.j1} to ${v.j1 + v.s1}, so seniors = ${v.j1 + v.s1} − ${v.j1} = <strong>${v.s1}</strong><br>
      Junior : Senior = ${v.j1} : ${v.s1} = <strong>${frac(v.j1, v.s1).replace("/", " : ")}</strong></p>`
  });

  SIMS.conversion = box => sim(box, {
    title: "📐 Reading a conversion graph", ask: "Go up from the gallons to the line, then across to the litres.",
    sliders: [{key: "g", label: "Gallons", min: 1, max: 10, value: 4}],
    draw({g}) {
      const px = x => 40 + 30 * x, py = y => 190 - 3.6 * y;
      let s = `<svg class="drawing" viewBox="0 0 360 225"><path class="ink" d="M40 8 V190 H345"/>`;
      for (let x = 0; x <= 10; x += 2) s += `<text x="${px(x)}" y="205" text-anchor="middle">${x}</text>`;
      for (let y = 0; y <= 50; y += 10) s += `<text x="34" y="${py(y) + 4}" text-anchor="end">${y}</text>`;
      return s + `<path class="accent" d="M40 190 L${px(10)} ${py(45)}"/><path class="accent dash" d="M${px(g)} 190 V${py(4.5 * g)} H40"/>
        <text x="190" y="222" text-anchor="middle">gallons (litres up the side)</text></svg>
        <p class="sum">${plural(g, "gallon")} ≈ <strong>${dp(4.5 * g)} litres</strong><br>For a number off the graph, use one you can read: ${plural(g, "gallon")} × 8 = ${g * 8} gallons ≈ ${dp(36 * g)} litres.</p>`;
    }
  });

  SIMS.stemLeaf = box => sim(box, {
    title: "🌿 Building a stem-and-leaf diagram", ask: "Add the marks one at a time. Each goes on the row for its tens.",
    sliders: [{key: "n", label: "Marks added", min: 1, max: 11, value: 3}],
    draw({n}) {
      const marks = [23, 41, 17, 38, 25, 41, 52, 19, 34, 46, 28], used = marks.slice(0, n);
      const rows = [1, 2, 3, 4, 5].map(t => `<tr><th>${t}</th><td style="text-align:left">${used.filter(m => Math.floor(m / 10) === t).sort((a, b) => a - b).map(m => m % 10).join(" ") || "&nbsp;"}</td></tr>`).join("");
      return `<p>${marks.map((m, i) => i < n ? `<strong>${m}</strong>` : `<span class="soft">${m}</span>`).join(", ")}</p><table class="prop stem">${rows}</table>
        <p class="sum">Key: 2 | 5 = 25. The leaves are written <strong>in order</strong>, so the middle one is easy to find.</p>`;
    }
  });

  window.STATS_SIMS = [
    ["finance-and-statistics-comparing-data-sets", "Averages and spread", [[3, "iqrSpread"], [4, "balance"], [4, "spread"], [5, "twoSets"]]],
    ["finance-and-statistics-probability-and-expected-frequency", "Probability", [[1, "counters"], [2, "twoWay"], [3, "spinners"], [4, "expected"], [5, "rolls"]]],
    ["numeracy-probability", "", [[1, "counters"]]],
    ["numeracy-pie-charts", "Pie charts", [[3, "pie"]]],
    ["finance-and-statistics-statistical-graphs", "Graphs", [[1, "pairedBars"], [2, "stackedBars"], [3, "conversion"], [4, "stemLeaf"]]]
  ];
  // lesson sections: pictures first, then the "do it yourself" tool
  for (const [id, , list] of [...window.STATS_SIMS, ...window.STATS_LABS]) {
    const extra = window.EXTRAS[id] || (window.EXTRAS[id] = {parts: []});
    for (const [section, name] of list) {
      let part = extra.parts.find(p => p.section === section);
      if (!part) extra.parts.push(part = {section, sim: []});
      part.sim.push(name);
    }
  }
})();
