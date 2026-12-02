/**
 * Schémas Zod du contenu (spec §7), calqués sur le modèle Payload (annexe A).
 * Séparés de `content.config.ts` pour être testables sans Astro (et lus par le script d'images).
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

const alt = text(180, 5);

export const imageRef = z.object({ src: originalPath, focus: focus.optional() }).strict();
/** Image porteuse d'information : texte alternatif obligatoire (A11Y-009). */
export const figure = imageRef.extend({ alt }).strict();

/** Lien interne : chemin absolu avec barre oblique finale, ancre facultative. */
const internalHref = z
  .string()
  .regex(/^\/([a-z0-9-]+\/)*(#[a-z0-9-]+)?$/, 'chemin interne, ex. /projets/');
const link = z.object({ label: text(40), href: internalHref }).strict();

const seoRequired = z.object({ title: text(60), description: text(155) }).strict();
export const seo = z
  .object({ title: text(60).optional(), description: text(155).optional() })
  .strict();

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
    programme: text(120),
    surface: z.number().positive(),
    delivery: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'YYYY-MM'),
    structure: text(160).optional(),
    mission: text(80).optional(),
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
    storyImage: figure.optional(),
    facts: facts.optional(),
    wood: wood.optional(),
    gallery: z.array(galleryItem).min(4).max(10).optional(),
    seo: seo.optional(),
  })
  .strict()
  .superRefine((p, ctx) => {
    if (p.hasPage) {
      for (const key of ['summary', 'facts', 'gallery'] as const) {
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
    contract: text(80),
    experience: text(200),
    missions: z.array(text(200)).min(1),
    apply: text(400),
    open: z.boolean(),
  })
  .strict();

/** Singleton `site` (annexe A.6 `site-settings`). */
export const siteSchema = z
  .object({
    page: z.literal('site'),
    name: text(60),
    logoAlt: text(80),
    skipLink: text(40),
    menu: z.object({ open: text(30), close: text(30), label: text(40) }).strict(),
    nav: z.array(link).min(1).max(6),
    footer: z
      .object({ agency: text(30), navigation: text(30), legal: text(30), socials: text(40) })
      .strict(),
    legalNav: z.array(link).length(3),
    contact: z
      .object({ address: text(80), phone: text(20), email: z.email(), hours: text(120) })
      .strict(),
    socials: z
      .array(
        z
          .object({
            label: text(30),
            icon: z.enum(['facebook-circle', 'instagram', 'twitter-x', 'linkedin-square']),
          })
          .strict(),
      )
      .max(6),
    studyNotice: text(300),
    copyright: text(120),
    /** Message du prototype (ADR-005), partagé par toutes les pages. */
    studyDialog: z
      .object({
        title: text(60),
        text: text(400),
        cta: z.object({ label: text(40), href: z.url() }).strict(),
        close: text(30),
      })
      .strict(),
    ogImage: imageRef,
    ogImageAlt: alt,
    notFound: z.object({ title: text(60), text: text(300), links: z.array(link).max(3) }).strict(),
    seo: seoRequired,
  })
  .strict();

export const homeSchema = z
  .object({
    page: z.literal('home'),
    h1: text(90),
    projectsCta: link,
    approach: z
      .object({
        title: text(60),
        items: z.array(z.object({ text: text(200), image: figure }).strict()).length(3),
        cta: link.extend({ context: text(60) }).strict(),
      })
      .strict(),
    figures: z.array(z.object({ value: text(10), label: text(60) }).strict()).length(3),
    tiles: z
      .array(
        z.object({ title: text(20), text: text(90), href: internalHref, image: imageRef }).strict(),
      )
      .length(2),
    seo: seoRequired,
  })
  .strict();

const typeLabel = z.object({ filter: text(30), label: text(30) }).strict();

export const projectsPageSchema = z
  .object({
    page: z.literal('projectsPage'),
    h1: text(60),
    filtersLabel: text(60),
    all: text(30),
    /** Libellés par type : filtre (pluriel), carte (singulier). */
    types: z.object({ public: typeLabel, house: typeLabel, renovation: typeLabel }).strict(),
    count: text(30),
    departments: z.object({ '73': text(30), '74': text(30) }).strict(),
    factLabels: z
      .object({
        location: text(30),
        client: text(30),
        programme: text(30),
        surface: text(30),
        delivery: text(30),
        mission: text(30),
        structure: text(30),
        cost: text(30),
        award: text(30),
      })
      .strict(),
    aiCredit: text(40),
    galleryLabel: text(40),
    seo: seoRequired,
  })
  .strict();

export const agencySchema = z
  .object({
    page: z.literal('agency'),
    h1: text(160),
    image: figure,
    teamTitle: text(40),
    /** Texte alternatif des portraits ; `{name}` est remplacé (spec §7.2). */
    portraitAlt: text(60).regex(/\{name\}/),
    join: z.object({ text: text(160), cta: link }).strict(),
    seo: seoRequired,
  })
  .strict();

export const joinUsSchema = z
  .object({
    page: z.literal('joinUs'),
    h1: text(60),
    intro: text(400),
    images: z.object({ side: figure, wide: figure }).strict(),
    openTitle: text(60),
    labels: z.object({ experience: text(30), missions: text(30), apply: text(30) }).strict(),
    empty: text(300),
    spontaneous: z.object({ title: text(60), text: text(400) }).strict(),
    seo: seoRequired,
  })
  .strict();

export const contactSchema = z
  .object({
    page: z.literal('contact'),
    h1: text(60),
    intro: text(200),
    detailsTitle: text(40),
    company: text(60),
    hours: text(200),
    firstMessage: z.object({ label: text(40), text: text(300) }).strict(),
    before: z
      .object({
        title: text(60),
        doTitle: text(40),
        doItems: z.array(text(120)).min(1),
        dontTitle: text(40),
        dontItems: z.array(text(120)).min(1),
        referral: text(200),
      })
      .strict(),
    publicBodies: z.object({ title: text(60), text: text(300), email: z.email() }).strict(),
    seo: seoRequired,
  })
  .strict();

/** Collection `pages` : un singleton par fichier, discriminé par `page` (= nom du fichier). */
export const pageSchema = z.discriminatedUnion('page', [
  siteSchema,
  homeSchema,
  projectsPageSchema,
  agencySchema,
  joinUsSchema,
  contactSchema,
]);

export const legalSchema = z
  .object({
    title: text(60),
    warning: text(300).optional(),
    updated: z.coerce.date(),
    seo: seoRequired,
  })
  .strict();
