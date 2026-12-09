(function () {
  "use strict";
  const {esc, makePin, validPin, normalisePin, buildCsv, csvObjects, LIST_COLUMNS} = window.PL;
  const $ = id => document.getElementById(id);
  let list = [];   // {class, name, pin}

  function show() {
    $("result").hidden = !list.length;
    $("table").querySelector("tbody").innerHTML = list.map(r =>
      `<tr><td>${esc(r.class)}</td><td>${esc(r.name)}</td><td><b style="letter-spacing:.15em">${esc(r.pin)}</b></td></tr>`).join("");
    $("slips").innerHTML = list.map(r =>
      `<div class="slip"><div class="who">${esc(r.name)}</div><small>${esc(r.class)}</small><div class="pin">${esc(r.pin)}</div><small>Your PIN. Keep it private.</small></div>`).join("");
  }

  $("load").addEventListener("change", async e => {
    const file = e.target.files[0];
    if (!file) return;
    const rows = csvObjects(await file.text()).filter(r => r.name && validPin(r.pin)).map(r => ({class: r.class || "", name: r.name, pin: normalisePin(r.pin)}));
    list = rows;
    if (rows.length && !$("cls").value) $("cls").value = rows[rows.length - 1].class;
    $("msg").textContent = rows.length ? `Loaded ${rows.length} pupils. Add new names below, then make PINs.` : "That file has no valid pupils. It should have the columns class, name, pin.";
    show();
  });

  $("make").addEventListener("click", () => {
    const cls = $("cls").value.trim();
    const names = $("names").value.split("\n").map(s => s.trim()).filter(Boolean);
    if (!names.length) { $("msg").textContent = "Type some names first."; return; }
    const taken = new Set(list.map(r => r.pin));
    let added = 0, skipped = 0;
    for (const name of names) {
      if (list.some(r => r.name.toLowerCase() === name.toLowerCase() && r.class === cls)) { skipped++; continue; }
      const pin = makePin(taken); taken.add(pin);
      list.push({class: cls, name, pin}); added++;
    }
    $("names").value = "";
    $("msg").textContent = `${added} new PIN${added === 1 ? "" : "s"} made` + (skipped ? `; ${skipped} name${skipped === 1 ? " was" : "s were"} already in this class, so kept the same PIN.` : ".");
    show();
  });

  $("save").addEventListener("click", () => {
    const cls = ($("cls").value.trim() || "class").replace(/[^\w -]/g, "");
    const blob = new Blob([buildCsv([LIST_COLUMNS, ...list.map(r => [r.class, r.name, r.pin])])], {type: "text/csv"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `PIN list ${cls}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $("print").addEventListener("click", () => window.print());
})();
