/**
 * Schémas Zod du contenu (spec §7), calqués sur le modèle Payload (annexe A).
 * Séparés de `content.config.ts` pour être testables sans Astro.
 */
import { z } from 'astro/zod';

export const RESERVED_PROJECT_SLUGS = [
  'equipements-publics',
  'maisons',
  'rehabilitations',
] as const;
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const isValidProjectSlug = (slug: string): boolean =>
  SLUG_PATTERN.test(slug) && !(RESERVED_PROJECT_SLUGS as readonly string[]).includes(slug);

const text = (max: number, min = 1) => z.string().trim().min(min).max(max);

/** Point focal [x, y] entre 0 et 1 (ADR-007). */
export const focus = z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]);

/** Chemin relatif à `images/originals/`. */
const originalPath = z
  .string()
  .regex(/^[a-z0-9/_-]+\.(jpe?g|png|webp)$/, 'chemin dans images/originals/');

export const imageRef = z.object({ src: originalPath, focus: focus.optional() });

export const seo = z
  .object({ title: text(60).optional(), description: text(155).optional() })
  .strict();

const alt = text(180, 5);

const galleryItem = z.discriminatedUnion('kind', [
  z
    .object({
      kind: z.literal('render'),
      src: originalPath,
      alt,
      caption: text(100),
      focus: focus.optional(),
    })
    .strict(),
  z
    .object({
      kind: z.literal('drawing'),
      src: z.string().regex(/^[a-z0-9_-]+\.svg$/, 'nom de fichier dans src/assets/drawings/'),
      alt,
      caption: text(100),
    })
    .strict(),
]);

const facts = z
  .object({
    client: text(80).optional(),
    programme: text(90),
    surface: z.number().positive(),
    delivery: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'YYYY-MM'),
    mission: text(80),
    cost: z.number().positive().optional(),
    award: text(120).optional(),
  })
  .strict();

const wood = z
  .object({
    summary: text(120),
    items: z
      .array(z.object({ label: text(40), text: text(200) }).strict())
      .min(3)
      .max(8),
  })
  .strict();

export const projectSchema = z
  .object({
    title: text(60, 2),
    commune: text(40),
    department: z.enum(['73', '74']),
    type: z.enum(['public', 'house', 'renovation']),
    year: z.number().int().min(2000).max(2027),
    homeOrder: z.number().int().min(1).max(6).optional(),
    hasPage: z.boolean(),
    summary: text(100).optional(),
    cover: imageRef,
    coverAlt: alt,
    facts: facts.optional(),
    wood: wood.optional(),
    gallery: z.array(galleryItem).min(4).max(10).optional(),
    seo: seo.optional(),
  })
  .strict()
  .superRefine((p, ctx) => {
    if (p.hasPage) {
      for (const key of ['summary', 'facts', 'wood', 'gallery'] as const) {
        if (p[key] === undefined)
          ctx.addIssue({ code: 'custom', path: [key], message: 'requis quand hasPage est vrai' });
      }
    }
    if (p.type === 'house') {
      for (const key of ['client', 'cost'] as const) {
        if (p.facts?.[key] !== undefined) {
          ctx.addIssue({
            code: 'custom',
            path: ['facts', key],
            message: 'interdit pour une maison privée',
          });
        }
      }
    }
  });

export const teamMemberSchema = z
  .object({
    name: text(60),
    role: text(60),
    partner: z.boolean(),
    order: z.number().int().min(1),
    portrait: imageRef,
  })
  .strict();

export const jobSchema = z
  .object({
    title: text(80),
    contract: text(60),
    experience: text(60),
    missions: z.array(text(200)).min(1),
    apply: text(400),
    open: z.boolean(),
  })
  .strict();

/** Singleton `site` (annexe A.6 `site-settings`). Champs complétés avec la copie en T-P2-03. */
export const siteSchema = z
  .object({
    page: z.literal('site'),
    name: text(60),
    logoAlt: text(80),
    skipLink: text(40),
    studyNotice: text(300),
    copyright: text(120),
    ogImage: imageRef,
    ogImageAlt: alt,
    notFound: z.object({ title: text(60), text: text(300) }).strict(),
    seo: z.object({ title: text(60), description: text(155) }).strict(),
  })
  .strict();

/** Collection `pages` : un singleton par fichier, discriminé par `page` (= nom du fichier). */
export const pageSchema = z.discriminatedUnion('page', [siteSchema]);

export const legalSchema = z
  .object({
    title: text(60),
    warning: text(300),
    updated: z.coerce.date(),
    seo: z.object({ title: text(60), description: text(155) }).strict(),
  })
  .strict();
