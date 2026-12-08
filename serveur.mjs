// Sert les fichiers du depot a la page du navigateur sous http://agroboom.local/ (les modules JavaScript et les
// modeles .glb ne se chargent pas depuis file://). Partage par filmer.mjs et 3d/filmer-3d.mjs.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RACINE = path.dirname(fileURLToPath(import.meta.url));
export const ORIGINE = 'http://agroboom.local';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.glb': 'model/gltf-binary',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.hdr': 'application/octet-stream' };

/** Edge avec la carte graphique du PC (Three.js). */
export const OPTIONS_NAVIGATEUR = { channel: 'msedge', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] };

export async function servir(page) {
  page.on('pageerror', (e) => console.error('ERREUR PAGE', e.message));
  await page.route(`${ORIGINE}/**`, async (route) => {
    const fichier = path.join(RACINE, decodeURIComponent(new URL(route.request().url()).pathname));
    try {
      await route.fulfill({ body: await readFile(fichier), contentType: TYPES[path.extname(fichier)] ?? 'application/octet-stream' });
    } catch {
      await route.fulfill({ status: 404 });
    }
  });
}
