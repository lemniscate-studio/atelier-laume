# Atelier Laume — Documentation technique du prototype

Version 0.1 · 29 novembre 2026 · statut : brouillon

Prototype statique du site de l'Atelier Laume, client fictif d'une étude de cas : Astro 7 sans framework JS, contenu en collections typées qui reproduisent un modèle Payload, images recadrées et optimisées par un script Sharp au build, hébergé sur un CDN européen, public mais non indexé. Cibles : WCAG 2.2 AA, Lighthouse mobile 100 sur chaque gabarit (Performance ≥ 98 sur les gabarits à image), ≤ 12 Ko de JavaScript par page, fonctionnement complet sans JavaScript.

## Contenu

| Fichier | Contenu |
|---|---|
| [`spec.md`](spec.md) | spécification complète : périmètre, hypothèses, matrice des routes, modèle de contenu, front-end, sécurité, accessibilité, performance, SEO, exploitation, tests, structure du dépôt, risques |
| [`adr/`](adr/) | sept décisions d'architecture |
| [`runbooks/mise-en-place.md`](runbooks/mise-en-place.md) | hébergement Bunny.net, DNS, en-têtes, cache, variables et secrets GitHub |
| [`roadmap.md`](roadmap.md) | 39 tâches ordonnées, chemin critique, jalons M1 à M6 |
| [`checklists.md`](checklists.md) | exigences vérifiables par phase, Go/No-Go |
| [`annexe-a-modele-cms.md`](annexe-a-modele-cms.md) | modèle de contenu cible sous Payload (non déployé), pour l'étude de cas |
| [`Pages légales.md`](Pages%20légales.md) | copie des mentions légales, de la confidentialité et de la déclaration d'accessibilité (éditeur réel : Lemniscate) |
| [`fiches-projet/`](fiches-projet/) | copie des 15 fiches projet : fiche technique, texte, images retenues, frontmatter prêt à saisir, écarts avec la spec |

## Décisions

| ADR | Décision |
|---|---|
| [001](adr/001-site-statique-collections-typees.md) | Site statique, contenu en content collections calquées sur le modèle Payload |
| [002](adr/002-hebergement-cdn-statique-europeen.md) | Stockage statique + CDN européen (Bunny recommandé, Scaleway en alternative) |
| [003](adr/003-prototype-public-non-indexe.md) | Prototype public, `noindex` partout, Open Graph complet |
| [004](adr/004-mouvement-amelioration-progressive.md) | Défilement doux et apparitions en amélioration progressive, coupés sous « réduire les animations » |
| [005](adr/005-coordonnees-inactives-message.md) | Aucun `mailto:`/`tel:` ; un clic sur une coordonnée ouvre le message du prototype |
| [006](adr/006-filtres-pages-statiques.md) | Filtres de projets en pages statiques, zéro JavaScript |
| [007](adr/007-script-sharp-images-au-build.md) | Script Sharp lancé avant chaque build : recadrage au point focal, variantes AVIF/WebP, budgets de poids |

## À trancher avant de commencer

1. ~~Sous-domaine et compte d'hébergement~~ : `atelier-laume.lemniscate.studio` sur Bunny.net (ADR-002, [runbook](runbooks/mise-en-place.md)).
2. Licence de Cabinet Grotesk pour l'auto-hébergement (T-P0-03).
3. Trois points de copie encore ouverts : phrase d'accompagnement de l'accueil, propositions pour le pied de page, version du statement de l'agence.

## Sources

Les textes viennent des documents *Brief client*, *Arborescence* et *Copie du site — Atelier Laume*. En cas d'écart entre la spec et la copie, la copie fait foi pour les textes, la spec pour le comportement.
