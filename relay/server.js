/* The relay for live class questions: passes answers from pupils to the teacher's page and keeps nothing on disk.
   Everything is held in memory; a teacher's page collecting answers removes them from here. A session is deleted when the
   teacher ends it, after 24 hours, or when this program stops.
   Run on your Mac:   node relay/server.js        (then open http://localhost:8530/live/teach.html)
   Phones on the same Wi-Fi:   LAN=1 node relay/server.js
   The same API will run as a Cloudflare script later; see README. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const PL = require("../site/live/plenary.js");

const DAY = 24 * 3600e3, MAX_BODY = 400e3, MAX_INBOX = 5000, MAX_SESSIONS = 200;
const MIME = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json", ".csv": "text/csv"};

function createRelay(opts = {}) {
  const siteDir = path.resolve(opts.siteDir || path.join(__dirname, "..", "site"));
  const sessions = new Map();
  const now = () => Date.now();
  const randomCode = () => String(100000 + crypto.randomInt(900000));
  const randomKey = () => crypto.randomBytes(12).toString("base64url");

  const sweep = () => { for (const [c, s] of sessions) if (now() - s.created > DAY) sessions.delete(c); };
  const sweeper = setInterval(sweep, 10 * 60e3); sweeper.unref();

  const send = (res, status, body) => {
    res.writeHead(status, {"Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store"});
    res.end(JSON.stringify(body));
  };
  const text = (v, n) => typeof v === "string" && v.length <= n;
  const keyOk = (s, k) => typeof k === "string" && k.length === s.key.length && crypto.timingSafeEqual(Buffer.from(k), Buffer.from(s.key));
  const roundView = s => ({r: s.round, round: s.payload, title: s.title});

  function api(method, query, body) {
    sweep();
    if (method === "GET") {
      const s = sessions.get(query.get("c"));
      if (!s) return {ok: false, error: "missing"};
      if (query.has("k")) {                                   // the teacher collecting what has arrived
        if (!keyOk(s, query.get("k"))) return {ok: false, error: "missing"};
        const items = s.inbox; s.inbox = [];
        return {ok: true, items, r: s.round};
      }
      return Object.assign({ok: true}, roundView(s));          // a pupil asking what the question is
    }
    if (method !== "POST" || !body || typeof body !== "object") return {ok: false, error: "bad"};
    const s = sessions.get(body.c);
    switch (body.op) {
      case "new": {
        if (sessions.size >= MAX_SESSIONS) return {ok: false, error: "busy"};
        let code; do code = randomCode(); while (sessions.has(code));
        const session = {code, key: randomKey(), created: now(), title: text(body.title, 120) ? body.title : "", round: 0, payload: null, inbox: []};
        sessions.set(code, session);
        return {ok: true, code, key: session.key};
      }
      case "round": {
        if (!s || !keyOk(s, body.k)) return {ok: false, error: "missing"};
        const rd = body.round;
        // one question ({variants}) or a quiz of up to 10 questions ({items: [{variants}, ...]})
        const lists = rd && typeof rd === "object" ? (Array.isArray(rd.items) ? rd.items.map(i => i && i.variants) : [rd.variants]) : null;
        if (!lists || !lists.length || lists.length > 10 || lists.some(v => !Array.isArray(v) || !v.length || v.length > 40)) return {ok: false, error: "bad"};
        s.round += 1;
        s.payload = body.round;
        return {ok: true, r: s.round};
      }
      case "join": case "answer": {
        if (!s) return {ok: false, error: "missing"};
        if (!PL.validPin(body.p) || PL.normalisePin(body.p) !== body.p) return {ok: false, error: "pin"};
        if (!/^[\w-]{6,40}$/.test(String(body.d || ""))) return {ok: false, error: "bad"};
        if (s.inbox.length >= MAX_INBOX) return {ok: false, error: "busy"};
        if (body.op === "join") {
          s.inbox.push({t: "join", p: body.p, d: body.d, at: now()});
        } else {
          if (body.r !== s.round) return {ok: false, error: "round", r: s.round};
          if (!text(body.q, 200) || !Array.isArray(body.a) || body.a.length > 12 || !body.a.every(x => text(x, 200))) return {ok: false, error: "bad"};
          s.inbox.push({t: "answer", p: body.p, d: body.d, r: s.round, q: body.q, a: body.a,
            ms: Number.isFinite(body.ms) ? Math.max(0, Math.min(3600e3, Math.round(body.ms))) : 0, at: now()});
        }
        return Object.assign({ok: true}, roundView(s));
      }
      case "end": {
        if (!s || !keyOk(s, body.k)) return {ok: false, error: "missing"};
        sessions.delete(s.code);
        return {ok: true};
      }
      default: return {ok: false, error: "bad"};
    }
  }

  function serveFile(req, res, pathname) {
    let rel = decodeURIComponent(pathname);
    if (rel.endsWith("/")) rel += "index.html";
    const file = path.resolve(siteDir, "." + rel);
    if (file !== siteDir && !file.startsWith(siteDir + path.sep)) { res.writeHead(403); return res.end("No"); }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404, {"Content-Type": "text/plain"}); return res.end("Not found"); }
      res.writeHead(200, {"Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache"});
      res.end(data);
    });
  }

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    if (url.pathname !== "/api/plenary") return serveFile(req, res, url.pathname);
    if (req.method === "GET") return send(res, 200, api("GET", url.searchParams));
    let size = 0; const chunks = [];
    req.on("data", c => { size += c.length; if (size > MAX_BODY) { req.destroy(); } else chunks.push(c); });
    req.on("end", () => {
      let body = null;
      try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch (e) { return send(res, 400, {ok: false, error: "bad"}); }
      send(res, 200, api("POST", url.searchParams, body));
    });
  });
  return {server, sessions, api};
}

module.exports = {createRelay};

if (require.main === module) {
  const port = +process.env.PORT || 8530, host = process.env.LAN ? "0.0.0.0" : "127.0.0.1";
  createRelay().server.listen(port, host, () => {
    console.log(`Live class relay on http://${host === "0.0.0.0" ? "<this computer's address>" : "localhost"}:${port}/live/teach.html`);
    console.log("Answers are held in memory only and disappear when you stop this.");
  });
}
