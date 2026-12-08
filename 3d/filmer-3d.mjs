// Filme une page Three.js du dossier 3d/ image par image (Edge, carte graphique du PC) et assemble un MP4.
// Les fichiers du depot sont servis sous http://agroboom.local/ (les modules et les .glb ne se chargent pas en file://).
// Usage : node 3d/filmer-3d.mjs <plan> [duree] [--image <t>]   (--image : une seule image PNG a l'instant t, pour regler)
import { spawn } from 'node:child_process';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { OPTIONS_NAVIGATEUR, ORIGINE, RACINE, servir } from '../serveur.mjs';

const IPS = 30;
const args = process.argv.slice(2);
const nom = args[0];
const duree = Number(args[1] && !args[1].startsWith('--') ? args[1] : 5);
const iImage = args.indexOf('--image');
const option = iImage >= 0 ? '--image' : null, valeur = iImage >= 0 ? args[iImage + 1] : null;

const navigateur = await chromium.launch(OPTIONS_NAVIGATEUR);
const page = await navigateur.newPage({ viewport: { width: 1080, height: 1920 } });
await servir(page);
await page.goto(`${ORIGINE}/3d/plan.html?plan=${nom}&duree=${duree}`);
await page.waitForFunction(() => window.pret === true, null, { timeout: 120000 });
console.log('Carte graphique :', await page.evaluate(() => {
  const gl = document.querySelector('canvas').getContext('webgl2');
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'inconnue';
}));

if (option === '--image') {
  await page.evaluate((t) => window.renderAt(t), Number(valeur));
  await page.screenshot({ path: path.join(RACINE, '3d', 'rendu', `${nom}-threejs.png`) });
  console.log(`Image ${nom}-threejs.png (t = ${valeur} s)`);
} else {
  const sortie = path.join(RACINE, '3d', 'rendu', `${nom}-threejs.mp4`);
  const ffmpeg = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(IPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', sortie], { stdio: ['pipe', 'inherit', 'inherit'] });
  const debut = Date.now();
  const total = Math.round(duree * IPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.renderAt(t), i / IPS);
    const image = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ffmpeg.stdin.write(image)) await new Promise((r) => ffmpeg.stdin.once('drain', r));
  }
  ffmpeg.stdin.end();
  await new Promise((r) => ffmpeg.on('close', r));
  const s = (Date.now() - debut) / 1000;
  console.log(`${nom}-threejs.mp4 : ${total} images en ${s.toFixed(0)} s (${(s / total).toFixed(2)} s par image)`);
}
await navigateur.close();
