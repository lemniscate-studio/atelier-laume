/**
 * Usages d'images (spec §11.3) : source unique, lue par le script Sharp et par `ResponsiveImage`.
 * Ratios, largeurs et `sizes` à caler sur les maquettes (T-P0-01) : seul ce fichier change.
 */
export type Format = 'avif' | 'webp' | 'jpeg';

export interface Usage {
  /** largeur / hauteur ; `null` = ratio de l'original, aucun recadrage. */
  ratio: number | null;
  widths: readonly number[];
  formats: Partial<Record<Format, number>>; // format → qualité
  sizes?: string;
  /** largeur minimale de l'original ; en dessous, échec du script. */
  minOriginalWidth?: number;
  budget: { width: number; format: Format; maxBytes: number };
}

const KB = 1024;

export const USAGES = {
  /** Plein écran paysage : ouverture de fiche, agence. */
  hero: {
    ratio: 3 / 2,
    widths: [720, 960, 1440, 1920, 2400],
    formats: { avif: 50, webp: 75 },
    sizes: '100vw',
    minOriginalWidth: 2400,
    budget: { width: 720, format: 'avif', maxBytes: 100 * KB },
  },
  /** Variante portrait des images plein cadre (`<source media="(orientation: portrait)">`). */
  tall: {
    ratio: 1 / 2,
    widths: [360, 540, 720, 1080],
    formats: { avif: 42, webp: 72 },
    sizes: '100vw',
    budget: { width: 720, format: 'avif', maxBytes: 100 * KB },
  },
  /** Cartes du collage : ratio de l'original, cadré en CSS selon l'emplacement. */
  card: {
    ratio: null,
    widths: [360, 540, 720, 1080, 1440],
    formats: { avif: 50, webp: 75 },
    sizes: '(min-width: 48em) 60vw, 100vw',
    budget: { width: 540, format: 'avif', maxBytes: 45 * KB },
  },
  tile: {
    ratio: 1,
    widths: [480, 720, 960, 1440],
    formats: { avif: 50, webp: 75 },
    sizes: '(min-width: 48em) 50vw, 100vw',
    budget: { width: 720, format: 'avif', maxBytes: 80 * KB },
  },
  /** Images d'accompagnement (approche, recrutement, fiche) : ratio de l'original. */
  feature: {
    ratio: null,
    widths: [480, 720, 1080, 1600, 2000],
    formats: { avif: 52, webp: 78 },
    sizes: '(min-width: 48em) 75vw, 100vw',
    budget: { width: 1080, format: 'avif', maxBytes: 150 * KB },
  },
  gallery: {
    ratio: null,
    widths: [480, 720, 1080, 1600, 2000],
    formats: { avif: 55, webp: 78 },
    sizes: '(min-width: 48em) 80vw, 100vw',
    budget: { width: 1080, format: 'avif', maxBytes: 150 * KB },
  },
  portrait: {
    ratio: 551 / 510,
    widths: [360, 540, 720, 1080],
    formats: { avif: 55, webp: 78 },
    sizes: '(min-width: 48em) 50vw, 100vw',
    budget: { width: 540, format: 'avif', maxBytes: 50 * KB },
  },
  og: {
    ratio: 1200 / 630,
    widths: [1200],
    formats: { jpeg: 80 },
    minOriginalWidth: 1200,
    budget: { width: 1200, format: 'jpeg', maxBytes: 300 * KB },
  },
} as const satisfies Record<string, Usage>;

export type UsageName = keyof typeof USAGES;

/** Originaux admis sous `minOriginalWidth` (spec §11.3) : exceptions acceptées une à une. */
export const UNDERSIZED_ORIGINALS: readonly string[] = [
  'projects/salle-polyvalente-des-bauges/01-principale.jpg', // 1792 px, fiche sans autre visuel extérieur
];

export const ORIGINALS_DIR = 'images/originals';
export const PUBLIC_DIR = 'public/img';
export const PUBLIC_URL = '/img';
export const MANIFEST_PATH = 'src/generated/images.json';
export const STYLES_PATH = 'src/generated/images.css';
export const CACHE_DIR = 'node_modules/.cache/images';

/** Forme du manifeste lu par `ResponsiveImage` : manifeste[src][usage]. */
export interface ManifestEntry {
  key: string; // `<id>-<usage>`, cible de la couleur d'attente et du cadrage dans images.css
  position: string; // point focal en `object-position`, pour les cadrages faits en CSS
  width: number; // dimensions de la plus grande variante produite
  height: number;
  color: string; // couleur dominante, fond d'attente
  fallback: string; // URL de l'`<img>`
  srcset: Partial<Record<Format, string>>;
}
export type Manifest = Record<string, Partial<Record<UsageName, ManifestEntry>>>;
