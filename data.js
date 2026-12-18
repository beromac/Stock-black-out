// Données du stock. Quantités de référence : 5 adultes, 30 jours.
// Modes de calcul :
//   ppd      : par personne et par jour (dépend des adultes, enfants et du nombre de jours)
//   pp       : par personne, indépendant de la durée
//   fix      : quantité fixe pour le foyer
//   dogPpd   : par chien et par jour (selon la taille du chien)
//   dogFix   : par chien, indépendant de la durée
//   dogOnce  : une seule fois si au moins un chien
// cf : part de la ration adulte pour un enfant (sinon valeur réglable, 60 % par défaut)

const CATS = [
  "Eau",
  "Féculents",
  "Conserves",
  "Laitiers et protéines",
  "Matières grasses et assaisonnements",
  "Énergie et moral",
  "Cuisson",
  "Hygiène et santé",
  "Éclairage et énergie",
  "Chiens",
];

// [catégorie, article, unité, quantité de référence, mode, prix unitaire (€), note, cf, clé]
const RAW = [
  ["Eau", "Eau potable (bidons et bouteilles)", "L", 450, "ppd", 0.3, "3 L par adulte et par jour. Minimum 2 L si vous pouvez purifier de l'eau", 0.7, "eau"],
  ["Eau", "Pastilles de purification", "boîtes", 2, "ppd", 15, "Boîte de 50 pastilles"],
  ["Eau", "Filtre à eau (type Sawyer ou Katadyn)", "pièces", 2, "fix", 30, ""],
  ["Eau", "Eau de Javel non parfumée", "L", 2, "ppd", 2, "Désinfection de l'eau"],

  ["Féculents", "Riz", "kg", 10, "ppd", 2, ""],
  ["Féculents", "Pâtes", "kg", 10, "ppd", 1.8, ""],
  ["Féculents", "Lentilles, pois chiches, haricots secs", "kg", 5, "ppd", 3, ""],
  ["Féculents", "Semoule / couscous", "kg", 3, "ppd", 2, ""],
  ["Féculents", "Farine", "kg", 5, "ppd", 1.2, "Pour des galettes à la poêle, sans four"],
  ["Féculents", "Levure chimique", "sachets", 10, "ppd", 0.3, ""],
  ["Féculents", "Flocons d'avoine / muesli", "kg", 3, "ppd", 3.5, ""],
  ["Féculents", "Purée en flocons", "kg", 2, "ppd", 6, ""],
  ["Féculents", "Biscottes / pain suédois / crackers", "paquets", 15, "ppd", 2, ""],
  ["Féculents", "Pain de mie sous vide", "paquets", 5, "ppd", 2.5, "À manger les premiers jours"],

  ["Conserves", "Légumes (haricots verts, petits pois, maïs, carottes…)", "boîtes", 50, "ppd", 1, ""],
  ["Conserves", "Tomates concassées / coulis", "boîtes", 20, "ppd", 1, ""],
  ["Conserves", "Poisson (thon, sardines, maquereaux)", "boîtes", 40, "ppd", 1.8, ""],
  ["Conserves", "Viande et plats cuisinés (raviolis, cassoulet, chili…)", "boîtes", 40, "ppd", 3, ""],
  ["Conserves", "Légumineuses cuites (pois chiches, haricots rouges)", "boîtes", 20, "ppd", 1.2, ""],
  ["Conserves", "Fruits au sirop / compotes", "boîtes ou gourdes", 30, "ppd", 1.5, "", 1],
  ["Conserves", "Soupes en brique ou en boîte", "unités", 20, "ppd", 1.8, ""],

  ["Laitiers et protéines", "Lait UHT", "L", 30, "ppd", 1.1, "", 1],
  ["Laitiers et protéines", "Lait en poudre", "kg", 3, "ppd", 9, "", 1],
  ["Laitiers et protéines", "Fromages à pâte dure (comté, parmesan)", "kg", 2, "ppd", 15, "À consommer en premier"],
  ["Laitiers et protéines", "Saucisson sec", "pièces", 5, "ppd", 4, "À consommer en premier"],
  ["Laitiers et protéines", "Œufs en poudre (facultatif)", "kg", 1, "ppd", 20, ""],
  ["Laitiers et protéines", "Beurre de cacahuète", "pots", 5, "ppd", 3.5, ""],
  ["Laitiers et protéines", "Protéines de soja texturé", "kg", 1, "ppd", 8, ""],

  ["Matières grasses et assaisonnements", "Huile (olive, tournesol)", "L", 5, "ppd", 3, ""],
  ["Matières grasses et assaisonnements", "Sucre", "kg", 3, "ppd", 1.3, ""],
  ["Matières grasses et assaisonnements", "Miel", "kg", 2, "ppd", 10, ""],
  ["Matières grasses et assaisonnements", "Confiture / pâte à tartiner", "pots", 10, "ppd", 3, "", 1],
  ["Matières grasses et assaisonnements", "Sel", "kg", 2, "ppd", 0.6, ""],
  ["Matières grasses et assaisonnements", "Bouillons cubes", "cubes", 50, "ppd", 0.1, ""],
  ["Matières grasses et assaisonnements", "Épices, herbes, moutarde, vinaigre, sauce soja", "lot", 1, "fix", 20, ""],

  ["Énergie et moral", "Fruits secs et oléagineux (abricots, raisins, dattes, amandes, noix)", "kg", 4, "ppd", 12, ""],
  ["Énergie et moral", "Barres de céréales", "barres", 30, "ppd", 0.5, "", 1],
  ["Énergie et moral", "Chocolat", "kg", 3, "ppd", 10, "", 1],
  ["Énergie et moral", "Biscuits secs", "paquets", 15, "ppd", 2, "", 1],
  ["Énergie et moral", "Café (soluble ou moulu)", "kg", 2, "ppd", 14, "", 0],
  ["Énergie et moral", "Thé / infusions", "boîtes", 5, "ppd", 3, "", 0.4],
  ["Énergie et moral", "Jus de fruits en brique", "L", 20, "ppd", 1.3, "", 1],

  ["Cuisson", "Réchaud à gaz de camping (ou multi-combustible)", "pièce", 1, "fix", 35, ""],
  ["Cuisson", "Cartouches de gaz", "cartouches", 30, "ppd", 2.5, "Ou 2 à 3 bouteilles avec un réchaud adapté", 1],
  ["Cuisson", "Briquets", "pièces", 5, "fix", 1.5, ""],
  ["Cuisson", "Allumettes", "boîtes", 5, "fix", 0.5, ""],
  ["Cuisson", "Casseroles et poêle", "lot", 1, "fix", 40, ""],
  ["Cuisson", "Ouvre-boîtes manuel", "pièces", 2, "fix", 8, ""],
  ["Cuisson", "Vaisselle jetable", "lot", 1, "fix", 15, "Pour économiser l'eau"],

  ["Hygiène et santé", "Papier toilette", "rouleaux", 30, "ppd", 0.4, "", 1],
  ["Hygiène et santé", "Sacs poubelle", "rouleaux", 3, "ppd", 3, "", 1],
  ["Hygiène et santé", "Lingettes", "paquets", 10, "ppd", 2, "", 1],
  ["Hygiène et santé", "Savon", "pains", 10, "ppd", 1.5, "", 1],
  ["Hygiène et santé", "Gel hydroalcoolique", "flacons", 5, "ppd", 3, "", 1],
  ["Hygiène et santé", "Trousse de secours", "pièce", 1, "fix", 25, ""],
  ["Hygiène et santé", "Traitements médicaux personnels", "lots", 5, "pp", null, "1 à 3 mois d'avance par personne. Prix à renseigner", 1],

  ["Éclairage et énergie", "Lampes frontales", "pièces", 5, "pp", 12, "Une par personne", 1],
  ["Éclairage et énergie", "Bougies", "pièces", 30, "ppd", 0.5, "", 1],
  ["Éclairage et énergie", "Piles", "pièces", 40, "ppd", 0.5, "", 1],
  ["Éclairage et énergie", "Radio à manivelle", "pièce", 1, "fix", 25, ""],
  ["Éclairage et énergie", "Batterie externe", "pièces", 2, "fix", 20, ""],
];

// Articles pour les chiens. rates : quantité par chien et par jour selon la taille (S, M, L).
const DOG_RAW = [
  { cat: "Chiens", name: "Croquettes", unit: "kg", mode: "dogPpd", rates: { S: 0.15, M: 0.3, L: 0.5 }, price: 3, note: "Environ 150 g (petit), 300 g (moyen) ou 500 g (grand) par jour" },
  { cat: "Chiens", k: "eau-chien", name: "Eau supplémentaire pour les chiens", unit: "L", mode: "dogPpd", rates: { S: 0.5, M: 1, L: 1.5 }, price: 0.3, note: "Environ 0,5 L (petit), 1 L (moyen) ou 1,5 L (grand) par jour" },
  { cat: "Chiens", name: "Sacs à déjections", unit: "rouleaux", mode: "dogPpd", rates: { S: 0.1, M: 0.1, L: 0.1 }, price: 2, note: "Rouleau de 20 sacs" },
  { cat: "Chiens", name: "Gamelles (nourriture et eau)", unit: "pièces", mode: "dogFix", base: 2, price: 5, note: "" },
  { cat: "Chiens", name: "Antiparasitaire (puces, tiques)", unit: "traitements", mode: "dogFix", base: 1, price: 12, note: "" },
  { cat: "Chiens", name: "Traitements habituels du chien", unit: "lots", mode: "dogFix", base: 1, price: null, note: "Selon l'ordonnance du vétérinaire. Prix à renseigner" },
  { cat: "Chiens", name: "Laisse ou harnais de rechange", unit: "pièces", mode: "dogFix", base: 1, price: 12, note: "" },
  { cat: "Chiens", name: "Trousse de soins pour chien", unit: "pièce", mode: "dogOnce", base: 1, price: 15, note: "Désinfectant, compresses, bande, pince à tiques" },
];

const ITEMS = RAW.map((r, i) => ({
  id: "i" + i,
  k: r[8],
  cat: r[0],
  name: r[1],
  unit: r[2],
  base: r[3],
  mode: r[4],
  price: r[5],
  note: r[6] || "",
  cf: r[7],
})).concat(
  DOG_RAW.map((d, i) => ({ id: "d" + i, k: d.k, cat: d.cat, name: d.name, unit: d.unit, base: d.base, mode: d.mode, rates: d.rates, price: d.price, note: d.note || "", cf: undefined }))
);

if (typeof module !== "undefined") module.exports = { CATS, ITEMS };
