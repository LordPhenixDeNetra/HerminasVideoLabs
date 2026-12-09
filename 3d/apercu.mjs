// Planches de la galerie des éléments 3D : node 3d/apercu.mjs  → modeles/elements/<nom>.jpg (3 angles côte à côte).
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { ORIGINE, OPTIONS_NAVIGATEUR, servir } from '../serveur.mjs';

const ELEMENTS = [['mil', 'Mil', 'Dior'], ['mais', 'Mais', 'Champ'], ['arachide', 'Arachide', 'Dior'], ['niebe', 'Niebe', 'Dior'],
  ['oignon', 'Oignon', 'Champ'], ['tomate', 'Tomate', 'Champ'], ['sol-laterite', 'aucun', 'Laterite'], ['sol-dior', 'aucun', 'Dior'],
  ['sol-craquele', 'aucun', 'Craquele'], ['sol-champ', 'aucun', 'Champ']];
const choix = process.argv.slice(2);
mkdirSync('modeles/elements', { recursive: true });
const navigateur = await chromium.launch(OPTIONS_NAVIGATEUR);
for (const [fichier, objet, sol] of ELEMENTS.filter(([f]) => !choix.length || choix.includes(f))) {
  const page = await navigateur.newPage({ viewport: { width: 1080, height: 1920 } });
  await servir(page);
  await page.goto(`${ORIGINE}/3d/plan.html?plan=apercu&duree=1&objet=${objet}&sol=${sol}`);
  await page.waitForFunction(() => window.pret === true, null, { timeout: 120000 });
  await page.evaluate(() => window.renderAt(0)); await page.waitForTimeout(2500);   // laisse les textures se charger
  const vues = [];
  for (const [k, p] of [0, 0.5, 1].entries()) {
    await page.evaluate((t) => window.renderAt(t), p);
    vues.push(`tmp/_apercu-${k}.jpg`);
    await page.screenshot({ path: vues[k], type: 'jpeg', quality: 90 });
  }
  await page.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...vues.flatMap((v) => ['-i', v]), '-filter_complex', 'hstack=3,scale=900:-1', `modeles/elements/${fichier}.jpg`]);
  console.log(`modeles/elements/${fichier}.jpg`);
}
await navigateur.close();
