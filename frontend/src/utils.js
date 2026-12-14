// "2026-12-08" -> "08/12/2026" (les dates arrivent en texte grâce à dateStrings dans db.js)
export function formatDate(date) {
  return date ? date.slice(0, 10).split("-").reverse().join("/") : "";
}

// Date du jour en heure locale, au format "2026-12-14" (pour préremplir les champs date)
export function aujourdhui() {
  const d = new Date();
  const mois = String(d.getMonth() + 1).padStart(2, "0");
  const jour = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mois}-${jour}`;
}
