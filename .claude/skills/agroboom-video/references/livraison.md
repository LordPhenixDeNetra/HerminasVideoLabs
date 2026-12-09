# Contrôle et livraison (étape 6)

## Liste de contrôle (tout cocher avant de livrer)

**Image**
- [ ] Planche-contact (une image toutes les 1,5 s) regardée en entier ; aucun plan vide, aucun texte coupé.
- [ ] `ffmpeg -i <vidéo> -vf blackdetect=d=0.1 -an -f null -` ne trouve aucune image noire.
- [ ] Rien d'important dans les zones recouvertes (bas ≈ 20 %, bord droit, haut), sauf choix écrit dans le brief.
- [ ] Couleurs, logo, Boomy et fin conformes au brief ; aucun reste de la palette d'origine du style.
- [ ] Chaque texte assez longtemps à l'écran pour être lu.

**Son**
- [ ] Loudness mesurée ≈ −14 LUFS, crête ≤ −1 dBTP (sortie de `mux.sh` ou `ebur128`).
- [ ] Voix toutes présentes, dans l'ordre du brief ; voix humaine utilisée là où elle existe.
- [ ] Bruitages au niveau demandé.

**Faits et droits**
- [ ] Chaque chiffre et affirmation correspond au brief (section 5) ; « arrive bientôt » / « EXEMPLE » là où il faut.
- [ ] Badge « EXEMPLE · contenu à valider » présent ou retiré selon le brief.
- [ ] `CREDITS` complet ; crédits à l'écran si la licence l'exige.

**Fichiers**
- [ ] Vidéo copiée dans `N:\dev\agroboom-videos\output\<nom>.mp4` ; ancienne version dans `output/archives/`.
- [ ] `subtitles_fr.srt` (si demandé) ; texte de publication (si demandé).
- [ ] Le projet se refait d'une commande ; brief à jour (statut, historique).

Corriger tout ce qui est trouvé en un seul tour, puis recontrôler. Un problème qui demande un vrai changement
de contenu ou de forme : le dire à l'utilisateur au lieu de le trancher seul.

## Message de livraison (modèle)

> **Vidéo prête : `<nom>.mp4`** (durée, format) — `N:\dev\agroboom-videos\output\<nom>.mp4`
>
> Ce qu'on y voit : 2 ou 3 lignes.
>
> Vérifié : planche-contact, images noires, zones recouvertes, loudness −14 LUFS, faits du brief.
> **Pas vérifié : l'écoute du son** (à faire de votre côté, surtout l'équilibre voix / musique / bruitages).
>
> Reste à faire : validation agronome · voix humaine · version wolof · texte de publication (selon le cas).
>
> Fichiers : brief, sous-titres, crédits, commande pour refaire.

Rien n'est commité ; l'utilisateur gère les dépôts.
