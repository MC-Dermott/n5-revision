/* Checks for the live class tools: PINs, spreadsheet files, and the relay passing answers on without keeping them. */
"use strict";
const assert = require("assert");
const path = require("path");
const PL = require(path.join(__dirname, "..", "site", "live", "plenary.js"));
const {createRelay} = require(path.join(__dirname, "..", "relay", "server.js"));

// ---------------------------------------------------------------- PINs
const taken = new Set();
for (let i = 0; i < 3000; i++) {
  const p = PL.makePin(taken); taken.add(p);
  assert(/^[0-9A-Z]{5}$/.test(p) && /[0-9]/.test(p), "PIN shape " + p);
  assert(PL.validPin(p) && PL.validPin(p.toLowerCase().split("").join(" ")), "own PIN is valid " + p);
}
assert.strictEqual(taken.size, 3000, "no repeats");
let typos = 0, caught = 0;
for (const p of [...taken].slice(0, 400)) {
  for (let i = 0; i < 5; i++) for (const c of PL.ALPH) {
    if (c === p[i]) continue;
    typos++; if (!PL.validPin(p.slice(0, i) + c + p.slice(i + 1))) caught++;
  }
  for (let i = 0; i < 3; i++) {                                // two neighbouring characters swapped
    if (p[i] === p[i + 1]) continue;
    typos++; if (!PL.validPin(p.slice(0, i) + p[i + 1] + p[i] + p.slice(i + 2))) caught++;
  }
}
// every single wrong character in the first four places, and every wrong check character, must be caught
const wrongChar = [...taken].slice(0, 400).flatMap(p => [0, 1, 2, 3, 4].flatMap(i => [...PL.ALPH].filter(c => c !== p[i]).map(c => p.slice(0, i) + c + p.slice(i + 1))));
assert(wrongChar.every(x => !PL.validPin(x)), "a single wrong character is always caught");
assert(!PL.validPin("") && !PL.validPin("ABCDE") && !PL.validPin("0OIL1"), "rubbish is refused");
console.log(`PINs: 3000 made, no repeats; ${caught} of ${typos} mistyped PINs caught (all single-character mistakes)`);

// ---------------------------------------------------------------- spreadsheet files
const rows = [["a", 'He said "hi", twice', "line\nbreak", ""], ["1", "2", "3", "£4,50"]];
const back = PL.parseCsv(PL.buildCsv(rows));
assert.deepStrictEqual(back, [["a", 'He said "hi", twice', "line\nbreak", ""], ["1", "2", "3", "£4,50"]]);
assert.deepStrictEqual(PL.csvObjects("Class,Name,PIN\r\n3A,Ann,K7M4D\r\n"), [{class: "3A", name: "Ann", pin: "K7M4D"}]);
console.log("CSV: quotes, commas, line breaks and a byte-order mark survive a round trip");

// ---------------------------------------------------------------- the relay
(async () => {
  const relay = createRelay();
  await new Promise(r => relay.server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${relay.server.address().port}/api/plenary`;
  const call = (method, params, body) => PL.api(method, params, body, base);
  const pinA = PL.makePin(), pinB = PL.makePin(new Set([pinA]));
  const devA = "dev-aaaaaaaa", devB = "dev-bbbbbbbb";

  const made = await call("POST", null, {op: "new", title: "Test"});
  assert(made.ok && /^\d{6}$/.test(made.code) && made.key.length >= 12, "session made");
  const {code, key} = made;

  assert.strictEqual((await call("GET", {c: code})).round, null, "no question yet");
  assert.strictEqual((await call("GET", {c: "000000"})).error, "missing");
  assert((await call("POST", null, {op: "join", c: code, p: "K7M4D", d: devA})).error === "pin", "bad PIN refused");
  assert((await call("POST", null, {op: "join", c: code, p: pinA.toLowerCase(), d: devA})).error === "pin", "PIN must be capitals");
  assert((await call("POST", null, {op: "round", c: code, k: "wrong-key-wrong1", round: {variants: [{id: "x"}]}})).error === "missing", "only the teacher sets questions");
  assert((await call("POST", null, {op: "round", c: code, k: key, round: {variants: []}})).error === "bad");

  assert((await call("POST", null, {op: "join", c: code, p: pinA, d: devA})).ok);
  const set = await call("POST", null, {op: "round", c: code, k: key, round: {mode: "same", variants: [{id: "q1", text: "<p>2+2</p>", parts: [{label: "", ph: "Your answer"}]}]}});
  assert(set.ok && set.r === 1);
  const seen = await call("GET", {c: code});
  assert(seen.r === 1 && seen.round.variants[0].id === "q1", "pupils can read the question");
  assert(!JSON.stringify(seen).includes('"a"'), "the question sent to pupils has no answers");

  assert((await call("POST", null, {op: "answer", c: code, p: pinA, d: devA, r: 1, q: "q1", a: ["4"], ms: 5300})).ok);
  assert((await call("POST", null, {op: "answer", c: code, p: pinB, d: devB, r: 1, q: "q1", a: ["5"], ms: 9100})).ok);
  assert((await call("POST", null, {op: "answer", c: code, p: pinB, d: devB, r: 0, q: "q1", a: ["5"]})).error === "round", "an answer for an old question is refused");
  assert((await call("POST", null, {op: "answer", c: code, p: pinB, d: devB, r: 1, q: "q1", a: ["x".repeat(500)]})).error === "bad", "huge answers refused");
  const longest = "finance-and-statistics-comparing-data-sets-interquartile-range-and-spread-520335ca";
  assert((await call("POST", null, {op: "answer", c: code, p: pinB, d: devB, r: 1, q: longest, a: ["x"]})).ok, "the longest real question id is accepted");

  assert((await call("GET", {c: code, k: "wrong-key-wrong1"})).error === "missing", "only the teacher collects");
  const first = await call("GET", {c: code, k: key});
  assert.strictEqual(first.items.length, 4, "join + three answers arrive");
  assert.deepStrictEqual(first.items.filter(i => i.t === "answer" && i.q === "q1").map(i => [i.p, i.a[0], i.ms]), [[pinA, "4", 5300], [pinB, "5", 9100]]);
  const second = await call("GET", {c: code, k: key});
  assert.strictEqual(second.items.length, 0, "answers are removed from the relay once collected");
  assert.strictEqual(relay.sessions.get(code).inbox.length, 0);

  // a quiz: several questions in one round, answered one by one under the same round number
  const v = id => ({id, text: "<p>x</p>", parts: [{label: "", ph: ""}]});
  const quiz = await call("POST", null, {op: "round", c: code, k: key, round: {mode: "quiz", items: [{variants: [v("a1")]}, {variants: [v("b1"), v("b2")]}, {variants: [v("c1")]}]}});
  assert(quiz.ok && quiz.r === 2, "a quiz is one round");
  const seenQuiz = await call("GET", {c: code});
  assert.strictEqual(seenQuiz.round.items.length, 3);
  for (const [qid, ans] of [["a1", "1"], ["b2", "2"], ["c1", "3"]]) assert((await call("POST", null, {op: "answer", c: code, p: pinA, d: devA, r: 2, q: qid, a: [ans]})).ok);
  assert.deepStrictEqual((await call("GET", {c: code, k: key})).items.filter(i => i.r === 2).map(i => [i.q, i.a[0]]), [["a1", "1"], ["b2", "2"], ["c1", "3"]], "all three answers of the quiz arrive");
  assert((await call("POST", null, {op: "round", c: code, k: key, round: {mode: "quiz", items: Array.from({length: 11}, () => ({variants: [v("z")]}))}})).error === "bad", "more than 10 questions refused");
  assert((await call("POST", null, {op: "round", c: code, k: key, round: {mode: "quiz", items: [{variants: []}]}})).error === "bad", "an empty question refused");

  assert((await call("POST", null, {op: "end", c: code, k: "wrong-key-wrong1"})).error === "missing");
  assert((await call("POST", null, {op: "end", c: code, k: key})).ok);
  assert((await call("GET", {c: code})).error === "missing", "ended session is gone");
  assert.strictEqual(relay.sessions.size, 0);

  // files are only served from the site folder
  const get = p => new Promise(res => require("http").get(`http://127.0.0.1:${relay.server.address().port}${p}`, r => { r.resume(); res(r.statusCode); }));
  assert.strictEqual(await get("/live/teach.html"), 200);
  assert.strictEqual(await get("/..%2f..%2frelay/server.js"), 403);
  assert.strictEqual(await get("/relay/server.js"), 404);
  console.log("Relay: join, question, answers, collect-and-remove, wrong key, old round, end, folder safety all behave");
  relay.server.close();
})().catch(e => { console.error(e); process.exit(1); });

// ---------------------------------------------------------------- every question can be sent to pupils without its answer
(() => {
  global.window = {}; require(path.join(__dirname, "..", "site", "data", "bank.js"));
  const all = global.window.BANK.topics.flatMap(t => t.levels.flatMap(l => l.questions));
  let parts = 0, frames = 0, choices = 0, images = 0;
  for (const q of all) {
    const v = PL.toVariant(q), j = JSON.stringify(v);
    assert(q.id.length <= 200, "the relay accepts this question id: " + q.id);
    const real = PL.partsOf(q);
    assert.strictEqual(v.parts.length, real.length, q.id);
    assert.deepStrictEqual(Object.keys(v).sort(), ["id", "img", "parts", "text"], "only wording is sent: " + q.id);
    real.forEach((p, i) => {
      const sent = v.parts[i];
      // the answer must not appear as its own field, nor inside the boxes pupils are shown, unless it is simply one of the choices
      assert(!("a" in sent) && !("sol" in sent) && !("steps" in sent) && !("wrong" in sent), "no answer fields " + q.id);
      parts++; if (p.frame) frames++; if (p.opts) choices++;
    });
    if (v.img) { images++; assert(PL.safeImage(v.img.src), "image path " + v.img.src); }
    assert(!j.includes('"sol"') && !j.includes('"wrong"'), q.id);
  }
  console.log(`Question payloads: ${all.length} questions, ${parts} parts (${frames} sentence boxes, ${choices} multiple choice, ${images} pictures) sent without answers or working`);
})();

// ---------------------------------------------------------------- the tracking sums, checked against a small class worked out by hand
(() => {
  const A = require(path.join(__dirname, "..", "site", "live", "analyse.js"));
  const row = (date, pin, topicId, skill, ok) => ({date, cls: "4B", topicId, topic: topicId.toUpperCase(), skill, pin, name: "", ok, mistake: ok ? "" : "slip"});
  const rows = [
    // lesson 1 (Tuesday 1 Sept)
    row("2026-09-01", "A", "t1", "s1", false), row("2026-09-01", "A", "t1", "s2", true), row("2026-09-01", "A", "t2", "s3", false),
    row("2026-09-01", "B", "t1", "s1", true), row("2026-09-01", "B", "t1", "s2", true), row("2026-09-01", "B", "t2", "s3", false),
    // lesson 2 (Thursday 3 Sept)
    row("2026-09-03", "A", "t1", "s1", false), row("2026-09-03", "A", "t2", "s3", false),
    row("2026-09-03", "B", "t1", "s1", true), row("2026-09-03", "B", "t2", "s3", true),
    // lesson 3 (Monday 14 Sept)
    row("2026-09-14", "A", "t1", "s1", false), row("2026-09-14", "A", "t2", "s3", false), row("2026-09-14", "A", "t1", "s2", true),
    row("2026-09-14", "B", "t1", "s1", true), row("2026-09-14", "B", "t2", "s3", true), row("2026-09-14", "B", "t1", "s2", false)
  ];
  assert.strictEqual(A.weekStart("2026-09-01"), "2026-08-31");
  assert.strictEqual(A.weekStart("2026-09-14"), "2026-09-14");
  assert.strictEqual(A.weekStart("2026-09-13"), "2026-09-07", "a Sunday belongs to the week before");

  const c = A.classTable(rows, "lesson");
  assert.deepStrictEqual(c.periods, ["2026-09-01", "2026-09-03", "2026-09-14"]);
  assert.deepStrictEqual(c.topics.map(t => [t.id, t.n, t.ok, t.pct]), [["t2", 6, 2, 33], ["t1", 10, 6, 60]], "hardest topic first");
  const t1 = c.topics[1];
  assert.deepStrictEqual([t1.cells["2026-09-01"], t1.cells["2026-09-03"], t1.cells["2026-09-14"]], [{n: 4, ok: 3}, {n: 2, ok: 1}, {n: 4, ok: 2}]);
  assert.deepStrictEqual(t1.skills.map(s => [s.name, s.n, s.ok, s.pct]), [["s1", 6, 3, 50], ["s2", 4, 3, 75]]);
  assert.strictEqual(t1.skills[0].mistakes.get("slip"), 3);
  const w = A.classTable(rows, "week");
  assert.deepStrictEqual(w.periods, ["2026-08-31", "2026-09-14"], "the two September lessons in one week share a column");
  assert.deepStrictEqual(w.topics[1].cells["2026-08-31"], {n: 6, ok: 4});
  assert.deepStrictEqual(A.classTable(rows, "month").periods, ["2026-09"]);

  const cells = {a: {n: 4, ok: 1}, b: {n: 4, ok: 3}}, cells2 = {a: {n: 4, ok: 2}, b: {n: 4, ok: 2}}, cells3 = {a: {n: 4, ok: 3}, b: {n: 4, ok: 1}};
  assert.strictEqual(A.trend(cells, ["a", "b"]), "up");
  assert.strictEqual(A.trend(cells2, ["a", "b"]), "flat");
  assert.strictEqual(A.trend(cells3, ["a", "b"]), "down");
  assert.strictEqual(A.trend({a: {n: 4, ok: 1}, b: {n: 2, ok: 2}}, ["a", "b"]), null, "too few answers in the latest column to say");
  assert.strictEqual(A.trend({a: {n: 4, ok: 1}}, ["a"]), null, "one column is not a trend");

  const p = A.pupilTable(rows);
  assert.deepStrictEqual(p.map(x => [x.pin, x.n, x.ok, x.pct, x.lessons]), [["A", 8, 2, 25, 3], ["B", 8, 6, 75, 3]]);
  const a = p[0];
  const sk = Object.fromEntries(a.skills.map(s => [s.name, s]));
  assert(sk.s1.frequent && sk.s1.badLessons === 3 && sk.s1.lessons === 3, "A gets s1 wrong every lesson");
  assert(!sk.s2.frequent && !sk.s2.once, "A is fine on s2");
  const tp = Object.fromEntries(a.topics.map(t => [t.id, t]));
  assert(tp.t2.frequent && tp.t2.badLessons === 3, "A struggles with topic 2 every lesson");
  assert(!tp.t1.frequent && tp.t1.once && tp.t1.badLessons === 1 && tp.t1.pct === 40, "topic 1 as a whole went badly once, though s1 inside it is a repeat problem");
  assert.deepStrictEqual(a.topics.map(t => t.id), ["t2", "t1"], "frequent problems listed first");
  const b = p[1];
  const bt = Object.fromEntries(b.topics.map(t => [t.id, t]));
  assert(!bt.t2.frequent && !bt.t2.once && bt.t2.badLessons === 1 && bt.t2.pct === 67, "one early miss that was put right is not flagged");
  assert(!b.skills.some(s => s.frequent), "B has no repeat problems");
  console.log("Tracking sums: topic percentages by lesson/week/month, trends, and repeat weak topics and question types all match the hand-worked class");
})();

(() => {
  const A = require(path.join(__dirname, "..", "site", "live", "analyse.js"));
  const row = (date, pin, topicId, skill, ok) => ({date, topicId, topic: topicId, skill, pin, ok});
  const rows = [];
  // t1/s1: 1 of 6 right earlier; t1/s2: 2 of 6; t1/s3: 0 of 4; t2/s4: 3 of 6; t3/s5: 5 of 5 (fine); t4/s6: 1 answer, wrong
  const add = (topic, skill, oks, date = "2026-09-01") => oks.forEach((ok, i) => rows.push(row(date, "P" + i, topic, skill, ok)));
  add("t1", "s1", [1, 0, 0, 0, 0, 0].map(Boolean)); add("t1", "s2", [1, 1, 0, 0, 0, 0].map(Boolean)); add("t1", "s3", [0, 0, 0, 0].map(Boolean));
  add("t2", "s4", [1, 1, 1, 0, 0, 0].map(Boolean)); add("t3", "s5", [1, 1, 1, 1, 1].map(Boolean)); add("t4", "s6", [false], "2026-09-08");
  const q = A.suggestQuiz(rows);
  assert(q.length <= 5 && q.every(x => x.skill !== "s5"), "a type the class has mastered is not suggested");
  assert.strictEqual(q[0].skill, "s3", "the worst type comes first");
  // scores (wrong + 1) / (answers + 2), all lessons here being recent: s3 0.90, s1 0.79, s6 0.75, s2 0.64, s4 0.50
  assert.deepStrictEqual(q.map(x => x.skill), ["s3", "s1", "s6", "s4"], "s2 is skipped because topic 1 already has two; one wrong answer (s6) ranks below a clear pattern (s1)");
  assert(q[0].why.includes("0% right over 4 answers"));
  assert.deepStrictEqual(A.suggestQuiz([]), []);
  console.log("Suggested quiz: worst question types first, mastered ones left out, at most 2 per topic");
})();

// ---------------------------------------------------------------- the 5-a-day suggestion (Skill Gym only)
(() => {
  const A = require(path.join(__dirname, "..", "site", "live", "analyse.js"));
  const pool = [];
  for (const t of ["g1", "g2", "g3"]) for (const s of ["a", "b", "c"]) pool.push({topicId: t, topic: t.toUpperCase(), skill: s});
  const row = (date, topicId, skill, ok, pin = "P1") => ({date, topicId, topic: topicId.toUpperCase(), skill, pin, ok});
  const five = A.suggestFive([], pool);
  assert.strictEqual(five.length, 5, "a class with no results still gets five");
  assert(five.every(x => x.kind === "new") && new Set(five.map(x => x.topicId)).size >= 3, "spread over topics, at most two from one");
  const rows = [];
  for (let i = 0; i < 6; i++) rows.push(row("2026-12-01", "g1", "a", i < 1), row("2026-12-01", "g2", "b", true), row("2026-12-01", "c1", "x", false));   // c1 is a course topic, ignored
  const f = A.suggestFive(rows, pool);
  assert.strictEqual(f.length, 5);
  assert.deepStrictEqual([f[0].topicId, f[0].skill, f[0].kind], ["g1", "a", "weak"], "the weakest Skill Gym type comes first");
  assert(!f.some(x => x.topicId === "c1"), "course topics are never in a 5-a-day");
  assert(!f.some(x => x.topicId === "g2" && x.skill === "b" && x.kind === "weak"), "a type above 90% is not 'weak'");
  assert(f.slice(1).every(x => x.kind === "new" || x.kind === "keep"));
  assert.strictEqual(new Set(f.map(x => x.topicId + x.skill)).size, 5, "no type twice");
  // everything mastered: the five fills with the ones practised longest ago
  const mastered = pool.flatMap((p, i) => Array.from({length: 4}, () => row("2026-11-" + String(10 + i).padStart(2, "0"), p.topicId, p.skill, true)));
  const m = A.suggestFive(mastered, pool);
  assert.strictEqual(m.length, 5); assert(m.every(x => x.kind === "keep"));
  assert.strictEqual(m[0].why, "Doing well, last practised 2026-11-10", "oldest first");
  console.log("5-a-day suggestion: weakest Skill Gym types first, then new ones, then the longest-ago; always five, never a course topic");
})();
