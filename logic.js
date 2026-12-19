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

if (typeof module !== "undefined") module.exports = { roundQty, rawQty, qtyOf, effectiveCf };
