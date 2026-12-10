/* Teacher page: set a question, watch answers arrive, download them.
   Answers pass through the relay and are held only in this page (and this tab's session memory, so a refresh does not lose them). */
(function () {
  "use strict";
  const B = window.BANK, {mark} = window.CHECK;
  const {esc, buildCsv, csvObjects, validPin, normalisePin, safeImage, api, toVariant, partsOf, RESULT_COLUMNS} = window.PL;
  const $ = id => document.getElementById(id);
  const SKEY = "n5live-teacher", NKEY = "n5live-names";

  // ---------------------------------------------------------------- the question bank
  const COURSE = B.topics.filter(t => !t.gym);
  const BYID = {};
  for (const t of B.topics) for (const l of t.levels) for (const q of l.questions) BYID[q.id] = {q, t, l};
  const optsFor = (q, part) => ({exact: BYID[q.id].t.exact, simplest: /simplest|simplify/i.test(q.text + (part.text || ""))});
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------------------------------------------------------------- state
  let S = null;            // the live session: {code, key, cls, sid, rounds, joined, used, showNames, downloaded}
  let NAMES = {};          // pin -> {name, class}  (only ever on this computer)
  let candidate = null;    // the question(s) shown in the preview
  let timer = null, lastChange = 0;

  const save = () => { try { sessionStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) { /* storage full */ } };
  const load = () => { try { return JSON.parse(sessionStorage.getItem(SKEY)); } catch (e) { return null; } };

  function setNames(rows, remember) {
    NAMES = {};
    for (const r of rows) if (r.name && validPin(r.pin)) NAMES[normalisePin(r.pin)] = {name: r.name, class: r.class || ""};
    const n = Object.keys(NAMES).length;
    $("listmsg").innerHTML = n ? `Using a list of ${n} pupils. <a href="#" id="forget">Forget it</a>` : "";
    if (remember !== undefined) {
      try { if (remember && n) localStorage.setItem(NKEY, JSON.stringify(rows)); else localStorage.removeItem(NKEY); } catch (e) { /* ignore */ }
    }
    const f = $("forget");
    if (f) f.addEventListener("click", e => { e.preventDefault(); setNames([], false); $("remember").checked = false; $("list").value = ""; render(); });
  }
  try { const saved = JSON.parse(localStorage.getItem(NKEY) || "null"); if (saved && saved.length) { setNames(saved); $("remember").checked = true; } } catch (e) { /* ignore */ }

  $("list").addEventListener("change", async e => {
    const f = e.target.files[0];
    if (!f) return;
    const rows = csvObjects(await f.text());
    setNames(rows, $("remember").checked);
    if (!Object.keys(NAMES).length) $("listmsg").textContent = "That file has no valid pupils. It needs the columns class, name, pin (make one on the PIN lists page).";
    if (!$("cls").value && rows[0] && rows[0].class) $("cls").value = rows[0].class;
  });
  $("remember").addEventListener("change", () => {
    const rows = Object.entries(NAMES).map(([pin, v]) => ({class: v.class, name: v.name, pin}));
    try { if ($("remember").checked && rows.length) localStorage.setItem(NKEY, JSON.stringify(rows)); else localStorage.removeItem(NKEY); } catch (e) { /* ignore */ }
  });

  const who = pin => {
    const n = NAMES[pin];
    if (!S.showNames) return `<b style="letter-spacing:.1em">${pin}</b>`;
    return n ? esc(n.name) : `<b style="letter-spacing:.1em">${pin}</b> <span class="soft small">(not on list)</span>`;
  };
  const whoText = pin => (NAMES[pin] ? NAMES[pin].name : "");

  // ---------------------------------------------------------------- starting and ending
  const joinUrl = () => location.origin + location.pathname.replace(/[^/]*$/, "") + "join.html";
  $("start").addEventListener("click", async () => {
    $("startmsg").textContent = "Starting…";
    const j = await api("POST", null, {op: "new", title: $("cls").value.trim(), pass: $("pass").value});
    if (j.error === "passcode") {
      $("passrow").hidden = false; $("pass").focus();
      $("startmsg").textContent = $("pass").value ? "That passcode isn't right." : "Enter the passcode.";
      return;
    }
    if (!j.ok) { $("startmsg").textContent = j.error === "net" ? "Can't reach the relay. Is it running?" : j.error === "slow" ? "Too many tries. Wait a few minutes." : "Couldn't start (" + j.error + ")."; return; }
    S = {code: j.code, key: j.key, cls: $("cls").value.trim(), sid: Math.random().toString(36).slice(2, 8), rounds: [], joined: {}, used: [],
      showNames: false, downloaded: true, started: Date.now()};
    save(); render(); renderSuggest(); renderFive(); renderQuiz(); poll();
  });

  $("end").addEventListener("click", async () => {
    const answers = S.rounds.reduce((n, r) => n + Object.keys(r.answers).length, 0);
    if (answers && !S.downloaded && !confirm("You haven't downloaded the latest answers. They will be gone for good. End anyway?")) return;
    clearTimeout(timer);
    await api("POST", null, {op: "end", c: S.code, k: S.key});
    S = null; try { sessionStorage.removeItem(SKEY); } catch (e) { /* ignore */ }
    render();
  });
  window.addEventListener("beforeunload", e => {
    if (S && !S.downloaded) { e.preventDefault(); e.returnValue = ""; }
  });

  // ---------------------------------------------------------------- picking a question
  const unitNames = [...new Set(COURSE.map(t => t.unit))];
  function fillUnits() {
    $("unit").innerHTML = unitNames.map(u => `<option>${esc(u)}</option>`).join("");
    fillTopics();
  }
  function fillTopics() {
    const ts = COURSE.filter(t => t.unit === $("unit").value);
    $("topic").innerHTML = ts.map(t => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join("");
    fillSkills();
  }
  function fillSkills() {
    const t = COURSE.find(x => x.id === $("topic").value);
    $("skill").innerHTML = `<option value="*">Any type in this topic</option>` + t.levels.map((l, i) => `<option value="${i}">${esc(l.name)}</option>`).join("");
    choose();
  }
  const mode = () => document.querySelector('input[name=mode]:checked').value;

  /* A question (or, for "different numbers", up to 8 of one type) from these levels of a topic, not used yet if possible. */
  function draw(t, levels, avoid = [], each = mode() === "each") {
    let pool = levels.flatMap(l => l.questions.map(q => ({q, l})));
    const fresh = pool.filter(x => !(S && S.used.includes(x.q.id)) && !avoid.includes(x.q.id));
    if (fresh.length) pool = fresh;
    if (!pool.length) return null;
    const first = shuffle(pool)[0];
    let qs = [first.q];
    if (each) qs = [first.q, ...shuffle(first.l.questions.filter(q => q.id !== first.q.id))].slice(0, 8);
    return {t, l: first.l, qs, anyType: levels.length > 1};
  }
  const draftIds = () => ((S && S.draft) || []).flatMap(d => d.qids);

  function choose() {
    const t = COURSE.find(x => x.id === $("topic").value);
    const levels = $("skill").value === "*" ? t.levels : [t.levels[+$("skill").value]];
    candidate = draw(t, levels, draftIds());
    showPreview();
  }

  function showPreview() {
    if (!candidate) { $("preview").innerHTML = `<span class="soft">No questions here.</span>`; $("set").disabled = true; return; }
    const q = candidate.qs[0];
    $("set").disabled = false;
    $("preview").innerHTML =
      `<div class="small soft"><b>${esc(candidate.t.name)}</b> · ${esc(candidate.l.name)}` +
      (candidate.qs.length > 1 ? ` · pupils each get one of ${candidate.qs.length} versions (this is one of them)` : "") + `</div>` +
      q.text + (q.img && safeImage(q.img.src) ? `<img src="../${esc(q.img.src)}" alt="" style="max-width:100%;height:auto;max-height:220px">` : "") +
      partsOf(q).filter(() => q.parts).map(p => `<div><b>${esc(p.label)}</b> ${p.text}</div>`).join("") +
      `<details style="margin-top:8px"><summary class="small">Show the answer</summary>${answerHtml(q)}</details>`;
  }

  function answerHtml(q) {
    return partsOf(q).map(p => `<div class="small"><b>${esc(q.parts ? p.label : "Answer")}</b> ${esc(String(p.a))}</div>` +
      (p.sol ? `<div class="small soft">${p.sol.join("")}</div>` : "")).join("");
  }

  $("set").addEventListener("click", async () => {
    if (!candidate) return;
    const round = {mode: candidate.qs.length > 1 ? "each" : "same", variants: candidate.qs.map(toVariant)};
    $("set").disabled = true;
    const j = await api("POST", null, {op: "round", c: S.code, k: S.key, round});
    $("set").disabled = false;
    if (!j.ok) { banner(j.error === "net" ? "Can't reach the relay." : "Couldn't set the question (" + j.error + ").", "bad"); return; }
    S.rounds.push({r: j.r, n: nextNumber(), at: Date.now(), topicId: candidate.t.id, topic: candidate.t.name, skill: candidate.l.name, mode: round.mode,
      ids: candidate.qs.map(q => q.id), answers: {}});
    candidate.qs.forEach(q => S.used.push(q.id));
    save(); lastChange = Date.now(); render(); choose();
    renderSuggest();
    window.scrollTo({top: $("resp").offsetTop - 12, behavior: "smooth"});
  });
  $("another").addEventListener("click", choose);
  const nextNumber = () => (S.seq = (S.seq || S.rounds.length) + 1);

  // ---------------------------------------------------------------- building and setting a quiz
  $("addquiz").addEventListener("click", () => {
    if (!candidate) return;
    S.draft = S.draft || [];
    if (S.draft.length >= 10) { banner("A quiz can have up to 10 questions.", "warn"); return; }
    S.draft.push({topicId: candidate.t.id, topic: candidate.t.name, skill: candidate.l.name, qids: candidate.qs.map(q => q.id)});
    save(); renderQuiz(); choose();
  });

  function renderQuiz() {
    const box = $("quizcard"), d = (S && S.draft) || [];
    box.hidden = !d.length;
    if (!d.length) return;
    box.innerHTML = `<div class="row" style="justify-content:space-between"><h2 style="margin:0">Quiz: ${d.length} question${d.length === 1 ? "" : "s"}</h2><button class="btn" id="qclear" type="button">Clear</button></div>
      <p class="small soft">Pupils work through these in order and send once at the end. Keep adding question types above, or set it now.</p>
      <ol>${d.map((x, i) => `<li><b>${esc(x.topic)}</b> · ${esc(x.skill)}${x.qids.length > 1 ? ` <span class="small soft">(different numbers: ${x.qids.length} versions)</span>` : ""}
        <button class="btn" data-del="${i}" type="button" style="padding:0 10px" aria-label="Remove">×</button></li>`).join("")}</ol>
      <button class="btn primary" id="qset" type="button">Set the quiz</button>`;
    box.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => { S.draft.splice(+b.dataset.del, 1); save(); renderQuiz(); choose(); }));
    $("qclear").addEventListener("click", () => { S.draft = []; save(); renderQuiz(); choose(); });
    $("qset").addEventListener("click", async () => { if (await setQuiz()) { S.draft = []; save(); renderQuiz(); } });
  }

  async function setQuiz(d = (S.draft || []), label = "", btn = $("qset")) {
    if (!d.length) return;
    if (btn) btn.disabled = true;
    const round = {mode: "quiz", items: d.map(x => ({variants: x.qids.map(id => toVariant(BYID[id].q))}))};
    if (label) round.label = label;
    const j = await api("POST", null, {op: "round", c: S.code, k: S.key, round});
    if (!j.ok) { if (btn) btn.disabled = false; banner(j.error === "net" ? "Can't reach the relay." : "Couldn't set the quiz (" + j.error + ").", "bad"); return false; }
    d.forEach((x, i) => {
      S.rounds.push({r: j.r, n: nextNumber(), size: d.length, qi: i + 1, label, at: Date.now(), topicId: x.topicId, topic: x.topic, skill: x.skill,
        mode: x.qids.length > 1 ? "each" : "same", ids: x.qids.slice(), answers: {}});
      x.qids.forEach(id => S.used.push(id));
    });
    save(); lastChange = Date.now(); render(); renderQuiz(); choose(); renderSuggest();
    window.scrollTo({top: $("resp").offsetTop - 12, behavior: "smooth"});
    return true;
  }

  $("unit").addEventListener("change", fillTopics);
  $("topic").addEventListener("change", fillSkills);
  $("skill").addEventListener("change", choose);
  document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener("change", choose));

  // ---------------------------------------------------------------- a quiz suggested by the tracking page
  const SUG = "n5live-suggest";
  function suggested() { try { return JSON.parse(localStorage.getItem(SUG)); } catch (e) { return null; } }
  /* choose a question of this topic and type, then set it */
  function setSkill(item) {
    const t = COURSE.find(x => x.id === item.topicId);
    if ($("set").disabled) return null;            // the last question is still being sent
    const li = t ? t.levels.findIndex(l => l.name === item.skill) : -1;
    if (li < 0) return false;
    $("unit").value = t.unit; fillTopics();
    $("topic").value = t.id; fillSkills();
    $("skill").value = String(li); choose();
    $("set").click();
    return true;
  }
  function renderSuggest() {
    const sg = suggested(), box = $("suggestcard");
    if (!sg || !sg.items || !sg.items.length) { box.hidden = true; return; }
    box.hidden = false;
    S.sdone = S.sdone || {};
    const next = sg.items.findIndex((x, i) => !S.sdone[i]);
    box.innerHTML = `<div class="row" style="justify-content:space-between"><h2 style="margin:0">Suggested quiz${sg.cls ? " for " + esc(sg.cls) : ""}</h2><button class="btn" id="sgclear" type="button">Clear</button></div>
      <p class="small soft">From the tracking page: the question types this class is finding hardest. A new question of each type is picked.</p>
      <ol>${sg.items.map((x, i) => `<li>${S.sdone[i] ? "✓ " : ""}<b>${esc(x.topic)}</b> · ${esc(x.skill)} <button class="btn" data-i="${i}" type="button" style="padding:2px 12px">${S.sdone[i] ? "Set again" : "Set"}</button></li>`).join("")}</ol>
      <div class="row"><button class="btn primary" id="sgquiz" type="button">Put all of these in a quiz</button>
        <button class="btn" id="sgnext" type="button" ${next < 0 ? "disabled" : ""}>${next < 0 ? "All set" : "Set one at a time instead"}</button></div>`;
    const go = i => { const ok = setSkill(sg.items[i]); if (ok === null) return; if (ok) { S.sdone[i] = true; save(); } else banner("That question type isn't in the bank any more.", "bad"); };
    box.querySelectorAll("button[data-i]").forEach(b => b.addEventListener("click", () => go(+b.dataset.i)));
    $("sgnext").addEventListener("click", () => { if (next >= 0) go(next); });
    $("sgquiz").addEventListener("click", () => {
      const d = [];
      for (const x of sg.items) {
        const t = COURSE.find(c => c.id === x.topicId), l = t && t.levels.find(v => v.name === x.skill);
        const got = l && draw(t, [l], d.flatMap(y => y.qids));
        if (got) d.push({topicId: t.id, topic: t.name, skill: l.name, qids: got.qs.map(q => q.id)});
      }
      if (!d.length) { banner("None of those question types are in the bank.", "bad"); return; }
      S.draft = d; save(); renderQuiz(); choose();
      $("quizcard").scrollIntoView({behavior: "smooth", block: "center"});
    });
    $("sgclear").addEventListener("click", () => { try { localStorage.removeItem(SUG); } catch (e) { /* ignore */ } S.sdone = {}; renderSuggest(); });
  }


  // ---------------------------------------------------------------- 5-a-day: five Skill Gym questions set as one quiz
  const GYM = B.topics.filter(t => t.gym);
  const GYM_OPTIONS = GYM.map(t => `<optgroup label="${esc(t.name)}">` + t.levels.map((l, i) => `<option value="${esc(t.id)}|${i}">${esc(t.name)} · ${esc(l.name)}</option>`).join("") + `</optgroup>`).join("");
  const SUG5 = "n5live-suggest5";
  function suggested5() { try { return JSON.parse(localStorage.getItem(SUG5)); } catch (e) { return null; } }
  const fiveEach = () => !!($("fiveeach") && $("fiveeach").checked);

  function fiveFill(key, avoid) {                      // a question (or several, for "different numbers") for one slot
    const [tid, li] = key.split("|"), t = GYM.find(x => x.id === tid), l = t && t.levels[+li];
    const got = l && draw(t, [l], avoid, fiveEach());
    return got ? {key, topicId: t.id, topic: t.name, skill: l.name, qids: got.qs.map(q => q.id)} : null;
  }
  const fiveAvoid = (except = -1) => (S.five || []).flatMap((x, i) => (x && i !== except ? x.qids : []));
  function fiveKey(item) {
    const t = GYM.find(x => x.id === item.topicId), li = t ? t.levels.findIndex(l => l.name === item.skill) : -1;
    return li < 0 ? null : t.id + "|" + li;
  }
  function fiveFromKeys(keys) {
    S.five = [];
    for (const k of keys.slice(0, 5)) S.five.push(k ? fiveFill(k, fiveAvoid()) : null);
    while (S.five.length < 5) S.five.push(null);
    save(); renderFive();
  }

  function renderFive() {
    const box = $("fivecard");
    if (!S) { box.hidden = true; return; }
    box.hidden = false;
    S.five = S.five || [null, null, null, null, null];
    const sg = suggested5();
    const rows = S.five.map((x, i) => {
      const q = x ? BYID[x.qids[0]].q : null;
      return `<li style="margin-bottom:12px"><div class="row"><select data-i="${i}" aria-label="Question ${i + 1} type"><option value="">Choose a type…</option>${GYM_OPTIONS}</select>
        ${x ? `<button class="btn" data-another="${i}" type="button" style="padding:2px 12px">Another question</button>` : ""}</div>
        ${q ? `<div class="preview small" style="margin-top:6px">${q.text}${q.img && safeImage(q.img.src) ? `<div><img src="../${esc(q.img.src)}" alt="" style="max-width:100%;height:auto;max-height:180px"></div>` : ""}
          <details style="margin-top:4px"><summary class="small">Show the answer</summary>${answerHtml(q)}</details></div>` : ""}</li>`;
    }).join("");
    const filled = S.five.filter(Boolean).length;
    box.innerHTML = `<h2 style="margin-top:0">5-a-day</h2>
      <p class="small soft">Five quick Skill Gym questions. Pupils answer all five, then send once. Pick the types yourself, or use a suggestion.</p>
      <div class="row">${sg && sg.items && sg.items.length ? `<button class="btn primary" id="fivesug" type="button">Use the suggested 5${sg.cls ? " for " + esc(sg.cls) : ""}</button>` : `<span class="small soft">No suggestion yet: the tracking page makes one from your results.</span>`}
        <button class="btn" id="fivepick" type="button">Pick a spread for me</button>
        ${sg && sg.items ? `<button class="btn" id="fiveclear" type="button">Forget the suggestion</button>` : ""}</div>
      <ol style="margin-top:12px">${rows}</ol>
      <label class="row small"><input type="checkbox" id="fiveeach"${S.fiveEach ? " checked" : ""}> Different numbers for each pupil</label>
      <div class="row" style="margin-top:8px"><button class="btn primary" id="fiveset" type="button"${filled ? "" : " disabled"}>Set the 5-a-day${filled && filled < 5 ? ` (${filled} question${filled === 1 ? "" : "s"})` : ""}</button></div>`;
    box.querySelectorAll("select[data-i]").forEach(sel => {
      const i = +sel.dataset.i, x = S.five[i];
      if (x) sel.value = x.key;
      sel.addEventListener("change", () => { S.five[i] = sel.value ? fiveFill(sel.value, fiveAvoid(i)) : null; save(); renderFive(); });
    });
    box.querySelectorAll("[data-another]").forEach(b => b.addEventListener("click", () => {
      const i = +b.dataset.another; S.five[i] = fiveFill(S.five[i].key, fiveAvoid(i)); save(); renderFive();
    }));
    $("fiveeach").addEventListener("change", () => { S.fiveEach = fiveEach(); save(); fiveFromKeys(S.five.map(x => x && x.key)); });
    $("fivepick").addEventListener("click", () => {      // five different topics, a random type from each
      const keys = shuffle(GYM).slice(0, 5).map(t => t.id + "|" + Math.floor(Math.random() * t.levels.length));
      fiveFromKeys(keys);
    });
    const use = $("fivesug");
    if (use) use.addEventListener("click", () => fiveFromKeys(sg.items.map(fiveKey)));
    const clr = $("fiveclear");
    if (clr) clr.addEventListener("click", () => { try { localStorage.removeItem(SUG5); } catch (e) { /* ignore */ } renderFive(); });
    $("fiveset").addEventListener("click", async () => {
      const d = S.five.filter(Boolean).map(x => ({topicId: x.topicId, topic: x.topic, skill: x.skill, qids: x.qids}));
      if (await setQuiz(d, "5-a-day", $("fiveset"))) { S.five = [null, null, null, null, null]; save(); renderFive(); }
    });
  }

  // ---------------------------------------------------------------- collecting answers
  function banner(text, kind) { $("banner").innerHTML = text ? `<div class="fb ${kind || "warn"} warnbar">${text}</div>` : ""; }

  function apply(items) {
    for (const it of items) {
      const j = S.joined[it.p] || (S.joined[it.p] = {devs: [], at: it.at});
      if (!j.devs.includes(it.d)) j.devs.push(it.d);
      if (it.t !== "answer") continue;
      const rd = S.rounds.find(r => r.r === it.r && r.ids.includes(it.q));
      if (!rd) continue;
      const prev = rd.answers[it.p];
      rd.answers[it.p] = {q: it.q, a: it.a, ms: prev ? prev.ms : it.ms, attempts: (prev ? prev.attempts : 0) + 1, at: it.at, d: it.d};
      S.downloaded = false;
    }
  }

  // If the relay has dropped the session (Cloudflare can do this to a quiet one), put the current question back so pupils can carry on.
  async function restore() {
    if (!S.rounds.length) return false;
    const r = S.rounds[S.rounds.length - 1].r;
    const parts = S.rounds.filter(x => x.r === r).sort((a, b) => (a.qi || 0) - (b.qi || 0));
    const variants = e => e.ids.map(id => toVariant(BYID[id].q));
    const round = parts[0].size > 1 ? Object.assign({mode: "quiz", items: parts.map(e => ({variants: variants(e)}))}, parts[0].label ? {label: parts[0].label} : {}) : {mode: parts[0].mode, variants: variants(parts[0])};
    const j = await api("POST", null, {op: "restore", c: S.code, k: S.key, r, round, title: S.cls});
    if (j.ok) banner("The relay lost track of the class for a moment and has been put back. Pupils may need to send their last answer again.", "warn");
    return !!j.ok;
  }

  async function poll() {
    clearTimeout(timer);
    if (!S) return;
    if (!document.hidden) {
      const j = await api("GET", {c: S.code, k: S.key});
      if (!S) return;
      if (j.ok) {
        banner("");
        if (j.items.length) { apply(j.items); save(); lastChange = Date.now(); render(); }
      } else if (j.error === "missing") {
        if (!(await restore())) banner("The relay no longer has this session (it was restarted or ended). Your results so far are still here. Download them, then end and start again.", "bad");
      } else banner("Can't reach the relay. Trying again…", "warn");
    }
    timer = setTimeout(poll, document.hidden ? 5000 : 2000);
  }

  // ---------------------------------------------------------------- marking and showing
  function markAnswer(rd, rec) {
    const q = BYID[rec.q].q;
    return partsOf(q).map((part, i) => {
      const user = rec.a[i] === undefined ? "" : rec.a[i];
      const m = mark(user, part, optsFor(q, part));
      return {label: q.parts ? part.label : "", answer: user, ok: m.ok, mistake: m.mistake};
    });
  }
  const allRight = marks => marks.every(m => m.ok);

  function summary(rd) {
    const entries = Object.entries(rd.answers).map(([pin, rec]) => ({pin, rec, marks: markAnswer(rd, rec)}));
    const right = entries.filter(e => allRight(e.marks)).length;
    return {entries, right, answered: entries.length};
  }

  function currentHtml(rd, idx) {
    const {entries, right, answered} = summary(rd);
    const joinedPins = Object.keys(S.joined);
    const waiting = joinedPins.filter(p => !rd.answers[p]);
    const pct = answered ? Math.round(100 * right / answered) : 0;
    const q0 = BYID[rd.ids[0]].q;
    // wrong answers, grouped
    const groups = new Map();
    for (const e of entries) for (const m of e.marks) {
      if (m.ok) continue;
      const key = m.mistake ? "m:" + m.mistake : (rd.mode === "same" ? "a:" + String(m.answer).trim().toLowerCase() : "x:Other wrong answers");
      const g = groups.get(key) || {n: 0, label: "", note: m.mistake};
      g.n++; g.label = m.answer === "" ? "no answer" : m.answer;
      if (!groups.has(key)) groups.set(key, g);
    }
    const common = [...groups.values()].sort((a, b) => b.n - a.n).slice(0, 5);
    const dupes = joinedPins.filter(p => S.joined[p].devs.length > 1);
    const rows = [
      ...entries.map(e => {
        const ok = allRight(e.marks);
        const cells = e.marks.map(m => `${m.label ? `<span class="soft">${esc(m.label)}</span> ` : ""}${esc(m.answer === "" ? "(blank)" : m.answer)} <span class="${m.ok ? "ok" : "no"}">${m.ok ? "✓" : "✗"}</span>${m.mistake ? `<div class="small soft">${esc(m.mistake)}</div>` : ""}`).join("<br>");
        const flags = (S.joined[e.pin].devs.length > 1 ? ` <span class="pill warn" title="Two devices have used this PIN">2 devices</span>` : "") +
          (e.rec.attempts > 1 ? ` <span class="small soft">changed ×${e.rec.attempts - 1}</span>` : "");
        return `<tr class="${ok ? "right" : "wrong"}"><td>${who(e.pin)}${flags}</td><td>${cells}</td><td class="small soft">${(e.rec.ms / 1000).toFixed(0)} s</td></tr>`;
      }),
      ...waiting.map(p => `<tr class="waiting"><td>${who(p)}</td><td colspan="2">Joined, not answered yet</td></tr>`)
    ].join("");
    return `<div class="row" style="justify-content:space-between"><h2 style="margin:0">Question ${idx + 1}: ${esc(rd.topic)}</h2>
        <span class="pill">${esc(rd.skill)}${rd.mode === "each" ? " · different numbers" : ""}</span></div>
      <div class="preview" style="margin:10px 0">${q0.text}${rd.mode === "each" ? `<div class="small soft">Pupils each have one of ${rd.ids.length} versions. This is one of them.</div>` : ""}
        <details style="margin-top:6px"><summary class="small">Show the answer</summary>${rd.mode === "each" ? rd.ids.map(id => `<div class="small soft">${esc(String(partsOf(BYID[id].q).map(p => p.a).join(" ; ")))}</div>`).join("") : answerHtml(q0)}</details></div>
      <div><span class="stat"><b>${joinedPins.length}</b> joined</span><span class="stat"><b>${answered}</b> answered</span>
        <span class="stat"><b>${answered ? pct + "%" : "–"}</b> right</span>
        <button class="btn" id="names" type="button" style="float:right">${S.showNames ? "Hide names" : "Show names"}</button></div>
      <div class="meter" aria-hidden="true"><span style="width:${pct}%"></span></div>
      ${dupes.length ? `<div class="fb warn small">The same PIN has been used on more than one device: ${dupes.map(p => who(p)).join(", ")}. Check nobody is using someone else's PIN.</div>` : ""}
      ${common.length ? `<div class="kicker">Most common wrong answers</div><ul>${common.map(g => `<li><b>${g.n}</b> × ${g.note ? esc(g.note) : esc(g.label)}</li>`).join("")}</ul>` : ""}
      <table class="table" style="margin-top:8px"><thead><tr><th>Pupil</th><th>Answer</th><th>Time</th></tr></thead><tbody>${rows || `<tr class="waiting"><td colspan="3">Waiting for pupils…</td></tr>`}</tbody></table>`;
  }

  function render() {
    const live = !!S;
    $("setup").hidden = live; $("live").hidden = !live;
    if (!live) { $("startmsg").textContent = ""; return; }
    $("code").textContent = S.code; $("ocode").textContent = S.code;
    const url = joinUrl().replace(/^https?:\/\//, "");
    $("joinurl").textContent = url; $("ojoin").textContent = url;
    const qr = window.qrcode(0, "M"); qr.addData(joinUrl() + "#" + S.code); qr.make();
    const img = qr.createDataURL(6, 2); $("qr").src = img; $("oqr").src = img;
    $("clsline").textContent = (S.cls ? S.cls + " · " : "") + "Answers are kept only in this page. " + (Object.keys(NAMES).length ? `Names from your list are shown to you only.` : "No PIN list loaded, so you will see PINs.");
    const sel = S.rounds.length;
    if (!sel) { $("resp").innerHTML = `<h2 style="margin-top:0">Answers</h2><p class="soft">Set a question above. Pupils who have joined will see it within a few seconds.</p><p><span class="stat"><b>${Object.keys(S.joined).length}</b> joined</span></p>`; $("earlier").innerHTML = ""; return; }
    const gs = groups(), gi = gs.length - 1, g = gs[gi];
    $("resp").innerHTML = g[0].size ? quizHtml(g, gi) : currentHtml(g[0], gi);
    $("names").addEventListener("click", () => { S.showNames = !S.showNames; save(); render(); });
    $("earlier").innerHTML = gs.length > 1 ? `<div class="card"><h3 style="margin-top:0">Earlier questions</h3><table class="table"><tbody>` +
      gs.slice(0, -1).map((grp, i) => {
        if (grp[0].size) {
          const q = quizSummary(grp);
          return `<tr><td>Q${i + 1}</td><td><b>Quiz of ${grp.length}</b> · ${esc(grp.map(r => r.topic).filter((t, k, a) => a.indexOf(t) === k).join(", "))}</td><td>${q.finished} finished</td><td>${q.finished ? "average " + q.average.toFixed(1) + " / " + grp.length : ""}</td></tr>`;
        }
        const r = grp[0], s = summary(r);
        return `<tr><td>Q${i + 1}</td><td><b>${esc(r.topic)}</b> · ${esc(r.skill)}</td><td>${s.answered} answered</td><td>${s.answered ? Math.round(100 * s.right / s.answered) + "% right" : ""}</td></tr>`;
      }).reverse().join("") + `</tbody></table></div>` : "";
  }

  /* questions and quizzes in the order they were set: a quiz is several entries that share one round number */
  function groups() {
    const out = [];
    for (const rd of S.rounds) {
      const last = out[out.length - 1];
      if (rd.size && last && last[0].r === rd.r) last.push(rd); else out.push([rd]);
    }
    return out;
  }

  function quizTable(group) {
    const pins = new Set(Object.keys(S.joined));
    group.forEach(rd => Object.keys(rd.answers).forEach(p => pins.add(p)));
    return [...pins].map(pin => {
      const cells = group.map(rd => { const rec = rd.answers[pin]; if (!rec) return null; const marks = markAnswer(rd, rec); return {ok: allRight(marks), marks, rec}; });
      return {pin, cells, answered: cells.filter(Boolean).length, score: cells.filter(c => c && c.ok).length,
        secs: Math.round(cells.reduce((n, c) => n + (c ? c.rec.ms : 0), 0) / 1000)};
    });
  }
  function quizSummary(group) {
    const rows = quizTable(group).filter(r => r.answered);
    const finished = rows.filter(r => r.answered === group.length).length;
    return {rows, finished, average: rows.length ? rows.reduce((n, r) => n + r.score, 0) / rows.length : 0};
  }

  function quizHtml(group, gi) {
    const n = group.length, all = quizTable(group);
    const done = all.filter(r => r.answered), waiting = all.filter(r => !r.answered);
    const finished = done.filter(r => r.answered === n).length;
    const avg = done.length ? done.reduce((t, r) => t + r.score, 0) / done.length : 0;
    done.sort((a, b) => a.score - b.score || a.answered - b.answered);
    const perQ = group.map((rd, i) => { const es = done.map(r => r.cells[i]).filter(Boolean); return es.length ? Math.round(100 * es.filter(c => c.ok).length / es.length) : null; });
    const notes = new Map();
    group.forEach((rd, i) => done.forEach(r => { const c = r.cells[i]; if (c) c.marks.forEach(m => { if (!m.ok && m.mistake) notes.set(m.mistake, (notes.get(m.mistake) || []).concat(i + 1)); }); }));
    const common = [...notes].sort((a, b) => b[1].length - a[1].length).slice(0, 5);
    const dupes = Object.keys(S.joined).filter(p => S.joined[p].devs.length > 1);
    const head = group.map((rd, i) => `<th title="${esc(rd.topic + " · " + rd.skill)}">Q${i + 1}</th>`).join("");
    const mark = (c) => !c ? `<td class="cell soft">–</td>` :
      `<td class="cell" title="${esc(c.marks.map(m => (m.label ? m.label + " " : "") + (m.answer === "" ? "(blank)" : m.answer) + (m.mistake ? " — " + m.mistake : "")).join("; "))}"><span class="${c.ok ? "ok" : "no"}">${c.ok ? "✓" : "✗"}</span></td>`;
    const body = done.map(r => `<tr class="${r.answered === n && r.score === n ? "right" : r.score < n / 2 ? "wrong" : ""}"><td>${who(r.pin)}${S.joined[r.pin] && S.joined[r.pin].devs.length > 1 ? ` <span class="pill warn" title="Two devices have used this PIN">2 devices</span>` : ""}</td>${r.cells.map(mark).join("")}<td><b>${r.score}</b> / ${n}${r.answered < n ? ` <span class="small soft">(${r.answered} answered)</span>` : ""}</td><td class="small soft">${r.secs} s</td></tr>`).join("") +
      waiting.map(r => `<tr class="waiting"><td>${who(r.pin)}</td><td colspan="${n + 2}">Joined, nothing sent yet</td></tr>`).join("");
    return `<div class="row" style="justify-content:space-between"><h2 style="margin:0">Question ${gi + 1}: quiz of ${n}</h2><span class="pill">${esc(group.map(r => r.topic).filter((t, k, a) => a.indexOf(t) === k).join(", "))}</span></div>
      <details style="margin:10px 0"><summary class="small">Show the questions and answers</summary>${group.map((rd, i) => {
        const q = BYID[rd.ids[0]].q;
        return `<div class="preview" style="margin-top:8px"><div class="small soft"><b>Q${i + 1}</b> · ${esc(rd.topic)} · ${esc(rd.skill)}${rd.mode === "each" ? " · different numbers (this is one version)" : ""}</div>${q.text}<div class="small soft">${answerHtml(q)}</div></div>`;
      }).join("")}</details>
      <div><span class="stat"><b>${Object.keys(S.joined).length}</b> joined</span><span class="stat"><b>${finished}</b> sent all ${n}</span>
        <span class="stat"><b>${done.length ? avg.toFixed(1) : "–"}</b> average score</span>
        <button class="btn" id="names" type="button" style="float:right">${S.showNames ? "Hide names" : "Show names"}</button></div>
      ${dupes.length ? `<div class="fb warn small">The same PIN has been used on more than one device: ${dupes.map(p => who(p)).join(", ")}.</div>` : ""}
      <table class="table heat" style="margin-top:8px"><thead><tr><th>Pupil</th>${head}<th>Score</th><th>Time</th></tr></thead><tbody>${body || `<tr class="waiting"><td colspan="${n + 3}">Waiting for pupils…</td></tr>`}</tbody>
        <tfoot><tr><td class="small soft">Right</td>${perQ.map(p => `<td class="cell" style="background:${p === null ? "transparent" : `hsl(${Math.round(p * 1.2)} 55% 70%)`}">${p === null ? "" : p + "%"}</td>`).join("")}<td></td><td></td></tr></tfoot></table>
      ${common.length ? `<div class="kicker">Most common mistakes</div><ul>${common.map(([m, qs]) => `<li><b>${qs.length}</b> × ${esc(m)} <span class="small soft">(Q${[...new Set(qs)].join(", Q")})</span></li>`).join("")}</ul>` : ""}`;
  }

  // ---------------------------------------------------------------- download
  function csvRows() {
    const rows = [RESULT_COLUMNS];
    const date = d => new Date(d).toISOString().slice(0, 10);
    for (const rd of S.rounds) for (const [pin, rec] of Object.entries(rd.answers)) {
      markAnswer(rd, rec).forEach((m, i) => {
        const {t, l} = BYID[rec.q];
        rows.push([date(rd.at), S.cls, S.sid, rd.n || rd.r, t.id, t.name, l.name, rec.q, m.label || (partsOf(BYID[rec.q].q).length > 1 ? "part " + (i + 1) : ""),
          pin, "", m.answer, m.ok ? 1 : 0, m.mistake || "", Math.round(rec.ms / 1000), rec.attempts]);
      });
    }
    return rows;
  }
  $("download").addEventListener("click", () => {
    const rows = csvRows();
    if (rows.length < 2) { banner("No answers to download yet.", "warn"); return; }
    const withNames = Object.keys(NAMES).length && confirm("Put pupils' names in the file as well as their PINs?\n\nOK = names included (keep the file private)\nCancel = PINs only (you can add names back later with your list)");
    if (withNames) for (let i = 1; i < rows.length; i++) rows[i][10] = whoText(rows[i][9]);
    const blob = new Blob([buildCsv(rows)], {type: "text/csv"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Results ${(S.cls || "class").replace(/[^\w -]/g, "")} ${new Date().toISOString().slice(0, 10)} ${S.sid}.csv`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    S.downloaded = true; save(); banner("Downloaded " + (rows.length - 1) + " answers.", "good");
  });

  $("showcode").addEventListener("click", () => { $("overlay").hidden = false; });
  $("oclose").addEventListener("click", () => { $("overlay").hidden = true; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") $("overlay").hidden = true; });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && S) poll(); });

  // ---------------------------------------------------------------- start up
  fillUnits();
  S = load();
  if (S && !S.code) S = null;
  render();
  if (S) { renderSuggest(); renderFive(); renderQuiz(); poll(); }
})();
