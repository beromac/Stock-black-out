"use strict";
// Mes lots : péremption automatique et étiquettes. Durées en mois, prudentes, à 15-21 °C, au sec et à l'abri de la lumière.
const METHODS = {
  mylarO2: "Sac mylar + anti-oxygène",
  mylar: "Sac mylar seul",
  vide: "Bocal sous vide (sec)",
  paquet: "Paquet d'origine / boîte hermétique",
  bocal: "Conserve maison stérilisée",
  conserve: "Conserve du commerce",
  congel: "Congélation",
};
const dry = (o2, my, vide, paq) => ({ mylarO2: o2, mylar: my, vide, paquet: paq });
const FOODS = {
  "Riz blanc": dry(240, 60, 60, 24),
  "Riz complet": dry(12, 6, 12, 6),
  "Pâtes": dry(240, 60, 60, 36),
  "Blé / maïs en grains": dry(300, 60, 60, 24),
  "Légumineuses sèches": dry(240, 60, 60, 24),
  "Flocons d'avoine": dry(240, 36, 36, 12),
  "Farine blanche / semoule": dry(60, 18, 18, 10),
  "Purée en flocons": dry(240, 36, 36, 12),
  "Lait écrémé en poudre": dry(120, 24, 24, 12),
  "Légumes / fruits déshydratés (cassants)": dry(120, 18, 18, 6),
  "Sucre (sans absorbeur)": { mylar: 240, vide: 120, paquet: 60 },
  "Sel non iodé (sans absorbeur)": { mylar: 360, vide: 360, paquet: 60 },
  "Café / thé": dry(60, 24, 24, 12),
  "Légumes": { bocal: 12, conserve: 36, congel: 10 },
  "Fruits / confiture": { bocal: 12, conserve: 24, congel: 10 },
  "Viande / plat cuisiné": { bocal: 12, conserve: 36, congel: 4 },
  "Poisson": { bocal: 12, conserve: 48, congel: 3 },
  "Pain": { congel: 3 },
};
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const frDate = (s) => s.split("-").reverse().join("/");

function endDate(made, months, warm) {
  const [y, m, d] = made.split("-").map(Number);
  const n = Math.max(1, Math.floor(warm ? months / 2 : months));
  const last = new Date(y, m - 1 + n + 1, 0).getDate();
  return iso(new Date(y, m - 1 + n, Math.min(d, last)));
}

S.lots = Array.isArray(S.lots) ? S.lots : [];
const $ = (id) => document.getElementById(id);
const opts = (list) => list.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("");

function fillMethods() {
  $("l-method").innerHTML = opts(Object.keys(FOODS[$("l-food").value]).map((k) => [k, METHODS[k]]));
  preview();
}

function computed() {
  const made = $("l-made").value;
  const method = $("l-method").value;
  if (!made) return "";
  if ($("l-ddm").value && (method === "conserve" || method === "paquet")) return $("l-ddm").value;
  return endDate(made, FOODS[$("l-food").value][method], method !== "congel" && $("l-warm").checked);
}

function preview() {
  const method = $("l-method").value;
  const end = computed();
  const tips = {
    mylarO2: "Aliment sec uniquement (10 % d'humidité maximum), sinon risque de botulisme. Repère pour l'absorbeur : environ 100 cc par litre de sac (150 cc pour les pâtes et flocons).",
    mylar: "Aliment sec uniquement. Soudez bien et rangez à l'abri des rongeurs.",
    vide: "Aliment sec uniquement : le vide ne stérilise pas.",
    bocal: "Légumes, viandes et poissons : stérilisation à l'autoclave (cocotte de mise en conserve sous pression). Un bain-marie ne détruit pas le risque de botulisme. Jetez tout bocal bombé ou qui a perdu son vide.",
    congel: "Valable si le congélateur reste à -18 °C. Après une longue coupure, ne recongelez pas un aliment décongelé.",
  };
  $("l-end").textContent = end ? `Fin de validité : ${frDate(end)}` : "Indiquez la date de création.";
  $("l-tip").textContent = tips[method] || "Saisissez la date imprimée sur l'emballage si vous en avez une.";
}

function renderLots() {
  const lots = [...S.lots].sort((a, b) => a.end.localeCompare(b.end));
  const due = lots.filter((l) => daysLeft(l.end) <= S.alertDays).length;
  $("l-count").textContent = `${lots.length} lot(s)${due ? `, ${due} à consommer` : ""}`;
  $("l-list").innerHTML = lots.map((l) => {
    const n = daysLeft(l.end);
    const state = n < 0 ? "Date dépassée" : n <= S.alertDays ? `Reste ${n} j` : "";
    return `<li class="lot">
      <input type="checkbox" class="l-sel" value="${esc(l.id)}" aria-label="Choisir ${esc(l.name)}" checked>
      <div><b>${esc(l.name)}</b> ${esc(l.qty)} × ${l.count}
        <small>${esc(METHODS[l.method] || "")}${l.place ? ", " + esc(l.place) : ""}<br>Fait le ${frDate(l.made)}, valable jusqu'au <span class="${expiryClass(l.end)}">${frDate(l.end)}</span> ${state}</small></div>
      <button type="button" data-del="${esc(l.id)}">Retirer</button>
    </li>`;
  }).join("") || `<li class="lot">Aucun lot. Ajoutez votre premier sac ou bocal ci-dessus.</li>`;
}

async function printLabels() {
  const ids = [...document.querySelectorAll(".l-sel:checked")].map((e) => e.value);
  const html = S.lots.filter((l) => ids.includes(l.id)).flatMap((l) =>
    Array(l.count).fill(`<div class="label"><b>${esc(l.name)}</b><span>${esc(l.qty)}</span><span>${esc(METHODS[l.method] || "")}</span><span>Créé le ${frDate(l.made)}</span><strong>Fin : ${frDate(l.end)}</strong></div>`));
  if (!html.length) return alert("Cochez au moins un lot.");
  $("labels").innerHTML = html.join("");
  document.body.classList.add("print-labels");
  if (!isNative()) return window.print();
  // Dans l'APK, window.print() ne fait rien : on ouvre l'impression Android avec le plugin.
  const printer = window.Capacitor.Plugins.PrintWebview;
  try {
    if (!printer) throw new Error();
    await printer.print();
  } catch (e) {
    alert("Impression impossible : installez la nouvelle version de l'APK.");
  }
}
window.addEventListener("afterprint", () => { if (!isNative()) document.body.classList.remove("print-labels"); });

$("l-food").innerHTML = opts(Object.keys(FOODS).map((k) => [k, k]));
$("l-made").value = iso(new Date());
fillMethods();
$("l-food").addEventListener("change", fillMethods);
["l-method", "l-made", "l-ddm", "l-warm"].forEach((id) => $(id).addEventListener("change", preview));

$("l-add").addEventListener("click", () => {
  const end = computed();
  if (!end) return;
  S.lots.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: $("l-name").value.trim() || $("l-food").value,
    qty: $("l-qty").value.trim(), place: $("l-place").value.trim(),
    count: Math.max(1, Math.min(100, parseInt($("l-n").value, 10) || 1)),
    method: $("l-method").value, made: $("l-made").value, end,
  });
  save();
  $("l-name").value = $("l-ddm").value = "";
  preview();
  renderLots();
});
$("l-list").addEventListener("click", (e) => {
  const id = e.target.dataset.del;
  if (id && confirm("Retirer ce lot du stock ?")) {
    S.lots = S.lots.filter((l) => l.id !== id);
    save();
    renderLots();
  }
});
$("l-print").addEventListener("click", printLabels);
renderLots();
// Rafraîchit la liste après un import.
$("partage").addEventListener("click", () => setTimeout(renderLots, 500));
