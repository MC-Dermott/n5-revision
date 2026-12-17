/* "Do it yourself" geometry and measure: pupils tap the sides, split shapes, draw gradients, pack boxes and
   reject out-of-tolerance items, one marked step at a time. Needs extras.js and stats_labs.js (LAB_KIT) first. */
(function () {
  const SIMS = window.SIMS;
  const {lab, el, press, say, plane, rnd, shuffle} = window.LAB_KIT;
  const dp = (v, n = 2) => +v.toFixed(n);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const PI = 3.14;

  /* Steps shown one at a time. {ask, options, answer} for buttons, or {ask, value} for a typed answer. */
  function steps(parent, list, done) {
    let k = 0;
    const next = () => {
      if (k >= list.length) return done && done();
      const s = list[k], box = el(parent, "div", "step", `<p><strong>Step ${k + 1}.</strong> ${s.ask}</p>`);
      const row = el(box, s.options ? "div" : "form", s.options ? "row" : "answer"), fb = el(box, "div");
      const right = () => {
        say(fb, true, "✓ " + (s.good || "Correct."));
        row.querySelectorAll("button,input").forEach(x => { x.disabled = true; });
        k++;
        if (s.after) s.after();
        next();
      };
      const wrong = () => say(fb, false, "✗ " + (s.wrong || "Not quite. Try again."));
      if (s.options) {
        s.options.forEach(o => press(row, o, e => { if (o === s.answer) { e.currentTarget.classList.add("on"); right(); } else wrong(); }));
        return;
      }
      const input = el(row, "input");
      input.type = "text";
      input.inputMode = s.time ? "numeric" : "decimal";
      input.setAttribute("aria-label", s.ask.replace(/<[^>]+>/g, ""));
      if (s.unit) el(row, "span", "", s.unit);
      el(row, "button", "btn primary", "Check").type = "submit";
      row.addEventListener("submit", e => {
        e.preventDefault();
        const typed = input.value.replace(/[\s,£:]/g, "");
        const ok = typed !== "" && Math.abs(Number(typed) - s.value) <= (s.tol ?? Math.max(0.006, Math.abs(s.value) * 0.001));
        if (ok) right(); else wrong();
      });
    };
    next();
  }

  window.LAB_KIT.steps = steps;

  /* A drawing in its own units, with a margin for labels. */
  function drawing(parent, w, h, body = "") {
    const holder = el(parent, "div");
    holder.innerHTML = `<svg class="drawing shape" viewBox="-42 -26 ${w + 84} ${h + 52}">${body}</svg>`;
    return holder.firstChild;
  }
  const text = (x, y, t, cls = "") => `<text x="${x}" y="${y}" text-anchor="middle" class="${cls}">${t}</text>`;
  /* A side the pupil can tap: a wide invisible stroke over the visible one. */
  function edge(svg, d, onTap, label, cls = "ink") {
    svg.insertAdjacentHTML("beforeend", `<g class="edge" tabindex="0" role="button" aria-label="${label}"><path class="hit" d="${d}"/><path class="${cls}" d="${d}"/></g>`);
    const g = svg.lastElementChild, run = () => onTap(g);
    g.addEventListener("click", run);
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); } });
    return g;
  }

  /* ---------- Pythagoras: tap the hypotenuse, then add or subtract ---------- */
  const randomTriangle = () => {
    const a = rnd(5, 14), b = rnd(4, 12), longest = rnd(0, 1) === 1;
    const c = longest ? null : dp(Math.sqrt(a * a + b * b), 1);
    return {a, b, c, longest, flip: rnd(0, 1), turn: rnd(0, 1)};
  };
  SIMS.pythagorasLab = box => lab(box, "📐 Which side, and do I add or subtract?", (body, t) => {
    const known = t.longest ? [t.a, t.b] : [t.c, t.b];
    const W = 220, H = 150, X = v => t.flip ? W - v : v, Y = v => t.turn ? H - v : v;
    el(body, "p", "", "<strong>First:</strong> tap the <strong>hypotenuse</strong>.");
    const svg = drawing(body, W, H, `<path class="fill" d="M${X(0)} ${Y(H)} H${X(W)} V${Y(0)} Z"/>
      <path class="ink" d="M${X(W - 14)} ${Y(H)} V${Y(H - 14)} H${X(W)}"/>`);
    const msg = el(body, "div"), rest = el(body, "div");
    const bottom = t.longest ? `${t.a} cm` : "x", side = `${t.b} cm`, slope = t.longest ? "x" : `${t.c} cm`;
    let found = false;
    const tap = isHyp => g => {
      if (found) return;
      if (!isHyp) return say(msg, false, "✗ That side touches the square corner. The longest side is across from it.");
      found = true;
      g.classList.add("on");
      say(msg, true, "✓ The longest side (hypotenuse) is across from the square corner.");
      const big = known[0], small = known[1];
      const total = t.longest ? big * big + small * small : dp(big * big - small * small, 4);
      steps(rest, [
        {ask: "Is x the longest side?", options: ["Yes", "No"], answer: t.longest ? "Yes" : "No", wrong: "Look at which side you tapped."},
        {ask: "So what do you do with the squares?", options: ["Add them", "Subtract them"], answer: t.longest ? "Add them" : "Subtract them", wrong: "Longest side: add. Shorter side: take away."},
        {ask: `Work out ${big}² ${t.longest ? "+" : "−"} ${small}²`, value: total, wrong: "Square each number first, then " + (t.longest ? "add." : "subtract.")},
        {ask: "Square root it to find x, to 2 decimal places.", value: dp(Math.sqrt(total)), tol: 0.006, unit: "cm", wrong: "Use the √ button, then round to 2 decimal places."}
      ]);
    };
    edge(svg, `M${X(0)} ${Y(H)} H${X(W)}`, tap(false), "Bottom side " + bottom);
    edge(svg, `M${X(W)} ${Y(H)} V${Y(0)}`, tap(false), "Upright side " + side);
    edge(svg, `M${X(0)} ${Y(H)} L${X(W)} ${Y(0)}`, tap(true), "Sloping side " + slope);
    svg.insertAdjacentHTML("beforeend", text(X(W / 2), t.turn ? -10 : H + 18, bottom) + text(X(W + 22), H / 2 + 4, side) +
      text(X(W / 2 - 22), H / 2 + (t.turn ? 14 : -8), slope, "hi"));
  }, null, randomTriangle);

  SIMS.isoscelesLab = box => lab(box, "⛺ Height and area of an isosceles triangle", (body, t) => {
    const {half, h, side} = t, base = 2 * half;
    const svg = drawing(body, 240, 150, `<path class="fill" d="M0 150 L120 0 L240 150 Z"/><path class="ink" d="M0 150 L120 0 L240 150 Z"/>` +
      text(30, 66, `${side} cm`) + text(210, 66, `${side} cm`) + text(120, 170, `${base} cm`));
    const mark = el(body, "div");
    steps(body, [
      {ask: "Where do you draw a line to make a square corner?", options: ["From the top straight down to the middle of the base", "Along the base", "Along one of the sloping sides"],
        answer: "From the top straight down to the middle of the base", after: () => svg.insertAdjacentHTML("beforeend", `<path class="accent dash" d="M120 0 V150"/><path class="ink" d="M120 138 H132 V150"/>` + text(110, 100, "h", "hi"))},
      {ask: "How long is the base of one right-angled triangle?", value: half, unit: "cm", wrong: "The line cuts the base in half."},
      {ask: `Find the height h: √(${side}² − ${half}²), to 2 decimal places if needed.`, value: dp(h), tol: 0.006, unit: "cm", wrong: "The sloping side is the longest, so take away."},
      {ask: `Area of the <em>whole</em> triangle: ½ × base × height.`, value: dp(base * dp(h) / 2), tol: 0.06, unit: "cm²", wrong: "Use the whole base here, not half."}
    ], () => say(mark, true, "✓ Done: use half the base to find the height. Use the whole base for the area."));
  }, null, () => { const half = rnd(3, 9), side = half + rnd(2, 8); return {half, side, h: Math.sqrt(side * side - half * half)}; });

  /* ---------- perimeter: tap every outside edge ---------- */
  function lShape() {
    const W = rnd(10, 16), H = rnd(8, 12), a = rnd(3, W - 4), b = rnd(3, H - 3), s = 200 / W;
    return {kind: "L", W, H, a, b, s};
  }
  function outline(shape) {
    if (shape === "L") return lShape();
    const d = rnd(2, 6) * 2, w = rnd(d + 2, d + 12);
    return {kind: shape, d, w, r: d / 2};
  }
  const randomOutline = () => outline(["L", "end", "track", "end"][rnd(0, 3)]);
  SIMS.edgesLab = (box, data) => lab(box, "🚶 Walk round the outside: perimeter", (body, f) => {
    el(body, "p", "", "<strong>First:</strong> tap every outside edge.");
    const edges = [], notes = [];
    let w, h;
    if (f.kind === "L") {
      const {W, H, a, b, s} = f, x = (W - a) * s, y = b * s;
      w = W * s; h = H * s;
      edges.push(["M0 0 H" + x, 1], [`M${x} 0 V${y}`, 1], [`M${x} ${y} H${w}`, 1], [`M${w} ${y} V${h}`, 1], [`M${w} ${h} H0`, 1], [`M0 ${h} V0`, 1]);
      notes.push(text(x / 2, -8, `${W - a} m`), text(w / 2, h + 18, `${W} m`), text(-22, h / 2, `${H} m`), text(w + 22, (y + h) / 2, `${H - b} m`),
        text(x + 12, y / 2, "p", "hi"), text((x + w) / 2, y - 8, "q", "hi"));
    } else {
      const s = Math.min(150 / (f.w + f.d), 110 / f.d), W = f.w * s, D = f.d * s, R = D / 2, both = f.kind === "track";
      const x0 = both ? R : 0;
      w = x0 + W + R; h = D;
      edges.push([`M${x0} 0 H${x0 + W}`, 1], [`M${x0 + W} ${h} H${x0}`, 1], [`M${x0 + W} 0 A${R} ${R} 0 0 1 ${x0 + W} ${h}`, 1], [`M${x0 + W} 0 V${h}`, 0]);
      if (both) edges.push([`M${x0} ${h} A${R} ${R} 0 0 1 ${x0} 0`, 1], [`M${x0} 0 V${h}`, 0]);
      else edges.push([`M0 ${h} V0`, 1]);
      notes.push(text(x0 + W / 2, -8, `${f.w} m`), text(x0 + W - 22, h / 2, `${f.d} m`));
    }
    const svg = drawing(body, w, h), msg = el(body, "div"), rest = el(body, "div");
    let left = edges.filter(e => e[1]).length;
    edges.forEach(([d, outside], i) => edge(svg, d, g => {
      if (g.classList.contains("on") || !left) return;
      if (!outside) return say(msg, false, "✗ That line is inside the shape. You would not walk along it.");
      g.classList.add("on");
      left--;
      say(msg, true, left ? `✓ ${left} more to find.` : "✓ That is the whole way round.");
      if (!left) work();
    }, "Edge " + (i + 1), outside ? "ink" : "ink dash"));
    svg.insertAdjacentHTML("beforeend", notes.join(""));
    function work() {
      if (f.kind === "L") {
        const {W, H, a, b} = f;
        return steps(rest, [
          {ask: `Find the missing side <strong>p</strong>.`, value: b, unit: "m", wrong: `The two upright sides on the right add to ${H} m.`},
          {ask: `Find the missing side <strong>q</strong>.`, value: a, unit: "m", wrong: `The two flat sides at the top add to ${W} m.`},
          {ask: "Add all six sides to get the perimeter.", value: 2 * (W + H), unit: "m", wrong: "Count each edge you tapped once."}
        ]);
      }
      const both = f.kind === "track", arc = PI * f.d / 2;
      steps(rest, [
        {ask: "How long is one curved end? Take π = 3.14.", value: dp(arc), unit: "m", wrong: `A semi-circle is half a circle: π × ${f.d} ÷ 2.`},
        {ask: "Add up only the edges you tapped.", value: dp(both ? 2 * arc + 2 * f.w : arc + 2 * f.w + f.d), unit: "m", wrong: both ? "Two straight sides and two curved ends." : "Two long sides, one short end and one curved end."}
      ]);
    }
  }, data, randomOutline);

  /* ---------- area: split a composite shape ---------- */
  SIMS.splitLab = box => lab(box, "✂️ Split the shape, then find the area", (body, f) => {
    if (f.kind !== "L") {
      const s = Math.min(150 / (f.w + f.r), 110 / f.d), W = f.w * s, D = f.d * s, R = D / 2;
      const svg = drawing(body, W + R, D, `<path class="fill" d="M0 0 H${W} A${R} ${R} 0 0 1 ${W} ${D} H0 Z"/><path class="ink" d="M0 0 H${W} A${R} ${R} 0 0 1 ${W} ${D} H0 Z"/>` +
        text(W / 2, -8, `${f.w} m`) + text(-22, D / 2, `${f.d} m`));
      const rect = f.w * f.d, semi = dp(PI * f.r * f.r / 2);
      return steps(body, [
        {ask: "Which two shapes is this made from?", options: ["Rectangle and semi-circle", "Rectangle and circle", "Triangle and semi-circle"], answer: "Rectangle and semi-circle",
          after: () => svg.insertAdjacentHTML("beforeend", `<path class="accent dash" d="M${W} 0 V${D}"/>`)},
        {ask: "Area of the rectangle.", value: rect, unit: "m²", wrong: "Length × breadth."},
        {ask: "Radius of the semi-circle.", value: f.r, unit: "m", wrong: "The radius is half of the diameter."},
        {ask: "Area of the semi-circle. Take π = 3.14.", value: semi, unit: "m²", wrong: "π × r × r, then halve it."},
        {ask: "Total area.", value: dp(rect + semi), unit: "m²", wrong: "Add the two parts."}
      ]);
    }
    const {W, H, a, b, s} = f, x = (W - a) * s, y = b * s, w = W * s, h = H * s;
    const d = `M0 0 H${x} V${y} H${w} V${h} H0 Z`;
    el(body, "p", "", "<strong>First:</strong> tap a dashed line to split the shape into two rectangles. Either one works.");
    const svg = drawing(body, w, h, `<path class="fill" d="${d}"/><path class="ink" d="${d}"/>` + text(x / 2, -8, `${W - a} m`) + text(w / 2, h + 18, `${W} m`) +
      text(-22, h / 2, `${H} m`) + text(w + 22, (y + h) / 2, `${H - b} m`) + text((x + w) / 2, y - 8, `${a} m`) + text(x + 22, y / 2, `${b} m`));
    const rest = el(body, "div");
    let chosen = false;
    const cut = parts => g => {
      if (chosen) return;
      chosen = true;
      g.classList.add("on");
      steps(rest, [
        {ask: `Area of rectangle A (${parts[0][0]}).`, value: parts[0][1] * parts[0][2], unit: "m²", wrong: `It measures ${parts[0][1]} m by ${parts[0][2]} m. Check which lengths belong to it.`},
        {ask: `Area of rectangle B (${parts[1][0]}).`, value: parts[1][1] * parts[1][2], unit: "m²", wrong: "Find the length and breadth of just this piece."},
        {ask: "Total area.", value: parts[0][1] * parts[0][2] + parts[1][1] * parts[1][2], unit: "m²", wrong: "Add A and B."}
      ]);
    };
    edge(svg, `M${x} ${y} V${h}`, cut([["left piece", W - a, H], ["right piece", a, H - b]]), "Split with an upright line", "accent dash");
    edge(svg, `M0 ${y} H${x}`, cut([["top piece", W - a, b], ["bottom piece", W, H - b]]), "Split with a flat line", "accent dash");
  }, null, () => rnd(0, 1) ? lShape() : outline("end"));

  /* ---------- volume: choose the formula, then use it ---------- */
  const SOLIDS = ["cylinder", "cone", "sphere", "silo"];
  const FORMULAS = {cylinder: "V = πr²h", cone: "V = ⅓πr²h", sphere: "V = 4⁄3 πr³"};
  const randomSolid = kind => { const r = rnd(2, 9); return {kind: kind || SOLIDS[rnd(0, 3)], d: 2 * r, r, h: rnd(r + 2, 3 * r + 6)}; };
  function solid(body, f) {
    const {kind, d, h} = f, labels = text(100, 178, `${d} cm`) + (kind === "sphere" ? "" : text(184, 90, `${h} cm`));
    const base = `<ellipse class="ink" cx="100" cy="140" rx="60" ry="15"/>`;
    const art = {
      cylinder: `<path class="fill" d="M40 40 V140 A60 15 0 0 0 160 140 V40"/><ellipse class="ink" cx="100" cy="40" rx="60" ry="15"/><path class="ink" d="M40 40 V140 A60 15 0 0 0 160 140 V40"/>`,
      cone: `<path class="fill" d="M40 140 L100 15 L160 140 A60 15 0 0 1 40 140"/><path class="ink" d="M40 140 L100 15 L160 140"/>${base}`,
      sphere: `<circle class="fill" cx="100" cy="85" r="68"/><circle class="ink" cx="100" cy="85" r="68"/><ellipse class="ink dash" cx="100" cy="85" rx="68" ry="16"/>`,
      silo: `<path class="fill" d="M40 80 A60 60 0 0 1 160 80 V140 A60 15 0 0 1 40 140 Z"/><path class="ink" d="M40 80 A60 60 0 0 1 160 80 V140 A60 15 0 0 1 40 140 Z"/><ellipse class="ink dash" cx="100" cy="80" rx="60" ry="15"/>`
    };
    drawing(body, 200, 180, art[kind] + `<path class="accent dash" d="M40 ${kind === "sphere" ? 85 : 140} H160"/>` + labels);
  }
  SIMS.volumeLab = (box, data) => lab(box, "🥫 Choose the formula, then use it", (body, f) => {
    const {kind, d, r, h} = f;
    solid(body, f);
    if (kind === "silo") el(body, "p", "soft small", `The ${h} cm is the height of the cylinder part only.`);
    el(body, "p", "soft small", "Take π = 3.14. Round to 2 decimal places.");
    const cyl = PI * r * r * h, vol = {cylinder: cyl, cone: cyl / 3, sphere: 4 / 3 * PI * r ** 3};
    const choose = kind === "silo"
      ? {ask: "What is this solid made from?", options: ["Cylinder and hemisphere", "Cylinder and cone", "Cone and sphere"], answer: "Cylinder and hemisphere"}
      : {ask: "Which formula do you need?", options: Object.values(FORMULAS), answer: FORMULAS[kind], wrong: "Check the formulae list for this shape."};
    const list = [choose, {ask: "What is the radius?", value: r, unit: "cm", wrong: "The picture shows all the way across. Halve it."}];
    if (kind === "silo") {
      const hemi = 4 / 3 * PI * r ** 3 / 2;
      list.push({ask: "Volume of the cylinder part.", value: dp(cyl), unit: "cm³", wrong: `πr²h = 3.14 × ${r}² × ${h}.`},
        {ask: "Volume of the hemisphere (half a sphere).", value: dp(hemi), unit: "cm³", wrong: "4⁄3 πr³, then halve it."},
        {ask: "Total volume.", value: dp(cyl + hemi), unit: "cm³", wrong: "Add the two parts."});
    } else {
      list.push({ask: "Now calculate the volume.", value: dp(vol[kind]), unit: "cm³", wrong: kind === "cone" ? "Work out πr²h, then divide by 3." : kind === "sphere" ? `4 × 3.14 × ${r}³ ÷ 3.` : "Do radius × radius first."});
    }
    const total = kind === "silo" ? cyl + 4 / 3 * PI * r ** 3 / 2 : vol[kind];
    list.push({ask: "How many litres is that? (1 litre = 1000 cm³)", value: total / 1000, tol: 0.006, unit: "litres", wrong: "Divide the volume in cm³ by 1000."});
    steps(body, list);
  }, data, randomSolid);

  /* ---------- gradient: draw a line with a given slope ---------- */
  const randomSlope = () => { const rise = rnd(1, 6), run = rnd(2, 8), g = gcd(rise, run); return {rise: rise / g, run: run / g}; };
  SIMS.gradientLab = box => lab(box, "⛰️ Draw a line with this gradient", (body, f) => {
    const shown = f.run === 1 ? `${f.rise}` : `${f.rise}/${f.run}`;
    el(body, "p", "", `Draw a line with gradient <strong>${shown}</strong>. Tap where it starts, then where it ends.`);
    const holder = el(body, "div"), msg = el(body, "div"), rest = el(body, "div");
    let ends = [], solved = false;
    const g = plane(holder, {x0: 0, x1: 12, y0: 0, y1: 10, xStep: 1, yStep: 1, xLabel: "along", yLabel: "up", w: 440, h: 360}, (x, y) => {
      const p = [Math.round(x), Math.round(y)];
      if (solved || p[0] < 0 || p[0] > 12 || p[1] < 0 || p[1] > 10) return;
      if (ends.length === 2) ends = [];
      ends.push(p);
      msg.innerHTML = "";
      if (ends.length === 2) judge();
      draw();
    });
    function judge() {
      const [[ax, ay], [bx, by]] = ends, run = bx - ax, rise = by - ay;
      if (run <= 0) return say(msg, false, "✗ Put the second point to the right of the first. Tap to start again.");
      if (rise * f.run !== f.rise * run) {
        const g2 = gcd(Math.abs(rise), run) || 1;
        return say(msg, false, `✗ Your line goes up ${rise} for ${run} along, a gradient of ${rise / g2}${run / g2 === 1 ? "" : "/" + run / g2}. Tap to start again.`);
      }
      solved = true;
      say(msg, true, "✓ Your line is the right steepness. Now answer these.");
      steps(rest, [
        {ask: "How far UP does <em>your</em> line go?", value: rise, wrong: "Count the squares up the dashed side."},
        {ask: "How far ALONG does it go?", value: run, wrong: "Count the squares along the dashed side."},
        {ask: "Gradient = up ÷ along. Type it as a decimal, to 2 decimal places.", value: dp(rise / run), tol: 0.006, wrong: `Divide ${rise} by ${run}.`}
      ]);
    }
    function draw() {
      let s = ends.map(([x, y]) => `<circle class="end" cx="${g.px(x)}" cy="${g.py(y)}" r="5"/>`).join("");
      if (ends.length === 2) {
        const [[ax, ay], [bx, by]] = ends;
        s += `<path class="try" d="M${g.px(ax)} ${g.py(ay)} H${g.px(bx)} V${g.py(by)}"/><path class="mine" d="M${g.px(ax)} ${g.py(ay)} L${g.px(bx)} ${g.py(by)}"/>`;
      }
      g.layer.innerHTML = s;
    }
  }, null, randomSlope);

  /* ---------- packing: along, across, up, then turn the box ---------- */
  const randomPacking = () => {
    const b = [rnd(3, 6) * 5, rnd(2, 4) * 5];
    if (b[0] === b[1]) b[0] += 5;
    return {box: b, bh: rnd(2, 4) * 5, van: [rnd(14, 30) * 10 + rnd(1, 9), rnd(8, 14) * 10 + rnd(1, 9), rnd(6, 12) * 10 + rnd(1, 9)]};
  };
  SIMS.packingLab = box => lab(box, "📦 How many boxes fit?", (body, f) => {
    const [L, W, H] = f.van, [a, c] = f.box, n = (space, size) => Math.floor(space / size);
    el(body, "p", "", `Boxes <strong>${a} cm long, ${c} cm wide, ${f.bh} cm high</strong>.<br>Container <strong>${L} cm long, ${W} cm wide, ${H} cm high</strong>. Boxes stay this way up.`);
    el(body, "p", "soft small", "The picture is the floor, seen from above.");
    const view = el(body, "div"), rest = el(body, "div");
    const floor = (long, wide) => {
      const s = 300 / L, nx = long ? n(L, long) : 0, ny = wide ? n(W, wide) : 0;
      let cells = "";
      for (let i = 0; i < nx; i++) for (let j = 0; j < Math.max(ny, 1); j++) cells += `<rect class="crate" x="${i * long * s}" y="${j * (wide || W) * s}" width="${long * s}" height="${(wide || W) * s}"/>`;
      view.innerHTML = "";
      drawing(view, 300, W * s, `<rect class="ink" x="0" y="0" width="300" height="${W * s}"/>${cells}` + text(150, -8, `${L} cm`) + text(-24, W * s / 2, `${W} cm`));
    };
    floor();
    const way = (long, wide, title) => {
      const total = n(L, long) * n(W, wide) * n(H, f.bh);
      return {total, list: [
        {ask: `${title}: how many fit along the length? (${long} cm side)`, value: n(L, long), tol: 0, wrong: `${L} ÷ ${long}, then round <em>down</em>.`, after: () => floor(long)},
        {ask: `How many fit across the width? (${wide} cm side)`, value: n(W, wide), tol: 0, wrong: `${W} ÷ ${wide}, round down.`, after: () => floor(long, wide)},
        {ask: "How many layers high?", value: n(H, f.bh), tol: 0, wrong: `${H} ÷ ${f.bh}, round down.`},
        {ask: "How many boxes altogether this way?", value: total, tol: 0, wrong: "Multiply the three numbers."}
      ]};
    };
    const one = way(a, c, "Way 1"), two = way(c, a, "Way 2, box turned round");
    const best = Math.max(one.total, two.total);
    steps(rest, [...one.list, ...two.list, {ask: "What is the <strong>most</strong> boxes you can fit?", value: best, tol: 0, wrong: "Choose the bigger of your two totals."}]);
  }, null, randomPacking);

  /* ---------- tolerance: find the limits, then reject ---------- */
  const randomTolerance = () => {
    const nominal = rnd(5, 40) * 2, tol = rnd(1, 4) * (rnd(0, 1) ? 0.1 : 0.2), low = dp(nominal - tol), high = dp(nominal + tol);
    const values = shuffle([low, high, dp(nominal + 0.1 * rnd(-1, 1)), dp(low - 0.1 * rnd(1, 3)), dp(high + 0.1 * rnd(1, 3)), dp(nominal + tol / 2, 1)]);
    return {nominal, tol: dp(tol), low, high, values};
  };
  SIMS.toleranceLab = box => lab(box, "🔍 Quality check: reject the bad bolts", (body, f) => {
    el(body, "p", "", `Each bolt should be <strong>${f.nominal} ± ${f.tol} mm</strong>.`);
    const rest = el(body, "div");
    steps(rest, [
      {ask: "Smallest length allowed.", value: f.low, tol: 0.0001, unit: "mm", wrong: "Take the tolerance away."},
      {ask: "Largest length allowed.", value: f.high, tol: 0.0001, unit: "mm", wrong: "Add the tolerance on."}
    ], () => {
      el(rest, "p", "", "<strong>Step 3.</strong> Tap every bolt that must be <strong>rejected</strong>, then check.");
      const row = el(rest, "div", "chips"), msg = el(rest, "div");
      const bolts = f.values.map(v => {
        const b = press(row, v + " mm", () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"), "chip reject");
        b.setAttribute("aria-pressed", "false");
        return [b, v < f.low - 1e-9 || v > f.high + 1e-9];
      });
      press(el(rest, "p", "row"), "Check my rejects", () => {
        const missed = bolts.filter(([b, bad]) => bad && b.getAttribute("aria-pressed") !== "true").length;
        const extra = bolts.filter(([b, bad]) => !bad && b.getAttribute("aria-pressed") === "true").length;
        if (!missed && !extra) return say(msg, true, "✓ All correct. A bolt right on the limit is OK.");
        say(msg, false, `✗ ${extra ? "You rejected a bolt that is within the limits. A value exactly on a limit passes. " : ""}${missed ? "There is still a bad bolt to find." : ""}`);
      }, "primary");
    });
  }, null, randomTolerance);

  /* ---------- time zones ---------- */
  const hhmm = m => { const t = ((m % 1440) + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
  const asNumber = m => +hhmm(m).replace(":", "");
  const PLACES = [["Glasgow", "New York", -5], ["London", "Paris", 1], ["London", "Dubai", 4], ["Edinburgh", "Tokyo", 9], ["Dubai", "London", -4], ["Paris", "Toronto", -6]];
  SIMS.timeLab = box => lab(box, "✈️ Work out the arrival time", (body, f) => {
    const [from, to, diff] = f.places, local = f.leave + f.flight, there = local + 60 * diff;
    const hours = Math.floor(f.flight / 60), mins = f.flight % 60;
    el(body, "p", "", `A flight leaves ${from} at <strong>${hhmm(f.leave)}</strong> and lasts <strong>${hours} h ${mins} min</strong>.
      ${to} is <strong>${Math.abs(diff)} hour${Math.abs(diff) === 1 ? "" : "s"} ${diff > 0 ? "ahead of" : "behind"}</strong> ${from}. What is the local time on arrival?`);
    el(body, "p", "soft small", "Type times in 24-hour form, such as 1430 or 14:30.");
    steps(body, [
      {ask: `What time is it in ${from} when the plane lands?`, value: asNumber(local), tol: 0, time: true, wrong: `Add ${hours} h, then ${mins} min, to ${hhmm(f.leave)}. There are 60 minutes in an hour.`},
      {ask: `To change to ${to} time, do you add or subtract ${Math.abs(diff)}?`, options: ["Add", "Subtract"], answer: diff > 0 ? "Add" : "Subtract", wrong: "Ahead means later, behind means earlier."},
      {ask: `Local time in ${to} on arrival.`, value: asNumber(there), tol: 0, time: true, wrong: "Only change the hours. The minutes stay the same."}
    ]);
  }, null, () => ({places: PLACES[rnd(0, PLACES.length - 1)], leave: rnd(6, 20) * 60 + rnd(0, 11) * 5, flight: rnd(1, 9) * 60 + rnd(1, 11) * 5}));

  window.GEOMETRY_LABS = [
    ["geometry-and-measure-pythagoras-theorem", "Pythagoras", [[1, "pythagorasLab", "Finding the Hypotenuse"], [3, "isoscelesLab", "Isosceles Triangles: Height and Area"]]],
    ["geometry-and-measure-perimeter", "Perimeter", [[2, "edgesLab"], [6, "edgesLab"]]],
    ["geometry-and-measure-area", "Area", [[5, "splitLab"]]],
    ["geometry-and-measure-volume", "Volume", [[2, "volumeLab"]]],
    ["geometry-and-measure-gradient", "Gradient", [[1, "gradientLab"]]],
    ["geometry-and-measure-container-packing", "Container packing", [[1, "packingLab"]]],
    ["geometry-and-measure-time-zones", "Time zones", [[1, "timeLab"]]],
    ["geometry-and-measure-tolerance", "Tolerance", [[1, "toleranceLab"]]]
  ];

  /* practice questions that offer one of these tools ("topic id/skill") */
  const offer = (topic, name, ...skills) => skills.forEach(s => { window.SKILL_LABS[`geometry-and-measure-${topic}/${s}`] = name; });
  offer("pythagoras-theorem", "pythagorasLab", "Finding the Hypotenuse", "Finding a Shorter Side", "Pythagoras in a Problem", "Two Right-angled Triangles");
  offer("pythagoras-theorem", "isoscelesLab", "Isosceles Triangles: Height and Area");
  offer("perimeter", "edgesLab", "Perimeter of L-Shapes", "Perimeter of Composite Shapes", "Arc Length of Semi-circles");
  offer("area", "splitLab", "Area of Composite Shapes");
  offer("volume", "volumeLab", "Cylinders", "Spheres", "Cones", "Composite Solids");
  offer("gradient", "gradientLab", "Gradient as a Fraction", "Changing to the Same Units", "Heights Above Sea Level and Coordinates");
  offer("container-packing", "packingLab", "Packing Boxes One Way Round", "Trying Both Ways Round", "Changing Units and Choosing a Container");
  offer("time-zones", "timeLab", "Time Zone Conversion", "Journey Times Across Zones", "Stopover Journeys");
  offer("tolerance", "toleranceLab", "Absolute Tolerance", "Tolerance with Unit Conversion", "Percentage Tolerance");
})();
