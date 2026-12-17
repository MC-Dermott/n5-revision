/* Very simple picture simulations for ratio and proportion: kitchen ideas, and for inverse
   proportion people doing a job against a clock. One per section of the class worksheets.
   Used inside the lessons (via EXTRAS below) and all together on sims.html. Needs extras.js first. */
(function () {
  const money = n => "£" + n.toFixed(2);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
  const icons = (n, icon) => `<span class="icons">${`<i>${icon}</i>`.repeat(n)}</span>`;

  /* A card with sliders over a picture. `draw(values)` returns the picture. */
  function sim(box, {title, ask, sliders, draw}) {
    box.classList.add("simbox");
    box.innerHTML = `<h3>${title}</h3><p>${ask}</p><div class="controls"></div><div class="stage" aria-live="polite"></div>`;
    const stage = box.querySelector(".stage");
    const inputs = sliders.map(s => {
      const label = document.createElement("label");
      label.className = "slider";
      label.innerHTML = `<span>${s.label}</span><input type="range" min="${s.min}" max="${s.max}" step="${s.step || 1}" value="${s.value}"><b></b>`;
      box.querySelector(".controls").appendChild(label);
      return label.querySelector("input");
    });
    const render = () => {
      const v = {};
      sliders.forEach((s, i) => { v[s.key] = +inputs[i].value; inputs[i].nextElementSibling.textContent = s.show ? s.show(v[s.key]) : v[s.key]; });
      stage.innerHTML = draw(v);
    };
    inputs.forEach(i => i.addEventListener("input", render));
    render();
  }

  const SIMS = window.SIMS;
  window.SIM_KIT = {sim, icons, plural};

  /* ---------- ratio ---------- */
  SIMS.shareTotal = box => sim(box, {
    title: "🍪 Sharing biscuits",
    ask: "Ali and Bo share biscuits. Each turn, they take their numbers.",
    sliders: [{key: "a", label: "Ali takes", min: 1, max: 5, value: 1}, {key: "b", label: "Bo takes", min: 1, max: 5, value: 3},
      {key: "r", label: "Rounds shared out", min: 1, max: 6, value: 1}],
    draw({a, b, r}) {
      const plate = (who, n) => `<div class="plate"><strong>${who}: ${n * r}</strong>${`<div>${icons(n, "🍪")}</div>`.repeat(r)}</div>`;
      return `<p class="ratio">${a} : ${b}</p><div class="plates">${plate("Ali", a)}${plate("Bo", b)}</div>
        <p class="sum">Each round uses ${a} + ${b} = <strong>${a + b}</strong> biscuits.<br>
        ${(a + b) * r} biscuits ÷ ${a + b} = <strong>${plural(r, "round")}</strong>, so Ali gets ${a} × ${r} = <strong>${a * r}</strong> and Bo gets ${b} × ${r} = <strong>${b * r}</strong>.</p>`;
    }
  });

  SIMS.fromOne = box => sim(box, {
    title: "🍊 Mixing orange squash",
    ask: "For every 1 cup of squash, add 4 cups of water. How much drink do you make?",
    sliders: [{key: "s", label: "Cups of squash", min: 1, max: 6, value: 2}],
    draw({s}) {
      return `<p class="ratio">1 : 4</p>
        <div class="recipe"><div><strong>Squash</strong>${icons(s, "🟧")}</div><div><strong>Water</strong>${icons(4 * s, "🟦")}</div></div>
        <p class="sum">${plural(s, "cup")} of squash needs ${s} × 4 = <strong>${4 * s} cups of water</strong>.<br>
        Total drink = ${s} + ${4 * s} = <strong>${5 * s} cups</strong></p>`;
    }
  });

  SIMS.groups = box => sim(box, {
    title: "🍓 Fruit salad bowls",
    ask: "Every bowl uses 5 strawberries and 2 banana pieces. Add more bowls. It is still 5 : 2.",
    sliders: [{key: "n", label: "Bowls", min: 1, max: 6, value: 2}],
    draw({n}) {
      return `<div class="plates">${`<div class="plate">🥣 ${icons(5, "🍓")}${icons(2, "🍌")}</div>`.repeat(n)}</div>
        <p class="sum"><strong>${5 * n}</strong> strawberries : <strong>${2 * n}</strong> banana pieces = 5 : 2<br>
        Pieces of fruit altogether: ${n} × 7 = <strong>${7 * n}</strong></p>`;
    }
  });

  /* ---------- direct proportion ---------- */
  SIMS.pancakes = box => sim(box, {
    title: "🥞 Pancake recipe",
    ask: "The recipe for <strong>2 people</strong> uses 1 egg, 50 g of flour and 150 ml of milk. Change how many people are eating.",
    sliders: [{key: "p", label: "People", min: 2, max: 12, step: 2, value: 4}],
    draw({p}) {
      const k = p / 2;
      return `<div>${icons(p, "🧑")}</div>
        <div class="recipe">
          <div><strong>${plural(k, "egg")}</strong>${icons(k, "🥚")}</div>
          <div><strong>${50 * k} g flour</strong>${icons(k, "🌾")}</div>
          <div><strong>${150 * k} ml milk</strong>${icons(k, "🥛")}</div>
        </div>
        <p class="sum">${p} people is <strong>${k} × the recipe</strong>, so times every amount by ${k}.<br>
        More people → more of everything.</p>`;
    }
  });

  SIMS.rate = box => sim(box, {
    title: "🍳 Making pancakes",
    ask: "You make 6 pancakes every 2 minutes. How many after longer?",
    sliders: [{key: "m", label: "Minutes", min: 1, max: 10, value: 4}],
    draw({m}) {
      return `<div class="withclock">${clock(m, 60)}<div class="grow">${icons(3 * m, "🥞")}</div></div>
        <p class="sum">1 minute: 6 ÷ 2 = <strong>3 pancakes</strong><br>${plural(m, "minute")}: 3 × ${m} = <strong>${plural(3 * m, "pancake")}</strong></p>`;
    }
  });

  SIMS.bestValue = box => {
    box.classList.add("simbox");
    const deals = [[6, 1.5, 10, 2.3], [4, 1.2, 12, 3], [6, 1.8, 15, 4.8], [10, 2, 6, 1.32]];
    let i = 0;
    const draw = guess => {
      const [an, ap, bn, bp] = deals[i], a = ap / an, b = bp / bn, best = a < b ? "A" : "B";
      const carton = (name, n, p, each) => `<div class="plate${guess && best === name ? " winner" : ""}"><strong>Box ${name}: ${n} eggs, ${money(p)}</strong>
        ${icons(n, "🥚")}${guess ? `<div>${money(p)} ÷ ${n} = <strong>${Math.round(each * 100)}p an egg</strong></div>` : ""}</div>`;
      box.innerHTML = `<h3>🛒 Buying eggs</h3><p>Which box is better value?</p>
        <div class="plates">${carton("A", an, ap, a)}${carton("B", bn, bp, b)}</div>
        <p class="row"><button type="button" class="btn" data-g="A">Box A</button><button type="button" class="btn" data-g="B">Box B</button>
        <button type="button" class="btn" data-next>New boxes ↻</button></p>
        <div aria-live="polite">${guess ? `<div class="fb ${guess === best ? "good" : "bad"}">${guess === best ? "✓ Yes." : "✗ Not quite."} Box ${best} costs less for each egg.</div>` : ""}</div>`;
      box.querySelectorAll("[data-g]").forEach(x => x.addEventListener("click", () => draw(x.dataset.g)));
      box.querySelector("[data-next]").addEventListener("click", () => { i = (i + 1) % deals.length; draw(); });
    };
    draw();
  };

  /* ---------- inverse (indirect) proportion ---------- */
  /* A clock face. `t` is the time gone; `turn` is how much time one full turn of the hand is. */
  function clock(t, turn) {
    const a = 2 * Math.PI * t / turn, x = 60 + 38 * Math.sin(a), y = 60 - 38 * Math.cos(a);
    const share = Math.min(t / turn, 0.9999), end = 2 * Math.PI * share;
    const wedge = share > 0 ? `<path class="gone" d="M60 60 L60 12 A48 48 0 ${share > 0.5 ? 1 : 0} 1 ${60 + 48 * Math.sin(end)} ${60 - 48 * Math.cos(end)} Z"/>` : "";
    let marks = "";
    for (let k = 1; k <= 12; k++) {
      const m = Math.PI * k / 6;
      marks += `<text x="${60 + 44 * Math.sin(m)}" y="${63.5 - 44 * Math.cos(m)}" text-anchor="middle">${turn === 60 ? (k * 5) % 60 : k}</text>`;
    }
    return `<svg class="clock" viewBox="0 0 120 120" role="img" aria-label="Clock showing ${Math.round(t * 10) / 10} of ${turn}">
      <circle class="face" cx="60" cy="60" r="55"/>${wedge}${marks}<path class="hand" d="M60 60 L${x} ${y}"/><circle class="pin" cx="60" cy="60" r="3.5"/></svg>`;
  }

  /* People do one fixed job. Press Start: the clock runs and the job fills until it is done. */
  function job({title, ask, work, turn, unit, items, icon, done, tool, max, first, say}) {
    return box => {
      box.classList.add("simbox");
      box.innerHTML = `<h3>${title}</h3><p>${ask}</p>
        <label class="slider"><span>People</span><input type="range" min="1" max="${max}" value="${first}"><b></b></label>
        <div class="workers"></div>
        <div class="withclock"><div class="clockbox"></div><div class="grow"><div class="jobitems"></div><div class="elapsed" aria-live="polite"></div></div></div>
        <p class="row"><button type="button" class="btn primary">Start ▶</button></p>
        <table class="prop" hidden><thead><tr><th>People</th><th>Time (${unit})</th><th>People × time</th></tr></thead><tbody></tbody></table>
        <p class="sum"></p>`;
      const q = s => box.querySelector(s), slider = q("input"), start = q(".btn"), table = q("table"), seen = new Map();
      let timer = null;
      const people = () => +slider.value;
      const draw = t => {
        const p = people(), need = work / p, share = Math.min(1, t / need);
        q(".clockbox").innerHTML = clock(t, turn);
        q(".workers").innerHTML = `<span class="icons big${timer ? " busy" : ""}">${`<i>🧑${tool}</i>`.repeat(p)}</span>`;
        const finished = Math.floor(share * items + 1e-9);
        q(".jobitems").innerHTML = `<span class="icons">${Array.from({length: items}, (_, k) => `<i class="${k < finished ? "done" : "todo"}">${k < finished ? done : icon}</i>`).join("")}</span>`;
        q(".elapsed").textContent = `Time gone: ${say(t)}` + (share === 1 ? " — finished! ✓" : "");
      };
      const reset = () => {
        clearInterval(timer); timer = null;
        slider.nextElementSibling.textContent = people();
        start.disabled = false; q(".sum").innerHTML = "";
        draw(0);
      };
      const finish = () => {
        const p = people(), need = work / p;
        clearInterval(timer); timer = null;
        draw(need);
        start.disabled = false; start.textContent = "Run it again ▶";
        seen.set(p, need);
        table.hidden = false;
        table.querySelector("tbody").innerHTML = [...seen].sort((a, b) => a[0] - b[0])
          .map(([n, t]) => `<tr><td>${n}</td><td>${+t.toFixed(1)}</td><td>${work}</td></tr>`).join("");
        q(".sum").innerHTML = `${plural(p, "person", "people")}: ${work} ÷ ${p} = <strong>${say(need)}</strong>. More people → less time.` +
          (seen.size < 2 ? "<br>Change the number of people. Try again." : "");
      };
      start.addEventListener("click", () => {
        const need = work / people(), began = Date.now();
        start.disabled = true; q(".sum").innerHTML = "";
        // one turn of the clock takes 6 seconds, so more people visibly finish sooner
        timer = setInterval(() => {
          if (!box.isConnected) return clearInterval(timer);
          const t = (Date.now() - began) / 6000 * turn;
          if (t >= need) finish(); else draw(t);
        }, 50);
      });
      slider.addEventListener("input", () => { start.textContent = "Start ▶"; reset(); });
      reset();
    };
  }

  const hoursAndMinutes = t => {
    const m = Math.round(t * 60), h = Math.floor(m / 60);
    return `${plural(h, "hour")}${m % 60 ? " " + (m % 60) + " minutes" : ""}`;
  };
  SIMS.painters = job({title: "🖌️ Painting a fence", ask: "One person would take <strong>12 hours</strong> to paint this fence. How long with more painters?",
    work: 12, turn: 12, unit: "hours", items: 12, icon: "⬜", done: "🟩", tool: "🖌️", max: 6, first: 2, say: hoursAndMinutes});
  SIMS.potatoes = job({title: "🥔 Peeling potatoes", ask: "One person would take <strong>60 minutes</strong> to peel these potatoes. How long with more helpers?",
    work: 60, turn: 60, unit: "minutes", items: 24, icon: "🥔", done: "✅", tool: "🔪", max: 6, first: 1, say: t => plural(Math.round(t), "minute")});

  /* Where each picture sits: lesson id -> [worksheet skill, picture]. Also drives sims.html. */
  window.RATIO_SIMS = [
    ["numeracy-ratio", "Ratio", [["Ratio: Find a Share", "shareTotal"], ["Ratio: Find the Total", "fromOne"], ["Ratio: Using the Difference", "groups"]]],
    ["numeracy-direct-proportion", "Direct proportion", [["Direct Proportion: Table", "pancakes"], ["Direct Proportion: Unit Conversion", "rate"], ["Direct Proportion: Best Value", "bestValue"]]],
    ["numeracy-indirect-proportion", "Inverse (indirect) proportion", [["Indirect Proportion: People and Time", "painters"], ["Indirect Proportion: Other Contexts", "potatoes"]]]
  ];
  for (const [id, , list] of window.RATIO_SIMS) {
    window.EXTRAS[id] = {parts: list.map(([skill, name]) => ({skill, sim: name}))};
  }
})();
