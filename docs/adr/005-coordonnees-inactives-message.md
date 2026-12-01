# ADR-005 — Coordonnées inactives et message du prototype

Statut : proposé · 29 novembre 2026

## Contexte

Le site n'a pas de formulaire (décision de la copie). Les coordonnées affichées (téléphone, emails) sont fictives : un lien `tel:` ou `mailto:` actif enverrait un visiteur vers un numéro ou un domaine qui pourraient exister. La copie prévoit qu'un clic sur une coordonnée affiche un message expliquant le caractère fictif de l'atelier, avec un lien vers le site du studio.

## Décision

- Le téléphone et les emails (page Contact, bloc collectivités, pied de page) sont rendus comme des **boutons** de texte, jamais comme des liens `tel:` ou `mailto:`. Un lint de contenu refuse tout `mailto:` ou `tel:` (§7.5).
- Chaque bouton ouvre **un seul** `<dialog>` modal partagé (`#study-dialog`) par les *invoker commands* HTML (`commandfor="study-dialog" command="show-modal"`), sans JS là où ils sont pris en charge **[vérifier le support à date]**.
- `study-dialog.ts` (≤ 1 Ko) complète le comportement dans les autres navigateurs (détection de fonctionnalité).
- Sans JS et sans support natif, les boutons sont rendus inertes (`hidden` sur l'icône d'action, texte simple) : la mention d'étude du pied de page reste l'information de référence.
- Le message (titre, texte, accroche, bouton « Découvrir Lemniscate », « Fermer ») vient du singleton `contact`.

## Conséquences

- Aucune donnée ne peut être envoyée par erreur ; aucun numéro ou domaine réel ne reçoit d'appel ou de message.
- Le message est la conversion de l'étude de cas : le lien vers le studio est mesurable côté studio (paramètre `utm_source=atelier-laume`).
- Accessibilité : focus sur le titre du dialogue à l'ouverture, retour sur le bouton déclencheur à la fermeture, Échap ferme.

## Alternatives écartées

- **Liens `mailto:` vers une adresse du studio** : trompeur, l'utilisateur croit écrire à l'agence.
- **Coordonnées masquées** : la page Contact perdrait son réalisme et sa démonstration de mise en page.
