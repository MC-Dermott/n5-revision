/* Tracking page: combines downloaded results files (and an optional PIN list) on this computer. Nothing is uploaded. */
(function () {
  "use strict";
  const {esc, csvObjects, validPin, normalisePin} = window.PL;
  const A = window.ANALYSE;
  const $ = id => document.getElementById(id);
  let rows = [], names = {}, files = [], showNames = false, openTopics = new Set(), chosenPupil = null;
  const seen = new Set();

  // ---------------------------------------------------------------- loading files
  async function addFiles(list) {
    for (const f of list) {
      const objs = csvObjects(await f.text());
      if (!objs.length) { files.push(`${f.name}: empty`); continue; }
      if ("correct" in objs[0] && "pin" in objs[0]) {
        let added = 0;
        for (const r of objs) {
          const key = [r.date, r.class, r.session, r.round, r.question, r.part, r.pin].join("|");
          if (seen.has(key)) continue;
          seen.add(key); added++;
          rows.push({date: r.date, cls: r.class, topicId: r.topic_id, topic: r.topic, skill: r.skill, q: r.question, part: r.part, pin: r.pin,
            name: r.name, ok: r.correct === "1", mistake: r.mistake, secs: +r.seconds || 0});
        }
        files.push(`${f.name}: ${added} answers` + (added < objs.length ? ` (${objs.length - added} already loaded)` : ""));
      } else if ("name" in objs[0] && "pin" in objs[0]) {
        let n = 0;
        for (const r of objs) if (r.name && validPin(r.pin)) { names[normalisePin(r.pin)] = r.name; n++; }
        files.push(`${f.name}: PIN list of ${n} pupils`);
      } else files.push(`${f.name}: not a results file or PIN list`);
    }
    $("loaded").innerHTML = files.map(esc).join("<br>");
    setup();
  }
  $("files").addEventListener("change", e => addFiles([...e.target.files]));
  const drop = $("drop");
  ["dragenter", "dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", e => addFiles([...e.dataTransfer.files]));

  // ---------------------------------------------------------------- small helpers
  const who = p => showNames ? (p.name || names[p.pin] || p.pin) : p.pin;
  const colour = p => p === null || p === undefined ? "transparent" : `hsl(${Math.round(p * 1.2)} 55% 70%)`;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function heading(key, mode) {
    if (mode === "month") return MONTHS[+key.slice(5, 7) - 1] + " " + key.slice(0, 4);
    const d = key.slice(8).replace(/^0/, "") + " " + MONTHS[+key.slice(5, 7) - 1];
    return mode === "week" ? "w/c " + d : d;
  }
  const arrow = t => t === "up" ? `<span class="ok" title="Better than before">▲</span>` : t === "down" ? `<span class="no" title="Worse than before">▼</span>` : t === "flat" ? `<span class="soft" title="About the same">▬</span>` : "";
  const cell = c => c && c.n ? `<td class="cell" style="background:${colour(A.pct(c.ok, c.n))}" title="${c.ok} of ${c.n}">${A.pct(c.ok, c.n)}</td>` : `<td class="cell"></td>`;

  function setup() {
    $("out").hidden = !rows.length;
    if (!rows.length) return;
    const keep = [$("fcls").value, $("fsince").value];
    const classes = [...new Set(rows.map(r => r.cls))].sort();
    $("fcls").innerHTML = (classes.length > 1 ? `<option value="">All classes</option>` : "") + classes.map(c => `<option>${esc(c)}</option>`).join("");
    const dates = [...new Set(rows.map(r => r.date))].sort();
    $("fsince").innerHTML = `<option value="">The beginning</option>` + dates.map(d => `<option value="${d}">${esc(heading(d, "lesson"))} ${d.slice(0, 4)}</option>`).join("");
    const choices = [...$("fcls").options].map(o => o.value);
    $("fcls").value = choices.includes(keep[0]) ? keep[0] : choices[0];
    if (dates.includes(keep[1])) $("fsince").value = keep[1];
    show();
  }

  // ---------------------------------------------------------------- the page
  function show() {
    const cls = $("fcls").value, since = $("fsince").value, mode = $("fmode").value;
    const use = rows.filter(r => (!cls || r.cls === cls) && (!since || r.date >= since));
    $("names").textContent = showNames ? "Hide names" : "Show names";
    const pupilsN = new Set(use.map(r => r.pin)).size, lessons = new Set(use.map(r => r.date)).size;
    $("totals").textContent = `${use.length} answers · ${pupilsN} pupils · ${lessons} lesson${lessons === 1 ? "" : "s"} · ${A.pct(use.filter(r => r.ok).length, use.length) ?? "–"}% right overall`;
    if (!use.length) { for (const id of ["suggest", "suggestfive", "classtable", "pupils", "heat"]) $(id).innerHTML = `<p class="soft">Nothing for that class and date.</p>`; $("detail").hidden = true; return; }

    suggestion(use.filter(r => !GYM.has(r.topicId)), cls);
    suggestFive(use, cls);
    classTable(use, mode);
    pupilTable(use);
    heat(use);
  }

  // the Skill Gym question types, offered in turn across topics (the first type of every topic, then the second ...)
  const GYM = new Set(window.BANK.topics.filter(t => t.gym).map(t => t.id));
  const GYM_POOL = (() => {
    const ts = window.BANK.topics.filter(t => t.gym), out = [], most = Math.max(...ts.map(t => t.levels.length));
    for (let i = 0; i < most; i++) for (const t of ts) if (t.levels[i]) out.push({topicId: t.id, topic: t.name, skill: t.levels[i].name});
    return out;
  })();

  function suggestFive(use, cls) {
    const items = A.suggestFive(use, GYM_POOL);
    $("suggestfive").innerHTML = `<h2 style="margin-top:0">Suggested 5-a-day${cls ? " for " + esc(cls) : ""}</h2>
      <p class="small soft">Skill Gym question types only. The ones this class gets wrong most come first, then types not tried yet, then ones practised longest ago, so there are always five.</p>
      <ol>${items.map(x => `<li><b>${esc(x.topic)}</b> · ${esc(x.skill)} <span class="small soft">(${esc(x.why)})</span></li>`).join("")}</ol>
      <div class="row"><button class="btn primary" id="sendfive" type="button">Send to the question page</button><span class="small soft" id="sentfive"></span></div>`;
    $("sendfive").addEventListener("click", () => {
      try {
        localStorage.setItem("n5live-suggest5", JSON.stringify({cls, at: Date.now(), items: items.map(x => ({topicId: x.topicId, topic: x.topic, skill: x.skill}))}));
        $("sentfive").innerHTML = `Saved on this computer. <a href="teach.html">Open the question page</a> and start a session.`;
      } catch (e) { $("sentfive").textContent = "Couldn't save it here."; }
    });
  }

  function suggestion(use, cls) {
    const items = A.suggestQuiz(use);
    $("suggest").innerHTML = `<h2 style="margin-top:0">Suggested quiz${cls ? " for " + esc(cls) : ""}</h2>` + (items.length ?
      `<p class="small soft">The question types ${cls ? "this class is" : "these classes are"} getting wrong most, with the two latest lessons counting double. At most two from one topic.</p>
       <ol>${items.map(x => `<li><b>${esc(x.topic)}</b> · ${esc(x.skill)} <span class="small soft">(${esc(x.why)})</span></li>`).join("")}</ol>
       <div class="row"><button class="btn primary" id="sendquiz" type="button">Send to the question page</button><span class="small soft" id="sentquiz"></span></div>` :
      `<p class="soft">Nothing to suggest yet: every question type with answers is above 90%.</p>`);
    const b = $("sendquiz");
    if (b) b.addEventListener("click", () => {
      try {
        localStorage.setItem("n5live-suggest", JSON.stringify({cls, at: Date.now(), items: items.map(x => ({topicId: x.topicId, topic: x.topic, skill: x.skill}))}));
        $("sentquiz").innerHTML = `Saved on this computer. <a href="teach.html">Open the question page</a> and start a session.`;
      } catch (e) { $("sentquiz").textContent = "Couldn't save it here."; }
    });
  }

  function classTable(use, mode) {
    const t = A.classTable(use, mode);
    const head = t.periods.map(p => `<th>${esc(heading(p, mode))}</th>`).join("");
    const body = t.topics.map(topic => {
      const open = openTopics.has(topic.id);
      const main = `<tr class="toprow" data-topic="${esc(topic.id)}" style="cursor:pointer"><td><b>${open ? "▾" : "▸"} ${esc(topic.name)}</b><div class="small soft">${topic.n} answers, ${topic.pupils} pupils</div></td>` +
        `<td class="cell" style="background:${colour(topic.pct)};font-weight:700">${topic.pct}</td>${t.periods.map(p => cell(topic.cells[p])).join("")}<td>${arrow(topic.trend)}</td></tr>`;
      if (!open) return main;
      const subs = topic.skills.map(s => {
        const top = [...s.mistakes].sort((a, b) => b[1] - a[1]).slice(0, 3);
        return `<tr class="subrow"><td style="padding-left:26px">${esc(s.name)}<div class="small soft">${s.n} answers` + (top.length ? " · " + top.map(([m, n]) => `${n} × ${esc(m)}`).join(" · ") : "") + `</div></td>` +
          `<td class="cell" style="background:${colour(s.pct)}">${s.pct}</td>${t.periods.map(p => cell(s.cells[p])).join("")}<td>${arrow(s.trend)}</td></tr>`;
      }).join("");
      return main + subs + `<tr class="subrow"><td colspan="${t.periods.length + 3}" style="padding-left:26px"><a class="small" href="../index.html#/topic/${encodeURIComponent(topic.id)}">Practise this topic</a></td></tr>`;
    }).join("");
    $("classtable").innerHTML = `<table class="table heat"><thead><tr><th>Topic</th><th>All</th>${head}<th></th></tr></thead><tbody>${body}</tbody></table>`;
    $("classtable").querySelectorAll(".toprow").forEach(tr => tr.addEventListener("click", () => {
      const id = tr.dataset.topic;
      if (openTopics.has(id)) openTopics.delete(id); else openTopics.add(id);
      classTable(use, mode);
    }));
  }

  function pupilTable(use) {
    const ps = A.pupilTable(use);
    const flagged = (items, label) => {
      const often = items.filter(i => i.frequent), once = items.filter(i => i.once);
      return (often.length ? often.slice(0, 4).map(i => `<div><span class="pill warn">Often</span> ${label(i)} <span class="small soft">${i.badLessons} of ${i.lessons} lessons</span></div>`).join("") : "") +
        (!often.length && once.length ? `<span class="small soft">Once: ${once.slice(0, 3).map(label).join("; ")}</span>` : "") +
        (!often.length && !once.length ? `<span class="small soft">Nothing repeated</span>` : "");
    };
    $("pupils").innerHTML = `<table class="table"><thead><tr><th>Pupil</th><th>Right</th><th>Lessons</th><th>Topics they often struggle with</th><th>Question types they often struggle with</th></tr></thead><tbody>` +
      ps.map(p => `<tr class="pup" data-pin="${esc(p.pin)}" style="cursor:pointer"><td><b>${esc(who(p))}</b></td><td class="cell" style="background:${colour(p.pct)};font-weight:700">${p.pct}%</td><td>${p.lessons}</td>` +
        `<td class="small">${flagged(p.topics, i => esc(i.name))}</td><td class="small">${flagged(p.skills, i => `${esc(i.name)} <span class="soft">(${esc(i.topic)})</span>`)}</td></tr>`).join("") + `</tbody></table>`;
    $("pupils").querySelectorAll(".pup").forEach(tr => tr.addEventListener("click", () => { chosenPupil = tr.dataset.pin; detail(ps); $("detail").scrollIntoView({behavior: "smooth", block: "start"}); }));
    if (chosenPupil) detail(ps);
    else $("detail").hidden = true;
  }

  function detail(ps) {
    const p = ps.find(x => x.pin === chosenPupil);
    if (!p) { $("detail").hidden = true; return; }
    const table = (items, nameOf) => `<table class="table"><thead><tr><th></th><th>Right</th><th>Answers</th><th>Went badly in</th><th></th></tr></thead><tbody>` +
      items.map(i => `<tr><td>${nameOf(i)}</td><td class="cell" style="background:${colour(i.pct)};font-weight:700">${i.pct}%</td><td>${i.n}</td><td>${i.badLessons} of ${i.lessons} lesson${i.lessons === 1 ? "" : "s"}</td>` +
        `<td>${i.frequent ? `<span class="pill warn">Often</span>` : i.once ? `<span class="small soft">once</span>` : ""}</td></tr>`).join("") + `</tbody></table>`;
    $("detail").hidden = false;
    $("detail").innerHTML = `<div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(who(p))}</h2><button class="btn" id="closedetail" type="button">Close</button></div>
      <p class="soft">${p.ok} of ${p.n} right over ${p.lessons} lesson${p.lessons === 1 ? "" : "s"} (${p.pct}%). A lesson "went badly" when under half of their answers on it that day were right.</p>
      <h3>Topics</h3>${table(p.topics, i => esc(i.name))}
      <h3>Question types</h3>${table(p.skills, i => `${esc(i.name)} <span class="small soft">· ${esc(i.topic)}</span>`)}`;
    $("closedetail").addEventListener("click", () => { chosenPupil = null; $("detail").hidden = true; });
  }

  function heat(use) {
    const ps = A.pupilTable(use);
    const topics = [...new Map(use.map(r => [r.topicId, r.topic])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
    $("heat").innerHTML = `<table class="table heat"><thead><tr><th>Pupil</th>${topics.map(([, n]) => `<th style="writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap">${esc(n)}</th>`).join("")}</tr></thead><tbody>` +
      ps.map(p => { const byTopic = Object.fromEntries(p.topics.map(t => [t.id, t])); return `<tr><td>${esc(who(p))}</td>${topics.map(([id]) => { const t = byTopic[id]; return t ? `<td class="cell" style="background:${colour(t.pct)}" title="${t.ok} of ${t.n}">${t.pct}</td>` : `<td class="cell"></td>`; }).join("")}</tr>`; }).join("") + `</tbody></table>`;
  }

  $("names").addEventListener("click", () => { showNames = !showNames; show(); });
  ["fcls", "fsince", "fmode"].forEach(id => $(id).addEventListener("change", () => { chosenPupil = null; show(); }));
})();
