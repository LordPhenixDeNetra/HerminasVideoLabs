# Brief vidéo — Le paillage : couvrir le sol pour garder l'eau

- **Nom de fichier :** `paillage` · **Version :** v1 · **Date :** 2026-12-09
- **Statut :** validé le 2026-12-09 → produit et livré le 2026-12-09
- **Outil :** agroboom-videos (modèle 3D réaliste + cartes)

## 1. Besoin
| | |
|---|---|
| But (ce que la personne fait après) | couvrir le sol de ses cultures avec de la paille ou des résidus |
| Message principal (une phrase) | « Couvrez le sol : il garde son eau. » |
| Public | agriculteurs qui lisent peu ou pas |
| Lit peu ou pas ? | oui → la voix dit tout, les images 3D montrent le geste et l'effet ; texte à l'écran limité aux mots-clés |
| Diffusion | fil vidéo de l'app AgroBoom |
| Échéance | test du skill (pas d'échéance) |
| À éviter | aucun produit chimique, aucune marque |

## 2. Forme
| | |
|---|---|
| Modèle (aperçu) | `modeles/03-3d-realiste.jpg` (exemple : `output/goutte-a-goutte.mp4`) |
| Format | vertical 1080×1920, 30 i/s |
| Durée visée | 45 s |
| Couleurs | habillage aux couleurs de l'app : vert `#52BE80`, ambre `#E8A93F`, fond `#0C110E` ; 3D aux couleurs réelles |
| Textes à l'écran / sous-titres | mots-clés courts ; sous-titres en fichier séparé `subtitles_fr.srt` |
| Zones à laisser libres | bas ≈ 20 %, bord droit ≈ 120 px, haut ≈ 8 % |
| Boomy | absent (choix « logo à la fin » seulement) |
| Fin | carton logo AgroBoom |
| Série | vidéo seule |

## 3. Voix (phrase par phrase)
| # | Texte dit | Durée estimée | Ce qu'on voit |
|---|---|---|---|
| 1 | En saison sèche, un sol nu perd son eau en quelques jours. | 5,2 s | 3D : parcelle au sol nu craquelé, plants fatigués, soleil haut |
| 2 | Le soleil et le vent la font s'évaporer. | 3,5 s | 3D en coupe : la terre humide se rétracte, des volutes montent du sol |
| 3 | La solution : couvrir le sol. C'est le paillage. | 3,9 s | carte titre « Le paillage » |
| 4 | Utilisez de la paille, des feuilles sèches ou des tiges de mil. | 5,2 s | cartes : paille · feuilles sèches · tiges de mil (icônes) |
| 5 | Étalez une couche de cinq à dix centimètres, sans toucher la tige des plants. | 6,1 s | 3D : la paille se dépose autour des plants ; repère « 5 à 10 cm » ; un anneau libre autour de la tige |
| 6 | Sous la paille, le sol reste humide bien plus longtemps. | 4,3 s | 3D en coupe : sol paillé humide à côté du sol nu sec |
| 7 | Moins d'arrosage, moins de mauvaises herbes. | 2,6 s | cartes : arrosoir barré · herbe barrée |
| 8 | Couvrez le sol : il garde son eau. | 3,0 s | 3D : parcelle paillée, plants verts ; puis carton logo |
| **Total** | 78 mots | **≈ 34 s** de voix + respirations, titre et fin → **≈ 45 s** | |

Voix : synthèse `fr-FR-HenriNeural` (débit −4 %), remplacée par la voix humaine quand elle arrive · Langue : français

## 4. Son
Musique calme (marimba, kalimba, guitare pincée) · bruitages discrets (vent léger, paille qui se pose) ·
voix ≈ 10 dB au-dessus de la musique · master −14 LUFS

## 5. Faits et droits
| Affirmation | Source | Statut |
|---|---|---|
| Un sol nu perd vite son eau par évaporation en saison sèche | pratique agronomique courante | à valider par un agronome |
| Paillage de 5 à 10 cm, sans toucher la tige | recommandations courantes de paillage | à valider |
| Moins d'arrosage, moins de mauvaises herbes | effets reconnus du paillage | à valider |

Matériel fourni : aucun (3D et textures CC0 déjà dans le dépôt) · Badge « EXEMPLE · contenu à valider » : **oui** ·
Crédits : textures et ciels Poly Haven (CC0), police Manrope (OFL), icônes Lucide (ISC)

## 6. Publication
Non demandée.

## 7. Choix pris par défaut
- Message principal et contenu : proposition de Claude acceptée (« C'est bon allez y »).
- Badge « EXEMPLE » gardé tant qu'aucun agronome n'a validé (non coché dans les choix de fin : à confirmer).
- Pas d'appel à l'action, vidéo seule, pas de texte de publication, rien de particulier à éviter.

## 8. Historique
| Date | Version | Remarque | Ce qui a été fait |
|---|---|---|---|
| 2026-12-09 | v1 | brief écrit puis validé (« Je valide ») | production lancée |
| 2026-12-09 | v1 | contrôle : sous-titres incrustés dans les plans 3D (contraire au brief) | désactivés (`sousTitres: false`) |
| 2026-12-09 | v1 | contrôle : mots surlignés peu lisibles sur la terre claire | voile sombre plus fort, vert plus clair (thème app) |
| 2026-12-09 | v1 | contrôle : son à −21 LUFS | remasterisé à −14 LUFS (mux.sh) |
| 2026-12-09 | v1 | contrôle : volutes de vapeur en carrés noirs | effet retiré ; l'assèchement se voit en coupe |
| 2026-12-09 | v1 | livré : `output/paillage.mp4` (40,3 s), `output/sous-titres/paillage_fr.srt` | — |
