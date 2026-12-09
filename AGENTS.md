# AGENTS.md — agroboom-videos

Consignes pour tout agent de code qui travaille dans ce dépôt. Langue du projet : **français** (code, commentaires,
documents, messages à l'utilisateur).

## Le projet

Fabrique les vidéos courtes verticales d'AgroBoom (1080 × 1920, 30 i/s) entièrement par code : aucune vidéo générée
par IA, aucun service payant. Deux familles de modèles :

- **Cartes animées** (`moteur.html`) : titres, étapes, listes, photos, comparaisons, fin ; filmées image par image
  par Microsoft Edge, puis assemblées par ffmpeg avec la voix et la musique.
- **3D réaliste** (`3d/`) : modèles construits par script dans Blender, scènes et rendu faits par Three.js dans
  Edge ; un plan 3D devient une scène `scene3d` des cartes animées.

Les styles dessinés (infographie isométrique, journal TV, sketchnote, dessin sur tablette…) se font avec l'outil
voisin **lemo-opuscar** (dépôt public `github.com/lemomo-ai/lemo-opuscar`), dans son dossier `films/<nom>/` ; les
vidéos finies sont copiées dans `output/` de ce dépôt.

## Avant toute vidéo : le cadrage

Aucune voix, aucune image, aucun code de film avant un **brief validé** par l'utilisateur. La méthode complète
(modèles à montrer, questions, brief, production, contrôle, livraison, versions) est décrite dans
`.claude/skills/agroboom-video/` : `SKILL.md`, puis `references/` et `templates/brief.md`. Elle vaut pour tout
agent, quel que soit l'outil utilisé. Une simple retouche d'une vidéo déjà validée n'a pas besoin de brief.

## Arborescence

| Chemin | Rôle |
|---|---|
| `scripts.mjs` | Le contenu de chaque vidéo : scènes, textes, icônes, voix, thème, musique, options (`debit`, `sousTitres`, `fond3d`) |
| `moteur.html` | Rendu et animations des scènes ; thèmes de couleurs (`theme-app` = couleurs de l'app) |
| `filmer.mjs` | Chaîne de fabrication : voix → durées → plans 3D → images → musique → mixage → `output/<nom>.mp4` |
| `serveur.mjs` | Sert les fichiers du dépôt à Edge (`http://agroboom.local/`) |
| `musique.py` | Musique synthétisée (`enjouee`, `grave`, `calme`), sans échantillon externe |
| `srt.mjs` | Sous-titres séparés : `output/sous-titres/<nom>_fr.srt` |
| `3d/commun.js` | Monde 3D commun : ciel HDRI, matières (sols, feuilles…), coupe du sol, plants |
| `3d/plans/*.js` | Un fichier par plan 3D ; `apercu.js` sert aux planches de la galerie |
| `3d/modeles.py`, `3d/cultures.py` | Modèles Blender → `3d/modeles/agro.glb` |
| `3d/effets.js` | Effets partagés (paille) |
| `3d/ressources/` | Textures et ciels Poly Haven (CC0), crédités dans `CREDITS.md` |
| `assets/` | Logo AgroBoom et poses de la mascotte Boomy |
| `photos/` | Photos réelles sous licence libre, créditées dans `CREDITS.md` |
| `modeles/` | Galerie : aperçus des modèles de vidéos et des éléments 3D (`README.md`, `elements/`) |
| `briefs/` | Un brief par vidéo, avec son historique de retours |
| `output/` | Vidéos finies (non versionné) ; `archives/` pour les anciennes versions, `sous-titres/` |
| `voix-humaine/<nom>/NN.*` | Enregistrements humains, qui remplacent la voix de synthèse (non versionné) |

## Commandes

Prérequis : Node.js, Python, ffmpeg dans le PATH, Microsoft Edge, Blender 4.5 (pour les modèles 3D seulement).

```bash
npm install
python -m venv .venv && .venv/Scripts/python -m pip install edge-tts
node filmer.mjs <nom>                         # fabrique output/<nom>.mp4 (toutes les vidéos sans argument)
node srt.mjs <nom>                            # sous-titres séparés
blender -b -P 3d/modeles.py                   # reconstruit 3d/modeles/agro.glb
node 3d/filmer-3d.mjs <plan> [duree] [--image t]   # tester un plan 3D seul (image fixe à l'instant t)
node 3d/apercu.mjs [element…]                 # planches de la galerie modeles/elements/
```

Le son sortant de `filmer.mjs` est autour de −21 LUFS : remasteriser à −14 LUFS avec `core/render/mux.sh` de
lemo-opuscar avant de livrer. Les plans 3D sont mis en cache dans `tmp/` (clé : plan + durée ; refaits si
`commun.js`, le plan ou `agro.glb` changent).

## Règles de travail

- Rien d'important dans le bas de l'image (≈ 20 %), recouvert par les contrôles des lecteurs et des applications.
- Contenu agronomique : badge « EXEMPLE · contenu à valider » tant qu'un agronome n'a pas validé ; une fonction de
  l'app pas encore en production se dit « arrive bientôt », jamais « disponible ».
- Ressources tierces : seulement CC0, domaine public, CC BY (crédité) ou matériel fourni avec droit d'usage ;
  polices OFL ; chaque ajout est noté dans le `CREDITS.md` du dossier concerné.
- Chaque vidéo livrée se refait d'une seule commande ; on ne laisse pas de fichier de travail hors de `tmp/`.
- Vérifier avant de livrer : planche-contact, `blackdetect`, niveau sonore ; dire ce qui n'a pas pu être vérifié
  (l'écoute du son).
- Git : l'utilisateur commite et pousse lui-même ; ne jamais lancer `git commit` ni `git push`. Aucune mention d'un
  agent ou d'un outil d'IA comme auteur ou co-auteur dans les commits, les demandes de fusion ou les fichiers versionnés.
