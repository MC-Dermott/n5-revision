/* "Challenging" or "Standard" tags, from the SQA course reports (2018-2026).
   A question is Challenging if the report lists it as demanding, or says most or many candidates could not do it
   (or few succeeded). Everything else is Standard. 2021 was not sat, so it has no report and no tag.
   Papers: "year-paper-question" -> the hard part(s), "" for the whole question. tests/test_site.js checks the keys. */
(function () {
  const HARD = {
    "2018-1": {5: "", 6: "", 11: "", 13: "", 14: "", 15: ""},
    "2018-2": {5: "a", 8: "d", 9: "bc", 11: "c"},
    "2019-1": {3: "b", 6: "", 7: "cd", 8: "b", 12: ""},
    "2019-2": {5: "", 7: "b", 9: "c", 10: "ab"},
    "2022-1": {3: "d", 7: "", 9: "", 10: "", 11: "", 12: ""},
    "2022-2": {2: "b", 7: "c"},
    "2023-1": {2: "", 5: "", 9: "", 12: ""},
    "2023-2": {2: "", 4: "", 5: "bc", 6: "c", 7: "de", 8: "c"},
    "2024-1": {4: "", 5: "b", 6: "", 7: "", 9: "", 10: "", 11: "ab"},
    "2024-2": {3: "", 5: "ab", 6: "", 7: "cd", 8: "b"},
    "2025-1": {3: "a", 4: "d", 6: "", 7: "a", 8: "ab", 9: ""},
    "2025-2": {1: "", 4: "ab", 5: "d", 6: "", 8: "", 9: "b", 10: "ac"},
    "2026-1": {4: "b", 6: "", 7: "", 9: "", 10: "", 12: "", 13: ""},
    "2026-2": {2: "", 3: "b", 4: "c", 5: "d", 6: "c"}
  };
  /* Exam-style practice skills that are hard on past papers (composite shapes: 2019, 2025, 2026). Some fraction
     questions are already marked one by one in the question bank. Other exam-style questions are Standard. */
  const SKILLS = ["Exam Style: The Cost of a Perimeter", "Exam Style: The Cost of an Area",
    "Exam Style: Two Fractions, Subtract from Several Items"];
  const HOT = "🔥 Challenging", OK = "Standard";
  window.DIFFICULTY = {
    HARD, SKILLS,
    paper(year, paper, n) {
      const set = HARD[`${year}-${paper}`];
      if (!set) return "";
      const parts = set[n];
      if (parts === undefined) return `<span class="pill">${OK}</span>`;
      const which = parts ? `: part ${[...parts].map(p => `(${p})`).join(" ")}` : "";
      return `<span class="pill hard">${HOT}${which}</span>`;
    },
    /* a past paper link on a topic page, e.g. "2024 Paper 1 Q11 (a, b)": only the parts listed count */
    link(label) {
      const m = /^(\d{4}) Paper (\d) Q(\d+)(?: \((.*)\))?/.exec(label), set = m && HARD[`${m[1]}-${m[2]}`];
      if (!set) return "";
      const hard = set[m[3]];
      const hot = hard !== undefined && (!hard || !m[4] || m[4].split(", ").some(p => hard.includes(p[0])));
      return hot ? `<span class="pill hard">${HOT}</span>` : `<span class="pill">${OK}</span>`;
    },
    practice(q, skill) {
      const exam = /Exam Style/.test(skill);
      if (q.ch || SKILLS.some(s => skill.startsWith(s))) return `<span class="pill hard">${HOT}</span>`;
      return exam ? `<span class="pill">${OK}</span>` : "";
    }
  };
})();
