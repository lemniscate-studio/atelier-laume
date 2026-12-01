/** Règles qui portent sur plusieurs entrées, hors de portée de Zod (FE-006). */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { isValidProjectSlug } from '@/lib/schemas';

const dir = 'src/content/projects';
const projects = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const [, frontmatter = '', body = ''] = readFileSync(`${dir}/${f}`, 'utf8').split(/^---$/m);
    return {
      slug: f.slice(0, -3),
      data: parse(frontmatter) as { homeOrder?: number; hasPage: boolean },
      body,
    };
  });

const duplicates = (values: unknown[]) =>
  values.filter((v, i) => v !== undefined && values.indexOf(v) !== i);

describe('contenu', () => {
  it('slugs de projet valides et non réservés', () => {
    expect(projects.map((p) => p.slug).filter((s) => !isValidProjectSlug(s))).toEqual([]);
  });

  it('homeOrder unique', () => {
    expect(duplicates(projects.map((p) => p.data.homeOrder))).toEqual([]);
  });

  it('corps « Le projet » présent sur chaque fiche', () => {
    expect(
      projects.filter((p) => p.data.hasPage && p.body.trim() === '').map((p) => p.slug),
    ).toEqual([]);
  });

  it('ordre de l’équipe unique', () => {
    const team = parse(readFileSync('src/content/team.yml', 'utf8')) as { order: number }[];
    expect(duplicates(team.map((m) => m.order))).toEqual([]);
  });

  it('chaque singleton porte le discriminant de son nom de fichier', () => {
    for (const f of readdirSync('src/content/pages').filter((f) => f.endsWith('.yml'))) {
      expect((parse(readFileSync(`src/content/pages/${f}`, 'utf8')) as { page: string }).page).toBe(
        f.slice(0, -4),
      );
    }
  });
});
