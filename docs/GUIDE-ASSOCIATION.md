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

### Pages composées de blocs (toutes les pages de contenu, et toute nouvelle page)

Sont composées de blocs : Accueil, Notre ambition, À propos, Les doléances, Demander les doléances, Participer, Contact, Newsletter, Toutes nos vidéos, Mentions légales, Politique de confidentialité, Politique de cookies, ainsi que les pages de liste Actualités, Événements, Groupes locaux et Ressources.

**Pages de liste** (Actualités, Événements, Groupes locaux, Ressources) : la liste (articles, événements, carte et groupes, ressources, avec leurs filtres) vient toujours du site. Le bloc **Liste de la page** indique où elle s'affiche ; placez des blocs au-dessus ou en dessous (texte, appel à l'action…). Sans ce bloc, la liste s'affiche après les autres blocs. Le titre de ces pages se règle dans leur bloc « En-tête » : les titres de « Titres Pages d'archives » ne servent plus dès que la page contient des blocs.

En haut de l'écran d'édition d'une page, le cadre **Blocs de la page** contient les sections de la page, dans l'ordre d'affichage. Chaque bloc contient tout son contenu : textes, images, boutons, vidéos.

- **Ajouter un bloc** : choisissez un type dans la liste. Tous les types sont utilisables sur toutes les pages, autant de fois que nécessaire.
- **Déplacer** : faites glisser le bloc par la poignée à gauche de son titre.
- **Masquer un temps** : réglez « Afficher » sur Non ; le contenu est conservé.
- **Supprimer** : icône corbeille du bloc.
- Le **premier en-tête** de la page en est le titre principal (important pour le référencement).

| Type de bloc | Usage |
|---|---|
| **En-tête de page** | Titre de la page, badge, sous-titre, chapeau, boutons. Présentations : « centrée » (pages intérieures) ; « titre surligné en jaune » (Les doléances) ; « sobre, alignée à gauche » (pages de texte, vidéos) ; « compacte, centrée » (au-dessus d'une liste) ; « encadrée » : cadre jaune avec carrousel de vidéos à côté (accueil). |
| **Texte et image** | Un texte (ou des points à icône) à côté d'une image, à gauche ou à droite. |
| **Texte encadré** | Un texte dans un cadre de couleur, avec une phrase mise en avant. |
| **Cartes à icônes** | 3 ou 4 cartes par ligne (icône, titre, texte), avec une note facultative en dessous. |
| **Colonnes** | 2 ou 3 colonnes de texte avec une pastille de couleur. |
| **Aide et contact** | Texte et boutons « Nous écrire », site web, téléphone. |
| **Appel à l'action** | Titre, texte et boutons centrés. |
| **Texte libre** | Un texte mis en forme (éditeur visuel). |
| **Frise chronologique** | Étapes datées, horizontales ou verticales. |
| **Organisations** | Cartes avec logo, nom, descriptif et lien (fondateurs, partenaires). « Dans le bandeau des partenaires » fait défiler ces logos dans le bloc du même nom. |
| **Thème** | Titre, chapeau, vignettes encadrées de rouge et encadré jaune « Comment agir » (un axe des doléances). |
| **Deux documents à télécharger** | Titre, descriptif et deux images cliquables (version couleur et noir et blanc). |
| **Formulaire** | Formulaire de contact, ou d'inscription à la lettre d'information. |
| **Coordonnées de contact** | Logo animé, titre, adresse e-mail mise en avant, note et jusqu'à 3 encarts colorés (page Contact). |
| **Liste de la page** | Place de la liste sur les pages Actualités, Événements, Groupes locaux et Ressources ; sans effet ailleurs. |
| **Vidéothèque** | Vidéos choisies, regroupées par rubrique, puis toutes les vidéos de la chaîne YouTube (les 15 dernières seulement si aucune clé n'est saisie dans Réglages > Vidéos YouTube), et un bouton vers la chaîne. |
| **Ressources à la une** | Trois ressources : celles choisies, complétées par les plus récentes. |
| **Bandeau des partenaires** | Logos défilants : ceux des blocs « Organisations » de la page À propos cochés « Dans le bandeau des partenaires ». |
| **Carte des groupes locaux** | Carte et trois groupes locaux. |
| **Dernières actualités** / **Événements à venir** | Les 3 derniers articles / les 3 prochains événements. |
| **Réseaux sociaux** | Liens vers les réseaux définis dans Options diverses. |

**Créer une nouvelle page** : Pages > Ajouter, donnez-lui un titre, composez-la avec des blocs et publiez : elle est en ligne à l'adresse `www.lesetatsgenerauxcommunaux.org/` suivie de son identifiant (« slug »). Pensez à l'ajouter au menu si besoin.

Les anciens champs de ces pages (Section Hero, Section vidéos, Fondateurs, Axes…) ne sont plus utilisés par le site dès que la page contient des blocs ; ils sont conservés en secours.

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

- Code : Next.js 16 et React 19. Le dépôt contient trois branches : `dev` (travail en cours), `sas-prod` (sas de validation : préversion Vercel), `main` (production : chaque envoi est mis en ligne par Vercel). Les trois sont alignées après chaque mise en ligne.
- Les contenus viennent de l'API REST de WordPress (`lib/wordpress.ts`). Les pages se mettent à jour toutes les 60 secondes ; WordPress peut aussi demander une mise à jour immédiate via `/api/revalidate`.
- Variables d'environnement (sur Vercel) : `NEXT_PUBLIC_WORDPRESS_API_URL`, `NEXT_PUBLIC_SITE_URL`, `WP_PREVIEW_SECRET`, `REVALIDATE_SECRET`, `WP_FORMS_SECRET`, `GOOGLE_MAPS_API_KEY`, `GA_ID`, `CLARITY_ID`.
- Extensions WordPress propres au site, dans `wordpress-integration/` : envoi des formulaires (`egc-forms-mailer.php`), prévisualisation (`egc-preview.php`), titres des blocs dans l'éditeur (`egc-blocs.php`), liste complète des vidéos de la chaîne via l'API YouTube (`egc-youtube.php`, clé saisie dans Réglages > Vidéos YouTube, jamais transmise au site public), titres des pages d'archives (`titres-pages-darchives-endpoint.php`).
- Groupes de champs ACF ajoutés pour l'accueil et la vidéothèque : fichiers `acf-*.json` du même dossier (ACF > Outils > Importer).
- Blocs de page : contenu flexible ACF `blocs` sur toutes les pages. Le groupe de champs est généré par `wordpress-integration/build-acf-blocs.py` (→ `acf-blocs.json`) ; le rendu est dans `components/blocks/` (types dans `lib/blocks.ts`). Ajouter un type de bloc = une entrée dans le script Python, un type dans `lib/blocks.ts`, un composant et un cas dans `components/blocks/block-page.tsx`. Une page WordPress sans route dédiée et avec des blocs est servie par `app/[slug]/page.tsx`.
- Reprise du contenu historique en blocs : `wordpress-integration/migrate-blocs.py` (lit l'API publique, écrit un JSON à envoyer en POST sur `/wp-json/wp/v2/pages/{id}` avec un compte éditeur). Sans blocs, les pages retombent sur leurs anciens champs.
- Vérifications automatiques à chaque envoi sur `sas-prod` et `main` : ESLint, TypeScript et build (GitHub Actions).
