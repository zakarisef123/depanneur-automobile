// Réglages du site : à modifier ici, puis relancer `node build/build.mjs` à la racine du site.
// Tout ce qui est marqué « À REMPLACER » doit venir du client avant la mise en ligne.

export const SITE = {
  // Nom de marque choisi par le client : « SOS Dépannage ». Aucun dépanneur de Paris ne porte exactement ce nom
  // d'après une recherche de décembre 2026, mais « SOS » est très courant dans le métier : à faire vérifier à l'INPI.
  name: 'SOS Dépannage',
  // Téléphone du client, affiché sur tous les boutons d'appel (format affiché, puis lien tel: au format international).
  phone: '06 30 57 17 60',
  phoneHref: 'tel:+33630571760',
  // WhatsApp : le même mobile, au format international, sans + ni espaces (33 puis le numéro sans le 0).
  // Le message est pré-rempli quand le client ouvre la conversation.
  whatsapp: '33630571760',
  whatsappText: 'Bonjour, j\u2019ai besoin d\u2019un dépannage. Je suis à : ',
  // Adresse e-mail de l'entreprise, affichée dans les mentions légales. Vide : « À compléter » s'affiche à sa place.
  email: '',
  // Où arrivent les demandes des formulaires (devis Paris et devis longue distance) : envoyées par FormSubmit (formsubmit.co).
  // La première demande envoie un e-mail « Activate Form » à cette adresse : il faut cliquer dessus une fois.
  // FormSubmit donne ensuite un code (ex. 'a1b2c3…') qu'on peut mettre ici à la place de l'adresse, pour la cacher.
  formTo: 'idris.laoucherq1999@gmail.com',
  // Domaine définitif (sans / final). Tant qu'il est vide, aucune balise canonical n'est écrite
  // et le sitemap utilise l'adresse provisoire ci-dessous.
  domain: 'https://sos-depannage-france.com',
  provisionalDomain: 'https://sos-depannage-paris-24h.netlify.app',
  // Quartier ou ville du dépôt (pas de numéro de rue) : utilisé dans les données structurées.
  locality: 'Paris',
  // Horaires : 24 h/24, 7 j/7 (hypothèse de la maquette, à confirmer par le client).
  hours: '24 h/24, 7 j/7',
  year: 2026,
};
