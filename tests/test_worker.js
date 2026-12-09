/* Checks the Cloudflare Worker version of the relay while it runs locally:
   start it first with   ./build_worker.sh && npx wrangler dev --port 8787   (with a .dev.vars file holding PASSCODE and KEY_SECRET).
   Run:  node tests/test_worker.js [http://127.0.0.1:8787]  */
"use strict";
const assert = require("assert"), path = require("path");
const PL = require(path.join(__dirname, "..", "site", "live", "plenary.js"));
const origin = process.argv[2] || "http://127.0.0.1:8787", base = origin + "/api/plenary";
const PASS = process.env.PASSCODE || "test-passcode";
const call = (m, p, b) => PL.api(m, p, b, base);

(async () => {
  const pinA = PL.makePin(), pinB = PL.makePin(new Set([pinA])), devA = "dev-aaaaaaaa", devB = "dev-bbbbbbbb";
  assert.strictEqual((await call("POST", null, {op: "new", title: "T"})).error, "passcode", "no passcode, no session");
  assert.strictEqual((await call("POST", null, {op: "new", title: "T", pass: "wrong"})).error, "passcode");
  const made = await call("POST", null, {op: "new", title: "Test", pass: PASS});
  assert(made.ok && /^\d{6}$/.test(made.code) && made.key.length >= 12, "session made");
  const {code, key} = made;

  assert.strictEqual((await call("GET", {c: code})).round, null, "no question yet");
  assert.strictEqual((await call("GET", {c: "000000"})).error, "missing");
  assert.strictEqual((await call("GET", {c: "abc"})).error, "missing");
  assert((await call("POST", null, {op: "join", c: code, p: "K7M4D", d: devA})).error === "pin");
  assert((await call("POST", null, {op: "join", c: code, p: pinA.toLowerCase(), d: devA})).error === "pin");
  assert((await call("POST", null, {op: "round", c: code, k: "wrong-key-wrong1", round: {variants: [{id: "x"}]}})).error === "missing");
  assert((await call("POST", null, {op: "round", c: code, k: key, round: {variants: []}})).error === "bad");

  assert((await call("POST", null, {op: "join", c: code, p: pinA, d: devA})).ok);
  const set = await call("POST", null, {op: "round", c: code, k: key, round: {mode: "same", variants: [{id: "q1", text: "<p>2+2</p>", parts: [{label: "", ph: "Your answer"}]}]}});
  assert(set.ok && set.r === 1);
  const seen = await call("GET", {c: code});
  assert(seen.r === 1 && seen.round.variants[0].id === "q1");
  assert((await call("POST", null, {op: "answer", c: code, p: pinA, d: devA, r: 1, q: "q1", a: ["4"], ms: 5300})).ok);
  assert((await call("POST", null, {op: "answer", c: code, p: pinB, d: devB, r: 1, q: "q1", a: ["5"], ms: 9100})).ok);
  assert((await call("POST", null, {op: "answer", c: code, p: pinB, d: devB, r: 0, q: "q1", a: ["5"]})).error === "round");
  assert((await call("POST", null, {op: "answer", c: code, p: pinB, d: devB, r: 1, q: "q1", a: ["x".repeat(500)]})).error === "bad");
  assert((await call("GET", {c: code, k: "wrong-key-wrong1"})).error === "missing");
  const first = await call("GET", {c: code, k: key});
  assert.strictEqual(first.items.length, 3);
  assert.deepStrictEqual(first.items.filter(i => i.t === "answer").map(i => [i.p, i.a[0], i.ms]), [[pinA, "4", 5300], [pinB, "5", 9100]]);
  assert.strictEqual((await call("GET", {c: code, k: key})).items.length, 0, "removed once collected");

  const v = id => ({id, text: "<p>x</p>", parts: [{label: "", ph: ""}]});
  const quiz = await call("POST", null, {op: "round", c: code, k: key, round: {mode: "quiz", items: [{variants: [v("a1")]}, {variants: [v("b1"), v("b2")]}]}});
  assert(quiz.ok && quiz.r === 2);
  assert((await call("POST", null, {op: "round", c: code, k: key, round: {mode: "quiz", items: Array.from({length: 11}, () => ({variants: [v("z")]}))}})).error === "bad");

  // restore: the session vanishes, the teacher's page puts it back, answers for the same round work again
  assert((await call("POST", null, {op: "restore", c: code, k: "wrong-key-wrong1", r: 2, round: {variants: [v("a")]}})).error === "missing", "only the teacher restores");
  assert((await call("POST", null, {op: "end", c: code, k: "wrong-key-wrong1"})).error === "missing");
  assert((await call("POST", null, {op: "end", c: code, k: key})).ok);
  assert((await call("GET", {c: code})).error === "missing", "ended session is gone");
  assert((await call("GET", {c: code, k: key})).error === "missing", "the teacher sees it is gone");
  const back = await call("POST", null, {op: "restore", c: code, k: key, r: 2, round: {mode: "quiz", items: [{variants: [v("a1")]}, {variants: [v("b1")]}]}, title: "Test"});
  assert(back.ok && back.restored, "restored");
  const again = await call("GET", {c: code});
  assert(again.r === 2 && again.round.items.length === 2, "pupils see the same question again");
  assert((await call("POST", null, {op: "answer", c: code, p: pinA, d: devA, r: 2, q: "a1", a: ["1"]})).ok, "answers for that round are accepted again");
  assert((await call("POST", null, {op: "restore", c: code, k: key, r: 5, round: {variants: [v("x")]}})).restored === false, "a live session is left alone");
  assert((await call("GET", {c: code})).r === 2);
  assert((await call("POST", null, {op: "restore", c: code, k: key, r: 0, round: {variants: [v("x")]}})).error === "bad");
  assert((await call("POST", null, {op: "end", c: code})).error === "missing", "no key, no end");
  await call("POST", null, {op: "end", c: code, k: key});

  // keys are tied to the code
  const other = await call("POST", null, {op: "new", title: "x", pass: PASS});
  assert.notStrictEqual(other.key, key);
  assert((await call("GET", {c: other.code, k: key})).error === "missing", "one class's key doesn't open another");
  await call("POST", null, {op: "end", c: other.code, k: other.key});

  // pages and pictures are served; the relay's own files are not
  const status = async p => (await fetch(origin + p)).status;
  assert.strictEqual(await status("/live/join.html"), 200);
  assert.strictEqual(await status("/live/teach.html"), 200);
  assert.strictEqual(await status("/data/bank.js"), 200);
  assert.strictEqual(await status("/worker/index.js"), 404);
  assert.strictEqual(await status("/wrangler.toml"), 404);
  assert.strictEqual(await status("/.dev.vars"), 404);
  console.log("Worker: passcode, keys, join, question, answers, collect-and-remove, quiz, restore, end, pages all behave");
})().catch(e => { console.error(e); process.exit(1); });
