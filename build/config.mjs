// Réglages du site : à modifier ici, puis relancer `node build/build.mjs` à la racine du site.
// Tout ce qui est marqué « À REMPLACER » doit venir du client avant la mise en ligne.

export const SITE = {
  // Nom commercial (nom provisoire inventé pour la maquette, à remplacer par le vrai nom).
  name: 'Remorvia',
  // Téléphone du client, affiché sur tous les boutons d'appel (format affiché, puis lien tel: au format international).
  phone: '06 30 57 17 60',
  phoneHref: 'tel:+33630571760',
  // WhatsApp : le même mobile, au format international, sans + ni espaces (33 puis le numéro sans le 0).
  // Le message est pré-rempli quand le client ouvre la conversation.
  whatsapp: '33630571760',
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
