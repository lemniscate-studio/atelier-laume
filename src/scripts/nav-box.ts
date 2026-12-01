/**
 * Sliding hover highlight de la navigation : une seule case glisse vers le lien survolé ou focalisé.
 * Budget : ≤ 0,5 Ko gz. Sans JS : fond gris par lien (CSS de SiteHeader).
 *
 * La case couvre toute la liste ; on ne la déplace qu'en `translate` + `scale` (composité, sans
 * mise en page). Partir de la taille de la liste et réduire garde des bords nets.
 */
const list = document.querySelector<HTMLElement>('.site-header__nav ul');

if (list) {
  const place = (link: Element) => {
    const l = list.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    list.style.setProperty('--box-x', `${r.left - l.left}px`);
    list.style.setProperty('--box-y', `${r.top - l.top}px`);
    list.style.setProperty('--box-sx', `${r.width / l.width}`);
    list.style.setProperty('--box-sy', `${r.height / l.height}`);
  };
  const show = (e: Event) => {
    const link = (e.target as Element).closest('a');
    if (!link) return; // entre deux liens : la case reste où elle est
    mark(link);
    place(link);
    if (list.dataset.box) return; // déjà visible : elle glisse
    // Première apparition : valider la position sans transition, puis fondu sur place.
    void list.offsetWidth;
    list.dataset.box = 'on';
  };
  const mark = (link: Element | null) => {
    list.querySelector('[data-boxed]')?.removeAttribute('data-boxed');
    link?.setAttribute('data-boxed', '');
  };
  const hide = () => {
    mark(null);
    delete list.dataset.box;
  };

  list.classList.add('has-box');

  list.addEventListener('pointerover', show);
  list.addEventListener('pointerleave', hide);
  list.addEventListener('focusin', show);
  list.addEventListener('focusout', hide);
}
