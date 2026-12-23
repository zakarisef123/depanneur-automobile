/* SOS Dépannage — suivi des conversions Google Ads (sans dépendance).
   - Bannière cookies (Accepter / Refuser) reliée au Consent Mode v2.
   - Conversion « Clic appel »   : clic sur un lien tel:
   - Conversion « WhatsApp »     : clic sur un lien wa.me / api.whatsapp.com / whatsapp://
   - Conversion « Demande devis » : envoi réussi du formulaire de devis
   - Double sécurité : chaque contact est aussi envoyé à /api/lead (fonction Netlify) avec le gclid de l'annonce,
     même si le visiteur refuse les cookies. Ces contacts pourront être importés dans Google Ads. */
(function () {
  'use strict';
  var AW = 'AW-17653868205';
  var LABEL = {
    clic_appel:    AW + '/4_t6CKujjtMdEK3NguJB',   // SOS Dépannage – Clic appel (site)
    clic_whatsapp: AW + '/EhCnCJj_hNMdEK3NguJB',   // SOS Dépannage – WhatsApp (site)
    demande_devis: AW + '/jwmRCLCChdMdEK3NguJB'    // SOS Dépannage – Demande de devis (site)
  };
  var d = document;
  function g() { if (typeof window.gtag === 'function') window.gtag.apply(null, arguments); }

  /* ---------- 1. Mémoriser le clic d'annonce pour la session (fonctionne sans cookies) ---------- */
  var K = 'ads_clk';
  try {
    var q = new URLSearchParams(location.search), gc = q.get('gclid'), gb = q.get('gbraid'), wb = q.get('wbraid');
    if (gc || gb || wb) sessionStorage.setItem(K, JSON.stringify({ g: gc || '', b: gb || '', w: wb || '', c: q.get('gad_campaignid') || '', t: Date.now(), l: location.pathname }));
  } catch (e) {}

  function srvLead(n) {
    var s = null;
    try { s = JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) {}
    var body = JSON.stringify({ e: n, p: location.pathname, ad: s });
    try {
      if (!(navigator.sendBeacon && navigator.sendBeacon('/api/lead', new Blob([body], { type: 'text/plain' }))))
        fetch('/api/lead', { method: 'POST', body: body, keepalive: true });
    } catch (e) {}
  }

  /* ---------- 2. Envoi d'une conversion (une seule fois par type et par page vue) ---------- */
  var sent = {};
  function convert(n) {
    if (sent[n]) return; sent[n] = 1;
    g('event', 'conversion', { send_to: LABEL[n], value: 1.0, currency: 'EUR', transport_type: 'beacon' });
    window.dataLayer && window.dataLayer.push({ event: n, page: location.pathname });
    srvLead(n);
    setTimeout(function () { sent[n] = 0; }, 3000);   // autorise un nouvel appui quelques secondes plus tard
  }
  window.sosConvert = convert;   // utilisable à la main : sosConvert('demande_devis')

  /* ---------- 3. Clics sur téléphone et WhatsApp (délégation : marche aussi pour les boutons ajoutés plus tard) ---------- */
  d.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    var h = (a.getAttribute('href') || '').toLowerCase();
    if (h.indexOf('tel:') === 0) convert('clic_appel');
    else if (/^(https?:\/\/)?(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\/|^whatsapp:/.test(h)) convert('clic_whatsapp');
  }, true);

  /* ---------- 4. Formulaire de devis ----------
     Par défaut : conversion à l'envoi d'un formulaire qui contient un champ téléphone (input[type=tel] ou name*=tel).
     Si le formulaire est envoyé en JavaScript (fetch), appeler plutôt window.sosConvert('demande_devis')
     uniquement quand l'envoi a réussi, et ajouter data-no-auto-conversion sur le <form>. */
  d.addEventListener('submit', function (ev) {
    var f = ev.target;
    if (!f || f.hasAttribute('data-no-auto-conversion')) return;
    if (typeof f.checkValidity === 'function' && !f.checkValidity()) return;
    if (f.querySelector('input[type=tel], input[name*=tel i], input[name*=phone i]')) convert('demande_devis');
  }, true);
  /* Site SOS Dépannage : les formulaires de devis (/contact/ et /remorquage-longue-distance/) partent en fetch
     (assets/system.js) et portent data-no-auto-conversion data-conversion-apres-envoi. system.js ne vide le
     formulaire (événement « reset ») qu'après une réponse 2xx du serveur : la conversion part à ce moment-là. */
  d.addEventListener('reset', function (ev) {
    var f = ev.target;
    if (f && f.hasAttribute && f.hasAttribute('data-conversion-apres-envoi')) convert('demande_devis');
  }, true);

  /* ---------- 5. Bannière cookies (CNIL : Accepter et Refuser aussi visibles l'un que l'autre) ---------- */
  function setConsent(v) {
    try { localStorage.setItem('sos_consent', v); } catch (e) {}
    g('consent', 'update', { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
    g('set', 'ads_data_redaction', v !== 'granted');
  }
  var saved = null;
  try { saved = localStorage.getItem('sos_consent'); } catch (e) {}
  /* Mise en forme : .cookies dans assets/site.css (au-dessus de la barre Appeler / WhatsApp sur téléphone). */
  function banner(force) {
    if ((saved && !force) || d.getElementById('sos-cookies')) return;
    var b = d.createElement('div');
    b.id = 'sos-cookies';
    b.className = 'cookies';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'Cookies');
    b.innerHTML = '<p class="cookies__txt">Nous utilisons des cookies pour mesurer l\u2019efficacit\u00e9 de nos annonces Google. Vous pouvez accepter ou refuser (<a href="/confidentialite/#cookies">en savoir plus</a>).</p>' +
      '<div class="cookies__btns"><button type="button" class="cookies__btn" data-c="denied">Refuser</button>' +
      '<button type="button" class="cookies__btn cookies__btn--ok" data-c="granted">Accepter</button></div>';
    b.addEventListener('click', function (e) {
      var v = e.target && e.target.getAttribute && e.target.getAttribute('data-c');
      if (!v) return; setConsent(v); saved = v; b.remove();
    });
    d.body.appendChild(b);
  }
  /* Lien « Gérer les cookies » du pied de page : rouvre la bannière pour changer d'avis. */
  window.sosCookies = function () { banner(true); var b = d.getElementById('sos-cookies'); if (b) b.querySelector('button').focus(); };
  d.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cookies-open]') : null;
    if (t) { e.preventDefault(); window.sosCookies(); }
  });
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', banner); else banner();
})();
