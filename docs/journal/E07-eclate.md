# E07 — La machine à capsules (éclaté) — journal de l'agent `eclate`

21/12. Planches brouillon, sans voix, aucun crédit. Rien dans `renders/`.

## Choix
- **Ordre des organes** : ① lames, ② pompe, ③ plaque. C'est l'ordre réel (le levier se ferme, puis la pompe part) et celui qui laisse l'eau courir d'une traite, de la pompe à la tasse.
- **Le chauffe-eau** est une ligne de l'étape ②, sans numéro (la page n'a pas d'étape sans numéro).
- **Le chiffre** : « environ 30 microns d'alu ». Le rythme de la pompe n'est pas chiffré : à l'image il est ralenti.
- **L'opercule** est construit dans `eclate.py` (pas dans Sculta) : un maillage par carreau autour des 21 reliefs, cinq formes (`gonfle`, `plaque`, `d0` à `d2`), quatre pétales par relief à la déchirure.
- **La capsule** : aluminium anodisé vert (la charte), opercule argent, cône lisse ; aucune forme ni couleur de gamme.
- **La boucle** : la capsule trouée sort par le haut, une neuve descend et arrive à la vitesse de l'image 0.
- **Image 0** : quatre candidates (`E07_CAND` A à D : trois quarts, basse, haute sur la fente, côté gauche). **C** retenue : la fente noire ouverte sous la capsule qui tombe, la capsule à 47 % de la largeur, la fenêtre du matin, la tasse sous le bec. A et B la montraient au-dessus d'un bloc noir sans dire « fente » ; D de face par le fond.
- **L'ouverture** : seule la ligne d'eau s'écarte (cage, capsule, café, opercule levé hors de l'axe pour se voir, plaque) ; le capot s'efface avec la cuisine ; le bec, qui n'est pas nommé, s'efface pendant l'ouverture et revient à la fermeture.
- **La déchirure** : coupe de côté pendant que l'alu gonfle et se plaque, puis la plaque et le bec passent en verre (contour seul, les reliefs gardent un corps) et la caméra tourne vers la face de l'opercule : les carreaux s'ouvrent du centre vers le bord, l'orange du café derrière, puis les jets. Le contre-jour baisse pendant ce temps (l'opercule le reflétait en blanc).
- **Couverture** : 3,9 s (l'éclaté ouvert), « Ta capsule à café / n'a *aucun trou* » ; essayée aussi sur la coupe à 12,9 s, moins lisible.

## Reconstitué, agrandi, rapproché (dans `sources`)
- Reconstitué : la capsule entière, les lames, le levier et sa bielle, l'intérieur de la pompe, du chauffe-eau et du bec. Rapproché : réservoir, pompe, chauffe-eau en ligne contre le groupe ; pas de débitmètre. Agrandi : l'opercule, les tôles, les reliefs ; ralenti : le piston (≈ 3 coups/s), la montée en pression.

## Pièges
- **Le curseur 3D** : après `E.origin()`, il reste où le dernier pivot l'a posé ; tout `primitive_*_add` sans `location` s'y pose (le réservoir et toute la cuisine étaient décalés de −9 cm). Toujours `location=(0, 0, 0)`.
- `cut_shader` ne hachure que les matières `laiton…` : la cage, la plaque, le chauffe-eau et le bec s'appellent `laiton_cage`… puis leur coupe est recolorée (comme l'E04).
- Les salissures du moteur baissées sur tout (0,16 → 0,05).
- Les perles blanches de `flow_tube` sur un filet de café se recolorent en ambre.
- La largeur d'un bloc « réponse » est celle de sa ligne la plus longue : une sous-ligne trop longue fait sortir les grosses lignes de la zone (`check`).
- D'autres dossiers lancent Blender par petites rafales : attendre avant chaque planche (`tasklist`), une boucle courte suffit.

## À changer ailleurs
- `kit/blender/sdb/eclate.py → origin()` : remettre le curseur 3D à l'origine après `origin_set` (sinon tout objet ajouté ensuite sans `location` se décale).
- `kit/blender/sdb/eclate.py → flow_tube()` : un argument `bead` (couleur des perles), blanc en dur aujourd'hui.
- `kit/blender/sdb/eclate.py → BASE` : `alu`, `cafe`, `cuivre`, `capsule` (vert anodisé) servent à plusieurs éclatés (E04, E07) ; et `cut_shader` : un drapeau `section` au lieu de `key.startswith("laiton")` (déjà demandé par l'E04).
- `kit/eclate/etiquettes.html` : une étape sans numéro (le chauffe-eau, ici dit dans l'étape ② faute de mieux).
- `scripts/eclate.mjs → check` : l'alerte « la légende donne la réponse » attrape « l'eau » dans une question qui ne la donne pas ; un mot de la réponse ne devrait compter que s'il est la réponse au C.

## État
- Planche finale : `C:/Users/merwa.ORDI-MERWAN/AppData/Local/Temp/claude/s/919341724601/scratchpad/e07/planche-finale.png` ; déchirure : `…/e07/planche-dechirure.png` ; couverture d'essai : `…/e07/couverture.png`.
- `check` : aucun ✗ ; restent les ⚠ de la voix (pas enregistrée), du film et de la piste (pas rendus), de la couverture (essai hors `renders/`).

## Retouche du 21/12 : état (arrêtée sur PAUSE du coordinateur, carte graphique réservée)

Fichiers modifiés : `episodes/E07-machine-a-capsules/blender/eclate.py`, `sculta/detail.sculta` (puis `eclate -- E07 coupe` relancé : ✓, 17 pièces). `eclate.json` non touché (la ligne « agrandies » des lames reste à écrire dans `sources`). Les deux fichiers sont valides (syntaxe vérifiée), la caméra par défaut reste la candidate C.

1. **Image 0 / boucle — en cours.** Ajouté dans le lieu (s'efface avec la cuisine) : réservoir d'eau en verre à l'arrière (x −20,4 → −15,7, monté jusqu'à z 8,6, eau visible jusqu'à 5,6), son couvercle, son pied, une buse inox sous le bec. Candidates E, F, G, H rendues (`…/scratchpad/e07/r/cands1.png`) : E (trois quarts avant, haut) et H (presque de face, haut) lisent enfin « machine à café » (tête au-dessus de la tasse, bec, levier, deux boutons), mais la capsule n'y fait que ≈ 37 % de la largeur et le réservoir (alors trop bas) restait caché derrière la tête. Le réservoir a été remonté et trois candidates plus serrées écrites dans `CANDS` (I = H plus près, objectif 18 ; J = plus bas, le réservoir au-dessus de la tête ; K = E plus près), **jamais rendues**. À faire : planche I/J/K à 270 px, choisir, mettre la lettre par défaut (`os.environ.get("E07_CAND", "C")`), vérifier image 0 = dernière image.
2. **Café brun — fait, pas vérifié à l'image.** Tubes de café (jets, bec) : `coffee()` → opaque brun foncé (0,050 / 0,021 / 0,008), stries de crème plus claire, perles éteintes, lueur brune faible ; tube à perles gardé pour l'eau seule. Gouttes de la déchirure brunes, émission 0,30. Café de la tasse (0,075 / 0,036 / 0,015), émission 0,16. Café moulu moins rouge (grain 0,016 → 0,090 brun), lueur de l'eau chaude brun chaud et ×0,30 au lieu de ×1,5. Risque : trop sombre sur fond sombre à 12–16 s.
3. **Lames — fait, pas vérifié à l'image.** Agrandies dans `detail.sculta` (0,88 cm de haut au lieu de 0,60, pointe à −2,05 au lieu de −2,32, 1,6 mm d'épaisseur), matière propre `lame` (acier clair) avec un liseré émissif (Layer Weight) ; pendant l'éclaté elles glissent de 2 cm vers l'entrée de la cage (2,2 → 4,9 s) ; l'instant `lames_percent` suit la pointe plus longue (seuil −0,82). À vérifier à 3,9 et 7 s ; vérifier aussi que la pointe ne traverse pas la coque de la capsule de façon visible avant 6,45 s.
4. **Verre de la plaque à 15,3 s — fait, pas vérifié à l'image.** Le grand anneau du bec presque effacé (contour ×0,05, aucun fond), la plaque garde un contour plus fin (Facing³ × 0,24 + 0,012, reliefs 0,06).

Pas vérifié : aucune planche après les défauts 2 à 4, pas de `eclate -- E07 check`, pas de `planche-finale-v2.png` ni `planche-dechirure-v2.png`.

## Reprise après le redémarrage (orchestrateur, 21/12)

Où on en est : l'éclaté est monté et `check` passait sans ✗ AVANT la retouche (4 ⚠ attendus : voix, piste, film, couverture). Devis du jour : 379 caractères, ≈ 190 crédits, rien d'enregistré. La retouche demandée par la session du planning (image 0, café brun, lames, plaque en verre) est à moitié faite : voir la section « Retouche du 21/12 : état » juste au-dessus.

À faire, dans l'ordre, une fois la carte graphique libre (jamais pendant le sapin ni l'extincteur, ne couper aucun rendu) :
1. Planche des candidates I, J, K à 270 px (`E07_CAND`), choisir ; capsule ≥ 40 % de la largeur, réservoir visible, lecture « machine à café » en un tiers de seconde ; mettre la lettre retenue par défaut ; vérifier image 0 = dernière image.
2. Regarder à l'image les défauts 2-4 : café brun lisible (pas noir sur noir) entre 12 et 16 s ; lames à 3,9 et 7 s, aucune pointe dans la capsule avant 6,45 s ; plaque lisible à 15,3 s.
3. Ajouter dans `eclate.json → sources` la ligne « lames agrandies ».
4. `npm run eclate -- E07 check` (sans ✗), puis la planche v2 aux instants 0 / 3,9 / 7 / 9,9 / 12,7 / 15,3 / 15,7 / 19,4 → `scratchpad/e07/planche-finale-v2.png` (hors de `renders/`), et `npm run eclate -- E07 lot` pour le devis du jour.
5. Renvoyer la planche v2 à la session du planning. Toujours aucun crédit.
