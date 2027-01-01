"use strict";
// Onglets par thème : on range les blocs existants, sans changer leur fonctionnement.
const TABS = [
  ["accueil", "🏠", "Accueil", "#1f5f3a"],
  ["vivres", "🥫", "Vivres", "#b45309"],
  ["sante", "🩹", "Santé", "#be185d"],
  ["materiel", "🔦", "Matériel", "#1d4ed8"],
  ["stock", "🏷️", "Stock", "#6d28d9"],
  ["urgences", "🆘", "Urgences", "#b91c1c"],
];
const LOOK = {
  "Eau": ["💧", "vivres"], "Féculents": ["🌾", "vivres"], "Conserves": ["🥫", "vivres"],
  "Laitiers et protéines": ["🥛", "vivres"], "Matières grasses et assaisonnements": ["🫒", "vivres"],
  "Énergie et moral": ["🍫", "vivres"], "Cuisson": ["🔥", "vivres"], "Chiens": ["🐕", "vivres"],
  "Hygiène et santé": ["🧼", "sante"], "Trousse de secours": ["⛑️", "sante"],
  "Éclairage et énergie": ["🔋", "materiel"], "Chaleur et sécurité": ["🧣", "materiel"], "Communication et outils": ["📻", "materiel"],
};

(() => {
  const q = (s) => document.querySelector(s);
  const style = document.createElement("style");
  style.textContent = Object.entries(LOOK).map(([cat, [icon, tab]]) =>
    `.cat[data-cat="${cat}"] summary span::before{content:"${icon} "}` +
    `body:not([data-tab="${tab}"]):not(.searching) .cat[data-cat="${cat}"]{display:none}`).join("");
  document.head.appendChild(style);

  const place = (sel, tabs) => { const e = q(sel); if (e) e.dataset.in = tabs; };
  place('section[aria-label="Foyer"]', "accueil");
  place("#summary", "accueil");
  place("#alerts", "accueil");
  place("#partage", "accueil");
  place(".actions", "accueil");
  place(".foot", "accueil");
  place(".tools", "vivres sante materiel");
  place("#list", "vivres sante materiel");
  place("#lots", "stock");
  place("#urgences", "urgences");

  const nav = document.createElement("nav");
  nav.className = "tabs";
  nav.innerHTML = TABS.map(([id, icon, name, color]) =>
    `<button type="button" data-tab="${id}" style="--c:${color}"><span aria-hidden="true">${icon}</span>${name}</button>`).join("");
  document.body.appendChild(nav);

  function show(id) {
    const color = TABS.find((t) => t[0] === id)[3];
    document.body.dataset.tab = id;
    document.body.style.setProperty("--tab", color);
    q(".top").style.background = color;
    document.querySelectorAll("main [data-in]").forEach((e) => e.classList.toggle("off", !e.dataset.in.split(" ").includes(id)));
    nav.querySelectorAll("button").forEach((b) => b.setAttribute("aria-current", b.dataset.tab === id));
    if (id === "stock") q("#lots").open = true;
    if (id === "urgences") q("#urgences").open = true;
    window.scrollTo(0, 0);
  }
  nav.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) show(b.dataset.tab); });
  q(".sos").addEventListener("click", (e) => { e.stopPropagation(); show("urgences"); });
  q("#search").addEventListener("input", (e) => document.body.classList.toggle("searching", !!e.target.value.trim()));

  // Les catégories démarrent repliées : on ouvre seulement celle qu'on veut.
  CATS.forEach((c) => (view.closed[c] = true));
  renderList();
  show("accueil");
})();
