// Réglages du site : à modifier ici, puis relancer `node build/build.mjs` à la racine du site.
// Tout ce qui est marqué « À REMPLACER » doit venir du client avant la mise en ligne.

export const SITE = {
  // Nom commercial (nom provisoire inventé pour la maquette, à remplacer par le vrai nom).
  name: 'Remorvia',
  // Téléphone : numéro FICTIF réservé par l'Arcep aux œuvres de fiction (01 99 00 xx xx). À REMPLACER.
  phone: '01 99 00 24 24',
  phoneHref: 'tel:+33199002424',
  // WhatsApp : numéro au format international, sans + ni espaces (33 puis le numéro sans le 0). FICTIF, À REMPLACER.
  // Le message est pré-rempli quand le client ouvre la conversation.
  whatsapp: '33199002424',
  whatsappText: 'Bonjour, j\u2019ai besoin d\u2019un dépannage. Je suis à : ',
  // Adresse e-mail affichée dans les mentions légales. À REMPLACER.
  email: 'contact@remorvia.fr',
  // Domaine définitif (sans / final). Tant qu'il est vide, aucune balise canonical n'est écrite
  // et le sitemap utilise l'adresse provisoire ci-dessous.
  domain: '',
  provisionalDomain: 'https://remorvia-paris.netlify.app',
  // Quartier ou ville du dépôt (pas de numéro de rue) : utilisé dans les données structurées.
  locality: 'Paris',
  // Horaires : 24 h/24, 7 j/7 (hypothèse de la maquette, à confirmer par le client).
  hours: '24 h/24, 7 j/7',
  year: 2026,
};
