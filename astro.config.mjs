// @ts-check
import { defineConfig } from 'astro/config';

/** En-têtes de spec §9.2, servis aussi par `astro preview` pour que les tests les voient. */
const headers = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
  // `Report-Only` jusqu'en P6 (SEC-001).
  'Content-Security-Policy-Report-Only':
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; object-src 'none'",
};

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
  server: { headers },
  // Une seule feuille pour tout le site (≈ 8 Ko gz) : une requête bloquante, mise en cache entre les pages.
  vite: { build: { cssCodeSplit: false } },
});
