/* Bewaren en ophalen in de browser (localStorage).
   Altijd met vangnet: als opslaan niet kan (bijv. privémodus), werkt de trainer gewoon door. */

/* Haal een waarde op; geeft `standaard` terug als er niets staat of het misgaat. */
export function lees(sleutel, standaard) {
  try {
    const tekst = localStorage.getItem(sleutel);
    return tekst === null ? standaard : JSON.parse(tekst);
  } catch (e) {
    return standaard;
  }
}

/* Bewaar een waarde; geeft true terug als het gelukt is. */
export function bewaar(sleutel, waarde) {
  try {
    localStorage.setItem(sleutel, JSON.stringify(waarde));
    return true;
  } catch (e) {
    return false;
  }
}
