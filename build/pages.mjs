// Contenu de chaque page du site. Une entrée = une URL.
import { SITE } from './config.mjs';
import { img, insurerGrid, INSURERS, communes, callBtn, CALL_LABEL, ARROW, BUSINESS, faqLd, esc, waLink, WA_HREF, BASE, brandsBand, formAttrs, formHidden, FORM_SCRIPT } from './lib.mjs';
import { VILLES, DEPS, villesDe, villeHref, aVille, deVille, courtNom, voisines, zoneMap } from './villes.mjs';

const H = SITE.hours; // « 24 h/24, 7 j/7 » : hypothèse à confirmer, marquée data-assumed à l'affichage
const assumedHours = `<span data-assumed>${H}</span>`;

// ---------------------------------------------------------------- questions (réutilisées sur plusieurs pages)
const Q = {
  delai: ['Quel est le délai d\u2019un dépannage à Paris ?', 'Cela dépend de l\u2019endroit et de la circulation. L\u2019heure d\u2019arrivée vous est donnée au téléphone, avant le départ du camion, et le dépanneur vous rappelle s\u2019il prend du retard.'],
  prix: ['Combien coûte un remorquage à Paris ?', 'Le prix dépend du lieu, de la distance jusqu\u2019au garage, du véhicule et de l\u2019heure. Il vous est annoncé au téléphone avant le départ et ne change pas sur place.'],
  assurance: ['Mon assurance rembourse-t-elle le remorquage ?', 'Le plus souvent oui, si votre contrat auto comprend la garantie assistance. Nous vous remettons une facture détaillée à envoyer à votre assureur. Le montant remboursé dépend de votre contrat.'],
  garage: ['Où déposez-vous la voiture après le remorquage ?', 'Au garage de votre choix, chez votre concessionnaire ou à votre domicile, dans Paris et la petite couronne. Plus loin, le prix vous est donné avant le départ.'],
  passagers: ['Les passagers peuvent-ils monter dans la dépanneuse ?', 'Selon la place dans la cabine, une ou deux personnes peuvent voyager avec le dépanneur. Dites-nous combien vous êtes au moment de l\u2019appel.'],
  autoroute: ['Je suis en panne sur l\u2019autoroute : que faire ?', 'Sur autoroute, seul un dépanneur agréé peut intervenir : appelez depuis une borne orange ou composez le 112. Le tarif y est fixé par l\u2019État.'],
  batterie: ['Pouvez-vous redémarrer ma voiture sans la remorquer ?', 'Si la batterie est simplement déchargée, oui : le dépanneur la relance avec un booster et vous repartez. Si elle ne tient plus la charge, il vous propose de la remplacer ou de remorquer la voiture.'],
  electrique: ['Remorquez-vous les voitures électriques et hybrides ?', 'Oui, sur plateau, roues levées : c\u2019est ce que demandent les constructeurs pour ces véhicules.'],
  paiement: ['Comment se paie l\u2019intervention ?', 'À la fin de l\u2019intervention, sur place. Vous recevez une facture détaillée, utile pour votre assurance.'],
  nuit: ['Faites-vous du dépannage la nuit et le dimanche ?', `Oui, ${H}, jours fériés compris. Le prix de nuit, du dimanche et des jours fériés vous est donné au téléphone, comme en journée.`],
  constat: ['J\u2019ai eu un accident : que faut-il faire avant d\u2019appeler ?', 'Mettez tout le monde en sécurité, remplissez le constat amiable si un autre véhicule est en cause, puis appelez. Gardez la facture du remorquage pour votre assureur.'],
  zero: ['Ma voiture ne démarre pas devant chez moi : suis-je couvert ?', 'Seulement si votre contrat comprend l\u2019assistance « 0 km ». Sans elle, beaucoup de contrats ne couvrent une panne qu\u2019au-delà de quelques kilomètres du domicile.'],
  presence: ['Dois-je rester près de la voiture ?', 'Le plus simple est d\u2019être là : le dépanneur a besoin des clés. Si vous ne pouvez pas, dites-le au téléphone et nous cherchons une solution ensemble.'],
  preparer: ['Que faut-il préparer avant d\u2019appeler ?', 'L\u2019adresse exacte ou un repère, la marque et le modèle de la voiture, ce qui se passe (elle ne démarre pas, un voyant est allumé) et le garage où l\u2019emmener.'],
  devis: ['Puis-je avoir un devis avant de m\u2019engager ?', 'Oui, au téléphone ou avec le formulaire de demande. Le prix annoncé est celui que vous payez.'],
};

// long-distance trips people ask for (examples: every French town is served the same way)
const TRAJETS = [
  ['Lille', 'Paris'], ['Paris', 'Lyon'], ['Paris', 'Bordeaux'], ['Marseille', 'Paris'],
  ['Paris', 'Nantes'], ['Strasbourg', 'Paris'], ['Paris', 'Toulouse'], ['Rennes', 'Paris'],
];
// road distances by motorway, rounded (A1, A6, A10)
// distances by road between the town centres, from the IGN route service (Géoplateforme), the same the quote form uses
const ROUTE_KM = { 'Lille-Paris': 223, 'Paris-Lyon': 465, 'Paris-Bordeaux': 583, 'Marseille-Paris': 780, 'Paris-Nantes': 383, 'Strasbourg-Paris': 493, 'Paris-Toulouse': 677, 'Rennes-Paris': 356 };

const faqList = (keys, cls = '') => `<div class="faq${cls}">${keys.map((k) => `<div class="faq__item"><h3>${Q[k][0]}</h3><p>${Q[k][1]}</p></div>`).join('')}</div>`;
const faqItems = (keys) => keys.map((k) => Q[k]);

// a split FAQ section: the head on the left, the open answers on the right
const faqSection = (id, keys, lead = 'Les réponses aux questions qu\u2019on nous pose le plus au téléphone.', hm = false, cls = '') => `
  <section class="section" id="${id}"${hm ? ' style="--hm: 2"' : ''} aria-labelledby="${id}-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-4">
        <h2 id="${id}-h">Questions fréquentes</h2>
        <p class="t-lead">${lead}</p>
        <p><a class="link" href="/faq/">Lire toutes les questions</a></p>
        ${ctaRow()}
      </div>
      <div class="span-6 start-7">${faqList(keys, cls)}</div>
    </div>
  </section>`;

// the insurers band, short form for the service pages
const insurersShort = (id) => `
  <section class="section panel-yellow" id="${id}" aria-labelledby="${id}-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="${id}-h">Pris en charge par votre assurance auto</h2>
        <p>Avec la garantie assistance de votre contrat, le dépannage est en général remboursé. Vous repartez avec une facture détaillée à envoyer à votre assureur.</p>
      </div>
      ${insurerGrid(18)}
      <p class="insurers__more"><a class="link" href="/assurances/">Voir comment vous faire rembourser</a></p>
    </div>
  </section>`;

const statementHero = ({ h1, lead, primary = true, secondary, facts }) => `
  <section class="hero hero--statement" data-enter aria-labelledby="hero-h">
    <div class="wrap"><div class="hero-text hero__in">
      <div>
        <h1 id="hero-h">${h1}</h1>
        <p class="hero__lead">${lead}</p>
        <div class="btn-row">${primary ? callBtn() : ''}${secondary ? `<a class="link" href="${secondary[0]}">${secondary[1]}</a>` : ''}</div>
      </div>
      ${facts ? `<dl class="hero__facts">${facts.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>` : ''}
    </div></div>
  </section>`;

const splitHero = ({ h1, lead, photo, pos, secondary, checks = false }) => `
  <section class="hero hero--split" data-enter aria-labelledby="hero-h">
    <div class="wrap"><div class="hero-text grid hero__grid">
      <div class="hero__text span-6">
        <h1 id="hero-h">${h1}</h1>
        <p class="hero__lead">${lead}</p>
        <div class="btn-row">${callBtn()}${secondary ? `<a class="link" href="${secondary[0]}">${secondary[1]}</a>` : ''}</div>
        ${checks ? HERO_CHECKS : ''}
      </div>
      <div class="hero__media span-6 start-7">
        ${img(photo, { cls: '', eager: true, pos, sizes: '(max-width: 1023px) 100vw, 75vw' })}
      </div>
    </div></div>
  </section>`;


// three facts under the hero's buttons, on one line, a yellow dot between them
const HERO_CHECKS = `<p class="hero__proof"><span>Prix annoncé avant le départ</span> <span>Facture acceptée par les assureurs</span> <span>Paris, 92, 93 et 94</span></p>`;

// a call to action at the foot of a section: the call button and the WhatsApp link
const ctaRow = (wa = 'Envoyer ma position sur WhatsApp') => `<div class="btn-row cta-row">${callBtn()}${waLink(wa)}</div>`;

// the two services as two large picture tiles (the whole tile is the link)
// the battery brands as a narrow strip of its own between two sections
const CARS_LABEL = 'Toutes les marques de voitures et d\u2019utilitaires, sur le plateau';
const BATT_LABEL = 'Les marques de batteries que nous posons';
// kind: 'cars', 'batteries' or 'both' (the home page: the cars first, then the batteries)
const brandsSection = (id, kind = 'batteries') => `
  <section class="section brands-strip" id="${id}" aria-label="${{ cars: 'Marques de voitures remorquées', batteries: 'Marques de batteries posées', both: 'Marques de voitures remorquées et de batteries posées' }[kind]}">
    <div class="wrap">${kind !== 'batteries' ? brandsBand({ kind: 'cars', label: CARS_LABEL }) : ''}${kind !== 'cars' ? brandsBand({ label: BATT_LABEL }) : ''}</div>
  </section>`;

const servicesTiles = ({ h2, lead, rem = ['plateau-iveco', '40% 55%'], bat = ['client-batterie', '50% 50%'], brands = false }) => `
  <section class="section" id="services" style="--hm: 2" aria-labelledby="services-h">
    <div class="wrap">
      <div class="section-head section-head--split">
        <h2 id="services-h">${h2}</h2>
        <p>${lead}</p>
      </div>
      <div class="bento bento--duo">
        <a class="tile bento__card bento__card--main" href="/remorquage/">
          <div class="tile__media">${img(rem[0], { cls: '', pos: rem[1], sizes: '(max-width: 1023px) 100vw, 50vw' })}</div>
          <div class="bento__body">
            <p class="bento__tag">Paris, 92, 93 et 94</p>
            <div class="tile__head"><h3>Remorquage à Paris</h3><span class="tile__go" aria-hidden="true">${ARROW}</span></div>
            <p>Panne, accident ou voiture qui ne démarre plus : elle est chargée roues levées, puis déposée au garage de votre choix ou chez vous.</p>
            <ul class="bento__facts"><li>Sur plateau, roues levées</li><li>Prix annoncé avant le départ</li><li>Toutes marques</li></ul>
          </div>
        </a>
        <a class="tile bento__card bento__card--far ground-inverse" href="/remorquage-longue-distance/">
          <div class="tile__media">${img('autoroute-a1', { cls: '', pos: '50% 45%', sizes: '(max-width: 1023px) 100vw, 50vw' })}</div>
          <div class="bento__body">
            <p class="bento__tag">Toute la France</p>
            <div class="tile__head"><h3>Remorquage longue distance</h3><span class="tile__go" aria-hidden="true">${ARROW}</span></div>
            <p>Votre voiture ramenée d\u2019une ville à l\u2019autre sur notre plateau, sans rouler, à partir de 2 € le km.</p>
            <ul class="bento__route">${TRAJETS.slice(0, 2).map(([a, b]) => `<li><span>${a}</span><i aria-hidden="true"></i><span class="sr-only">vers</span><span>${b}</span><span class="bento__km">${ROUTE_KM[`${a}-${b}`]} km</span></li>`).join('')}</ul>
          </div>
        </a>
        <a class="tile bento__card bento__card--bat" href="/batterie/">
          <div class="tile__media">${img(bat[0], { cls: '', pos: bat[1], sizes: '(max-width: 639px) 100vw, 20vw' })}</div>
          <div class="bento__body">
            <div class="tile__head"><h3>Dépannage batterie <span class="bento__tag">Sur place</span></h3><span class="tile__go" aria-hidden="true">${ARROW}</span></div>
            <p>Démarrage au booster. Si la batterie ne tient plus la charge, nous en posons une neuve.</p>
          </div>
        </a>
      </div>
    </div>
  </section>${brands ? brandsSection('marques', 'both') : ''}`;

// the trust band docked at the foot of the home hero (desktop and tablet): four promises, each with its small yellow sign
const SIGN = {
  clock: '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8"/>',
  price: '<path d="M4 12.5V5a1 1 0 0 1 1-1h7.5L20 11.5 12.5 19z"/><circle cx="8.5" cy="8.5" r="1.4"/>',
  shield: '<path d="M12 3.5 5 6v5.5c0 4.2 3 7.4 7 9 4-1.6 7-4.8 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6.5a3.5 3.5 0 0 0 0-7h-5a3.5 3.5 0 0 1 0-7H16"/>',
};
const sign = (k) => `<span class="trust__i" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${SIGN[k]}</svg></span>`;
const TRUST = `<ul class="hero-strip trust" role="list">
        <li>${sign('clock')}<span><strong>${assumedHours}</strong> jours fériés compris</span></li>
        <li>${sign('price')}<span><strong>Prix annoncé</strong> avant le départ</span></li>
        <li>${sign('shield')}<span><strong>Facture</strong> acceptée par les assureurs</span></li>
        <li>${sign('route')}<span><strong>Toute la France</strong> en longue distance</span></li>
      </ul>`;

const FACTS = [
  ['Disponibilité', assumedHours],
  ['Zone', 'Paris, 92, 93 et 94'],
  ['Prix', 'Annoncé avant le départ'],
  ['Facture', 'Acceptée par les assureurs'],
];

// ---------------------------------------------------------------- the pages
export const PAGES = [];
const TALL = '(max-width: 1023px) 100vw, 75vw';

// ===== Accueil
PAGES.push({
  path: '/',
  priority: '1.0',
  title: `${SITE.name} : remorquage et dépannage auto à Paris, 24 h/24`,
  description: 'Voiture en panne à Paris ou en petite couronne : remorquage sur plateau et dépannage batterie. Prix annoncé avant le départ, facture pour votre assurance.',
  ogDescription: 'Remorquage sur plateau et dépannage batterie dans Paris et la petite couronne, de jour comme de nuit.',
  moments: ['pinned-chapters', 'word-highlight'],
  logos: true,
  ld: [BUSINESS(), faqLd(faqItems(['prix', 'assurance', 'delai', 'nuit', 'garage']))],
  main: `
  <section class="hero hero--photo" data-enter data-calm="left" aria-labelledby="hero-h">
    <picture class="hero__bg" data-phone-fill>
      <source media="(max-width: 639px)" srcset="/assets/img/client-plateau-780x975.webp 780w" sizes="100vw">
      <img src="/assets/img/client-plateau-1280.webp" srcset="/assets/img/client-plateau-500.webp 500w, /assets/img/client-plateau-960.webp 960w, /assets/img/client-plateau-1280.webp 1280w" sizes="100vw" width="1280" height="960" alt="Une dépanneuse à plateau rouge et blanche, rampe abaissée, en train de charger une citadine rouge" fetchpriority="high" decoding="async" data-source="client" data-subject="client-plateau" style="--ly-pos: 62% 60%; --ly-pos-phone: 50% 50%">
    </picture>
    <div class="wrap"><div class="hero-text">
      <div class="hero__text">
        <h1 id="hero-h">Remorquage auto à Paris, <mark class="hl">${assumedHours.replace(', 7 j/7', '')}</mark></h1>
        <p class="hero__lead">Panne, accident ou batterie à plat : au téléphone, on vous donne le prix et l\u2019heure d\u2019arrivée, puis la dépanneuse part vers vous, dans Paris et la petite couronne.</p>
        <div class="btn-row">${callBtn()}${waLink()}</div>
      </div>
    </div>
      ${TRUST}
    </div>
  </section>

${servicesTiles({ brands: true, h2: 'Remorquage à Paris et partout en France', lead: 'Un seul numéro, de jour comme de nuit, pour toutes les marques de voitures et d\u2019utilitaires : dans Paris et la petite couronne, ou d\u2019une ville à l\u2019autre. Et si c\u2019est la batterie, on la relance sur place.' })}

  <section class="section" id="deroulement" style="--h: 2; --hm: 2" data-moment="pinned-chapters" aria-labelledby="deroulement-h">
    <div class="wrap mo-pc__grid">
      <div class="mo-pc__text">
        <h2 id="deroulement-h">Comment se passe un dépannage</h2>
        <ol class="mo-pc__steps">
          <li class="mo-pc__step">
            <h3>Mettez-vous en sécurité, puis appelez</h3>
            <p>Feux de détresse, gilet, triangle, passagers à l\u2019abri. Au téléphone, dites-nous où vous êtes : on vous donne le prix et l\u2019heure d\u2019arrivée.</p>
            <figure class="mo-pc__visual">${img('triangle', { cls: '' })}</figure>
          </li>
          <li class="mo-pc__step">
            <h3>La dépanneuse en route dans Paris</h3>
            <p>Le dépanneur vous rappelle en route. Sur une voie rapide, il se place derrière votre voiture, gyrophare allumé, avant que vous sortiez.</p>
            <figure class="mo-pc__visual">${img('plateau-man', { cls: '' })}</figure>
          </li>
          <li class="mo-pc__step">
            <h3>Démarrage sur place ou remorquage</h3>
            <p>Une batterie à plat se relance sur place. Sinon la voiture monte sur le plateau, direction le garage choisi, et vous recevez la facture pour l\u2019assurance.</p>
            <figure class="mo-pc__visual">${img('batterie-detail', { cls: '', pos: '50% 45%' })}</figure>
          </li>
        </ol>
      </div>
      <div class="mo-pc__visuals frame"></div>
    </div>
  </section>

  <section class="section statement ground-inverse" id="engagement" data-moment="word-highlight" aria-label="Notre engagement">
    <div class="wrap">
      <p class="t-label">Notre engagement</p>
      <p class="mo-wh__text">Le prix vous est annoncé au téléphone avant que la dépanneuse parte, <strong>il ne change pas sur place</strong>, et la facture remise à la fin est celle que votre assureur demande.</p>
      ${ctaRow()}
    </div>
  </section>

  <section class="section" id="longue-distance" aria-labelledby="longue-distance-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6 ld-text">
        <div class="section-head">
          <h2 id="longue-distance-h">Rapatriement de voiture partout en France</h2>
          <p>Une voiture à ramener de Lille à Paris, de Paris à Lyon ou d\u2019une autre ville : elle voyage sur le plateau, de l\u2019adresse de départ à celle d\u2019arrivée. Le prix est fixé avant l\u2019enlèvement.</p>
        </div>
        <ul class="rows trajets">${TRAJETS.slice(0, 6).map(([a, b]) => `<li><span class="rows__name">${a} <span aria-hidden="true">\u2192</span><span class="sr-only">vers</span> ${b}</span></li>`).join('')}</ul>
        <p><a class="link" href="/remorquage-longue-distance/">Voir le remorquage longue distance</a></p>
        ${ctaRow('Demander un prix sur WhatsApp')}
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('autoroute-a1', { pos: '50% 60%' })}
      </div>
    </div>
  </section>

  <section class="section panel-yellow" id="assurances" aria-labelledby="assurances-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="assurances-h">Remorquage pris en charge par votre assurance</h2>
        <p>Assuré chez l\u2019une de ces compagnies avec la garantie assistance : le remorquage est en général remboursé, sur présentation de notre facture. Le montant dépend de votre contrat.</p>
      </div>
      ${insurerGrid(18)}
      <p class="insurers__more"><a class="link" href="/assurances/">Voir les ${INSURERS.length} assureurs et comment vous faire rembourser</a></p>
    </div>
  </section>

${faqSection('questions', ['prix', 'assurance', 'delai', 'nuit', 'garage'], undefined, false, ' faq--phone-4')}
  <section class="section" id="zones" aria-labelledby="zones-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="zones-h">Paris et la petite couronne</h2>
          <p>Les 20 arrondissements, le boulevard périphérique et toutes les communes des Hauts-de-Seine, de la Seine-Saint-Denis et du Val-de-Marne.</p>
        </div>
        <ul class="rows rows--spec">
          <li><a class="rows__name link" href="/zones-intervention/#paris">Paris (75)</a><span class="rows__value">20 arrondissements</span></li>
          <li><a class="rows__name link" href="/zones-intervention/#hauts-de-seine">Hauts-de-Seine (92)</a><span class="rows__value">${communes('92').length} communes</span></li>
          <li><a class="rows__name link" href="/zones-intervention/#seine-saint-denis">Seine-Saint-Denis (93)</a><span class="rows__value">${communes('93').length} communes</span></li>
          <li><a class="rows__name link" href="/zones-intervention/#val-de-marne">Val-de-Marne (94)</a><span class="rows__value">${communes('94').length} communes</span></li>
        </ul>
        <p><a class="link" href="/zones-intervention/">Trouver votre ville</a></p>
        ${ctaRow()}
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('periph-paris', { pos: '50% 60%' })}
      </div>
    </div>
  </section>`,
});

// ===== Remorquage
PAGES.push({
  path: '/remorquage/',
  priority: '0.9',
  title: `Remorquage de voiture à Paris sur plateau, 24 h/24 | ${SITE.name}`,
  description: 'Remorquage de voiture sur plateau à Paris et en petite couronne : panne, accident, voiture qui ne démarre plus. Prix annoncé avant le départ, facture pour l\u2019assurance.',
  logos: true,
  ld: [faqLd(faqItems(['prix', 'garage', 'electrique', 'passagers', 'autoroute']))],
  main: `${splitHero({
    h1: 'Remorquage de voiture à Paris',
    lead: 'Votre voiture est chargée sur un plateau, roues levées, sans être traînée, puis déposée au garage de votre choix ou chez vous. Le prix est donné au téléphone, avant le départ.',
    photo: 'depanneuse-paris', pos: '62% 55%',
    secondary: ['/tarifs/', 'Voir les tarifs'],
  })}

  <section class="section" id="quand" aria-labelledby="quand-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="quand-h">Quand faire remorquer sa voiture</h2>
          <p>Dès qu\u2019elle ne peut plus rouler sans danger. Dans le doute, décrivez-nous la panne : on vous dit au téléphone si un remorquage est utile.</p>
        </div>
        <ul class="rows">
          <li><span class="rows__name">Panne qui empêche de rouler</span><p>Moteur qui cale, embrayage ou boîte de vitesses bloqués, courroie cassée.</p></li>
          <li><span class="rows__name">Voyant rouge allumé</span><p>Huile, température ou freins : couper le moteur et ne plus rouler.</p></li>
          <li><span class="rows__name">Accident</span><p>Voiture endommagée ou non roulante après un choc, avec ou sans autre véhicule.</p></li>
          <li><span class="rows__name">Batterie ou pneu</span><p>Batterie qui ne tient plus la charge, crevaison sans roue de secours.</p></li>
        </ul>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('plateau-iveco', { pos: '40% 55%' })}
      </div>
    </div>
  </section>${brandsSection('marques', 'cars')}

  <section class="section" id="zone" aria-labelledby="zone-h">
    <div class="wrap grid grid--top">
      <div class="span-4 stack-6">
        <div class="section-head">
          <h2 id="zone-h">Où vient la dépanneuse</h2>
          <p>Dans les 20 arrondissements de Paris et les ${VILLES.filter((v) => v.dep !== '75').length} villes des Hauts-de-Seine, de la Seine-Saint-Denis et du Val-de-Marne. Touchez votre ville sur la carte pour ouvrir sa page.</p>
        </div>
        <p><a class="link" href="/zones-intervention/">Voir la liste de toutes les villes</a></p>
      </div>
      <div class="span-7 start-6">${zoneMap()}</div>
    </div>
  </section>

  <section class="section" id="etapes" aria-labelledby="etapes-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="etapes-h">Un remorquage en 4 étapes</h2>
          <p>Du premier appel au dépôt chez le garagiste, vous savez à chaque étape ce qui se passe et combien cela coûte.</p>
        </div>
        <ol class="rows steps-list">
          <li><span class="rows__name">1. L\u2019appel</span><p>Le lieu, le véhicule, la panne et le garage d\u2019arrivée. On vous donne le prix et l\u2019heure d\u2019arrivée.</p></li>
          <li><span class="rows__name">2. L\u2019arrivée</span><p>Le dépanneur vous rappelle en route et sécurise la zone avant de descendre.</p></li>
          <li><span class="rows__name">3. Le chargement</span><p>La voiture est treuillée sur le plateau, roues levées, et sanglée aux quatre roues.</p></li>
          <li><span class="rows__name">4. Le dépôt</span><p>Au garage, chez le concessionnaire ou chez vous. Vous payez sur place et recevez la facture.</p></li>
        </ol>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('plateau-man', { pos: '50% 50%' })}
      </div>
    </div>
  </section>
${insurersShort('assurance')}
${faqSection('questions', ['prix', 'garage', 'electrique', 'passagers', 'autoroute'])}`,
});

// ===== Remorquage longue distance (toute la France)

// ---------------------------------------------------------------- devis longue distance : two towns, the road distance, a starting price at 2 € per km
const devisLd = () => `
  <section class="section" id="devis" style="--hm: 2" aria-labelledby="devis-h" data-devis-box>
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="devis-h">Votre prix pour un trajet entre deux villes</h2>
          <p>Écrivez la ville de départ et celle d\u2019arrivée : le prix se calcule aussitôt, à 2 € par kilomètre de route. Envoyez la demande : vous recevez un pré-devis par e-mail, puis nous vous rappelons pour fixer la date.</p>
        </div>
        <div class="ld-price" data-ld-card data-state="wait">
          <p class="ld-price__label">Votre prix de départ</p>
          <p class="ld-price__value" data-ld-price aria-live="polite">Choisissez les deux villes</p>
          <p class="ld-price__line" data-ld-line>Le prix de départ s\u2019affiche ici : 2 € par kilomètre de route.</p>
        </div>
        <p class="t-small muted ld-note">Une estimation, calculée sur la distance par la route entre les deux villes. Le prix est rediscuté et confirmé avec vous au téléphone, selon le véhicule et la date ; une fois confirmé, il ne change plus.</p>
      </div>
      <div class="span-6 start-7">
        <div class="hero__form">
        <form class="form" ${formAttrs('devis-longue-distance')} data-devis-ld data-sent="Votre demande est envoyée. Votre pré-devis estimatif part à votre adresse e-mail, et nous vous rappelons pour en parler et fixer la date." data-sending="Envoi en cours" data-failed="Envoi impossible : la connexion a échoué. Vos réponses sont conservées, réessayez ou appelez-nous." data-fix="{n} champ(s) à corriger." novalidate>
          ${formHidden('devis-longue-distance', 'Demande de prix longue distance')}
          <input type="hidden" name="_autoresponse" value="">
          <input type="hidden" name="trajet"><input type="hidden" name="distance_km"><input type="hidden" name="prix_indicatif">
          <div class="form__grid">
            <div class="field"><label for="ld-depart">Ville de départ</label>
              <input id="ld-depart" name="depart" type="text" list="ld-depart-list" autocomplete="off" placeholder="Lille, 59000" required aria-describedby="ld-depart-err">
              <datalist id="ld-depart-list"></datalist>
              <p class="field__error" id="ld-depart-err" hidden>Choisissez la ville de départ dans la liste.</p></div>
            <div class="field"><label for="ld-arrivee">Ville d\u2019arrivée</label>
              <input id="ld-arrivee" name="arrivee" type="text" list="ld-arrivee-list" autocomplete="off" placeholder="Paris, 75015" required aria-describedby="ld-arrivee-err">
              <datalist id="ld-arrivee-list"></datalist>
              <p class="field__error" id="ld-arrivee-err" hidden>Choisissez la ville d\u2019arrivée dans la liste.</p></div>
            <div class="ld-inline" data-ld-card data-state="wait"><span class="ld-inline__value" data-ld-price aria-live="polite">Choisissez les deux villes</span><span class="ld-inline__line" data-ld-line>2 € par kilomètre de route</span></div>
            <div class="field"><label for="ld-vehicule">Véhicule</label>
              <input id="ld-vehicule" name="vehicule" type="text" autocomplete="off" placeholder="Renault Clio" required aria-describedby="ld-vehicule-err">
              <p class="field__error" id="ld-vehicule-err" hidden>Écrivez la marque et le modèle.</p></div>
            <div class="field"><label for="ld-etat">La voiture roule-t-elle ?</label>
              <select id="ld-etat" name="etat" required aria-describedby="ld-etat-err">
                <option value="">Choisir</option>
                <option>Oui, elle roule</option>
                <option>Non, elle ne roule plus</option>
                <option>Je ne sais pas</option>
              </select>
              <p class="field__error" id="ld-etat-err" hidden>Dites-nous si elle roule.</p></div>
            <div class="field"><label for="ld-nom">Nom</label>
              <input id="ld-nom" name="nom" type="text" autocomplete="name" required aria-describedby="ld-nom-err">
              <p class="field__error" id="ld-nom-err" hidden>Écrivez votre nom.</p></div>
            <div class="field"><label for="ld-tel">Téléphone</label>
              <input id="ld-tel" name="telephone" type="tel" autocomplete="tel" inputmode="tel" required aria-describedby="ld-tel-err">
              <p class="field__error" id="ld-tel-err" hidden>Écrivez un numéro où vous rappeler.</p></div>
            <div class="field"><label for="ld-date">Date souhaitée (facultatif)</label>
              <input id="ld-date" name="date_souhaitee" type="date"></div>
            <div class="field"><label for="ld-email">E-mail, pour recevoir le pré-devis</label>
              <input id="ld-email" name="email" type="email" autocomplete="email" inputmode="email" required aria-describedby="ld-email-err">
              <p class="field__error" id="ld-email-err" hidden>Écrivez votre adresse e-mail, avec un @ : le pré-devis y est envoyé.</p></div>
          </div>
          <div class="ld-recap" data-ld-card data-state="wait">
            <p class="ld-recap__label">Votre pré-devis estimatif</p>
            <p class="ld-recap__value" data-ld-price>Choisissez les deux villes</p>
            <p class="ld-recap__line" data-ld-line>2 € par kilomètre de route</p>
            <p class="ld-recap__note">Ce prix est une estimation. Il sera rediscuté et confirmé avec vous au téléphone, selon le véhicule, l\u2019accès et la date.</p>
          </div>
          <div class="btn-row"><button class="btn btn--primary" type="submit">Envoyer et recevoir mon pré-devis</button></div>
          <p class="form__status" role="status" data-form-status></p>
          <p class="t-small muted">Vos données servent seulement à traiter votre demande (<a href="/confidentialite/">confidentialité</a>).</p>
        </form>
        </div>
      </div>
    </div>
  </section>
  <script type="module" src="/assets/devis-ld.js"></script>${FORM_SCRIPT}`;

const QLD = [
  ['Combien coûte un remorquage longue distance ?', 'À partir de 2 € par kilomètre de route entre la ville de départ et celle d\u2019arrivée : Lille → Paris, 223 km, à partir de 446 €. Le formulaire de cette page calcule le prix de départ de votre trajet ; le prix final, selon le véhicule et la date, vous est annoncé avant le départ et ne change pas.'],
  ['Ma voiture ne roule plus : pouvez-vous quand même la transporter ?', 'Oui. Elle est chargée sur le plateau même si elle ne démarre pas, puis livrée à l\u2019adresse choisie, garage ou domicile.'],
  ['Faut-il être présent au départ et à l\u2019arrivée ?', 'Une personne doit remettre les clés et les papiers à l\u2019enlèvement, et une autre recevoir la voiture à la livraison. Ce n\u2019est pas forcément vous : dites-nous qui sera là.'],
  ['Mon assurance peut-elle payer le rapatriement ?', 'Selon votre contrat, la garantie assistance peut prendre en charge le rapatriement d\u2019une voiture en panne loin de chez vous. Nous remettons une facture détaillée à envoyer à votre assureur.'],
];
PAGES.push({
  path: '/remorquage-longue-distance/',
  priority: '0.9',
  title: `Remorquage longue distance partout en France | ${SITE.name}`,
  description: 'Rapatriement et transport de voiture sur plateau dans toute la France : Lille → Paris, Paris → Lyon, Marseille → Paris… Prix annoncé avant le départ, livraison à l\u2019adresse de votre choix.',
  logos: true,
  moments: ['word-highlight'],
  ld: [
    { '@context': 'https://schema.org', '@type': 'Service', name: 'Remorquage longue distance', serviceType: 'Transport et rapatriement de véhicule sur plateau', areaServed: { '@type': 'Country', name: 'France' },
      provider: { '@type': 'AutomotiveBusiness', name: SITE.name, telephone: SITE.phoneHref.replace('tel:', ''), url: BASE + '/' } },
    faqLd(QLD),
  ],
  main: `${splitHero({
    h1: 'Remorquage longue distance partout en France',
    lead: 'Ramener une voiture de Lille à Paris, de Paris à Lyon ou d\u2019un bout à l\u2019autre du pays : elle voyage sur le plateau, roues levées, de l\u2019adresse de départ à celle d\u2019arrivée. Le prix est annoncé avant le départ.',
    photo: 'depanneuse-paris', pos: '62% 55%', checks: true,
    secondary: ['#devis', 'Calculer mon prix'],
  })}
${devisLd()}

  <section class="section" id="etapes" aria-labelledby="etapes-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="etapes-h">Comment se passe un remorquage longue distance</h2>
          <p>Votre voiture ne roule pas : elle part sur notre plateau et arrive à l\u2019adresse que vous choisissez.</p>
        </div>
        <ol class="rows steps">
          <li><span class="rows__name"><span class="step-num">1</span>Vous appelez</span><p>Ou remplissez le formulaire : la ville de départ, celle d\u2019arrivée et le modèle de la voiture. Le prix vous est annoncé.</p></li>
          <li><span class="rows__name"><span class="step-num">2</span>On charge la voiture</span><p>Le jour convenu, elle monte sur le plateau, roues levées, et on récupère les clés et les papiers.</p></li>
          <li><span class="rows__name"><span class="step-num">3</span>Elle voyage sur le plateau</span><p>Sanglée, sans rouler : aucun kilomètre ne s\u2019ajoute au compteur.</p></li>
          <li><span class="rows__name"><span class="step-num">4</span>Livraison à l\u2019arrivée</span><p>Déposée chez vous ou au garage, avec une facture pour votre assurance.</p></li>
        </ol>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('client-plateau', { pos: '45% 60%' })}
      </div>
    </div>
  </section>${brandsSection('marques', 'cars')}

  <section class="section" id="trajets" aria-labelledby="trajets-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="trajets-h">Des trajets dans toute la France</h2>
          <p>Quelques trajets qu\u2019on nous demande souvent, à 2 € par kilomètre de route. Touchez un trajet pour le reprendre dans le formulaire.</p>
        </div>
        <ul class="rows trajets">${TRAJETS.map(([a, b]) => { const km = ROUTE_KM[`${a}-${b}`]; return `<li><button class="trajet" type="button" data-ld-trip="${a}|${b}"><span class="rows__name">${a} <span aria-hidden="true">\u2192</span><span class="sr-only">vers</span> ${b}</span>${km ? `<span class="trajet__km">${km} km, à partir de ${(km * 2).toLocaleString('fr-FR')} €</span>` : ''}</button></li>`; }).join('')}</ul>
        <a class="link" href="#devis">Calculer le prix d\u2019un autre trajet</a>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('autoroute-a1', { pos: '50% 60%' })}
      </div>
    </div>
  </section>

  <section class="section" id="cas" aria-labelledby="cas-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="cas-h">Quatre cas de rapatriement de voiture</h2>
          <p>Le même camion plateau, pour toutes les voitures qui doivent changer de ville sans rouler.</p>
        </div>
        <ul class="rows">
          <li><span class="rows__name">Panne loin de chez vous</span><p>La voiture est réparée chez votre garagiste, pas dans une ville inconnue.</p></li>
          <li><span class="rows__name">Achat dans une autre ville</span><p>Une occasion achetée à Lille ou à Lyon, livrée devant chez vous.</p></li>
          <li><span class="rows__name">Déménagement</span><p>La deuxième voiture du foyer arrive à la nouvelle adresse.</p></li>
          <li><span class="rows__name">Voiture qui ne roule plus</span><p>Non roulante, sans contrôle technique ou de collection : elle voyage sur le plateau.</p></li>
        </ul>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('plateau-iveco', { pos: '40% 55%' })}
      </div>
    </div>
  </section>

  <section class="section statement ground-inverse" id="engagement" data-moment="word-highlight" aria-label="Notre engagement">
    <div class="wrap">
      <p class="t-label">Notre engagement</p>
      <p class="mo-wh__text">Que la voiture aille à Lille, à Lyon ou à Marseille, <strong>le prix est fixé avant le départ</strong>, la date d\u2019enlèvement est convenue avec vous, et la facture remise à la livraison est celle que votre assureur demande.</p>
      ${ctaRow()}
    </div>
  </section>

  <section class="section" id="questions" aria-labelledby="questions-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-4">
        <h2 id="questions-h">Questions sur le remorquage longue distance</h2>
        <p class="t-lead">Ce qu\u2019on nous demande avant un long trajet.</p>
        ${ctaRow()}
      </div>
      <div class="span-6 start-7"><div class="faq faq--phone-4">${QLD.map(([q, r]) => `<div class="faq__item"><h3>${q}</h3><p>${r}</p></div>`).join('')}</div></div>
    </div>
  </section>`,
});

// ===== Batterie
PAGES.push({
  path: '/batterie/',
  priority: '0.9',
  title: `Dépannage batterie à Paris : démarrage et remplacement | ${SITE.name}`,
  description: 'Voiture qui ne démarre plus à Paris : démarrage au booster sur place, remplacement de la batterie ou remorquage. Prix annoncé avant le départ.',
  logos: true,
  ld: [faqLd(faqItems(['batterie', 'prix', 'zero', 'delai', 'paiement']))],
  main: `${splitHero({
    h1: 'Dépannage de batterie à Paris',
    lead: 'Votre voiture ne démarre plus : le dépanneur vient avec un booster et la relance sur place. Si la batterie est usée, il la remplace sur place ou remorque la voiture.',
    photo: 'client-batterie', pos: '55% 45%',
    secondary: ['/contact/', 'Demander un devis'],
  })}

  <section class="section" id="signes" aria-labelledby="signes-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="signes-h">Les signes d\u2019une batterie à plat</h2>
          <p>Le froid, les petits trajets et une voiture qui dort plusieurs semaines au parking sont les premières causes.</p>
        </div>
        <ul class="rows">
          <li><span class="rows__name">Le démarreur tourne lentement</span><p>Ou il claque sans lancer le moteur.</p></li>
          <li><span class="rows__name">Le tableau de bord s\u2019éteint</span><p>Les voyants baissent ou clignotent quand vous tournez la clé.</p></li>
          <li><span class="rows__name">Rien ne s\u2019allume</span><p>Ni phares, ni plafonnier, ni fermeture centralisée.</p></li>
          <li><span class="rows__name">Une batterie de plus de 4 ans</span><p>Elle perd de sa capacité et lâche souvent au premier froid.</p></li>
        </ul>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('batterie-detail', { pos: '50% 40%' })}
      </div>
    </div>
  </section>

  <section class="section" id="sur-place" aria-labelledby="sur-place-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="sur-place-h">Ce que fait le dépanneur sur place</h2>
          <p>Le but est que vous repartiez en roulant. Le remorquage ne vient qu\u2019en dernier.</p>
        </div>
        <ol class="rows steps-list">
          <li><span class="rows__name">1. Le contrôle</span><p>Il vérifie la batterie et la charge, pour savoir si elle peut repartir.</p></li>
          <li><span class="rows__name">2. Le démarrage</span><p>Il relance le moteur au booster, sans abîmer l\u2019électronique de la voiture.</p></li>
          <li><span class="rows__name">3. Le remplacement</span><p>Si la batterie ne tient plus, il vous en propose une neuve, posée sur place.</p></li>
          <li><span class="rows__name">4. Le remorquage</span><p>Si la panne vient d\u2019ailleurs (alternateur, démarreur), la voiture part au garage.</p></li>
        </ol>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('plateau-iveco', { pos: '40% 55%' })}
      </div>
    </div>
  </section>${brandsSection('marques')}
${insurersShort('assurance')}
${faqSection('questions', ['batterie', 'prix', 'zero', 'delai', 'paiement'])}`,
});

// ===== Assurances
PAGES.push({
  path: '/assurances/',
  priority: '0.8',
  title: `Remorquage remboursé par l\u2019assurance auto à Paris | ${SITE.name}`,
  description: 'Le dépannage et le remorquage sont remboursés par la garantie assistance de la plupart des contrats auto. Comment faire, et la liste des assureurs.',
  logos: true,
  ld: [faqLd(faqItems(['assurance', 'zero', 'constat', 'autoroute', 'paiement']))],
  main: `${statementHero({
    h1: 'Votre assurance rembourse le remorquage',
    lead: 'Avec la garantie assistance de votre contrat auto, le dépannage et le remorquage sont en général remboursés. Voici comment faire, et ce que nous faisons pour vous aider.',
    secondary: ['#rembourse', 'Voir les 3 étapes'],
    facts: [['Facture', 'Détaillée, remise sur place'], ['Garantie', 'Assistance de votre contrat'], ['Panne à domicile', 'Option « 0 km »'], ['Assureurs listés', `${INSURERS.length} compagnies`]],
  })}

  <section class="section" id="assureurs" aria-labelledby="assureurs-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="assureurs-h">Les assureurs de nos clients</h2>
        <p>Assuré chez l\u2019une de ces compagnies avec la garantie assistance : le remorquage est en général remboursé, sur présentation de notre facture.</p>
      </div>
      ${insurerGrid()}
      <p class="insurers__more t-small muted">Votre assureur n\u2019est pas dans la liste ? La garantie assistance existe chez presque tous : vérifiez votre contrat.</p>
    </div>
  </section>

  <section class="section" id="rembourse" aria-labelledby="rembourse-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="rembourse-h">Se faire rembourser en 3 étapes</h2>
          <p>Gardez votre numéro de contrat sous la main : il est sur votre carte verte ou dans l\u2019appli de votre assureur.</p>
        </div>
        <ol class="rows steps-list">
          <li><span class="rows__name">1. Vérifiez votre garantie</span><p>Assistance incluse ou non, franchise kilométrique, option « 0 km » pour une panne devant chez vous.</p></li>
          <li><span class="rows__name">2. Appelez la bonne plateforme</span><p>Certains contrats demandent d\u2019appeler d\u2019abord l\u2019assistance de l\u2019assureur. Dans le doute, appelez-nous : on vérifie avec vous.</p></li>
          <li><span class="rows__name">3. Envoyez la facture</span><p>Elle indique la date, l\u2019heure, le lieu, la distance et l\u2019immatriculation : tout ce que l\u2019assureur demande.</p></li>
        </ol>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('depanneuse-paris', { pos: '62% 55%' })}
      </div>
    </div>
  </section>

  <section class="section" id="cas" aria-labelledby="cas-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="cas-h">Panne, accident, autoroute : ce qui change</h2>
          <p>La prise en charge dépend de la situation et de votre contrat.</p>
        </div>
        <ul class="rows">
          <li><span class="rows__name">Panne</span><p>Couverte par la garantie assistance, souvent au-delà d\u2019une distance du domicile, sauf option « 0 km ».</p></li>
          <li><span class="rows__name">Accident</span><p>Couvert par l\u2019assistance ou la garantie dommages. Joignez le constat amiable à votre déclaration.</p></li>
          <li><span class="rows__name">Autoroute</span><p>Un dépanneur agréé intervient au tarif fixé par l\u2019État, remboursé selon votre contrat.</p></li>
        </ul>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('triangle', { pos: '50% 50%' })}
      </div>
    </div>
  </section>
${faqSection('questions', ['assurance', 'zero', 'constat', 'autoroute', 'paiement'], 'Ce qu\u2019il faut savoir avant d\u2019appeler votre assureur.', true)}`,
});

// ===== Tarifs
PAGES.push({
  path: '/tarifs/',
  priority: '0.8',
  title: `Tarifs du remorquage et du dépannage à Paris | ${SITE.name}`,
  description: 'Combien coûte un remorquage à Paris : ce qui fait le prix, le prix annoncé avant le départ, la facture pour l\u2019assurance et le cas de l\u2019autoroute.',
  ld: [faqLd(faqItems(['prix', 'devis', 'nuit', 'paiement', 'autoroute']))],
  main: `${statementHero({
    h1: 'Tarifs du remorquage à Paris',
    lead: 'Le prix vous est donné au téléphone avant le départ de la dépanneuse, et il ne change pas sur place. Voici ce qui le fait varier.',
    secondary: ['/contact/', 'Demander un devis'],
    facts: FACTS,
  })}

  <section class="section" id="prix" aria-labelledby="prix-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="prix-h">Ce qui fait le prix</h2>
          <p>Cinq informations suffisent pour vous donner un prix ferme. Préparez-les avant d\u2019appeler.</p>
        </div>
        <ul class="rows">
          <li><span class="rows__name">Le lieu de la panne</span><p>Rue, parking souterrain ou voie rapide.</p></li>
          <li><span class="rows__name">La distance</span><p>Jusqu\u2019au garage, au concessionnaire ou chez vous.</p></li>
          <li><span class="rows__name">Le véhicule</span><p>Citadine, SUV, utilitaire, électrique ou hybride.</p></li>
          <li><span class="rows__name">L\u2019heure</span><p>Journée, nuit, dimanche ou jour férié.</p></li>
          <li><span class="rows__name">Le service</span><p>Démarrage sur place ou remorquage sur plateau.</p></li>
        </ul>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('plateau-man', { pos: '50% 50%' })}
      </div>
    </div>
  </section>

  <section class="section" id="autoroute" aria-labelledby="autoroute-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-6">
        <div class="section-head">
          <h2 id="autoroute-h">Sur autoroute, un tarif fixé par l\u2019État</h2>
          <p>Sur les autoroutes, seul un dépanneur agréé peut intervenir. Le forfait est fixé chaque année par arrêté, majoré la nuit, le week-end et les jours fériés.</p>
        </div>
        <ul class="rows">
          <li><span class="rows__name">Qui appeler</span><p>La borne orange la plus proche, ou le 112 depuis un portable.</p></li>
          <li><span class="rows__name">Ce qui est remboursé</span><p>La garantie assistance prend en général en charge ce forfait.</p></li>
        </ul>
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('periph-paris', { pos: '50% 60%' })}
      </div>
    </div>
  </section>
${faqSection('questions', ['prix', 'devis', 'nuit', 'paiement', 'autoroute'])}`,
});

// ===== Zones
const arr = villesDe('75').map((v) => `<li><a class="arr__a" href="${villeHref(v)}" aria-label="Dépannage ${v.nom} arrondissement"><span class="arr__n">${v.n}<sup>${v.n === 1 ? 'er' : 'e'}</sup></span><span class="arr__t">arrondissement</span></a></li>`);
const communeList = (d) => `<ul class="communes${villesDe(d).length > 40 ? ' communes--5' : ''}" role="list">${villesDe(d).map((v) => `<li><a href="${villeHref(v)}">${v.nom}</a></li>`).join('')}</ul>`;
PAGES.push({
  path: '/zones-intervention/',
  priority: '0.7',
  title: `Zones d\u2019intervention : Paris, 92, 93 et 94 | ${SITE.name}`,
  description: 'Dépannage et remorquage dans les 20 arrondissements de Paris et toutes les communes des Hauts-de-Seine, de la Seine-Saint-Denis et du Val-de-Marne.',
  mainClass: 'zones',
  main: `${splitHero({
    h1: 'Dépannage à Paris et en petite couronne',
    lead: `Les 20 arrondissements, le boulevard périphérique et les ${communes('92').length + communes('93').length + communes('94').length} communes des Hauts-de-Seine, de la Seine-Saint-Denis et du Val-de-Marne.`,
    photo: 'periph-paris', pos: '50% 60%',
    secondary: ['#carte', 'Voir la carte des villes'],
  })}

  <section class="section" id="carte" aria-labelledby="carte-h">
    <div class="wrap grid grid--top">
      <div class="span-4 stack-6">
        <div class="section-head">
          <h2 id="carte-h">La carte des villes desservies</h2>
          <p>Paris en jaune, et autour les trois départements de la petite couronne. Passez sur une ville pour voir son nom, touchez-la pour ouvrir sa page.</p>
        </div>
        <p><a class="link" href="#paris">Choisir dans la liste</a></p>
      </div>
      <div class="span-7 start-6">${zoneMap({ id: 'carte-map' })}</div>
    </div>
  </section>

  <section class="section" id="paris" aria-labelledby="paris-h">
    <div class="wrap">
      <div class="section-head">
        <h2 id="paris-h">Paris, les 20 arrondissements</h2>
        <p>Rues, parkings et boulevard périphérique, de jour comme de nuit. Chaque arrondissement a sa page.</p>
      </div>
      <ul class="arr" role="list" aria-label="Les 20 arrondissements de Paris">${arr.join('')}</ul>
    </div>
  </section>

  <section class="section" id="hauts-de-seine" style="--hm: 2" aria-labelledby="d92-h">
    <div class="wrap">
      <div class="section-head"><h2 id="d92-h">Hauts-de-Seine (92)</h2><p>${communes('92').length} communes, de Boulogne-Billancourt à Gennevilliers.</p></div>
      ${communeList('92')}
    </div>
  </section>

  <section class="section" id="seine-saint-denis" style="--hm: 2" aria-labelledby="d93-h">
    <div class="wrap">
      <div class="section-head"><h2 id="d93-h">Seine-Saint-Denis (93)</h2><p>${communes('93').length} communes, de Saint-Denis à Noisy-le-Grand.</p></div>
      ${communeList('93')}
    </div>
  </section>

  <section class="section" id="val-de-marne" style="--hm: 2" aria-labelledby="d94-h">
    <div class="wrap">
      <div class="section-head"><h2 id="d94-h">Val-de-Marne (94)</h2><p>${communes('94').length} communes, de Vincennes à Orly.</p></div>
      ${communeList('94')}
    </div>
  </section>`,
});

// ===== FAQ
const FAQ_GROUPS = [
  ['urgence', 'En cas de panne', 'Les bons réflexes et ce qui se passe après votre appel.', ['delai', 'nuit', 'constat', 'autoroute', 'passagers']],
  ['prix-assurance', 'Prix, paiement et assurance', 'Comment le prix est calculé, quand vous payez, ce que l\u2019assurance rembourse.', ['prix', 'devis', 'paiement', 'assurance', 'zero']],
  ['vehicules', 'Batterie, véhicule et garage', 'Démarrage sur place, véhicules remorqués et dépôt au garage.', ['batterie', 'electrique', 'garage', 'presence', 'preparer']],
];
PAGES.push({
  path: '/faq/',
  priority: '0.6',
  title: `Questions fréquentes sur le dépannage à Paris | ${SITE.name}`,
  description: 'Délai d\u2019arrivée, prix, assurance, autoroute, batterie, voitures électriques : les réponses aux questions sur le dépannage et le remorquage à Paris.',
  ld: [faqLd(Object.values(Q))],
  main: `${statementHero({
    h1: 'Questions sur le dépannage et le remorquage',
    lead: 'Délai, prix, assurance, batterie : les réponses aux questions qu\u2019on nous pose le plus. Pour votre cas précis, le plus simple est de nous appeler.',
    secondary: ['/contact/', 'Demander un devis'],
    facts: FACTS,
  })}
${FAQ_GROUPS.map(([id, h, lead, keys]) => `
  <section class="section" id="${id}"${keys.length >= 4 ? ' style="--hm: 2"' : ''} aria-labelledby="${id}-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-4">
        <h2 id="${id}-h">${h}</h2>
        <p class="t-lead">${lead}</p>
      </div>
      <div class="span-6 start-7">${faqList(keys)}</div>
    </div>
  </section>`).join('')}`,
});

// ===== Contact
PAGES.push({
  path: '/contact/',
  priority: '0.7',
  title: `Demande de dépannage ou de devis à Paris | ${SITE.name}`,
  description: 'Demandez un dépannage ou un devis de remorquage à Paris et en petite couronne : par téléphone, ou avec le formulaire, rappel rapide.',
  mainClass: 'contact',
  main: `${statementHero({
    h1: 'Dépannage ou devis : votre demande à Paris',
    lead: 'Pour un devis ou un remorquage prévu, laissez votre demande : nous vous rappelons avec le prix. En urgence, appelez, c\u2019est le plus rapide.',
    secondary: [WA_HREF, 'Écrire sur WhatsApp'],
    facts: FACTS,
  })}

  <section class="section" id="demande" style="--hm: 2" aria-labelledby="demande-h">
    <div class="wrap grid grid--top">
      <div class="span-6 stack-6">
        <div class="section-head">
          <h2 id="demande-h">Votre demande de devis</h2>
          <p>Six informations, et nous vous rappelons au numéro indiqué avec le prix et l\u2019heure d\u2019arrivée. Vous pouvez aussi nous envoyer votre position sur WhatsApp.</p>
        </div>
        <div class="hero__form">
        <form class="form" ${formAttrs('demande-depannage')} data-sent="Votre demande est envoyée. Nous vous rappelons au numéro indiqué." data-sending="Envoi en cours" data-failed="Envoi impossible : la connexion a échoué. Vos réponses sont conservées, réessayez ou appelez-nous." data-fix="{n} champ(s) à corriger." novalidate>
          ${formHidden('demande-depannage', 'Demande de dépannage ou de devis')}
          <div class="form__grid">
            <div class="field"><label for="f-nom">Nom</label>
              <input id="f-nom" name="nom" type="text" autocomplete="name" required aria-describedby="f-nom-err">
              <p class="field__error" id="f-nom-err" hidden>Écrivez votre nom.</p></div>
            <div class="field"><label for="f-tel">Téléphone</label>
              <input id="f-tel" name="telephone" type="tel" autocomplete="tel" inputmode="tel" required aria-describedby="f-tel-err">
              <p class="field__error" id="f-tel-err" hidden>Écrivez un numéro où vous rappeler.</p></div>
            <div class="field"><label for="f-email">E-mail</label>
              <input id="f-email" name="email" type="email" autocomplete="email" inputmode="email" required aria-describedby="f-email-err">
              <p class="field__error" id="f-email-err" hidden>Écrivez une adresse e-mail avec un @.</p></div>
            <div class="field"><label for="f-service">Besoin</label>
              <select id="f-service" name="besoin" required aria-describedby="f-service-err">
                <option value="">Choisir</option>
                <option>Remorquage</option>
                <option>Dépannage batterie</option>
                <option>Je ne sais pas</option>
              </select>
              <p class="field__error" id="f-service-err" hidden>Choisissez votre besoin.</p></div>
            <div class="field"><label for="f-lieu">Lieu de la panne</label>
              <input id="f-lieu" name="lieu" type="text" autocomplete="street-address" required aria-describedby="f-lieu-err">
              <p class="field__error" id="f-lieu-err" hidden>Écrivez la rue ou la commune.</p></div>
            <div class="field"><label for="f-vehicule">Véhicule</label>
              <input id="f-vehicule" name="vehicule" type="text" autocomplete="off" required aria-describedby="f-vehicule-err">
              <p class="field__error" id="f-vehicule-err" hidden>Écrivez la marque et le modèle.</p></div>
          </div>
          <div class="btn-row"><button class="btn btn--primary" type="submit">Envoyer ma demande</button></div>
          <p class="form__status" role="status" data-form-status></p>
          <p class="t-small muted">Nous vous rappelons pour vous donner le prix. Vos données servent seulement à traiter votre demande (<a href="/confidentialite/">confidentialité</a>).</p>
        </form>
        </div>
      </div>
      <div class="frame frame--photo frame--fill span-5 start-8">
        ${img('plateau-iveco', { pos: '40% 55%', sizes: '(max-width: 1023px) 100vw, 40vw' })}
      </div>
    </div>
  </section>${FORM_SCRIPT}`,
});

// ===== Merci
PAGES.push({
  path: '/merci/',
  noindex: true,
  title: `Demande envoyée | ${SITE.name}`,
  description: 'Votre demande de dépannage est envoyée : nous vous rappelons au numéro indiqué.',
  main: statementHero({
    h1: 'Votre demande est envoyée',
    lead: 'Le dépanneur vous rappelle au numéro indiqué avec le prix. Si votre voiture est arrêtée sur la chaussée, n\u2019attendez pas : appelez-nous.',
    secondary: ['/', 'Retour à l\u2019accueil'],
  }),
});

// ===== Mentions légales (with the photo credits)
const CREDITS = [
  ['Dépanneuse à plateau dans Paris', 'Lionel Allorge', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'https://commons.wikimedia.org/wiki/File:Tow_truck_in_Paris_2012.jpg', 'adaptée : noms et numéro d\u2019une autre entreprise effacés'],
  ['Dépanneuse à plateau gris', 'Reise Reise', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Iveco_Daily_70_C_17_Abschleppwagen_(01).jpg', ''],
  ['Camion plateau de profil', 'Reise Reise', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:MAN_TGL_8.180_Abschleppwagen_(02).jpg', ''],
  ['Boulevard périphérique, Paris 16e', 'Polymagou', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Boulevard_p%C3%A9riph%C3%A9rique,_Paris_16e.jpg', ''],
  ['Cache de batterie', 'Shixart1985', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', 'https://commons.wikimedia.org/wiki/File:Close_up_to_a_battery_and_engine_part_of_a_VW_Passat_car._Male_open_protection_mask_for_battery._Check_car_battery.jpg', ''],
  ['Autoroute A1 près de Lille', 'kallerna', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:A1_autoroute_Lille_rain.jpg', ''],
  ['Triangle de signalisation', 'Santeri Viinamäki', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'https://commons.wikimedia.org/wiki/File:Red_triangle_of_a_car.jpg', ''],
];
const legal = (id, h, body) => `<section class="section legal__block" id="${id}" aria-labelledby="${id}-h"><div class="wrap"><div class="legal__col"><h2 id="${id}-h">${h}</h2>${body}</div></div></section>`;
PAGES.push({
  path: '/mentions-legales/',
  priority: '0.2',
  title: `Mentions légales | ${SITE.name}`,
  description: `Mentions légales du site ${SITE.name} : éditeur, hébergeur, propriété intellectuelle et crédits des photographies.`,
  mainClass: 'legal',
  main: `
  <section class="section legal__head" aria-labelledby="hero-h"><div class="wrap"><div class="legal__col"><h1 id="hero-h">Mentions légales</h1><p class="t-lead">Informations sur l\u2019éditeur et l\u2019hébergeur du site, conformément à la loi pour la confiance dans l\u2019économie numérique.</p></div></div></section>
  ${legal('editeur', 'Éditeur du site', `<dl class="legal__dl">
    <dt>Raison sociale</dt><dd class="todo">À compléter : nom de la société et forme juridique</dd>
    <dt>Siège social</dt><dd class="todo">À compléter : adresse du siège</dd>
    <dt>SIRET</dt><dd class="todo">À compléter</dd>
    <dt>TVA intracommunautaire</dt><dd class="todo">À compléter</dd>
    <dt>Téléphone</dt><dd><a class="link" href="${SITE.phoneHref}">${SITE.phone}</a></dd>
    <dt>E-mail</dt>${SITE.email ? `<dd>${SITE.email}</dd>` : '<dd class="todo">À compléter : adresse e-mail de l\u2019entreprise</dd>'}
    <dt>Directeur de la publication</dt><dd class="todo">À compléter</dd>
  </dl>`)}
  ${legal('hebergeur', 'Hébergeur', '<p>Netlify, Inc., 512 2nd Street, Suite 200, San Francisco, CA 94107, États-Unis. Site : netlify.com.</p>')}
  ${legal('assurance-pro', 'Assurance professionnelle', '<p class="todo">À compléter : nom de l\u2019assureur et numéro du contrat de responsabilité civile professionnelle.</p>')}
  ${legal('mediation', 'Médiation de la consommation', '<p>En cas de litige, le client consommateur peut recourir gratuitement à un médiateur de la consommation.</p><p class="todo">À compléter : nom et coordonnées du médiateur.</p>')}
  ${legal('propriete', 'Propriété intellectuelle', `<p>Les textes et la mise en page du site appartiennent à ${SITE.name}. Les noms et logos des compagnies d\u2019assurance sont des marques de leurs propriétaires ; ils sont cités pour indiquer les contrats avec lesquels nos factures sont utilisées, sans partenariat. Les noms et logos des fabricants de batteries (Banner, Yuasa, Exide, Fulmen, Bosch, Varta) appartiennent à leurs propriétaires ; ils indiquent les marques que nous posons. Les noms et logos des constructeurs automobiles appartiennent à leurs propriétaires ; ils indiquent les marques que nous remorquons, sans partenariat. Logos des constructeurs : Simple Icons (CC0), Wikimedia Commons (Mercedes-Benz, BYD, Lexus, Land Rover) et fichiers fournis par l\u2019entreprise (Cupra, Alpine, Alfa Romeo, Jaguar).</p>`)}
  ${legal('credits-photos', 'Crédits des photographies', `<p>La dépanneuse de l\u2019accueil et la pose de batterie sont des photos fournies par l\u2019entreprise. Les autres viennent de Wikimedia Commons, utilisées selon leur licence.</p><ul class="legal__list">${CREDITS.map(([t, by, lic, licUrl, page, note]) => `<li><a class="link" href="${page}" rel="noopener">${t}</a>, par ${esc(by)}, licence <a class="link" href="${licUrl}" rel="noopener">${lic}</a>${note ? `, ${note}` : ''}.</li>`).join('')}</ul>`)}
  ${legal('credits-carte', 'Crédits de la carte', '<p>La carte des zones d\u2019intervention utilise <a class="link" href="https://leafletjs.com" rel="noopener">Leaflet</a> (licence BSD-2) et le fond de plan d\u2019<a class="link" href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a>, © les contributeurs d\u2019OpenStreetMap, données sous licence ODbL. Les contours des arrondissements et des communes viennent de geo.api.gouv.fr (Etalab, Licence Ouverte). Le fond de plan est chargé depuis les serveurs de la fondation OpenStreetMap quand la carte s\u2019affiche à l\u2019écran.</p>')}`,
});

PAGES.push({
  path: '/confidentialite/',
  priority: '0.2',
  title: `Politique de confidentialité | ${SITE.name}`,
  description: `Comment ${SITE.name} traite les données envoyées avec le formulaire de demande : finalité, durée de conservation et droits.`,
  mainClass: 'legal',
  main: `
  <section class="section legal__head" aria-labelledby="hero-h"><div class="wrap"><div class="legal__col"><h1 id="hero-h">Politique de confidentialité</h1><p class="t-lead">Ce que nous faisons des informations que vous nous envoyez, et vos droits.</p></div></div></section>
  ${legal('donnees', 'Données collectées', '<p>Avec le formulaire de demande : votre nom, votre téléphone, votre e-mail, le lieu de la panne, le véhicule et le service demandé. Avec le formulaire longue distance : les villes de départ et d\u2019arrivée, la distance et le prix calculés, le véhicule, s\u2019il roule, la date souhaitée, votre nom, votre téléphone et, si vous le donnez, votre e-mail. Rien d\u2019autre n\u2019est collecté par les formulaires.</p>')}
  ${legal('finalite', 'Pourquoi', '<p>Pour vous rappeler, vous donner un prix et organiser l\u2019intervention, et pour mesurer quelles annonces Google nous amènent des clients (voir Cookies). Les données ne sont ni vendues ni cédées.</p>')}
  ${legal('duree', 'Combien de temps', '<p>Les demandes sans suite sont supprimées au bout de 12 mois. Les factures sont conservées 10 ans, comme l\u2019exige la loi.</p>')}
  ${legal('hebergement', 'Où', '<p>Le site est hébergé par Netlify, Inc. Les demandes envoyées par les formulaires sont conservées par Netlify et nous parviennent par e-mail grâce au service FormSubmit (formsubmit.co). Si vous demandez un prix longue distance, FormSubmit vous envoie aussi, à l\u2019adresse e-mail indiquée, votre pré-devis estimatif. Pour proposer les villes et calculer la distance, le formulaire longue distance interroge le service des communes de l\u2019État (geo.api.gouv.fr) et le service d\u2019itinéraire de l\u2019IGN (Géoplateforme) : seuls les noms des villes leur sont envoyés.</p>')}
  ${legal('droits', 'Vos droits', `<p>Vous pouvez demander l\u2019accès à vos données, leur correction ou leur suppression par le <a class="link" href="/contact/">formulaire de demande</a>, sur WhatsApp ou au ${SITE.phone}. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>`)}
  ${legal('cookies', 'Cookies et annonces Google', `<p>Nous diffusons des annonces Google Ads. Pour savoir quelles annonces amènent des clients, le site utilise la balise Google : quand vous touchez Appeler ou WhatsApp, ou quand vous envoyez une demande de devis, Google en est informé, sans votre nom, votre téléphone ni votre e-mail.</p><p>À votre première visite, une bannière vous laisse accepter ou refuser les cookies publicitaires de Google. Sans votre accord, aucun cookie publicitaire n\u2019est déposé et Google ne reçoit qu\u2019un signal sans cookie. Votre choix est gardé dans votre navigateur ; vous pouvez le changer à tout moment avec le lien <a class="link" href="#cookies" data-cookies-open>Gérer les cookies</a>, aussi présent en bas de chaque page.</p><p>Pour vérifier ces mesures, le site garde aussi chez Netlify une trace de chaque contact (Appeler, WhatsApp ou devis) : la page, la date, l\u2019identifiant de l\u2019annonce cliquée s\u2019il y en a une et le type de navigateur, sans votre adresse IP. Ces traces sont effacées au bout de 90 jours. Les polices de caractères sont chargées depuis Google Fonts.</p>`)}`,
});


// ===== Une page par ville : les 20 arrondissements et les 122 communes du 92, 93 et 94
const HERO_PHOTOS = [['depanneuse-paris', '64% 62%'], ['plateau-iveco', '40% 55%']];
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
VILLES.forEach((v, i) => {
  const a = aVille(v);                       // « à Boulogne-Billancourt », « au Raincy »
  const ici = v.dep === '75' ? `dans le ${courtNom(v)} arrondissement` : a;
  const dep = DEPS[v.dep];
  const [photo, pos] = HERO_PHOTOS[i % HERO_PHOTOS.length];
  const near = voisines(v, 5);
  const others = villesDe(v.dep).filter((o) => o !== v);
  const qs = [
    [`Combien coûte un remorquage ${a} ?`, `Le prix dépend de l\u2019endroit exact, de la distance jusqu\u2019au garage, du véhicule et de l\u2019heure. Il vous est annoncé au téléphone avant le départ de la dépanneuse et ne change pas sur place.`],
    [`Quel est le délai d\u2019arrivée de la dépanneuse ${a} ?`, `Cela dépend de la circulation et de l\u2019endroit où se trouve le camion le plus proche. L\u2019heure d\u2019arrivée vous est donnée au téléphone, et le dépanneur vous rappelle s\u2019il prend du retard.`],
    [`Où emmenez-vous la voiture après une panne ${a} ?`, `Au garage de votre choix, chez votre concessionnaire ou à votre domicile, dans Paris et la petite couronne. Plus loin, le prix vous est donné avant le départ.`],
    [`Intervenez-vous la nuit et le dimanche ${a} ?`, `Oui, ${H}, jours fériés compris. Le prix de nuit, du dimanche et des jours fériés vous est donné au téléphone, comme en journée.`],
  ];
  const listTitle = v.dep === '75' ? 'Les autres arrondissements' : `Les autres villes du ${v.dep}`;
  PAGES.push({
    path: villeHref(v),
    priority: '0.6',
    title: `Dépannage et remorquage ${a} 24 h/24 | ${SITE.name}`,
    description: `Voiture en panne ${ici} : remorquage sur plateau et dépannage batterie, ${H}. Prix annoncé au téléphone avant le départ, facture pour votre assurance.`,
    ogDescription: `Remorquage sur plateau et dépannage batterie ${ici}, de jour comme de nuit.`,
    moments: ['word-highlight'],
    logos: true,
    ld: [
      { '@context': 'https://schema.org', '@type': 'Service', name: `Dépannage et remorquage ${a}`, serviceType: 'Remorquage et dépannage automobile', url: BASE + villeHref(v),
        provider: { '@type': 'AutomotiveBusiness', name: SITE.name, telephone: SITE.phoneHref.replace('tel:', ''), url: BASE + '/' },
        areaServed: { '@type': 'City', name: v.dep === '75' ? `Paris ${courtNom(v)} arrondissement` : v.nom } },
      faqLd(qs),
    ],
    main: `${splitHero({
      h1: `Dépannage et remorquage ${a}`.length > 46 ? `Dépannage auto ${a}` : `Dépannage et remorquage ${a}`,  // a long town name keeps the h1 on three lines
      lead: `Panne, accident ou batterie à plat ${ici} : au téléphone, on vous donne le prix et l\u2019heure d\u2019arrivée, puis la dépanneuse part vers vous. Facture remise pour votre assurance.`,
      photo, pos, checks: true,
      secondary: [WA_HREF, 'Envoyer ma position sur WhatsApp'],
    })}

${servicesTiles({ h2: `Remorquage et batterie ${a}`, lead: `Les deux se demandent au même numéro, ${assumedHours}. <a class="link" href="/tarifs/">Voir comment le prix est calculé</a>`, rem: HERO_PHOTOS[(i + 1) % HERO_PHOTOS.length], bat: ['client-batterie', '50% 50%'] })}

  <section class="section statement ground-inverse" id="engagement" data-moment="word-highlight" aria-label="Notre engagement">
    <div class="wrap">
      <p class="t-label">Notre engagement ${a}</p>
      <p class="mo-wh__text">Le prix vous est annoncé au téléphone avant que la dépanneuse parte, <strong>il ne change pas sur place</strong>, et la facture remise à la fin est celle que votre assureur demande.</p>
      ${ctaRow()}
    </div>
  </section>
${insurersShort('assurances')}
  <section class="section" id="questions" aria-labelledby="questions-h">
    <div class="wrap grid grid--top">
      <div class="span-5 stack-4">
        <h2 id="questions-h">Questions sur le dépannage ${a}</h2>
        <p class="t-lead">Ce qu\u2019on nous demande le plus souvent au téléphone.</p>
        <p><a class="link" href="/faq/">Lire toutes les questions</a></p>
        ${ctaRow()}
      </div>
      <div class="span-6 start-7"><div class="faq faq--phone-4">${qs.map(([q, r]) => `<div class="faq__item"><h3>${q}</h3><p>${r}</p></div>`).join('')}</div></div>
    </div>
  </section>

  <section class="section${v.dep === '75' ? ' villes--paris' : ''}" id="villes"${v.dep === '75' ? '' : ' style="--hm: 2"'} aria-labelledby="villes-h">
    <div class="wrap grid grid--top">
      <div class="span-6 stack-6">
        <div class="section-head">
          <h2 id="villes-h">${listTitle}</h2>
          <p>${near ? `Les plus proches du ${courtNom(v)} : ${near.slice(0, 4).map((o) => `le ${courtNom(o)}`).join(', ').replace(/, ([^,]*)$/, ' et $1')}. Nous intervenons aussi dans toute la petite couronne.` : `Nous intervenons dans les ${villesDe(v.dep).length} communes ${dep.dans.replace(/^dans les /, 'des ').replace(/^dans le /, 'du ').replace(/^en /, 'de ')}, dans Paris et dans le reste de la petite couronne.`} <a class="link" href="/zones-intervention/">Toutes les villes desservies</a></p>
        </div>
        <ul class="communes communes--ville" role="list">${others.map((o) => `<li><a href="${villeHref(o)}">${v.dep === '75' ? `Paris ${courtNom(o)}` : o.nom}</a></li>`).join('')}</ul>
        
      </div>
      <div class="frame frame--photo frame--fill span-6 start-7">
        ${img('periph-paris', { pos: '50% 60%' })}
      </div>
    </div>
  </section>`,
  });
});

// ===== 404
PAGES.push({
  path: '/404.html',
  file: '404.html',
  noindex: true,
  title: `Page introuvable | ${SITE.name}`,
  description: 'Cette page n\u2019existe pas ou a été déplacée.',
  main: statementHero({
    h1: 'Cette page n\u2019existe pas',
    lead: 'Elle a peut-être été déplacée. Si votre voiture est en panne, appelez-nous directement : nous répondons à toute heure.',
    secondary: ['/', 'Retour à l\u2019accueil'],
  }),
});
