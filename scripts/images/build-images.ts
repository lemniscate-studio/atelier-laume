/**
 * Script Sharp lancé avant chaque build (ADR-007, spec §11.3) :
 * recadrage au point focal, variantes par usage, manifeste, nettoyage, budgets, cache.
 * Toute erreur fait échouer le build (code de sortie 1).
 */
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { basename, join } from 'node:path';
import sharp from 'sharp';
import { parse } from 'yaml';
import {
  agencySchema,
  homeSchema,
  joinUsSchema,
  projectSchema,
  siteSchema,
  teamMemberSchema,
} from '../../src/lib/schemas.ts';
import { cropWindow } from './crop.ts';
import {
  CACHE_DIR,
  MANIFEST_PATH,
  ORIGINALS_DIR,
  PUBLIC_DIR,
  PUBLIC_URL,
  STYLES_PATH,
  UNDERSIZED_ORIGINALS,
  USAGES,
  type Format,
  type Manifest,
  type ManifestEntry,
  type UsageName,
} from './config.ts';

type Focus = readonly [number, number] | undefined;
interface Job {
  src: string;
  usage: UsageName;
  focus: Focus;
  from: string; // fichier de contenu, pour les messages d'erreur
}

const CONTENT = 'src/content';
/** À incrémenter quand la forme d'une entrée du manifeste change : invalide le cache. */
const MANIFEST_VERSION = 2;
const EXT: Record<Format, string> = { avif: 'avif', webp: 'webp', jpeg: 'jpg' };

const readYaml = async (file: string): Promise<unknown> => parse(await readFile(file, 'utf8'));

/** Recense chaque couple (original, usage) déclaré dans le contenu. */
async function collectJobs(): Promise<Job[]> {
  const jobs: Job[] = [];
  const add = (img: { src: string; focus?: Focus }, usages: UsageName[], from: string) =>
    usages.forEach((usage) => jobs.push({ src: img.src, usage, focus: img.focus, from }));

  const projectsDir = join(CONTENT, 'projects');
  for (const file of existsSync(projectsDir) ? await readdir(projectsDir) : []) {
    if (!file.endsWith('.md')) continue;
    const from = join(projectsDir, file);
    const frontmatter = (await readFile(from, 'utf8')).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    const p = projectSchema.parse(parse(frontmatter));
    add(p.cover, ['card', 'tall', 'og', ...(p.hasPage ? (['hero'] as const) : [])], from);
    if (p.storyImage) add(p.storyImage, ['feature'], from);
    for (const g of p.gallery ?? []) if (g.kind === 'render') add(g, ['gallery'], from);
  }

  const teamFile = join(CONTENT, 'team.yml');
  for (const raw of ((await readYaml(teamFile)) ?? []) as { id?: unknown }[]) {
    const { id: _id, ...member } = raw;
    add(teamMemberSchema.parse(member).portrait, ['portrait'], teamFile);
  }

  const page = async <T>(name: string, schema: { parse: (v: unknown) => T }) => {
    const from = join(CONTENT, `pages/${name}.yml`);
    return { from, data: schema.parse(await readYaml(from)) };
  };
  const site = await page('site', siteSchema);
  add(site.data.ogImage, ['og'], site.from);
  const home = await page('home', homeSchema);
  for (const item of home.data.approach.items) add(item.image, ['feature', 'tall'], home.from);
  for (const tile of home.data.tiles) add(tile.image, ['tile'], home.from);
  const agency = await page('agency', agencySchema);
  add(agency.data.image, ['hero', 'tall'], agency.from);
  const joinUs = await page('joinUs', joinUsSchema);
  add(joinUs.data.images.side, ['feature'], joinUs.from);
  add(joinUs.data.images.wide, ['feature', 'tall'], joinUs.from);

  return jobs;
}

const toHex = ({ r, g, b }: { r: number; g: number; b: number }) =>
  `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;

/** Traite un couple ; renvoie l'entrée du manifeste et les fichiers produits (dans le cache). */
async function processJob({
  src,
  usage,
  focus,
  from,
}: Job): Promise<{ entry: ManifestEntry; files: string[] }> {
  const path = join(ORIGINALS_DIR, src);
  if (!existsSync(path)) throw new Error(`${from} : original introuvable, ${path}`);
  const original = await readFile(path);
  const config = USAGES[usage];
  const hash = createHash('sha256')
    .update(original)
    .update(JSON.stringify({ usage, config, focus, v: MANIFEST_VERSION }))
    .digest('hex')
    .slice(0, 8);
  const id = src.replace(/\.[^.]+$/, '').replaceAll('/', '-');
  const cacheEntry = join(CACHE_DIR, `${id}-${usage}.${hash}.json`);
  if (existsSync(cacheEntry)) return JSON.parse(await readFile(cacheEntry, 'utf8'));

  const image = sharp(original, { autoOrient: true });
  const meta = await image.metadata();
  const [width, height] = [meta.autoOrient.width, meta.autoOrient.height];
  if (
    'minOriginalWidth' in config &&
    width < config.minOriginalWidth &&
    !UNDERSIZED_ORIGINALS.includes(src)
  ) {
    throw new Error(
      `${from} : ${src} fait ${width} px de large, il en faut ${config.minOriginalWidth} pour l'usage ${usage}`,
    );
  }
  const win = config.ratio
    ? cropWindow(width, height, config.ratio, focus)
    : { left: 0, top: 0, width, height };
  const widths = config.widths.filter((w) => w <= win.width);
  if (widths.length === 0) throw new Error(`${from} : ${src} trop petit pour l'usage ${usage}`);

  const cropped = sharp(original, { autoOrient: true }).extract(win).toColourspace('srgb');
  const { dominant } = await cropped.clone().stats();
  const srcset: Partial<Record<Format, string[]>> = {};
  const files: string[] = [];
  let largest = { width: 0, height: 0 };

  for (const w of widths) {
    for (const [format, quality] of Object.entries(config.formats) as [Format, number][]) {
      const name = `${id}-${usage}-${w}.${hash}.${EXT[format]}`;
      // Sharp ne conserve aucune métadonnée sans `withMetadata` (SEC-006).
      const resized = cropped.clone().resize({ width: w, withoutEnlargement: true });
      const encoded =
        format === 'jpeg'
          ? resized.jpeg({ quality, progressive: true, mozjpeg: true })
          : resized[format]({ quality });
      const { data, info } = await encoded.toBuffer({ resolveWithObject: true });
      if (
        w === config.budget.width &&
        format === config.budget.format &&
        data.length > config.budget.maxBytes
      ) {
        throw new Error(
          `${from} : ${name} pèse ${Math.round(data.length / 1024)} Ko, budget ${config.budget.maxBytes / 1024} Ko (usage ${usage})`,
        );
      }
      await writeFile(join(CACHE_DIR, name), data);
      files.push(name);
      (srcset[format] ??= []).push(`${PUBLIC_URL}/${name} ${info.width}w`);
      if (info.width > largest.width) largest = { width: info.width, height: info.height };
    }
  }

  const fallbackFormat: Format = 'webp' in config.formats ? 'webp' : 'jpeg';
  const fallbackWidth = widths[Math.floor((widths.length - 1) / 2)];
  const entry: ManifestEntry = {
    key: `${id}-${usage}`,
    position: `${Math.round((focus?.[0] ?? 0.5) * 100)}% ${Math.round((focus?.[1] ?? 0.5) * 100)}%`,
    ...largest,
    color: toHex(dominant),
    fallback: `${PUBLIC_URL}/${id}-${usage}-${fallbackWidth}.${hash}.${EXT[fallbackFormat]}`,
    srcset: Object.fromEntries(Object.entries(srcset).map(([f, list]) => [f, list.join(', ')])),
  };
  const result = { entry, files };
  await writeFile(cacheEntry, JSON.stringify(result));
  return result;
}

async function main() {
  await Promise.all(
    [CACHE_DIR, PUBLIC_DIR, 'src/generated'].map((d) => mkdir(d, { recursive: true })),
  );
  const jobs = await collectJobs();
  const manifest: Manifest = {};
  const keep = new Set<string>();
  const errors: string[] = [];

  for (const job of jobs) {
    if (manifest[job.src]?.[job.usage]) continue; // même original, même usage, déjà traité
    try {
      const { entry, files } = await processJob(job);
      (manifest[job.src] ??= {})[job.usage] = entry;
      for (const f of files) {
        keep.add(f);
        if (!existsSync(join(PUBLIC_DIR, f)))
          await copyFile(join(CACHE_DIR, f), join(PUBLIC_DIR, f));
      }
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }

  if (errors.length > 0) {
    console.error(`images : ${errors.length} erreur(s)\n- ${errors.join('\n- ')}`);
    process.exit(1);
  }

  for (const f of await readdir(PUBLIC_DIR)) if (!keep.has(f)) await rm(join(PUBLIC_DIR, f));
  await writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
  // Couleur d'attente et cadrage en feuille externe : un attribut `style` violerait la CSP (spec §9.2).
  const rules = Object.values(manifest)
    .flatMap((usages) => Object.values(usages))
    .map(
      (e) => `[data-image='${e.key}']{background-color:${e.color};object-position:${e.position}}`,
    );
  await writeFile(STYLES_PATH, `@layer blocks{${rules.join('')}}\n`);
  console.log(
    `images : ${jobs.length} usage(s), ${keep.size} fichier(s) dans ${PUBLIC_DIR}, manifeste ${basename(MANIFEST_PATH)}`,
  );
}

await main();
