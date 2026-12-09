// Fabrique les videos : voix off → durees ajustees → images filmees par Edge → ffmpeg (video + voix + musique).
// Voix : enregistrement humain s'il existe (voix-humaine/<video>/<NN>.*, ex. voix-humaine/alerte-chenille-legionnaire/03.ogg),
// sinon voix de synthese (edge-tts). Un dossier voix-humaine/<video>-wolof donne en plus la version wolof.
// Scenes « scene3d » : le plan 3d/plans/<plan>.js est d'abord rendu en images (tmp/<video>-3d-<n>/) pour la duree de
// la scene, puis pose en fond par le moteur, avec titre et sous-titres (decoupes dans la phrase de la voix off).
// Usage : node filmer.mjs [nom-du-script]
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { SCRIPTS } from './scripts.mjs';
import { OPTIONS_NAVIGATEUR, ORIGINE, servir } from './serveur.mjs';

const IPS = 30;
const VOIX = 'fr-FR-HenriNeural';
const DEBUT_VOIX = 0.35; // la voix commence peu apres l'entree de la scene
const MARGE_FIN = 0.7;   // silence apres la voix avant la scene suivante
const VOLUME_MUSIQUE = 0.16;

// Nettoyage d'un enregistrement de telephone : grave coupe, bruit de fond reduit, silences du debut et de la fin
// retires, volume constant d'une phrase a l'autre.
const NETTOYAGE = 'highpass=f=80,afftdn=nf=-25,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15,' +
  'areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.25,areverse,loudnorm=I=-16:TP=-1.5:LRA=11';

function enregistrement(dossier, i) {
  if (!existsSync(dossier)) return null;
  const prefixe = String(i + 1).padStart(2, '0') + '.';
  const f = readdirSync(dossier).find((n) => n.startsWith(prefixe));
  return f ? path.join(dossier, f) : null;
}

/** Morceaux de 3 a 6 mots, chacun affiche le temps qu'il faut pour le dire (proportionnel a sa longueur). */
function sousTitres(texte, debut, dureeVoix) {
  const mots = texte.split(/\s+/);
  const morceaux = [];
  for (let i = 0; i < mots.length;) {
    let n = 1;
    while (i + n < mots.length && n < 6 && mots.slice(i, i + n + 1).join(' ').length <= 30) n++;
    morceaux.push(mots.slice(i, i + n).join(' '));
    i += n;
  }
  const total = morceaux.reduce((a, m) => a + m.length, 0);
  let t = debut;
  return morceaux.map((m) => { const d = dureeVoix * m.length / total; const r = { debut: t, fin: t + d, texte: m }; t += d; return r; });
}

/** Rend le plan 3D en images JPEG (une par image de la video) dans `dossier`. */
async function rendre3d(navigateur, plan, dureePlan, dossier) {
  // Cache : meme plan, meme duree et fichiers 3D inchanges depuis le dernier rendu → images reutilisees.
  const cle = `${plan} ${dureePlan}`;
  const fichierCle = path.join(dossier, 'cle.txt');
  const sources = ['3d/commun.js', `3d/plans/${plan}.js`, '3d/modeles/agro.glb'];
  const plusRecent = Math.max(...sources.map((f) => statSync(f).mtimeMs));
  if (existsSync(fichierCle) && readFileSync(fichierCle, 'utf8') === cle && statSync(fichierCle).mtimeMs > plusRecent) {
    return Math.ceil(dureePlan * IPS);
  }
  rmSync(dossier, { recursive: true, force: true });
  mkdirSync(dossier, { recursive: true });
  const page = await navigateur.newPage({ viewport: { width: 1080, height: 1920 } });
  await servir(page);
  await page.goto(`${ORIGINE}/3d/plan.html?plan=${plan}&duree=${dureePlan}`);
  await page.waitForFunction(() => window.pret === true, null, { timeout: 120000 });
  const n = Math.ceil(dureePlan * IPS);
  for (let k = 0; k < n; k++) {
    await page.evaluate((t) => window.renderAt(t), k / IPS);
    await page.screenshot({ path: path.join(dossier, `${String(k).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 90 });
  }
  await page.close();
  writeFileSync(fichierCle, cle);
  return n;
}

/** Une seule image d'un plan 3D (avancement p de 0 a 1), pour le fond des scenes 2D. */
async function imageFond3d(navigateur, plan, p, chemin) {
  const page = await navigateur.newPage({ viewport: { width: 1080, height: 1920 } });
  await servir(page);
  await page.goto(`${ORIGINE}/3d/plan.html?plan=${plan}&duree=1`);
  await page.waitForFunction(() => window.pret === true, null, { timeout: 120000 });
  await page.evaluate((t) => window.renderAt(t), p);
  await page.screenshot({ path: chemin, type: 'jpeg', quality: 90 });
  await page.close();
}

const duree = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const ffmpeg = (args) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args]);

async function filmer(navigateur, nom, script, sortie) {
  const page = await navigateur.newPage({ viewport: { width: 1080, height: 1920 } });
  await servir(page);
  await page.goto(`${ORIGINE}/moteur.html`);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate((s) => window.charger(s), script);
  await page.waitForLoadState('networkidle');
  const total = Math.round((await page.evaluate(() => window.DUREE)) * IPS);
  const proc = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(IPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', sortie], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.renderAt(t), i / IPS);
    const image = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!proc.stdin.write(image)) await new Promise((r) => proc.stdin.once('drain', r));
  }
  proc.stdin.end();
  await new Promise((r) => proc.on('close', r));
  await page.close();
}

const noms = process.argv[2] ? [process.argv[2]] : Object.keys(SCRIPTS);
const navigateur = await chromium.launch(OPTIONS_NAVIGATEUR);
mkdirSync('tmp', { recursive: true });
mkdirSync('output', { recursive: true });

const versions = noms.flatMap((nom) => [
  { nom, sortie: nom, dossier: `voix-humaine/${nom}` },
  ...(existsSync(`voix-humaine/${nom}-wolof`) ? [{ nom, sortie: `${nom}-wolof`, dossier: `voix-humaine/${nom}-wolof` }] : []),
]);

for (const { nom: cle, sortie: nom, dossier } of versions) {
  const debut = Date.now();
  const script = structuredClone(SCRIPTS[cle]);
  // 1. Voix off scene par scene ; la scene dure au moins le temps de sa voix.
  const pistes = [];
  let humaines = 0;
  let t = 0;
  script.scenes.forEach((s, i) => {
    if (s.voix) {
      const f = `tmp/${nom}-voix-${i}.wav`;
      const brut = enregistrement(dossier, i);
      if (brut) {
        ffmpeg(['-i', brut, '-af', NETTOYAGE, '-ar', '44100', '-ac', '1', f]);
        humaines++;
      } else {
        execFileSync('.venv/Scripts/edge-tts', ['--voice', VOIX, `--rate=${script.debit ?? '+4%'}`, '--text', s.voix, '--write-media', f + '.mp3']);
        ffmpeg(['-i', f + '.mp3', f]);
      }
      const d = duree(f);
      s.duree = Math.max(s.duree, DEBUT_VOIX + d + MARGE_FIN);
      if (s.type === 'scene3d' && script.sousTitres !== false) s.sousTitres = sousTitres(s.voix, DEBUT_VOIX, d);   // sousTitres: false → aucun dans l'image
      pistes.push({ f, a: t + DEBUT_VOIX });
    }
    t += s.duree;
  });
  if (script.fond3d) {
    script.fondImage = `tmp/${nom}-fond.jpg`;
    await imageFond3d(navigateur, script.fond3d.plan, script.fond3d.p, script.fondImage);
  }
  // 2. Plans 3D (rendus pour la duree finale de leur scene), puis images du moteur.
  for (const [i, s] of script.scenes.entries()) {
    if (s.type !== 'scene3d') continue;
    const dossier3d = `tmp/${nom}-3d-${i}`;
    const debut3d = Date.now();
    s.images = { dossier: dossier3d, n: await rendre3d(navigateur, s.plan, s.duree, dossier3d) };
    console.log(`  plan 3D « ${s.plan} » : ${s.images.n} images en ${((Date.now() - debut3d) / 1000).toFixed(0)} s`);
  }
  const muette = `tmp/${nom}-muette.mp4`;
  await filmer(navigateur, nom, script, muette);
  // 3. Musique a la bonne duree, puis melange voix + musique, et assemblage final.
  const musique = `tmp/${nom}-musique.wav`;
  execFileSync('python', ['musique.py', t.toFixed(2), musique, script.musique]);
  const entrees = pistes.flatMap((p) => ['-i', p.f]);
  const voix = pistes.map((p, k) => `[${k + 2}:a]adelay=${Math.round(p.a * 1000)}:all=1[v${k}]`).join(';');
  const melange = `${voix};[1:a]volume=${VOLUME_MUSIQUE}[m];[m]${pistes.map((_, k) => `[v${k}]`).join('')}` +
    `amix=inputs=${pistes.length + 1}:normalize=0,alimiter=limit=0.95[a]`;
  ffmpeg(['-i', muette, '-i', musique, ...entrees, '-filter_complex', melange, '-map', '0:v', '-map', '[a]',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest', `output/${nom}.mp4`]);
  console.log(`output/${nom}.mp4 : ${t.toFixed(1)} s, voix humaine ${humaines}/${pistes.length}, fabrique en ${((Date.now() - debut) / 1000).toFixed(0)} s`);
}
await navigateur.close();
