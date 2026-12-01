export interface Window {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Plus grande fenêtre de ratio `ratio` (largeur / hauteur) dans une image `width × height`,
 * centrée sur le point focal puis ramenée dans l'image (spec §11.3, étape 2).
 */
export function cropWindow(
  width: number,
  height: number,
  ratio: number,
  [fx, fy]: readonly [number, number] = [0.5, 0.5],
): Window {
  if (fx < 0 || fx > 1 || fy < 0 || fy > 1)
    throw new RangeError(`point focal hors de [0, 1] : ${fx}, ${fy}`);
  const w = Math.min(width, Math.round(height * ratio));
  const h = Math.min(height, Math.round(w / ratio));
  const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);
  return {
    left: clamp(Math.round(fx * width - w / 2), width - w),
    top: clamp(Math.round(fy * height - h / 2), height - h),
    width: w,
    height: h,
  };
}
