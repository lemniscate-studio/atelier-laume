# Fiches projet — copie

Copie des 15 fiches du site, une par fichier, dans l'ordre de la liste des projets (du plus récent au plus ancien). Chaque fichier donne l'en-tête, la fiche technique, le texte principal, les images retenues avec leur légende, et le frontmatter prêt à saisir dans `src/content/projects/`.

Source : document *Copie du site — Atelier Laume*, onglet Fiches projet et ses sous-onglets. En cas d'écart, le document fait foi pour les textes.

| # | Fiche | Commune | Type | Année | Page | Accueil | Images |
|---|---|---|---|---|---|---|---|
| 1 | [Crèche des Vernes](creche-des-vernes.md) | Faverges-Seythenex (74) | Équipement public | 2025 | oui | 3 | 7 |
| 2 | [Restaurant scolaire d'Aillon](restaurant-scolaire-d-aillon.md) | Aillon-le-Jeune (73) | Équipement public | 2024 | non | — | 1 |
| 3 | [Maison des Déserts](maison-des-deserts.md) | Les Déserts (73) | Maison | 2024 | oui | 6 | 6 |
| 4 | [Maison sur le coteau](maison-sur-le-coteau.md) | Saint-Jean-d'Arvey (73) | Maison | 2023 | oui | 2 | 7 |
| 5 | [Ateliers municipaux de Beaufort](ateliers-municipaux-de-beaufort.md) | Beaufort (73) | Équipement public | 2022 | non | — | 1 |
| 6 | [L'ancienne école de Bellecombe](ancienne-ecole-de-bellecombe.md) | Bellecombe-en-Bauges (73) | Réhabilitation | 2022 | non | — | 1 |
| 7 | [École de Saint-Pierre](ecole-de-saint-pierre.md) | Saint-Pierre-d'Entremont (73) | Équipement public | 2021 | oui | 1 | 7 |
| 8 | [Maison en pente](maison-en-pente.md) | Talloires-Montmin (74) | Maison | 2021 | non | — | 1 |
| 9 | [Grange de Hauteluce](grange-de-hauteluce.md) | Hauteluce (73) | Réhabilitation | 2020 | oui | 4 | 7 |
| 10 | [Maison des Aravis](maison-des-aravis.md) | Le Grand-Bornand (74) | Maison | 2020 | non | — | 1 |
| 11 | [Salle polyvalente des Bauges](salle-polyvalente-des-bauges.md) | Le Châtelard (73) | Équipement public | 2019 | oui | 5 | 5 |
| 12 | [Chalet d'alpage](chalet-d-alpage.md) | Crest-Voland (73) | Réhabilitation | 2019 | non | — | 1 |
| 13 | [Médiathèque d'Ugine](mediatheque-d-ugine.md) | Ugine (73) | Équipement public | 2018 | non | — | 1 |
| 14 | [Maison au verger](maison-au-verger.md) | Thônes (74) | Maison | 2017 | non | — | 1 |
| 15 | [Maison et atelier](maison-et-atelier.md) | Arith (73) | Maison | 2016 | non | — | 1 |

Six fiches complètes (celles de l'accueil) et neuf fiches allégées. 48 images au total. Les images écartées au tri ne sont pas remplacées ; leur numéro reste libre dans les noms de fichiers.

## Écarts avec la spec v0.1 (reportés)

La copie et les images ont évolué depuis la spec v0.1. Points reportés dans [`spec.md`](../spec.md), l'[annexe A](../annexe-a-modele-cms.md) et le modèle (`src/lib/schemas.ts`) :

1. **Fiches avec page** : 6 (`hasPage: true` pour les six projets de l'accueil) au lieu de 2 (§6, §7.1).
2. **Champ `structure`** : la fiche technique affiche « Structure » (système constructif et essences), absent de `facts` (§7.1.1). À ajouter au modèle, ≤ 160 car.
3. **Champ `mission`** : plus affiché ; reste facultatif dans le modèle.
4. **Corps de fiche** : un seul texte de 5 paragraphes, sans intertitre, au lieu de 2–3 paragraphes ; la section « Le bois et la construction » (`wood`) n'est pas utilisée.
5. **`programme` ≤ 90 car.** : celui des Ateliers municipaux de Beaufort dépasse (fiche allégée). Limite relevée à 120.
6. **Image principale ≥ 2400 px** : exception pour la Salle polyvalente des Bauges (1792 px de large), sans image secondaire.
7. **Galerie 4–10 entrées** : respecté (4 à 5 images par fiche complète).
8. **Surface de Maison et atelier** : 240 m² dans le modèle (nombre), affichée « 150 m² de maison et 90 m² d'atelier ».
