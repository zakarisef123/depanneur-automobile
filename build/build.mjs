// Générateur du site Remorvia (dépannage et remorquage à Paris).
// Lancer à la racine du site :  node build/build.mjs
// Il écrit une page index.html par URL (/, /remorquage/, /batterie/ ...), le sitemap, robots.txt et la 404.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from './config.mjs';
import { PAGES } from './pages.mjs';
import { esc, callBtn, CALL_LABEL, BASE, WA_HREF, waLink } from './lib.mjs';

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
const NAV = [
  ['/remorquage/', 'Remorquage'],
  ['/batterie/', 'Batterie'],
  ['/assurances/', 'Assurances'],
  ['/tarifs/', 'Tarifs'],
];

function nav(current) {
  const links = NAV.map(([href, label]) => `<div class="nav__item"><a class="nav__link" href="${href}"${href === current ? ' aria-current="page"' : ''}>${label}</a></div>`).join('\n      ');
  return `<header class="nav nav--split">
  <div class="wrap nav__bar">
    <a class="skip-link" href="#top">Aller au contenu</a>
    <nav class="nav__links" aria-label="Principal">
      ${links}
    </nav>
    <a class="nav__logo" href="/" aria-label="${SITE.name}, accueil"><span class="mark" data-mark="ring" aria-hidden="true"></span>${SITE.name}</a>
    <div class="nav__actions">
      <a class="nav__link" href="${WA_HREF}" rel="noopener">WhatsApp</a>
      <a class="nav__link" href="/contact/"${current === '/contact/' ? ' aria-current="page"' : ''}>Devis</a>
      <a class="btn btn--primary" href="${SITE.phoneHref}">${CALL_LABEL}</a>
    </div>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
    </button>
  </div>
</header>`;
}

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
          <a class="nav__logo" href="/"><span class="mark" data-mark="ring" aria-hidden="true"></span>${SITE.name}</a>
          <p class="footer__lede">Dépannage et remorquage de voitures à Paris et en petite couronne.</p>
        </div>
        <div class="span-2 footer__col"><h3>Services</h3><ul><li><a href="/remorquage/">Remorquage</a></li><li><a href="/batterie/">Dépannage batterie</a></li><li><a href="/tarifs/">Tarifs</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Infos</h3><ul><li><a href="/assurances/">Assurances</a></li><li><a href="/zones-intervention/">Zones d\u2019intervention</a></li><li><a href="/faq/">Questions</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Contact</h3><ul><li><a href="/contact/">Demande de devis</a></li><li><a href="${WA_HREF}" rel="noopener">WhatsApp</a></li></ul></div>
        <div class="span-2 footer__col"><h3>Légal</h3><ul><li><a href="/mentions-legales/">Mentions légales</a></li><li><a href="/confidentialite/">Confidentialité</a></li></ul></div>
      </div>
      <div class="footer__legal">
        <span>&copy; ${SITE.year} ${SITE.name}${logos ? ' &nbsp; Les noms et logos des assureurs sont des marques de leurs propriétaires.' : ''}</span>
        <div class="socials"></div>
        <a class="credits" href="/mentions-legales/#credits-photos">Photographies via Wikimedia Commons</a>
      </div>
    </div>
  </div>
</footer>
<nav class="actionbar" aria-label="Actions rapides">
  <a class="btn btn--primary" href="${SITE.phoneHref}">${CALL_LABEL}</a>
</nav>`;
}

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..700&display=swap" rel="stylesheet">`;

const ROOT_VARS = `<style>
:root {
  --p-bg: #e8e8e3; --p-surface: #dcdcd6; --p-ink: #181715; --p-muted: #5c5b56;
  --p-accent: #bfb21a; --p-accent-ink: #181715; --p-action: #181715; --p-action-ink: #e8e8e3;
  --p-inv-bg: #181715; --p-inv-surface: #242321; --p-inv-ink: #e8e8e3; --p-inv-muted: #91908d;
  --p-inv-accent: #bfb21a; --p-inv-accent-ink: #181715; --p-inv-action: #bfb21a; --p-inv-action-ink: #181715;
  --font-display: "Hanken Grotesk", system-ui, sans-serif;
  --font-text: "Hanken Grotesk", system-ui, sans-serif;
  --display-weight: 400;
  --display-tracking: -0.03em;
  --display-tracking-xl: -0.038em;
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
<meta name="theme-color" content="#e8e8e3">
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
     deal: hero photo (accueil), split et statement (pages intérieures) ; nav nav-split ; close close-type (close-photo redonné : pas assez de photographies) ;
     footer footer-dark ; rhythm dark-band ; buttons solid ; mark ring ; palette paper-grey-brass (jaune gyrophare) ; type hanken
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
  return frTypo(head + '\n' + body);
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
fs.writeFileSync(path.join(ROOT, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#181715"/><path fill="#bfb21a" fill-rule="evenodd" d="M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm0 4.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z"/></svg>\n`);
console.log(`${count} pages, sitemap (${listed.length} URL) sur ${BASE}`);
