# ADR-001 — Site statique, contenu en collections typées

Statut : proposé · 29 novembre 2026

## Contexte

Le prototype de l'Atelier Laume sert une étude de cas. Le périmètre retenu exclut le déploiement d'un CMS, mais l'étude de cas doit montrer la modélisation de contenu d'un vrai projet (collections, champs, contraintes). La stack par défaut du studio prévoit Astro + Payload en monorepo.

## Décision

- Astro 7 en `output: 'static'`, application unique, sans adaptateur ni serveur.
- Contenu dans des **content collections** Astro (chargeurs `glob` et `file`), validées par des schémas Zod qui reprennent **les mêmes noms de champs et les mêmes contraintes** que le modèle Payload décrit dans l'annexe A.
- Pas de monorepo, pas de paquet de jetons séparé : `tokens.css` vit dans `src/styles/`.

## Conséquences

- Zéro coût d'hébergement serveur, zéro surface d'attaque côté CMS, aucune dépendance au réveil d'un conteneur.
- L'annexe A et les schémas Zod restent alignés par convention : toute modification de champ se fait dans les deux (vérifié à la relecture, pas par un test automatique).
- Passer à Payload revient à remplacer la source des collections (live collections ou fetch au build), sans toucher aux gabarits ni aux composants.
- Modifier un texte demande un commit : acceptable pour un prototype maintenu par le studio.

## Alternatives écartées

- **Payload déployé** : hors périmètre, coût et exploitation sans bénéfice pour un prototype.
- **Contenu en dur dans les composants** : rapide, mais perd la modélisation qui fait l'intérêt de l'étude de cas, et mélange copie et code.
- **CMS Git (fichiers + interface d'édition)** : ajoute un outil sans servir l'objectif.
