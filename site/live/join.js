/* Pupil page: type the code and your PIN, then answer the question your teacher sets. Nothing is kept on this page after you leave. */
(function () {
  "use strict";
  const {esc, validPin, normalisePin, variantIndex, clean, safeImage, api} = window.PL;
  const app = document.getElementById("app");
  const LS = "n5live-";
  const store = {
    get: k => { try { return localStorage.getItem(LS + k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(LS + k, v); } catch (e) { /* private mode */ } },
    del: k => { try { localStorage.removeItem(LS + k); } catch (e) { /* ignore */ } }
  };
  let dev = store.get("dev");
  if (!dev) {
    dev = "d" + [...crypto.getRandomValues(new Uint8Array(12))].map(b => (b % 36).toString(36)).join("");
    store.set("dev", dev);
  }

  let S = {code: (location.hash.replace(/\D/g, "").slice(0, 6)), pin: store.get("pin") || "", joined: false, round: 0, shownAt: 0, sent: false, ended: false};
  let timer = null;

  function joinForm(msg) {
    clearTimeout(timer); S.waiting = false;
    app.innerHTML = `<div class="card stack" style="max-width:420px;margin:0 auto">
      <h1 style="margin:0">Join your class</h1>
      <div><label class="field" for="code">Class code (6 numbers)</label>
        <input type="text" id="code" inputmode="numeric" maxlength="6" autocomplete="off" value="${esc(S.code)}" style="width:9em;font-size:24px;letter-spacing:.15em;text-align:center"></div>
      <div><label class="field" for="pin">Your PIN (5 letters and numbers)</label>
        <input type="text" id="pin" class="pinbox" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(S.pin)}"></div>
      <div class="fb bad" id="msg" ${msg ? "" : "hidden"}>${esc(msg || "")}</div>
      <div class="row"><button class="btn primary" id="go" type="button">Join</button></div>
      <p class="small soft">Your teacher gave you a PIN. It is private, so do not share it. Use your own, not a friend's.</p></div>`;
    const go = async () => {
      S.code = document.getElementById("code").value.replace(/\D/g, "");
      S.pin = normalisePin(document.getElementById("pin").value);
      const bad = m => { document.getElementById("msg").hidden = false; document.getElementById("msg").textContent = m; };
      if (!/^\d{6}$/.test(S.code)) return bad("The class code is 6 numbers.");
      if (!validPin(S.pin)) return bad("That PIN doesn't look right. Check it and try again.");
      const j = await api("POST", null, {op: "join", c: S.code, p: S.pin, d: dev});
      if (!j.ok) return bad(j.error === "missing" ? "That class code isn't running. Check it with your teacher." : j.error === "net" ? "Can't connect. Check your wifi." : "Couldn't join (" + j.error + ").");
      store.set("pin", S.pin);
      S.joined = true; S.ended = false; history.replaceState(null, "", "#" + S.code);
      take(j); poll();
    };
    document.getElementById("go").addEventListener("click", go);
    app.querySelectorAll("input").forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") go(); }));
    const pin = document.getElementById("pin");
    pin.addEventListener("input", () => { pin.value = pin.value.toUpperCase(); });
  }

  function wait() {
    app.innerHTML = `<div class="card stack" style="max-width:520px;margin:0 auto;text-align:center">
      <h1 style="margin:0">You're in</h1>
      <p class="soft" style="font-size:18px">Waiting for your teacher to set a question…</p>
      <p class="small soft">PIN <b style="letter-spacing:.15em">${esc(S.pin)}</b> · class ${esc(S.code)}</p>
      <div class="row" style="justify-content:center"><button class="btn" id="notme" type="button">This isn't my PIN</button></div></div>`;
    document.getElementById("notme").addEventListener("click", () => { store.del("pin"); S.pin = ""; S.joined = false; joinForm(); });
  }

  /* the answer boxes for one question's parts */
  function partsHtml(v) {
    return v.parts.map((p, i) => {
      const id = "p" + i;
      let input;
      if (p.frame) {
        input = `<div class="frame">` + p.frame.map((piece, k) => typeof piece === "string" ? esc(piece) :
          `<select data-k="${k}" aria-label="Choice"><option value="">choose…</option>${piece.map(o => `<option>${esc(o)}</option>`).join("")}</select>`).join("") + `</div>`;
      } else if (p.opts) {
        input = `<div class="answer" style="display:grid">${p.opts.map(o => `<label class="opt"><input type="radio" name="${id}" value="${esc(o)}"> <span>${esc(o)}</span></label>`).join("")}</div>`;
      } else {
        input = `<div class="answer"><input type="text" id="${id}" placeholder="${esc(p.ph || "Your answer")}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer"></div>`;
      }
      return `<div data-part="${i}" style="margin-top:14px">${p.label ? `<b>${esc(p.label)}</b> ` : ""}${clean(p.text || "")}${input}</div>`;
    }).join("");
  }
  const questionHtml = v => `<div>${clean(v.text)}</div>` +
    (v.img && safeImage(v.img.src) ? `<img src="../${esc(v.img.src)}" alt="Diagram for this question" style="max-width:100%;height:auto">` : "") + partsHtml(v);

  /* what the pupil has typed or chosen, one string per part ("" if nothing) */
  function readParts(v) {
    return v.parts.map((p, i) => {
      const box = app.querySelector(`[data-part="${i}"]`);
      if (p.frame) {
        const sel = [...box.querySelectorAll("select")];
        if (sel.some(x => !x.value)) return "";
        let n = 0; return p.frame.map(piece => typeof piece === "string" ? piece : sel[n++].value).join("");
      }
      if (p.opts) { const r = box.querySelector("input:checked"); return r ? r.value : ""; }
      return box.querySelector("input[type=text]").value.trim();
    });
  }
  /* put earlier answers back when a pupil returns to a question */
  function fillParts(v, a) {
    v.parts.forEach((p, i) => {
      const box = app.querySelector(`[data-part="${i}"]`), val = (a || [])[i];
      if (!val) return;
      if (p.frame) {
        const lists = p.frame.filter(x => typeof x !== "string");
        const combos = lists.reduce((all, list) => all.flatMap(c => list.map(o => [...c, o])), [[]]);
        const hit = combos.find(c => { let n = 0; return p.frame.map(x => typeof x === "string" ? x : c[n++]).join("") === val; });
        if (hit) [...box.querySelectorAll("select")].forEach((x, k) => { x.value = hit[k]; });
      } else if (p.opts) { const r = [...box.querySelectorAll("input[type=radio]")].find(x => x.value === val); if (r) r.checked = true; }
      else box.querySelector("input[type=text]").value = val;
    });
  }

  function question(round) {
    if (round.items) return quiz(round);
    const vs = round.variants, v = vs[variantIndex(S.pin, vs.length)];
    S.shownAt = Date.now(); S.sent = false;
    app.innerHTML = `<div class="card stack pupilq" style="max-width:640px;margin:0 auto">
      <div class="small soft">Question ${S.round} · PIN <b style="letter-spacing:.12em">${esc(S.pin)}</b></div>
      ${questionHtml(v)}
      <div class="fb good" id="sent" hidden>Sent. You can change your answer and send again until the next question.</div>
      <div class="fb bad" id="err" hidden></div>
      <div class="row"><button class="btn primary" id="send" type="button" style="font-size:18px;padding:10px 26px">Send my answer</button></div></div>`;
    document.getElementById("send").addEventListener("click", async () => {
      const a = readParts(v), err = document.getElementById("err");
      err.hidden = true;
      if (a.every(x => x === "")) { err.hidden = false; err.textContent = "Type or choose an answer first."; return; }
      const j = await api("POST", null, {op: "answer", c: S.code, p: S.pin, d: dev, r: S.round, q: v.id, a, ms: S.sent ? 0 : Date.now() - S.shownAt});
      if (j.ok) { S.sent = true; document.getElementById("sent").hidden = false; document.getElementById("send").textContent = "Send again"; take(j, true); return; }
      err.hidden = false;
      if (j.error === "round") { err.textContent = "Your teacher has moved on to the next question."; poll(); }
      else if (j.error === "net") err.textContent = "Couldn't send. Check your wifi and press Send again. Your answer is still here.";
      else err.textContent = "Couldn't send (" + j.error + ").";
    });
  }

  /* A quiz: the questions one at a time, then one Send at the end. */
  function quiz(round) {
    const items = round.items.map((it, i) => it.variants[variantIndex(S.pin + ":" + i, it.variants.length)]);
    const n = items.length, Q = {i: 0, a: items.map(() => null), ms: items.map(() => 0), at: Date.now(), sent: 0};
    const leave = () => { Q.ms[Q.i] += Date.now() - Q.at; Q.at = Date.now(); };
    const answered = k => Q.a[k] && Q.a[k].some(x => x !== "");

    function show(i) {
      Q.i = i; Q.at = Date.now();
      const v = items[i];
      app.innerHTML = `<div class="card stack pupilq" style="max-width:640px;margin:0 auto">
        <div class="small soft">${esc(typeof round.label === "string" ? round.label.slice(0, 40) : "Quiz")} · question ${i + 1} of ${n} · PIN <b style="letter-spacing:.12em">${esc(S.pin)}</b></div>
        <div class="row" aria-hidden="true">${items.map((_, k) => `<span style="width:${100 / n - 2}%;height:6px;border-radius:3px;background:${k === i ? "var(--accent)" : answered(k) ? "var(--good)" : "var(--line)"}"></span>`).join("")}</div>
        ${questionHtml(v)}
        <div class="row" style="justify-content:space-between">
          <button class="btn" id="back" type="button" ${i === 0 ? "disabled" : ""}>Back</button>
          <button class="btn primary" id="next" type="button" style="padding:10px 26px;font-size:17px">${i === n - 1 ? "Finish" : "Next"}</button></div></div>`;
      fillParts(v, Q.a[i]);
      document.getElementById("back").addEventListener("click", () => { Q.a[i] = readParts(v); leave(); show(i - 1); });
      document.getElementById("next").addEventListener("click", () => { Q.a[i] = readParts(v); leave(); i === n - 1 ? finish() : show(i + 1); });
    }

    function finish(msg, kind) {
      const blank = items.map((_, k) => k).filter(k => !answered(k));
      app.innerHTML = `<div class="card stack pupilq" style="max-width:640px;margin:0 auto">
        <h1 style="margin:0">Ready to send?</h1>
        <div>${items.map((_, k) => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>Question ${k + 1}</span><span class="${answered(k) ? "ok" : "no"}">${answered(k) ? "answered ✓" : "not answered"}</span>
          <button class="btn" data-go="${k}" type="button" style="margin-left:auto;padding:2px 14px">${answered(k) ? "Change" : "Answer it"}</button></div>`).join("")}</div>
        ${blank.length ? `<div class="fb warn">${blank.length === 1 ? "1 question is" : blank.length + " questions are"} not answered. You can still send.</div>` : ""}
        ${msg ? `<div class="fb ${kind || "good"}">${esc(msg)}</div>` : ""}
        <div class="row"><button class="btn primary" id="sendall" type="button" style="font-size:18px;padding:10px 26px">${Q.sent ? "Send again" : "Send my answers"}</button></div></div>`;
      app.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => show(+b.dataset.go)));
      document.getElementById("sendall").addEventListener("click", async () => {
        const btn = document.getElementById("sendall"); btn.disabled = true;
        let sent = 0, failed = null;
        for (let k = 0; k < n && !failed; k++) {
          if (!answered(k)) continue;
          const j = await api("POST", null, {op: "answer", c: S.code, p: S.pin, d: dev, r: S.round, q: items[k].id, a: Q.a[k], ms: Q.sent ? 0 : Q.ms[k]});
          if (j.ok) sent++; else failed = j.error;
        }
        if (!failed) { Q.sent = sent; take({ok: true, r: S.round}, true); return finish(`Sent ${sent} answer${sent === 1 ? "" : "s"}. You can change any answer and send again until your teacher moves on.`); }
        if (failed === "round") { poll(); return finish("Your teacher has moved on.", "bad"); }
        finish(failed === "net" ? "Couldn't send. Check your wifi and press Send again. Your answers are still here." : "Couldn't send (" + failed + ").", "bad");
      });
    }
    show(0);
  }

  /* what the relay says the current question is */
  function take(j, quiet) {
    if (!j.ok) return;
    if (j.r && j.r !== S.round && j.round) {
      if (quiet) return;                 // a reply to our own answer never replaces what the pupil is looking at
      S.round = j.r; question(j.round);
    } else if (!j.r && !S.round && !S.waiting) { S.waiting = true; wait(); }
  }

  async function poll() {
    clearTimeout(timer);
    if (!S.joined) return;
    if (!document.hidden) {
      const j = await api("GET", {c: S.code});
      if (!j.ok && j.error === "missing" && (S.lostAt = S.lostAt || Date.now()) && Date.now() - S.lostAt < 20000) {
        timer = setTimeout(poll, 3000);        // the teacher's page may be putting the session back; wait a little before saying it's over
        return;
      }
      if (j.ok) S.lostAt = 0;
      if (!j.ok && j.error === "missing") {
        S.ended = true;
        app.innerHTML = `<div class="card" style="max-width:520px;margin:0 auto;text-align:center"><h1>All done</h1><p class="soft">This class question has finished. You can close this page.</p></div>`;
        return;
      }
      if (j.ok) take(j);
    }
    timer = setTimeout(poll, document.hidden ? 8000 : 2500);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && S.joined) poll(); });

  window.addEventListener("hashchange", () => location.reload());   // a different code was opened
  joinForm();
})();
