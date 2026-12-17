// node tests/test_site.js — checks the bank, the answer checker and the Gap Buster mapping.
const fs = require("fs");
const path = require("path");
const site = path.join(__dirname, "..", "site");
global.window = {};
require(path.join(site, "data/bank.js"));
require(path.join(site, "gaps.js"));
require(path.join(site, "extras.js"));
global.window.SIMS = global.window.SIMS || {};
require(path.join(site, "ratio_sims.js"));
require(path.join(site, "finance_sims.js"));
require(path.join(site, "stats_labs.js"));
require(path.join(site, "stats_sims.js"));
require(path.join(site, "geometry_labs.js"));
require(path.join(site, "geometry_sims.js"));
require(path.join(site, "numeracy_labs.js"));
require(path.join(site, "numeracy_sims.js"));
// plain-English notes must exist for every lesson section, and use short sentences
for (const n of [1, 2, 3]) require(path.join(site, `plain_lessons_${n}.js`));
const working = bank => [
  ...bank.lessons.flatMap(l => l.sections.flatMap(sec => sec.examples.flatMap(e => e.lines))),
  ...bank.topics.flatMap(t => t.levels.flatMap(l => l.questions.flatMap(q => [q, ...(q.parts || [])].flatMap(p => p.sol || []))))];
const before = working(global.window.BANK);
require(path.join(site, "plain_feedback.js"));
const after = working(global.window.BANK);
const numbers = s => String(s).replace(/<[^>]+>/g, " ").match(/\d+(?:\.\d+)?/g) || [];
const lost = before.map((old, i) => [old, after[i]]).filter(([old, now]) => {
  if (/Paper \d|course report|marking instructions|\bscored\b/i.test(old)) return false;   // exam references are removed on purpose
  const got = numbers(now);
  let k = 0;
  return !numbers(old).every(n => { k = got.indexOf(n, k) + 1; return k > 0; });
});
if (before.length !== after.length || lost.length) { console.log("rewording lost numbers:", lost.slice(0, 5)); process.exit(1); }
console.log(`${before.filter((x, i) => x !== after[i]).length} of ${before.length} working lines reworded, numbers unchanged`);
const longSentences = [];
for (const lesson of global.window.BANK.lessons) {
  const plain = global.window.PLAIN[lesson.id];
  if (!plain || plain.length !== lesson.sections.length) { console.log(`plain notes missing or wrong length: ${lesson.id}`); process.exit(1); }
  for (const sec of lesson.sections) for (const html of [sec.teach, ...sec.warnings])
    for (const s of String(html).replace(/<\/(p|li)>/g, ". ").replace(/<[^>]+>/g, "").split(/[.?!]\s+|\s{3,}/))
      if (s.split(/\s+/).filter(w => /[A-Za-z]{2}/.test(w)).length > 18) longSentences.push(`${lesson.id}: ${s.trim()}`);
}
if (longSentences.length) { console.log("sentences too long:\n" + longSentences.join("\n")); process.exit(1); }
for (const [, , list] of [...global.window.NUMERACY_SIMS, ...global.window.NUMERACY_LABS]) for (const [, name] of list)
  if (!global.window.SIMS[name]) { console.log(`no simulation ${name}`); process.exit(1); }
for (const [, , list] of [...global.window.GEOMETRY_SIMS, ...global.window.GEOMETRY_LABS]) for (const [, name] of list)
  if (!global.window.SIMS[name]) { console.log(`no simulation ${name}`); process.exit(1); }
for (const [, , list] of [...global.window.STATS_SIMS, ...global.window.STATS_LABS]) for (const [, name] of list)
  if (!global.window.SIMS[name]) { console.log(`no simulation ${name}`); process.exit(1); }
for (const name of Object.values(global.window.SKILL_LABS)) if (!global.window.SIMS[name]) { console.log(`no lab ${name}`); process.exit(1); }
for (const [, , list] of [...global.window.RATIO_SIMS, ...global.window.FINANCE_SIMS]) for (const [skill, name] of list)
  if (!global.window.SIMS[name]) { console.log(`no simulation ${name} for ${skill}`); process.exit(1); }
const {isCorrect, mark} = require(path.join(site, "check.js"));
const {BANK, GAPS} = global.window;

const fails = [];
const check = (cond, msg) => { if (!cond) fails.push(msg); };

// checker behaviour, including things that must be REJECTED
check(isCorrect("£1,250.50", 1250.5), "money");
check(isCorrect("34 m²", 34), "units");
check(isCorrect("452.16", 452.39), "3.14 for pi");
check(!isCorrect("460", 452.39), "reject 460 for 452.39");
check(!isCorrect("67.4", 67), "small whole numbers exact");
check(!isCorrect("75001", 75000, {exact: true}), "rounding exact");
check(isCorrect("2/4", "1/2") && !isCorrect("2/4", "1/2", {simplest: true}), "simplest form");
check(isCorrect("4 1/8", "4 1/8") && !isCorrect("33/8", "4 1/8"), "mixed number");
check(isCorrect("8.05", "08:05") && !isCorrect("08:50", "08:05"), "clock");
check(isCorrect("2h 5 mins", "2 hours 5 minutes") && !isCorrect("2.05", "2 hours 5 minutes"), "duration");
check(!isCorrect("", 0), "blank");
check(isCorrect("60 km/h", 60) && !isCorrect("17/3", 17), "units not confused with fractions");
check(mark("49/60", {a: "49/60", wrong: [{v: "49:60", m: "ratio"}]}).ok, "fraction not read as a ratio/time");

let questions = 0, wrongs = 0;
const ids = new Set();
for (const t of BANK.topics) for (const l of t.levels) {
  check(l.questions.length > 0, `no questions: ${t.name} / ${l.name}`);
  for (const q of l.questions) {
    questions++;
    check(!ids.has(q.id), "duplicate id " + q.id); ids.add(q.id);
    if (q.img) check(fs.existsSync(path.join(site, q.img.src)), "missing image " + q.img.src);
    for (const p of q.parts || [q]) {
      const where = `${t.name} / ${l.name} / ${q.id}`;
      const opts = {exact: t.exact, simplest: /simplest|simplify/i.test(q.text + (p.text || ""))};
      if (p.explain) continue;
      if (p.opts) check(p.opts.includes(String(p.a)), `answer not among options: ${where}: ${p.a}`);
      if (p.frame) {
        const made = p.frame.reduce((all, x) => all.flatMap(s => [].concat(x).map(o => s + o)), [""]);
        check(made.includes(p.a), `sentence cannot be built: ${where}: ${p.a}`);
      }
      for (const s of p.steps || []) if (s.opts) check(s.opts.includes(s.a), `step answer not among options: ${where}: ${s.a}`);
      check(mark(String(p.a), p, opts).ok, `own answer rejected: ${where}: ${p.a}`);
      for (const s of p.steps || []) check(isCorrect(String(s.a), s.a), `step answer rejected: ${where}: ${s.a}`);
      for (const w of p.wrong || []) {
        wrongs++;
        const r = mark(String(w.v), p, opts);
        check(!r.ok, `common error accepted as correct: ${where}: ${w.v} (answer ${p.a})`);
      }
    }
  }
}
// value-of-1 tables for proportion questions: built from the question text, must agree with the bank's own answer
require(path.join(site, "proportion_table.js"));
{
  const P = global.window.PROPORTION;
  const hm = s => { const m = String(s).match(/^(?:(\d+) hours?)?(?: ?(\d+) minutes?)?$/); return m ? 60 * +(m[1] || 0) + +(m[2] || 0) : null; };
  let tables = 0, skipped = 0;
  for (const t of BANK.topics) for (const l of t.levels) {
    const skill = l.base || l.name;
    if (!P.SKILLS[skill]) continue;
    for (const q of l.questions) {
      const tbl = P.tableFor(q, skill), where = `${l.name} / ${q.id}`;
      if (!tbl) {
        // only the best-value variant of Unit Conversion has no table
        check(skill === "Direct Proportion: Unit Conversion" && /best value/i.test(q.text), `no table built: ${where}: ${q.text}`);
        skipped++; continue;
      }
      tables++;
      const [r1, r2, r3] = tbl.rows;
      const final = r3[1].ans;
      if (q.dur) check(Math.abs(Math.round(final * 60) - hm(q.a)) < 1e-6, `table answer ${final} h disagrees with ${q.a}: ${where}`);
      else check(Math.abs(final - Number(q.a)) < 1e-6 * Math.max(1, Math.abs(final)), `table answer ${final} disagrees with ${q.a}: ${where}`);
      // value of 1 is consistent with the given row
      const direct = tbl.kind !== "inverse";
      const one = r2[1].ans, n1 = r1[0].v, a1 = r1[1].v;
      check(Math.abs(direct ? one * n1 - a1 : one - n1 * a1) < 1e-9, `value of 1 wrong: ${where}`);
      // the table's own answers are accepted, and a wrong one is not
      for (const row of tbl.rows) for (const c of row) if (c.ans !== undefined) check(P.agrees(String(+c.ans.toFixed(6)), c.ans), `own table answer rejected: ${where}: ${c.ans}`);
      check(!P.agrees(String(final + 1), final), `wrong table answer accepted: ${where}`);
    }
  }
  check(tables >= 100, `too few proportion tables built: ${tables}`);
  console.log(`${tables} proportion tables built, ${skipped} best-value questions without one`);
}
for (const g of GAPS) for (const [name, skills] of g.from) {
  const t = BANK.topics.find(x => x.name === name && !x.gym);
  check(t, `gap ${g.id}: no topic ${name}`);
  for (const s of skills) check(t && t.levels.some(l => l.name === s), `gap ${g.id}: no skill ${s}`);
}

let parts = 0, examples = 0, widgets = 0;
const taught = new Set();
for (const lesson of BANK.lessons) {
  for (const sec of lesson.sections) {
    parts++; examples += sec.examples.length;
    const where = `${lesson.title} / ${sec.title}`;
    check(sec.teach || sec.examples.length, "empty section: " + where);
    for (const [id, skill] of sec.refs) {
      const t = BANK.topics.find(x => x.id === id);
      check(t && t.levels.some(l => l.name === skill), `unknown skill ${skill}: ${where}`);
      taught.add(id + "|" + skill);
    }
    for (const e of sec.examples) check(e.intro, "worked example with no question: " + where);
    const text = sec.teach + sec.examples.map(e => e.intro + e.lines.join("")).join("") + sec.warnings.join("");
    check(!/\[\[|\*\*/.test(text), "unconverted markup: " + where);
    for (const m of text.matchAll(/src="([^"]+)"/g)) check(fs.existsSync(path.join(site, m[1])), "missing lesson image: " + where);
  }
}
for (const t of BANK.topics) for (const l of t.levels) for (const q of l.questions) {
  if (!q.widget) continue;
  widgets++;
  check(fs.existsSync(path.join(site, q.widget.src)), "missing widget " + q.widget.src);
}
for (const [id, x] of Object.entries(global.window.EXTRAS)) {
  const lesson = BANK.lessons.find(y => y.id === id);
  check(lesson, "extras for unknown lesson " + id);
  for (const p of x.parts) {
    const sec = lesson && (p.skill ? lesson.sections.find(y => y.refs.some(r => r[1] === p.skill)) : lesson.sections[p.section - 1]);
    check(sec, `extras for unknown skill or section ${p.skill || p.section} in ${id}`);
    check((p.predict || []).length <= (sec ? sec.examples.length : 0), "more predictions than examples: " + p.skill);
    for (const q of p.predict || []) check(q.options[q.answer] !== undefined, "bad prediction answer: " + p.skill);
  }
}
for (const [key, name] of Object.entries(global.window.SKILL_LABS)) {
  if (!global.window.SIMS[name]) { console.log(`no lab ${name}`); process.exit(1); }
  const [topic, skill] = key.includes("/") ? key.split("/") : [null, key];
  if (!BANK.topics.some(t => (!topic || t.id === topic) && t.levels.some(l => l.name === skill))) { console.log(`tool offered on unknown skill ${key}`); process.exit(1); }
}
console.log(`${BANK.lessons.length} lessons, ${parts} sections, ${examples} worked examples, ${widgets} widgets checked`);

// never-miss topics (site/never_miss.js): every topic id and skill must exist and give questions
require(path.join(site, "never_miss.js"));
const NMI = global.window.NEVER_MISS.items;
for (const [lid, names] of Object.entries(global.window.EXAM_FREQ.lessons)) {
  if (!BANK.lessons.some(l => l.id === lid)) fails.push(`exam badge: no lesson ${lid}`);
  for (const nm of names) if (!global.window.EXAM_FREQ.topics[nm]) fails.push(`exam badge: no exam topic "${nm}"`);
}
if (NMI.length < 15) fails.push(`never-miss: only ${NMI.length} topics`);
for (const item of NMI) {
  let n = 0;
  for (const [id, skills] of item.from) {
    const t = BANK.topics.find(x => x.id === id);
    if (!t) { fails.push(`never-miss "${item.name}": no topic ${id}`); continue; }
    for (const sk of skills) if (!t.levels.some(l => l.name === sk)) fails.push(`never-miss "${item.name}": no skill "${sk}" in ${id}`);
    n += t.levels.filter(l => !l.noncalc && (!skills.length || skills.includes(l.name))).reduce((a, l) => a + l.questions.length, 0);
  }
  if (n < 10) fails.push(`never-miss "${item.name}": only ${n} questions`);
}
console.log(`${questions} questions, ${wrongs} common errors, ${GAPS.length} gap areas checked`);
// answers read off a scale are marked within a tolerance
{
  const C = require("../site/check.js"), part = {a: 7.65, tol: 0.1};
  const expect = (cond, msg) => { if (!cond) fails.push("tolerance: " + msg); };
  expect(C.mark("7.6", part, {}).ok && C.mark("7.7", part, {}).ok && C.mark("7.55", part, {}).ok, "readings within the tolerance are right");
  expect(!C.mark("7.8", part, {}).ok && !C.mark("7.4", part, {}).ok && !C.mark("", part, {}).ok && !C.mark("x", part, {}).ok, "readings outside it are not");
  expect(!C.mark("7.8", {a: 7.65}, {exact: true}).ok, "no tolerance on an ordinary answer");
}
// learning outcomes: every lesson and question type link exists, and every past paper code has an outcome
{
  require("../site/outcomes_data.js");
  require("../site/outcomes.js");
  require("../site/data/papers.js");
  const {BANK, PAPERS, OUTCOMES_PAGE} = global.window;
  const used = new Set();
  let count = 0;
  for (const u of OUTCOMES_PAGE.resolve(BANK)) for (const t of u.topics) for (const o of t.outcomes) {
    count++;
    used.add(o.code);
    for (const [id, s] of o.lessons) if (!((BANK.lessons.find(l => l.id === id) || {}).sections || [])[s - 1]) fails.push(`outcome lesson ${id} ${s}`);
    for (const [id, i] of o.practice) if (!((BANK.topics.find(x => x.id === id) || {}).levels || [])[i]) fails.push(`outcome practice ${id} ${i}`);
    if (!o.practice.length) fails.push(`outcome without practice: ${o.text}`);
  }
  for (const q of Object.values(PAPERS.questions)) for (const c of q.codes) if (!used.has(c)) fails.push(`past paper code with no outcome: ${c}`);
  console.log(`${count} learning outcomes checked`);
}
require(path.join(site, "data/papers.js"));
require(path.join(site, "difficulty.js"));
for (const [paper, set] of Object.entries(global.window.DIFFICULTY.HARD)) for (const [n, parts] of Object.entries(set)) {
  const q = global.window.PAPERS.questions[`${paper}-${n}`];
  const have = q ? q.scheme.marks.map(m => m[0]) : [];
  if (!q) fails.push(`difficulty: no question ${paper}-${n}`);
  else for (const p of parts) if (!have.some(h => String(h).startsWith(p))) fails.push(`difficulty: no part ${paper}-${n}(${p})`);
}
for (const s of global.window.DIFFICULTY.SKILLS)
  if (!BANK.topics.some(t => t.levels.some(l => l.name === s))) fails.push(`difficulty: no skill ${s}`);
require(path.join(site, "exam_tips.js"));
for (const [id, tips] of Object.entries(global.window.EXAM_TIPS)) {
  const titles = ((BANK.lessons.find(l => l.id === id) || {}).sections || []).map(s => s.title);
  for (const title of Object.keys(tips)) if (!titles.includes(title)) fails.push(`exam tip with no section: ${id} / ${title}`);
}
if (fails.length) {
  console.log(`${fails.length} FAILURES`);
  console.log(fails.slice(0, 40).join("\n"));
  process.exit(1);
}
console.log("All checks passed");

