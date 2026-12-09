/* Shared by the live class pages and by the relay and tests (PINs, spreadsheet files, small helpers).
   Browser: window.PL.  Node: require("./plenary.js"). */
(function (root) {
  "use strict";

  // ---------------------------------------------------------------- PINs
  /* 5 characters: 4 random + 1 check. The letters and digits that look alike (0 O 1 I L 5 S B Z U V) are left out
     where they could be mistaken, so a pupil is unlikely to misread a slip. A typo is caught by the check character. */
  const ALPH = "2346789ACDEFGHJKMNPQRTWXY";          // 25 characters
  const WEIGHTS = [3, 7, 11, 13];                      // all share no factor with 25, so any single wrong character is caught
  const normalisePin = s => String(s || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
  function checkChar(four) {
    let sum = 0;
    for (let i = 0; i < 4; i++) sum += ALPH.indexOf(four[i]) * WEIGHTS[i];
    return ALPH[sum % 25];
  }
  function validPin(s) {
    const p = normalisePin(s);
    if (p.length !== 5 || [...p].some(c => ALPH.indexOf(c) < 0)) return false;
    return checkChar(p.slice(0, 4)) === p[4];
  }
  function randomInts(n, max) {
    const c = root.crypto || require("crypto").webcrypto;
    const out = [], limit = Math.floor(4294967296 / max) * max;
    const buf = new Uint32Array(1);
    while (out.length < n) { c.getRandomValues(buf); if (buf[0] < limit) out.push(buf[0] % max); }
    return out;
  }
  /* A new PIN that is not in `taken`. Always has at least one digit, so it can never spell a word. */
  function makePin(taken) {
    for (;;) {
      const four = randomInts(4, 25).map(i => ALPH[i]).join("");
      const pin = four + checkChar(four);
      if (/[0-9]/.test(pin) && !(taken && taken.has(pin))) return pin;
    }
  }

  // ---------------------------------------------------------------- spreadsheet (CSV) files
  const csvCell = v => { const s = String(v == null ? "" : v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const buildCsv = rows => "﻿" + rows.map(r => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
  function parseCsv(text) {
    const rows = []; let row = [], cell = "", quoted = false;
    text = String(text).replace(/^﻿/, "");
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c;
      } else if (c === '"') quoted = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); cell = "";
        if (row.some(x => x !== "")) rows.push(row);
        row = [];
      } else cell += c;
    }
    row.push(cell);
    if (row.some(x => x !== "")) rows.push(row);
    return rows;
  }
  /* rows as objects keyed by the header line */
  function csvObjects(text) {
    const rows = parseCsv(text);
    if (!rows.length) return [];
    const head = rows[0].map(h => h.trim().toLowerCase());
    return rows.slice(1).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] === undefined ? "" : r[i]])));
  }

  /* The columns of a results file (one row per pupil per part of the question). */
  const RESULT_COLUMNS = ["date", "class", "session", "round", "topic_id", "topic", "skill", "question", "part", "pin", "name",
    "answer", "correct", "mistake", "seconds", "attempts"];
  /* A pupil list file: class, name, pin */
  const LIST_COLUMNS = ["class", "name", "pin"];

  // ---------------------------------------------------------------- small helpers
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  /* Which of n questions a pupil gets when everyone has different numbers: the same answer every time for the same PIN. */
  function variantIndex(pin, n) {
    let h = 2166136261;
    for (const ch of String(pin)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return n > 0 ? (h >>> 0) % n : 0;
  }
  function placeholder(part) {
    const a = String(part.a);
    if (part.dur) return "e.g. 2 hours 15 minutes";
    if (/^\d{2}:\d{2}$/.test(a)) return "24-hour time, e.g. 09:05";
    if (/^\d+ \d+\/\d+$/.test(a)) return "e.g. 2 3/4";
    if (/^\d+\/\d+$/.test(a)) return "e.g. 3/4";
    return "Your answer";
  }

  /* Talking to the relay (the page's own site, /api/plenary). */
  const API = "/api/plenary";
  function api(method, params, body, base) {
    const url = (base || API) + (params ? "?" + new URLSearchParams(params) : "");
    const o = {method, headers: {Accept: "application/json"}};
    if (body) { o.headers["Content-Type"] = "application/json"; o.body = JSON.stringify(body); }
    return fetch(url, o).then(r => r.json().catch(() => ({ok: false, error: "http_" + r.status})), () => ({ok: false, error: "net"}));
  }

  /* Question text from the relay is only allowed to contain simple maths layout, never scripts or links. */
  const TAGS = new Set(["P", "B", "STRONG", "I", "EM", "SUB", "SUP", "BR", "SPAN", "UL", "OL", "LI", "TABLE", "THEAD", "TBODY", "TR", "TD", "TH", "DIV"]);
  function clean(html) {
    const doc = new DOMParser().parseFromString("<body>" + String(html) + "</body>", "text/html");
    const walk = node => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3) continue;
        if (child.nodeType !== 1 || !TAGS.has(child.tagName)) { child.remove(); continue; }
        for (const attr of [...child.attributes]) {
          if (attr.name === "class" && /^[\w -]{0,40}$/.test(attr.value)) continue;
          if ((attr.name === "colspan" || attr.name === "rowspan") && /^\d{1,2}$/.test(attr.value)) continue;
          child.removeAttribute(attr.name);
        }
        walk(child);
      }
    };
    walk(doc.body);
    return doc.body.innerHTML;
  }
  const safeImage = src => /^img\/[\w.-]{1,80}$/.test(String(src || ""));

  /* What pupils are sent for a question: the wording and the kind of answer box, never the answers. */
  const partsOf = q => q.parts || [q];
  const toVariant = q => ({
    id: q.id, text: q.text, img: q.img && safeImage(q.img.src) ? {src: q.img.src, w: q.img.w, h: q.img.h} : null,
    parts: partsOf(q).map(p => ({label: q.parts ? p.label : "", text: q.parts ? p.text : "", opts: p.opts || null, frame: p.frame || null, ph: placeholder(p)}))
  });

  const api2 = {toVariant, partsOf, ALPH, normalisePin, checkChar, validPin, makePin, buildCsv, parseCsv, csvObjects, RESULT_COLUMNS, LIST_COLUMNS,
    esc, variantIndex, placeholder, api, clean, safeImage};
  if (typeof module !== "undefined") module.exports = api2; else root.PL = api2;
})(typeof window !== "undefined" ? window : globalThis);
