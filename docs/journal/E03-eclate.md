# E03 — La chasse d'eau : journal de l'éclaté (21/12)

État : planche brouillon finie, sans voix. `check` : 0 ✗ ; ⚠ restants : voix non enregistrée, film pas rendu, couverture pas encore dans `renders/`.

## Ce qui est fait
- **Pièces** (`sculta/detail.sculta`) : réservoir 36 × 16 × 34 cm, couvercle, bouton double ; robinet à membrane (colonne laiton, corps, membrane, chapeau, levier, patin) ; flotteur en anneau sur la colonne ; vidange (siège, joint usé à droite, clapet + trop-plein). Tout est coupé dans le plan y = 0. Marque de 1,5 cm de haut sur la paroi intérieure du fond.
- **Une seule horloge** en tête de `blender/eclate.py` ; `level(t)` commande la surface de l'eau, le flotteur, le levier et l'ouverture du petit trou. `memb(t)` commande la membrane (clé de forme) et les écoulements.
- **Deux coupes** : la face du réservoir s'ouvre avec le couvercle (1,55 s), les organes à `t.cut` (5,15 s) : la fonction `cut()` du fichier appelle deux fois celle du moteur.
- **Couleurs** : réservoir assombri (`EC.BRONZE`), robinet blanc, flotteur jaune, colonne laiton, caoutchouc noir (gris tant que la pièce est entière, pour se lire sur la cuve sombre), eau verte, pression et fuite en signal, colorant bleu (un rouge ou un orange dans une cuvette ferait sale).
- **Cuvette en traits craie** de 16 à 21,2 s : la fuite et le colorant y arrivent. Même géométrie que la vraie cuvette de l'image 0.
- **Première image** : deux planches de quatre candidates (`E03_CAND=A|B|C|D`), B retenue : au-dessus de l'abattant, 18 mm, le filet au centre.
- **Couverture** : quatre titres essayés, « Ta chasse d'eau / *fuit* ? » retenu (le plus gros à 150 px, pas de montant à justifier).
- **Son** : `063-cassette` retiré (aigus à 4,8 LU sous la piste), remplacé par `doux-toc-grave` ; aigus maintenant à 32 LU. Aucun son d'eau sur la fuite, exprès.

## Reste faible
- Le filet de l'image 0 est court à 270 px ; le couvercle et le bouton sont hors cadre à l'image 0 (ils entrent vers 1 s).
- La marque se lit mal quand la cuve est assombrie.
- Texte et voix : calés à 3 mots par seconde, à recaler sur la vraie prise (« trou » et « bloque » tombent déjà sur leurs événements).

## Retouches (21/12, liste fermée de sept défauts)
Ce qui suit remplace, plus haut : la couleur du caoutchouc, l'image 0 (B), la marque dans le couvercle de la cuve, le flotteur et le joint à 1,3 fois.
- **Couverture / éclaté** : trois quarts depuis la droite (le côté usé du joint), clé latérale, liseré froid derrière la cuve, lavis sur la paroi du fond (`fond_cuve`) : le caoutchouc noir se lit sur du gris moyen. Le filet orange de l'éclaté (2,75 → 4,1 s) est dans la 3D, pas dans un montage.
- **Joint** : épaisseur 1,6 cm, dessous rongé à droite, contour manquant en tirets craie, évacuation prolongée à la craie ; l'eau s'assombrit de 13,0 à 16,7 s (`deep`). `hatch()` hachure les coupes qui ne sont pas en laiton.
- **Descente** : départ 12,75 s, passage par toute la cuve à 13,35 s, arrivée 14,15 s. Attention : un trop gros écart de cadre entre deux poses fait dépasser la caméra (Hermite) ; une pose de plus (14,75 s) l'arrête.
- **Marque** : pièce à part (`marque`), jamais assombrie quand on la lit, lumière rasante ; elle rentre dans l'ombre à 6,9 s, avant que la plongée la coupe.
- **Cuvette craie** : sans le pied, eau à z −16,2, tout au-dessus de y 1240.
- **Image 0** : E (112 cm de haut au lieu de 91) : le couvercle entre dans le cadre, la cuvette garde plus de 70 % de la largeur.
- Une bulle de l'éclaté se cale sur `check`, pas sur la planche : la 3 sortait à gauche sur une seule image.

## À changer ailleurs
- `kit/blender/sdb/eclate.py → cut_shader()` : hachurer aussi les coupes non laiton (aujourd'hui `hatch()` dans le fichier de l'épisode, qui retrouve le nœud par sa position (500, −500)).
- `kit/blender/sdb/eclate.py → camera()` : focale fixe à 50 mm ; il faut encore recopier `pose()` / `LENS_K` dans chaque épisode qui ouvre sur un lieu (déjà signalé par l'E01).
- `kit/blender/sdb/eclate.py → cut()` : accepter `shells`, `t_cut`, `t_uncut` (deux coupes à deux instants) et cacher le quart avant de `CUT + 16` à `UNCUT`.
- `kit/eclate/etiquettes.html` (ligne 138) : une bulle prend toujours `b.from` / `b.to` ; laisser `repere.from` / `repere.to` la retarder quand la caméra arrive après le texte.
- `kit/eclate/etiquettes.html` : un bloc à `phrases` sans `n` affiche « undefined » dans le rond.
- `kit/template-eclate/eclate.json` : `063-cassette` fait tomber la mesure des aigus sous 12 LU sur une piste sans voix ; `doux-toc-grave` passe.

## Reprise du 22/12 (avant la sortie de 22 h)

- Pourquoi : à l'image 0, la fuite était vert pâle sur blanc, invisible à 270 px, et l'enjeu (600 litres) n'arrivait qu'à 15,6 s.
- 3D refaite sur les images 0 à 90 et 605 à 659 seulement : l'eau bleue du test coule dans la porcelaine, la caméra reste sur elle jusqu'à 0,6 s puis monte au réservoir sans respirer (`TOUR`, `pchip`). Le milieu n'a pas bougé.
- `hook.enjeu` : « Jusqu'à 600 litres par jour. » dès l'image 0. `derape` rempli. Légende TikTok et titre YouTube réécrits (anciens dans `captionAvant`, `youtubeTitleAvant`).
- Couverture : l'image 0 en plein cadre (la page du kit sait le faire depuis ce jour).
- Contrôles : son identique octet pour octet à l'ancien, `check` ✓, raccords 90/91, 604/605 et 659/0 propres.
- Version d'avant : `.cache/eclate/E03-chasse-d-eau/avant-2212/`.
