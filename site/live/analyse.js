/* The sums behind the tracking page. Plain functions on rows: {date, cls, topicId, topic, skill, pin, name, ok (true/false), mistake}.
   A "lesson" is a date. Browser: window.ANALYSE.  Node: require("./analyse.js"). */
(function (root) {
  "use strict";

  const pct = (ok, n) => (n ? Math.round(100 * ok / n) : null);

  function weekStart(date) {
    const t = new Date(date + "T00:00:00Z");
    t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7));
    return t.toISOString().slice(0, 10);
  }
  /* which column a row belongs in: each lesson, each week (Monday), or each month */
  const periodOf = (date, mode) => mode === "week" ? weekStart(date) : mode === "month" ? date.slice(0, 7) : date;

  const bump = (cell, ok) => { cell.n++; if (ok) cell.ok++; };

  /* Is the latest column clearly better or worse than everything before it? (needs 3+ answers each side) */
  function trend(cells, periods) {
    const used = periods.filter(p => cells[p] && cells[p].n);
    if (used.length < 2) return null;
    const last = cells[used[used.length - 1]];
    const before = used.slice(0, -1).reduce((a, p) => ({n: a.n + cells[p].n, ok: a.ok + cells[p].ok}), {n: 0, ok: 0});
    if (last.n < 3 || before.n < 3) return null;
    const diff = pct(last.ok, last.n) - pct(before.ok, before.n);
    return diff >= 10 ? "up" : diff <= -10 ? "down" : "flat";
  }

  /* The class by topic (and, inside each topic, by question type), one column per lesson/week/month. Hardest first. */
  function classTable(rows, mode) {
    const periods = [...new Set(rows.map(r => periodOf(r.date, mode)))].sort();
    const topics = new Map();
    for (const r of rows) {
      const p = periodOf(r.date, mode);
      let t = topics.get(r.topicId);
      if (!t) topics.set(r.topicId, t = {id: r.topicId, name: r.topic, n: 0, ok: 0, cells: {}, skills: new Map(), pins: new Set()});
      let s = t.skills.get(r.skill);
      if (!s) t.skills.set(r.skill, s = {name: r.skill, n: 0, ok: 0, cells: {}, mistakes: new Map(), pins: new Set()});
      for (const x of [t, s]) { bump(x, r.ok); bump(x.cells[p] || (x.cells[p] = {n: 0, ok: 0}), r.ok); x.pins.add(r.pin); }
      if (!r.ok && r.mistake) s.mistakes.set(r.mistake, (s.mistakes.get(r.mistake) || 0) + 1);
    }
    const finish = x => Object.assign(x, {pct: pct(x.ok, x.n), trend: trend(x.cells, periods), pupils: x.pins.size});
    const list = [...topics.values()].map(t => {
      finish(t);
      t.skills = [...t.skills.values()].map(finish).sort((a, b) => a.pct - b.pct || b.n - a.n);
      return t;
    }).sort((a, b) => a.pct - b.pct || b.n - a.n);
    return {periods, topics: list};
  }

  /* One pupil's topics and question types, with how many separate lessons went badly.
     A lesson went badly for an item when under half of that pupil's answers on it that day were right.
     "Frequent" = at least 2 bad lessons AND at least half of the lessons where it came up. */
  function pupilTable(rows, opts = {}) {
    const line = opts.line || 50;
    const pupils = new Map();
    const note = (item, date, ok) => {
      item.n++; if (ok) item.ok++;
      const day = item.days[date] || (item.days[date] = {n: 0, ok: 0});
      bump(day, ok);
    };
    for (const r of rows) {
      let p = pupils.get(r.pin);
      if (!p) pupils.set(r.pin, p = {pin: r.pin, name: "", n: 0, ok: 0, topics: new Map(), skills: new Map(), dates: new Set()});
      if (r.name) p.name = r.name;
      p.n++; if (r.ok) p.ok++; p.dates.add(r.date);
      let t = p.topics.get(r.topicId);
      if (!t) p.topics.set(r.topicId, t = {id: r.topicId, name: r.topic, n: 0, ok: 0, days: {}});
      const key = r.topicId + "|" + r.skill;
      let s = p.skills.get(key);
      if (!s) p.skills.set(key, s = {id: r.topicId, topic: r.topic, name: r.skill, n: 0, ok: 0, days: {}});
      note(t, r.date, r.ok); note(s, r.date, r.ok);
    }
    const judge = item => {
      const days = Object.values(item.days);
      item.pct = pct(item.ok, item.n);
      item.lessons = days.length;
      item.badLessons = days.filter(d => pct(d.ok, d.n) < line).length;
      item.frequent = item.badLessons >= 2 && item.badLessons / item.lessons >= 0.5;
      item.once = !item.frequent && item.badLessons === 1 && item.n >= 1 && item.pct < line;
      return item;
    };
    const order = (a, b) => (b.frequent - a.frequent) || (a.pct - b.pct) || (b.n - a.n);
    return [...pupils.values()].map(p => Object.assign(p, {
      pct: pct(p.ok, p.n), lessons: p.dates.size,
      topics: [...p.topics.values()].map(judge).sort(order),
      skills: [...p.skills.values()].map(judge).sort(order)
    })).sort((a, b) => a.pct - b.pct || b.n - a.n);
  }

  /* A quiz of up to n question types for the class: the ones it is getting wrong most, counting the two latest lessons double,
     with a little help for types with few answers (so one bad answer does not outrank a pattern), and at most perTopic per topic. */
  function suggestQuiz(rows, opts = {}) {
    const n = opts.n || 5, perTopic = opts.perTopic || 2;
    const dates = [...new Set(rows.map(r => r.date))].sort();
    const recent = new Set(dates.slice(-2));
    const skills = new Map();
    for (const r of rows) {
      const key = r.topicId + "|" + r.skill;
      const s = skills.get(key) || skills.set(key, {topicId: r.topicId, topic: r.topic, skill: r.skill, n: 0, ok: 0, w: 0, wrong: 0, pins: new Set()}).get(key);
      const weight = recent.has(r.date) ? 2 : 1;
      s.n++; s.w += weight; if (r.ok) s.ok++; else s.wrong += weight;
      s.pins.add(r.pin);
    }
    const scored = [...skills.values()].map(s => Object.assign(s, {
      score: (s.wrong + 1) / (s.w + 2), pct: pct(s.ok, s.n),
      why: `${pct(s.ok, s.n)}% right over ${s.n} answer${s.n === 1 ? "" : "s"} from ${s.pins.size} pupil${s.pins.size === 1 ? "" : "s"}`
    })).sort((a, b) => b.score - a.score || b.n - a.n);
    const out = [], used = {};
    for (const s of scored) {
      if (out.length >= n) break;
      if ((used[s.topicId] || 0) >= perTopic || s.pct >= 90) continue;
      used[s.topicId] = (used[s.topicId] || 0) + 1;
      out.push({topicId: s.topicId, topic: s.topic, skill: s.skill, pct: s.pct, n: s.n, why: s.why});
    }
    return out;
  }

  /* A 5-a-day from the Skill Gym. `pool` lists every Skill Gym question type as {topicId, topic, skill}, in the order to offer new ones.
     First the types this class gets wrong most (as in a suggested quiz, but only Skill Gym ones), then types never tried, then types
     that are above 90% but were practised longest ago, so the five is always full and nothing mastered is dropped for good. */
  function suggestFive(rows, pool, opts = {}) {
    const n = opts.n || 5, ids = new Set(pool.map(p => p.topicId));
    const mine = rows.filter(r => ids.has(r.topicId));
    const out = suggestQuiz(mine, {n, perTopic: 2}).map(x => Object.assign({kind: "weak"}, x));
    const key = x => x.topicId + "|" + x.skill, have = new Set(out.map(key));
    const last = new Map(), seen = new Set();
    for (const r of mine) { const k = r.topicId + "|" + r.skill; seen.add(k); if (!last.has(k) || r.date > last.get(k)) last.set(k, r.date); }
    const perTopic = () => out.reduce((m, x) => (m[x.topicId] = (m[x.topicId] || 0) + 1, m), {});
    const add = (items, kind, why) => {
      for (const p of items) {
        if (out.length >= n) return;
        if (have.has(key(p)) || (perTopic()[p.topicId] || 0) >= 2) continue;
        have.add(key(p)); out.push({topicId: p.topicId, topic: p.topic, skill: p.skill, kind, why: why(p)});
      }
    };
    add(pool.filter(p => !seen.has(key(p))), "new", () => "Not tried yet in these results");
    add(pool.filter(p => seen.has(key(p))).sort((a, b) => last.get(key(a)) < last.get(key(b)) ? -1 : 1), "keep", p => "Doing well, last practised " + last.get(key(p)));
    if (out.length < n) {                                // a very small pool: allow a third from one topic
      for (const p of pool) { if (out.length >= n) break; if (!have.has(key(p))) { have.add(key(p)); out.push({topicId: p.topicId, topic: p.topic, skill: p.skill, kind: "new", why: "To make up five"}); } }
    }
    return out.slice(0, n);
  }

  const api = {pct, weekStart, periodOf, trend, classTable, pupilTable, suggestQuiz, suggestFive};
  if (typeof module !== "undefined") module.exports = api; else root.ANALYSE = api;
})(typeof window !== "undefined" ? window : globalThis);
