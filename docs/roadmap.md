# Atelier Laume — Feuille de route d'implémentation

Phases P0 à P8 de la spec (§14) ; P5 (contenu) est fusionnée dans P2. Une tâche = une PR, idéalement ≤ 1 jour. Acceptation = les items de checklist cités + la Définition de « terminé » (spec §17). Tout le travail est fait par le studio ; il n'y a pas de client réel, donc pas de dépendance externe hors outils.

## Chemin critique

```mermaid
flowchart LR
  A[P0 Utopia + contrastes + police] --> B[P1 Dépôt + gates CI]
  B --> C[P1 Hébergement + squelette en ligne M1]
  B --> S[P1 Script Sharp des images]
  S --> E
  C --> D[P2 Schémas + contenu]
  D --> E[P2 Images intégrées]
  E --> F[P3 Accueil, tranche complète M2]
  F --> G[P3 Autres gabarits M3]
  G --> H[P4 Mouvement + message]
  H --> I[P6 Durcissement M4]
  I --> J[P7 Mise en ligne M5]
  J --> K[P8 Étude de cas M6]
  P0img[P0 Fiches de référence des bâtiments] --> IMG[Génération des images IA, en parallèle de P1–P2]
  IMG --> E
```

La production des images (hors code) est la tâche la plus longue et la plus incertaine : elle démarre en P0 et court en parallèle de P1–P2. Les gabarits peuvent avancer avec des images provisoires de même ratio, mais les budgets de performance ne sont validés qu'avec les images définitives (T-P2-04).

## Jalons

| Jalon | Démonstration |
|---|---|
| M1 | page témoin en ligne sur le sous-domaine, en-têtes et `noindex` vérifiés, CI rouge sur une PR fautive |
| M2 | accueil complet (contenu, images, SEO, a11y) vert sur toutes les gates |
| M3 | toutes les routes de la matrice en ligne, vertes |
| M4 | CSP appliquée, audit RGAA et lecteurs d'écran passés |
| M5 | Go/No-Go validé, version finale en ligne |
| M6 | vidéo, captures et modèle CMS prêts pour l'étude de cas |

## P0 — Entrées de design

| ID | Tâche | Dépend de | Acceptation |
|---|---|---|---|
| T-P0-01 | Arrêter la configuration Utopia sur les maquettes et la consigner (spec §8.4) | maquettes | A11Y-001 |
| T-P0-02 | Valider la table de contrastes (fonds clair et brun, texte sur image, focus) | T-P0-01 | A11Y-002 |
| T-P0-03 | Vérifier la licence de Cabinet Grotesk, préparer les WOFF2 (sous-ensemble latin) | — | FE-001 |
| T-P0-04 | Rédiger une fiche de référence par bâtiment et la liste des images (gabarit, ratio, alt prévu) | — | FE-009 |
| T-P0-05 | Choisir l'hébergeur selon ADR-002 et fixer le sous-domaine (questions §2.2) | — | INFRA-001 (prérequis) |

## P1 — Fondations

| ID | Tâche | Dépend de | Acceptation |
|---|---|---|---|
| T-P1-01 | Initialiser le dépôt : Astro 7 `output: 'static'`, TypeScript strict, alias `@/`, ESLint, Stylelint, Prettier, `AGENTS.md` | — | spec §13b |
| T-P1-02 | Mettre en place le harnais de tests : Vitest, Playwright + axe, Lighthouse CI, lychee, html-validate | T-P1-01 | TEST-001 |
| T-P1-03 | Écrire le workflow `ci` avec toutes les gates sur une page témoin | T-P1-02 | OPS-001, SEC-004 |
| T-P1-04 | Créer la zone de stockage et le CDN : en-têtes §9.2, cache §6.2, 404, DNS, TLS ; rédiger le runbook « mise en place » | T-P0-05 | INFRA-001…004, SEO-002, SEC-001 (Report-Only) |
| T-P1-05 | Écrire le workflow `deploy` (upload différentiel, purge, smoke tests) ; mettre la page témoin en ligne (**M1**) | T-P1-03, T-P1-04 | OPS-001, INFRA-002, INFRA-003 |
| T-P1-06 | Produire `tokens.css` (Utopia, palette, thèmes clair et brun) et les couches CUBE : reset, global, compositions, utilitaires | T-P0-01, T-P0-02 | FE-002 |
| T-P1-07 | Brancher Cabinet Grotesk par la Fonts API (préchargement, repli à métriques ajustées) | T-P0-03, T-P1-06 | PERF-003 (polices) |
| T-P1-08 | Écrire le script Sharp (`scripts/images/`) : configuration des usages, recadrage au point focal, variantes AVIF/WebP/JPEG, manifeste, nettoyage, budgets, cache ; composant `ResponsiveImage` ; brancher `prebuild` et le cache CI | T-P1-01, T-P1-03 | PERF-006, SEC-006 |

## P2 — Contenu

| ID | Tâche | Dépend de | Acceptation |
|---|---|---|---|
| T-P2-01 | Écrire les schémas Zod des collections et singletons (§7), avec tests sur fixtures invalides | T-P1-01 | FE-006 |
| T-P2-02 | Écrire le lint de contenu (titres, liens, `mailto:`/`tel:`, longueurs) | T-P2-01 | TEST-002 |
| T-P2-03 | Saisir le contenu depuis la copie : 15 projets, 2 fiches complètes, équipe, offre, singletons, pages légales | T-P2-01 | FE-006, TEST-002 |
| T-P2-04 | Déposer les originaux définitifs dans `images/originals/`, renseigner alt et points focaux, vérifier chaque recadrage par usage | T-P2-03, T-P1-08, images | SEC-006, A11Y-009, PERF-006 |
| T-P2-05 | Dessiner les plans et coupes des deux fiches en SVG optimisé | T-P0-04 | A11Y-009 |
| T-P2-06 | Rédiger l'annexe A (modèle Payload) alignée sur les schémas | T-P2-01 | FE-010 |

## P3 — Gabarits (tranches verticales)

| ID | Tâche | Dépend de | Acceptation |
|---|---|---|---|
| T-P3-01 | `BaseLayout` : head, constructeurs SEO et JSON-LD, Open Graph, lien d'évitement, landmarks | T-P1-06 | SEO-001, SEO-003 |
| T-P3-02 | Coque : en-tête, menu mobile en `<dialog>`, pied de page (mention d'étude, coordonnées en boutons) | T-P3-01 | A11Y-004, ERR-001 |
| T-P3-03 | Accueil complet : ouverture, projets choisis, approche, repères, tuiles (**M2**) | T-P3-02, T-P2-04 | PERF-001, PERF-002, A11Y-003, A11Y-005 |
| T-P3-04 | Liste des projets et trois pages filtrées (ADR-006) | T-P3-02 | FE-005, FE-003 |
| T-P3-05 | Fiche projet : en-tête, fiche technique, le projet, le bois, galerie, navigation, fil d'Ariane | T-P3-02, T-P2-05 | FE-005, PERF-002 |
| T-P3-06 | Page Agence : statement, équipe en portraits, lien « Nous rejoindre » | T-P3-02 | A11Y-003 |
| T-P3-07 | Page Contact : coordonnées, « Avant de nous écrire » (ancre), collectivités | T-P3-02 | A11Y-003 |
| T-P3-08 | Gabarit texte : nous rejoindre (état vide compris), trois pages légales, 404 (**M3**) | T-P3-02 | FE-003, FE-004, ERR-001 |

## P4 — Interactions

| ID | Tâche | Dépend de | Acceptation |
|---|---|---|---|
| T-P4-01 | `motion.ts` : Lenis, apparitions, chargement conditionnel ; tests clavier et reduced-motion | T-P3-03 | FE-007, A11Y-006, PERF-004 |
| T-P4-02 | Message du prototype : `<dialog>` partagé, *invoker commands*, complément `study-dialog.ts`, lint `mailto:`/`tel:` | T-P3-07 | FE-008 |
| T-P4-03 | View Transitions natives et effets de survol en CSS, coupés sous reduced-motion | T-P4-01 | FE-011, A11Y-006 |

## P6 — Durcissement

| ID | Tâche | Dépend de | Acceptation |
|---|---|---|---|
| T-P6-01 | Passer la CSP de `Report-Only` à appliquée ; corriger les violations | M3 | SEC-001 |
| T-P6-02 | Audit des dépendances, scanner d'en-têtes, revue des clés et de la MFA | M3 | SEC-002, SEC-003, SEC-005 |
| T-P6-03 | Lecteurs d'écran, auto-évaluation RGAA, page `/accessibilite/` complétée (**M4**) | T-P4-02 | A11Y-007, A11Y-008 |
| T-P6-04 | Revue WebPageTest et réglage de la compression des images | M3 | PERF-005 |
| T-P6-05 | Répéter un retour arrière | T-P1-05 | ERR-002 |

## P7 — Mise en ligne

| ID | Tâche | Dépend de | Acceptation |
|---|---|---|---|
| T-P7-01 | Dérouler le Go/No-Go, déployer la version finale, vérifier en production (**M5**) | P6 | Go/No-Go, SEO-004 |

## P8 — Étude de cas et suivi

| ID | Tâche | Dépend de | Acceptation |
|---|---|---|---|
| T-P8-01 | Enregistrer la vidéo de navigation (1080p, ≤ 25 Mo) et les captures Lighthouse | T-P7-01 | OPS-004 |
| T-P8-02 | Mettre en forme l'annexe A pour l'étude de cas (schéma des collections, extraits) (**M6**) | T-P2-06 | OPS-004 |
| T-P8-03 | Activer la sonde de disponibilité et planifier la revue semestrielle | T-P7-01 | OPS-003 |

## Entrées à préparer (studio)

| Entrée | Nécessaire pour | Si en retard |
|---|---|---|
| Maquettes validées (accueil, liste, fiche, agence, contact) | T-P0-01, T-P3-03 | gabarits construits sur des maquettes mouvantes : reprises |
| Images IA définitives (≈ 37) | T-P2-04, budgets PERF-001/002 | gabarits sur images provisoires ; budgets validés en retard |
| Réponses aux questions ouvertes (spec §2.2) | T-P2-03, T-P1-04 | contenu ou DNS à reprendre |
| Compte d'hébergement | T-P1-04 | M1 décalé |
