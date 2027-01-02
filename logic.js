// Calcul des quantités (séparé de l'interface pour pouvoir être testé).

function roundQty(q, unit) {
  if (!(q > 0)) return 0;
  const v = q - 1e-9;
  if ((unit === "kg" || unit === "L") && v < 5) return Math.ceil(v * 2) / 2;
  return Math.ceil(v);
}

function effectiveCf(it, st) {
  return it.cf === undefined ? st.cf : it.cf;
}

function rawQty(it, st) {
  const people = st.adults + st.children * effectiveCf(it, st);
  switch (it.mode) {
    case "ppd":
      return (it.base / 150) * st.days * people;
    case "pp":
      return (it.base / 5) * people;
    case "fix":
      return it.base;
    case "dogPpd":
      return it.rates[st.dogSize] * st.days * st.dogs;
    case "dogFix":
      return it.base * st.dogs;
    case "dogOnce":
      return st.dogs > 0 ? it.base : 0;
    case "kidOnce":
      return st.children > 0 ? it.base : 0;
    default:
      return 0;
  }
}

function qtyOf(it, st) {
  return roundQty(rawQty(it, st), it.unit);
}

// ---------- Export / import du foyer entre téléphones ----------

// Ce qui est envoyé : le foyer, les cases cochées, prix, dates, radios et contacts.
// Les réglages propres à chaque téléphone (notifications) restent sur place.
function snapshot(S) {
  return {
    app: "stock-blackout", v: 1, at: new Date().toISOString(),
    adults: S.adults, children: S.children, dogs: S.dogs, dogSize: S.dogSize, days: S.days, cf: S.cf,
    alertDays: S.alertDays, dept: S.dept, items: S.items, radios: S.radios, contacts: S.contacts, lots: S.lots,
  };
}

// Un code reçu n'est jamais cru sur parole : on ne garde que des valeurs valides et connues.
function cleanSnapshot(raw, ids) {
  if (!raw || typeof raw !== "object" || raw.app !== "stock-blackout" || raw.v !== 1) {
    throw new Error("Ce code n'est pas une sauvegarde Stock blackout.");
  }
  const num = (v, min, max, d) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : d;
  };
  const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const out = {
    adults: num(raw.adults, 0, 30, 5),
    children: num(raw.children, 0, 30, 0),
    dogs: num(raw.dogs, 0, 10, 0),
    days: num(raw.days, 1, 365, 30),
    dogSize: ["S", "M", "L"].includes(raw.dogSize) ? raw.dogSize : "M",
    cf: [0.4, 0.5, 0.6, 0.75, 1].includes(raw.cf) ? raw.cf : 0.6,
    alertDays: [7, 14, 30, 60, 90].includes(raw.alertDays) ? raw.alertDays : 30,
    dept: typeof raw.dept === "string" && /^\d{2}$/.test(raw.dept) ? raw.dept : "",
    at: typeof raw.at === "string" && !isNaN(Date.parse(raw.at)) ? raw.at : "",
    items: {},
    radios: {},
    contacts: null,
  };
  const ri = raw.items && typeof raw.items === "object" ? raw.items : {};
  for (const id of ids) {
    const s = Object.prototype.hasOwnProperty.call(ri, id) ? ri[id] : null;
    if (!s || typeof s !== "object") continue;
    const o = {};
    if (s.checked === true) o.checked = true;
    if (s.price === null) o.price = null;
    else if (typeof s.price === "number" && Number.isFinite(s.price) && s.price >= 0 && s.price < 100000) o.price = s.price;
    if (typeof s.expiry === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s.expiry)) o.expiry = s.expiry;
    if (Object.keys(o).length) out.items[id] = o;
  }
  const rr = raw.radios && typeof raw.radios === "object" ? raw.radios : {};
  for (const k of ["inter", "info", "ici", "otherName", "otherFreq"]) {
    const v = str(Object.prototype.hasOwnProperty.call(rr, k) ? rr[k] : "", 40);
    if (v) out.radios[k] = v;
  }
  if (Array.isArray(raw.contacts)) {
    out.contacts = raw.contacts
      .slice(0, 50)
      .map((c) => ({ label: str(c && c.label, 60), number: str(c && c.number, 30) }))
      .filter((c) => c.label || c.number);
  }
  out.lots = null;
  if (Array.isArray(raw.lots)) {
    const day = /^\d{4}-\d{2}-\d{2}$/;
    out.lots = raw.lots.slice(0, 2000).filter((l) => l && day.test(l.made) && day.test(l.end)).map((l) => ({
      id: str(l.id, 20), name: str(l.name, 40), qty: str(l.qty, 20), place: str(l.place, 30),
      count: num(l.count, 1, 100, 1), method: str(l.method, 10), food: str(l.food, 60), item: str(l.item, 60), amount: Number(l.amount) || 0, made: l.made, end: l.end,
    }));
  }
  return out;
}

// Fusion : on garde ce téléphone et on y ajoute ce qui manque.
// Case cochée si l'un des deux l'a cochée ; prix : celui de ce téléphone s'il existe ;
// péremption : la plus proche des deux (la plus prudente) ; contacts : réunis sans doublon.
function mergeSnapshot(S, c) {
  const items = {};
  for (const id of new Set([...Object.keys(S.items), ...Object.keys(c.items)])) {
    const a = S.items[id] || {};
    const b = c.items[id] || {};
    const o = {};
    if (a.checked || b.checked) o.checked = true;
    if (a.price !== undefined) o.price = a.price;
    else if (b.price !== undefined) o.price = b.price;
    if (a.expiry && b.expiry) o.expiry = a.expiry < b.expiry ? a.expiry : b.expiry;
    else if (a.expiry || b.expiry) o.expiry = a.expiry || b.expiry;
    if (Object.keys(o).length) items[id] = o;
  }
  const digits = (s) => String(s || "").replace(/\D/g, "");
  const same = (x, y) => x.toLowerCase() === y.toLowerCase();
  const contacts = (S.contacts || []).map((x) => ({ label: x.label, number: x.number }));
  for (const k of c.contacts || []) {
    if (contacts.some((x) => same(x.label, k.label) && digits(x.number) === digits(k.number))) continue;
    const blank = contacts.find((x) => same(x.label, k.label) && !x.number);
    if (blank && k.number) blank.number = k.number;
    else contacts.push({ label: k.label, number: k.number });
  }
  const radios = Object.assign({}, c.radios, S.radios);
  for (const k of Object.keys(radios)) if (!radios[k]) radios[k] = c.radios[k] || "";
  const lots = [...new Map([...(c.lots || []), ...(S.lots || [])].map((l) => [l.id, l])).values()];
  return { lots, items, contacts, radios, dept: S.dept || c.dept };
}

if (typeof module !== "undefined") module.exports = { roundQty, rawQty, qtyOf, effectiveCf, snapshot, cleanSnapshot, mergeSnapshot };
