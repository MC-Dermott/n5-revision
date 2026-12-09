/* Very simple picture simulations for the finance work. National Insurance and income tax bands are left
   to the app's own tax band widget. Needs extras.js and ratio_sims.js first (it uses SIM_KIT). */
(function () {
  const {sim, icons, plural} = window.SIM_KIT;
  const SIMS = window.SIMS;
  // whole amounts without pence, anything else with them
  const num = n => (Math.abs(n - Math.round(n)) < 0.005 ? Math.round(n) : n).toLocaleString("en-GB",
    Math.abs(n - Math.round(n)) < 0.005 ? {} : {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const gbp = n => "£" + num(n), eur = n => "€" + num(n);
  const penny = n => Math.round(n * 100 + 1e-7) / 100;

  const bar = (label, value, max, cls = "", shown = gbp(value)) =>
    `<div class="vbar"><span>${label}</span><div class="track"><i class="${cls}" style="width:${Math.max(0.5, 100 * value / max)}%"></i></div><strong>${shown}</strong></div>`;
  const flow = steps => `<div class="flow">${steps.map((s, i) =>
    (i ? `<div class="arrow"><span>${s.how}</span>➜</div>` : "") + `<div class="plate"><strong>${s.title}</strong>${s.value}</div>`).join("")}</div>`;

  /* ---------- currency ---------- */
  SIMS.exchange = box => sim(box, {
    title: "💱 The exchange desk", ask: "Every £1 gets you the same number of euros.",
    sliders: [{key: "p", label: "Pounds", min: 1, max: 10, value: 4, show: gbp}, {key: "r", label: "£1 buys", min: 1.05, max: 1.3, step: 0.05, value: 1.1, show: eur}],
    draw: ({p, r}) => `<div class="recipe"><div><strong>You give</strong>${icons(p, "💷")}</div><div><strong>You get ${eur(p * r)}</strong>${icons(p, "💶")}</div></div>
      <p class="sum">£ → €: <strong>multiply</strong> by the rate. ${gbp(p)} × ${r.toFixed(2)} = <strong>${eur(p * r)}</strong><br>
      € → £: <strong>divide</strong> by the rate. ${eur(p * r)} ÷ ${r.toFixed(2)} = <strong>${gbp(p)}</strong></p>`
  });

  SIMS.changeBack = box => sim(box, {
    title: "🧳 Holiday money: there and back", ask: "You change £200 into euros at £1 = €1.20, spend some, and bring the rest home.",
    sliders: [{key: "s", label: "Spent on holiday", min: 0, max: 240, step: 12, value: 156, show: eur}],
    draw: ({s}) => flow([{title: "Take", value: gbp(200)}, {how: "× 1.20", title: "Holiday money", value: eur(240)},
      {how: `− ${eur(s)}`, title: "Left over", value: eur(240 - s)}, {how: "÷ 1.20", title: "Back home", value: gbp((240 - s) / 1.2)}]) +
      `<p class="sum">Take away what you spent <strong>while it is still in euros</strong>.</p>`
  });

  SIMS.notesOnly = box => sim(box, {
    title: "💶 Only whole €10 notes", ask: "You have €200, spend some, and the desk only takes €10 notes back. £1 = €1.25.",
    sliders: [{key: "s", label: "Spent", min: 60, max: 190, value: 136, show: eur}],
    draw({s}) {
      const left = 200 - s, notes = Math.floor(left / 10), coins = left - 10 * notes;
      return `<div class="recipe"><div><strong>Left: ${eur(left)}</strong></div>
        <div><strong>${plural(notes, "€10 note")}</strong>${icons(notes, "💶")}</div>
        <div><strong>${eur(coins)} in coins</strong>${icons(coins, "🪙")}<em class="soft">stays in your pocket</em></div></div>
        <p class="sum">Change back ${eur(10 * notes)} only: ${eur(10 * notes)} ÷ 1.25 = <strong>${gbp(10 * notes / 1.25)}</strong></p>`;
    }
  });

  SIMS.twoCurrencies = box => sim(box, {
    title: "🗺️ From złoty to euros", ask: "£640 becomes złoty (£1 = 4.94 zł). After Poland, the rest becomes euros (£1 = €1.15). Change back to pounds first.",
    sliders: [{key: "d", label: "Days in Poland", min: 0, max: 9, value: 4}],
    draw({d}) {
      const zl = 640 * 4.94, left = zl - 340 * d, back = penny(left / 4.94);
      return flow([{title: "Start", value: gbp(640)}, {how: "× 4.94", title: "Złoty", value: num(zl) + " zł"},
        {how: `− ${d} × 340`, title: "Left over", value: num(left) + " zł"}, {how: "÷ 4.94", title: "In pounds", value: gbp(back)},
        {how: "× 1.15", title: "In euros", value: eur(penny(back * 1.15))}]);
    }
  });

  SIMS.findRate = box => sim(box, {
    title: "🔍 What is £1 worth?", ask: "Share the euros between the pounds. How many does £1 get?",
    sliders: [{key: "p", label: "Pounds changed", min: 2, max: 10, value: 5, show: gbp}, {key: "r", label: "Try another deal", min: 1.05, max: 1.5, step: 0.05, value: 1.15, show: () => ""}],
    draw: ({p, r}) => `<p class="ratio">${gbp(p)} → ${eur(p * r)}</p>
      <div class="plates">${`<div class="plate"><strong>💷 £1</strong>💶 ${eur(r)}</div>`.repeat(p)}</div>
      <p class="sum">Rate = euros ÷ pounds = ${num(p * r)} ÷ ${p} = ${r.toFixed(2)}, so <strong>£1 = ${eur(r)}</strong></p>`
  });

  /* ---------- percentage change ---------- */
  function multiplier(sign) {
    const up = sign > 0;
    return box => sim(box, {
      title: up ? "📈 Making it bigger" : "📉 Making it smaller",
      ask: `The top bar is what you start with: 100%. ${up ? "Add on" : "Take off"} a percentage.`,
      sliders: [{key: "p", label: up ? "Increase" : "Decrease", min: 1, max: up ? 50 : 60, value: up ? 15 : 20, show: v => v + "%"}],
      draw({p}) {
        const now = 100 + sign * p, m = (now / 100).toFixed(2);
        return bar("Start", 100, 150, "", "100%") + bar("After", now, 150, up ? "win" : "less", now + "%") +
          `<p class="sum">100% ${up ? "+" : "−"} ${p}% = ${now}% → multiplier <strong class="big">${m}</strong></p>`;
      }
    });
  }
  SIMS.multiplierUp = multiplier(1);
  SIMS.multiplierDown = multiplier(-1);

  SIMS.priceTag = box => sim(box, {
    title: "🏷️ New price tag", ask: "A £40 ferry ticket changes price. You can do it with one times sum.",
    sliders: [{key: "p", label: "Price change", min: -50, max: 50, value: 12, show: v => (v > 0 ? "+" : "") + v + "%"}],
    draw({p}) {
      const m = (100 + p) / 100, now = penny(40 * m);
      return bar("Old price", 40, 60) + bar("New price", now, 60, p < 0 ? "less" : "win") +
        `<p class="sum">£40 × <strong>${m.toFixed(2)}</strong> = <strong>${gbp(now)}</strong></p>`;
    }
  });

  /* Year by year: each year's percentage is worked on the NEW value. */
  function years({title, ask, start, rate, up, max, show, icon, whole}) {
    return box => sim(box, {
      title, ask,
      sliders: [{key: "n", label: "Years gone", min: 0, max, value: 2}, {key: "r", label: up ? "Rise each year" : "Fall each year", min: 2, max: 25, value: rate, show: v => v + "%"}],
      draw({n, r}) {
        const m = (100 + (up ? r : -r)) / 100, values = [start];
        for (let i = 1; i <= n; i++) values.push(penny(values[i - 1] * m));
        const top = Math.max(...values, start);
        const last = values[n], change = n ? Math.abs(last - values[n - 1]) : 0;
        return `<p class="ratio">${icon}</p>` + values.map((v, i) => bar(i ? "Year " + i : "Now", v, top, i === n ? (up ? "win" : "less") : "", show(v))).join("") +
          `<p class="sum">${show(start)} × ${m.toFixed(2)}${n > 1 ? `<sup>${n}</sup>` : n ? "" : "<sup>0</sup>"} = <strong>${show(last)}</strong>` +
          (whole && !Number.isInteger(last) ? `, so <strong>${Math.round(last)} ${whole}</strong> (to the nearest whole one)` : "") +
          (n > 1 ? `<br>The change in year ${n} was ${show(penny(change))}, not the same as year 1 (${show(penny(Math.abs(values[1] - start)))}).` : "") + `</p>`;
      }
    });
  }
  SIMS.house = years({title: "🏡 A house gaining value", ask: "A house worth £120,000 goes up in value every year.", start: 120000, rate: 6, up: true, max: 6, show: gbp, icon: "🏡"});
  SIMS.boat = years({title: "⛵ A boat losing value", ask: "A £45,000 boat depreciates every year.", start: 45000, rate: 8, up: false, max: 6, show: gbp, icon: "⛵"});
  SIMS.flock = years({title: "🐑 A growing flock", ask: "40 sheep, growing by a percentage each year.", start: 40, rate: 10, up: true, max: 6, show: v => num(v) + " sheep", icon: "🐑", whole: "sheep"});

  SIMS.upAndDown = box => sim(box, {
    title: "🚐 Down one year, up the next", ask: "A £20,000 campervan. Choose what happens in each year.",
    sliders: [{key: "a", label: "Year 1", min: -30, max: 30, value: -15, show: v => (v > 0 ? "+" : "") + v + "%"},
      {key: "b", label: "Year 2", min: -30, max: 30, value: 5, show: v => (v > 0 ? "+" : "") + v + "%"}],
    draw({a, b}) {
      const m1 = (100 + a) / 100, m2 = (100 + b) / 100, one = penny(20000 * m1), two = penny(one * m2);
      return bar("Start", 20000, 34000) + bar("Year 1", one, 34000, a < 0 ? "less" : "win") + bar("Year 2", two, 34000, b < 0 ? "less" : "win") +
        `<p class="sum">£20,000 × ${m1.toFixed(2)} × ${m2.toFixed(2)} = <strong>${gbp(two)}</strong><br>
        Adding the percentages (${a + b}%) would give ${gbp(20000 * (100 + a + b) / 100)}${Math.abs(two - 20000 * (100 + a + b) / 100) > 0.005 ? ", which is wrong" : ""}.</p>`;
    }
  });

  /* ---------- saving, borrowing and earning ---------- */
  SIMS.interest = box => sim(box, {
    title: "🏦 Simple interest jar", ask: "£500 is in the bank. Every month the bank adds the same extra money.",
    sliders: [{key: "r", label: "Rate per year", min: 1, max: 8, value: 3, show: v => v + "%"}, {key: "m", label: "Months saved", min: 1, max: 48, value: 12}],
    draw({r, m}) {
      const year = 5 * r, got = year * m / 12;
      return `<div class="recipe"><div><strong>Your money</strong>🏦 ${gbp(500)}</div>
        <div><strong>Full years</strong>${m >= 12 ? icons(Math.floor(m / 12), "💰") : "<em class='soft'>none yet</em>"}<span>${gbp(year)} each</span></div>
        <div><strong>Extra months</strong>${icons(m % 12, "🪙")}<span>${gbp(penny(year / 12))} each</span></div></div>
        <p class="sum">One year: ${r}% of £500 = <strong>${gbp(year)}</strong><br>
        ${plural(m, "month")}: ${gbp(year)} ÷ 12 × ${m} = <strong>${gbp(penny(got))}</strong> interest → balance ${gbp(penny(500 + got))}</p>`;
    }
  });

  SIMS.instalments = box => sim(box, {
    title: "💻 Pay now or pay monthly?", ask: "A laptop costs £800 cash. On hire purchase you pay a deposit, then every month.",
    sliders: [{key: "d", label: "Deposit", min: 40, max: 240, step: 40, value: 160, show: gbp}, {key: "n", label: "Months", min: 6, max: 24, value: 12},
      {key: "e", label: "Each month", min: 25, max: 100, step: 5, value: 60, show: gbp}],
    draw({d, n, e}) {
      const total = d + n * e, extra = total - 800;
      return `<div class="recipe"><div><strong>Deposit ${gbp(d)}</strong>💷</div><div><strong>${n} × ${gbp(e)}</strong>${icons(n, "📅")}</div></div>` +
        bar("Cash price", 800, 2640) + bar("HP price", total, 2640, extra > 0 ? "less" : "win") +
        `<p class="sum">HP price = ${gbp(d)} + ${n} × ${gbp(e)} = <strong>${gbp(total)}</strong><br>` +
        (extra > 0 ? `That is <strong>${gbp(extra)} more</strong> than paying cash.` : extra < 0 ? `These payments don't yet cover the £800 price.` : `The same as the cash price.`) + `</p>`;
    }
  });

  SIMS.timesheet = box => sim(box, {
    title: "⏰ This week's timesheet", ask: "35 hours are normal, at £12 an hour. Any more are overtime.",
    sliders: [{key: "h", label: "Hours worked", min: 30, max: 48, value: 38}, {key: "o", label: "Overtime rate", min: 1.25, max: 2, step: 0.25, value: 1.5, show: v => "× " + v}],
    draw({h, o}) {
      const normal = Math.min(h, 35), over = Math.max(0, h - 35), rate = 12 * o;
      return `<div class="hours">${"<i></i>".repeat(normal)}${'<i class="over"></i>'.repeat(over)}</div>
        <p class="sum">Normal: ${normal} × £12 = <strong>${gbp(normal * 12)}</strong><br>
        Overtime: ${over} × ${gbp(rate)} = <strong>${gbp(over * rate)}</strong><br>Gross pay = <strong>${gbp(normal * 12 + over * rate)}</strong></p>`;
    }
  });

  SIMS.payslip = box => sim(box, {
    title: "🧾 Where does the pay go?", ask: "The whole bar is your pay. Some is taken off. What is left is yours to keep (net pay).",
    sliders: [{key: "g", label: "Gross pay (month)", min: 1500, max: 4000, step: 100, value: 2400, show: gbp},
      {key: "t", label: "Income tax", min: 0, max: 500, step: 10, value: 260, show: gbp},
      {key: "n", label: "National Insurance", min: 0, max: 300, step: 10, value: 110, show: gbp},
      {key: "p", label: "Pension", min: 0, max: 10, value: 5, show: v => v + "%"}],
    draw({g, t, n, p}) {
      const pension = penny(g * p / 100), net = penny(g - t - n - pension);
      const slice = (v, cls, name) => v > 0 ? `<i class="${cls}" style="flex:${v}" title="${name}"></i>` : "";
      return `<div class="slices">${slice(net, "net", "Net pay")}${slice(t, "tax", "Tax")}${slice(n, "ni", "National Insurance")}${slice(pension, "pen", "Pension")}</div>
        <p class="key"><span class="net">Net pay</span> <span class="tax">Tax</span> <span class="ni">National Insurance</span> <span class="pen">Pension</span></p>
        <p class="sum">Pension: ${p}% of ${gbp(g)} = ${gbp(pension)}<br>Total deductions = <strong>${gbp(penny(t + n + pension))}</strong><br>
        Net pay = ${gbp(g)} − ${gbp(penny(t + n + pension))} = <strong>${gbp(net)}</strong></p>`;
    }
  });

  SIMS.commission = box => sim(box, {
    title: "🚗 Commission on sales", ask: "£1,500 basic pay, plus 5% of any sales <strong>over £10,000</strong>.",
    sliders: [{key: "s", label: "Sales this month", min: 4000, max: 30000, step: 1000, value: 14000, show: gbp}],
    draw({s}) {
      const over = Math.max(0, s - 10000), c = over * 0.05;
      return `<div class="slices tall"><i class="pen" style="flex:${Math.min(s, 10000)}"></i><i class="net" style="flex:${over}"></i><i class="empty" style="flex:${30000 - Math.max(s, 0)}"></i></div>
        <p class="key"><span class="pen">First £10,000: no commission</span> <span class="net">Earns 5%</span></p>
        <p class="sum">Sales over £10,000: <strong>${gbp(over)}</strong><br>Commission = 5% of ${gbp(over)} = <strong>${gbp(c)}</strong><br>
        Total pay = £1,500 + ${gbp(c)} = <strong>${gbp(1500 + c)}</strong></p>`;
    }
  });

  /* lesson id -> [skill, picture, section number when two sections share a skill] */
  const C = "numeracy-currency-exchange", A = "numeracy-appreciation-and-depreciation";
  window.FINANCE_SIMS = [
    [C, "Currency exchange", [["Basic Exchange", "exchange"], ["Changing, Spending, and Changing Back", "changeBack"], ["Exchange with Restrictions", "notesOnly"],
      ["Converting Between Two Currencies", "twoCurrencies"], ["Calculating the Exchange Rate", "findRate"]]],
    [A, "Appreciation and depreciation", [["Calculating the Multiplier", "multiplierUp", 1], ["Calculating the Multiplier", "multiplierDown", 2],
      ["Calculating Single Changes", "priceTag"], ["Appreciation", "house"], ["Depreciation", "boat"], ["Appreciation and Depreciation", "flock"], ["Mixed Changes", "upAndDown"]]],
    ["finance-and-statistics-simple-interest", "Simple interest", [["Simple Interest", "interest"]]],
    ["finance-and-statistics-hire-purchase", "Hire purchase", [["Standard Instalments", "instalments"]]],
    ["finance-and-statistics-wages", "Wages", [["Gross Pay with Overtime", "timesheet"], ["Net Pay after Deductions", "payslip"]]],
    ["finance-and-statistics-commission", "Commission", [["Commission", "commission"]]],
    ["finance-and-statistics-income-tax-and-national-insurance", "", [["Net Pay", "payslip"]]]
  ];
  for (const [id, , list] of window.FINANCE_SIMS) {
    const parts = [];
    for (const [skill, name, section] of list) {
      // a one-section lesson (Wages) shows both of its pictures together
      const same = id === "finance-and-statistics-wages" && parts[0];
      if (same) same.sim.push(name);
      else parts.push({skill, section, sim: [name]});
    }
    window.EXTRAS[id] = {parts};
  }
})();
