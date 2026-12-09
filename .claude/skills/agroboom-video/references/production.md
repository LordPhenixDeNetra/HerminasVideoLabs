# Règles de production (étape 5)

## Outils et emplacements
- **agroboom-videos** (`<AGROBOOM_VIDEOS>`) : script dans `scripts.mjs`, fabrication `node filmer.mjs <nom>`,
  scènes 3D dans `3d/plans/`, voix humaines dans `voix-humaine/<nom>/NN.*` (et `<nom>-wolof/`).
- **lemo-opuscar** (`<LEMO_OPUSCAR>`) : un dossier par film `films/<nom>/` avec `TREATMENT.md`, `brief.md`,
  `lines.json`, `voix.py`, `mix.py`, `build.sh`, `CREDITS`. Suivre aussi `AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md`
  et le `STYLE.md` du style ; lire la démo du style **après** avoir écrit le traitement, pour ses techniques seulement.
  Rendu avec Edge : `PLAYWRIGHT_CHROME="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"`.
- Sortie finale : `<AGROBOOM_VIDEOS>\output\<nom>.mp4` ; versions précédentes dans `output/archives/`.
- **agroboom-videos, deux pièges connus** : (1) `filmer.mjs` incruste des sous-titres dans les plans 3D par défaut →
  `sousTitres: false` dans le script si le brief n'en veut pas dans l'image ; (2) son final ≈ −21 LUFS → remasteriser :
  extraire le son puis `sh <LEMO_OPUSCAR>/core/render/mux.sh output/<nom>.mp4 son.wav sortie.mp4 30 0`.
  Sous-titres séparés : `node srt.mjs <nom>` → `output/sous-titres/<nom>_fr.srt`.

## Base d'éléments 3D (agroboom-videos)
- Cultures : `3d/cultures.py` (Mil, Mais, Arachide, Niebe, Oignon, Tomate) appelé par `3d/modeles.py`
  (`blender -b -P 3d/modeles.py` → `3d/modeles/agro.glb`) ; sols : matières `Champ`, `Craquele`, `Laterite`, `Dior`
  (`3d/commun.js`, textures Poly Haven CC0 créditées dans `3d/ressources/CREDITS.md`).
- Tout nouvel élément : l'ajouter à la base (Blender ou matière), refaire sa planche avec `node 3d/apercu.mjs <nom>`
  (→ `modeles/elements/<nom>.jpg`) et l'inscrire dans le tableau des éléments de `modeles/README.md`.

## Image
- Vertical 1080×1920, 30 i/s. Le sujet occupe au moins un tiers de la hauteur aux moments clés.
- **Zones recouvertes** (contrôles du lecteur, TikTok, Reels, fil de l'app) : le bas ≈ 20 %, le bord droit
  ≈ 120 px (boutons), le haut ≈ 8 %. Rien d'important dedans sauf choix contraire écrit dans le brief.
- Couleurs du brief, appliquées partout (fonds, accents, tampons, éclats) : pas de reste de la palette d'origine.
- Logo : `assets/logo-agroboom.png` (jamais l'ancien logo AgriTech). Boomy : `assets/boomy/boomy-<pose>.webp`.
- Un texte reste à l'écran au moins (lettres ÷ 15 + 1,5) s ; 2 lignes au plus ; jamais sur un fond qui le noie.
- Aucune image noire, aucune image vide pendant un mouvement ; une action visible toutes les 1 à 2 s.

## Public qui lit peu
- La voix dit tout l'essentiel ; l'écran le montre en images (icônes, gestes, couleurs), le texte ne fait qu'appuyer.
- Une idée par plan, phrases courtes, chiffres dits en toutes lettres, répétition du message à la fin.

## Voix
- Texte en phrases courtes ; noms propres et sigles écrits comme ils se prononcent dans le champ `say`.
- Synthèse : `fr-FR-HenriNeural` (débit −4 % pour un ton d'enseignant, +4 % pour une annonce).
- Voix humaine : préparer `texte-a-enregistrer.txt` (une phrase par ligne, numérotée comme les fichiers attendus),
  la déposer dans `humain/` ou `voix-humaine/<nom>/` ; elle remplace la synthèse au prochain rendu.

## Son
- Voix compressée, ≈ 10 dB au-dessus de la musique ; musique baissée d'environ 8 dB et creusée 300 Hz–4 kHz sous la voix.
- Bruitages au niveau choisi dans le brief ; par défaut discrets (crayon et plume ≈ −10 dB des réglages d'origine des
  démos, aigus adoucis, presque muets sous la voix).
- Au moins un temps de silence ou de quasi-silence avant le moment fort. Master −14 LUFS, crête ≤ −1 dBTP.

## Faits, droits, crédits
- Chaque chiffre et chaque affirmation a sa source dans le brief (section 5).
- Fonction de l'app pas en production : « arrive bientôt ». Montants inventés : étiquette « EXEMPLE ».
- Photos : seulement CC0, domaine public, CC BY (crédit affiché) ou matériel fourni avec droit d'usage ; jamais
  CC BY-SA ni « droits inconnus » sans accord explicite. Polices : OFL. Musique et bruitages : synthétisés ou CC0.
- Fichier `CREDITS` dans le projet ; crédits visibles à l'écran quand la licence l'exige.

## Sous-titres et fichiers annexes
- Fichier séparé : `subtitles_fr.srt` (jamais le même nom que la vidéo, sinon les lecteurs l'affichent tout seuls).
- Sous-titres dans l'image : une ligne à la fois, ≤ 36 caractères, hors des zones recouvertes, ≥ max(1,8 s ; voix + 0,6 s).

## Nommage et série
- `<nom>` en minuscules et tirets ; une série partage un préfixe (`fiche-…`, `alerte-…`) et reprend l'ouverture, la
  fin, la voix et les couleurs de son premier épisode.
