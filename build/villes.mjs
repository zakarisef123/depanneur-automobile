// Les villes desservies : les 20 arrondissements de Paris et les 122 communes des Hauts-de-Seine,
// de la Seine-Saint-Denis et du Val-de-Marne. Chaque ville a sa page /depannage-<ville>/.
// Source : build/villes.json, tiré du découpage administratif officiel (Etalab, paquet npm @etalab/decoupage-administratif).
import fs from 'node:fs';

export const VILLES = JSON.parse(fs.readFileSync(new URL('./villes.json', import.meta.url), 'utf8'));

export const DEPS = {
  '75': { nom: 'Paris', dans: 'à Paris', court: 'Paris', id: 'paris' },
  '92': { nom: 'Hauts-de-Seine', dans: 'dans les Hauts-de-Seine', court: 'Hauts-de-Seine (92)', id: 'hauts-de-seine' },
  '93': { nom: 'Seine-Saint-Denis', dans: 'en Seine-Saint-Denis', court: 'Seine-Saint-Denis (93)', id: 'seine-saint-denis' },
  '94': { nom: 'Val-de-Marne', dans: 'dans le Val-de-Marne', court: 'Val-de-Marne (94)', id: 'val-de-marne' },
};

export const villeHref = (v) => `/${v.slug}/`;
export const villesDe = (dep) => VILLES.filter((v) => v.dep === dep);

// « à Boulogne-Billancourt », « au Raincy », « aux Lilas », « à L'Haÿ-les-Roses »
export function aVille(v) {
  if (v.nom.startsWith('Le ')) return 'au ' + v.nom.slice(3);
  if (v.nom.startsWith('Les ')) return 'aux ' + v.nom.slice(4);
  return 'à ' + v.nom;
}
// « de Boulogne-Billancourt », « du Raincy », « des Lilas », « d'Antony »
export function deVille(v) {
  if (v.nom.startsWith('Le ')) return 'du ' + v.nom.slice(3);
  if (v.nom.startsWith('Les ')) return 'des ' + v.nom.slice(4);
  return /^[AEIOUYÉÈÊÎÏÔH]/i.test(v.nom.normalize('NFC')) && !/^Ha[uÿ]/.test(v.nom) ? 'd\u2019' + v.nom : 'de ' + v.nom;
}
// the label in lists: « 15e » for an arrondissement inside the Paris group, the name otherwise
export const courtNom = (v) => (v.dep === '75' ? (v.n === 1 ? '1er' : `${v.n}e`) : v.nom);

// the nearest places, by the distance between their centres (only where the centres are known: the arrondissements)
const R = 6371;
export function km(a, b) {
  const [lo1, la1] = a.map((x) => (x * Math.PI) / 180), [lo2, la2] = b.map((x) => (x * Math.PI) / 180);
  const h = Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export function voisines(v, n = 6) {
  if (!v.centre) return null;
  return VILLES.filter((o) => o !== v && o.centre).map((o) => [km(v.centre, o.centre), o]).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, o]) => o);
}
