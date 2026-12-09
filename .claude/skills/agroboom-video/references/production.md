# Règles de production (étape 5)

## Outils et emplacements
- **agroboom-videos** (`N:\dev\agroboom-videos`) : script dans `scripts.mjs`, fabrication `node filmer.mjs <nom>`,
  scènes 3D dans `3d/plans/`, voix humaines dans `voix-humaine/<nom>/NN.*` (et `<nom>-wolof/`).
- **lemo-opuscar** (`N:\dev\lemo-opuscar`) : un dossier par film `films/<nom>/` avec `TREATMENT.md`, `brief.md`,
  `lines.json`, `voix.py`, `mix.py`, `build.sh`, `CREDITS`. Suivre aussi `AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md`
  et le `STYLE.md` du style ; lire la démo du style **après** avoir écrit le traitement, pour ses techniques seulement.
  Rendu avec Edge : `PLAYWRIGHT_CHROME="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"`.
- Sortie finale : `N:\dev\agroboom-videos\output\<nom>.mp4` ; versions précédentes dans `output/archives/`.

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
