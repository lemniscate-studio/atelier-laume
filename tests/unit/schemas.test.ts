import { describe, expect, it } from 'vitest';
import { isValidProjectSlug, projectSchema } from '@/lib/schemas';

const render = (n: number) => ({
  kind: 'render',
  src: `projects/x/${n}.jpg`,
  alt: 'Vue de la façade',
  caption: 'Façade',
});

const publicProject = {
  title: 'École de test',
  commune: 'Saint-Pierre-d’Entremont',
  department: '73',
  type: 'public',
  year: 2021,
  hasPage: true,
  summary: 'Une école en bois.',
  cover: { src: 'projects/x/cover.jpg', focus: [0.5, 0.4] },
  coverAlt: 'Façade en bois de l’école',
  facts: {
    client: 'la commune',
    programme: 'École',
    surface: 820,
    delivery: '2021-09',
    mission: 'Complète',
    cost: 2_100_000,
  },
  wood: {
    summary: 'Épicéa local.',
    items: [1, 2, 3].map((i) => ({ label: `L${i}`, text: 'Texte' })),
  },
  gallery: [1, 2, 3, 4].map(render),
};

const issues = (data: unknown) =>
  projectSchema.safeParse(data).error?.issues.map((i) => i.path.join('.')) ?? [];

describe('projectSchema', () => {
  it('accepte une fiche complète', () => {
    expect(issues(publicProject)).toEqual([]);
  });

  it('accepte une carte seule sans champs de fiche', () => {
    const { summary: _s, facts: _f, wood: _w, gallery: _g, ...card } = publicProject;
    expect(issues({ ...card, hasPage: false })).toEqual([]);
  });

  it('exige les champs de fiche quand hasPage est vrai', () => {
    const { summary: _s, gallery: _g, ...rest } = publicProject;
    expect(issues(rest)).toEqual(['summary', 'gallery']);
  });

  it('refuse client et coût pour une maison', () => {
    expect(issues({ ...publicProject, type: 'house' })).toEqual(['facts.client', 'facts.cost']);
  });

  it('refuse les longueurs et valeurs hors bornes', () => {
    expect(issues({ ...publicProject, title: 'x'.repeat(61) })).toEqual(['title']);
    expect(issues({ ...publicProject, summary: 'x'.repeat(101) })).toEqual(['summary']);
    expect(issues({ ...publicProject, year: 1999 })).toEqual(['year']);
    expect(issues({ ...publicProject, homeOrder: 7 })).toEqual(['homeOrder']);
    expect(issues({ ...publicProject, cover: { src: 'x.jpg', focus: [1.5, 0] } })).toEqual([
      'cover.focus.0',
    ]);
    expect(issues({ ...publicProject, gallery: [1, 2, 3].map(render) })).toEqual(['gallery']);
    expect(issues({ ...publicProject, coverAlt: 'abc' })).toEqual(['coverAlt']);
  });

  it('refuse un champ inconnu', () => {
    expect(issues({ ...publicProject, extra: 1 })).toEqual(['']);
  });
});

describe('isValidProjectSlug', () => {
  it('refuse les slugs réservés aux filtres et les formats invalides', () => {
    expect(isValidProjectSlug('ecole-de-saint-pierre')).toBe(true);
    for (const slug of [
      'maisons',
      'equipements-publics',
      'rehabilitations',
      'Ecole',
      'a--b',
      '-a',
    ]) {
      expect(isValidProjectSlug(slug)).toBe(false);
    }
  });
});
