/* Very simple picture simulations for numeracy, and the lesson placements for these and for numeracy_labs.js.
   Needs extras.js, ratio_sims.js (SIM_KIT), geometry_sims.js and numeracy_labs.js first. */
(function () {
  const {sim, icons, plural} = window.SIM_KIT;
  const SIMS = window.SIMS;
  const dp = (v, n = 2) => +v.toFixed(n);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const text = (x, y, t, cls = "") => `<text x="${x}" y="${y}" text-anchor="middle" class="${cls}">${t}</text>`;
  const svg = (w, h, body) => `<svg class="drawing shape" viewBox="-20 -20 ${w + 40} ${h + 40}">${body}</svg>`;
  const cells = (n, d) => `<div class="fracbar">${Array.from({length: d}, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</div>`;
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const slice = a => {
    const r = a * Math.PI / 180;
    return a >= 360 ? `<circle class="slice" cx="80" cy="80" r="70"/>` : a <= 0 ? "" : `<path class="slice" d="M80 80 V10 A70 70 0 ${a > 180 ? 1 : 0} 1 ${80 + 70 * Math.sin(r)} ${80 - 70 * Math.cos(r)} Z"/>`;
  };
  const pie = a => `<svg class="drawing piechart" viewBox="0 0 160 160"><circle class="fill" cx="80" cy="80" r="70"/>${slice(a)}</svg>`;

  /* ---------- fractions and percentages ---------- */
  SIMS.fractionOf = box => sim(box, {
    title: "🍫 A fraction of an amount", ask: "Share £40 into equal parts, then take some of them.",
    sliders: [{key: "d", label: "Bottom number", min: 2, max: 10, value: 5}, {key: "n", label: "Top number", min: 1, max: 10, value: 3}],
    draw({d, n}) {
      const top = Math.min(n, d), one = 40 / d;
      return cells(top, d) + `<p class="sum">${top}/${d} of £40: ÷ ${d} = £${dp(one)} for one part, × ${top} = <strong>£${dp(40 * top / d)}</strong><br>Divide by the bottom, multiply by the top.</p>`;
    }
  });

  SIMS.sameFraction = box => sim(box, {
    title: "🟰 Same amount, different numbers", ask: "Cut every piece into smaller pieces. Does the shaded amount change?",
    sliders: [{key: "k", label: "Cut each piece into", min: 1, max: 5, value: 2}],
    draw({k}) {
      return cells(2, 3) + cells(2 * k, 3 * k) + `<p class="sum">2/3 = <strong>${2 * k}/${3 * k}</strong><br>Multiply (or divide) the top <em>and</em> bottom by the same number.<br>
        To add or subtract, first make the bottom numbers match.</p>`;
    }
  });

  SIMS.percentGrid = box => sim(box, {
    title: "💯 Out of one hundred", ask: "Shade some of the 100 squares.",
    sliders: [{key: "p", label: "Percentage", min: 1, max: 100, value: 35, show: v => v + "%"}],
    draw({p}) {
      const g = gcd(p, 100);
      return `<div class="hundred">${Array.from({length: 100}, (_, i) => `<i class="${i < p ? "on" : ""}"></i>`).join("")}</div>
        <p class="sum"><strong>${p}%</strong> = ${p}/100${g > 1 ? ` = ${p / g}/${100 / g}` : ""} = <strong>${dp(p / 100)}</strong><br>${p}% of 300 = ${dp(p / 100)} × 300 = <strong>${3 * p}</strong></p>`;
    }
  });

  SIMS.toDecimal = box => sim(box, {
    title: "➗ A fraction is a division", ask: "Change the fraction and see its decimal.",
    sliders: [{key: "n", label: "Top number", min: 1, max: 11, value: 3}, {key: "d", label: "Bottom number", min: 2, max: 12, value: 8}],
    draw({n, d}) {
      let r = d / gcd(n, d);
      while (r % 2 === 0) r /= 2;
      while (r % 5 === 0) r /= 5;
      const v = n / d, shown = r === 1 ? String(dp(v, 6)) : v.toFixed(7) + "…";
      return `<p class="sum">${n}/${d} = ${n} ÷ ${d} = <strong>${shown}</strong><br>${r === 1 ? "The division stops." : `The digits repeat, so round it: <strong>${v.toFixed(2)}</strong> to 2 decimal places.`}<br>
        As a percentage: × 100 = ${r === 1 ? dp(100 * v, 4) : (100 * v).toFixed(1)}%</p>`;
    }
  });

  /* ---------- decimals, place value, below zero ---------- */
  SIMS.lineUp = box => sim(box, {
    title: "📍 Line up the decimal points", ask: "Add 12.5 and a second number with two decimal places.",
    sliders: [{key: "b", label: "Second number", min: 5, max: 995, value: 375, show: v => (v / 100).toFixed(2)}],
    draw({b}) {
      const row = (sign, v) => `<tr><th>${sign}</th>${v.toFixed(2).padStart(5, " ").split("").map(c => `<td>${c === " " ? "" : c}</td>`).join("")}</tr>`;
      return `<table class="prop columnsum">${row("", 12.5)}${row("+", b / 100)}${row("=", 12.5 + b / 100)}</table>
        <p class="sum">12.5 is written <strong>12.50</strong>: fill the gap with a zero so the columns match.</p>`;
    }
  });

  SIMS.placeShift = box => sim(box, {
    title: "↔️ Moving the digits", ask: "Start with 34.5. Times or divide by 10, 100 or 1000.",
    sliders: [{key: "k", label: "Calculation", min: -3, max: 3, value: 1, show: v => v === 0 ? "× 1" : (v > 0 ? "× " : "÷ ") + (10 ** Math.abs(v)).toLocaleString("en-GB")}],
    draw({k}) {
      const heads = ["TTh", "Th", "H", "T", "U", "•", "t", "h", "th", "tth"], places = [4, 3, 2, 1, 0, null, -1, -2, -3, -4];
      const digits = {[1 + k]: 3, [k]: 4, [k - 1]: 5}, high = Math.max(1 + k, 0), low = Math.min(k - 1, 0);
      return `<div class="scroll"><table class="prop place"><tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr><tr>${places.map(p =>
        p === null ? "<td>.</td>" : `<td class="${digits[p] !== undefined ? "now" : ""}">${digits[p] ?? (p <= high && p >= low ? 0 : "")}</td>`).join("")}</tr></table></div>
        <p class="sum">${k === 0 ? "34.5" : `34.5 ${k > 0 ? "×" : "÷"} ${10 ** Math.abs(k)} = <strong>${dp(34.5 * 10 ** k, 6)}</strong><br>The digits move ${plural(Math.abs(k), "place")} to the <strong>${k > 0 ? "left" : "right"}</strong>.`}<br><span class="soft small">H T U: hundreds, tens, units. t h th: tenths, hundredths, thousandths.</span></p>`;
    }
  });

  SIMS.belowZero = box => sim(box, {
    title: "🌡️ Going below zero", ask: "Start at a temperature and take some away.",
    sliders: [{key: "a", label: "Start", min: -5, max: 10, value: 4, show: v => v + "°C"}, {key: "b", label: "Drops by", min: 0, max: 15, value: 7, show: v => v + "°C"}],
    draw({a, b}) {
      const px = v => (v + 20) * 11;
      let s = `<path class="ink" d="M0 50 H${px(10)}"/>`;
      for (let v = -20; v <= 10; v++) s += `<path class="ink" d="M${px(v)} 46 v8"/>` + (v % 5 === 0 ? text(px(v), 72, v) : "");
      return svg(px(10), 70, s + (b ? `<path class="accent" d="M${px(a)} 40 Q${px(a - b / 2)} 0 ${px(a - b)} 40"/>` : "") + `<circle class="no" cx="${px(a)}" cy="50" r="5"/><circle class="yes" cx="${px(a - b)}" cy="50" r="6"/>`) +
        `<p class="sum">${a} − ${b} = <strong>${a - b}</strong>${a >= 0 && a - b < 0 ? `<br>${a} takes you down to zero, then ${b - a} more.` : ""}</p>`;
    }
  });

  /* ---------- rounding, ratio, scale ---------- */
  SIMS.nearest = box => sim(box, {
    title: "🎯 Which is it nearer to?", ask: "Round the number to 1 decimal place.",
    sliders: [{key: "v", label: "Number", min: 340, max: 350, value: 347, show: v => (v / 100).toFixed(2)}],
    draw({v}) {
      const x = (v - 340) * 30, up = v >= 345;
      let s = `<path class="ink" d="M0 40 H300"/>`;
      for (let i = 0; i <= 10; i++) s += `<path class="ink" d="M${i * 30} 34 v12"/>`;
      return svg(300, 70, s + `<path class="accent dash" d="M150 10 V55"/>` + text(0, 66, "3.4") + text(300, 66, "3.5") + text(150, 66, "3.45") + `<circle class="${up ? "yes" : "no"}" cx="${x}" cy="40" r="8"/>`) +
        `<p class="sum">${(v / 100).toFixed(2)} → <strong>${v === 340 ? "3.4" : v === 350 ? "3.5" : up ? "3.5" : "3.4"}</strong><br>${v === 345 ? "Exactly halfway rounds <strong>up</strong>." : "Look at the next digit: 5 or more rounds up."}</p>`;
    }
  });

  SIMS.simplifyRatio = box => sim(box, {
    title: "⚖️ Simplifying a ratio", ask: "A team's wins and losses. Put them into matching groups.",
    sliders: [{key: "a", label: "Wins", min: 2, max: 24, value: 12}, {key: "b", label: "Losses", min: 2, max: 24, value: 18}],
    draw({a, b}) {
      const g = gcd(a, b);
      return `<div class="plates">${`<div class="plate">${icons(a / g, "🟢")}<br>${icons(b / g, "🔴")}</div>`.repeat(g)}</div>
        <p class="sum">${a} : ${b}${g > 1 ? ` = <strong>${a / g} : ${b / g}</strong> (divide both by ${g})` : " is already in its simplest form"}<br>Keep the order the question asks for.</p>`;
    }
  });

  SIMS.scaleDraw = box => sim(box, {
    title: "🗺️ Scale drawings", ask: "A plan uses a scale of 1 : 50. How long is a wall on the plan?",
    sliders: [{key: "m", label: "Real length", min: 1, max: 12, value: 4, show: v => v + " m"}],
    draw({m}) {
      return svg(300, 60, `<path class="accent thick" d="M0 15 h${m * 25}"/>` + text(m * 12.5, 5, `real: ${m} m`) + `<path class="geoline thick" d="M0 50 h${m * 4}"/>` + text(m * 2 + 40, 70, `plan: ${m * 2} cm`)) +
        `<p class="sum">${m} m = ${m * 100} cm<br>Plan = ${m * 100} ÷ 50 = <strong>${m * 2} cm</strong><br>Going from plan to real life, multiply by 50.</p>`;
    }
  });

  /* ---------- time, speed, distance ---------- */
  SIMS.minuteClock = box => sim(box, {
    title: "🕐 Part of an hour", ask: "Minutes are sixtieths of an hour, not hundredths.",
    sliders: [{key: "m", label: "Minutes", min: 0, max: 60, step: 3, value: 15, show: v => v + " min"}],
    draw({m}) {
      return pie(6 * m) + `<p class="sum">${m} minutes = ${m} ÷ 60 = <strong>${dp(m / 60)} hours</strong><br>So 2 h ${m % 60} min = ${dp(2 + (m % 60) / 60)} hours${m % 60 ? `, not 2.${String(m % 60).padStart(2, "0")}` : ""}.</p>`;
    }
  });

  SIMS.drive = box => sim(box, {
    title: "🚌 Speed, distance and time", ask: "Set a speed and a time, and watch how far the bus gets.",
    sliders: [{key: "s", label: "Speed", min: 10, max: 100, step: 5, value: 60, show: v => v + " km/h"}, {key: "t", label: "Time", min: 1, max: 12, value: 4, show: v => v / 2 + " h"}],
    draw({s, t}) {
      const h = t / 2, d = s * h, x = d / 2;
      return svg(320, 60, `<path class="ink" d="M0 45 H300"/><path class="accent thick" d="M0 45 H${x}"/><text x="${x}" y="36" text-anchor="middle" style="font-size:26px">🚌</text>` + text(0, 66, "0") + text(300, 66, "600 km")) +
        `<p class="sum">Each hour it goes ${s} km.<br>D = S × T = ${s} × ${h} = <strong>${d} km</strong><br>S = ${d} ÷ ${h} = ${s} km/h &emsp; T = ${d} ÷ ${s} = ${h} h</p>`;
    }
  });

  SIMS.units = box => sim(box, {
    title: "📏 Changing distance units", ask: "A distance in metres, written other ways.",
    sliders: [{key: "m", label: "Distance", min: 100, max: 5000, step: 100, value: 1500, show: v => v + " m"}],
    draw({m}) {
      return `<table class="prop"><tr><th>km</th><td>${m / 1000}</td></tr><tr class="now"><th>m</th><td>${m}</td></tr><tr><th>cm</th><td>${(m * 100).toLocaleString("en-GB")}</td></tr></table>
        <p class="sum">m → km: ÷ 1000 &emsp; m → cm: × 100<br>Change the units <strong>before</strong> using D, S and T, so they match the speed.</p>`;
    }
  });

  SIMS.delays = box => sim(box, {
    title: "⛴️ Delays and stops", ask: "A ferry is due out at 09:00 and the sailing takes 2 hours.",
    sliders: [{key: "d", label: "Delay", min: 0, max: 60, step: 5, value: 20, show: v => v + " min"}, {key: "s", label: "Stop on the way", min: 0, max: 60, step: 5, value: 15, show: v => v + " min"}],
    draw({d, s}) {
      const leave = 540 + d, arrive = leave + 120 + s, px = t => (t - 540) * 1.25;
      return svg(300, 60, `<path class="ink" d="M0 35 H300"/><path class="sqc thick" d="M0 35 H${px(leave)}"/><path class="accent thick" d="M${px(leave)} 35 H${px(arrive - s)}"/><path class="geoline thick" d="M${px(arrive - s)} 35 H${px(arrive)}"/>` +
        text(10, 60, "09:00") + text(px(arrive), 14, clock(arrive), "hi")) +
        `<p class="sum">Leaves 09:00 + ${d} min = <strong>${clock(leave)}</strong><br>Arrives ${clock(leave)} + 2 h + ${s} min = <strong>${clock(arrive)}</strong></p>`;
    }
  });

  /* ---------- pie charts ---------- */
  SIMS.missingAngle = box => sim(box, {
    title: "🔄 All the way round is 360°", ask: "Two slices are known. What is left for the third?",
    sliders: [{key: "a", label: "First slice", min: 30, max: 180, step: 5, value: 150, show: v => v + "°"}, {key: "b", label: "Second slice", min: 30, max: 150, step: 5, value: 120, show: v => v + "°"}],
    draw({a, b}) {
      return `<svg class="drawing piechart" viewBox="0 0 160 160"><circle class="fill" cx="80" cy="80" r="70"/>${slice(a + b)}${slice(a)}<path class="ink" d="M80 80 V10"/></svg>
        <p class="sum">Missing angle = 360 − ${a} − ${b} = <strong>${360 - a - b}°</strong></p>`;
    }
  });

  SIMS.oneSegment = box => sim(box, {
    title: "1️⃣ Find one degree first", ask: "A 90° slice means 60 people. How many people is another slice?",
    sliders: [{key: "a", label: "Other slice", min: 15, max: 270, step: 15, value: 45, show: v => v + "°"}],
    draw({a}) {
      return pie(a) + `<p class="sum">90° = 60 people<br>${a}° = 60 ÷ 90 × ${a} = <strong>${dp(60 * a / 90)} people</strong><br>Whole chart: 60 ÷ 90 × 360 = 240 people</p>`;
    }
  });

  SIMS.compareShare = box => sim(box, {
    title: "🔍 A bigger slice is not always more", ask: "Two pie charts with different totals.",
    sliders: [{key: "a", label: "Slice in town A", min: 30, max: 330, step: 15, value: 120, show: v => v + "°"}, {key: "b", label: "Slice in town B", min: 30, max: 330, step: 15, value: 90, show: v => v + "°"}],
    draw({a, b}) {
      const A = a * 240 / 360, B = b * 480 / 360;
      return `<div class="plates"><div class="plate"><strong>A: 240 people</strong>${pie(a)}</div><div class="plate"><strong>B: 480 people</strong>${pie(b)}</div></div>
        <p class="sum">A: ${a}/360 × 240 = <strong>${dp(A)}</strong> &emsp; B: ${b}/360 × 480 = <strong>${dp(B)}</strong><br>${A === B ? "The same number." : `Town ${A > B ? "A" : "B"} has more people in this slice.`} Compare the numbers, not just the angles.</p>`;
    }
  });

  const N = "numeracy-";
  window.NUMERACY_SIMS = [
    [N + "adding-and-subtracting", "Adding and subtracting", [[2, "lineUp"], [5, "belowZero"]]],
    [N + "fractions-add-subtract-and-convert", "Fractions", [[1, "sameFraction"], [3, "toDecimal"], [4, "toDecimal"]]],
    [N + "multiplying", "Multiplying", [[3, "placeShift"]]],
    [N + "multiplying-with-pi", "Multiplying with π", [[1, "unroll"], [2, "circleArea"]]],
    [N + "dividing", "Dividing", [[3, "placeShift"]]],
    [N + "converting-minutes-and-hours", "Time", [[1, "minuteClock"], [2, "minuteClock"], [3, "painters"]]],
    [N + "speed-distance-and-time", "Speed, distance and time", [[1, "drive"], [2, "minuteClock"], [3, "units"], [6, "delays"]]],
    [N + "pie-charts", "Pie charts", [[1, "pie"], [2, "missingAngle"], [4, "oneSegment"], [5, "compareShare"]]],
    ["", "Percentages and rounding", [[0, "fractionOf"], [0, "percentGrid"], [0, "nearest"], [0, "simplifyRatio"], [0, "scaleDraw"]]]
  ];
  // lesson sections: pictures first, then the "do it yourself" tool. Entries with no lesson id only appear on sims.html.
  for (const [id, , list] of [...window.NUMERACY_SIMS, ...window.NUMERACY_LABS]) {
    if (!id) continue;
    const extra = window.EXTRAS[id] || (window.EXTRAS[id] = {parts: []});
    for (const [section, name] of list) {
      let part = extra.parts.find(p => p.section === section);
      if (!part) extra.parts.push(part = {section});
      if (![].concat(part.sim || []).includes(name)) part.sim = [].concat(part.sim || [], name);
    }
  }
})();
