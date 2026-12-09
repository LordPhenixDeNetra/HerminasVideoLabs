// Sous-titres séparés d'une vidéo : node srt.mjs <nom>  → output/sous-titres/<nom>_fr.srt
// Même minutage que filmer.mjs (scène = max(durée, début voix + voix + marge)) ; une ligne ≤ 36 caractères à la fois.
// Le dossier sous-titres/ et le nom différent de la vidéo empêchent les lecteurs de les afficher tout seuls.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { SCRIPTS } from './scripts.mjs';

const nom = process.argv[2], DEBUT_VOIX = 0.35, MARGE_FIN = 0.7;
const duree = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const decoupe = (s, max = 36) => { const out = []; let cur = '';
  for (const m of s.split(' ')) { const e = (cur + ' ' + m).trim(); if (e.length > max && cur) { out.push(cur); cur = m; } else { cur = e; if (/[,:.?!]$/.test(m) && cur.length > max * .55) { out.push(cur); cur = ''; } } }
  if (cur) out.push(cur); return out; };
const hms = (s) => new Date(s * 1000).toISOString().slice(11, 23).replace('.', ',');

let t = 0, n = 0; const lignes = [];
SCRIPTS[nom].scenes.forEach((s, i) => {
  const d = duree(`tmp/${nom}-voix-${i}.wav`), parts = decoupe(s.voix), tot = parts.reduce((a, p) => a + p.length, 0);
  let u = t + DEBUT_VOIX;
  parts.forEach((p) => { const dd = d * p.length / tot; lignes.push(`${++n}\n${hms(u)} --> ${hms(u + dd)}\n${p}\n`); u += dd; });
  t += Math.max(s.duree, DEBUT_VOIX + d + MARGE_FIN);
});
mkdirSync('output/sous-titres', { recursive: true });
writeFileSync(`output/sous-titres/${nom}_fr.srt`, lignes.join('\n'));
console.log(`output/sous-titres/${nom}_fr.srt : ${n} lignes, ${t.toFixed(1)} s`);
