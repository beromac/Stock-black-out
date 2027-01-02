"use strict";
// Étiquettes : logo, couleur de catégorie, et placement exact sur planche A4 (mesures en mm).
const STYLE = {
  "Eau": ["💧", "Eau"], "Autre produit du commerce": ["📦", "Autre"], "Matériel (sans péremption)": ["🔦", "Matériel"],
  "Riz blanc": ["🍚", "Féculents"], "Riz complet": ["🍚", "Féculents"], "Pâtes": ["🍝", "Féculents"],
  "Blé / maïs en grains": ["🌽", "Féculents"], "Flocons d'avoine": ["🥣", "Féculents"],
  "Farine blanche / semoule": ["🌾", "Féculents"], "Purée en flocons": ["🥔", "Féculents"],
  "Légumineuses sèches": ["🫘", "Légumineuses"], "Lait écrémé en poudre": ["🥛", "Laitiers"],
  "Légumes / fruits déshydratés (cassants)": ["🍏", "Déshydratés"], "Sucre (sans absorbeur)": ["🍬", "Épicerie"],
  "Sel non iodé (sans absorbeur)": ["🧂", "Épicerie"], "Café / thé": ["☕", "Épicerie"],
  "Légumes": ["🥕", "Légumes"], "Fruits / confiture": ["🍓", "Fruits"],
  "Viande / plat cuisiné": ["🍖", "Viandes"], "Poisson": ["🐟", "Poissons"], "Pain": ["🍞", "Pain"],
};
const COLORS = { "Eau": "#0369a1", "Matériel": "#1d4ed8", "Féculents": "#b45309", "Légumineuses": "#7c2d12", "Laitiers": "#1d4ed8", "Déshydratés": "#4d7c0f", "Épicerie": "#6d28d9", "Légumes": "#15803d", "Fruits": "#be185d", "Viandes": "#b91c1c", "Poissons": "#0e7490", "Pain": "#a16207", "Autre": "#374151" };
// [colonnes, lignes, largeur, hauteur, marge haute, marge gauche, écart horizontal, écart vertical]
const SHEETS = {
  "8 par page, 99,1 × 67,7 (type L7165)": [2, 4, 99.1, 67.7, 13.1, 4.65, 2.5, 0],
  "8 par page, 105 × 74": [2, 4, 105, 74, 0.5, 0, 0, 0],
  "14 par page, 99,1 × 38,1 (type L7163)": [2, 7, 99.1, 38.1, 15.15, 4.65, 2.5, 0],
  "21 par page, 63,5 × 38,1 (type L7160)": [3, 7, 63.5, 38.1, 15.15, 7.2, 2.5, 0],
  "24 par page, 70 × 37": [3, 8, 70, 37, 0.5, 0, 0, 0],
  "Personnalisé": null,
};
const FIELDS = ["Colonnes", "Lignes", "Largeur", "Hauteur", "Marge haute", "Marge gauche", "Écart horizontal", "Écart vertical"];

(() => {
  const saved = S.sheet || { name: Object.keys(SHEETS)[0], v: Object.values(SHEETS)[0], skip: 0 };
  const box = document.createElement("div");
  box.innerHTML = `<div class="lotform"><label>Planche A4<select id="s-name">${opts(Object.keys(SHEETS).map((k) => [k, k]))}</select></label>
    <label>Étiquettes déjà utilisées<input id="s-skip" type="number" min="0" value="${saved.skip}"></label></div>
    <details><summary>Modifier les dimensions et les marges (mm)</summary><div class="lotform">${FIELDS.map((f, i) =>
      `<label>${f}<input class="s-v" type="number" step="0.05" min="0" value="${saved.v[i]}"></label>`).join("")}</div></details>`;
  $("l-print").parentElement.before(box);
  $("s-name").value = saved.name;
  const inputs = [...box.querySelectorAll(".s-v")];
  const keep = () => {
    S.sheet = { name: $("s-name").value, v: inputs.map((e) => Number(e.value) || 0), skip: Math.max(0, parseInt($("s-skip").value, 10) || 0) };
    save();
  };
  box.addEventListener("change", (e) => {
    if (e.target.id === "s-name" && SHEETS[e.target.value]) inputs.forEach((el, i) => (el.value = SHEETS[e.target.value][i]));
    else if (e.target.classList.contains("s-v")) $("s-name").value = "Personnalisé";
    keep();
  });

  $("l-print").addEventListener("click", async () => {
    keep();
    const ids = [...document.querySelectorAll(".l-sel:checked")].map((e) => e.value);
    const list = S.lots.filter((l) => ids.includes(l.id)).flatMap((l) => Array(l.count).fill(l));
    if (!list.length) return alert("Cochez au moins un lot.");
    const [cols, rows, w, h, top, left, gx, gy] = S.sheet.v;
    const per = Math.floor(cols) * Math.floor(rows);
    if (per < 1 || w < 20 || h < 20) return alert("Dimensions d'étiquette incorrectes.");
    const skip = S.sheet.skip % per;
    const pages = [];
    list.forEach((l, i) => {
      const pos = i + skip, page = Math.floor(pos / per), n = pos % per;
      const [icon, cat] = STYLE[l.food] || STYLE[l.name] || ["📦", "Autre"];
      const size = Math.min(13, (h / 38) * 8, (w / 63) * 8.5);
      pages[page] = (pages[page] || "") +
        `<div class="label" style="left:${left + (n % cols) * (w + gx)}mm;top:${top + Math.floor(n / cols) * (h + gy)}mm;width:${w}mm;height:${h}mm;font-size:${size}pt;--c:${COLORS[cat]}">
          <em>${cat}</em><i>${icon}</i><b>${esc(l.name)}</b>
          <span>${[esc(l.qty), esc(METHODS[l.method] || "")].filter(Boolean).join(" · ")}</span>
          <span>Créé le ${frDate(l.made)}</span><strong>Fin : ${frDate(l.end)}</strong></div>`;
    });
    $("labels").innerHTML = pages.map((p) => `<div class="sheet">${p || ""}</div>`).join("");
    let page = $("page-rule");
    if (!page) { page = document.createElement("style"); page.id = "page-rule"; document.head.appendChild(page); }
    page.textContent = "@page { size: A4; margin: 0; }";
    document.body.classList.add("print-labels");
    if (!isNative()) return window.print();
    try { await window.Capacitor.Plugins.PrintWebview.print(); }
    catch (e) { alert("Impression impossible : installez la dernière version de l'APK."); }
  });
  window.addEventListener("afterprint", () => {
    if (isNative()) return;
    document.body.classList.remove("print-labels");
    $("page-rule")?.remove();
  });
})();
