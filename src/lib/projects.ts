/** Tri, filtres et formatage des projets (spec §5, §7.1). */
import type { CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type ProjectType = Project['data']['type'];

/** Slug d'URL de chaque filtre (ADR-006). */
export const FILTER_SLUGS = {
  public: 'equipements-publics',
  house: 'maisons',
  renovation: 'rehabilitations',
} as const satisfies Record<ProjectType, string>;

export const byYearDesc = (a: Project, b: Project) => b.data.year - a.data.year;

export const projectHref = (p: Project) => (p.data.hasPage ? `/projets/${p.id}/` : undefined);

const months = new Intl.DateTimeFormat('fr-FR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** `2023-06` → « Juin 2023 ». */
export function formatDelivery(yyyymm: string): string {
  const text = months.format(new Date(`${yyyymm}-01T00:00:00Z`));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const numbers = new Intl.NumberFormat('fr-FR');
export const formatSurface = (m2: number) => `${numbers.format(m2)} m²`;
export const formatCost = (euros: number) =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(euros);
