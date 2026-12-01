import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { jobSchema, legalSchema, pageSchema, projectSchema, teamMemberSchema } from '@/lib/schemas';

// Le chargeur `file` laisse l'`id` dans les données ; les schémas stricts doivent l'accepter.
export const collections = {
  projects: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/projects' }),
    schema: projectSchema,
  }),
  team: defineCollection({
    loader: file('src/content/team.yml'),
    schema: teamMemberSchema.extend({ id: z.string() }),
  }),
  jobs: defineCollection({
    loader: file('src/content/jobs.yml'),
    schema: jobSchema.extend({ id: z.string() }),
  }),
  pages: defineCollection({
    // Identifiant = nom de fichier exact (le glob le passerait en minuscules : joinUs → joinus).
    loader: glob({
      pattern: '*.yml',
      base: './src/content/pages',
      generateId: ({ entry }) => entry.replace(/\.yml$/, ''),
    }),
    schema: pageSchema,
  }),
  legal: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/pages' }),
    schema: legalSchema,
  }),
};
