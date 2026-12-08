# Vidéos motion design AgroBoom

Fabrique des vidéos verticales (1080 × 1920) à partir d'un script de scènes : page animée (`moteur.html`) filmée
image par image par Edge, voix off, musique, puis assemblage MP4 par ffmpeg. Aucun service payant.

## Installation (une fois)

```bash
npm install                                   # playwright-core (pilote Microsoft Edge, déjà installé sous Windows)
python -m venv .venv && .venv/Scripts/python -m pip install edge-tts   # voix de synthèse (secours)
```

Prérequis : Node.js, Python, ffmpeg dans le PATH, Microsoft Edge.

## Fabriquer

```bash
node filmer.mjs                          # toutes les vidéos de scripts.mjs
node filmer.mjs alerte-chenille-legionnaire
```

Les vidéos produites vont dans `output/` (non versionné).

## Fichiers

| Fichier | Rôle |
|---|---|
| `scripts.mjs` | Le contenu : scènes (`titre`, `etape`, `liste`, `photo`, `espacement`, `fin`), textes, icônes, pose de Boomy, phrase de la voix off |
| `moteur.html` | Le rendu et les animations de chaque type de scène |
| `assets/` | Boomy (7 poses) et le logo AgroBoom, copiés de l'app mobile (`assets/images/mascot`, `assets/icon/app-icon-1024.png`) : à recopier si la charte change |
| `filmer.mjs` | Voix → durées → images → ffmpeg (vidéo + voix + musique) |
| `musique.py` | Musique de fond générée par calcul (libre de droits) : `enjouee` ou `grave` |
| `texte-a-enregistrer.txt` | Texte et consignes pour la personne qui enregistre la voix |

## Plans 3D

Une scène `{ type: 'scene3d', plan: 'goutteur', titre, voix }` affiche un plan 3D en fond, avec titre et sous-titres
(découpés dans la phrase de la voix off). Le plan est rendu pour la durée exacte de sa scène.

| Fichier | Rôle |
|---|---|
| `3d/modeles.py` | **Blender** fabrique les modèles (bloc de terre en coupe, gaine, goutteur, plant, cailloux, réservoir) et les exporte dans `3d/modeles/agro.glb` : `blender -b -P 3d/modeles.py` |
| `3d/commun.js` | Base **Three.js** : ciel et lumière HDRI, terre texturée, feuilles, ombres de contact, flou de profondeur |
| `3d/plans/*.js` | Un fichier par plan (`parcelle-seche`, `reseau`, `goutteur`) : scène et animations, avec `p` de 0 à 1 sur la durée du plan |
| `3d/filmer-3d.mjs` | Régler un plan seul : `node 3d/filmer-3d.mjs goutteur 6 --image 3` (une image dans `3d/rendu/`), ou sans `--image` pour la vidéo du plan |
| `3d/ressources/` | Textures de sol et ciels HDRI de Poly Haven (CC0, voir `CREDITS.md`) |

Blender ne fait aucun rendu : les images sont calculées par la carte graphique dans Edge (environ 0,2 s par image).

## Voix humaine

Déposer un fichier par phrase dans `voix-humaine/<nom-de-la-video>/` nommé `01.ogg`, `02.m4a`… (le numéro est celui
de la scène, tous formats audio acceptés). Les enregistrements sont nettoyés automatiquement (bruit, silences,
volume). Une phrase manquante est lue par la voix de synthèse. Un dossier `voix-humaine/<nom>-wolof/` produit en plus
la version wolof. Ce dossier n'est pas versionné (voix de personnes réelles).

## Contenu

Les conseils agronomiques doivent être validés par un agronome avant diffusion (badge « EXEMPLE » tant que ce
n'est pas le cas). Crédits des photos : `photos/CREDITS.md`.
