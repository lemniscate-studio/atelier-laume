# ADR-003 — Prototype public non indexé

Statut : proposé · 29 novembre 2026

## Contexte

L'Atelier Laume est fictif, mais situé à Chambéry avec une adresse, un téléphone et des projets dans de vraies communes. Indexé, le prototype pourrait apparaître dans des recherches locales comme une vraie agence. Il doit pourtant rester public pour l'étude de cas et se partager correctement (aperçus LinkedIn).

## Décision

- `noindex, nofollow` en balise meta **et** en en-tête `X-Robots-Tag` sur toutes les réponses, y compris les images.
- `robots.txt` **autorise** l'exploration : un robot bloqué ne lit pas le `noindex`.
- Pas de sitemap, pas d'inscription à Search Console.
- Métadonnées et Open Graph complets (les robots d'aperçu des réseaux ignorent `noindex`).
- Données structurées sans adresse ni téléphone.
- Lighthouse CI : audit `is-crawlable` désactivé, toutes les autres assertions SEO maintenues.

## Conséquences

- Le travail SEO reste démontrable (métadonnées, canoniques, JSON-LD) sans exposer l'entreprise fictive dans les résultats.
- Le score SEO affiché dans les captures de l'étude de cas doit préciser que `noindex` est volontaire.

## Alternatives écartées

- **Site protégé par mot de passe** : empêche le partage et l'aperçu LinkedIn.
- **`robots.txt` en `Disallow: /`** : n'empêche pas l'indexation d'URL connues par des liens externes.
