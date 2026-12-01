# ADR-007 — Script Sharp de recadrage et d'optimisation des images au build

Statut : proposé · 29 novembre 2026

## Contexte

Dans un vrai projet, les variantes d'images seraient produites par le CMS à l'upload (annexe A). Le prototype n'a pas de CMS (ADR-001) : il faut un autre endroit pour recadrer chaque visuel selon son usage (couverture, carte, tuile, portrait, Open Graph) et produire des fichiers légers. Le site est dominé par l'image : c'est le premier levier des budgets de performance.

## Décision

- Un script Node, `scripts/images/build-images.ts`, qui utilise **Sharp**, lancé automatiquement avant chaque build par le script npm `prebuild`.
- Il lit les originaux dans `images/originals/`, recadre chaque image au ratio de chaque usage **autour d'un point focal** déclaré dans le contenu, produit les largeurs et formats définis dans `scripts/images/config.ts` (AVIF et WebP ; JPEG pour l'Open Graph), supprime toutes les métadonnées, et écrit les fichiers dans `public/img/` avec un hash de contenu dans le nom.
- Il écrit un manifeste `src/generated/images.json` (dimensions, `srcset` par format, couleur dominante) que lit le composant `ResponsiveImage.astro`.
- Le traitement d'images d'Astro (`astro:assets`) n'est **pas** utilisé pour les visuels : une seule chaîne, un seul réglage de qualité.
- Cache par empreinte (original + configuration) : seules les images nouvelles ou modifiées sont retraitées, en local comme en CI.
- Le script fait échouer le build si un original manque, s'il est trop petit pour l'usage demandé, si un point focal est invalide ou si une variante dépasse son budget de poids.

## Conséquences

- Un recadrage se règle dans le contenu (`focus`), pas dans un logiciel d'image : 15 couvertures × 4 usages ne demandent qu'un original chacune.
- Les ratios, largeurs, qualités et `sizes` vivent dans un seul fichier, ajusté sur les maquettes.
- Le build dépend de Sharp (binaire natif) : version épinglée, même version de Node en local et en CI.
- Premier build plus long (≈ 37 originaux × 5 usages au plus) ; les suivants ne retraitent que les changements.
- Migration vers Payload : la même configuration d'usages devient les tailles d'images de la collection `media` ; les composants ne changent pas s'ils lisent un manifeste de même forme.

- Révision (maquettes, 1er décembre 2026) : les emplacements du collage et des images plein cadre ont des ratios variables. Le script fournit l'original redimensionné (ou un ratio de base) et une variante portrait `tall` (1:2) servie par `<source media="(orientation: portrait)">` ; le cadrage final se fait en CSS autour du point focal, publié dans `src/generated/images.css` (pas d'attribut `style`, CSP).

## Alternatives écartées

- **`astro:assets` (`<Picture>`) seul** : recadrage au ratio possible, mais sans point focal par image ni contrôle fin des noms, du cache et des budgets par usage.
- **Recadrage manuel avant commit** : un fichier par usage et par image, aucune garantie de poids, erreurs à chaque nouvelle image.
- **Service d'images à la volée (CDN)** : ajoute un tiers, un coût et des URL dynamiques, pour un site entièrement statique.
