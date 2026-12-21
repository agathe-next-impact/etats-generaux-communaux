# Site des États généraux communaux : guide de l'association

Ce document explique comment le site fonctionne, ce que l'association peut modifier seule dans WordPress, et ce qu'il faut pour assurer la continuité du site sans dépendre d'une seule personne.

## 1. Comment le site fonctionne

Le site est fait de deux parties.

| Partie | Rôle | Adresse |
|---|---|---|
| **WordPress** | Saisie de tous les contenus : textes, articles, ressources, événements, groupes locaux, vidéos, partenaires | admin.lesetatsgenerauxcommunaux.org/wp-admin |
| **Site public** | Affiche ces contenus aux visiteurs. Son code est hébergé sur GitHub et publié par Vercel | www.lesetatsgenerauxcommunaux.org |

Une modification enregistrée dans WordPress apparaît sur le site public **en une minute environ**. Il n'est pas nécessaire de toucher au code pour les contenus.

## 2. Ce que vous pouvez modifier dans WordPress

### Page d'accueil (Pages > Accueil)

| Bloc de l'éditeur | Ce qu'il règle |
|---|---|
| **Blocs de la page (ordre et textes)** | En haut de l'écran d'édition. Chaque section de l'accueil est un bloc : faites-le glisser par sa poignée pour changer l'ordre, réglez « Afficher » sur Non pour le masquer un temps, supprimez-le pour le retirer (« Ajouter un bloc » le remet). Chaque bloc propose les textes qui le concernent (titre, sous-titre, bouton), tous facultatifs : vides, le site garde le texte par défaut. |
| **Section Hero** | Le titre principal, le texte d'introduction (« Chapeau ») et les deux boutons du premier écran (« CTA de gauche » = bouton rouge, « CTA de droite » = bouton encadré). |
| **Section vidéos (carrousel)** | Le titre et le sous-titre du carrousel, le libellé du bouton « Voir toutes nos vidéos », et les vidéos du carrousel (jusqu'à 12, dans l'ordre de la liste). |
| **Ressources à la une** | Les trois ressources mises en avant, dans l'ordre choisi. Vide : les trois plus récentes. |
| **Titre et sous-titre des groupes locaux** | Le titre et le sous-titre de la carte des collectifs (« Les EGC près de chez vous »). |

Les logos du bandeau « Nos partenaires » viennent de la page **À propos** (champ « Partenaires »).

### Page « Toutes nos vidéos » (Pages > Toutes nos vidéos)

- **Introduction** : le texte sous le titre.
- **Vidéos** : la vidéothèque, dans l'ordre de la liste. Le champ « Rubrique » regroupe les vidéos (par exemple « Webinaires », « Témoignages »). Liste vide : la page reprend la sélection de l'accueil.
- **Ajouter les dernières vidéos de la chaîne YouTube** : complète la page avec les 15 dernières vidéos publiées sur la chaîne.

### Autres contenus

Articles, Ressources, Événements et Groupes locaux se gèrent dans leurs menus respectifs. Les titres des pages de liste (Ressources, Actualités, Événements, Groupes locaux), les réseaux sociaux et la barre supérieure se règlent dans **Options diverses**.

### Prévisualiser avant de publier

Le bouton **Prévisualiser** ouvre la page du site public avec les modifications non publiées (texte et champs). Un bandeau noir en bas de l'écran le signale ; le bouton **Quitter** revient au site normal. La prévisualisation nécessite l'extension WordPress « EGC – Prévisualisation » (voir § 4).

## 3. Sauvegardes

| Quoi | Où | Comment restaurer |
|---|---|---|
| Contenus WordPress (base de données, images, documents) | Sauvegardes de l'hébergeur WP Engine, et extension WP Umbrella installée sur le site | Depuis l'espace WP Engine (ou WP Umbrella), choisir un point de sauvegarde |
| Historique d'une page ou d'un article | WordPress, « Révisions » dans l'éditeur | Bouton « Parcourir » puis « Restaurer cette révision » |
| Code du site public | Dépôt GitHub (historique complet) | Un développeur redéploie une version antérieure |
| Versions publiées du site | Vercel (chaque mise en ligne est conservée) | « Promote to Production » sur une version précédente, sans toucher au code |

À vérifier une fois par an : qu'une sauvegarde WP Engine récente existe et que quelqu'un de l'association sait la retrouver.

## 4. Accès à prévoir pour l'association

Principe : **chaque personne a son propre compte** sur chaque service, avec le rôle adapté. On ne partage jamais un mot de passe personnel ; quand quelqu'un part, on supprime son compte sans toucher aux autres.

| Service | Ce qu'il permet | Accès recommandé pour l'association |
|---|---|---|
| WordPress | Contenus | Un compte par personne : « Éditeur » pour les contenus, « Administrateur » pour au moins deux personnes |
| WP Engine | Hébergement de WordPress, sauvegardes | Au moins une personne de l'association comme utilisateur du compte |
| Vercel | Publication du site public | L'association membre de l'équipe Vercel, ou projet transféré à une équipe de l'association |
| GitHub | Code du site | Un compte de l'association avec accès au dépôt |
| Nom de domaine | Adresse lesetatsgenerauxcommunaux.org | Le compte du registraire au nom de l'association, avec une adresse e-mail de l'association |
| Google (Maps, Analytics) et Microsoft Clarity | Carte, statistiques | L'association propriétaire ou administratrice des comptes |

Les clés techniques (secrets) du site sont rangées dans les réglages du projet Vercel (« Environment Variables ») et dans WordPress ; elles ne doivent pas circuler par e-mail.

## 5. Pour un développeur qui reprend le site

- Code : Next.js 16 et React 19. Le dépôt contient trois branches : `dev` (travail en cours), `sas-prod` (production : chaque envoi est mis en ligne par Vercel), `main` (copie de référence).
- Les contenus viennent de l'API REST de WordPress (`lib/wordpress.ts`). Les pages se mettent à jour toutes les 60 secondes ; WordPress peut aussi demander une mise à jour immédiate via `/api/revalidate`.
- Variables d'environnement (sur Vercel) : `NEXT_PUBLIC_WORDPRESS_API_URL`, `NEXT_PUBLIC_SITE_URL`, `WP_PREVIEW_SECRET`, `REVALIDATE_SECRET`, `WP_FORMS_SECRET`, `GOOGLE_MAPS_API_KEY`, `GA_ID`, `CLARITY_ID`.
- Extensions WordPress propres au site, dans `wordpress-integration/` : envoi des formulaires (`egc-forms-mailer.php`), prévisualisation (`egc-preview.php`), titres des pages d'archives (`titres-pages-darchives-endpoint.php`).
- Groupes de champs ACF ajoutés pour l'accueil et la vidéothèque : fichiers `acf-*.json` du même dossier (ACF > Outils > Importer).
- Vérifications automatiques à chaque envoi sur `sas-prod` et `main` : ESLint, TypeScript et build (GitHub Actions).
