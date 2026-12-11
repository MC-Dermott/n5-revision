/* Very simple picture simulations for geometry and measure, and the lesson placements for these and for
   geometry_labs.js. Needs extras.js, ratio_sims.js (SIM_KIT) and geometry_labs.js first. */
(function () {
  const {sim, icons, plural} = window.SIM_KIT;
  const SIMS = window.SIMS;
  const PI = 3.14;
  const dp = (v, n = 2) => +v.toFixed(n);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const svg = (w, h, body) => `<svg class="drawing shape" viewBox="-40 -24 ${w + 80} ${h + 48}">${body}</svg>`;
  const text = (x, y, t, cls = "") => `<text x="${x}" y="${y}" text-anchor="middle" class="${cls}">${t}</text>`;
  const rect = (x, y, w, h, cls) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;

  SIMS.rectGrid = box => sim(box, {
    title: "🟩 Perimeter goes round, area fills in", ask: "Each square is 1 m by 1 m.",
    sliders: [{key: "l", label: "Length", min: 1, max: 12, value: 6, show: v => v + " m"}, {key: "b", label: "Breadth", min: 1, max: 8, value: 4, show: v => v + " m"}],
    draw({l, b}) {
      let cells = "";
      for (let i = 0; i < l; i++) for (let j = 0; j < b; j++) cells += rect(i * 22, j * 22, 22, 22, "crate");
      return svg(264, 176, cells + rect(0, 0, l * 22, b * 22, "accent")) +
        `<p class="sum"><strong>Perimeter</strong> (the edge) = ${l} + ${b} + ${l} + ${b} = <strong>${2 * (l + b)} m</strong><br>
        <strong>Area</strong> (the squares inside) = ${l} × ${b} = <strong>${l * b} m²</strong></p>`;
    }
  });

  SIMS.halfRect = box => sim(box, {
    title: "🔺 A triangle is half a rectangle", ask: "Slide the top corner. The shaded area does not change.",
    sliders: [{key: "t", label: "Top corner", min: 0, max: 10, value: 4}],
    draw({t}) {
      const x = 24 * t;
      return svg(240, 150, rect(0, 0, 240, 150, "ink") + `<path class="fill" d="M0 150 H240 L${x} 0 Z"/><path class="accent" d="M0 150 H240 L${x} 0 Z"/><path class="accent dash" d="M${x} 0 V150"/>` +
        text(120, 170, "base 10 m") + text(-22, 80, "6 m")) +
        `<p class="sum">The white pieces fit exactly into the shaded part.<br>Area = ½ × base × height = ½ × 10 × 6 = <strong>30 m²</strong><br>Use the <strong>straight-up</strong> height, not a sloping side.</p>`;
    }
  });

  SIMS.unroll = box => sim(box, {
    title: "⭕ Unroll the circle", ask: "Unwrap the edge of the circle into a straight line. How many all-the-way-across lengths fit?",
    sliders: [{key: "d", label: "Diameter", min: 2, max: 10, value: 6, show: v => v + " cm"}],
    draw({d}) {
      const s = 9, D = d * s, C = PI * D;
      let pieces = "";
      for (let i = 0; i < 3; i++) pieces += `<path class="${i % 2 ? "geoline" : "accent"} thick" d="M${i * D} ${D + 34} h${D}"/>` + text(i * D + D / 2, D + 54, "d");
      return svg(C > 200 ? C : 285, D + 64, `<circle class="accent" cx="${D / 2}" cy="${D / 2}" r="${D / 2}"/><path class="ink dash" d="M0 ${D / 2} h${D}"/>` + pieces +
        `<path class="sqc thick" d="M${3 * D} ${D + 34} h${C - 3 * D}"/>`) +
        `<p class="sum">The edge is always 3 diameters (all the way across) and a bit more.<br>C = πd = 3.14 × ${d} = <strong>${dp(PI * d)} cm</strong></p>`;
    }
  });

  SIMS.circleArea = box => sim(box, {
    title: "🟦 Why πr²?", ask: "Draw a square using the half-way line (radius). How many squares fill the circle?",
    sliders: [{key: "r", label: "Radius", min: 2, max: 9, value: 5, show: v => v + " cm"}],
    draw({r}) {
      const R = r * 9;
      return svg(2 * R, 2 * R, `<circle class="fill" cx="${R}" cy="${R}" r="${R}"/><circle class="accent" cx="${R}" cy="${R}" r="${R}"/>` +
        rect(R, 0, R, R, "ink") + text(R * 1.5, R + 16, `r = ${r}`)) +
        `<p class="sum">One square has area r² = ${r} × ${r} = ${r * r} cm².<br>The circle holds about 3.14 of them: A = πr² = 3.14 × ${r * r} = <strong>${dp(PI * r * r)} cm²</strong><br>
        Given a diameter? <strong>Halve it first.</strong></p>`;
    }
  });

  SIMS.partCircle = box => sim(box, {
    title: "🍕 Whole, half or quarter circle", ask: "Choose how much of the circle you have. Watch the straight edges.",
    sliders: [{key: "p", label: "Shape", min: 1, max: 3, value: 2, show: v => ["whole", "half", "quarter"][v - 1]}, {key: "r", label: "Radius", min: 2, max: 10, value: 6, show: v => v + " m"}],
    draw({p, r}) {
      const R = 70, d = ["M80 10 a70 70 0 1 1 -0.1 0 Z", "M10 80 A70 70 0 0 1 150 80 Z", "M80 80 V10 A70 70 0 0 1 150 80 Z"][p - 1];
      const part = [1, 2, 4][p - 1], arc = 2 * PI * r / part, straight = [0, 2 * r, 2 * r][p - 1];
      return svg(160, 160, `<path class="fill" d="${d}"/><path class="accent" d="${d}"/>` + (p > 1 ? text(p === 2 ? 115 : 118, 97, `r = ${r}`) : `<path class="ink dash" d="M80 80 h${R}"/>` + text(115, 74, `r = ${r}`))) +
        `<p class="sum">Curved edge = π × ${2 * r}${part > 1 ? ` ÷ ${part}` : ""} = <strong>${dp(arc)} m</strong><br>
        Perimeter = ${straight ? `${dp(arc)} + ${r} + ${r} = <strong>${dp(arc + straight)} m</strong> (don't forget the straight edges)` : `<strong>${dp(arc)} m</strong>`}<br>
        Area = π × ${r}²${part > 1 ? ` ÷ ${part}` : ""} = <strong>${dp(PI * r * r / part)} m²</strong></p>`;
    }
  });

  SIMS.buy = box => sim(box, {
    title: "🪣 How many tins do I need to buy?", ask: "One tin of paint covers 6 m². Tins cost £8 each.",
    sliders: [{key: "a", label: "Area to paint", min: 5, max: 60, value: 20, show: v => v + " m²"}],
    draw({a}) {
      const n = Math.ceil(a / 6), spare = n * 6 - a;
      return `<p>${icons(n, "🪣")}</p><p class="sum">${a} ÷ 6 = ${dp(a / 6)} → you need <strong>${plural(n, "tin")}</strong> (round <strong>up</strong>)<br>
        Cost = ${n} × £8 = <strong>£${n * 8}</strong><br><span class="soft">${spare ? `${spare} m² of paint left over.` : "Exactly enough."}</span></p>`;
    }
  });

  SIMS.layers = box => sim(box, {
    title: "🧱 Volume is layers of the end shape", ask: "The end of this shape has area 12 cm². Add more slices.",
    sliders: [{key: "h", label: "Length of prism", min: 1, max: 10, value: 4, show: v => v + " cm"}],
    draw({h}) {
      let s = "";
      for (let i = h - 1; i >= 0; i--) s += `<path class="crate" d="M${i * 18} ${120 - i * 6} h80 v-60 h-80 Z"/>`;
      return svg(250, 130, s) + `<p class="sum">${plural(h, "slice")} of 12 cm³ each<br>V = Ah = 12 × ${h} = <strong>${12 * h} cm³</strong></p>`;
    }
  });

  SIMS.thirds = box => sim(box, {
    title: "🍦 Fill a cylinder using cones", ask: "A cone and a cylinder with the same radius and height. Pour cones of water in.",
    sliders: [{key: "n", label: "Cones poured in", min: 0, max: 3, value: 1}],
    draw({n}) {
      const level = 100 * n / 3;
      return svg(220, 120, `<path class="ink" d="M0 10 L40 110 L80 10 Z"/>` + rect(130, 110 - level, 80, level, "water") + rect(130, 10, 80, 100, "ink") + text(40, 132, "cone") + text(170, 132, "cylinder")) +
        `<p class="sum">${n === 3 ? "Three cones fill it exactly." : `${plural(n, "cone")} fill${n === 1 ? "s" : ""} ${n}/3 of it.`}<br>So a cone is <strong>⅓</strong> of the cylinder: V = ⅓πr²h</p>`;
    }
  });

  SIMS.tank = box => sim(box, {
    title: "🐟 Filling a tank", ask: "A tank is 50 cm long and 40 cm wide. Pour in the water.",
    sliders: [{key: "h", label: "Water depth", min: 0, max: 30, value: 10, show: v => v + " cm"}],
    draw({h}) {
      return svg(200, 130, rect(0, 130 - h * 4, 200, h * 4, "water") + rect(0, 4, 200, 126, "ink") + text(100, 150, "50 cm") + text(-24, 130 - h * 2, h + " cm")) +
        `<p class="sum">Volume = 50 × 40 × ${h} = <strong>${(2000 * h).toLocaleString("en-GB")} cm³</strong><br>÷ 1000 = <strong>${2 * h} litres</strong><br><span class="soft">1 cm³ = 1 ml, and 1000 ml = 1 litre.</span></p>`;
    }
  });

  SIMS.ramp = box => sim(box, {
    title: "♿ Is the ramp too steep?", ask: "Rule: the steepness (gradient) of a ramp must be 0.08 or less.",
    sliders: [{key: "v", label: "Height", min: 10, max: 120, step: 5, value: 30, show: v => v + " cm"}, {key: "h", label: "Horizontal", min: 2, max: 12, value: 5, show: v => v + " m"}],
    draw({v, h}) {
      const m = v / (h * 100), x = h * 22;
      return svg(270, 130, `<path class="fill" d="M0 125 H${x} V${125 - v} Z"/><path class="accent" d="M0 125 H${x} V${125 - v} Z"/>` + text(x / 2, 145, `${h} m`) + text(x + 24, 128 - v / 2, `${v} cm`)) +
        `<p class="sum">Same units first: ${h} m = ${h * 100} cm<br>Gradient = vertical ÷ horizontal = ${v} ÷ ${h * 100} = <strong>${dp(m, 3)}</strong><br>
        <strong>${m <= 0.08 ? "✓ Allowed" : "✗ Too steep"}</strong>, because ${dp(m, 3)} ${m <= 0.08 ? "is not more than" : "is more than"} 0.08.</p>`;
    }
  });

  SIMS.turnBox = box => sim(box, {
    title: "🔄 Turn the boxes round", ask: "Seen from above: a shelf 120 cm by 70 cm. Does turning the boxes fit more in?",
    sliders: [{key: "a", label: "Box side A", min: 15, max: 55, step: 5, value: 35, show: v => v + " cm"}, {key: "b", label: "Box side B", min: 15, max: 55, step: 5, value: 25, show: v => v + " cm"}],
    draw({a, b}) {
      const way = (long, wide, title) => {
        const nx = Math.floor(120 / long), ny = Math.floor(70 / wide);
        let s = "";
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) s += rect(i * long * 2, j * wide * 2, long * 2, wide * 2, "crate");
        return `<strong>${title}: ${nx} × ${ny} = ${nx * ny} boxes</strong>` + svg(240, 140, rect(0, 0, 240, 140, "ink") + s);
      };
      return way(a, b, "Side A along") + way(b, a, "Side B along") + `<p class="sum">Always try <strong>both</strong> ways, and round <strong>down</strong> each time.</p>`;
    }
  });

  SIMS.pallets = box => sim(box, {
    title: "🚚 Sending every box", ask: "One pallet holds 8 boxes.",
    sliders: [{key: "n", label: "Boxes to send", min: 1, max: 60, value: 27}],
    draw({n}) {
      const full = Math.floor(n / 8), rest = n % 8;
      return `<div class="plates">${`<div class="plate">${icons(8, "📦")}</div>`.repeat(full)}${rest ? `<div class="plate">${icons(rest, "📦")}</div>` : ""}</div>
        <p class="sum">${n} ÷ 8 = ${dp(n / 8)} → <strong>${plural(Math.ceil(n / 8), "pallet")}</strong>${rest ? ` (the last ${plural(rest, "box", "boxes")} still need${rest === 1 ? "s" : ""} a pallet, so round up)` : ""}</p>`;
    }
  });

  const face = (hours, mins) => {
    const hand = (turn, len, cls) => { const r = turn * 2 * Math.PI; return `<path class="${cls}" d="M50 50 L${50 + len * Math.sin(r)} ${50 - len * Math.cos(r)}"/>`; };
    return `<svg class="drawing clockface" viewBox="0 0 100 100"><circle class="ink" cx="50" cy="50" r="46"/>${hand((hours % 12 + mins / 60) / 12, 24, "ink thick")}${hand(mins / 60, 38, "accent")}</svg>`;
  };
  const clock24 = h => String((h + 24) % 24).padStart(2, "0") + ":00";
  SIMS.worldClock = box => sim(box, {
    title: "🌍 Two clocks", ask: "Change the time in London and how far ahead or behind the other city is.",
    sliders: [{key: "t", label: "Time in London", min: 0, max: 23, value: 14, show: clock24}, {key: "d", label: "Difference", min: -8, max: 9, value: 4, show: v => (v > 0 ? "+" : "") + v + " h"}],
    draw({t, d}) {
      const there = t + d;
      return `<div class="plates"><div class="plate"><strong>London</strong>${face(t, 0)}<div>${clock24(t)}</div></div><div class="plate"><strong>Other city</strong>${face(there, 0)}<div>${clock24(there)}</div></div></div>
        <p class="sum">${d === 0 ? "Same time." : `${Math.abs(d)} h ${d > 0 ? "ahead: <strong>add</strong>" : "behind: <strong>subtract</strong>"}`}${there >= 24 ? "<br>It is already the <strong>next day</strong> there." : there < 0 ? "<br>It is still the <strong>day before</strong> there." : ""}<br>
        Going back to London time, do the opposite.</p>`;
    }
  });

  SIMS.limits = box => sim(box, {
    title: "📏 Inside the tolerance?", ask: "A rod should be 50 mm ± 3 mm. Change its length.",
    sliders: [{key: "x", label: "Measured length", min: 44, max: 56, value: 50, show: v => v + " mm"}],
    draw({x}) {
      const px = v => 25 * (v - 44), ok = x >= 47 && x <= 53;
      let s = rect(px(47), 20, px(53) - px(47), 30, "crate") + `<path class="ink" d="M0 50 H300"/>`;
      for (let v = 44; v <= 56; v += 1) s += `<path class="ink" d="M${px(v)} 50 v6"/>` + (v % 3 === 2 ? text(px(v), 72, v) : "");
      return svg(300, 70, s + `<circle class="${ok ? "yes" : "no"}" cx="${px(x)}" cy="35" r="9"/>`) +
        `<p class="sum">Allowed: from 50 − 3 = <strong>47 mm</strong> to 50 + 3 = <strong>53 mm</strong><br>${x} mm: <strong>${ok ? "✓ accept" : "✗ reject"}</strong>${x === 47 || x === 53 ? " (on the limit still passes)" : ""}</p>`;
    }
  });

  window.GEOMETRY_SIMS = [
    ["geometry-and-measure-perimeter", "Perimeter", [[1, "rectGrid"], [3, "unroll"], [4, "partCircle"], [7, "buy"]]],
    ["geometry-and-measure-area", "Area", [[1, "halfRect"], [2, "circleArea"], [3, "partCircle"], [6, "buy"]]],
    ["geometry-and-measure-area-of-a-circle", "", [[1, "circleArea"]]],
    ["geometry-and-measure-volume", "Volume", [[1, "layers"], [3, "thirds"], [5, "tank"]]],
    ["geometry-and-measure-gradient", "Gradient", [[1, "ramp"]]],
    ["geometry-and-measure-container-packing", "Packing", [[2, "turnBox"], [5, "pallets"]]],
    ["geometry-and-measure-time-zones", "Time zones", [[1, "worldClock"]]],
    ["geometry-and-measure-tolerance", "Tolerance", [[1, "limits"]]]
  ];
  // lesson sections: pictures first, then the "do it yourself" tool
  for (const [id, , list] of [...window.GEOMETRY_SIMS, ...window.GEOMETRY_LABS]) {
    const extra = window.EXTRAS[id] || (window.EXTRAS[id] = {parts: []});
    for (const [section, name, skill] of list) {
      let part = extra.parts.find(p => p.section === section || (skill && p.skill === skill));
      if (!part) extra.parts.push(part = {section});
      part.sim = [].concat(part.sim || [], name);
    }
  }
})();
