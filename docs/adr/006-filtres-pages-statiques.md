# ADR-006 — Filtres de projets en pages statiques

Statut : proposé · 29 novembre 2026

## Contexte

La liste des projets se filtre par type (Tous, Équipements publics, Maisons, Réhabilitations). La tuile « Votre commune » de l'accueil doit mener à la liste déjà filtrée sur les équipements publics, et un lien filtré doit pouvoir être envoyé à une commune.

## Décision

- Trois pages prérendues en plus de `/projets/` : `/projets/equipements-publics/`, `/projets/maisons/`, `/projets/rehabilitations/` (`src/pages/projets/[filter].astro`).
- Les filtres sont des **liens** dans un `nav` étiqueté, avec `aria-current="page"` sur le filtre actif et le nombre de projets dans le libellé.
- **Zéro JavaScript** ; les View Transitions natives (ADR-004) adoucissent le passage d'un filtre à l'autre.
- Un test Vitest refuse un slug de projet égal à un slug de filtre.

## Conséquences

- Fonctionne sans JS, URL partageables, historique du navigateur naturel.
- Trois pages de plus au build, négligeable (15 projets).
- Le défilement revient en haut de page à chaque filtre : acceptable avec une liste courte.

## Alternatives écartées

- **Filtrage en JS avec `?type=`** : demande du JS, et sans JS le lien filtré affiche tous les projets, ce qui est trompeur.
- **Boutons radio + JS** : inopérants sans JS.
