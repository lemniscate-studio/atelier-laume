import { describe, expect, it } from 'vitest';
import { cropWindow } from '../../scripts/images/crop.ts';

describe('cropWindow', () => {
  it('centre la plus grande fenêtre par défaut', () => {
    expect(cropWindow(3000, 2000, 1)).toEqual({ left: 500, top: 0, width: 2000, height: 2000 });
  });

  it('suit le point focal', () => {
    expect(cropWindow(3000, 2000, 1, [0.25, 0.5])).toEqual({
      left: 0,
      top: 0,
      width: 2000,
      height: 2000,
    });
    expect(cropWindow(3000, 2000, 1, [0.6, 0.5])).toEqual({
      left: 800,
      top: 0,
      width: 2000,
      height: 2000,
    });
  });

  it('ramène la fenêtre dans l’image aux bords', () => {
    expect(cropWindow(3000, 2000, 1, [1, 1])).toEqual({
      left: 1000,
      top: 0,
      width: 2000,
      height: 2000,
    });
    expect(cropWindow(2000, 3000, 3 / 2, [0.5, 0])).toEqual({
      left: 0,
      top: 0,
      width: 2000,
      height: 1333,
    });
    expect(cropWindow(2000, 3000, 3 / 2, [0.5, 1])).toEqual({
      left: 0,
      top: 1667,
      width: 2000,
      height: 1333,
    });
  });

  it('gère les ratios extrêmes sans dépasser l’image', () => {
    const w = cropWindow(2400, 1600, 1200 / 630, [0.9, 0.1]);
    expect(w.left + w.width).toBeLessThanOrEqual(2400);
    expect(w.top + w.height).toBeLessThanOrEqual(1600);
    expect(w.width / w.height).toBeCloseTo(1200 / 630, 2);
    expect(cropWindow(4000, 100, 4 / 5)).toEqual({ left: 1960, top: 0, width: 80, height: 100 });
  });

  it('refuse un point focal hors de [0, 1]', () => {
    expect(() => cropWindow(100, 100, 1, [1.2, 0.5])).toThrow(RangeError);
    expect(() => cropWindow(100, 100, 1, [0.5, -0.1])).toThrow(RangeError);
  });
});
