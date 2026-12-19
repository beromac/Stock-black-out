"use strict";

const KEY = "stock-survie-v1";
const DEFAULTS = { adults: 5, children: 0, dogs: 0, dogSize: "M", days: 30, cf: 0.6 };

let S = load();
const view = { search: "", hideDone: false, closed: {} };

function load() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY));
  } catch (e) {}
  return Object.assign({}, DEFAULTS, saved || {}, { items: (saved && saved.items) || {} });
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
}

const nf = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
const money = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const money2 = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function st(id) {
  return S.items[id] || (S.items[id] = {});
}

function priceOf(it) {
  const p = (S.items[it.id] || {}).price;
  return p === undefined ? it.price : p;
}

function visibleItems() {
  return ITEMS.map((it) => ({ it, q: qtyOf(it, S) })).filter((x) => x.q > 0);
}

function lineTotal(x) {
  const p = priceOf(x.it);
  return p == null ? 0 : p * x.q;
}

function renderHousehold() {
  const stepper = (k, label, min, max, hint) => `
    <div class="step">
      <div class="lbl">${label}${hint ? `<small>${hint}</small>` : ""}</div>
      <div class="ctl">
        <button type="button" data-act="dec" data-k="${k}" aria-label="Moins de ${label}">−</button>
        <output>${S[k]}</output>
        <button type="button" data-act="inc" data-k="${k}" aria-label="Plus de ${label}">+</button>
      </div>
    </div>`;
  document.getElementById("household").innerHTML = `
    ${stepper("adults", "Adultes", 0, 30)}
    ${stepper("children", "Enfants", 0, 30, "ration réduite")}
    ${stepper("dogs", "Chiens", 0, 10)}
    ${stepper("days", "Jours", 1, 365)}
    <div class="opts">
      <label>Ration d'un enfant
        <select data-act="opt" data-k="cf">
          ${[0.4, 0.5, 0.6, 0.75, 1].map((v) => `<option value="${v}" ${S.cf === v ? "selected" : ""}>${Math.round(v * 100)} % d'un adulte</option>`).join("")}
        </select>
      </label>
      ${S.dogs > 0 ? `<label>Taille des chiens
        <select data-act="opt" data-k="dogSize">
          <option value="S" ${S.dogSize === "S" ? "selected" : ""}>Petit (moins de 10 kg)</option>
          <option value="M" ${S.dogSize === "M" ? "selected" : ""}>Moyen (10 à 25 kg)</option>
          <option value="L" ${S.dogSize === "L" ? "selected" : ""}>Grand (plus de 25 kg)</option>
        </select>
      </label>` : ""}
    </div>`;
}

function renderSummary() {
  const vis = visibleItems();
  const total = vis.reduce((a, x) => a + lineTotal(x), 0);
  const left = vis.filter((x) => !(S.items[x.it.id] || {}).checked).reduce((a, x) => a + lineTotal(x), 0);
  const done = vis.filter((x) => (S.items[x.it.id] || {}).checked).length;
  const pct = vis.length ? Math.round((done / vis.length) * 100) : 0;
  const water = vis.filter((x) => x.it.k === "eau" || x.it.k === "eau-chien").reduce((a, x) => a + x.q, 0);
  document.getElementById("summary").innerHTML = `
    <div class="kpi"><span>Eau à prévoir</span><b>${nf.format(water)} L</b></div>
    <div class="kpi"><span>Budget estimé</span><b>${money.format(total)}</b></div>
    <div class="kpi"><span>Reste à acheter</span><b>${money.format(left)}</b></div>
    <div class="kpi"><span>Coché</span><b>${done} / ${vis.length}</b></div>
    <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>`;
}

function expiryClass(date) {
  if (!date) return "";
  const d = new Date(date + "T00:00:00");
  const days = (d - new Date()) / 86400000;
  if (days < 0) return "exp-late";
  if (days < 60) return "exp-soon";
  return "";
}

function renderList() {
  const q = view.search.trim().toLowerCase();
  const vis = visibleItems().filter((x) => {
    const s = S.items[x.it.id] || {};
    if (view.hideDone && s.checked) return false;
    if (q && !(x.it.name + " " + x.it.cat + " " + x.it.note).toLowerCase().includes(q)) return false;
    return true;
  });
  const out = [];
  for (const cat of CATS) {
    const rows = vis.filter((x) => x.it.cat === cat);
    if (!rows.length) continue;
    const all = visibleItems().filter((x) => x.it.cat === cat);
    const done = all.filter((x) => (S.items[x.it.id] || {}).checked).length;
    const open = q ? true : !view.closed[cat];
    out.push(`<details class="cat" data-cat="${esc(cat)}" ${open ? "open" : ""}>
      <summary><span>${esc(cat)}</span><em>${done}/${all.length}</em></summary>
      ${CAT_NOTES[cat] ? `<p class="catnote">${esc(CAT_NOTES[cat])}</p>` : ""}
      <ul>${rows.map(rowHtml).join("")}</ul></details>`);
  }
  document.getElementById("list").innerHTML = out.join("") || `<p class="empty">Aucun article à afficher.</p>`;
}

function rowHtml(x) {
  const it = x.it;
  const s = S.items[it.id] || {};
  const p = priceOf(it);
  const tot = lineTotal(x);
  return `<li class="item ${s.checked ? "done" : ""}" data-id="${it.id}">
    <label class="chk"><input type="checkbox" data-act="chk" ${s.checked ? "checked" : ""} aria-label="Acheté : ${esc(it.name)}"></label>
    <div class="main">
      <div class="name">${esc(it.name)}</div>
      ${it.note ? `<div class="note">${esc(it.note)}</div>` : ""}
      <div class="fields">
        <label>Prix unitaire (€)
          <input type="number" inputmode="decimal" step="0.01" min="0" data-act="price" value="${p == null ? "" : p}" placeholder="à saisir">
        </label>
        <label>Péremption
          <input type="date" data-act="exp" class="${expiryClass(s.expiry)}" value="${s.expiry || ""}">
        </label>
      </div>
    </div>
    <div class="qty"><b>${nf.format(x.q)}</b><span>${esc(it.unit)}</span>${p == null ? "" : `<small>${money2.format(tot)} €</small>`}</div>
  </li>`;
}

function renderAll() {
  renderHousehold();
  renderSummary();
  renderList();
}

const LIMITS = { adults: [0, 30], children: [0, 30], dogs: [0, 10], days: [1, 365] };

document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-act]");
  if (!b) return;
  const act = b.dataset.act;
  if (act === "inc" || act === "dec") {
    const k = b.dataset.k;
    const [min, max] = LIMITS[k];
    if (k === "days") {
      const presets = [3, 7, 14, 21, 30, 45, 60, 90, 180, 365];
      const next = act === "inc" ? presets.find((p) => p > S.days) : [...presets].reverse().find((p) => p < S.days);
      if (next !== undefined) S.days = next;
    } else {
      S[k] = Math.max(min, Math.min(max, S[k] + (act === "inc" ? 1 : -1)));
    }
    save();
    renderAll();
  } else if (act === "reset") {
    if (confirm("Effacer les cases cochées, les prix modifiés et les dates de péremption ?")) {
      S.items = {};
      save();
      renderAll();
    }
  } else if (act === "csv") {
    if (isNative()) shareList();
    else exportCsv();
  } else if (act === "print") {
    window.print();
  } else if (act === "toggleDone") {
    view.hideDone = !view.hideDone;
    b.setAttribute("aria-pressed", view.hideDone);
    b.classList.toggle("on", view.hideDone);
    renderList();
  }
});

document.addEventListener("change", (e) => {
  const el = e.target;
  const act = el.dataset && el.dataset.act;
  if (!act) return;
  if (act === "opt") {
    const k = el.dataset.k;
    S[k] = k === "cf" ? parseFloat(el.value) : el.value;
    save();
    renderAll();
    return;
  }
  const li = el.closest("li.item");
  if (!li) return;
  const id = li.dataset.id;
  if (act === "chk") st(id).checked = el.checked;
  if (act === "price") {
    const v = parseFloat(String(el.value).replace(",", "."));
    st(id).price = isNaN(v) ? null : Math.max(0, v);
  }
  if (act === "exp") st(id).expiry = el.value || "";
  save();
  renderSummary();
  renderList();
});

document.addEventListener("toggle", (e) => {
  const d = e.target;
  if (d.classList && d.classList.contains("cat") && !view.search) {
    view.closed[d.dataset.cat] = !d.open;
  }
}, true);

document.getElementById("search").addEventListener("input", (e) => {
  view.search = e.target.value;
  renderList();
});

function exportCsv() {
  const head = ["Fait", "Catégorie", "Article", "Quantité", "Unité", "Prix unitaire (€)", "Prix total (€)", "Péremption", "Notes"];
  const lines = [head];
  for (const x of visibleItems()) {
    const s = S.items[x.it.id] || {};
    const p = priceOf(x.it);
    lines.push([s.checked ? "oui" : "non", x.it.cat, x.it.name, String(x.q).replace(".", ","), x.it.unit, p == null ? "" : String(p).replace(".", ","), p == null ? "" : money2.format(p * x.q).replace(/\s/g, ""), s.expiry || "", x.it.note]);
  }
  const csv = "\ufeff" + lines.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "stock-survie.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// Dans l'application Android (APK), le téléchargement et l'impression ne fonctionnent pas : on partage la liste en texte.
function isNative() {
  return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
}

function shareList() {
  const lines = [`Stock blackout : ${S.adults} adulte(s), ${S.children} enfant(s), ${S.dogs} chien(s), ${S.days} jours`, ""];
  for (const cat of CATS) {
    const rows = visibleItems().filter((x) => x.it.cat === cat);
    if (!rows.length) continue;
    lines.push(cat.toUpperCase());
    for (const x of rows) {
      const s = S.items[x.it.id] || {};
      lines.push(`${s.checked ? "[x]" : "[ ]"} ${x.it.name} : ${nf.format(x.q)} ${x.it.unit}${s.expiry ? " (péremption " + s.expiry + ")" : ""}`);
    }
    lines.push("");
  }
  const share = window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
  if (share) share.share({ title: "Stock blackout", text: lines.join("\n"), dialogTitle: "Partager la liste" }).catch(() => {});
  else alert("Le partage n'est pas disponible sur cet appareil.");
}

if (isNative()) {
  const csvBtn = document.querySelector('[data-act="csv"]');
  const printBtn = document.querySelector('[data-act="print"]');
  if (csvBtn) csvBtn.textContent = "Partager la liste";
  if (printBtn) printBtn.hidden = true;
}

renderAll();

// Hors APK, le service worker permet d'utiliser l'application sans connexion.
if ("serviceWorker" in navigator && !isNative()) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
