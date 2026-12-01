# Atelier Laume — Checklists

Une ligne par exigence vérifiable. **Blocker** : la gate ou la revue de phase refuse de passer sans elle. **Must** : avant la mise en ligne. **Should** : prévu, peut glisser avec une décision écrite. Propriétaires : `studio` (design et développement), `CI` (gate automatique).

## P0 — Entrées de design

- [ ] **A11Y-001** · Chaque pas de type Utopia respecte WCAG 1.4.4 (max ≤ 2,5 × min) ; résultat consigné dans spec §8.4 — *vérif.* : calculateur Utopia + lecture des valeurs · P0 · Blocker · studio
- [ ] **A11Y-002** · Table de contrastes §8.5 validée sur les maquettes, y compris texte secondaire sur fond brun et texte sur image (zone la plus claire) — *vérif.* : mesure de contraste, preuves dans `docs/evidence/contrastes.md` · P0 · Blocker · studio
- [ ] **FE-001** · Licence de Cabinet Grotesk vérifiée pour l'auto-hébergement web ; fichiers WOFF2 sous-ensemble latin, ≤ 2 fichiers, ≤ 60 Ko au total — *vérif.* : texte de licence archivé, `ls -l` des fichiers · P0 · Blocker · studio
- [ ] **FE-009** · Une fiche de référence par bâtiment avec fiche (matériaux, volumes, orientation, lumière) avant la génération des images ; liste des ≈ 37 visuels avec gabarit, ratio et texte alternatif prévu — *vérif.* : `docs/evidence/images.md` · P0 · Should · studio

## P1 — Fondations

- [ ] **INFRA-001** · Hébergeur choisi selon les critères d'ADR-002 ; zone de stockage et CDN créés selon le runbook ; `index.html` servi pour chaque répertoire ; `/inexistant/` renvoie la page 404 avec le statut 404 — *vérif.* : `curl -I` sur 4 URL · P1 · Blocker · studio
- [ ] **INFRA-002** · En-têtes de §9.2 présents sur toutes les réponses (HTML, image, CSS, 404) — *vérif.* : smoke test du job `deploy` · P1 · Blocker · CI
- [ ] **INFRA-003** · En-têtes de cache de §6.2 conformes par type de ressource — *vérif.* : smoke test du job `deploy` · P1 · Blocker · CI
- [ ] **INFRA-004** · Sous-domaine en HTTPS, TLS 1.3, HTTP/2 ou HTTP/3, Brotli, redirection `http` → `https` — *vérif.* : `curl -sI --http2`, scanner TLS · P1 · Blocker · studio
- [ ] **OPS-001** · Workflow `ci` avec toutes les gates de §13a actif sur la page témoin ; `deploy` derrière l'environnement `production` avec approbation ; squelette en ligne (M1) — *vérif.* : PR de test rouge sur chaque gate · P1 · Blocker · studio
- [ ] **TEST-001** · Vitest, Playwright + axe, Lighthouse CI, lychee et html-validate s'exécutent en CI sur la page témoin — *vérif.* : journal de CI · P1 · Blocker · CI
- [ ] **SEO-002** · `noindex, nofollow` en meta et en `X-Robots-Tag` sur toutes les réponses, images et 404 comprises ; `robots.txt` autorise l'exploration ; aucun sitemap publié — *vérif.* : smoke test + test Playwright sur chaque route · P1 · Blocker · CI
- [ ] **SEC-001** · CSP de §9.2 en `Report-Only` dès P1, puis appliquée en P6 sans aucune violation sur les 15 routes et les états ouverts (menu, message) — *vérif.* : console Playwright, test dédié · P1 → P6 · Blocker · CI
- [ ] **SEC-004** · Actions épinglées par SHA, `permissions:` minimales, secrets seulement dans l'environnement `production` — *vérif.* : relecture des workflows · P1 · Must · studio
- [ ] **PERF-006** · Script Sharp (ADR-007, spec §11.3) branché sur `prebuild` : recadrage au point focal, largeurs et formats de `config.ts`, manifeste `images.json`, nettoyage des fichiers orphelins ; échec du build sur original manquant, trop petit, point focal invalide ou budget de poids dépassé ; cache actif en CI — *vérif.* : tests Vitest (fenêtre de recadrage) + PR de test avec un original trop petit et un fichier trop lourd, toutes deux rouges · P1 · Blocker · CI
- [ ] **FE-002** · Ordre des couches CUBE déclaré une fois ; Stylelint refuse les valeurs brutes dans la couche `blocks` et `!important` hors `reset`/`utilities` — *vérif.* : Stylelint en CI · P1 · Blocker · CI

## P2 — Contenu

- [ ] **FE-006** · Schémas Zod de §7 en place : build en échec sur contenu invalide ; `client` et `cost` refusés si `type: house` ; slugs réservés (`maisons`, `equipements-publics`, `rehabilitations`) refusés ; `homeOrder` unique — *vérif.* : tests Vitest avec fixtures invalides · P2 · Blocker · CI
- [ ] **TEST-002** · Lint de contenu : pas de `h1` dans un corps, pas de saut de niveau, pas de lien générique, pas de `mailto:`/`tel:`, longueurs de la copie respectées (titres ≤ 60, descriptions ≤ 155, résumés ≤ 100…) — *vérif.* : Vitest · P2 · Blocker · CI
- [ ] **FE-010** · Annexe A et schémas Zod alignés (mêmes noms de champs, mêmes contraintes) — *vérif.* : relecture croisée consignée dans la PR · P2 · Must · studio
- [ ] **SEC-006** · Aucune métadonnée EXIF/XMP/IPTC ni texte de prompt dans les images publiées ; aucun original dans `dist/` — *vérif.* : `exiftool -r dist/img` en CI + absence de `images/originals` dans `dist/` · P2 · Must · CI
- [ ] **A11Y-009** · Texte alternatif rédigé pour chaque image de projet (ce que montre l'image) ; images des tuiles décoratives ; plans et coupes avec `title` et légende — *vérif.* : schéma Zod (alt requis) + relecture · P2 · Must · studio

## P3 — Gabarits

- [ ] **FE-003** · Les 15 routes de la matrice §5 existent, prérendues, chacune avec son commentaire de matrice ; aucun JS sur Contact (hors message), TextPage et 404 — *vérif.* : test de build listant `dist/` + taille JS par page · P3 · Blocker · CI
- [ ] **FE-004** · Aucun texte éditorial en dur dans les composants : tout vient des collections — *vérif.* : règle de lint (chaînes françaises interdites dans `.astro` hors liste blanche) · P3 · Blocker · CI
- [ ] **FE-005** · Carte cliquable seulement si `hasPage` ; fiche technique sans champ absent ; crédit « Visuel généré par IA » sous chaque `render`, jamais sous un `drawing` ; précédent/suivant parmi les projets avec fiche — *vérif.* : tests Playwright · P3 · Blocker · CI
- [ ] **A11Y-003** · axe : 0 violation serious/critical sur chaque gabarit et état (menu ouvert, message ouvert, filtre actif, reduced-motion) — *vérif.* : Playwright + axe · P3 · Blocker · CI
- [ ] **A11Y-004** · Parcours clavier complet par composant : menu mobile (Échap, retour du focus), tuiles, filtres, galerie, navigation entre fiches, lien d'évitement ; focus jamais masqué par l'en-tête — *vérif.* : test manuel consigné + Playwright · P3 · Blocker · studio
- [ ] **A11Y-005** · Zoom 200 % et reflow 320 px sans perte ni défilement horizontal sur chaque gabarit, titres d'affirmation compris ; espacement du texte (1.4.12) — *vérif.* : test manuel consigné · P3 · Blocker · studio
- [ ] **PERF-001** · Budgets de §11.1 tenus par Lighthouse CI sur chaque gabarit (médiane de 3, mobile) — *vérif.* : `lighthouserc.json` · P3 · Blocker · CI
- [ ] **PERF-002** · Image LCP : `ResponsiveImage` en usage `hero`, `eager`, `fetchpriority="high"`, variante 720 AVIF ≤ 100 Ko, `sizes` exacts, dimensions déclarées — *vérif.* : Lighthouse + DevTools · P3 · Blocker · studio
- [ ] **PERF-003** · JS ≤ 12 Ko gz et CSS ≤ 22 Ko gz par page ; polices ≤ 60 Ko — *vérif.* : contrôle de taille en CI · P3 · Blocker · CI
- [ ] **ERR-001** · JavaScript désactivé : contenu complet, navigation et menu mobile utilisables, filtres fonctionnels, aucun élément caché par une classe d'animation — *vérif.* : Playwright `javaScriptEnabled: false` · P3 · Blocker · CI
- [ ] **SEO-001** · Titre, description, canonique absolue et Open Graph complets (image 1200 × 630 ≤ 300 Ko, `og:image:alt`) sur chaque page, conformes à l'onglet « Communs » de la copie — *vérif.* : test Vitest sur `dist/` · P3 · Must · CI
- [ ] **SEO-003** · JSON-LD valide (`WebSite`, `Organization` sans adresse ni téléphone, `BreadcrumbList` et `CreativeWork` sur les fiches) et conforme au contenu visible — *vérif.* : validateur Schema.org · P3 · Must · studio

## P4 — Interactions

- [ ] **FE-007** · `motion.ts` non chargé sous reduced-motion ; contenu visible sans JS ; avec Lenis, ancres, `Tab`, `Page Down`, `Début`/`Fin` et recherche dans la page défilent correctement — *vérif.* : Playwright (émulation reduced-motion, réseau) + test manuel · P4 · Blocker · CI
- [ ] **FE-008** · Aucun `mailto:` ni `tel:` dans `dist/` ; chaque coordonnée (contact, collectivités, pied de page) ouvre le message ; Échap ferme ; focus rendu au déclencheur ; lien « Découvrir Lemniscate » fonctionnel — *vérif.* : `grep` en CI + Playwright · P4 · Blocker · CI
- [ ] **A11Y-006** · `prefers-reduced-motion: reduce` respecté partout : pas d'apparition, pas de transition de page, pas de zoom au survol — *vérif.* : Playwright (émulation) · P4 · Blocker · CI
- [ ] **PERF-004** · `motion.ts` chargé après le LCP ; TBT ≤ 50 ms avec le mouvement actif ; aucune animation sur l'élément LCP ; animations en `transform`/`opacity` seulement — *vérif.* : Lighthouse CI + relecture · P4 · Blocker · CI
- [ ] **FE-011** · View Transitions natives entre documents actives là où elles sont prises en charge, sans JS, coupées sous reduced-motion — *vérif.* : test manuel Chrome et Safari · P4 · Should · studio

## P6 — Durcissement

- [ ] **SEC-002** · Audit des dépendances sans vulnérabilité haute ou critique ; Dependabot actif — *vérif.* : `npm audit` en CI · P6 · Blocker · CI
- [ ] **SEC-003** · Note A ou mieux au scanner d'en-têtes (Mozilla Observatory ou équivalent) — *vérif.* : rapport archivé · P6 · Blocker · studio
- [ ] **SEC-005** · Clés de l'hébergeur limitées à la zone, rangées seulement dans l'environnement `production`, date de rotation notée ; MFA sur le compte hébergeur — *vérif.* : relecture · P6 · Must · studio
- [ ] **A11Y-007** · Parcours de §10.5 validés avec NVDA + Firefox, VoiceOver macOS + Safari, VoiceOver iOS — *vérif.* : compte rendu dans `docs/evidence/lecteurs-ecran.md` · P6 · Blocker · studio
- [ ] **A11Y-008** · Auto-évaluation RGAA sur l'échantillon de §10.6 ; page `/accessibilite/` complétée (taux, date, environnement de test) sans crochet restant — *vérif.* : `docs/evidence/rgaa.md` + grep `[` sur la page · P6 · Blocker · studio
- [ ] **PERF-005** · Revue WebPageTest depuis l'UE, profil mobile moyen, sur accueil, liste et une fiche : rien avant le LCP qui n'y ait sa place — *vérif.* : rapports archivés · P6 · Should · studio
- [ ] **ERR-002** · Retour arrière répété une fois (redéploiement d'un artefact précédent) ; durée notée — *vérif.* : compte rendu · P6 · Must · studio

## P7 — Mise en ligne (Go/No-Go)

Tous les Blockers ci-dessus sont verts, puis :

- [ ] Déploiement final depuis `main`, smoke tests verts (statuts, en-têtes, `noindex`, 404).
- [ ] `noindex` vérifié en production sur 5 URL au hasard (meta + en-tête).
- [ ] Aucun crochet `[…]` restant dans les pages publiées (mentions légales : hébergeur réel du prototype renseigné).
- [ ] Mention du projet d'étude visible dans le pied de page de chaque page.
- [ ] **SEO-004** · Aperçu correct dans l'inspecteur de publications LinkedIn pour l'accueil et une fiche — *vérif.* : captures archivées · P7 · Must · studio
- [ ] CSP appliquée (plus de `Report-Only`), console sans violation.
- [ ] Facturation de l'hébergeur et alerte à 10 € configurées.

## P8 — Étude de cas et suivi

- [ ] **OPS-004** · Vidéo de navigation (1080p, ≤ 25 Mo, MP4 H.264), captures Lighthouse (avec la mention « noindex volontaire »), annexe A mise en forme pour l'étude de cas — *vérif.* : fichiers livrés · P8 · Must · studio
- [ ] **OPS-003** · Sonde de disponibilité externe toutes les 15 min ; revue semestrielle planifiée tant que le prototype reste en ligne — *vérif.* : capture de la sonde, entrée de calendrier · P8 · Should · studio

## Définition de « terminé »

Voir spec §17.
