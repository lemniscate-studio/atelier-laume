# Annexe A — Modèle de contenu cible (Payload, non déployé)

Ce que serait le back-office de l'Atelier Laume dans un vrai projet, et ce que les content collections du prototype reproduisent champ pour champ (spec §7, ADR-001). Sert à l'étude de cas : il montre comment Sophie Brunet, l'assistante de direction, publierait un projet seule, quatre à six fois par an.

## A.1 Vue d'ensemble

```mermaid
erDiagram
  projects }o--|| media : "cover"
  projects ||--o{ gallery_items : "gallery"
  gallery_items }o--|| media : "image"
  team_members }o--|| media : "portrait"
  home }o--o{ projects : "sélection, tuiles"
  site_settings ||--o{ nav_items : "menu"
```

| Type | Slug | Rôle | Prototype |
|---|---|---|---|
| Collection | `projects` | réalisations, avec ou sans fiche publiée | `src/content/projects/*.md` |
| Collection | `team-members` | portraits de l'équipe | `src/content/team.yml` |
| Collection | `jobs` | offres d'emploi | `src/content/jobs.yml` |
| Collection | `media` | images, avec alt obligatoire | `src/assets/` |
| Global | `site-settings` | coordonnées, menu, pied de page, mention d'étude, valeurs SEO par défaut | `pages/site.yml` |
| Global | `home` | textes de l'accueil, sélection de 6 projets, tuiles | `pages/home.yml` |
| Global | `projects-page` | textes de la liste et des filtres | `pages/projectsPage.yml` |
| Global | `agency` | statement, introduction de l'équipe | `pages/agency.yml` |
| Global | `join-us` | textes de la page recrutement | `pages/joinUs.yml` |
| Global | `contact` | textes de contact, « Avant de nous écrire », message du prototype | `pages/contact.yml` |
| Global | `legal` | trois onglets : mentions légales, confidentialité, accessibilité | `pages/*.md` |

## A.2 Collection `projects`

| Champ | Type Payload | Requis | Validation et aide à l'édition |
|---|---|---|---|
| `title` | text | oui | 2–60 car. ; compteur |
| `slug` | text (unique, généré depuis `title`) | oui | format kebab-case ; slugs réservés refusés ; avertissement si modifié après publication |
| `commune` | text | oui | ≤ 40 car. |
| `department` | select `73` · `74` | oui | — |
| `type` | select `public` (Équipement public) · `house` (Maison) · `renovation` (Réhabilitation) | oui | pilote les filtres et les règles de la fiche |
| `year` | number | oui | 2000 – année courante + 1 |
| `hasPage` | checkbox « Publier une fiche » | — | si coché, les champs de fiche deviennent requis |
| `summary` | textarea | si fiche | ≤ 100 car. ; « reprise dans la description pour les moteurs » |
| `cover` | upload → `media` | oui | ≥ 2400 px de large ; « sans texte incrusté » |
| `facts` | group | si fiche | `client` (masqué et vidé si `type = house`), `programme` (≤ 120), `surface` (m²), `delivery` (date, mois), `mission` (facultatif, non affiché), `structure` (≤ 160, facultatif), `cost` (masqué si `type = house`), `award` |
| `story` | richText (paragraphes, gras, italique, liens) | si fiche | au plus 5 paragraphes ; pas de titre |
| `wood` | group : `summary` (≤ 120) + array `items` (`label`, `text`) | — | 3–8 lignes ; section rendue si remplie |
| `storyImage` | upload → `media` | — | image à côté de la fiche technique |
| `gallery` | array : `image` (upload), `caption` (≤ 100), `kind` (select `render` · `drawing`) | si fiche | 4–10 entrées ; crédit IA ajouté automatiquement aux `render` |
| `seo` | group (plugin SEO) | — | titre ≤ 60, description ≤ 155, aperçu de résultat |

Hooks : génération du slug ; nettoyage de `client` et `cost` si `type = house` ; refus d'un slug réservé. Accès : lecture publique des projets publiés seulement ; écriture réservée au rôle `editor` (Sophie Brunet) et `admin` (associés).

## A.3 Collection `team-members`

`name` (≤ 60), `role` (≤ 60, rôle seul), `partner` (checkbox), `portrait` (upload, ratio 4:5, alt généré « Portrait de {name} »), ordre manuel par glisser-déposer.

## A.4 Collection `jobs`

`title`, `contract`, `experience`, `missions` (array de textes), `apply` (texte), `open` (checkbox). La page recrutement et le bandeau du pied de page n'affichent que les offres ouvertes ; état vide géré.

## A.5 Collection `media`

Upload d'images (JPEG, PNG, WebP, AVIF ; SVG refusé), `alt` obligatoire (5–180 car., « décrivez ce que montre l'image ») sauf si `decorative` est coché, `credit` prérempli « Visuel généré par IA » ; métadonnées supprimées à l'upload ; variantes générées à l'upload.

## A.6 Globals

| Global | Champs principaux |
|---|---|
| `site-settings` | nom, alt du logo, menu (array de liens vers les pages), coordonnées (adresse, téléphone, email, horaires), réseaux (array), mention d'étude, copyright, textes de la 404, SEO par défaut |
| `home` | H1, phrase d'accompagnement (facultative), légende et projet d'ouverture (relation), intertitres, principes (array de 3 : intitulé, texte ≤ 140), repères (array de 3 : chiffre, libellé), sélection de projets (relation ordonnée, 6 maximum), tuiles (array de 2 : intitulé ≤ 20, ligne ≤ 90, destination, projet image) |
| `projects-page` | H1, phrase, libellés des filtres, appel final |
| `agency` | H1, statement (≤ 160), introduction de l'équipe, phrase et lien de recrutement |
| `join-us` | H1, paragraphe, intertitres, texte d'état vide, candidature spontanée |
| `contact` | H1, phrase, « Pour un premier message », « Avant de nous écrire » (deux arrays + renvoi), bloc collectivités, message du prototype |
| `legal` | trois onglets : titre, avertissement, date de mise à jour, corps (richText avec `h2`/`h3`) |

Chaque global a son groupe `seo`.

## A.7 Rôles

| Rôle | Qui | Droits |
|---|---|---|
| `admin` | Claire Laume, Martin Oriol | tout, dont les réglages du site et les comptes |
| `editor` | Sophie Brunet | projets, équipe, offres, médias, textes des pages ; pas les réglages ni les comptes |

Connexion du personnel : authentification locale durcie avec double facteur ; pas de comptes visiteurs.

## A.8 Écarts entre le prototype et Payload

Les noms de champs sont identiques, sauf là où le format fichier impose une autre forme :

| Payload | Prototype (content collections) | Raison |
|---|---|---|
| `story` (richText) | corps Markdown du fichier de projet | le corps d'un fichier Markdown tient lieu de texte riche |
| `cover` → `media.alt` | `cover` + `coverAlt` dans le frontmatter | pas de collection `media` en fichiers |
| `home.selection` (relation ordonnée) | `homeOrder` sur chaque projet | une relation ordonnée s'écrit plus simplement côté projet |
| `media.credit` | crédit déduit de `gallery[].kind` | toutes les images sont générées, sauf les dessins |
| variantes produites à l'upload (`imageSizes` de `media`), point focal natif | script Sharp au build (ADR-007), `focus` dans le contenu | sans CMS, rien ne traite les images à l'upload ; la configuration des usages se reporte telle quelle dans `media` |
