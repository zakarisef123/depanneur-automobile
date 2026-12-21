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

// ---------------------------------------------------------------- interactive zone map
// A real street map (Leaflet 1.9.4, vendored in assets/vendor/leaflet; standard tiles © OpenStreetMap contributors)
// with every arrondissement and commune drawn over it from assets/zones.json (node build/map.mjs).
// Leaflet and the zones load only when the map comes near the screen; each zone opens its page.
export function zoneMap({ id = 'zmap' } = {}) {
  const count = (d) => VILLES.filter((v) => v.dep === d).length;
  return `<div class="lmap" data-lmap>
        <div class="lmap__map" id="${id}" role="region" aria-label="Carte de Paris et de la petite couronne : chaque arrondissement et chaque ville ouvre sa page de dépannage"></div>
        <p class="lmap__info" aria-hidden="true"><span class="lmap__name">Paris et la petite couronne</span><span class="lmap__hint">Choisissez votre ville sur la carte</span></p>
        <ul class="lmap__legend">
          <li class="lmap__k lmap__k--75">Paris, ${count('75')} arrondissements</li>
          <li class="lmap__k lmap__k--92">Hauts-de-Seine, ${count('92')} villes</li>
          <li class="lmap__k lmap__k--93">Seine-Saint-Denis, ${count('93')} villes</li>
          <li class="lmap__k lmap__k--94">Val-de-Marne, ${count('94')} villes</li>
        </ul>
      </div>
      <script type="module">${LMAP_JS}</script>`;
}
const LMAP_JS = `
const COL = { '75': '#f5b800', '92': '#e0a100', '93': '#b8860b', '94': '#d98a00' };
const boxes = [...document.querySelectorAll('[data-lmap]:not([data-on])')];
let lib;
const css = (href) => new Promise((ok) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = ok; document.head.append(l); });
const js = (src) => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.append(s); });
const load = () => lib || (lib = Promise.all([css('/assets/vendor/leaflet/leaflet.css'), js('/assets/vendor/leaflet/leaflet.js'), fetch('/assets/zones.json').then((r) => r.json())]).then(([, , z]) => z));
function mount(box, zones) {
  const L = window.L, el = box.querySelector('.lmap__map'), name = box.querySelector('.lmap__name'), hint = box.querySelector('.lmap__hint');
  const n0 = name.textContent, h0 = hint.textContent;
  const touch = matchMedia('(pointer: coarse)').matches;
  const map = L.map(el, { scrollWheelZoom: false, dragging: !touch, tap: false, zoomSnap: 0.25, minZoom: 10, maxZoom: 17, attributionControl: true });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">les contributeurs d\\u2019OpenStreetMap</a>' }).addTo(map);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  const base = (f) => ({ color: '#141414', weight: f.properties.dep === '75' ? 1.2 : 0.8, opacity: 0.55, fillColor: COL[f.properties.dep], fillOpacity: f.properties.dep === '75' ? 0.34 : 0.2 });
  const show = (f) => { name.textContent = f ? f.properties.name : n0; hint.textContent = f ? (touch ? 'Touchez encore pour ouvrir sa page' : 'Cliquez pour ouvrir sa page') : h0; box.classList.toggle('is-on', !!f); };
  let picked = null;
  const layer = L.geoJSON(zones, {
    style: base,
    onEachFeature(f, l) {
      l.bindTooltip(f.properties.name, { sticky: true, direction: 'top', offset: [0, -8], className: 'lmap__tip' });
      l.on('mouseover', () => { l.setStyle({ fillColor: '#141414', fillOpacity: 0.55, weight: 2, opacity: 1 }); l.bringToFront(); show(f); });
      l.on('mouseout', () => { if (picked === l) return; layer.resetStyle(l); show(picked ? picked.feature : null); });
      l.on('click', () => {
        if (touch && picked !== l) { if (picked) layer.resetStyle(picked); picked = l; l.setStyle({ fillColor: '#141414', fillOpacity: 0.55, weight: 2, opacity: 1 }); show(f); return; }
        location.href = f.properties.href;
      });
    },
  }).addTo(map);
  for (const f of zones.features) if (f.properties.num) L.marker(f.properties.at, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'lmap__num', html: f.properties.num, iconSize: [24, 24] }) }).addTo(map);
  const fit = () => map.fitBounds(layer.getBounds(), { padding: [12, 12] });
  fit();
  new ResizeObserver(() => { map.invalidateSize(); }).observe(el);
  box.classList.add('is-ready');
}
const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); load().then((z) => mount(e.target, z)).catch(() => e.target.classList.add('is-off')); } }, { rootMargin: '600px 0px' });
for (const b of boxes) { b.dataset.on = '1'; io.observe(b); }
`;
