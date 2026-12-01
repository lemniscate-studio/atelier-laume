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

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const start = async () => {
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
