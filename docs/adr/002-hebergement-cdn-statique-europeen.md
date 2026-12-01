# ADR-002 — Hébergement sur un CDN statique européen

Statut : proposé · 29 novembre 2026

## Contexte

Le site est entièrement statique. Le brief de l'agence demande un hébergement en France ou en Europe ; le prototype doit servir des en-têtes de sécurité stricts, un `X-Robots-Tag` sur toutes les réponses et une page 404 personnalisée, et être déployé depuis GitHub Actions.

## Critères

| Critère | Exigence |
|---|---|
| Localisation | société et stockage dans l'UE |
| En-têtes | en-têtes de réponse personnalisés sur toutes les URL (CSP, HSTS, `X-Robots-Tag`, cache) |
| Statique | `index.html` servi pour les répertoires, page 404 personnalisée avec statut 404 |
| Réseau | HTTP/2 ou HTTP/3, Brotli, TLS 1.3, certificat automatique sur un sous-domaine |
| Déploiement | upload par API ou CLI, purge par API, clés limitées à une zone |
| Coût | quelques euros par mois au plus |

## Décision

Stockage statique + CDN d'un fournisseur européen. Option recommandée : **Bunny.net** (Storage + Pull Zone, société slovène), qui coche les critères pour ≈ 1 € par mois. Alternative équivalente : **Scaleway** (Object Storage en site web + Edge Services, France). Le choix final se fait en P0 (T-P0-05) après vérification des critères **[vérifier fonctionnalités et tarifs à date]**.

## Conséquences

- Les règles d'en-têtes et de cache se configurent dans l'interface du CDN, documentées dans `docs/runbooks/mise-en-place.md` et contrôlées par les smoke tests du déploiement.
- Le domaine et ses boîtes mail (dans la simulation : OVH) ne sont pas touchés : seul un CNAME pointe vers le CDN.

## Alternatives écartées

- **Hébergement mutualisé de l'agence (OVH)** : en-têtes et cache moins maîtrisés, performance inférieure, aucun intérêt pour un site statique.
- **Plateformes américaines (Netlify, Vercel, Cloudflare Pages)** : excellentes techniquement, mais hors de la préférence européenne du brief.
