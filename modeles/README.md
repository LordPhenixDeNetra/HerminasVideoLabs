# Galerie des modèles de vidéos AgroBoom

Chaque modèle a une planche d'aperçu (4 images de la vidéo d'exemple) dans ce dossier, et la vidéo complète dans
`../output/`. Format de tous les modèles : vertical 1080×1920, voix off française.

| # | Modèle | Aperçu | Vidéo d'exemple | Outil | Idéal pour | Fabrication |
|---|---|---|---|---|---|---|
| 1 | Fiches en cartes (icônes, pastilles, Boomy) | `01-fiches-cartes.jpg` | `fiche-express-oignon.mp4` | agroboom-videos | fiche culture, étapes, conseils | ~4 min |
| 2 | Alerte avec photos réelles | `02-alerte-cartes-photos.jpg` | `alerte-chenille-legionnaire.mp4` | agroboom-videos | ravageur, maladie, reconnaître + agir | ~4 min (+ photos sous licence libre) |
| 3 | 3D réaliste (Blender + Three.js) | `03-3d-realiste.jpg` | `goutte-a-goutte.mp4` | agroboom-videos | matériel, installation, avant / après | 5–7 min (+ modèles 3D à créer) |
| 4 | Infographie isométrique | `04-infographie-isometrique.jpg` | `goutte-a-goutte-iso.mp4` | lemo-opuscar | système, circuit, chiffres en icônes | ~2 min |
| 5 | Journal TV (sans bandeau de titre) | `05-journal-tv.jpg` | `agroboom-infos.mp4` | lemo-opuscar | nouveautés de l'app, annonces, tour d'horizon | ~1,5 min |
| 6 | Sketchnote (page de notes dessinée) | `06-sketchnote.jpg` | `compost.mp4` | lemo-opuscar | méthode en étapes, fiche à garder en affiche | ~5 min |
| 7 | Dessin sur tablette (crayon + couleur) | `07-dessin-tablette.jpg` | `tomate.mp4` | lemo-opuscar | ce qui change de couleur ou d'état (maturité, séchage, cuisson) | ~8 min |

Autres styles possibles (99 au total, non encore essayés pour AgroBoom) : galerie lemo-opuscar
https://lemomo-ai.github.io/lemo-opuscar/ — par exemple *Under the Microscope* (ravageurs), *Chalkboard*
(tableau noir), *Instruction Manual Art* (notice pas à pas), *Data Storytelling* (chiffres), *3D Map Explainer* (régions).
Les styles marqués ✦ demandent un générateur d'images : hors de portée sans lui.

Pour mettre à jour une planche après une nouvelle vidéo : 4 images à 12 %, 37 %, 62 % et 88 % de la durée,
300 px de large, côte à côte.

## Base d'éléments 3D (pour les modèles 3D)

Chaque élément a une planche de 3 angles dans `elements/` (refaire : `node 3d/apercu.mjs [nom…]`). Les cultures sont
construites par `3d/cultures.py` (Blender), les sols sont des matières de `3d/commun.js` (textures Poly Haven CC0).

| Élément | Planche | Nom 3D | Utilisé dans | Remarque |
|---|---|---|---|---|
| Mil (à chandelle) | `elements/mil.jpg` | `Mil` | — | un peu maigre |
| Maïs | `elements/mais.jpg` | `Mais` | — | |
| Arachide | `elements/arachide.jpg` | `Arachide` | — | stylisée |
| Niébé | `elements/niebe.jpg` | `Niebe` | — | |
| Oignon (violet de Galmi) | `elements/oignon.jpg` | `Oignon` | — | |
| Tomate | `elements/tomate.jpg` | `Tomate` | — | feuillage à étoffer |
| Jeune plant (maïs) | — | `Plant` | goutte-à-goutte, paillage | vert ou jauni (`sec`) |
| Sol de champ (terre rouge) | `elements/sol-champ.jpg` | `Champ` | goutte-à-goutte, paillage | |
| Sol craquelé | `elements/sol-craquele.jpg` | `Craquele` | goutte-à-goutte, paillage | |
| Latérite | `elements/sol-laterite.jpg` | `Laterite` | — | |
| Sol sableux (dior) | `elements/sol-dior.jpg` | `Dior` | — | plus brun que sable clair |
| Paille (paillis) | — | `paille()` dans `3d/effets.js` | paillage | |
| Gaine, goutteur, réservoir | — | `Gaine`, `Goutteur`, `Reservoir` | goutte-à-goutte | |
