/**
 * Défilement doux (Lenis) et apparitions au défilement, ADR-004.
 * Budget : ≤ 8 Ko gz, Lenis compris (1.3.29 : 6,1 Ko). Sans JS : défilement natif, tout visible.
 *
 * Non exécuté sous « réduire les animations » ; lancé une fois la page chargée et le navigateur
 * inactif, donc après le LCP. Lenis : molette et trackpad seulement (tactile natif).
 */
const STAGGER = 120; // ms entre éléments qui entrent ensemble (cartes, repères, tuiles)

const reveals = () => {
  const items = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
  // Déjà à l'écran (dont l'élément LCP) : visibles d'emblée, jamais cachés puis montrés.
  for (const el of items) {
    if (el.getBoundingClientRect().top < innerHeight) el.classList.add('is-revealed');
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .forEach((e, i) => {
          const el = e.target as HTMLElement;
          el.style.transitionDelay = `${i * STAGGER}ms`;
          el.classList.add('is-revealed');
          io.unobserve(el);
        });
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  for (const el of items) if (!el.classList.contains('is-revealed')) io.observe(el);
  document.documentElement.classList.add('js-motion');
};

// Écrans sans survol : état « survol » sur une seule carte de projet à la fois, la dernière
// entrée entièrement à l'écran parmi celles qui le sont encore ; aucune si aucune ne l'est.
const cardsInView = () => {
  if (!matchMedia('(hover: none)').matches) return;
  const full: Element[] = []; // cartes entièrement à l'écran, dans l'ordre d'entrée
  let active: Element | undefined;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const i = full.indexOf(e.target);
        if (i !== -1) full.splice(i, 1);
        // 0,99 et non 1 : les positions fractionnaires donnent parfois 0,999.
        if (e.intersectionRatio >= 0.99) full.push(e.target);
      }
      const next = full.at(-1);
      if (next === active) return;
      active?.classList.remove('is-in-view');
      next?.classList.add('is-in-view');
      active = next;
    },
    { threshold: [0, 0.99] },
  );
  // Légendes rangées en CSS dès le premier rendu : la première carte ne monte sa légende
  // qu'une fois entière à l'écran, par l'observateur comme les autres.
  for (const el of document.querySelectorAll('.project-card')) io.observe(el);
};

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const start = async () => {
    cardsInView();
    reveals();
    const { default: Lenis } = await import('lenis');
    // Réglages prudents : lissage court. Ancres laissées au navigateur (`anchors` de Lenis
    // n'annule pas le saut natif) : saut et focus natifs, Lenis se recale sur l'événement scroll.
    new Lenis({ autoRaf: true, lerp: 0.12 });
  };
  const idle = () => (window.requestIdleCallback ?? setTimeout)(() => void start());
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
}
