// Suivi serveur des contacts (appel / WhatsApp / devis), indépendant des cookies. Sans adresse IP ; traces effacées après 90 jours.
// POST /api/lead  : enregistre un contact confirmé (envoyé par le site quand le téléphone ouvre l'appel ou WhatsApp)
// GET  /api/lead?key=...&since=<ms> : export JSON pour l'import automatique dans Google Ads
import { getStore } from '@netlify/blobs';

const TYPES = { clic_appel: 'call', clic_whatsapp: 'wa', clic_sms: 'sms', demande_devis: 'form' };
const cut = (v, n) => String(v == null ? '' : v).slice(0, n);
// Les traces sont effacées au bout de 90 jours (annoncé sur la page Confidentialité).
const KEEP_MS = 90 * 86400000;
async function purge(store) {
  const limit = Date.now() - KEEP_MS;
  const { blobs } = await store.list();
  for (const b of blobs) if (Number(b.key.split('-')[0]) < limit) await store.delete(b.key);
  return blobs;
}

export default async (req, context) => {
  const store = getStore('leads');

  if (req.method === 'POST') {
    let d = {};
    try { d = JSON.parse(await req.text()); } catch (e) {}
    const e = TYPES[d.e];
    if (!e) return new Response(null, { status: 204 });
    const ad = d.ad || {};
    const ts = Date.now();
    const rec = {
      e, ts,
      p: cut(d.p, 160),
      g: cut(ad.g, 250), b: cut(ad.b, 250), w: cut(ad.w, 250),
      c: cut(ad.c, 24), lt: Number(ad.t) || 0, l: cut(ad.l, 160),
      ua: cut(req.headers.get('user-agent'), 250)
    };
    await store.setJSON(ts + '-' + Math.random().toString(36).slice(2, 8), rec);
    // Nettoyage de temps en temps, même si l'export n'est jamais appelé.
    if (Math.random() < 0.05) await purge(store).catch(() => {});
    console.log('LEAD ' + e + ' ' + (rec.g || rec.b ? 'ads' : 'direct') + ' ' + rec.p);
    return new Response(null, { status: 204 });
  }

  const url = new URL(req.url);
  const key = Netlify.env.get('LEAD_KEY');
  if (!key || url.searchParams.get('key') !== key) return new Response('forbidden', { status: 403 });
  const since = Number(url.searchParams.get('since')) || Date.now() - 3 * 86400000;
  const blobs = await purge(store);
  const out = [];
  for (const b of blobs) {
    if (Number(b.key.split('-')[0]) < since) continue;
    const v = await store.get(b.key, { type: 'json' });
    if (v) { delete v.ip; out.push(v); }   // l'adresse IP n'est plus gardée (anciennes traces : retirée de l'export)
  }
  out.sort((a, b) => a.ts - b.ts);
  return Response.json(out, { headers: { 'cache-control': 'no-store' } });
};

export const config = { path: '/api/lead' };
