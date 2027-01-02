"use strict";
var inStock = () => 0;
var isDone = (x) => !!(S.items[x.it.id] || {}).checked;

const KEY = "stock-survie-v1";
const DEFAULTS = { adults: 5, children: 0, dogs: 0, dogSize: "M", days: 30, cf: 0.6, alertDays: 30, notif: true, dept: "" };

let S = load();
const view = { search: "", hideDone: false, closed: {} };

function defaultContacts() {
  return ["Médecin traitant", "Pharmacie", "Vétérinaire", "Proche à prévenir", "Voisin", "Mairie", "Centre antipoison de ma région"].map((label) => ({ label, number: "" }));
}

function load() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY));
  } catch (e) {}
  return Object.assign({}, DEFAULTS, saved || {}, {
    items: (saved && saved.items) || {},
    radios: (saved && saved.radios) || {},
    contacts: (saved && saved.contacts) || defaultContacts(),
  });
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
  const done = vis.filter(isDone).length;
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
  const n = daysLeft(date);
  if (n === null) return "";
  if (n < 0) return "exp-late";
  if (n <= S.alertDays) return "exp-soon";
  return "";
}

function renderList() {
  const q = view.search.trim().toLowerCase();
  const vis = visibleItems().filter((x) => {
    const s = S.items[x.it.id] || {};
    if (view.hideDone && isDone(x)) return false;
    if (q && !(x.it.name + " " + x.it.cat + " " + x.it.note).toLowerCase().includes(q)) return false;
    return true;
  });
  const out = [];
  for (const cat of CATS) {
    const rows = vis.filter((x) => x.it.cat === cat);
    if (!rows.length) continue;
    const all = visibleItems().filter((x) => x.it.cat === cat);
    const done = all.filter(isDone).length;
    const pct = Math.round((100 * all.reduce((t, x) => t + (isDone(x) ? 1 : Math.min(inStock(x.it.id) / x.q, 1)), 0)) / (all.length || 1));
    const open = q ? true : !view.closed[cat];
    out.push(`<details class="cat" data-cat="${esc(cat)}" ${open ? "open" : ""}>
      <summary><span>${esc(cat)}</span><em>${done}/${all.length}</em><progress class="catbar" max="100" value="${pct}" aria-label="${pct} %"></progress></summary>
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
  return `<li class="item ${isDone(x) ? "done" : ""}" data-id="${it.id}">
    <label class="chk"><input type="checkbox" data-act="chk" ${isDone(x) ? "checked" : ""} aria-label="Acheté : ${esc(it.name)}"></label>
    <div class="main">
      <div class="name">${esc(it.name)}</div>
      <div class="have">📦 En stock : ${nf.format(inStock(it.id))} sur ${nf.format(x.q)} ${esc(it.unit)}<progress max="${x.q}" value="${Math.min(inStock(it.id), x.q)}"></progress></div>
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
  renderAlerts();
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
  } else if (act === "sos") {
    const d = document.getElementById("urgences");
    d.open = true;
    d.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (act === "testNotif") {
    testNotification();
  } else if (act === "shareCopy") {
    shareCopy();
  } else if (act === "shareSend") {
    shareSend();
  } else if (act === "shareFile") {
    shareFile();
  } else if (act === "importReplace") {
    importCode("replace");
  } else if (act === "importMerge") {
    importCode("merge");
  } else if (act === "addContact") {
    S.contacts.push({ label: "", number: "" });
    save();
    renderUrgences();
    const last = document.querySelector(`[data-act="contact"][data-i="${S.contacts.length - 1}"][data-f="label"]`);
    if (last) last.focus();
  } else if (act === "delContact") {
    const i = parseInt(b.dataset.i, 10);
    const c = S.contacts[i];
    if (c && (!c.number || confirm(`Supprimer le contact « ${c.label || c.number} » ?`))) {
      S.contacts.splice(i, 1);
      save();
      renderUrgences();
    }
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
  if (act === "importFile") {
    const f = el.files && el.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById("share-in").value = String(reader.result || "");
      setShareMsg(`Fichier « ${f.name} » chargé. Choisissez maintenant « Remplacer » ou « Fusionner ».`);
    };
    reader.onerror = () => setShareMsg("Impossible de lire ce fichier.", true);
    reader.readAsText(f);
    el.value = "";
    return;
  }
  if (act === "alertDays") {
    S.alertDays = parseInt(el.value, 10) || 30;
    save();
    renderAlerts();
    renderList();
    return;
  }
  if (act === "notif") {
    S.notif = el.checked;
    save();
    renderAlerts();
    return;
  }
  if (act === "dept") {
    let v = el.value.trim();
    if (/^\d$/.test(v)) v = "0" + v;
    S.dept = /^\d{2}$/.test(v) ? v : "";
    el.value = S.dept;
    save();
    const e2 = enedis(S.dept);
    setCall(document.querySelector("#enedis .call"), e2.text, e2.href);
    return;
  }
  if (act === "radio") {
    S.radios[el.dataset.k] = el.value.trim();
    save();
    return;
  }
  if (act === "contact") {
    const c = S.contacts[parseInt(el.dataset.i, 10)];
    if (!c) return;
    c[el.dataset.f] = el.value.trim();
    save();
    const row = el.closest("li");
    const tel = c.number.replace(/[^\d+]/g, "");
    setCall(row && row.querySelector(".call"), "Appeler", tel ? "tel:" + tel : "");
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
  renderAlerts();
  renderList();
});

document.addEventListener("toggle", (e) => {
  const d = e.target;
  if (d.classList && d.classList.contains("cat") && d.dataset.cat && !view.search) {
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
  const fileBtn = document.getElementById("share-file-btn");
  if (fileBtn) fileBtn.hidden = true; // pas de téléchargement dans l'APK : on envoie le code
}

// ---------- Alertes de péremption ----------

const fmtDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
const ALERT_CHOICES = [7, 14, 30, 60, 90];

function parseDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

function daysLeft(s) {
  const d = parseDay(s);
  if (!d) return null;
  const n = new Date();
  return Math.round((d - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 86400000);
}

// Produits dont la date est dépassée ou arrive dans le délai choisi, du plus urgent au moins urgent.
function expiryAlerts() {
  const out = [];
  for (const x of visibleItems()) {
    const s = S.items[x.it.id] || {};
    const n = daysLeft(s.expiry);
    if (n !== null && n <= S.alertDays) out.push({ it: x.it, date: s.expiry, n });
  }
  return out.sort((a, b) => a.n - b.n);
}

function whenText(n) {
  if (n < 0) return `périmé depuis ${plural(-n, "jour", "jours")}`;
  if (n === 0) return "périme aujourd'hui";
  if (n === 1) return "périme demain";
  return `périme dans ${n} jours`;
}

function renderAlerts() {
  const alerts = expiryAlerts();
  const dated = visibleItems().filter((x) => daysLeft((S.items[x.it.id] || {}).expiry) !== null).length;
  const late = alerts.filter((a) => a.n < 0).length;
  const soon = alerts.length - late;
  let status;
  if (!dated) {
    status = `<p class="hint">Aucune date de péremption renseignée. Saisissez-les dans la liste (champ « Péremption ») pour être prévenu.</p>`;
  } else if (!alerts.length) {
    status = `<p class="okline">Rien à consommer dans les ${S.alertDays} prochains jours (${plural(dated, "date suivie", "dates suivies")}).</p>`;
  } else {
    const parts = [];
    if (late) parts.push(plural(late, "produit périmé", "produits périmés"));
    if (soon) parts.push(`${plural(soon, "produit", "produits")} à consommer dans les ${S.alertDays} jours`);
    status = `<p class="warnline">${parts.join(" et ")}</p>
      <ul class="alertlist">${alerts
        .map((a) => `<li class="${a.n < 0 ? "late" : "soon"}"><span>${esc(a.it.name)}</span><em>${whenText(a.n)} (${fmtDate.format(parseDay(a.date))})</em></li>`)
        .join("")}</ul>`;
  }
  const native = isNative();
  document.getElementById("alerts").innerHTML = `
    <h2>Alertes de péremption</h2>
    <label class="alertrow">Me prévenir
      <select data-act="alertDays" aria-label="Délai d'alerte">
        ${ALERT_CHOICES.map((v) => `<option value="${v}" ${S.alertDays === v ? "selected" : ""}>${v} jours</option>`).join("")}
      </select>
      avant la date
    </label>
    ${status}
    ${native
      ? `<label class="inline"><input type="checkbox" data-act="notif" ${S.notif ? "checked" : ""}> Recevoir une notification sur le téléphone</label>
         <button type="button" class="chip" data-act="testNotif">Tester la notification</button>`
      : `<p class="hint">Dans le navigateur, l'alerte s'affiche à l'ouverture de l'application. Les notifications automatiques sont disponibles dans l'application Android (APK).</p>`}`;
  scheduleSync();
}

// Notifications locales (APK uniquement) : une au début du délai d'alerte, une le jour de la péremption, à 9 h.
const LN = () => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
let syncTimer = null;

function scheduleSync() {
  if (!isNative()) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncNotifications, 600);
}

async function ensureChannel(ln) {
  await ln.createChannel({ id: "peremption", name: "Dates de péremption", description: "Rappels avant la péremption des produits", importance: 4, visibility: 1 });
}

function buildNotifications(now) {
  const list = [];
  for (const { it } of visibleItems()) {
    const d = parseDay((S.items[it.id] || {}).expiry);
    if (!d) continue;
    const idx = ITEMS.indexOf(it);
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9, 0, 0);
    const before = new Date(day);
    before.setDate(before.getDate() - S.alertDays);
    if (before > now) {
      list.push({ id: 100000 + idx * 2, title: "Péremption proche", body: `${it.name} : à consommer avant le ${fmtDate.format(d)} (dans ${S.alertDays} jours).`, schedule: { at: before, allowWhileIdle: true }, channelId: "peremption" });
    }
    if (day > now) {
      list.push({ id: 100001 + idx * 2, title: "Produit à consommer aujourd'hui", body: `${it.name} périme aujourd'hui.`, schedule: { at: day, allowWhileIdle: true }, channelId: "peremption" });
    }
  }
  return list;
}

async function syncNotifications() {
  const ln = LN();
  if (!isNative() || !ln) return;
  try {
    const pending = await ln.getPending();
    if (pending.notifications && pending.notifications.length) {
      await ln.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    }
    if (!S.notif) return;
    const list = buildNotifications(new Date());
    let perm = await ln.checkPermissions();
    if (!list.length && perm.display !== "granted") return; // inutile de demander l'autorisation sans date
    if (perm.display !== "granted") perm = await ln.requestPermissions();
    if (perm.display !== "granted" || !list.length) return;
    await ensureChannel(ln);
    await ln.schedule({ notifications: list });
  } catch (e) {}
}

async function testNotification() {
  const ln = LN();
  if (!ln) return;
  try {
    let perm = await ln.checkPermissions();
    if (perm.display !== "granted") perm = await ln.requestPermissions();
    if (perm.display !== "granted") {
      alert("Les notifications sont refusées. Autorisez-les dans les réglages Android de l'application.");
      return;
    }
    await ensureChannel(ln);
    await ln.schedule({ notifications: [{ id: 1, title: "Stock blackout", body: "Test réussi : vous recevrez les alertes de péremption.", schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true }, channelId: "peremption" }] });
    alert("Une notification doit apparaître dans 5 secondes.");
  } catch (e) {
    alert("Impossible d'envoyer la notification : " + (e && e.message ? e.message : e));
  }
}

// ---------- Numéros d'urgence, radio et contacts ----------

function enedis(dept) {
  const d = String(dept || "").trim();
  return /^\d{2}$/.test(d) ? { text: `09 72 67 50 ${d}`, href: `tel:09726750${d}` } : { text: "09 72 67 50 XX", href: "" };
}

function setCall(a, text, href) {
  if (!a) return;
  a.textContent = text;
  if (href) {
    a.setAttribute("href", href);
    a.classList.remove("off");
  } else {
    a.removeAttribute("href");
    a.classList.add("off");
  }
}

function numRow(o) {
  const call = `<a class="call${o.href ? "" : " off"}"${o.href ? ` href="${esc(o.href)}"` : ""}>${esc(o.n)}</a>`;
  return `<li class="num"${o.id ? ` id="${o.id}"` : ""}>${call}<div><b>${esc(o.label)}</b>${o.note ? `<small>${esc(o.note)}</small>` : ""}${o.extra || ""}</div></li>`;
}

function renderUrgences() {
  const groups = EMERGENCY.map((g) => {
    const rows = g.items.map((i) => {
      if (i.special === "enedis") {
        const e = enedis(S.dept);
        const extra = `<label class="dept">N° de votre département (2 chiffres)
          <input type="text" inputmode="numeric" maxlength="2" data-act="dept" value="${esc(S.dept)}" placeholder="ex. 75"></label>`;
        return numRow({ id: "enedis", n: e.text, href: e.href, label: i.label, note: i.note, extra });
      }
      return numRow({ n: i.n, href: i.tel ? "tel:" + i.tel : i.sms ? "sms:" + i.sms : "", label: i.label, note: i.note });
    });
    return `<h3>${esc(g.group)}</h3><ul class="nums">${rows.join("")}</ul>`;
  }).join("");

  const alerts = ALERT_INFO.map((a) => `<div class="info"><b>${esc(a.t)}</b><p>${esc(a.d)}</p></div>`).join("");

  const radios = RADIOS.map(
    (r) => `<label>${esc(r.name)}
      <input type="text" inputmode="decimal" data-act="radio" data-k="${r.k}" value="${esc(S.radios[r.k] || "")}" placeholder="Fréquence FM (MHz)"></label>`
  ).join("");

  const contacts = S.contacts
    .map((c, i) => {
      const tel = (c.number || "").replace(/[^\d+]/g, "");
      return `<li class="contact">
        <input type="text" data-act="contact" data-i="${i}" data-f="label" value="${esc(c.label)}" placeholder="Nom" aria-label="Nom du contact">
        <input type="tel" inputmode="tel" data-act="contact" data-i="${i}" data-f="number" value="${esc(c.number)}" placeholder="Numéro" aria-label="Numéro du contact">
        <a class="call small${tel ? "" : " off"}"${tel ? ` href="tel:${esc(tel)}"` : ""}>Appeler</a>
        <button type="button" class="del" data-act="delContact" data-i="${i}" aria-label="Supprimer le contact">×</button>
      </li>`;
    })
    .join("");

  document.getElementById("urgences-body").innerHTML = `
    <p class="hint">Recopiez aussi ces numéros sur papier dans votre pochette étanche : le téléphone peut manquer de batterie ou de réseau.</p>
    ${groups}
    <h3>Alertes officielles</h3>${alerts}
    <h3>Radios à écouter</h3>
    <p class="hint">Les radios restent le moyen le plus fiable de suivre les consignes quand internet est coupé. Les fréquences changent d'une ville à l'autre : notez celles de chez vous dès maintenant, avec le poste de radio ou sur le site de la station.</p>
    <div class="radios">${radios}
      <div class="radio-other">
        <input type="text" data-act="radio" data-k="otherName" value="${esc(S.radios.otherName || "")}" placeholder="Autre station" aria-label="Nom d'une autre station">
        <input type="text" inputmode="decimal" data-act="radio" data-k="otherFreq" value="${esc(S.radios.otherFreq || "")}" placeholder="Fréquence FM (MHz)" aria-label="Fréquence de l'autre station">
      </div>
    </div>
    <h3>Mes contacts importants</h3>
    <ul class="contacts">${contacts}</ul>
    <button type="button" class="chip" data-act="addContact">+ Ajouter un contact</button>`;
}

// ---------- Partage manuel entre téléphones (export / import) ----------

function bytesToB64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pipeBytes(stream, bytes) {
  const w = stream.writable.getWriter();
  // Les erreurs d'un code corrompu remontent par la lecture ci-dessous : on évite qu'elles soient aussi signalées ici.
  w.write(bytes).catch(() => {});
  w.close().catch(() => {});
  return new Uint8Array(await new Response(stream.readable).arrayBuffer());
}

// Code compressé (SB2) quand le navigateur sait le faire, sinon code simple (SB1). Se termine par :FIN pour détecter un code coupé.
async function makeCode() {
  const json = JSON.stringify(snapshot(S));
  const raw = new TextEncoder().encode(json);
  if (typeof CompressionStream !== "undefined") {
    try {
      return "SB2:" + bytesToB64(await pipeBytes(new CompressionStream("gzip"), raw)) + ":FIN";
    } catch (e) {}
  }
  return "SB1:" + bytesToB64(raw) + ":FIN";
}

async function parseCode(text) {
  const t = String(text || "").trim();
  if (!t) throw new Error("Collez d'abord un code ou chargez un fichier.");
  const userErr = (msg) => Object.assign(new Error(msg), { user: true });
  const m = /SB([12]):([A-Za-z0-9+/=\s]+?):FIN/.exec(t) || /^SB([12]):([A-Za-z0-9+/=\s]+)$/.exec(t);
  let raw;
  try {
    let json;
    if (m) {
      const bytes = b64ToBytes(m[2].replace(/\s+/g, ""));
      if (m[1] === "2") {
        if (typeof DecompressionStream === "undefined") throw userErr("Ce téléphone ne sait pas lire ce code compressé. Mettez à jour le navigateur ou l'application.");
        json = new TextDecoder().decode(await pipeBytes(new DecompressionStream("gzip"), bytes));
      } else {
        json = new TextDecoder().decode(bytes);
      }
    } else if (t.startsWith("{")) {
      json = t;
    } else {
      throw userErr("Code non reconnu : il doit commencer par SB2: (ou SB1:) et finir par :FIN.");
    }
    raw = JSON.parse(json);
  } catch (e) {
    if (e && e.user) throw e;
    throw userErr("Code illisible ou incomplet : recopiez-le en entier, sans rien ajouter.");
  }
  return cleanSnapshot(raw, ITEMS.map((i) => i.id));
}

function setShareMsg(text, isError) {
  const el = document.getElementById("share-msg");
  el.textContent = text;
  el.classList.toggle("err", !!isError);
}

async function shareCopy() {
  try {
    const code = await makeCode();
    const out = document.getElementById("share-out");
    out.value = code;
    try {
      await navigator.clipboard.writeText(code);
      setShareMsg(`Code copié (${code.length} caractères). Collez-le dans un message, un mail ou une note, puis envoyez-le à l'autre téléphone.`);
    } catch (e) {
      out.focus();
      out.select();
      setShareMsg("Code créé. Appuyez longuement dans la zone ci-dessus pour le copier.");
    }
  } catch (e) {
    setShareMsg("Impossible de créer le code : " + e.message, true);
  }
}

async function shareSend() {
  try {
    const code = await makeCode();
    document.getElementById("share-out").value = code;
    const text = "Stock blackout : sauvegarde du foyer. Sur l'autre téléphone, ouvrez « Partager entre téléphones » et collez ce code.\n\n" + code;
    const nativeShare = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
    if (isNative() && nativeShare) await nativeShare.share({ title: "Stock blackout", text, dialogTitle: "Envoyer le code" });
    else if (navigator.share) await navigator.share({ title: "Stock blackout", text });
    else return shareCopy();
    setShareMsg("Code envoyé.");
  } catch (e) {
    if (e && e.name === "AbortError") return;
    setShareMsg("Envoi impossible. Utilisez « Copier le code ».", true);
  }
}

function shareFile() {
  const json = JSON.stringify(snapshot(S), null, 1);
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `stock-blackout-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  setShareMsg("Fichier téléchargé. Envoyez-le à l'autre téléphone, qui pourra le charger avec « Choisir un fichier ».");
}

async function importCode(mode) {
  let c;
  try {
    c = await parseCode(document.getElementById("share-in").value);
  } catch (e) {
    setShareMsg(e.message, true);
    return;
  }
  const when = c.at ? ` du ${fmtDate.format(new Date(c.at))}` : "";
  if (mode === "replace") {
    if (!confirm(`Remplacer toutes les données de ce téléphone (foyer, cases cochées, prix, dates, radios, contacts) par la sauvegarde${when} ?`)) return;
    const keep = S.notif;
    Object.assign(S, c, { contacts: c.contacts === null ? S.contacts : c.contacts, notif: keep, lots: c.lots || S.lots });
    delete S.at;
    setShareMsg(`Sauvegarde${when} importée : les données de ce téléphone ont été remplacées.`);
  } else {
    const m = mergeSnapshot(S, c);
    S.items = m.items;
    S.lots = m.lots;
    S.contacts = m.contacts;
    S.radios = m.radios;
    S.dept = m.dept;
    setShareMsg(`Sauvegarde${when} fusionnée : cases cochées réunies, prix de ce téléphone conservés, péremption la plus proche gardée, contacts réunis.`);
  }
  save();
  document.getElementById("share-in").value = "";
  renderUrgences();
  renderAll();
}

window.addEventListener("beforeprint", () => {
  const d = document.getElementById("urgences");
  if (d) d.open = true;
});

renderUrgences();
renderAll();

// Hors APK, le service worker permet d'utiliser l'application sans connexion.
if ("serviceWorker" in navigator && !isNative()) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
