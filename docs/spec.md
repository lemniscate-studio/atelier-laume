# Atelier Laume — Spécification technique du prototype

Version 0.1 · 29 novembre 2026 · studio · **statut : brouillon**

> Tier **S** : site vitrine statique, 15 routes, aucun compte, aucun formulaire, aucun CMS déployé.
> Projet d'étude : l'Atelier Laume est un client fictif. Le prototype est public mais **non indexé** (ADR-003).
> Sources de contenu : *Brief client — Atelier Laume*, *Arborescence — Atelier Laume*, *Copie du site — Atelier Laume* (docs Claude). La copie fait foi pour tous les textes ; cette spec ne les recopie pas.
> Les identifiants de code, de routes et de checklists restent en anglais. Les éléments marqués **[vérifier]** dépendent d'une API, d'un support navigateur ou d'un tarif à confirmer au moment de l'implémentation.

---

## 0. Résumé

Un site statique Astro 7, sans JavaScript de framework, qui sert de prototype complet pour l'étude de cas « Atelier Laume ». Il couvre les cinq pages maquettées (accueil, liste des projets, fiche projet ×2, agence, contact), plus les pages à gabarit texte qui évitent les liens morts (nous rejoindre, trois pages légales, 404). Le contenu vit dans des **content collections** Astro validées par Zod, dont le schéma reproduit le modèle Payload qu'un vrai projet utiliserait (annexe A) : la modélisation sert à la fois le prototype et l'étude de cas. Sans CMS, les images sont recadrées et optimisées par un **script Sharp lancé avant chaque build** (ADR-007). Le site est servi par un **CDN statique européen** (ADR-002), avec des en-têtes de sécurité stricts et `noindex` partout. Les filtres de projets sont des pages statiques (zéro JS, ADR-006). Le mouvement (défilement doux, apparitions) est une amélioration progressive coupée sous « réduire les animations » (ADR-004). Les coordonnées ne sont jamais des liens actifs : un clic ouvre un message qui explique le caractère fictif de l'atelier (ADR-005).

**Chiffres clés**

| Élément | Valeur |
|---|---|
| Gabarits | 8 : accueil, liste de projets, fiche projet, agence, contact, page texte, 404, (filtre = liste) |
| Routes prérendues | 15 : `/`, `/projets/`, 3 filtres, 2 fiches, `/agence/`, `/nous-rejoindre/`, `/contact/`, 3 légales, `/404.html`, `robots.txt` |
| Collections de contenu | `projects` (15 entrées, 2 avec fiche), `team` (9), `jobs` (1) + 7 singletons de page |
| Images | ≈ 37 visuels générés par IA (couvertures, deux galeries, neuf portraits), recadrés et optimisés au build par un script Sharp ; plans et coupes vectoriels |
| Locales | 1 (`fr`) |
| JavaScript | 0 Ko sur les pages sans mouvement ; ≤ 12 Ko gz au total (mouvement + message) |
| Cibles labo | Lighthouse mobile 100/100/100/100* sur chaque gabarit (Performance ≥ 98 sur les gabarits à image LCP, §11.1) ; LCP ≤ 1,2 s, 2,2 s sur les gabarits à image ; CLS ≤ 0,01 ; TBT ≤ 50 ms |
| Hébergement | CDN statique en UE, ≈ 1–3 €/mois |

\* La catégorie SEO de Lighthouse pénalise `noindex` : la cible SEO est 100 **hors audit « is-crawlable »**, désactivé dans la configuration Lighthouse CI (ADR-003).

---

## 1. Contexte et objectifs

- **Client (fictif)** : Atelier Laume, SARL d'architecture, Chambéry, 9 personnes, construction bois, moitié commande publique. Publics : communes et collectivités, particuliers qui font construire (≥ 400 000 € de travaux), candidats architectes.
- **Objectif du prototype** : montrer, dans une étude de cas publiée par le studio, un site d'agence d'architecture complet, rapide et accessible, où l'image domine (style monographie, direction artistique du studio), et la modélisation de contenu d'un vrai projet.
- **Objectifs du site simulé** (brief) : montrer les réalisations ; trier les demandes ; servir de référence aux communes ; recruter ; rendre l'agence autonome (simulé par le modèle CMS, annexe A).

**Critères de réussite mesurables**

| Critère | Seuil |
|---|---|
| Lighthouse mobile (CI, médiane de 3) | Performance, Accessibilité, Bonnes pratiques = 100 (Performance ≥ 98 sur Home, ProjectList, ProjectPage, Agency) ; SEO = 100 hors `is-crawlable` ; sur chaque gabarit |
| Lab | LCP ≤ 1,2 s (≤ 2,2 s sur les gabarits à image, §11.1) · FCP ≤ 1,0 s · TBT ≤ 50 ms · CLS ≤ 0,01 |
| Accessibilité | WCAG 2.2 AA ; 0 violation axe serious/critical sur chaque gabarit et état ; parcours clavier et lecteur d'écran validés (§10.5) |
| Sans JavaScript | tout le contenu lisible, navigation, filtres et menu mobile utilisables |
| Indexation | `noindex` effectif sur 100 % des URL (meta + en-tête) |
| Liens | 0 lien interne cassé (vérification en CI) |
| Étude de cas | vidéo de navigation (≤ 25 Mo, 1080p) et captures Lighthouse produites depuis la production |

**Hors périmètre** : CMS déployé (Payload est modélisé, pas installé : annexe A), formulaire de contact, envoi d'emails, carte des projets, version anglaise, « Carnet », espace documents, mesure d'audience, comptes visiteurs, recherche, prise de rendez-vous.

---

## 2. Hypothèses et questions ouvertes

### 2.1 Hypothèses

| # | Hypothèse | Impact si fausse | Qui confirme |
|---|---|---|---|
| H1 | Le prototype est servi sur un **sous-domaine du domaine du studio** (ex. `atelier-laume.<domaine-studio>`) ; `atelier-laume.fr` n'est ni acheté ni utilisé | domaine dédié : enregistrement DNS et `site` à changer, aucun autre impact | studio |
| H2 | **6 fiches** sont publiées, les six projets de l'accueil (`docs/fiches-projet/`) ; les 9 autres projets n'ont qu'une carte, **non cliquable** | si plus de fiches : contenu et images à produire, aucun code à changer (`hasPage`) | studio |
| H3 | `/nous-rejoindre/` et les trois pages légales sont construites avec le **gabarit texte** à partir de la copie, sans maquette dédiée | sinon liens morts dans la navigation et le pied de page | studio |
| H4 | Police **Cabinet Grotesk** (Indian Type Foundry), auto-hébergée ; licence permettant l'usage web **[vérifier la licence ITF]** ; version variable si disponible, sinon 2 graisses | licence inadaptée : changer de police avant P1 | studio |
| H5 | Toutes les images de bâtiments et les portraits sont **générés par IA** et signalés comme tels (légende, pied de page, mentions légales) ; les plans et coupes sont des **dessins vectoriels simples** | images réelles : droits et crédits à gérer | studio |
| H6 | Aucun outil de mesure d'audience ni aucun tiers (polices, cartes, vidéos, réseaux) | un tiers ajouté exige une entrée CSP, une ligne d'inventaire (§9.6) et une revue RGPD | studio |
| H7 | Le mouvement (défilement doux, apparitions, transitions de page) suit la direction artistique du studio, dans les budgets de §11 | animations plus lourdes : ADR-004 à réviser, budget JS à justifier | studio |

### 2.2 Questions ouvertes

| Question | Pourquoi c'est important | Bloque |
|---|---|---|
| ~~Sous-domaine exact et compte d'hébergement à utiliser~~ — **tranché** : `atelier-laume.lemniscate.studio`, Bunny.net (ADR-002) | `site`, DNS, certificats, URL canoniques et OG | — |
| Phrase d'accompagnement de l'accueil : gardée ou supprimée (fil de commentaires de la copie) | contenu du singleton `home` | P2 |
| Pied de page : propositions du 23 novembre appliquées ou non (réseaux, liens légaux, recrutement) | contenu du singleton `site` | P2 |
| Statement de l'agence : version principale ou variante | contenu du singleton `agency` | P2 |

---

## 3. Périmètre de conformité

### 3.1 Accessibilité

**Lecture** (ce n'est pas un avis juridique) :
- L'Atelier Laume serait une entreprise privée de 9 salariés et ≈ 1,1 M€ de chiffre d'affaires : **pas d'obligation RGAA** (seuil réglementaire très au-dessus) et **pas de champ European Accessibility Act** (un site vitrine de cabinet d'architecture n'est pas un service couvert ; l'agence relèverait de surcroît de l'exemption des microentreprises).
- Le prototype est publié par le studio comme vitrine de son savoir-faire : l'accessibilité y est un argument.

**Décision** : WCAG 2.2 AA sur tout le prototype ; **déclaration d'accessibilité volontaire** (page `/accessibilite/`, texte de la copie) issue d'une auto-évaluation sur la grille RGAA, présentée comme telle.

### 3.2 RGPD

- Le prototype ne recueille **aucune donnée personnelle** : pas de formulaire, pas de cookie, pas de stockage local, pas de mesure d'audience, aucun lien `mailto:` ou `tel:` actif.
- Seul traitement : les **journaux techniques du CDN** (IP anonymisée, navigateur, URL, pays), servis depuis Francfort et Londres (décision d'adéquation pour le Royaume-Uni), conservés 3 jours. Responsable : le studio, éditeur du prototype.
- Les trois pages légales décrivent l'éditeur **réel**, Lemniscate, et non l'agence fictive (copie : [`Pages légales.md`](Pages%20légales.md)) ; seules les mentions légales portent un avertissement en tête.
- Pas de bannière de consentement : rien ne la justifie (aucun traceur).

---

## 4. Architecture

### 4.1 Topologie

```mermaid
flowchart LR
  V[Visiteur] -->|HTTPS| CDN[CDN UE<br/>atelier-laume.domaine-studio]
  CDN --> ST[(Stockage statique<br/>dist/)]
  GH[Dépôt GitHub<br/>contenu + code] -->|push main| CI[GitHub Actions<br/>build + gates]
  CI -->|upload + purge| ST
  CI -->|purge| CDN
```

Aucun serveur applicatif, aucune base de données, aucun appel réseau depuis le navigateur hors CDN. Le contenu est du code : modifier un texte = commit → CI → déploiement.

### 4.2 Hébergement par composant

| Composant | Hébergement | Justification |
|---|---|---|
| Site | stockage statique + CDN en UE (ADR-002) | statique pur, en-têtes personnalisables, 404 personnalisée, coût marginal |
| Images et polices | même zone que le site : `/img/*` (variantes produites par le script Sharp, noms hachés) et `/_astro/*` | aucune origine supplémentaire, aucune `preconnect`, CSP simple |
| Build et déploiement | GitHub Actions | gates de qualité, aucune donnée de visiteur |
| DNS | zone du domaine du studio, enregistrement CNAME vers le CDN | H1 |

### 4.3 Environnements

| Env. | Où | Contenu | Déclenchement |
|---|---|---|---|
| Local | `astro dev` (:4321), `astro preview` | complet | — |
| CI | build servi localement par `astro preview` | complet | chaque PR et push |
| Production | CDN (H1) | complet | push sur `main`, environnement GitHub `production` |

Tier S : pas de staging. La CI teste le build exact qui sera déployé (même artefact). Une PR peut publier son `dist/` en artefact téléchargeable pour une revue « à froid » le lendemain.

### 4.4 ADR

ADR-001 Site statique, contenu en collections typées · ADR-002 Hébergement sur CDN statique européen · ADR-003 Prototype public non indexé · ADR-004 Mouvement en amélioration progressive · ADR-005 Coordonnées inactives et message du prototype · ADR-006 Filtres de projets en pages statiques · ADR-007 Script Sharp de recadrage et d'optimisation des images au build. Voir `adr/`.

---

## 5. Matrice des routes et du rendu

Toutes les routes sont **prérendues** (`output: 'static'`). Aucune route à la demande, aucun server island, aucune live collection.

| Route | Source | Gabarit | Élément LCP | JS | Notes |
|---|---|---|---|---|---|
| `/` | `home`, `projects` (sélection ordonnée), `site` | Home | image d'ouverture (École de Saint-Pierre) | `motion` | tuiles « Votre maison » → `/contact/#avant-de-nous-ecrire`, « Votre commune » → `/projets/equipements-publics/` |
| `/projets/` | `projects` (tous, tri année desc.), `projectsPage` | ProjectList | première vignette | `motion` | filtre « Tous » courant |
| `/projets/equipements-publics/`, `/projets/maisons/`, `/projets/rehabilitations/` | `projects` filtrés par `type` | ProjectList | première vignette | `motion` | ADR-006 ; garde de collision avec les slugs de projet (FE-006) |
| `/projets/[slug]/` | `projects` où `hasPage: true` (6) | ProjectPage | image principale | `motion` | `getStaticPaths` ; fil d'Ariane |
| `/agence/` | `agency`, `team`, `jobs` | Agency | statement (texte) | `motion` | portraits en grille |
| `/nous-rejoindre/` | `joinUs`, `jobs` | TextPage | titre (texte) | — | H3 ; état « aucun poste » géré |
| `/contact/` | `contact`, `site` | Contact | titre (texte) | `study-dialog` | ancre `#avant-de-nous-ecrire` ; ADR-005 |
| `/mentions-legales/`, `/confidentialite/`, `/accessibilite/` | `legal` (Markdown) | TextPage | titre (texte) | — | avertissements de la copie en tête |
| `/404.html` | `site` | NotFound | titre (texte) | — | servie avec le statut 404 par le CDN |
| `/robots.txt` | build | — | — | — | `User-agent: *` / `Allow: /` (ADR-003) |

Pas de `sitemap.xml` (site non indexé). `trailingSlash: 'always'`, `build.format: 'directory'` **[vérifier le service d'`index.html` par répertoire chez l'hébergeur retenu]**.

---

## 6. Fraîcheur du contenu et cache

### 6.1 Fraîcheur

Un seul mécanisme : **commit sur `main` → build complet → upload différentiel → purge totale du CDN**. Aucun CMS, aucune invalidation ciblée. Délai visé du commit à la mise en ligne : ≤ 5 min.

### 6.2 En-têtes de cache

| Réponse | Cache-Control | Où |
|---|---|---|
| HTML | `public, max-age=0, must-revalidate` (navigateur) ; CDN : cache jusqu'à la purge | règles du CDN |
| `/_astro/*` (JS, CSS, polices hachés) et `/img/*` (images, hash de contenu dans le nom) | `public, max-age=31536000, immutable` | règles du CDN |
| `/404.html` | `public, max-age=60` | règles du CDN |
| `robots.txt`, favicons | `public, max-age=3600` | règles du CDN |

Objectif : taux de hit CDN ≥ 95 % (tableau de bord de l'hébergeur), sans enjeu réel au trafic d'un prototype.

### 6.3 Aperçu

Sans objet : pas de brouillons. La revue se fait en local (`astro dev`) ou sur l'artefact de PR.

---

## 7. Modèle de contenu

Le prototype n'a pas de CMS. Le contenu est rangé dans des **content collections** Astro (`src/content.config.ts`, chargeurs `glob` et `file`), validées par Zod au build : une erreur de contenu fait échouer le build. Les schémas reprennent un pour un le modèle Payload d'un vrai projet (annexe A), avec les mêmes noms de champs et les mêmes contraintes (écarts listés en A.8), pour que l'étude de cas puisse montrer le modèle et que la migration vers Payload soit un changement de source, pas de gabarit.

### 7.1 Collection `projects`

Fichiers `src/content/projects/<slug>.md` (frontmatter YAML + corps Markdown pour « Le projet »). 15 entrées.

| Champ | Type | Requis | Validation | Usage |
|---|---|---|---|---|
| `slug` | (nom de fichier) | oui | `^[a-z0-9]+(?:-[a-z0-9]+)*$`, ne doit pas valoir `maisons`, `equipements-publics`, `rehabilitations` (FE-006) | URL de la fiche |
| `title` | string | oui | 2–60 car. | carte, H1, title |
| `commune` | string | oui | ≤ 40 | carte, en-tête de fiche |
| `department` | enum `73` \| `74` | oui | — | ligne d'information (« Saint-Pierre-d'Entremont (73) ») |
| `type` | enum `public` \| `house` \| `renovation` | oui | — | filtres, libellés « Équipement public », « Maison », « Réhabilitation » |
| `year` | number | oui | 2000–2027 | carte, tri |
| `homeOrder` | number | non | 1–6, unique | sélection de l'accueil (6 projets) |
| `hasPage` | boolean | oui | — | génère la fiche et rend la carte cliquable (H2) |
| `summary` | string | si `hasPage` | ≤ 100 car. | meta description de la fiche |
| `cover` | `{src, focus?}` + `coverAlt` | oui | `src` = chemin dans `images/originals/` ; original ≥ 2400 px de large (exceptions listées dans `UNDERSIZED_ORIGINALS`, §11.3) ; `focus` = point focal `[x, y]` entre 0 et 1 (défaut centre) ; alt 5–180 car. | usages `hero`, `card`, `tile`, `og` (§11.3) |
| `facts` | objet | si `hasPage` | voir 7.1.1 | fiche technique |
| `wood` | objet | non | `summary` ≤ 120 ; `items` 3–8 entrées `{label, text}` | section « Le bois et la construction », rendue si présente (absente des maquettes, inutilisée par la copie) |
| `gallery` | liste `{src, alt, caption, kind, focus?}` | si `hasPage` | 4–10 entrées ; `kind` ∈ `render` (original traité par le script, usage `gallery`) \| `drawing` (SVG de `src/assets/drawings/`, hors script) ; `caption` ≤ 100 | galerie verticale |
| `storyImage` | `{src, alt, focus?}` | non | alt 5–180 car. | image à côté de la fiche technique et du récit (maquette), usage `feature` |
| `seo` | `{title?, description?}` | non | ≤ 60 / ≤ 155 | surcharge des valeurs par défaut (§11b) |
| corps Markdown | — | si `hasPage` | un seul texte d'au plus 5 paragraphes, aucun titre | texte à côté de la fiche technique |

#### 7.1.1 `facts`

| Champ | Type | Règle |
|---|---|---|
| `client` | string \| absent | **interdit si `type: house`** (maison privée : maître d'ouvrage non nommé) ; « la commune » pour le public |
| `programme` | string | ≤ 120 car. |
| `surface` | number | m² de surface de plancher |
| `delivery` | string (`YYYY-MM`) | affiché « septembre 2021 » |
| `mission` | string \| absent | ≤ 80 car. ; non affichée |
| `structure` | string \| absent | ≤ 160 car. ; système constructif et essences, libellé « Structure » |
| `cost` | number \| absent | € HT ; **interdit si `type: house`** |
| `award` | string \| absent | ex. « Prix régional de la construction bois, 2022 » |

Règle d'affichage : ordre de la copie (localisation, programme, surface, livraison, structure, maître d'ouvrage, coût, distinction) ; un champ absent n'est pas rendu (ni libellé, ni tiret). `surface` reste un nombre : pour Maison et atelier, 240 (150 m² de maison et 90 m² d'atelier), sans fiche affichée. Le crédit « Visuel généré par IA » s'affiche sous chaque image de type `render`, jamais sous un `drawing`.

### 7.2 Collection `team`

Fichier `src/content/team.yml`, 9 entrées.

| Champ | Type | Validation |
|---|---|---|
| `name` | string | ≤ 60 |
| `role` | string | ≤ 60, rôle seul (« fondatrice et architecte ») |
| `partner` | boolean | les associés sont affichés en premier |
| `order` | number | unique |
| `portrait` | `{src, focus?}` | usage `portrait` (§11.3) |

Texte alternatif généré : « Portrait de {name} ». Légende visible : `{name}, {role}`.

### 7.3 Collection `jobs`

Fichier `src/content/jobs.yml`. Champs : `title`, `contract`, `experience`, `missions` (liste), `apply` (texte), `open` (boolean). Une offre ouverte (« Architecte chef de projet (H/F) »). Si aucune offre n'a `open: true`, la page affiche le texte d'état vide de la copie.

### 7.4 Singletons de page

Fichiers `src/content/pages/<id>.yml` (et `.md` pour les pages légales), chargés par une collection `pages` à schémas discriminés par `id`.

| `id` | Contenu (textes de la copie) |
|---|---|
| `site` | nom, texte alternatif du logo, menu, lien d'évitement, libellés du menu mobile, coordonnées (adresse, téléphone, emails, horaires), réseaux, bandeau de recrutement, mention du projet d'étude, copyright, textes de la 404, titres et descriptions par défaut | ; message du prototype (ADR-005, partagé par toutes les pages)
| `home` | H1, lien « Voir tous les projets », approche (titre, principes ×3 avec image, lien), repères ×3, tuiles ×2 (intitulé, ligne, destination, image). La sélection compte 4 projets (maquette) |
| `projectsPage` | H1, phrase, libellés des filtres et du groupe, appel final |
| `agency` | H1 sur image, intertitre de l'équipe, modèle du texte alternatif des portraits, phrase et lien « Nous rejoindre » |
| `joinUs` | H1, paragraphe, intertitres, état vide, candidature spontanée |
| `contact` | H1, phrase, coordonnées (référence à `site`), « Pour un premier message », « Avant de nous écrire » (deux listes + renvoi), bloc collectivités, message du prototype (ADR-005) |
| `legal` | 3 fichiers Markdown : `mentions-legales.md`, `confidentialite.md`, `accessibilite.md` (frontmatter : titre, avertissement facultatif, date de mise à jour) |

Chaque singleton porte un groupe `seo` `{title, description}` (valeurs de l'onglet « Communs » de la copie).

### 7.5 Texte riche

Markdown restreint : paragraphes, `h2`/`h3` (pages légales seulement), gras, italique, liens, listes. GFM est désactivé (`markdown.gfm: false`) : une adresse e-mail reste du texte. Un lint de contenu (Vitest) refuse : `h1` dans un corps, saut de niveau de titre, lien au texte générique (« cliquez ici », « en savoir plus »), lien `mailto:`/`tel:` (ADR-005).

### 7.6 Sans objet

- **7b Page builder** : sans objet, les gabarits sont fixes.
- **7c Base de données** : sans objet, aucun stockage côté serveur. Le modèle relationnel du projet réel est décrit dans l'annexe A.

---

## 8. Front-end

### 8.1 Gabarits

| Gabarit | Élément LCP | Modules JS | Composants clés |
|---|---|---|---|
| Home | image d'ouverture (`fetchpriority="high"`) | `motion` | Hero, ProjectCard ×6, Principles, Figures, AudienceTiles |
| ProjectList | première vignette (eager) | `motion` | PageIntro, FilterNav, ProjectCard ×n, ClosingCta |
| ProjectPage | image principale | `motion` | ProjectHeader, FactSheet (`dl`), ProseBlock, WoodSection, Gallery, ProjectNav, Breadcrumb |
| Agency | statement (texte) | `motion` | Statement, TeamGrid (`figure` + `figcaption`) |
| Contact | titre (texte) | `study-dialog` | ContactDetails (`address`), DoDontLists, PublicBodies, StudyDialog |
| TextPage | titre (texte) | — | Prose |
| NotFound | titre (texte) | — | — |

Coque commune : `BaseLayout` (head, SEO, JSON-LD, lien d'évitement, landmarks), `SiteHeader` (logo, navigation, menu mobile), `SiteFooter`.

### 8.2 Modules JS

Aucun framework, aucune île React. Scripts Astro en modules différés.

| Module | Pages | Rôle | Chargement | Budget gz | Sans JS |
|---|---|---|---|---|---|
| `motion.ts` | toutes sauf texte et 404 | défilement doux (Lenis), apparitions au défilement (IntersectionObserver + transitions CSS) | après le LCP (chargement de la page puis inactivité) ; **non chargé** si `prefers-reduced-motion: reduce` (import dynamique) ; coupé sur les pages texte, contact et 404 (prop `motion` de `BaseLayout`) | ≤ 8 Ko (Lenis 1.3.29 épinglé : 6,1 Ko ; chargeur ≈ 1,2 Ko) | défilement natif, contenu visible d'emblée |
| `study-dialog.ts` | contact, pied de page (toutes) | complément des *invoker commands* pour les navigateurs qui ne les gèrent pas | différé | ≤ 1 Ko | coordonnées en texte simple, aucun message (ADR-005) |

Total ≤ 12 Ko gz par page. Le menu mobile n'utilise **aucun JS** : élément `<dialog>` ouvert par un bouton à *invoker command* (`commandfor`/`command="show-modal"`) **[vérifier le support Safari et Firefox à date ; sinon complément de 0,5 Ko dans `study-dialog.ts`, renommé `invokers.ts`]**, ou repli `<details>` si le support est insuffisant.

### 8.3 Composants et accessibilité

| Composant | Modèle | États à tester |
|---|---|---|
| Lien d'évitement | « Aller au contenu » → `main#contenu` | focus visible |
| Navigation principale | `nav` + liste ; `aria-current="page"` sur la page courante et sur « Projets » dans les sous-pages de projets | — |
| Menu mobile | `<dialog>` modal, bouton « Menu » / « Fermer le menu » | ouvert, fermé, Échap, focus restauré, défilement bloqué |
| ProjectCard | `article` ; si `hasPage`, un seul lien sur le titre étendu à la carte (pseudo-élément) ; sinon aucun lien | survol, focus, carte non cliquable |
| AudienceTiles | deux liens-images ; nom accessible = intitulé + ligne ; image décorative `alt=""` ; voile garantissant 4,5:1 | survol, focus (contour sur toute la tuile), reduced-motion |
| FilterNav | `nav aria-label="Filtrer les projets par type"` ; liens ; `aria-current="page"` sur le filtre actif ; compteur dans le texte (« Maisons (6) ») | chaque filtre, clavier |
| FactSheet | `dl` ; champs absents non rendus | maison (sans client ni coût), équipement public |
| Gallery | `figure` + `figcaption` par image ; crédit IA dans la légende ; plans et coupes en SVG inline avec `title` | lazy-loading, zoom 200 % |
| ProjectNav | liens « Projet précédent : {titre} » / « Projet suivant : {titre} » parmi les projets **avec fiche**, plus « Tous les projets » | 2 fiches : boucle |
| TeamGrid | `ul` de `figure` ; légende `{nom}, {rôle}` | — |
| ContactDetails | `address` ; téléphone et emails rendus comme **boutons** ouvrant le message (ADR-005) | clavier, lecteur d'écran |
| StudyDialog | `<dialog>` modal, titre lié (`aria-labelledby`), bouton « Fermer », lien « Découvrir Lemniscate » (externe, même onglet) | ouverture au clavier, Échap, focus restauré sur le déclencheur |
| Apparitions | aucune information portée par l'animation ; pas d'opacité 0 sans la classe `.js-motion` posée par le script | reduced-motion, JS désactivé |

### 8.4 Architecture CSS (CUBE + Utopia)

- Couches : `@layer reset, tokens, global, compositions, utilities, blocks, exceptions;`
- **Configuration Utopia** : arrêtée en P0 (T-P0-01), [calculateur](https://utopia.fyi/type/calculator?c=366,18,1.2,1480,20,1.25,5,2,&s=0.75|0.5|0.25,1.5|2|3|4|6|8,s-l|s-3xl&g=s,l,2xl,12) :

| Paramètre | Valeur proposée |
|---|---|
| Viewport min / max | 366 px / 1480 px |
| Base min / max | 18 px / 20 px |
| Ratio min / max | 1,2 / 1,25 |
| Pas | `--step--2` à `--step-5` (les grands pas portent les titres d'affirmation) |
| Espaces | `3xs`–`4xl`, paires d'un pas, paires `s-l` (gouttière), `s-3xl` (sections) |
| Grille | 12 colonnes, gouttière `--space-s-l`, largeur max 92,5 rem (1480 px) |

- Chaque pas est vérifié pour WCAG 1.4.4 (max ≤ 2,5 × min) et le résultat noté ici en P0.
  - Résultat (`src/styles/tokens.css`) : rapport max/min de 1,02 (`--step--2`) à 1,36 (`--step-5`), tous ≤ 2,5 (A11Y-001).
- Compositions : `.wrapper`, `.region`, `.flow`, `.cluster`, `.repel`, `.grid`, `.switcher`, `.frame` (ratios d'image).
- Utilitaires : couleur et fond par jeton, pas de type, `.visually-hidden`, `.flow-space-*`.
- Blocs : styles scopés d'Astro dans la couche `blocks` ; variantes et états par `data-*` et attributs ARIA.
- Thèmes : `data-theme="light"` (fond clair) et `data-theme="earth"` (brun du logo, pied de page) — table de contraste en 8.5.
- Navigateurs cibles : `> 0.5% in FR, last 2 versions, not dead`.

### 8.5 Contrastes (à valider sur les maquettes, T-P0-02)

Palette de marque (`tokens.css`) : brun `#421C14`, ombre 50 `#210E0A`, ombre 90 `#070302`, neutre clair `#FCFCFC`. Thème clair : texte `#070302` / `#FCFCFC` 20,0:1, texte secondaire et focus `#421C14` / `#FCFCFC` 14,5:1. Thème brun : texte, texte secondaire et focus `#FCFCFC` / `#421C14` 14,5:1 (pas de teinte secondaire dans la palette). Les trois teintes sombres entre elles plafonnent à 1,4:1 : jamais de texte sombre sur fond sombre. Reste à mesurer : texte sur image (voile).

| Paire | Exigence |
|---|---|
| texte / fond clair ; texte / fond brun | ≥ 4,5:1 |
| texte secondaire (légendes, crédits IA, mention d'étude) / fond | ≥ 4,5:1 (point à risque sur le brun) |
| texte sur image (tuiles, légende d'ouverture) / voile | ≥ 4,5:1 mesuré sur la zone la plus claire de l'image |
| indicateur de focus / chaque fond | ≥ 3:1 |
| bordures de composants / fond | ≥ 3:1 |

### 8.6 Indexabilité

Tout le contenu est dans le HTML initial ; le JS n'ajoute aucun texte (sauf l'ouverture du message, dont le contenu est déjà dans le HTML). URL canoniques absolues depuis `site`. Les pages restent **non indexées** (ADR-003) mais complètes, pour que le partage (Open Graph) et l'étude de cas fonctionnent.

---

## 9. Sécurité

### 9.1 Modèle de menace

| Actif | Menace | Prob. | Impact | Mesures | Checklist |
|---|---|---|---|---|---|
| Site publié | remplacement du contenu (clé de stockage volée) | faible | élevé (le prototype représente le studio) | clé limitée à la zone, rangée dans l'environnement GitHub `production`, rotation annuelle | SEC-005 |
| Visiteurs | injection de script via une dépendance compromise | faible | moyen | lockfile, audit en CI, actions épinglées par SHA, CSP stricte sans `unsafe-inline` | SEC-002, SEC-004 |
| Réputation | site pris pour une vraie agence (adresse, téléphone fictifs) | moyenne | moyen | `noindex`, mention d'étude en pied de page, coordonnées inactives, message explicite (ADR-003, ADR-005) | SEO-002, FE-008 |
| Images | métadonnées (prompts, EXIF) dans les fichiers publiés | moyenne | faible | métadonnées supprimées par le script d'images (Sharp, ADR-007) | SEC-006 |

### 9.2 En-têtes (règles du CDN, toutes les réponses)

```
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
X-Frame-Options: DENY
X-Robots-Tag: noindex, nofollow
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; object-src 'none'; upgrade-insecure-requests
```

- Le `preload` HSTS n'est pas demandé (sous-domaine du studio : décision qui appartient au domaine parent).
- Les styles et scripts que Astro insère en ligne obtiennent des **empreintes** via le support CSP d'Astro **[vérifier la clé de configuration en Astro 7]** ; à défaut, `build.inlineStylesheets: 'never'` et scripts externes uniquement, pour garder `'self'` sans exception.
- CSP d'abord en `Report-Only` en P1–P5, appliquée en P6.

### 9.3 Formulaires et points d'entrée

Sans objet : aucun formulaire, aucun endpoint.

### 9.4 Fichiers et images

Images traitées par le script Sharp du build (§11.3, ADR-007) : métadonnées supprimées (EXIF, XMP, IPTC, textes de prompt), profil converti en sRGB, variantes AVIF et WebP. Seuls les fichiers produits dans `public/img/` sont publiés ; les originaux ne quittent jamais le dépôt. Aucun SVG fourni par un tiers : les plans et coupes sont des SVG du studio, optimisés (SVGO) et vérifiés (aucun script, aucun lien externe).

### 9.5 Secrets

| Secret | Où | Utilisé par | Rotation |
|---|---|---|---|
| `BUNNY_STORAGE_PASSWORD` : clé d'écriture de la zone de stockage | environnement GitHub `production` | job `deploy` | annuelle |
| `BUNNY_API_KEY` : clé API du compte (purge de la Pull Zone) | environnement GitHub `production` | job `deploy` | annuelle |

Variables (non secrètes) de l'environnement `production` : `BUNNY_STORAGE_ZONE`, `BUNNY_STORAGE_HOST`, `BUNNY_PULL_ZONE_ID`. Mise en place : `docs/runbooks/mise-en-place.md`.

Aucun autre secret. `.env.example` vide de valeurs.

### 9.6 Tiers

Aucun. Le seul lien sortant est « Découvrir Lemniscate » (navigation, aucun chargement de ressource).

### 9a. Authentification

Sans objet : aucun compte visiteur, aucun back-office.

---

## 9b. Gestion des erreurs et résilience

| Défaillance | Détection | Visiteur | Données | Reprise |
|---|---|---|---|---|
| Build en échec (contenu invalide, gate rouge) | CI | dernière version en ligne | aucune | corriger, repousser |
| Upload ou purge en échec | job `deploy` rouge | ancienne version jusqu'à la purge | aucune | relancer le job ; runbook « purge » |
| CDN indisponible | sonde externe (Should) | site inaccessible | aucune | attente (risque accepté, prototype) |
| JavaScript désactivé ou en erreur | — | contenu complet, défilement natif, coordonnées en texte, menu mobile via `<dialog>` natif ou `<details>` | — | — |
| *Invoker commands* non gérés | test de fonctionnalité dans `study-dialog.ts` | complément JS ; sans JS, rien à cliquer | — | — |
| Image absente | build en échec (import Astro) | — | — | ajouter l'image |
| Police non chargée | — | police de repli à métriques ajustées, aucun décalage | — | — |
| URL inconnue | statut 404 | page 404 de la copie (liens vers Projets et Accueil) | — | — |

Pas de page 500 ni de mode maintenance (site statique). Journaux : ceux du CDN, consultés seulement en cas d'incident.

---

## 10. Accessibilité

### 10.1 Portée

§3.1 : WCAG 2.2 AA, déclaration volontaire.

### 10.2 Exigences de design (auto-vérifiées sur les maquettes en P0, preuves dans `docs/evidence/`)

Contrastes de §8.5 ; focus visible et jamais masqué par l'en-tête ; cibles ≥ 24 × 24 px, 44 px pour les actions principales sur mobile (menu, tuiles, filtres) ; liens soulignés dans le texte courant ; zoom 200 % et reflow à 320 px, en particulier pour les titres d'affirmation sur les grands pas Utopia ; texte sur image toujours sur un voile mesuré ; aucune information portée par la seule couleur ou le seul mouvement.

### 10.3 Mouvement (ADR-004)

- `prefers-reduced-motion: reduce` : Lenis non chargé, apparitions désactivées, transitions de page coupées, aucun zoom au survol.
- Défilement doux : ancres, `Tab`, `Page Down`/`Espace`, `Début`/`Fin` et recherche dans la page défilent correctement ; `scroll-padding-top` = hauteur de l'en-tête collant.
- Aucune animation ne dure plus de 5 s ni ne boucle ; aucune vidéo sur le site.

### 10.4 Contenu

- Textes alternatifs : rédigés pour chaque image de projet (ce que montre l'image) ; portraits « Portrait de {nom} » ; images des tuiles décoratives.
- Plans et coupes : `title` + description courte dans la légende.
- Hiérarchie de titres contrôlée par le lint de contenu (§7.5).

### 10.5 Protocole de test

- CI : axe (Playwright) sur chaque gabarit et sur les états : menu mobile ouvert, message du prototype ouvert, filtre actif, reduced-motion — 0 serious/critical.
- Manuel, par composant : clavier seul, zoom 200 %, reflow 320 px, espacement du texte, reduced-motion, JS désactivé.
- Lecteurs d'écran (P6) : NVDA + Firefox, VoiceOver macOS + Safari, VoiceOver iOS — parcours : accueil → tuile « Votre commune » → filtre → liste ; accueil → fiche → galerie → projet suivant ; contact → clic sur un email → message → fermeture.

### 10.6 Livrables

Auto-évaluation RGAA sur l'échantillon (accueil, liste, une fiche, agence, contact, une page légale, 404), page `/accessibilite/` complétée (taux, date, environnement de test), résultats consignés dans `docs/evidence/rgaa.md`.

---

## 11. Performance

### 11.1 Budgets par gabarit (Lighthouse mobile, médiane de 3)

| Gabarit | LCP | TBT | CLS | JS gz | CSS gz | Image LCP | Transfert initial |
|---|---|---|---|---|---|---|---|
| Home | ≤ 2,2 s | ≤ 50 ms | ≤ 0,01 | ≤ 12 Ko | ≤ 20 Ko | ≤ 100 Ko (variante `hero` 720) | ≤ 550 Ko |
| ProjectList (+ filtres) | ≤ 2,2 s | ≤ 50 ms | ≤ 0,01 | ≤ 12 Ko | ≤ 20 Ko | ≤ 45 Ko (variante `card` 540) | ≤ 500 Ko |
| ProjectPage | ≤ 2,2 s | ≤ 50 ms | ≤ 0,01 | ≤ 12 Ko | ≤ 22 Ko | ≤ 100 Ko (variante `hero` 720) | ≤ 550 Ko (galerie différée exclue) |
| Agency | ≤ 2,2 s | ≤ 50 ms | ≤ 0,01 | ≤ 12 Ko | ≤ 20 Ko | — | ≤ 450 Ko |
| Contact, TextPage, NotFound | ≤ 1,0 s | 0–50 ms | 0 | ≤ 2 Ko | ≤ 18 Ko | — | ≤ 150 Ko |

LCP des gabarits à image relevé de 1,2 s à 2,2 s et Performance ≥ 98 (décision du 2 décembre 2026) : en 4G simulée, l'image LCP (≈ 47 Ko, variante `tall` 720) et la police préchargée (42 Ko) se partagent le débit, ce qui donne ≈ 1,9–2,0 s, stable d'une mesure à l'autre ; sans la police, ≈ 1,25 s. L'ancien budget était incompatible avec la police et les budgets d'image ci-dessus. Seuil « bon » des Core Web Vitals : 2,5 s.

Polices : 1 famille, ≤ 2 fichiers WOFF2, ≤ 60 Ko au total. Lighthouse 100 est une mesure de labo : sans trafic réel, il n'y a pas de mesure terrain ; la CI fait foi.

### 11.2 Stratégie LCP

- HTML depuis le cache du CDN.
- Image LCP : composant `ResponsiveImage` en usage `hero` (`<picture>` AVIF puis WebP, largeurs 480–2400, `sizes` de la configuration), `loading="eager"`, `fetchpriority="high"`, dimensions déclarées ; aucune animation sur l'élément LCP.
- Pages dont le LCP est un texte : Cabinet Grotesk variable (`src/assets/fonts/`, 1 fichier WOFF2, 41 Ko) préchargée, déclarée dans `src/styles/fonts.css` avec un repli Arial à métriques ajustées (valeurs calculées par la Fonts API d'Astro 7). Le composant `<Font>` n'est pas utilisé : il injecte un `<style>` en ligne interdit par la CSP `style-src 'self'`.
- `motion.ts` chargé après le LCP.

### 11.3 Images : script Sharp au build (ADR-007)

Sans CMS, rien ne produit de variantes à l'upload : un script Node qui utilise **Sharp** recadre et optimise toutes les images, et s'exécute automatiquement avant chaque build (`"prebuild": "npm run images"`), en local comme en CI. Le traitement d'images d'Astro (`astro:assets`) n'est pas utilisé pour les visuels.

**Entrées**

- Originaux dans `images/originals/` (hors de `src/` et de `public/`) : `projects/<slug>/`, `team/`, `home/`, `agency/` ; l'image Open Graph par défaut est la couverture de l'École de Saint-Pierre. JPEG (qualité 95, sans sous-échantillonnage), PNG ou WebP, ≤ 4000 px de large. Git LFS si le dossier dépasse 150 Mo.
- Le contenu référence chaque original par son chemin relatif, avec un **point focal** facultatif `focus: [x, y]` (0 à 1, défaut `[0.5, 0.5]`) qui décide du cadrage pour chaque ratio.

**Usages** (`scripts/images/config.ts`, source unique : le script et le composant de rendu le lisent tous les deux)

| Usage | Où | Ratio | Largeurs (px) | Formats et qualité de départ | `sizes` (à caler sur les maquettes) | Budget |
|---|---|---|---|---|---|---|
| `hero` | image principale de fiche, ouverture de l'agence | 3:2 | 720, 960, 1440, 1920, 2400 | AVIF q50, WebP q75 | `100vw` | variante 720 AVIF ≤ 100 Ko |
| `tall` | variante portrait des images plein cadre (`hero`, cartes, approche, recrutement), servie par `<source media="(orientation: portrait)">` | 1:2 | 360, 540, 720, 1080 | AVIF q42, WebP q72 | `100vw` | variante 720 AVIF ≤ 100 Ko |
| `card` | cartes du collage (accueil, liste) | ratio de l'original, cadré en CSS selon l'emplacement | 360, 540, 720, 1080, 1440 | AVIF q50, WebP q75 | `(min-width: 48em) 60vw, 100vw` | variante 540 AVIF ≤ 45 Ko |
| `tile` | tuiles « Votre maison » / « Votre commune » | 1:1 | 480, 720, 960, 1440 | AVIF q50, WebP q75 | `(min-width: 48em) 50vw, 100vw` | variante 720 AVIF ≤ 80 Ko |
| `feature` | approche, recrutement, image du récit de fiche | ratio de l'original | 480, 720, 1080, 1600, 2000 | AVIF q52, WebP q78 | `(min-width: 48em) 75vw, 100vw` | variante 1080 AVIF ≤ 150 Ko |
| `gallery` | galerie de fiche | ratio de l'original (aucun recadrage) | 480, 720, 1080, 1600, 2000 | AVIF q55, WebP q78 | `(min-width: 48em) 80vw, 100vw` | variante 1080 AVIF ≤ 150 Ko |
| `portrait` | équipe | 551:510 (maquette) | 360, 540, 720, 1080 | AVIF q55, WebP q78 | `(min-width: 48em) 50vw, 100vw` | variante 540 AVIF ≤ 50 Ko |
| `og` | Open Graph | 1200 × 630 | 1200 | JPEG q80 progressif | — | ≤ 300 Ko |

Calés sur les maquettes (T-P0-01). Le collage et les images plein cadre changent de ratio selon l'emplacement et l'orientation : le script produit un ratio de base (ou l'original) plus la variante `tall`, et le cadrage final se fait en CSS (`object-fit: cover`, `object-position` = point focal, écrit dans `src/generated/images.css`).

**Traitement**, pour chaque couple (original, usage) déclaré dans le contenu :

1. Lire l'original, appliquer l'orientation EXIF, convertir en sRGB.
2. Recadrer au ratio de l'usage : fenêtre la plus grande possible, centrée sur le point focal puis ramenée dans l'image.
3. Redimensionner à chaque largeur, sans jamais agrandir (`withoutEnlargement`) ; une largeur supérieure à celle de l'original fait échouer le script pour `hero` et `og`, et n'est simplement pas produite pour les autres usages.
4. Encoder dans les formats de l'usage ; aucune métadonnée conservée (jamais de `withMetadata`).
5. Nommer `<id>-<usage>-<largeur>.<hash8>.<ext>`, où le hash couvre l'original et la configuration de l'usage, et écrire dans `public/img/`.
6. Écrire `src/generated/images.json` : par original et par usage, largeur et hauteur de chaque variante, `srcset` par format, couleur dominante (fond d'attente de l'image).
   La couleur dominante est servie par une feuille générée, `src/generated/images.css` (une règle `[data-image]` par entrée) : un attribut `style` en ligne violerait la CSP `style-src 'self'` (§9.2).
7. Supprimer de `public/img/` les fichiers qui ne figurent plus dans le manifeste.

**Échecs bloquants** : original introuvable, original trop petit pour `hero` (< 2400 px, sauf originaux listés dans `UNDERSIZED_ORIGINALS` de `scripts/images/config.ts` : image principale de la Salle polyvalente des Bauges, 1792 px) ou `og`, point focal hors de [0, 1], image d'un contenu sans entrée dans le manifeste, variante au-delà de son budget de poids (dernière colonne du tableau).

**Cache** : empreinte SHA-256 de l'original + configuration de l'usage, stockée dans `node_modules/.cache/images/` ; seules les images nouvelles ou modifiées sont retraitées. En CI, ce dossier est conservé entre les exécutions (cache GitHub Actions) pour tenir la durée de §13.3.

**Rendu** : `ResponsiveImage.astro` (`src`, `usage`, `alt`, `loading`, `fetchpriority`) lit le manifeste et produit `<picture>` avec une `<source>` AVIF, une `<source>` WebP et un `<img>` WebP de largeur moyenne, `width`/`height` déclarés, `sizes` de la configuration, `decoding="async"` et la couleur dominante en fond. Tout ce qui est sous la ligne de flottaison est en `loading="lazy"`.

**Hors script** : les plans et coupes restent des SVG inline optimisés par SVGO (≤ 15 Ko chacun), les favicons sont produits une fois à la main dans `public/`.

**Fichiers générés** : `public/img/` et `src/generated/` sont ignorés par Git ; ils sont reconstruits à chaque build.

Ratios réservés (`aspect-ratio`, ou `width`/`height` du manifeste) sur toutes les images : CLS nul.

### 11.4 Navigation

- Préchargement des liens internes au survol (préchargement d'Astro, stratégie `hover`) ; pas de préchargement au viewport sur une liste d'images.
- Transitions entre pages : **View Transitions natives entre documents** (`@view-transition { navigation: auto; }`) en amélioration progressive, sans le routeur client d'Astro (zéro JS) ; coupées sous reduced-motion (ADR-004).
- Rythme du mouvement : une seule courbe (`--ease-out`, décélération longue sans rebond) et trois durées : `--duration-quick` 400 ms pour les changements de couleur seuls (soulignés, filtres), `--duration-base` 700 ms pour tout déplacement et tout fondu (flèche des liens d'appel, trait de survol de la navigation, légendes, transitions de page) — les couleurs qui accompagnent un déplacement prennent sa durée —, `--duration-slow` 1 200 ms pour les images et les apparitions ; aucune autre valeur dans les composants. Défilement : Lenis (`lerp` 0,12) lisse le scroll à la molette et au trackpad ; tactile et ancres restent natifs. Apparitions (`data-reveal` : principes de l'approche, repères, tuiles, cartes de projet, portraits, galerie) : fondu et montée de `--space-m` à l'entrée dans l'écran, 120 ms d'écart entre éléments qui entrent ensemble ; ce qui est déjà à l'écran quand le script démarre (dont l'élément LCP) n'est pas animé.
- Compatible bfcache : aucun gestionnaire `unload`.

### 11.5 Contrôle

Lighthouse CI sur chaque gabarit (assertions = budgets) ; vérification de la taille JS et CSS par page ; revue WebPageTest depuis l'UE sur profil mobile avant la mise en ligne (P6).

---

## 11b. SEO et découvrabilité

- **Indexation** : `noindex, nofollow` en balise meta et en en-tête `X-Robots-Tag` sur toutes les réponses ; `robots.txt` autorise l'exploration pour que le `noindex` soit lu (ADR-003). Pas de sitemap, pas de Search Console.
- **Métadonnées** : titres et descriptions de l'onglet « Communs » de la copie ; valeurs par défaut des fiches : `{title}, {commune} · Atelier Laume` et `summary`.
- **Canoniques** : absolues, construites depuis `site` ; barre oblique finale.
- **Open Graph** : complet sur chaque page (`og:title`, `og:description`, `og:image` 1200 × 630 JPEG ≤ 300 Ko, `og:image:alt`, `og:locale=fr_FR`) ; image OG = couverture recadrée pour les fiches, image par défaut ailleurs. Vérification dans l'inspecteur de publications LinkedIn (partage de l'étude de cas).
- **Données structurées** (démonstration, site non indexé) : `WebSite` et `Organization` (nom, URL, logo ; **ni adresse ni téléphone**, pour ne pas décrire une entreprise fictive comme réelle) ; `BreadcrumbList` et `CreativeWork` (name, description, image, dateCreated, `creator` → Organization) sur les fiches.
- **Robots d'IA** : sans objet dans l'immédiat (le `noindex` couvre les moteurs ; aucune politique d'entraînement spécifique).

---

## 12. Décisions d'architecture

Voir `adr/001` à `adr/006`.

---

## 13. Infrastructure, DevOps et exploitation

### 13.1 Promotion

Une seule branche protégée `main`. PR → CI complète ; merge → job `deploy` dans l'environnement `production` (approbation manuelle par le studio, pour garder un geste délibéré même seul).

### 13.2 Mise en place

Pas d'outil d'infrastructure as code (deux ressources : une zone de stockage, une zone CDN). Runbook `docs/runbooks/mise-en-place.md` : création de la zone de stockage et du CDN, règles d'en-têtes (§9.2) et de cache (§6.2), page 404, certificat, enregistrement DNS, clés limitées. Durée de reconstruction visée : 1 h.

### 13.3 Pipelines (GitHub Actions)

| Workflow | Déclencheur | Étapes |
|---|---|---|
| `ci` | PR, push `main` | install (lockfile figé) → `astro check` + `tsc` → ESLint, Stylelint (couches, aucune valeur brute dans les blocs) → Vitest (schémas, lint de contenu, garde de collision des slugs, constructeurs SEO, calcul de recadrage) → `images` (script Sharp, avec cache) → build → html-validate → vérification des liens (lychee, hors liens externes) → Playwright (parcours + axe) → Lighthouse CI → tailles JS/CSS → audit des dépendances |
| `deploy` | push `main` (après `ci`), manuel | `images` (cache) → build → upload différentiel vers le stockage (suppression des orphelins) → purge du CDN → smoke tests (6 URL : statut, en-têtes de sécurité, `X-Robots-Tag`, 404) |

Durcissement : actions épinglées par SHA, `permissions:` minimales, secrets dans l'environnement `production` seulement, Dependabot (npm, actions). Durée de la CI visée : ≤ 8 min.

### 13.4 Retour arrière

Redéployer l'artefact `dist/` d'un commit précédent (artefacts conservés 30 jours) via le déclenchement manuel de `deploy`, ou `git revert` + push.

### 13.5 Comptes et accès

Comptes au nom du studio : GitHub, hébergeur (MFA activée), zone DNS. Coûts : ≈ 1–3 €/mois ; alerte de facturation à 10 €.

### 13.6 Observabilité

Sonde de disponibilité externe gratuite toutes les 15 min (Should) ; notifications d'échec GitHub Actions. Aucun suivi d'audience (H6).

### 13.7 Cycle de vie

Dependabot hebdomadaire ; montée de version majeure d'Astro dans les 3 mois après sa sortie stable ; revue semestrielle (dépendances, en-têtes, coût) tant que le prototype reste en ligne pour l'étude de cas.

---

## 13a. Stratégie de test

| Couche | Outils | Ce qui est vérifié | Quand |
|---|---|---|---|
| Statique | `astro check`, `tsc`, ESLint, Stylelint | types, conventions, couches CSS | chaque PR |
| Contenu | Zod (build) + Vitest | schémas, règles maison/public, lint du Markdown, slugs réservés, unicité de `homeOrder`, longueurs de la copie | chaque PR |
| Unitaire | Vitest | constructeurs SEO et JSON-LD, formatage des dates et surfaces, ordre « précédent / suivant », calcul de la fenêtre de recadrage autour du point focal (bords, ratios extrêmes) | chaque PR |
| Images | script Sharp + Vitest | chaque image du contenu présente dans le manifeste, budgets de poids par usage, aucune métadonnée dans `public/img/` | chaque PR |
| HTML | html-validate | HTML valide (Astro 7 ne corrige plus le HTML invalide) | chaque PR |
| Liens | lychee | 0 lien interne cassé, ancres comprises (`#avant-de-nous-ecrire`) | chaque PR |
| Parcours | Playwright | menu mobile (ouverture, Échap, focus), filtres et `aria-current`, cartes cliquables seulement si fiche, navigation entre fiches, message du prototype (clic, clavier, Échap, retour du focus), reduced-motion (Lenis absent, aucune classe d'animation), JS désactivé (contenu complet) | chaque PR |
| Accessibilité | axe via Playwright + protocole manuel (§10.5) | gabarits et états | chaque PR / P6 |
| Performance | Lighthouse CI + tailles | §11 | chaque PR |
| Production | smoke tests du job `deploy` | statuts, en-têtes, `noindex`, 404 | chaque déploiement |

Données de test : le contenu réel du prototype (15 projets, 2 fiches, 9 portraits) sert de jeu de test ; une fiche de test « kitchen-sink » (tous les champs facultatifs absents, titre de 60 caractères, galerie de 10 images) est générée seulement en test et jamais publiée.

## 13b. Structure du projet

Application Astro unique (pas de monorepo : aucun CMS à déployer, voir ADR-001).

```
atelier-laume/
├── src/
│   ├── pages/                    # une page par ligne de la matrice §5 (commentaire en tête)
│   │   ├── index.astro
│   │   ├── projets/index.astro
│   │   ├── projets/[filter].astro      # 3 filtres (getStaticPaths)
│   │   ├── projets/[slug].astro        # fiches (hasPage)
│   │   ├── agence.astro
│   │   ├── nous-rejoindre.astro
│   │   ├── contact.astro
│   │   ├── [legal].astro               # 3 pages légales
│   │   └── 404.astro
│   ├── layouts/BaseLayout.astro
│   ├── components/
│   │   ├── shell/                # SiteHeader, MobileMenu, SiteFooter, SkipLink, StudyDialog
│   │   ├── blocks/               # Hero, ProjectCard, AudienceTiles, FactSheet, WoodSection, Gallery, TeamGrid…
│   │   └── ui/                   # ResponsiveImage, Breadcrumb, ProjectNav
│   ├── scripts/                  # motion.ts, study-dialog.ts (budget en commentaire d'en-tête)
│   ├── content/                  # projects/*.md, team.yml, jobs.yml, pages/*.yml|md
│   ├── content.config.ts         # schémas Zod (§7)
│   ├── assets/drawings/          # plans et coupes SVG (hors script)
│   ├── generated/                # images.json produit par le script (ignoré par Git)
│   ├── styles/                   # global.css (ordre des couches), reset, tokens.css, global, compositions, utilities, exceptions
│   └── lib/                      # seo.ts, jsonld.ts, format.ts, projects.ts (tri, filtres, précédent/suivant)
├── images/originals/            # originaux : projects/<slug>/, team/, home/, agency/ (Git LFS si > 150 Mo)
├── scripts/images/               # build-images.ts (Sharp), config.ts (usages), crop.ts (point focal)
├── public/                       # favicons, robots.txt ; img/ produit par le script (ignoré par Git)
├── tests/                        # e2e/, a11y/, unit/
├── docs/                         # cette spec, adr/, runbooks/, evidence/
├── .github/workflows/            # ci.yml, deploy.yml
├── lighthouserc.json
├── astro.config.mjs              # site, trailingSlash, fonts, image, prefetch, CSP
├── AGENTS.md
└── package.json
```

| Script | Rôle | En CI |
|---|---|---|
| `dev` | serveur de développement | non |
| `images` | script Sharp : recadrage, variantes, manifeste (§11.3) | oui |
| `prebuild` | lance `images` avant chaque build | oui |
| `build` | build statique | oui |
| `preview` | sert `dist/` | oui (tests) |
| `check` | `astro check` + `tsc` | oui |
| `lint` | ESLint + Stylelint + html-validate | oui |
| `test` | Vitest | oui |
| `test:e2e` | Playwright (parcours + axe) | oui |
| `lhci` | Lighthouse CI | oui |
| `links` | lychee | oui |

Conventions : alias `@/` ; chaque fichier de `pages/` commence par sa ligne de matrice ; un composant par bloc, nommé comme le bloc de l'annexe A ; textes jamais en dur dans les composants (tout vient des collections, sauf libellés techniques) ; tout changement de décision met à jour la spec et l'ADR.

---

## 14. Phases

| Phase | Objectif | Sortie (Blockers) |
|---|---|---|
| P0 Entrées de design | Utopia, contrastes, police, liste d'images, sous-domaine | A11Y-001, A11Y-002, FE-001 |
| P1 Fondations | dépôt, CI avec toutes les gates, script d'images, hébergement, en-têtes, squelette en ligne | INFRA-001…004, OPS-001, TEST-001, SEO-002, FE-002, PERF-006 |
| P2 Contenu | schémas, contenu de la copie, images, annexe A | FE-006, TEST-002 |
| P3 Gabarits | coque et gabarits en tranches verticales | FE-003…005, A11Y-003…005, PERF-001…003, ERR-001 |
| P4 Interactions | mouvement, message du prototype, transitions | FE-007, FE-008, A11Y-006, PERF-004 |
| P5 | fusionnée dans P2 (contenu) | — |
| P6 Durcissement | CSP appliquée, audit RGAA, lecteurs d'écran, WebPageTest | SEC-001…003, A11Y-007, A11Y-008 |
| P7 Mise en ligne | go/no-go, vérifications de production | liste Go/No-Go |
| P8 Étude de cas | vidéo, captures, modèle CMS publié | OPS-004 |

Détail des tâches : `roadmap.md`. Checklists : `checklists.md`.

## 15. Risques

| Risque | Prob. | Impact | Mitigation |
|---|---|---|---|
| Images IA incohérentes d'une vue à l'autre d'un même bâtiment | élevée | moyen (crédibilité de l'étude de cas) | une fiche de référence par bâtiment (matériaux, volumes, lumière) avant génération ; plans et coupes dessinés à la main ; tri sévère |
| Poids des images incompatible avec les budgets (images riches en détails) | moyenne | moyen | budgets par usage vérifiés par le script Sharp dès P1, `sizes` exacts, qualité AVIF réglée par usage |
| Build lent ou fragile à cause de Sharp (binaire natif, nombreuses variantes) | moyenne | faible | version de Sharp et de Node épinglées, cache par empreinte en local et en CI |
| Défilement doux mal perçu au trackpad ou au clavier | moyenne | moyen | ADR-004 : réglages prudents, tests clavier, coupure sous reduced-motion, abandon possible sans autre changement |
| Grands pas Utopia qui échouent au zoom 200 % ou au reflow 320 px | moyenne | moyen | vérification en P0 et sur chaque gabarit en P3 |
| *Invoker commands* insuffisamment pris en charge | moyenne | faible | complément de 1 Ko, repli `<details>` pour le menu |
| Prototype confondu avec une vraie agence | faible | moyen | ADR-003, ADR-005, mention d'étude visible |
| Licence de Cabinet Grotesk incompatible | faible | élevé | vérification en P0 avant toute maquette finale |

## 16. Checklists

Voir `checklists.md`.

## 17. Définition de « terminé »

Pour chaque tâche, composant ou gabarit :
- types et lint OK, tests écrits dans la même PR ;
- axe : 0 serious/critical sur les états du composant ; clavier, reduced-motion et JS désactivé vérifiés ;
- budgets Lighthouse et tailles respectés ;
- textes issus des collections, conformes à la copie (longueurs comprises) ;
- spec et ADR mis à jour si une décision change.
