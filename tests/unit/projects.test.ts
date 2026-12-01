import { describe, expect, it } from 'vitest';
import { formatCost, formatDelivery, formatSurface } from '@/lib/projects';

describe('formatage', () => {
  it('date de livraison en toutes lettres, capitalisée', () => {
    expect(formatDelivery('2023-06')).toBe('Juin 2023');
    expect(formatDelivery('2021-09')).toBe('Septembre 2021');
  });

  it('surface et coût à la française', () => {
    expect(formatSurface(185)).toBe('185 m²');
    expect(formatSurface(1820)).toBe('1 820 m²');
    expect(formatCost(2100000)).toBe('2 100 000 €');
  });
});
