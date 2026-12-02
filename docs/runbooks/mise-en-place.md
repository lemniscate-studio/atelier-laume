# Runbook — mise en place de l'hébergement (Bunny.net)

Version 0.1 · 2 décembre 2026 · ADR-002, spec §6.2, §9.2, §9.5, §13 · durée visée : 1 h

Site : `https://atelier-laume.lemniscate.studio` (fixé dans `astro.config.mjs`, H1).

## 1. Compte

- Compte Bunny.net au nom du studio, MFA activée, alerte de facturation à 10 € (spec §13.5).

## 2. Zone de stockage

1. *Storage → Add Storage Zone* : nom `atelier-laume`, région principale en Europe (Falkenstein), sans réplication.
2. *FTP & API Access* : relever le **hostname** (ex. `storage.bunnycdn.com` ; il dépend de la région) et le **mot de passe** (clé d'écriture limitée à cette zone).
3. *Error handling* : page 404 personnalisée → `/404.html` **[vérifier le libellé à date]**.
4. Vérifier que `index.html` est servi pour un répertoire (`/agence/` → `/agence/index.html`) : les smoke tests du déploiement échouent sinon.

## 3. Pull Zone (CDN)

1. *CDN → Add Pull Zone* : nom `atelier-laume`, origine **Storage Zone** `atelier-laume`, palier Standard, zones de tarification **Europe** seulement.
2. *General → Hostnames* : ajouter `atelier-laume.lemniscate.studio`, puis, une fois le DNS propagé, **Free SSL** et **Force SSL**.
3. *Caching → General* : compression **Brotli** activée.
4. Relever l'**ID** de la Pull Zone (dans l'URL du tableau de bord).

## 4. DNS (zone `lemniscate.studio`)

```
atelier-laume  CNAME  atelier-laume.b-cdn.net.
```

Rien d'autre ne change dans la zone (ADR-002).

## 5. Edge Rules (Pull Zone → Edge Rules)

| Règle | Condition | Actions |
|---|---|---|
| En-têtes de sécurité | *Request URL* correspond à `*` | *Set Response Header*, une action par en-tête de spec §9.2 (liste ci-dessous) |
| Fichiers hachés | *Request URL* correspond à `*/_astro/*` ou `*/img/*` | *Set Response Header* `Cache-Control: public, max-age=31536000, immutable` |
| HTML | *Request URL* correspond à `*/` ou `*.html` | *Set Response Header* `Cache-Control: public, max-age=0, must-revalidate` ; *Override Cache Time* : 1 an (le cache CDN vit jusqu'à la purge) |
| 404 | *Status Code* = 404 | *Set Response Header* `Cache-Control: public, max-age=60` |
| Icônes, robots | *Request URL* correspond à `*/favicon.*`, `*/apple-touch-icon.png` ou `*/robots.txt` | *Set Response Header* `Cache-Control: public, max-age=3600` |

En-têtes (spec §9.2) :

```
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
X-Frame-Options: DENY
X-Robots-Tag: noindex, nofollow
Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; object-src 'none'; upgrade-insecure-requests
```

En P6 (SEC-001), renommer le dernier en `Content-Security-Policy` : même valeur.

## 6. GitHub

### Environnement `production`

*Settings → Environments → New environment* `production` :

- **Required reviewers** : le studio (approbation manuelle de chaque déploiement, spec §13.1) ;
- **Deployment branches** : `main` seulement.

| Type | Nom | Valeur |
|---|---|---|
| Variable | `BUNNY_STORAGE_ZONE` | `atelier-laume` |
| Variable | `BUNNY_STORAGE_HOST` | hostname relevé en 2.2, ex. `storage.bunnycdn.com` |
| Variable | `BUNNY_PULL_ZONE_ID` | ID relevé en 3.4 |
| Secret | `BUNNY_STORAGE_PASSWORD` | mot de passe de la zone de stockage (2.2) |
| Secret | `BUNNY_API_KEY` | *Account → API* : clé API du compte (purge) |

La clé API du compte n'est pas limitée à une zone : c'est la clé la plus sensible. Rotation annuelle (spec §9.5) et à tout départ d'un accès.

### Branche `main`

*Settings → Rules → Rulesets* : PR obligatoire, check `ci` requis, pas de push forcé.

## 7. Premier déploiement et contrôle

1. Fusionner une PR sur `main` : le job `ci` passe, le job `deploy` attend l'approbation, puis envoie `dist/`, purge le cache et lance `scripts/smoke.sh`.
2. Vérifier à la main : en-têtes (`curl -I`), page 404, partage dans l'inspecteur de publications LinkedIn (Open Graph).
3. Retour arrière : relancer le job `deploy` d'un run antérieur (artefact `dist` conservé 30 jours), ou `git revert` puis push.
