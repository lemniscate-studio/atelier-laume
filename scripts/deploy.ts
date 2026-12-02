/**
 * Déploiement de `dist/` sur Bunny Storage, puis purge de la Pull Zone (ADR-002, spec §13.3).
 * Upload différentiel (empreinte SHA-256 comparée à celle que Bunny renvoie), fichiers nouveaux et
 * modifiés d'abord, orphelins supprimés ensuite : aucune page ne pointe vers un fichier absent
 * pendant le déploiement.
 *
 * Variables : BUNNY_STORAGE_ZONE, BUNNY_STORAGE_HOST (ex. storage.bunnycdn.com),
 * BUNNY_PULL_ZONE_ID. Secrets : BUNNY_STORAGE_PASSWORD, BUNNY_API_KEY.
 */
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const env = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Variable d'environnement manquante : ${name}`);
  return value;
};

const zone = env('BUNNY_STORAGE_ZONE');
const host = env('BUNNY_STORAGE_HOST');
const storageKey = env('BUNNY_STORAGE_PASSWORD');
const pullZone = env('BUNNY_PULL_ZONE_ID');
const apiKey = env('BUNNY_API_KEY');
const DIST = 'dist';
const PARALLEL = 8;

const base = `https://${host}/${zone}/`;
const storage = async (method: string, path: string, body?: Buffer, checksum?: string) => {
  const headers: Record<string, string> = { AccessKey: storageKey };
  if (checksum) headers.Checksum = checksum;
  if (body) headers['Content-Type'] = 'application/octet-stream';
  const res = await fetch(base + path.split('/').map(encodeURIComponent).join('/'), {
    method,
    headers,
    ...(body ? { body: new Uint8Array(body) } : {}),
  });
  if (!res.ok) throw new Error(`${method} ${path} : ${res.status} ${await res.text()}`);
  return res;
};

/** Fichiers distants, chemin relatif → SHA-256 (majuscules, format Bunny). */
const listRemote = async (dir = '', out = new Map<string, string>()) => {
  const res = await storage('GET', dir); // '' ou 'dossier/' : liste du dossier
  const items = (await res.json()) as {
    ObjectName: string;
    IsDirectory: boolean;
    Checksum: string | null;
  }[];
  for (const item of items) {
    const path = dir + item.ObjectName;
    if (item.IsDirectory) await listRemote(`${path}/`, out);
    else out.set(path, item.Checksum ?? '');
  }
  return out;
};

const listLocal = async () =>
  (await readdir(DIST, { recursive: true, withFileTypes: true }))
    .filter((d) => d.isFile())
    .map((d) => relative(DIST, join(d.parentPath, d.name)).split(sep).join('/'));

const pool = async <T>(items: T[], run: (item: T) => Promise<void>) => {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) await run(item);
    }),
  );
};

const remote = await listRemote();
const local = await listLocal();
let uploaded = 0;

await pool(local, async (path) => {
  const body = await readFile(join(DIST, path));
  const sum = createHash('sha256').update(body).digest('hex').toUpperCase();
  if (remote.get(path) === sum) return;
  await storage('PUT', path, body, sum);
  uploaded++;
});

const keep = new Set(local);
const orphans = [...remote.keys()].filter((path) => !keep.has(path));
await pool(orphans, async (path) => void (await storage('DELETE', path)));

const purge = await fetch(`https://api.bunny.net/pullzone/${pullZone}/purgeCache`, {
  method: 'POST',
  headers: { AccessKey: apiKey },
});
if (!purge.ok) throw new Error(`Purge : ${purge.status} ${await purge.text()}`);

console.log(
  `${local.length} fichiers : ${uploaded} envoyés, ${orphans.length} orphelins supprimés, cache purgé.`,
);
