import { getEntry, type CollectionEntry } from 'astro:content';

type Page = CollectionEntry<'pages'>['data'];

/** Lit un singleton de `pages` et vérifie que le fichier porte le bon discriminant. */
export async function getPage<K extends Page['page']>(id: K): Promise<Extract<Page, { page: K }>> {
  const entry = await getEntry('pages', id);
  if (entry?.data.page !== id)
    throw new Error(`src/content/pages/${id}.yml absent ou mal discriminé`);
  return entry.data as Extract<Page, { page: K }>;
}
