/* "Do it yourself" numeracy: order of operations, fractions, percentages, rounding, time, speed-distance-time and
   drawing a pie chart. Needs extras.js, stats_labs.js and geometry_labs.js (LAB_KIT) first. */
(function () {
  const SIMS = window.SIMS;
  const {lab, el, press, say, rnd, shuffle, steps} = window.LAB_KIT;
  const pick = list => list[rnd(0, list.length - 1)];
  const dp = (v, n = 2) => +v.toFixed(n);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const clock = m => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

  /* ---------- order of operations: tap the sum to do next ---------- */
  const SIGNS = {"+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b};
  const randomSum = () => {
    const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 6);
    return pick([
      () => [a, "+", b, "×", c],
      () => [b * c + rnd(1, 9), "−", b * c, "÷", c],
      () => ["(", a, "+", b, ")", "×", c],
      () => [a * c, "÷", c, "+", b, "×", c],
      () => [a + 30, "−", "(", b, "+", c, ")", "×", 2],
      () => [a + 2, "×", b, "−", c * 2, "÷", 2]
    ])();
  };
  /* index of the operator that must be done next */
  const nextOp = t => {
    const open = t.indexOf("("), from = open < 0 ? 0 : open + 1, to = open < 0 ? t.length : t.indexOf(")");
    const find = signs => t.findIndex((x, i) => i >= from && i < to && signs.includes(x));
    const first = find(["×", "÷"]);
    return first >= 0 ? first : find(["+", "−"]);
  };
  SIMS.orderLab = box => lab(box, "🧮 What do you do first?", (body, start) => {
    let t = [...start];
    el(body, "p", "", "Tap the sign of the sum to do <strong>next</strong>.");
    const history = el(body, "div", "working"), line = el(body, "div", "chips"), work = el(body, "div");
    const show = () => {
      line.innerHTML = "";
      t.forEach((x, i) => {
        if (SIGNS[x]) press(line, x, () => tap(i), "chip");
        else el(line, "span", "token", x);
      });
    };
    let busy = false;
    function tap(i) {
      if (busy) return;
      work.innerHTML = "";
      if (i !== nextOp(t)) return say(work, false, "✗ Not yet. Brackets first, then × and ÷ (left to right), then + and −.");
      busy = true;
      const a = t[i - 1], sign = t[i], b = t[i + 1], value = SIGNS[sign](a, b);
      steps(work, [{ask: `Work out ${a} ${sign} ${b}`, value, tol: 0}], () => {
        el(history, "p", "", t.join(" "));
        t.splice(i - 1, 3, value);
        const open = t.indexOf("(");
        if (open >= 0 && t[open + 2] === ")") t.splice(open, 3, t[open + 1]);
        busy = false;
        work.innerHTML = "";
        if (t.length === 1) { line.innerHTML = `<span class="token">= ${t[0]}</span>`; say(work, true, `✓ The answer is ${t[0]}.`); }
        else show();
      });
    }
    show();
  }, null, randomSum);

  /* ---------- adding and subtracting fractions ---------- */
  const bar = (n, d, cls = "") => `<div class="fracbar ${cls}">${Array.from({length: d}, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}<span>${n}/${d}</span></div>`;
  const randomFractions = () => {
    const [b, d] = pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [4, 5], [6, 8], [2, 8], [3, 9], [4, 10], [6, 9]]);
    let a = rnd(1, b - 1), c = rnd(1, d - 1);
    const add = rnd(0, 1) === 1;
    if (!add && a * d === c * b) c = c === 1 ? 2 : c - 1;
    const swap = !add && a * d < c * b;
    return swap ? {a: c, b: d, c: a, d: b, add} : {a, b, c, d, add};
  };
  SIMS.fractionLab = box => lab(box, "🍫 Add and subtract fractions", (body, f) => {
    const {a, b, c, d, add} = f, low = b * d / gcd(b, d), x = a * low / b, y = c * low / d, top = add ? x + y : x - y, g = gcd(top, low);
    el(body, "p", "sum", `<strong>${a}/${b} ${add ? "+" : "−"} ${c}/${d}</strong>`);
    const pictures = el(body, "div", "", bar(a, b) + bar(c, d, "second"));
    steps(body, [
      {ask: `What is the <strong>smallest</strong> number in both the ${b} and ${d} times tables?`, value: low, tol: 0, wrong: `Count up in ${Math.max(b, d)}s until the other number goes in too.`,
        after: () => { pictures.innerHTML = bar(x, low) + bar(y, low, "second"); }},
      {ask: `${a}/${b} = ?/${low}. What is the new top number?`, value: x, tol: 0, wrong: `The bottom was multiplied by ${low / b}, so do the same to the top.`},
      {ask: `${c}/${d} = ?/${low}. What is the new top number?`, value: y, tol: 0, wrong: `Multiply the top by ${low / d}.`},
      {ask: `${x}/${low} ${add ? "+" : "−"} ${y}/${low} = ?/${low}`, value: top, tol: 0, wrong: `${add ? "Add" : "Subtract"} the tops only. The bottom stays ${low}.`},
      ...(g > 1 ? [{ask: `Simplify ${top}/${low}. What is the new top number?`, value: top / g, tol: 0, wrong: `Divide top and bottom by ${g}.`},
        {ask: "And the new bottom number?", value: low / g, tol: 0, wrong: `Divide ${low} by the same number.`}] : [])
    ], () => say(el(body, "div"), true, `✓ Answer: ${top / g}/${low / g}`));
  }, null, randomFractions);

  /* ---------- percentages without a calculator ---------- */
  SIMS.percentLab = box => lab(box, "💯 Build a percentage from 10% and 1%", (body, f) => {
    const {p, n} = f, tens = Math.floor(p / 10), ones = p % 10;
    el(body, "p", "sum", `<strong>${p}% of £${n}</strong> without a calculator`);
    steps(body, [
      {ask: "Find 10%.", value: n / 10, unit: "£", wrong: "Divide by 10."},
      {ask: "Find 1%.", value: n / 100, unit: "£", wrong: "Divide by 100."},
      {ask: `${p}% needs ${tens} lots of 10%. What is ${tens * 10}%?`, value: n * tens / 10, unit: "£", wrong: `Multiply your 10% by ${tens}.`},
      {ask: `It also needs ${ones} lots of 1%. What is ${ones}%?`, value: dp(n * ones / 100), unit: "£", wrong: `Multiply your 1% by ${ones}.`},
      {ask: `So ${p}% is?`, value: dp(n * p / 100), unit: "£", wrong: "Add the two parts."}
    ]);
  }, null, () => ({p: rnd(1, 8) * 10 + rnd(2, 9), n: rnd(3, 45) * 20}));

  /* ---------- rounding ---------- */
  /* the number is `digits` with the decimal point after position `point`; arithmetic stays in whole numbers */
  function rounding(kind) {
    kind = kind || pick(["dp", "money", "sf"]);
    const point = kind === "sf" ? pick([0, 1, 2, 3]) : rnd(1, 3);
    const places = kind === "money" ? 2 : rnd(1, kind === "sf" ? 3 : 2);
    const length = Math.max(point, 1) + 4;
    let digits = Array.from({length}, () => rnd(0, 9));
    if (point === 0) digits[0] = 0;
    else digits[0] = rnd(1, 9);
    if (point === 0) digits[1] = rnd(1, 9);
    const whole = point || 1;   // a leading "0." keeps one digit before the point
    const lead = digits.findIndex(x => x);
    const keep = kind === "sf" ? lead + places - 1 : whole - 1 + places;
    return {kind, places, digits, whole, keep};
  }
  SIMS.roundingLab = (box, data) => lab(box, "🎯 Round it, one decision at a time", (body, f) => {
    const {kind, places, digits, whole, keep} = f;
    const written = digits.slice(0, whole).join("") + "." + digits.slice(whole).join("");
    const what = kind === "sf" ? `${places} significant figure${places > 1 ? "s" : ""}` : kind === "money" ? "the nearest penny" : `${places} decimal place${places > 1 ? "s" : ""}`;
    el(body, "p", "", `Round <strong>${kind === "money" ? "£" : ""}${written}</strong> to <strong>${what}</strong>.`);
    const ask = el(body, "p", "", "Tap the <strong>last digit you keep</strong>."), line = el(body, "div", "chips"), msg = el(body, "div"), rest = el(body, "div");
    let chosen = false;
    digits.forEach((digit, i) => {
      if (i === whole) el(line, "span", "token", ".");
      press(line, digit, e => {
        if (chosen) return;
        if (i !== keep) return say(msg, false, kind === "sf" ? "✗ Start counting at the first digit that is not zero." : "✗ Count the places after the decimal point.");
        chosen = true;
        e.currentTarget.classList.add("med");
        const next = digits[keep + 1];
        line.querySelectorAll("button")[keep + 1].classList.add("quart");
        say(msg, true, "✓ The shaded digit after it decides.");
        ask.hidden = true;
        const scale = 10 ** (keep - whole + 1);
        const cut = digits.slice(0, keep + 1).reduce((t, x) => t * 10 + x, 0) + (next >= 5 ? 1 : 0);
        const answer = cut / scale;
        steps(rest, [
          {ask: `The deciding digit is ${next}. What happens to the ${digit}?`, options: ["Round up", "Stays the same"], answer: next >= 5 ? "Round up" : "Stays the same", wrong: "5 or more rounds up; 4 or less leaves it."},
          {ask: "Write the rounded number.", value: answer, tol: 1e-9, wrong: keep < whole - 1 ? "Put zeros before the dot so the number stays the same size." : "Keep the digits up to the one you chose."}
        ]);
      }, "chip");
    });
  }, data ? rounding(data) : null, () => rounding(data));
  SIMS.roundDp = box => SIMS.roundingLab(box, "dp");
  SIMS.roundMoney = box => SIMS.roundingLab(box, "money");
  SIMS.roundSf = box => SIMS.roundingLab(box, "sf");

  /* ---------- minutes into a decimal of an hour ---------- */
  SIMS.minutesLab = box => lab(box, "⏱️ Minutes to hours and back", (body, f) => {
    const {h, m} = f, total = h * 60 + m, dec = dp(total / 60);
    if (f.back) {
      el(body, "p", "sum", `Write <strong>${dec} hours</strong> in hours and minutes.`);
      return steps(body, [
        {ask: "How many whole hours?", value: h, tol: 0, wrong: "The number before the point."},
        {ask: "What decimal part is left?", value: dp(dec - h), tol: 0.001, wrong: "The part after the point."},
        {ask: "Change that part into minutes.", value: m, tol: 0, unit: "min", wrong: "Multiply by 60, not 100."}
      ], () => say(el(body, "div"), true, `✓ ${h} h ${m} min`));
    }
    el(body, "p", "sum", `Write <strong>${total} minutes</strong> as hours (a decimal).`);
    steps(body, [
      {ask: "How many whole hours?", value: h, tol: 0, wrong: "How many 60s fit in?"},
      {ask: "How many minutes are left over?", value: m, tol: 0, unit: "min", wrong: `Take ${h} × 60 away from ${total}.`},
      {ask: "Write the left-over minutes as a decimal of an hour.", value: dp(m / 60), tol: 0.001, wrong: "Divide the minutes by 60."},
      {ask: "So the time in hours is?", value: dec, tol: 0.001, unit: "hours", wrong: "Add the decimal to the whole hours."}
    ]);
  }, null, () => ({h: rnd(1, 4), m: rnd(1, 19) * 3, back: rnd(0, 1) === 1}));

  /* ---------- speed, distance, time ---------- */
  SIMS.sdtLab = box => lab(box, "🔺 Cover what you want", (body, f) => {
    const {want, s, h, m} = f, t = h + m / 60, d = dp(s * t, 4);
    const given = {D: `travels at <strong>${s} km/h</strong> for <strong>${h} h ${m} min</strong>. How far does it go?`,
      S: `travels <strong>${d} km</strong> in <strong>${h} h ${m} min</strong>. What is its average speed?`,
      T: `travels <strong>${d} km</strong> at <strong>${s} km/h</strong>. How long does it take?`}[want];
    el(body, "p", "", "A bus " + given);
    el(body, "p", "", "Tap the letter you are trying to find.");
    const tri = el(body, "div", "sdt"), msg = el(body, "div"), rest = el(body, "div");
    const letters = {};
    for (const x of ["D", "S", "T"]) letters[x] = press(tri, x, () => {
      if (letters.D.disabled) return;
      if (x !== want) return say(msg, false, "✗ Read the end of the question: what does it ask for?");
      Object.values(letters).forEach(b => { b.disabled = true; });
      letters[x].classList.add("on");
      say(msg, true, "✓ Cover it and look at what is left.");
      const formulas = ["D = S × T", "S = D ÷ T", "T = D ÷ S"];
      const first = [{ask: "Which formula?", options: formulas, answer: formulas.find(q => q[0] === want), wrong: "D is on top. Side by side: times. One on top of the other: divide."}];
      const hours = {ask: `Write ${h} h ${m} min as hours (a decimal).`, value: dp(t, 4), tol: 0.001, wrong: `${m} ÷ 60, then add ${h}. ${h}.${m} is wrong.`};
      steps(rest, first.concat({
        D: [hours, {ask: "Calculate the distance.", value: d, unit: "km", wrong: "Speed × time in hours."}],
        S: [hours, {ask: "Calculate the speed.", value: s, unit: "km/h", wrong: "Distance ÷ time in hours."}],
        T: [{ask: "Calculate the time in hours (a decimal).", value: dp(t, 4), tol: 0.001, unit: "hours", wrong: "Distance ÷ speed."},
          {ask: "How many minutes is the part after the point?", value: m, tol: 0.01, unit: "min", wrong: "Multiply the decimal part by 60."}]
      }[want]), () => want === "T" && say(el(rest, "div"), true, `✓ ${h} h ${m} min`));
    }, "sdt" + x);
  }, null, () => ({want: pick(["D", "S", "T"]), s: rnd(8, 24) * 5, h: rnd(1, 4), m: pick([12, 15, 24, 30, 36, 45, 48])}));

  /* ---------- time intervals: count on ---------- */
  SIMS.intervalLab = box => lab(box, "🕒 Count on to find the time taken", (body, f) => {
    const {start, end} = f, up = Math.ceil((start + 1) / 60) * 60, last = Math.floor(end / 60) * 60;
    const a = up - start, hours = (last - up) / 60, b = end - last, total = end - start;
    el(body, "p", "", `How long is it from <strong>${clock(start)}</strong> to <strong>${clock(end)}</strong>?`);
    const marks = [[0, start], [1, up], [2, last], [3, end]], jumps = [];
    const picture = el(body, "div", "scroll");
    const draw = () => {
      picture.innerHTML = `<svg class="drawing shape" viewBox="0 0 360 90"><path class="ink" d="M20 60 H340"/>` +
        marks.map(([i, t]) => `<path class="ink" d="M${20 + i * 106.7} 54 v12"/><text x="${20 + i * 106.7}" y="82" text-anchor="middle">${i === 0 || i === 3 || jumps.length >= i ? clock(t) : "?"}</text>`).join("") +
        jumps.map((j, i) => `<path class="accent" d="M${20 + i * 106.7} 52 q53 -34 106.7 0"/><text class="hi" x="${73 + i * 106.7}" y="24" text-anchor="middle">${j}</text>`).join("") + `</svg>`;
    };
    draw();
    steps(body, [
      {ask: `How many minutes from ${clock(start)} to the next o'clock?`, value: a, tol: 0, unit: "min", wrong: "There are 60 minutes in an hour.", after: () => { jumps.push(a + " min"); draw(); }},
      {ask: `How many whole hours from ${clock(up)} to ${clock(last)}?`, value: hours, tol: 0, unit: "h", after: () => { jumps.push(hours + " h"); draw(); }},
      {ask: `How many minutes from ${clock(last)} to ${clock(end)}?`, value: b, tol: 0, unit: "min", after: () => { jumps.push(b + " min"); draw(); }},
      {ask: "Add the jumps. How many whole hours altogether?", value: Math.floor(total / 60), tol: 0, unit: "h", wrong: "If the minutes reach 60, that is another hour."},
      {ask: "And how many minutes?", value: total % 60, tol: 0, unit: "min", wrong: "The minutes left after taking out whole hours."}
    ], () => say(el(body, "div"), true, `✓ ${Math.floor(total / 60)} h ${total % 60} min`));
  }, null, () => { const start = rnd(5, 12) * 60 + rnd(1, 11) * 5; return {start, end: (Math.floor(start / 60) + rnd(2, 6)) * 60 + rnd(1, 11) * 5}; });

  /* ---------- draw a pie chart ---------- */
  const SURVEYS = [["Walk", "Bus", "Car", "Cycle"], ["Football", "Netball", "Tennis", "Swimming"], ["Tea", "Coffee", "Juice", "Water"]];
  const randomPie = () => {
    const total = pick([36, 40, 60, 72, 90, 120]), unit = total / gcd(total, 360);   // each count gives a whole angle
    const slots = total / unit, names = pick(SURVEYS).slice(0, slots >= 8 ? 4 : 3);
    const cuts = shuffle(Array.from({length: slots - 1}, (_, i) => i + 1)).slice(0, names.length - 1).sort((a, b) => a - b);
    const counts = [...cuts, slots].map((c, i) => (c - (cuts[i - 1] || 0)) * unit);
    return {total, names, counts};
  };
  SIMS.pieLab = box => lab(box, "🥧 Draw the pie chart", (body, f) => {
    const {total, names, counts} = f, angles = counts.map(c => c * 360 / total);
    el(body, "table", "prop", `<tr><th></th><th>Number</th></tr>${names.map((n, i) => `<tr><th>${n}</th><td>${counts[i]}</td></tr>`).join("")}<tr><th>Total</th><td>${total}</td></tr>`);
    el(body, "p", "soft small", "Work out each angle. Then tap the circle. Use ◀ ▶ to get the angle right. Press Draw it.");
    const ask = el(body, "div"), picture = el(body, "div"), controls = el(body, "p", "row"), msg = el(body, "div");
    let k = 0, from = 0, at = null, drawingNow = false;
    const point = (deg, r = 90) => [100 + r * Math.sin(deg * Math.PI / 180), 100 - r * Math.cos(deg * Math.PI / 180)];
    const radius = (deg, cls) => `<path class="${cls}" d="M100 100 L${point(deg).join(" ")}"/>`;
    const draw = () => {
      let s = `<svg class="drawing piechart big" viewBox="0 0 200 200"><circle class="ink" cx="100" cy="100" r="90"/>${radius(0, "ink")}`;
      let a = 0;
      for (let i = 0; i < k; i++) {
        const [x, y] = point(a + angles[i] / 2, 58);
        s += radius(a + angles[i], "accent") + `<text x="${x}" y="${y}" text-anchor="middle">${names[i]}</text>`;
        a += angles[i];
      }
      if (at !== null) s += radius(from + at, "try");
      picture.innerHTML = s + `</svg>` + (drawingNow ? `<p class="sum">Protractor reading: <strong>${at === null ? "–" : at + "°"}</strong></p>` : "");
      picture.querySelector("svg").addEventListener("click", e => {
        if (!drawingNow) return;
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse());
        const deg = (Math.atan2(p.x - 100, 100 - p.y) * 180 / Math.PI + 360) % 360;
        at = Math.round((deg - from + 360) % 360);
        draw();
      });
      controls.hidden = !drawingNow;
    };
    const nudge = d => { at = (((at ?? 0) + d) % 360 + 360) % 360; draw(); };
    press(controls, "◀", () => nudge(-1)).setAttribute("aria-label", "One degree less");
    press(controls, "▶", () => nudge(1)).setAttribute("aria-label", "One degree more");
    press(controls, "Draw it", () => {
      if (at === null || Math.abs(at - angles[k]) > 2) return say(msg, false, `✗ The reading should be ${angles[k]}°. You can only be 2° out.`);
      from += angles[k];
      k++;
      at = null;
      drawingNow = false;
      msg.innerHTML = "";
      next();
    }, "primary");
    function next() {
      ask.innerHTML = "";
      draw();
      if (k >= names.length - 1) {
        const last = names.length - 1;
        k = names.length;
        draw();
        return say(msg, true, `✓ Finished. The last slice, ${names[last]}, is what is left: ${angles[last]}°. Label every slice.`);
      }
      steps(ask, [{ask: `Angle for <strong>${names[k]}</strong>: ${counts[k]} out of ${total}, of 360°.`, value: angles[k], tol: 0, unit: "°", wrong: `${counts[k]} ÷ ${total} × 360`}],
        () => { drawingNow = true; draw(); });
    }
    next();
  }, null, randomPie);

  const N = "numeracy-";
  /* [id (a lesson, or "" for practice-only topics), heading, [[section, tool]]] */
  window.NUMERACY_LABS = [
    [N + "fractions-add-subtract-and-convert", "Fractions", [[1, "fractionLab"], [2, "fractionLab"]]],
    [N + "order-of-operations", "Order of operations", [[1, "orderLab"]]],
    [N + "converting-minutes-and-hours", "Time", [[1, "minutesLab"], [2, "minutesLab"]]],
    [N + "speed-distance-and-time", "Speed, distance and time", [[1, "sdtLab"], [4, "intervalLab"]]],
    [N + "pie-charts", "Pie charts", [[4, "pieLab"]]],
    ["", "Percentages and rounding", [[0, "percentLab"], [0, "roundingLab"]]]
  ];
  const offer = (topic, name, ...skills) => skills.forEach(s => { window.SKILL_LABS[`${topic}/${s}`] = name; });
  offer(N + "fractions", "fractionLab", "Add Fractions", "Subtract Fractions", "Add or Subtract 3 Fractions", "Exam Style: Two Fractions, Subtract from 1");
  offer(N + "percentages", "percentLab", "Percentage of an Amount");
  offer("rounding-decimal-places", "roundDp", "Decimal Places");
  offer("rounding-rounding-money", "roundMoney", "Rounding Money");
  offer("rounding-significant-figures", "roundSf", "Significant Figures");
  offer(N + "speed-distance-and-time", "minutesLab", "Minutes to Hours: Under 60 Minutes", "Minutes to Hours: 60 Minutes or More", "Hours to Hours and Minutes: Under 1 Hour", "Hours to Hours and Minutes: 1 Hour or More");
  offer(N + "speed-distance-and-time", "sdtLab", "Choosing the Correct Formula", "Hours and Minutes", "Converting Distance Units");
  offer(N + "speed-distance-and-time", "intervalLab", "Time Intervals", "Departure and Arrival Times", "Journey Times and Time Intervals", "Journeys with Delays and Stops (More Advanced)");
  offer(N + "pie-charts", "pieLab", "Calculating Angles from Frequencies");
})();
