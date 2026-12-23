// Briques communes aux pages (photos, logos d'assureurs, bouton d'appel, données structurées).
import fs from 'node:fs';
import { SITE } from './config.mjs';
import { COMMUNES } from './communes.mjs';

export const BASE = SITE.domain || SITE.provisionalDomain;
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const ARROW = '<svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>';
export const CALL_LABEL = `Appeler le ${SITE.phone}`;
// WhatsApp : le lien ouvre la conversation avec un message pré-rempli (l'application sur téléphone, WhatsApp Web sur ordinateur)
export const WA_HREF = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(SITE.whatsappText)}`;
export const WA_LABEL = 'Écrire sur WhatsApp';
// every form goes to Netlify Forms (kept in the Netlify project, Forms tab) and, as a copy, by e-mail through FormSubmit to SITE.formTo
export const FORM_AJAX = `https://formsubmit.co/ajax/${SITE.formTo}`;
export const formAttrs = (name) => `name="${name}" method="POST" action="/merci/" data-netlify="true" netlify-honeypot="bot-field" data-endpoint="/" data-formsubmit="${FORM_AJAX}" data-no-auto-conversion data-conversion-apres-envoi`;
export const formHidden = (name, subject) => `<input type="hidden" name="form-name" value="${name}">
          <input type="hidden" name="_subject" value="${subject}">
          <input type="hidden" name="_template" value="table">
          <input type="hidden" name="_captcha" value="false">
          <p class="hp" hidden><label>Ne pas remplir <input name="bot-field" tabindex="-1" autocomplete="off"></label><label>Ne pas remplir non plus <input name="_honey" tabindex="-1" autocomplete="off"></label></p>`;
export const FORM_SCRIPT = '<script type="module" src="/assets/formsubmit.js"></script>';
// the real WhatsApp logo (Simple Icons, CC0), in WhatsApp green; build.mjs puts it in front of every WhatsApp link
export const WA_ICON = '<svg class="wa-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
export const waLink = (label = WA_LABEL) => `<a class="link" href="${WA_HREF}" rel="noopener">${label}</a>`;
export const callBtn = (cls = '') => `<a class="btn btn--primary${cls ? ' ' + cls : ''}" href="${SITE.phoneHref}">${CALL_LABEL}${ARROW}</a>`;

// a photograph: every file in assets/img comes as name-500/960/1280.webp
const IMG = {
  'depanneuse-paris': { w: 1280, h: 853, alt: 'Une dépanneuse à plateau chargée d\u2019une voiture, garée le long d\u2019un boulevard parisien bordé d\u2019arbres', sizes: [500, 960, 1280] },
  'plateau-iveco': { w: 1280, h: 853, alt: 'Une dépanneuse à plateau gris, rampe abaissée, prête à charger une voiture', sizes: [500, 960, 1280] },
  'plateau-man': { w: 1280, h: 640, alt: 'Un camion plateau de remorquage vu de profil, plateau vide', sizes: [500, 960, 1280] },
  'periph-paris': { w: 1280, h: 853, alt: 'Le boulevard périphérique de Paris vu d\u2019une passerelle, circulation fluide', sizes: [500, 960, 1280] },
  'batterie-detail': { w: 1280, h: 1917, alt: 'Gros plan sur le cache de batterie dans le compartiment moteur d\u2019une voiture', sizes: [500, 960, 1280] },
  'autoroute-a1': { w: 1280, h: 864, alt: 'L\u2019autoroute A1 près de Lille sous la pluie, voitures phares allumés dans les deux sens', sizes: [500, 960, 1280] },
  'client-plateau': { w: 1280, h: 960, src: 'client', alt: 'Une dépanneuse à plateau rouge et blanche, rampe abaissée, en train de charger une citadine rouge', sizes: [500, 960, 1280] },
  'client-batterie': { w: 1280, h: 960, src: 'client', alt: 'Un dépanneur en gants pose une batterie neuve dans le compartiment moteur d\u2019une voiture', sizes: [500, 960, 1280] },
  'triangle': { w: 960, h: 720, alt: 'Un triangle de signalisation rouge posé au bord de la route', sizes: [500, 960] },
};
export function img(name, { sizes = '(max-width: 1023px) 100vw, 75vw', cls = 'frame__img', pos = '', eager = false, alt } = {}) {
  const m = IMG[name];
  const largest = m.sizes.at(-1);
  const srcset = m.sizes.map((s) => `/assets/img/${name}-${s}.webp ${s}w`).join(', ');
  return `<img class="${cls}" src="/assets/img/${name}-${largest}.webp" srcset="${srcset}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt || m.alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${pos ? ` style="--ly-pos: ${pos}; object-position: ${pos}"` : ''} data-source="${m.src || 'stand-in'}" data-subject="${name}">`;
}

export const INSURERS = [
  ['allianz', 'Allianz'], ['direct-assurance', 'Direct Assurance'], ['lolivier-assurance', 'L\u2019olivier Assurance'], ['gan-assurances', 'Gan Assurances'],
  ['abeille-assurances', 'Abeille Assurances'], ['thelem-assurances', 'Thélem assurances'], ['amaguiz', 'Amaguiz'], ['leocare', 'Leocare'],
  ['april', 'April'], ['assu-2000', 'Assu 2000'], ['euro-assurance', 'Euro Assurance'], ['sogessur', 'Sogessur'],
  ['covea', 'Covéa'], ['macsf', 'MACSF'], ['mgen', 'MGEN'], ['la-mae', 'La MAE'],
  ['ag2r-la-mondiale', 'AG2R La Mondiale'], ['swiss-life', 'Swiss Life'], ['hiscox-assurances', 'Hiscox Assurances'], ['acheel', 'Acheel'],
  ['lovys', 'Lovys'], ['luko', 'Luko'], ['la-banque-postale-assurances', 'La Banque Postale Assurances'], ['credit-mutuel', 'Crédit Mutuel'],
  ['cic-assurances', 'CIC Assurances'], ['banque-populaire', 'Banque Populaire'], ['caisse-epargne', 'Caisse d\u2019Épargne'], ['lcl', 'LCL'],
  ['societe-generale-assurances', 'Société Générale Assurances'], ['bnp-paribas', 'BNP Paribas'],
];
// largeur et hauteur de chaque logo (build/logo-dims.json, écrit quand les logos sont redimensionnés), pour éviter tout décalage au chargement
const LOGO_DIMS = JSON.parse(fs.readFileSync(new URL('./logo-dims.json', import.meta.url), 'utf8'));
export const insurerGrid = (n = INSURERS.length) => `<ul class="insurers" role="list">${INSURERS.slice(0, n).map(([f, a]) => { const [w, h] = LOGO_DIMS[f] || []; return `<li class="insurer"><img src="/assets/assurances/${f}.png"${w ? ` width="${w}" height="${h}"` : ''} alt="${esc(a)}" loading="lazy" decoding="async"></li>`; }).join('')}</ul>`;

export const communes = (d) => [...COMMUNES[d]].sort((a, b) => a.localeCompare(b, 'fr'));


export const BUSINESS = () => ({
  '@context': 'https://schema.org',
  '@type': 'AutomotiveBusiness',
  name: SITE.name,
  description: 'Dépannage et remorquage de voitures à Paris et en petite couronne, 24 h/24.',
  url: BASE + '/',
  telephone: SITE.phoneHref.replace('tel:', ''),
  image: BASE + '/share.jpg',
  address: { '@type': 'PostalAddress', addressLocality: SITE.locality, addressCountry: 'FR' },
  areaServed: ['Paris', 'Hauts-de-Seine', 'Seine-Saint-Denis', 'Val-de-Marne'].map((n) => ({ '@type': 'AdministrativeArea', name: n })),
  openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' },
  makesOffer: [
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Remorquage de voiture', url: BASE + '/remorquage/' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Dépannage batterie', url: BASE + '/batterie/' } },
  ],
});

export const faqLd = (items) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })),
});


// brand bands: slow rows of logos that pause on hover, on focus and with their button; still under reduced motion
const BATTERIES = [['banner', 'Banner', 112, 112], ['yuasa', 'Yuasa', 420, 95], ['exide', 'Exide', 420, 91], ['fulmen', 'Fulmen', 203, 112], ['bosch', 'Bosch', 158, 112], ['varta', 'Varta', 420, 109]].map(([f, a, w, h]) => ({ src: `/assets/batteries/${f}.png`, alt: a, w, h }));
// car makes towed (logos: Simple Icons, CC0; Mercedes-Benz, BYD, Lexus and Land Rover from Wikimedia Commons; Cupra, Alpine, Alfa Romeo and Jaguar set as their name until the client sends their logos), the most seen in France first
const CARS = [["renault", "Renault", 112, 112, true], ["peugeot", "Peugeot", 112, 112, true], ["citroen", "Citroën", 112, 112, true], ["dacia", "Dacia", 112, 112, true], ["volkswagen", "Volkswagen", 112, 112, true], ["toyota", "Toyota", 112, 112, true], ["ford", "Ford", 112, 112, true], ["opel", "Opel", 112, 112, true], ["fiat", "Fiat", 112, 112, true], ["nissan", "Nissan", 112, 112, true], ["kia", "Kia", 112, 112, true], ["hyundai", "Hyundai", 112, 112, true], ["bmw", "BMW", 112, 112, true], ["mercedes", "Mercedes-Benz", 442, 112, false], ["audi", "Audi", 112, 112, true], ["skoda", "Škoda", 112, 112, true], ["seat", "SEAT", 112, 112, true], ["cupra", "Cupra", 139, 112, true], ["tesla", "Tesla", 112, 112, true], ["volvo", "Volvo", 112, 112, true], ["mini", "Mini", 112, 112, true], ["dsautomobiles", "DS", 112, 112, true], ["alpine", "Alpine", 185, 112, true], ["mg", "MG", 112, 112, true], ["byd", "BYD", 448, 112, false], ["mazda", "Mazda", 112, 112, true], ["honda", "Honda", 112, 112, true], ["suzuki", "Suzuki", 112, 112, true], ["mitsubishi", "Mitsubishi", 112, 112, true], ["jeep", "Jeep", 112, 112, true], ["alfaromeo", "Alfa Romeo", 112, 112, true], ["landrover", "Land Rover", 214, 112, false], ["porsche", "Porsche", 112, 112, true], ["lexus", "Lexus", 152, 112, true], ["jaguar", "Jaguar", 186, 112, true], ["smart", "smart", 112, 112, true], ["subaru", "Subaru", 112, 112, true], ["polestar", "Polestar", 112, 112, true], ["chevrolet", "Chevrolet", 112, 112, true], ["iveco", "Iveco", 112, 112, true], ["ferrari", "Ferrari", 112, 112, true], ["lamborghini", "Lamborghini", 112, 112, true], ["maserati", "Maserati", 112, 112, true], ["bentley", "Bentley", 112, 112, true], ["rollsroyce", "Rolls-Royce", 112, 112, true], ["astonmartin", "Aston Martin", 112, 112, true], ["mclaren", "McLaren", 112, 112, true], ["bugatti", "Bugatti", 112, 112, true], ["cadillac", "Cadillac", 112, 112, true], ["chrysler", "Chrysler", 112, 112, true], ["infiniti", "Infiniti", 112, 112, true]].map(([f, a, w, h, named]) => (named === 'text' ? { alt: a, text: true } : { src: `/assets/voitures/${f}.png`, alt: a, w, h, named }));
const brandRow = (items, hidden, cls = '') => `<ul class="brands__track${cls}"${hidden ? ' aria-hidden="true"' : ' role="list"'}>${items.map((b) => b.text ? `<li class="brand brand--text"><span>${b.alt}</span></li>` : `<li class="brand${b.w / b.h < 1.6 ? ' brand--square' : ''}${b.named ? ' brand--named' : ''}"><img src="${b.src}" width="${b.w}" height="${b.h}" alt="${hidden || b.named ? '' : b.alt}" loading="lazy" decoding="async">${b.named ? `<span${hidden ? '' : ''}>${b.alt}</span>` : ''}</li>`).join('')}</ul>`;
const brandLane = (items, rev = false) => `<div class="brands__viewport${rev ? ' brands__viewport--rev' : ''}">
          ${brandRow(items, false)}
          ${brandRow(items, true, ' brands__track--copy')}
        </div>`;
export const brandsBand = ({ label, kind = 'batteries' } = {}) => {
  const cars = kind === 'cars';
  const lanes = cars ? brandLane(CARS.slice(0, 26)) + brandLane(CARS.slice(26), true) : brandLane(BATTERIES);
  return `<div class="brands${cars ? ' brands--cars' : ''}" data-brands>
        <div class="brands__head"><p class="brands__label">${label}</p></div>
        ${lanes}
      </div>`;
};
