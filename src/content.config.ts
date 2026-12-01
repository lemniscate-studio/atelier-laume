import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { jobSchema, legalSchema, pageSchema, projectSchema, teamMemberSchema } from '@/lib/schemas';

export const collections = {
  projects: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/projects' }),
    schema: projectSchema,
  }),
  team: defineCollection({ loader: file('src/content/team.yml'), schema: teamMemberSchema }),
  jobs: defineCollection({ loader: file('src/content/jobs.yml'), schema: jobSchema }),
  pages: defineCollection({
    loader: glob({ pattern: '*.yml', base: './src/content/pages' }),
    schema: pageSchema,
  }),
  legal: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/pages' }),
    schema: legalSchema,
  }),
};
