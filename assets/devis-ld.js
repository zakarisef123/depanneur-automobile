// Devis longue distance : the two towns are looked up in the official list of French communes (geo.api.gouv.fr),
// the road distance between them comes from the IGN route service (Géoplateforme), and the starting price is
// 2 € per km. Without the route service, the distance is the straight line × 1.2, shown as "environ".
// The form itself is sent by system.js (Netlify Forms); this script fills its hidden fields.
const PER_KM = 2;
const fmt = (n) => n.toLocaleString('fr-FR');

for (const form of document.querySelectorAll('[data-devis-ld]')) {
  const box = form.closest('[data-devis-box]') || document;
  // the price card beside the form, and its short copy inside the form under the two towns (phones and tablets)
  const all = (sel) => [...box.querySelectorAll(sel)];
  const many = (els) => ({ set textContent(t) { for (const e of els) e.textContent = t; }, dataset: new Proxy({}, { set: (_, k, v) => { for (const e of els) e.dataset[k] = v; return true; } }) });
  const out = { price: many(all('[data-ld-price]')), line: many(all('[data-ld-line]')), card: many(all('[data-ld-card]')) };
  const hidden = { km: form.elements.distance_km, price: form.elements.prix_indicatif, trajet: form.elements.trajet };
  const ends = ['depart', 'arrivee'].map((name) => {
    const input = form.elements[name];
    const list = document.getElementById(input.getAttribute('list'));
    return { input, list, found: new Map(), pick: null, timer: 0, ctrl: null, n: 0 };
  });
  const label = (c) => (c.free ? c.nom : `${c.nom} (${c.departement ? c.departement.code : c.code.slice(0, 2)})`);

  // suggestions while typing cancel each other; the exact lookup when the field is left is never cancelled
  async function search(end, q, exact = false) {
    let signal;
    if (!exact) { end.ctrl?.abort(); end.ctrl = new AbortController(); signal = end.ctrl.signal; }
    const by = /^\d{5}$/.test(q) ? `codePostal=${q}` : `nom=${encodeURIComponent(q)}`;
    const url = `https://geo.api.gouv.fr/communes?${by}&fields=nom,code,centre,departement&boost=population&limit=${exact ? 3 : 8}&_o=${encodeURIComponent(location.origin)}`; // the site's own name in the address: a shared cache never answers with another site's CORS header
    // a lookup that fails (the service is down, a passing network error) is tried once more; then null
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url, { signal });
        if (!res.ok) throw new Error(String(res.status));
        const rows = (await res.json()).filter((c) => c.centre);
        for (const c of rows) end.found.set(label(c).toLowerCase(), c);
        if (!exact) end.list.replaceChildren(...rows.map((c) => Object.assign(document.createElement('option'), { value: label(c) })));
        return rows;
      } catch (e) {
        if (signal?.aborted) return [];
        if (attempt === 0) await new Promise((ok) => setTimeout(ok, 700));
      }
    }
    return null;
  }
  // the value names a commune: one picked in the list, or typed in full (« Lyon », « lyon 69 », « 69001 »)
  async function settle(end) {
    clearTimeout(end.timer);
    const n = ++end.n;
    const v = end.input.value.trim();
    let c = end.found.get(v.toLowerCase()) || null;
    if (!c && v.length >= 2) {
      const q = v.replace(/\s*\(?\d{2,3}\)?$/, '');
      const rows = await search(end, /^\d{5}$/.test(v) ? v : q, true);
      const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[-\s']+/g, ' ').trim();
      // the list of communes cannot be reached: the town is taken as typed, the price is given on the call back
      c = rows === null ? { nom: v, code: `libre:${norm(v)}`, free: true } : rows.find((r) => norm(r.nom) === norm(q)) || (/^\d{5}$/.test(v) ? rows[0] : null) || null;
      if (n !== end.n) return;
      if (c && document.activeElement !== end.input) end.input.value = label(c);
    }
    end.pick = c;
    end.input.setCustomValidity(c ? '' : 'Choisissez la ville dans la liste.');
    if (c && end.input.getAttribute('aria-invalid') === 'true') end.input.dispatchEvent(new Event('input'));
    update();
  }
  for (const end of ends) {
    end.input.setCustomValidity('Choisissez la ville dans la liste.');
    end.input.addEventListener('input', () => {
      const v = end.input.value.trim();
      if (end.found.has(v.toLowerCase())) { settle(end); return; }
      end.n++; end.pick = null; end.input.setCustomValidity('Choisissez la ville dans la liste.'); update();
      clearTimeout(end.timer);
      if (v.length >= 2) end.timer = setTimeout(() => search(end, v), 180);
    });
    end.input.addEventListener('change', () => settle(end));
    end.input.addEventListener('blur', () => { if (!end.pick && end.input.value.trim()) settle(end); });
  }

  let seq = 0;
  async function route(a, b) {
    const [x1, y1] = a.centre.coordinates, [x2, y2] = b.centre.coordinates;
    try {
      const u = `https://data.geopf.fr/navigation/itineraire?resource=bdtopo-osrm&profile=car&optimization=fastest&start=${x1},${y1}&end=${x2},${y2}&distanceUnit=kilometer&getSteps=false&geometryFormat=polyline`;
      const res = await fetch(u);
      if (!res.ok) throw new Error(res.status);
      const km = Number((await res.json()).distance);
      if (!(km > 0)) throw new Error('no distance');
      return { km: Math.round(km), road: true };
    } catch {
      const r = Math.PI / 180, h = Math.sin(((y2 - y1) * r) / 2) ** 2 + Math.cos(y1 * r) * Math.cos(y2 * r) * Math.sin(((x2 - x1) * r) / 2) ** 2;
      return { km: Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * 1.2), road: false };
    }
  }
  // the pre-quote FormSubmit e-mails to the client (the "email" field): the trip, the distance and the starting price,
  // marked as an estimate to be talked over on the phone. Kept up to date as the form is filled.
  const auto = form.elements._autoresponse;
  const quote = { trip: '', km: '', price: '' };
  function compose() {
    if (!auto) return;
    const v = (name) => (form.elements[name]?.value || '').trim();
    const nom = v('nom');
    auto.value = [
      `Bonjour${nom ? ' ' + nom : ''},`,
      '',
      'Merci pour votre demande de transport de véhicule sur plateau. Voici votre pré-devis estimatif :',
      '',
      `- Trajet : ${quote.trip || `${v('depart')} -> ${v('arrivee')}`}`,
      quote.km ? `- Distance par la route : ${quote.km}` : null,
      v('vehicule') ? `- Véhicule : ${v('vehicule')}${v('etat') ? ` (${v('etat').toLowerCase()})` : ''}` : null,
      v('date_souhaitee') ? `- Date souhaitée : ${v('date_souhaitee').split('-').reverse().join('/')}` : null,
      `- Prix estimé : ${quote.price || 'donné lors de notre appel (2 € par kilomètre de route)'}`,
      '',
      'Ce montant est une estimation, pas un prix définitif. Il sera rediscuté et confirmé avec vous lors de notre rendez-vous au téléphone, selon le véhicule, l\u2019accès et la date. Une fois confirmé, il ne change plus.',
      '',
      `Nous vous rappelons${v('telephone') ? ' au ' + v('telephone') : ''} très vite. Vous pouvez aussi nous joindre au 06 30 57 17 60, par téléphone ou sur WhatsApp.`,
      '',
      'SOS Dépannage',
    ].filter((l) => l !== null).join('\n');
  }
  form.addEventListener('input', compose);
  form.addEventListener('change', compose);

  function show(state, km = 0, road = true) {
    quote.trip = quote.km = quote.price = '';
    compose();
    const [a, b] = ends.map((e) => e.pick);
    out.card.dataset.state = state;
    if (state === 'wait') {
      out.price.textContent = 'Choisissez les deux villes';
      out.line.textContent = `Le prix de départ s\u2019affiche ici : ${PER_KM}\u00a0€ par kilomètre de route.`;
      hidden.km.value = hidden.price.value = hidden.trajet.value = '';
      return;
    }
    hidden.trajet.value = `${label(a)} -> ${label(b)}`;
    if (state === 'calc') { out.price.textContent = 'Calcul du trajet\u2026'; out.line.textContent = `${a.nom} \u2192 ${b.nom}`; return; }
    if (state === 'free') {
      out.price.textContent = 'Prix donné au rappel';
      out.line.textContent = `${a.nom} \u2192 ${b.nom} : envoyez la demande, nous vous rappelons avec le prix (2 € par kilomètre de route).`;
      hidden.km.value = hidden.price.value = '';
      return;
    }
    if (state === 'same') {
      out.price.textContent = 'Même ville au départ et à l\u2019arrivée';
      out.line.textContent = 'Pour un trajet dans la même ville, appelez-nous : le prix vous est donné au téléphone.';
      hidden.km.value = hidden.price.value = '';
      return;
    }
    const price = km * PER_KM;
    out.price.textContent = `À partir de ${fmt(price)}\u00a0€`;
    out.line.textContent = `${a.nom} \u2192 ${b.nom} : ${road ? '' : 'environ '}${fmt(km)} km par la route \u00d7 ${PER_KM}\u00a0€\u00a0le\u00a0km`;
    hidden.km.value = String(km);
    hidden.price.value = `${price} EUR (${road ? '' : 'environ '}${km} km x ${PER_KM} EUR)`;
    quote.trip = `${label(a)} -> ${label(b)}`;
    quote.km = `${road ? '' : 'environ '}${fmt(km)} km`;
    quote.price = `à partir de ${fmt(price)} € (${fmt(km)} km x ${PER_KM} € le km)`;
    compose();
  }
  async function update() {
    const [a, b] = ends.map((e) => e.pick);
    const n = ++seq;
    if (!a || !b) return show('wait');
    if (a.code === b.code) return show('same');
    if (a.free || b.free) return show('free');
    show('calc');
    const r = await route(a, b);
    if (n === seq) show('done', r.km, r.road);
  }
  form.addEventListener('reset', () => setTimeout(() => {
    for (const e of ends) { e.pick = null; e.input.setCustomValidity('Choisissez la ville dans la liste.'); }
    show('wait');
  }));
  // a trip on the page fills the two towns
  for (const t of document.querySelectorAll('[data-ld-trip]')) {
    t.addEventListener('click', async () => {
      const [from, to] = t.dataset.ldTrip.split('|');
      form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      for (const [end, v] of [[ends[0], from], [ends[1], to]]) { end.input.value = v; await settle(end); }
    });
  }
  show('wait');
}
