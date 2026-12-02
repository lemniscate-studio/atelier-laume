# ADR-004 — Mouvement en amélioration progressive

Statut : proposé · 29 novembre 2026

## Contexte

La direction artistique retenue (style monographie, image dominante) prévoit un défilement doux et des animations discrètes, qui ne détournent pas l'attention. Les cibles restent Lighthouse 100 (Performance ≥ 98 sur les gabarits à image, spec §11.1), TBT ≤ 50 ms et WCAG 2.2 AA.

## Décision

| Effet | Technique | Coût |
|---|---|---|
| Défilement doux | **Lenis 1.3.29** (version épinglée), `lerp` 0,12, molette et trackpad seulement (tactile natif), ancres laissées au navigateur (saut et focus natifs) | 6,1 Ko gz + chargeur ≈ 1,2 Ko |
| Apparitions au défilement | attribut `data-reveal` ; IntersectionObserver qui pose `.is-revealed` ; fondu et montée en CSS (`opacity`, `translate`), `--duration-slow`, 120 ms d'écart entre éléments entrant ensemble ; rien d'animé de ce qui est déjà à l'écran au démarrage | < 1 Ko |
| Transitions entre pages | View Transitions natives entre documents (`@view-transition { navigation: auto; }`), sans routeur client | 0 Ko |
| Survol des images | léger zoom en CSS | 0 Ko |

Règles :
- `prefers-reduced-motion: reduce` → `motion.ts` n'est **pas chargé** (import dynamique conditionnel), transitions et zooms coupés en CSS.
- Sans JS, tout le contenu est visible : l'état « caché avant apparition » n'existe que sous la classe `.js-motion`, posée par le script.
- `motion.ts` est chargé après le LCP ; aucune animation sur l'élément LCP.
- Ancres, focus clavier, `Page Down`, `Début`/`Fin` et recherche dans la page doivent défiler correctement avec Lenis (test Playwright + manuel).

## Conséquences

- Budget JS ≤ 12 Ko gz par page, tenu en CI.
- Le défilement doux peut être retiré en supprimant une dépendance, sans toucher aux gabarits.

## Alternatives écartées

- **GSAP + ScrollTrigger** : puissant, mais 35 Ko et plus pour des effets que CSS et IntersectionObserver couvrent ici.
- **Routeur client d'Astro (`<ClientRouter />`)** : ajoute du JS et une gestion du focus à maintenir, alors que les View Transitions natives suffisent.
- **Animations pilotées par le défilement en CSS seul (`animation-timeline: view()`)** : support encore inégal selon les navigateurs **[vérifier à date]** ; à reconsidérer plus tard pour supprimer l'IntersectionObserver.
- **Option `anchors` de Lenis** : n'annule pas le saut natif (saut puis animation concurrente) ; le défilement natif des ancres garde aussi le déplacement du focus.
