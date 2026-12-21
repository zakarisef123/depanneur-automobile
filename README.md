# Gyrophare Dépannage : site de dépannage et remorquage auto à Paris

Site statique complet, une URL par page, prêt pour Netlify. « Gyrophare Dépannage » est le nom retenu pour le site (à faire vérifier à l'INPI) ; il remplace le nom provisoire « Remorvia »
inventé pour la maquette.

## Les pages

| URL | Contenu |
|---|---|
| `/` | Accueil : remorquage 24 h/24, services, déroulement d'un dépannage, engagement prix, assurances, questions, zones |
| `/remorquage/` | Remorquage sur plateau : quand faire remorquer, les 4 étapes, assurances, questions |
| `/remorquage-longue-distance/` | Remorquage longue distance partout en France (Lille → Paris, Paris → Lyon…) : trajets, cas de rapatriement, engagement prix, questions |
| `/batterie/` | Dépannage batterie : signes d'une batterie à plat, ce que fait le dépanneur, assurances, questions |
| `/assurances/` | Remboursement par l'assurance : les 30 logos d'assureurs, les 3 étapes, panne / accident / autoroute |
| `/tarifs/` | Ce qui fait le prix, le cas de l'autoroute (tarif fixé par l'État), questions |
| `/zones-intervention/` | Paris (20 arrondissements), Hauts-de-Seine, Seine-Saint-Denis, Val-de-Marne : toutes les villes, chacune liée à sa page |
| `/depannage-<ville>/` | **142 pages villes** : une par commune du 92, du 93 et du 94 (`/depannage-boulogne-billancourt/`…) et une par arrondissement (`/depannage-paris-15/`…). Chacune : titre et questions à son nom, services, engagement prix, assurances, les autres villes du département (ou les arrondissements les plus proches) |
| `/faq/` | 15 questions en 3 groupes (données structurées FAQPage) |
| `/contact/` | Demande de devis (formulaire Netlify, 6 champs) et WhatsApp |
| `/merci/` | Confirmation après envoi du formulaire (non indexée) |
| `/mentions-legales/` | Éditeur, hébergeur, crédits des photos (champs « À compléter » surlignés) |
| `/confidentialite/` | Données du formulaire, durée de conservation, droits |
| `/404.html` | Page introuvable |
| `/whatsapp` | Adresse courte qui redirige vers la conversation WhatsApp (QR code, camion, carte de visite, fiche Google) |

La barre du haut a un menu **Villes** : au survol, toutes les villes desservies, classées par département ;
sur téléphone, la liste s'ouvre dans le menu.

Fichiers générés aussi : `sitemap.xml`, `robots.txt`, `_redirects`, `favicon.svg`. `share.jpg` est l'image
d'aperçu pour les réseaux sociaux.

## Modifier le site

Tout le contenu est dans `build/` ; les pages HTML sont générées à partir de là. Ne modifiez pas les
`index.html` à la main : ils seraient écrasés.

```bash
node build/build.mjs
```

(à lancer à la racine du site, Node 18 ou plus récent).

- `build/config.mjs` : nom, téléphone, WhatsApp, e-mail, domaine, horaires. **Tout ce qui est provisoire est là.**
- `build/pages.mjs` : les textes de chaque page et les questions fréquentes.
- `build/build.mjs` : en-tête (menu Villes), pied de page, couleurs (noir et jaune gyrophare, « panneaux doux » : fond crème #F6F4EE, panneaux noirs arrondis, bloc jaune pâle des assureurs), police Archivo,
  balises `<head>`, sitemap, redirection WhatsApp.
- `build/lib.mjs` : photos, logos d'assureurs, bouton d'appel, données structurées.
- `build/villes.json` et `build/villes.mjs` : les 142 villes des pages villes (découpage administratif officiel,
  Etalab) et les tournures « à / au / aux ».
- `build/communes.mjs` : la liste des communes du 92, du 93 et du 94 (comptes affichés sur l'accueil).
- `assets/site.css` : le peu de styles propres au site (logos, formulaire, pages légales).
- `assets/system.css`, `assets/layout/`, `assets/motion/`, `assets/moments/`, `assets/ui/` : la base de design, à ne pas modifier.

## À fournir par le client avant la mise en ligne

1. **Le nom** : « Gyrophare Dépannage » dans `config.mjs` ; à remplacer si l'entreprise en garde un autre.
2. ~~Le numéro de téléphone~~ : fait, `06 30 57 17 60` (boutons d'appel, barre du haut, pied de page, données Google).
3. ~~Le numéro WhatsApp~~ : le même mobile ; à changer dans `config.mjs` si WhatsApp est sur un autre numéro.
4. **L'e-mail** de contact, le **domaine** (une fois renseigné, les balises canonical sont écrites et le
   sitemap utilise ce domaine).
5. **Les horaires** : « 24 h/24, 7 j/7 » est une hypothèse de la maquette.
6. **Les mentions légales** : raison sociale, siège, SIRET, TVA, directeur de la publication, assurance
   professionnelle, médiateur de la consommation (`build/pages.mjs`, section « Mentions légales »).
7. **Les prix**, si le client veut en afficher (aujourd'hui la page Tarifs explique ce qui fait le prix,
   sans montant inventé).
8. **Des photos de ses propres dépanneuses** : les 7 photos actuelles viennent de Wikimedia Commons
   (licences CC, créditées dans les mentions légales). La photo de la dépanneuse parisienne a été
   retouchée pour effacer le nom et le numéro d'une autre entreprise.

## Formulaire

Le formulaire de `/contact/` utilise Netlify Forms (`data-netlify="true"`, champ anti-spam caché). Les
demandes arrivent dans l'interface Netlify (Forms) ; activez-y la notification par e-mail. Le message de
confirmation ne s'affiche qu'après un envoi réussi.

## Mise en ligne sur Netlify

Le site est à la racine de ce dépôt. Sur Netlify, créer un site relié à ce dépôt, avec :

- Base directory : vide (la racine)
- Publish directory : `.` (déjà indiqué dans `netlify.toml`)
- Build command : aucune

Les liens du site partent de la racine (`/assets/...`, `/remorquage/`) : il doit être servi à la racine
de son propre domaine, pas dans un sous-dossier.
