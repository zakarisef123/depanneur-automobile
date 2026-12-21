// Builds assets/zones.json once from the official boundaries in build/geo (geo.api.gouv.fr, Etalab):
// every Paris arrondissement and every commune of the 92, 93 and 94 as a simplified GeoJSON polygon
// (longitude, latitude), with its name, its page and, for an arrondissement, the point where its number sits.
// The interactive map (zoneMap in build/villes.mjs) draws them over the street map.
// Run: node build/map.mjs
import fs from 'node:fs';
import { VILLES, villeHref, courtNom } from './villes.mjs';

const byCode = new Map(VILLES.map((v) => [v.code, v]));
const feats = ['75', '92', '93', '94'].flatMap((d) => JSON.parse(fs.readFileSync(new URL(`./geo/c${d}.json`, import.meta.url), 'utf8')).features.map((f) => ({ ...f, dep: d })));
const polys = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
// longitude scaled by cos(latitude) so the tolerance is the same both ways
const K = Math.cos((48.85 * Math.PI) / 180);
const TOL = 0.00012; // about 13 m
function simplify(pts) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let dmax = 0, idx = -1;
    const ax = pts[a][0] * K, ay = pts[a][1], bx = pts[b][0] * K, by = pts[b][1], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] * K - dx * pts[i][1] + bx * ay - by * ax) / len; if (d > dmax) { dmax = d; idx = i; } }
    if (dmax > TOL) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
// a closed ring starts and ends on the same point: cut it at its farthest point and simplify both halves
function simplifyRing(pts) {
  let m = 0, dm = -1;
  for (let i = 1; i < pts.length - 1; i++) { const d = Math.hypot((pts[i][0] - pts[0][0]) * K, pts[i][1] - pts[0][1]); if (d > dm) { dm = d; m = i; } }
  if (m === 0) return pts;
  return [...simplify(pts.slice(0, m + 1)), ...simplify(pts.slice(m)).slice(1)];
}
const r5 = (x) => Math.round(x * 1e5) / 1e5;
let missing = 0;
const features = feats.flatMap((f) => {
  const v = byCode.get(f.properties.code);
  if (!v) { missing++; return []; }
  let area = 0, cx = 0, cy = 0;
  const coordinates = polys(f.geometry).map((p) => p.map((ring, ri) => {
    const pts = simplifyRing(ring).map(([x, y]) => [r5(x), r5(y)]);
    if (ri === 0) for (let i = 0; i < pts.length - 1; i++) { const [xa, ya] = pts[i], [xb, yb] = pts[i + 1], c = xa * yb - xb * ya; area += c; cx += (xa + xb) * c; cy += (ya + yb) * c; }
    return pts;
  }));
  const properties = { name: v.dep === '75' ? `Paris ${courtNom(v)}` : v.nom, href: villeHref(v), dep: v.dep };
  if (v.dep === '75') { properties.num = String(v.n); properties.at = [r5(cy / (3 * area)), r5(cx / (3 * area))]; }
  return [{ type: 'Feature', properties, geometry: { type: 'MultiPolygon', coordinates } }];
});
const json = JSON.stringify({ type: 'FeatureCollection', features });
fs.writeFileSync(new URL('../assets/zones.json', import.meta.url), json);
console.log(features.length, 'zones,', missing, 'without a page,', (json.length / 1024).toFixed(0) + ' KB');
