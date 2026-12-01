# AGENTS.md — Atelier Laume (prototype)

Avant toute modification, lire `docs/README.md`, puis la section de `docs/spec.md` concernée et les ADR cités.

## Règles

- Site 100 % statique (`output: 'static'`) ; aucune route à la demande, aucun framework JS (ADR-001, ADR-004).
- Tous les textes viennent des content collections (`src/content/`), jamais en dur dans les composants (FE-004).
- Aucun lien `mailto:` ni `tel:` (ADR-005).
- Images : originaux dans `images/originals/`, traités par le script Sharp (`npm run images`, lancé par `prebuild`) ; afficher toute image par `ResponsiveImage` ; ne jamais utiliser `astro:assets` pour les visuels ni committer `public/img/` ou `src/generated/` (ADR-007).
- `noindex` sur toutes les réponses ; ne jamais ajouter de sitemap (ADR-003).
- Chaque fichier de `src/pages/` commence par un commentaire reprenant sa ligne de la matrice des routes (spec §5).
- Chaque script de `src/scripts/` indique son budget en commentaire d'en-tête ; total ≤ 12 Ko gz par page.
- CSS : CUBE sur couches, jetons Utopia seulement ; aucune valeur brute dans la couche `blocks`.
- Quand une décision change, mettre à jour la spec et l'ADR dans la même PR.

## Gates bloquantes (CI)

`check` · `lint` (ESLint, Stylelint, html-validate) · `test` (Vitest : schémas, lint de contenu, slugs réservés) · `test:e2e` (Playwright + axe : 0 serious/critical) · `lhci` (budgets de spec §11.1) · `links` (0 lien interne cassé) · tailles JS/CSS · `npm audit` sans faille haute ou critique.

## Commandes

`npm run images` · `npm run dev` · `npm run build` · `npm run preview` · `npm run check` · `npm run lint` · `npm test` · `npm run test:e2e` · `npm run lhci` · `npm run links`
