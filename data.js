// Données du stock. Quantités de référence : 5 adultes, 30 jours.
// Modes de calcul :
//   ppd      : par personne et par jour (dépend des adultes, enfants et du nombre de jours)
//   pp       : par personne, indépendant de la durée
//   fix      : quantité fixe pour le foyer
//   dogPpd   : par chien et par jour (selon la taille du chien)
//   dogFix   : par chien, indépendant de la durée
//   dogOnce  : une seule fois si au moins un chien
//   kidOnce  : une seule fois si au moins un enfant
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
  "Chaleur et sécurité",
  "Communication et outils",
  "Trousse de secours",
  "Chiens",
];

// Conseils affichés sous le titre d'une catégorie.
const CAT_NOTES = {
  "Chaleur et sécurité": "Danger : un réchaud, un barbecue, un brasero ou un groupe électrogène ne s'utilisent jamais dans une pièce fermée (monoxyde de carbone). Aérez toujours et ne laissez jamais une bougie sans surveillance.",
  "Trousse de secours": "Rangez le tout dans une boîte étanche, à un endroit connu de tous. Vérifiez les dates tous les 6 mois. Pour les médicaments, demandez conseil à votre pharmacien (allergies, doses, enfants). Une formation aux premiers secours (PSC1) est fortement conseillée. Urgences : 15 (SAMU), 18 (pompiers), 17 (police), 112 (numéro européen).",
};

// [catégorie, article, unité, quantité de référence, mode, prix unitaire (€), note, cf, clé]
const RAW = [
  ["Eau", "Eau potable (bidons et bouteilles)", "L", 450, "ppd", 0.3, "3 L par adulte et par jour. Minimum 2 L si vous pouvez purifier de l'eau", 0.7, "eau"],
  ["Eau", "Pastilles de purification", "boîtes", 2, "ppd", 15, "Boîte de 50 pastilles"],
  ["Eau", "Filtre à eau (type Sawyer ou Katadyn)", "pièces", 2, "fix", 30, ""],
  ["Eau", "Eau de Javel non parfumée", "L", 2, "ppd", 2, "Désinfection de l'eau"],
  ["Eau", "Bidons alimentaires de 20 L (avec robinet)", "bidons", 25, "ppd", 4, "Pour stocker l'eau. À remplir avant une coupure annoncée, baignoire et casseroles comprises", 0.7],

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
  ["Énergie et moral", "Jeux de cartes, jeux de société, livres", "lot", 1, "fix", 15, "Pour tenir le moral sans écran"],
  ["Énergie et moral", "Jeux, livres et coloriages pour enfants", "lot", 1, "kidOnce", 15, ""],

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
  ["Hygiène et santé", "Brosses à dents", "pièces", 5, "pp", 2, "", 1],
  ["Hygiène et santé", "Dentifrice", "tubes", 2, "ppd", 2, "", 1],
  ["Hygiène et santé", "Toilettes de secours (seau avec couvercle, sacs, litière ou chaux)", "lot", 1, "fix", 20, "Sans eau courante, les toilettes ne se vident plus"],

  ["Éclairage et énergie", "Lampes frontales", "pièces", 5, "pp", 12, "Une par personne. Mains libres pour cuisiner et se déplacer", 1],
  ["Éclairage et énergie", "Lampes torches robustes", "pièces", 2, "fix", 10, ""],
  ["Éclairage et énergie", "Lanternes LED (piles ou solaires)", "pièces", 3, "fix", 12, "Pour éclairer les pièces de vie, plus sûr que les bougies"],
  ["Éclairage et énergie", "Bougies", "pièces", 30, "ppd", 0.5, "En complément seulement (risque d'incendie)", 1],
  ["Éclairage et énergie", "Piles AA", "pièces", 40, "ppd", 0.5, "Vérifiez le format utilisé par vos lampes et votre radio", 1],
  ["Éclairage et énergie", "Piles AAA", "pièces", 20, "ppd", 0.5, "", 1],
  ["Éclairage et énergie", "Radio à manivelle, solaire ou à piles", "pièce", 1, "fix", 25, "Pour suivre les consignes des autorités sur les radios publiques"],
  ["Éclairage et énergie", "Batteries externes (powerbanks)", "pièces", 5, "pp", 20, "Une par personne, à garder chargée", 1],
  ["Éclairage et énergie", "Panneau solaire portable", "pièce", 1, "fix", 40, "Recharge téléphones et batteries"],
  ["Éclairage et énergie", "Câbles de recharge (USB-C, Lightning…)", "pièces", 3, "fix", 8, ""],

  ["Chaleur et sécurité", "Couvertures de survie", "pièces", 5, "pp", 2, "Une par personne", 1],
  ["Chaleur et sécurité", "Couvertures chaudes ou sacs de couchage", "pièces", 5, "pp", 35, "Un par personne. Sans chauffage, la nuit peut être très froide", 1],
  ["Chaleur et sécurité", "Vêtements chauds, bonnets, gants, chaussettes", "lots", 5, "pp", null, "À regrouper au même endroit. Prix à renseigner", 1],
  ["Chaleur et sécurité", "Bouillottes", "pièces", 3, "fix", 8, "Se réchauffent avec l'eau du réchaud"],
  ["Chaleur et sécurité", "Détecteur de monoxyde de carbone à piles", "pièce", 1, "fix", 25, "Indispensable dès que vous utilisez un réchaud ou un chauffage d'appoint"],
  ["Chaleur et sécurité", "Détecteur de fumée à piles", "pièce", 1, "fix", 12, "Vérifiez la pile"],
  ["Chaleur et sécurité", "Extincteur (poudre ABC, 2 kg ou plus)", "pièce", 1, "fix", 30, ""],
  ["Chaleur et sécurité", "Couverture anti-feu", "pièce", 1, "fix", 15, ""],

  ["Communication et outils", "Sifflets", "pièces", 5, "pp", 1.5, "Un par personne, pour signaler sa présence", 1],
  ["Communication et outils", "Talkies-walkies (facultatif)", "paires", 1, "fix", 30, "Pour communiquer avec les voisins ou entre étages"],
  ["Communication et outils", "Multi-outil ou couteau", "pièces", 2, "fix", 25, ""],
  ["Communication et outils", "Ruban adhésif toilé", "rouleaux", 2, "fix", 5, ""],
  ["Communication et outils", "Cordelette", "rouleau", 1, "fix", 8, ""],
  ["Communication et outils", "Clé de coupure eau / gaz (selon logement)", "pièce", 1, "fix", 10, "Repérez aussi le disjoncteur et les arrivées d'eau et de gaz"],
  ["Communication et outils", "Cartes routières ou plan papier", "lot", 1, "fix", 8, "Le GPS du téléphone ne sera peut-être plus disponible"],
  ["Communication et outils", "Carnet et stylos", "lot", 1, "fix", 5, ""],
  ["Communication et outils", "Pochette étanche de documents importants", "pochette", 1, "fix", 5, "Copies papier des pièces d'identité, assurances, ordonnances, numéros de téléphone"],
  ["Communication et outils", "Espèces en petites coupures", "lot", 1, "fix", null, "Cartes bancaires et distributeurs ne fonctionnent pas sans courant. Montant à votre choix"],

  ["Trousse de secours", "Boîte ou sac étanche pour la trousse", "pièce", 1, "fix", 15, ""],
  ["Trousse de secours", "Fiche des numéros d'urgence et infos médicales (papier)", "fiche", 1, "fix", 0, "15, 18, 17, 112. Allergies, groupes sanguins, médecin traitant"],
  ["Trousse de secours", "Manuel ou livret de premiers secours", "pièce", 1, "fix", 8, ""],
  ["Trousse de secours", "Traitements personnels et copies des ordonnances", "lots", 5, "pp", null, "1 à 3 mois d'avance par personne. Prix à renseigner", 1],
  ["Trousse de secours", "Thermomètre médical", "pièce", 1, "fix", 10, "Prévoir une pile de rechange"],
  ["Trousse de secours", "Compresses stériles (boîtes)", "boîtes", 4, "pp", 3.5, "", 1],
  ["Trousse de secours", "Bandes de gaze et bandes extensibles", "rouleaux", 5, "pp", 2, "", 1],
  ["Trousse de secours", "Sparadrap / ruban microporeux", "rouleaux", 2, "fix", 3, ""],
  ["Trousse de secours", "Pansements assortis (boîtes)", "boîtes", 5, "pp", 3.5, "", 1],
  ["Trousse de secours", "Pansements pour ampoules (hydrocolloïdes)", "boîtes", 1, "fix", 6, ""],
  ["Trousse de secours", "Bandage triangulaire (écharpe)", "pièces", 2, "fix", 3, ""],
  ["Trousse de secours", "Antiseptique en unidoses (type chlorhexidine)", "boîtes", 5, "pp", 4, "Pour nettoyer les plaies", 1],
  ["Trousse de secours", "Sérum physiologique en unidoses", "boîtes", 5, "pp", 3, "Rinçage des yeux et des plaies", 1],
  ["Trousse de secours", "Gel pour brûlures (hydrogel)", "pièces", 2, "fix", 6, "Refroidir d'abord la brûlure à l'eau"],
  ["Trousse de secours", "Gants jetables non stériles (boîte de 100)", "boîte", 1, "fix", 8, ""],
  ["Trousse de secours", "Masques chirurgicaux ou FFP2", "pièces", 10, "pp", 0.5, "", 1],
  ["Trousse de secours", "Ciseaux à bandage", "pièce", 1, "fix", 6, ""],
  ["Trousse de secours", "Pince à épiler et pince à tiques", "lot", 1, "fix", 4, ""],
  ["Trousse de secours", "Épingles de sûreté", "lot", 1, "fix", 2, ""],
  ["Trousse de secours", "Paracétamol (douleur, fièvre)", "boîtes", 5, "pp", 2.5, "Respectez la notice et ne cumulez pas avec d'autres produits qui en contiennent", 1],
  ["Trousse de secours", "Sels de réhydratation orale", "sachets", 20, "pp", 0.6, "En cas de diarrhée ou de vomissements, surtout avec une eau douteuse", 1],
  ["Trousse de secours", "Antihistaminique (allergies, piqûres)", "boîte", 1, "fix", 5, "Sur avis du pharmacien"],
  ["Trousse de secours", "Paracétamol pédiatrique adapté au poids", "boîte", 1, "kidOnce", 4, "Dose selon le poids de l'enfant : notice et conseil du pharmacien"],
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

// Numéros d'urgence en France (vérifiés sur service-public.gouv.fr et le site d'EDF, décembre 2026).
const EMERGENCY = [
  {
    group: "Urgences vitales (gratuites, 24 h/24)",
    items: [
      { n: "112", tel: "112", label: "Numéro d'urgence européen", note: "Fonctionne depuis un fixe ou un mobile et vous oriente vers le bon service. Pendant une panne, il peut être indisponible dans les zones couvertes par peu d'antennes mobiles." },
      { n: "15", tel: "15", label: "SAMU, urgences médicales", note: "Malaise, blessure grave. Si une personne ne respire pas ou est inconsciente, appelez le 15." },
      { n: "18", tel: "18", label: "Pompiers", note: "Incendie, accident, personne en danger, inondation." },
      { n: "17", tel: "17", label: "Police secours, gendarmerie", note: "Accident, trouble à l'ordre public, délit en cours." },
      { n: "114", sms: "114", label: "Urgences par SMS (sourds et malentendants)", note: "Aussi pour les personnes sourdes-aveugles ou aphasiques. Indiquez votre nom, votre adresse précise et la raison de l'appel." },
    ],
  },
  {
    group: "Panne et sécurité du logement",
    items: [
      { n: "0 800 47 33 33", tel: "0800473333", label: "Urgence gaz (GRDF), 24 h/24", note: "Odeur de gaz : aérez, pas de flamme ni d'interrupteur, sortez et appelez de l'extérieur." },
      { special: "enedis", label: "Panne d'électricité (Enedis), 24 h/24", note: "Au prix d'un appel local. Vérifiez d'abord votre disjoncteur et si vos voisins sont aussi sans courant. Plus d'infos sur enedis.fr." },
    ],
  },
  {
    group: "Autres numéros utiles",
    items: [
      { n: "196", tel: "196", label: "Secours en mer (CROSS), depuis la côte", note: "Gratuit. Depuis la côte, le 112 fonctionne aussi." },
      { n: "119", tel: "119", label: "Enfance en danger", note: "Enfant ou adolescent victime de violences, ou inquiétude pour un enfant. Gratuit, confidentiel, 24 h/24." },
      { n: "3114", tel: "3114", label: "Prévention du suicide", note: "Gratuit, 24 h/24, pour une personne en détresse ou inquiète pour un proche." },
      { n: "39 19", tel: "3919", label: "Violences faites aux femmes", note: "Gratuit, anonyme, 24 h/24. Ce n'est pas un numéro d'urgence : en danger immédiat, appelez le 17 ou le 112." },
      { n: "—", label: "Intoxication, empoisonnement", note: "Appelez le centre antipoison de votre région (notez son numéro dans vos contacts ci-dessous). Si la personne ne respire pas ou est inconsciente, appelez le 15." },
    ],
  },
];

// Alertes officielles (sources : service-public.gouv.fr, interieur.gouv.fr, info.gouv.fr).
const ALERT_INFO = [
  {
    t: "Sirène (signal national d'alerte)",
    d: "Un son montant et descendant répété 3 fois, avec 5 secondes d'intervalle, signale un danger. Mettez-vous à l'abri dans un bâtiment, restez loin des fenêtres, n'allumez pas de flamme, n'utilisez pas l'ascenseur, n'allez pas chercher vos enfants à l'école et n'appelez les secours que pour une urgence vitale. Écoutez les radios de Radio France (par exemple France Inter, franceinfo et ICI). Un son continu de 30 secondes annonce la fin de l'alerte.",
  },
  {
    t: "FR-Alert",
    d: "Alerte reçue directement sur le téléphone, sans application ni inscription. Lisez tout le message et suivez les consignes. Un téléphone éteint ou en mode avion ne la reçoit pas.",
  },
  {
    t: "Coupures d'électricité annoncées",
    d: "L'application Ecowatt et le site monecowatt.fr permettent de savoir si votre adresse est concernée par une coupure.",
  },
];

// Les fréquences varient d'une ville à l'autre : l'utilisateur les note lui-même dans l'application.
const RADIOS = [
  { k: "inter", name: "France Inter" },
  { k: "info", name: "franceinfo" },
  { k: "ici", name: "ICI, radio locale (ex-France Bleu)" },
];

if (typeof module !== "undefined") module.exports = { CATS, ITEMS, CAT_NOTES, EMERGENCY, ALERT_INFO, RADIOS };
