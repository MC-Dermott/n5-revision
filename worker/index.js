/* Cloudflare Worker version of the live class relay (same API as relay/server.js).
   One Durable Object per class code holds that session IN MEMORY ONLY: nothing is ever written to storage.
   The teacher's key is not stored either: it is HMAC(KEY_SECRET, code), so the Worker can check it without remembering anything,
   and the teacher's page can rebuild a session that Cloudflare dropped from memory (the "restore" step).
   Secrets (set with `wrangler secret put`): PASSCODE (needed to start a session), KEY_SECRET (any long random text). */
import PL from "../site/live/plenary.js";

const DAY = 24 * 3600e3, MAX_BODY = 400e3, MAX_INBOX = 5000;
const text = (v, n) => typeof v === "string" && v.length <= n;
const json = (body, status = 200) => new Response(JSON.stringify(body), {status, headers: {"Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store"}});
const enc = new TextEncoder();

async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), {name: "HMAC", hash: "SHA-256"}, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
const b64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const keyFor = async (env, code) => b64url((await hmac(env.KEY_SECRET, "key:" + code)).slice(0, 16));
async function same(a, b) {                       // compare two strings without revealing where they differ
  const x = await hmac("compare", String(a)), y = await hmac("compare", String(b));
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}
const keyOk = async (env, code, k) => typeof k === "string" && k.length < 64 && await same(k, await keyFor(env, code));

// ---- light throttling per connecting address (per Worker instance; the passcode and session caps are the real protection)
const seen = new Map();
function throttle(ip, kind, limit, windowMs) {
  const now = Date.now(), id = kind + ip;
  let e = seen.get(id);
  if (!e || now - e.t > windowMs) { e = {t: now, n: 0}; seen.set(id, e); }
  if (seen.size > 5000) for (const [k, v] of seen) if (now - v.t > windowMs) seen.delete(k);
  return ++e.n > limit;
}

export class Session {
  constructor(state, env) { this.s = null; }
  async fetch(req) {
    const b = await req.json();
    const now = Date.now();
    if (this.s && now - this.s.created > DAY) this.s = null;
    const s = this.s;
    const view = () => ({r: s.round, round: s.payload, title: s.title});
    switch (b.op) {
      case "create": {
        if (s) return json({ok: false, error: "exists"});
        this.s = {created: now, title: text(b.title, 120) ? b.title : "", round: 0, payload: null, inbox: []};
        return json({ok: true});
      }
      case "restore": {                             // the teacher's page puts back what was lost
        if (s) return json({ok: true, restored: false});
        this.s = {created: now, title: text(b.title, 120) ? b.title : "", round: b.r, payload: b.round, inbox: []};
        return json({ok: true, restored: true});
      }
      case "get": return s ? json(Object.assign({ok: true}, view())) : json({ok: false, error: "missing"});
      case "collect": {
        if (!s) return json({ok: false, error: "missing"});
        const items = s.inbox; s.inbox = [];
        return json({ok: true, items, r: s.round});
      }
      case "round": {
        if (!s) return json({ok: false, error: "missing"});
        s.round += 1; s.payload = b.round;
        return json({ok: true, r: s.round});
      }
      case "join": case "answer": {
        if (!s) return json({ok: false, error: "missing"});
        if (s.inbox.length >= MAX_INBOX) return json({ok: false, error: "busy"});
        if (b.op === "join") s.inbox.push({t: "join", p: b.p, d: b.d, at: now});
        else {
          if (b.r !== s.round) return json({ok: false, error: "round", r: s.round});
          s.inbox.push({t: "answer", p: b.p, d: b.d, r: s.round, q: b.q, a: b.a,
            ms: Number.isFinite(b.ms) ? Math.max(0, Math.min(3600e3, Math.round(b.ms))) : 0, at: now});
        }
        return json(Object.assign({ok: true}, view()));
      }
      case "end": this.s = null; return json({ok: true});
      default: return json({ok: false, error: "bad"});
    }
  }
}

async function api(request, env, url) {
  if (!env.KEY_SECRET || String(env.KEY_SECRET).length < 16) return json({ok: false, error: "setup"}, 500);
  const ip = request.headers.get("CF-Connecting-IP") || "?";
  const ask = (code, msg) => env.SESSION.get(env.SESSION.idFromName(code)).fetch("https://session/", {method: "POST", body: JSON.stringify(msg)});
  const relay = async (code, msg) => new Response((await ask(code, msg)).body, {headers: {"Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store"}});
  const codeOk = c => typeof c === "string" && /^\d{6}$/.test(c);

  if (request.method === "GET") {
    const c = url.searchParams.get("c");
    if (!codeOk(c)) return json({ok: false, error: "missing"});
    if (url.searchParams.has("k")) {
      if (!(await keyOk(env, c, url.searchParams.get("k")))) return json({ok: false, error: "missing"});
      return relay(c, {op: "collect"});
    }
    const res = await ask(c, {op: "get"});
    const j = await res.json();
    if (!j.ok && throttle(ip, "miss", 60, 60e3)) return json({ok: false, error: "slow"}, 429);   // someone guessing codes
    return json(j);
  }
  if (request.method !== "POST") return json({ok: false, error: "bad"}, 405);
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ok: false, error: "bad"}, 413);
  let b; try { b = JSON.parse(raw); } catch (e) { return json({ok: false, error: "bad"}, 400); }
  if (!b || typeof b !== "object") return json({ok: false, error: "bad"});

  if (b.op === "new") {
    if (throttle(ip, "new", 20, 10 * 60e3)) return json({ok: false, error: "slow"}, 429);
    if (env.PASSCODE && !(await same(b.pass || "", env.PASSCODE))) {
      if (throttle(ip, "pass", 10, 10 * 60e3)) return json({ok: false, error: "slow"}, 429);   // someone guessing the passcode
      return json({ok: false, error: "passcode"});
    }
    for (let i = 0; i < 8; i++) {
      const code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
      const made = await (await ask(code, {op: "create", title: b.title})).json();
      if (made.ok) return json({ok: true, code, key: await keyFor(env, code)});
    }
    return json({ok: false, error: "busy"});
  }
  if (!codeOk(b.c)) return json({ok: false, error: "missing"});

  switch (b.op) {
    case "round": {
      if (!(await keyOk(env, b.c, b.k))) return json({ok: false, error: "missing"});
      const rd = b.round;
      const lists = rd && typeof rd === "object" ? (Array.isArray(rd.items) ? rd.items.map(i => i && i.variants) : [rd.variants]) : null;
      if (!lists || !lists.length || lists.length > 10 || lists.some(v => !Array.isArray(v) || !v.length || v.length > 40)) return json({ok: false, error: "bad"});
      return relay(b.c, {op: "round", round: rd});
    }
    case "restore": {
      if (!(await keyOk(env, b.c, b.k))) return json({ok: false, error: "missing"});
      const rd = b.round;
      const lists = rd && typeof rd === "object" ? (Array.isArray(rd.items) ? rd.items.map(i => i && i.variants) : [rd.variants]) : null;
      if (!Number.isInteger(b.r) || b.r < 1 || b.r > 1e6 || !lists || !lists.length || lists.length > 10 || lists.some(v => !Array.isArray(v) || !v.length || v.length > 40)) return json({ok: false, error: "bad"});
      return relay(b.c, {op: "restore", r: b.r, round: rd, title: b.title});
    }
    case "end":
      if (!(await keyOk(env, b.c, b.k))) return json({ok: false, error: "missing"});
      return relay(b.c, {op: "end"});
    case "join": case "answer": {
      if (!PL.validPin(b.p) || PL.normalisePin(b.p) !== b.p) return json({ok: false, error: "pin"});
      if (!/^[\w-]{6,40}$/.test(String(b.d || ""))) return json({ok: false, error: "bad"});
      if (b.op === "answer" && (!text(b.q, 200) || !Array.isArray(b.a) || b.a.length > 12 || !b.a.every(x => text(x, 200)))) return json({ok: false, error: "bad"});
      return relay(b.c, {op: b.op, p: b.p, d: b.d, r: b.r, q: b.q, a: b.a, ms: b.ms});
    }
    default: return json({ok: false, error: "bad"});
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/plenary") return api(request, env, url);
    return env.ASSETS.fetch(request);
  }
};
