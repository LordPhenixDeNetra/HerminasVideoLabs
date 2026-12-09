---
name: agroboom-video
description: Cadrage et production des vidéos AgroBoom (outils agroboom-videos et lemo-opuscar). À utiliser dès que l'utilisateur demande une vidéo, un short, une animation, un tutoriel, une fiche, une alerte ou une annonce en vidéo, une nouvelle version d'une vidéo, une série de vidéos, ou d'essayer un nouveau style. Montre les modèles, pose toutes les questions en un seul tour, écrit un brief à valider, puis encadre la production, la relecture, la livraison et les retours. Rien n'est fabriqué avant la validation du brief.
---

# Vidéos AgroBoom : du besoin à la livraison

**Principe :** aucune voix, aucune image, aucun code de film avant un **brief validé** par l'utilisateur
(« Je valide »). On parle français. On ne devine pas un besoin : on le fait décrire, on propose, on fait valider.

## Emplacements (à résoudre une fois par session, avant tout)

Les chemins de ce skill s'écrivent `<AGROBOOM_VIDEOS>` (outil et galeries, obligatoire) et `<LEMO_OPUSCAR>` (outil des
styles dessinés, facultatif). Les trouver dans cet ordre, puis les utiliser partout :
1. les variables d'environnement `AGROBOOM_VIDEOS` et `LEMO_OPUSCAR`, si elles existent ;
2. si ce fichier est lu depuis un dépôt (`<dépôt>/.claude/skills/agroboom-video/`) : ce dépôt, et l'autre outil dans
   un dossier voisin du même parent (`../agroboom-videos`, `../lemo-opuscar`) ;
3. les emplacements habituels du PC d'origine : `N:\dev\agroboom-videos` et `N:\dev\lemo-opuscar` ;
4. sinon chercher un dossier qui contient `filmer.mjs` + `scripts.mjs` (agroboom-videos) ou `AGENTS.md` + `core/render/`
   (lemo-opuscar) ; en dernier recours, demander le chemin **une fois**, puis proposer de définir la variable
   d'environnement pour les sessions suivantes.
Si lemo-opuscar est introuvable : ne proposer que les modèles agroboom-videos, et dire qu'on peut l'installer
(`git clone https://github.com/lemomo-ai/lemo-opuscar`). Les scripts des films lisent les mêmes variables
(`AGROBOOM_VIDEOS`, avec le chemin du PC d'origine par défaut).

**Fichiers de ce skill** (à lire au moment indiqué, pas avant) :

| Fichier | Quand le lire |
|---|---|
| `references/questions.md` | étape 3 : la banque complète de questions, avec options et recommandations |
| `templates/brief.md` | étape 4 : le modèle de brief à remplir |
| `references/production.md` | étape 5 : règles de fabrication (zones sûres, accessibilité, droits, son, nommage, versions) |
| `references/livraison.md` | étape 6 : la liste de contrôle avant de livrer et le message de livraison |

## 0. Quel parcours ?

| La demande | Parcours |
|---|---|
| Nouvelle vidéo, nouveau sujet, nouveau style, nouvelle série | **complet** : étapes 1 à 7 |
| Nouvelle version d'une vidéo existante avec changement de fond (contenu, modèle, durée, public) | **complet**, en partant du brief existant : ne reposer que les questions touchées |
| Retouche d'une vidéo déjà validée (son, couleur, une phrase, un cadrage) | **court** : appliquer, puis étape 6 (contrôle) et étape 7 (version + historique) |
| Question sur les modèles, les styles, les outils | répondre, montrer la galerie ; pas de brief |

En cas de doute entre complet et court, demander en une phrase.

## 1. S'informer avant de questionner

- Lire `<AGROBOOM_VIDEOS>\modeles\README.md` : les modèles de vidéos, et la **base d'éléments 3D** (cultures, sols,
  objets) avec leurs planches dans `modeles\elements\`.
- Chercher un brief existant sur le même sujet (`<AGROBOOM_VIDEOS>\briefs\`, `<LEMO_OPUSCAR>\films\*\brief.md`) :
  ne pas reposer ce qui est déjà décidé ; une série reprend les choix de sa première vidéo.
- Sujet lié à l'app (fonctions, nouveautés) : vérifier les faits dans les dépôts (commits, specs) et leur statut
  réel (en production, ou seulement sur la branche de développement).
- Sujet agronomique : noter les points qui demanderont une source ou un agronome.

## 2. Montrer les modèles

- Choisir les 2 ou 3 modèles qui servent le mieux le **but** de la vidéo (pas seulement le sujet) ; en recommander un
  et dire pourquoi en une ligne.
- Ouvrir leurs planches : `start "" "<AGROBOOM_VIDEOS>\modeles\<fichier>.jpg"` ; donner le chemin de la vidéo
  d'exemple dans `<AGROBOOM_VIDEOS>\output\`.
- Style lemo-opuscar jamais essayé : donner le lien de sa démo (https://lemomo-ai.github.io/lemo-opuscar/), dire
  qu'il faudra des images de contrôle avant le film, et le temps prévu. Styles marqués ✦ : impossibles sans
  générateur d'images, le dire.

## 3. Poser toutes les questions, en un seul tour

Lire `references/questions.md` et suivre son ordre : **deux ou trois appels `AskUserQuestion` à la suite**
(choix fermés, option recommandée en premier avec « (Recommandé) »), puis **un seul message** de questions
ouvertes. Le tout forme un seul tour, avant tout travail. Sauter tout ce que
la demande, le brief existant ou le dépôt disent déjà.

**Attendre toutes les réponses.** Ensuite, plus aucune question : ce qui reste ouvert prend l'option recommandée,
notée comme telle dans le brief. Si une réponse change ce qui peut être fait (impossible, trop long, faux),
le dire tout de suite avec une alternative.

## 4. Écrire le brief et le faire valider

- Copier `templates/brief.md` vers `<AGROBOOM_VIDEOS>\briefs\<nom>.md` (outil agroboom-videos) ou
  `<LEMO_OPUSCAR>\films\<nom>\brief.md` (lemo-opuscar), et tout remplir : rien ne reste « à définir ».
- Le texte de la voix est écrit **phrase par phrase**, avec la durée estimée (≈ 2,3 mots par seconde) : la somme doit
  tenir dans la durée demandée, sinon couper ou proposer plus long.
- Envoyer un résumé de 8 à 12 lignes (but, public, modèle, durée, diffusion, voix, présentation, points sensibles)
  et demander « Je valide ? ». Toute modification → mettre à jour le brief → redemander.
- Nouveau style ou nouveau modèle : après la validation, fabriquer d'abord **2 ou 3 images de contrôle**, les
  montrer, attendre l'accord, puis seulement le film complet.

## 5. Produire

Lire `references/production.md` et l'appliquer. Respecter l'ordre : textes de la voix → voix → minutage →
images → musique et bruitages → mixage → rendu → master. Garder dans le dossier du projet tout ce qui permet de
refaire la vidéo d'une commande (`build.sh` ou `node filmer.mjs <nom>`), les crédits et les sources.

## 6. Contrôler et livrer

Lire `references/livraison.md` : dérouler toute la liste de contrôle, corriger en un seul tour, recontrôler, puis
livrer avec le message type (où est la vidéo, ce qui a été vérifié, **ce qui n'a pas pu l'être** — le son n'est pas
écouté par Claude —, ce qui reste à faire : validation agronome, voix humaine…).

## 7. Retours, versions et historique

- Chaque retour de l'utilisateur est noté dans la section « Historique » du brief (date, remarque, ce qui a été fait).
- Une nouvelle version remplace `output/<nom>.mp4` ; l'ancienne est rangée dans `output/archives/<nom>-v<N>.mp4`.
- Un retour qui vaut pour toutes les vidéos (une préférence) : proposer de l'ajouter comme option recommandée dans
  `references/questions.md`, sans l'imposer.
- Ne rien commiter dans `agroboom-videos` ni dans `lemo-opuscar` : l'utilisateur gère ces dépôts lui-même.
