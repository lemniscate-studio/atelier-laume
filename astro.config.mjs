// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // ponytail: sous-domaine provisoire, à remplacer quand T-P0-05 l'aura fixé (spec §2.2).
  site: 'https://atelier-laume.example.org',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // CSP `'self'` sans exception (spec §9.2) : aucune feuille en ligne.
    inlineStylesheets: 'never',
  },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
});
