// Générateur du site Gyrophare Dépannage (dépannage et remorquage à Paris).
// Lancer à la racine du site :  node build/build.mjs
// Il écrit une page index.html par URL (/, /remorquage/, /batterie/ ...), le sitemap, robots.txt et la 404.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from './config.mjs';
import { PAGES } from './pages.mjs';
import { esc, callBtn, CALL_LABEL, BASE, WA_HREF, WA_ICON, waLink, img } from './lib.mjs';
import { DEPS, villesDe, villeHref, courtNom } from './villes.mjs';

// le logo écrit sur deux lignes : « Gyrophare » en grand, « DÉPANNAGE » en petites capitales dessous
// (la place d'un seul mot dans la barre du haut)
const LOGO = (() => { const [a, ...b] = SITE.name.split(' '); return b.length ? `<span class="logo-txt"><span class="logo-a">${a}</span><span class="logo-b"> ${b.join(' ')}</span></span>` : a; })();

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// French typography on text nodes only: a no-break space before : ; ? ! and inside « », and between a number and its unit
function frTypo(html) {
  const parts = html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/);
  return parts.map((p) => {
    if (!p || p.startsWith('<')) return p;
    return p
      .replace(/ ([:;?!»])/g, '\u00a0$1')
      .replace(/« /g, '«\u00a0')
      .replace(/(\d) (h\/24|j\/7|h\b|km\b|€|t\b|min\b|%)/g, '$1\u00a0$2')
      .replace(/(\d{2}) (\d{2}) (\d{2}) (\d{2}) (\d{2})/g, '$1\u00a0$2\u00a0$3\u00a0$4\u00a0$5');
  }).join('');
}

// ---------------------------------------------------------------- shell
const CHEV = '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// the words of the bar; « wide » ones step out between 1024 and 1279 px (they stay in the phone sheet and the footer)
const NAV = [
  ['remorquage'],
  ['/batterie/', 'Batterie'],
  ['villes'],
  ['/assurances/', 'Assurances', 'wide'],
  ['/tarifs/', 'Tarifs', 'wide'],
];

// the « Villes » panel: every town served, each one a link to its own page, grouped by département
function villesPanel() {
  const col = (dep, span) => `<div class="menu-col menu-villes ${span}">
            <p class="t-label"><a href="/zones-intervention/#${DEPS[dep].id}">${DEPS[dep].court}</a></p>
            <ul>${villesDe(dep).map((v) => `<li><a href="${villeHref(v)}">${dep === '75' ? 'Paris ' : ''}${courtNom(v)}</a></li>`).join('')}</ul>
          </div>`;
  return `<div class="nav__menu nav__menu--villes">
        <div class="wrap grid">
          ${col('75', 'span-2 menu-villes--2')}
          ${col('92', 'span-3 menu-villes--2')}
          ${col('93', 'span-3 menu-villes--2')}
          ${col('94', 'span-4 menu-villes--3')}
        </div>
      </div>`;
}

// the « Remorquage » panel: towing in Paris and long-distance towing across France, side by side
function remorquagePanel() {
  const card = (href, photo, pos, title, line) => `<a class="menu-card span-4" href="${href}">
            <div class="panel">${img(photo, { sizes: '30vw', pos })}</div>
            <span class="t-card">${title}</span>
            <span class="t-small muted">${line}</span>
          </a>`;
  return `<div class="nav__menu nav__menu--rem">
        <div class="wrap grid">
          <div class="menu-col span-4">
            <p class="t-label">Remorquage sur plateau</p>
            <p class="menu-rem__txt">Votre voiture est chargée roues levées, puis déposée au garage ou chez vous : dans Paris ou à l\u2019autre bout de la France.</p>
          </div>
          ${card('/remorquage/', 'client-plateau', '62% 60%', 'Remorquage à Paris', 'Paris, 92, 93 et 94')}
          ${card('/remorquage-longue-distance/', 'autoroute-a1', '50% 40%', 'Remorquage longue distance', 'Partout en France : Lille \u2192 Paris, Paris \u2192 Lyon\u2026')}
        </div>
      </div>`;
}

function nav(current) {
  const zoneCurrent = current === '/zones-intervention/' || /^\/depannage-/.test(current);
  const links = NAV.map(([href, label, wide]) => {
    if (href === 'remorquage') {
      const on = current === '/remorquage/' || current === '/remorquage-longue-distance/';
      return `<div class="nav__item nav__item--rem"><a class="nav__link" href="/remorquage/"${on ? ' aria-current="page"' : ''}>Remorquage ${CHEV}</a>
      ${remorquagePanel()}
      </div>`;
    }
    if (href === 'villes') {
      return `<div class="nav__item nav__item--villes"><a class="nav__link" href="/zones-intervention/"${zoneCurrent ? ' aria-current="page"' : ''}>Villes ${CHEV}</a>
      ${villesPanel()}
      </div>`;
    }
    return `<div class="nav__item${wide ? ' nav__item--wide' : ''}"><a class="nav__link" href="${href}"${href === current ? ' aria-current="page"' : ''}>${label}</a></div>`;
  }).join('\n      ');
  return `<header class="nav nav--tone">
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top">Aller au contenu</a>
    <a class="nav__logo" href="/" aria-label="${SITE.name}, accueil"><span class="mark" data-mark="ring" aria-hidden="true"></span>${LOGO}</a>
    <nav class="nav__links" aria-label="Principal">
      ${links}
    </nav>
    <div class="nav__actions">
      <a class="nav__link" href="${WA_HREF}" rel="noopener">WhatsApp</a>
      <a class="nav__link nav__link--wide" href="/contact/"${current === '/contact/' ? ' aria-current="page"' : ''}>Devis</a>
      <a class="btn btn--primary" href="${SITE.phoneHref}">${CALL_LABEL}</a>
    </div>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    </button>
  </div>
</header>`;
}

// Balise Google Ads (fournie par le client, dossier balises-sos-depannage) : en haut du <head> de toutes les pages.
const GOOGLE_TAG = `<!-- ===== Google Ads – SOS Dépannage (à coller dans le <head> de TOUTES les pages, le plus haut possible) ===== -->
<!-- 1. Consentement (Consent Mode v2) : tout est refusé par défaut, jusqu'au choix du visiteur dans la bannière.
     Le choix enregistré est relu ici à chaque page pour éviter de redemander. -->
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  (function () {
    var c = null;
    try { c = localStorage.getItem('sos_consent'); } catch (e) {}
    var ok = c === 'granted' ? 'granted' : 'denied';
    gtag('consent', 'default', {
      ad_storage: ok, ad_user_data: ok, ad_personalization: ok, analytics_storage: ok,
      wait_for_update: 500
    });
    gtag('set', 'ads_data_redaction', ok !== 'granted');
    gtag('set', 'url_passthrough', true);
  })();
</script>
<!-- 2. Balise Google (compte Google Ads SOS Pneus / SOS Dépannage) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-17653868205"></script>
<script>
  gtag('js', new Date());
  gtag('config', 'AW-17653868205');
</script>
<!-- 3. Suivi des appels, WhatsApp, demandes de devis + bannière cookies -->
<script defer src="/assets/sos-tracking.js"></script>
<!-- ===== fin Google Ads ===== -->`;

function footer({ logos = false } = {}) {
  return `<footer class="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
  <div class="wrap">
    <div class="closing__cta close--type">
      <div class="section-head">
        <h2 id="close-h">Une panne, un accident : appelez la dépanneuse</h2>
        <p>Le prix et l\u2019heure d\u2019arrivée vous sont donnés au téléphone, avant le départ du camion. <span data-assumed>${SITE.hours}</span>, dans Paris et la petite couronne.</p>
      </div>
      ${callBtn('btn--xl btn--wide')}
      <p class="closing__alt">${waLink('Ou envoyez votre position sur WhatsApp')}</p>
    </div>
    <div class="closing__links">
      <div class="grid">
        <div class="span-4 stack-4">
          <a class="nav__logo" href="/"><span class="mark" data-mark="ring" aria-hidden="true"></span>${LOGO}</a>
          <p class="footer__lede">Dépannage et remorquage de voitures à Paris et en petite couronne.</p>
        </div>
        <div class="span-2 footer__col"><h3>Services</h3><ul><li><a href="/remorquage/">Remorquage à Paris</a></li><li><a href="/remorquage-longue-distance/">Remorquage longue distance</a></li><li><a href="/batterie/">Dépannage batterie</a></li><li><a href="/tarifs/">Tarifs</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Infos</h3><ul><li><a href="/assurances/">Assurances</a></li><li><a href="/zones-intervention/">Villes desservies</a></li><li><a href="/faq/">Questions</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Contact</h3><ul><li><a href="/contact/">Demande de devis</a></li><li><a href="${WA_HREF}" rel="noopener">WhatsApp</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Légal</h3><ul><li><a href="/mentions-legales/">Mentions légales</a></li><li><a href="/confidentialite/">Confidentialité</a></li><li><a href="/confidentialite/#cookies" data-cookies-open>Gérer les cookies</a></li></ul></div>
      </div>
      <div class="footer__legal">
        <span>&copy; ${SITE.year} ${SITE.name}${logos ? ' &nbsp; Les noms et logos des assureurs, des fabricants de batteries et des constructeurs automobiles sont des marques de leurs propriétaires.' : ''}</span>
        <div class="socials"></div>
        <a class="credits" href="/mentions-legales/#credits-photos">Photographies via Wikimedia Commons</a>
      </div>
    </div>
  </div>
</footer>
<nav class="actionbar" aria-label="Actions rapides">
  <a class="btn btn--primary" href="${SITE.phoneHref}">Appeler</a>
  <a class="btn btn--secondary" href="${WA_HREF}" rel="noopener">WhatsApp</a>
</nav>`;
}

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..700&display=swap" rel="stylesheet">`;

// noir et jaune gyrophare, « panneaux doux » : fond crème chaud #F6F4EE (au départ start.mjs brand : fond #FAFAF7, encre #111111, accent #FFC61A, type archivo) ;
// le bouton principal est jaune, texte noir, sur le fond clair comme sur le noir
const ROOT_VARS = `<style>
:root {
  --p-bg: #f6f4ee; --p-surface: #ebe8df; --p-ink: #121212; --p-muted: #4a4843;
  --p-accent: #ffc61a; --p-accent-ink: #111111; --p-action: #ffc61a; --p-action-ink: #111111;
  --p-inv-bg: #141414; --p-inv-surface: #222220; --p-inv-ink: #fafaf7; --p-inv-muted: #a3a3a0;
  --p-inv-accent: #ffc61a; --p-inv-accent-ink: #111111; --p-inv-action: #ffc61a; --p-inv-action-ink: #111111;
  --font-display: "Archivo", system-ui, sans-serif;
  --font-text: "Archivo", system-ui, sans-serif;
  --display-weight: 600;
  --display-tracking: -0.025em;
  --display-tracking-xl: -0.035em;
  --display-stretch: 100%;
  --ly-scale: 0.9;
}
</style>`;

function jsonLd(obj) { return `<script type="application/ld+json">${JSON.stringify(obj)}</script>`; }

function page(p) {
  const url = BASE + p.path;
  const moments = p.moments || [];
  const head = `<!doctype html>
<html lang="fr" data-type="service" data-radius="soft" data-buttons="solid" data-motion>
<head>
<meta charset="utf-8">
${GOOGLE_TAG}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${SITE.domain ? `<link rel="canonical" href="${url}">` : `<!-- <link rel="canonical" href="https://[domaine du client]${p.path}"> : renseigner SITE.domain dans build/config.mjs -->`}
${p.noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.ogDescription || p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#111111">
<meta name="site-kind" content="other">
<meta name="page-type" content="service">
${FONTS}
<link rel="stylesheet" href="/assets/system.css">
<link rel="stylesheet" href="/assets/ui/cards.css">
<link rel="stylesheet" href="/assets/motion/motion.css">
<link rel="stylesheet" href="/assets/layout/layout.css">
${ROOT_VARS}
<link rel="stylesheet" href="/assets/site.css">
<script>document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700)</script>
${moments.length ? `<script>document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)</script>
<link rel="modulepreload" href="/assets/moments/moments.js">
<link rel="modulepreload" href="/assets/moments/lib.js">
${moments.map((m) => `<link rel="modulepreload" href="/assets/moments/${m}/moment.js">`).join('\n')}` : ''}
${(p.ld || []).map(jsonLd).join('\n')}
${p.css ? `<style>\n${p.css}\n</style>` : ''}
</head>`;
  const body = `<body${p.bodyClass ? ` class="${p.bodyClass}"` : ''}>
<!-- type: service (site-kind other)
     deal: hero photo (accueil), split et statement (pages intérieures) ; nav nav-mega + nav--tone (barre noire, panneau Villes) ; close close-type ;
     footer footer-dark ; rhythm dark-band ; buttons solid ; mark ring ; palette du client : noir et jaune gyrophare (start.mjs brand) ; type archivo
     moments: ${moments.join(', ') || 'aucun sur cette page'} -->
${nav(p.navCurrent || p.path)}

<main id="top"${p.mainClass ? ` class="${p.mainClass}"` : ''}>
${p.main}
</main>

${footer({ logos: p.logos })}

<script type="module" src="/assets/system.js"></script>
<script type="module" src="/assets/motion/motion.js"></script>
<script type="module" src="/assets/layout/layout.js"></script>
</body>
</html>
`;
  return withWhatsApp(frTypo(head + '\n' + body));
}

// every link to WhatsApp opens with its real logo; one round WhatsApp button floats at the bottom right (the phone has its call bar)
const WA_A = new RegExp(`(<a\\b[^>]*href="${WA_HREF.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>)`, 'g');
const WA_FLOAT = `<a class="wa-float" href="${WA_HREF}" rel="noopener" aria-label="Écrire sur WhatsApp au ${SITE.phone}"><span class="wa-float__txt" aria-hidden="true">WhatsApp</span></a>`;
function withWhatsApp(html) {
  return html.replace('</body>', `${WA_FLOAT}\n</body>`).replace(WA_A, `$1${WA_ICON}`);
}

// ---------------------------------------------------------------- write
let count = 0;
for (const p of PAGES) {
  const file = p.file ? path.join(ROOT, p.file) : path.join(ROOT, p.path, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(p));
  count++;
}

const today = new Date().toISOString().slice(0, 10);
const listed = PAGES.filter((p) => !p.noindex && !p.file);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((p) => `  <url><loc>${BASE}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority || '0.6'}</priority></url>`).join('\n')}
</urlset>
`);
// /whatsapp : une adresse courte à imprimer (QR code, camion, carte de visite, fiche Google) qui ouvre la conversation
fs.writeFileSync(path.join(ROOT, '_redirects'), `/whatsapp  ${WA_HREF}  302\n/whatsapp/  ${WA_HREF}  302\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#111111"/><path fill="#ffc61a" fill-rule="evenodd" d="M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm0 4.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z"/></svg>\n`);
console.log(`${count} pages, sitemap (${listed.length} URL) sur ${BASE}`);
