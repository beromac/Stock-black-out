"use strict";
// Lien entre les lots et « Mes vivres », et classement du stock par famille ou par lieu.
const LINK = {
  "Riz blanc": "Riz", "Riz complet": "Riz", "Pâtes": "Pâtes", "Légumineuses sèches": "Lentilles",
  "Farine blanche / semoule": "Farine", "Flocons d'avoine": "Flocons", "Purée en flocons": "Purée",
  "Lait écrémé en poudre": "Lait en poudre", "Sucre (sans absorbeur)": "Sucre", "Sel non iodé (sans absorbeur)": "Sel",
  "Café / thé": "Café", "Légumes / fruits déshydratés (cassants)": "Fruits secs", "Légumes": "Légumes (",
  "Fruits / confiture": "Fruits au sirop", "Viande / plat cuisiné": "Viande", "Poisson": "Poisson", "Pain": "Pain de mie",
};
const foodItems = () => visibleItems(); // tous les articles de la liste peuvent être stockés
const typeFor = (it) => Object.keys(LINK).find((f) => it.name === LINK[f] || it.name.startsWith(LINK[f]))
  || (it.cat === "Eau" && it.unit === "L" ? "Eau" : null)
  || (["Éclairage et énergie", "Chaleur et sécurité", "Communication et outils", "Cuisson"].includes(it.cat) ? "Matériel (sans péremption)" : "Autre produit du commerce");
const guessItem = (food) => food === "Eau" ? foodItems().find((x) => x.it.cat === "Eau" && x.it.unit === "L")?.it : LINK[food] && foodItems().find((x) => x.it.name === LINK[food] || x.it.name.startsWith(LINK[food]))?.it;

const UNITS = { L: ["volume", 1], cl: ["volume", 0.01], kg: ["poids", 1], g: ["poids", 0.001] };
// Quantité saisie (virgule acceptée), convertie dans l'unité de l'article.
function quantity() {
  const n = Number($("l-qty").value.trim().replace(",", "."));
  if (!(n > 0)) return null;
  const unit = $("l-unit").value;
  const item = foodItems().find((x) => String(x.it.id) === $("l-item").value)?.it;
  let amount = n;
  if (item && unit !== item.unit) {
    // Article compté en boîtes, sachets… : un contenant en grammes ou litres compte pour 1.
    amount = UNITS[item.unit] && UNITS[unit] ? (n * UNITS[unit][1]) / UNITS[item.unit][1] : 1;
  }
  return { qty: `${String(n).replace(".", ",")} ${unit === "unité" ? "" : unit}`.trim(), amount };
}

// Article et quantité d'un lot (les anciens lots sont devinés si l'unité correspond).
function linked(l) {
  if (l.item === "none") return null;
  if (l.item) return { id: l.item, amount: Number(l.amount) || 0 };
  const it = guessItem(l.food || l.name);
  const m = it && /^\s*([\d.,]+)\s*(\S*)/.exec(l.qty || "");
  return m && m[2] === it.unit ? { id: String(it.id), amount: Number(m[1].replace(",", ".")) || 0 } : null;
}
inStock = function (id) {
  return Math.round(1000 * S.lots.reduce((t, l) => {
    const k = linked(l);
    return k && String(k.id) === String(id) && daysLeft(l.end) >= 0 ? t + k.amount * l.count : t;
  }, 0)) / 1000;
};
isDone = (x) => !!(S.items[x.it.id] || {}).checked || (x.q > 0 && inStock(x.it.id) >= x.q);

(() => {
  const unit = () => {
    const x = foodItems().find((y) => String(y.it.id) === $("l-item").value);
    return x ? x.it.unit : "";
  };
  const label = document.createElement("label");
  label.innerHTML = `Article à stocker<select id="l-item"></select>`;
  $("l-food").parentElement.before(label);
  $("l-food").parentElement.firstChild.textContent = "Type de produit";
  $("l-item").innerHTML = `<option value="none">Autre (hors liste)</option>` + CATS.map((c) => {
    const list = foodItems().filter((x) => x.it.cat === c);
    return list.length ? `<optgroup label="${esc(c)}">${opts(list.map((x) => [x.it.id, `${x.it.name} (${x.it.unit})`]))}</optgroup>` : "";
  }).join("");
  // Choisir un type de produit propose l'article correspondant, et inversement.
  const fill = () => {
    const it = guessItem($("l-food").value);
    $("l-item").value = it ? it.id : "none";
    showUnit();
  };
  const showUnit = () => {
    const base = unit();
    const list = UNITS[base] ? Object.keys(UNITS).filter((u) => UNITS[u][0] === UNITS[base][0]) : [...new Set([base || "unité", "g", "kg", "cl", "L"])];
    $("l-unit").innerHTML = opts(list.map((u) => [u, u]));
    $("l-unit").value = base && list.includes(base) ? base : list[0];
  };
  $("l-qty").parentElement.firstChild.textContent = "Quantité par sac ou bocal ";
  $("l-qty").insertAdjacentHTML("afterend", `<select id="l-unit" aria-label="Unité"></select>`);
  Object.assign($("l-qty"), { type: "text", inputMode: "decimal", value: "1", placeholder: "ex. 1,5" });
  $("l-place").placeholder = "ex. Bidon 1";
  $("l-place").insertAdjacentHTML("beforebegin", `<select id="l-placesel" aria-label="Lieu de stockage"></select>`);
  const NEW = "__new";
  const places = () => [...new Set(S.lots.map((l) => l.place.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr", { numeric: true }));
  const fillPlaces = () => {
    const current = $("l-place").value.trim();
    $("l-placesel").innerHTML = opts([["", "Lieu non précisé"], ...places().map((p) => [p, p]), [NEW, "➕ Nouveau lieu…"]]);
    const known = !current || places().includes(current);
    $("l-placesel").value = known ? current : NEW;
    $("l-place").hidden = known;
  };
  $("l-placesel").addEventListener("change", () => {
    const v = $("l-placesel").value;
    $("l-place").hidden = v !== NEW;
    $("l-place").value = v === NEW ? "" : v;
    if (v === NEW) $("l-place").focus();
  });
  $("l-food").addEventListener("change", fill);
  $("l-item").addEventListener("change", () => {
    const x = foodItems().find((y) => String(y.it.id) === $("l-item").value);
    if (x) { $("l-food").value = typeFor(x.it); fillMethods(); }
    showUnit();
  });
  $("l-list").insertAdjacentHTML("beforebegin", `<div class="sharerow groupby" role="group" aria-label="Classer le stock">
    <button type="button" data-by="family">🗂️ Par famille</button><button type="button" data-by="place">📦 Par lieu</button></div>
    <div class="sharerow"><button type="button" id="l-sheets">🖨️ Imprimer le contenu de tous les bidons</button></div>`);
  $("l-sheets").addEventListener("click", () => printContent());
  let by = "family";
  document.querySelector(".groupby").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) { by = b.dataset.by; renderLots(); }
  });

  renderLots = function () {
    const groups = new Map();
    [...S.lots].sort((a, b) => a.end.localeCompare(b.end)).forEach((l) => {
      const [icon, family] = STYLE[l.food] || STYLE[l.name] || ["📦", "Autre"];
      const item = foodItems().find((x) => String(x.it.id) === l.item);
      const title = by === "family" ? (family === "Autre" || family === "Matériel") && item ? item.it.cat : family : l.place.trim() || "Lieu non précisé";
      const key = title.toLowerCase();
      if (!groups.has(key)) groups.set(key, { title, color: by === "family" ? COLORS[family] : "#6d28d9", rows: [] });
      const n = daysLeft(l.end);
      const state = n < 0 ? "Date dépassée" : n <= S.alertDays ? `Reste ${n} j` : "";
      groups.get(key).rows.push(`<li class="lot">
        <input type="checkbox" class="l-sel" value="${esc(l.id)}" aria-label="Choisir ${esc(l.name)}" checked>
        <div><b>${icon} ${esc(l.name)}</b> ${esc(l.qty)} × ${l.count}
          <small>${by === "family" ? "📦 " + esc(l.place || "Lieu non précisé") : esc(family)} · ${esc(METHODS[l.method] || "")}<br>
          Fin : <span class="${expiryClass(l.end)}">${frDate(l.end)}</span> ${state}</small></div>
        <span class="lotbtn"><button type="button" data-use="${esc(l.id)}">Utiliser 1</button>
          <select data-move="${esc(l.id)}" aria-label="Déplacer ${esc(l.name)}">${opts([["", "Déplacer vers…"], ...places().filter((p) => p !== l.place).map((p) => [p, p]), [NEW, "➕ Nouveau lieu…"]])}</select>
          <button type="button" data-del="${esc(l.id)}">Retirer</button></span></li>`);
    });
    const sorted = [...groups.values()].sort((a, b) => a.title.localeCompare(b.title, "fr", { numeric: true }));
    $("l-list").innerHTML = sorted.map((g) =>
      `<li class="group" style="--c:${g.color}"><h3>${esc(g.title)} <em>${g.rows.length}</em></h3>${by === "place" ? `<button type="button" data-print="${esc(g.title)}">🖨️ Imprimer ce contenu</button>` : ""}<ul>${g.rows.join("")}</ul></li>`).join("")
      || `<li>Aucun lot. Ajoutez votre premier sac ou bocal ci-dessus.</li>`;
    $("l-count").textContent = `${S.lots.length} lot(s)`;
    fillPlaces();
    document.querySelectorAll(".groupby button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.by === by));
    renderAll();
  };

  $("l-list").addEventListener("click", (e) => {
    const { use, print } = e.target.dataset;
    if (print) return printContent(print);
    const l = S.lots.find((x) => x.id === use);
    if (!l) return;
    if (l.count === 1 && !confirm("C'était le dernier : le retirer du stock ?")) return;
    l.count -= 1;
    if (!l.count) S.lots = S.lots.filter((x) => x !== l);
    save();
    renderLots();
  });
  $("l-list").addEventListener("change", (e) => {
    const { move } = e.target.dataset;
    const l = S.lots.find((x) => x.id === move);
    if (!l || !e.target.value) return;
    let place = e.target.value;
    if (place === NEW) place = (prompt("Nom du nouveau lieu", "") || "").trim().slice(0, 30);
    if (place) l.place = place;
    save();
    renderLots();
  });
  fill();
  renderLots();
})();

// Fiche de contenu : une page A4 par lieu de stockage.
async function printContent(only) {
  const places = new Map();
  [...S.lots].sort((a, b) => a.end.localeCompare(b.end)).forEach((l) => {
    const title = l.place.trim() || "Lieu non précisé";
    const key = title.toLowerCase();
    if (only && key !== only.toLowerCase()) return;
    if (!places.has(key)) places.set(key, { title, lots: [] });
    places.get(key).lots.push(l);
  });
  if (!places.size) return alert("Aucun lot à imprimer.");
  $("labels").innerHTML = [...places.values()]
    .sort((a, b) => a.title.localeCompare(b.title, "fr", { numeric: true }))
    .map((p) => `<section class="content"><h1>📦 ${esc(p.title)}</h1><p>Contenu au ${frDate(iso(new Date()))}</p>
      <table><thead><tr><th>Produit</th><th>Quantité</th><th>Conservation</th><th>Créé le</th><th>Fin</th></tr></thead><tbody>
      ${p.lots.map((l) => `<tr><td>${(STYLE[l.food] || STYLE[l.name] || ["📦"])[0]} ${esc(l.name)}</td><td>${l.count} × ${esc(l.qty)}</td>
        <td>${esc(METHODS[l.method] || "")}</td><td>${frDate(l.made)}</td><td><b>${frDate(l.end)}</b></td></tr>`).join("")}
      </tbody></table></section>`).join("");
  let rule = $("page-rule");
  if (!rule) { rule = document.createElement("style"); rule.id = "page-rule"; document.head.appendChild(rule); }
  rule.textContent = "@page { size: A4; margin: 12mm; }";
  document.body.classList.add("print-labels");
  if (!isNative()) return window.print();
  try { await window.Capacitor.Plugins.PrintWebview.print(); }
  catch (e) { alert("Impression impossible : installez la dernière version de l'APK."); }
}

