# E01 — La serrure (éclaté) — journal de l'agent `eclate`

18/12. Premier éclaté publié : cadre élargi (45 images, 90 appels). Planches hors de `renders/` (scratchpad).

## Lu
chaine-eclate, recette-eclate (sections demandées), faits E01, modèle recopié, en-tête et fonctions du moteur, gestes et lieu du pilote E90, planches de référence (pilote, 064).

## Choix
- **Objet** : cylindre européen double 30×30, ailette en haut (goupilles en haut, comme le schéma des faits), axe X (la clé entre de −X vers +X), Z le haut, −Y vers la caméra.
- **Cotes** (cm) : profil Ø1,7 + ailette 1,0 × 3,3 de haut ; longueur 5,9 (2,95 + 2,95) ; came 1,0 de large, rayon de lobe 1,5 ; rotor Ø1,27 ; goupilles Ø0,3, pas 0,4 ; contre-goupilles 0,5 ; vis M5 dans le pont au-dessus de la came ; clé 0,22 d'épaisseur, lame 2,4, 5 crans.
- **Agrandi** : écart entre deux hauteurs de taille porté à 1 mm (≈ 0,4-0,6 en vrai), cinq niveaux (0 à 4 mm) ; la ligne de cisaillement s'allume (annotation, pas une pièce).
- **Reconstitué** : le pêne et son talon (une barre sous le cylindre que le lobe de la came entraîne sur un tour) ; la clé du voisin (même profil, un seul cran différent : la 3ᵉ goupille dépasse de 2 mm).
- **Image 0** : la clé du voisin (tête noire) qui entre dans ton cylindre, sur le palier, sous la minuterie ; ta clé (nickel, sans tête) n'entre qu'à l'étape ①. La boucle : la clé du voisin attend devant la serrure pendant la réponse, puis rentre.
- **Durée 22 s** : le fond `fond-doux-22s` existe ; une autre durée demanderait d'écrire dans `kit/sons/`.

## Avancement

- **Pièces** : 28 pièces Sculta (`detail.sculta`, généré par script), cotes réelles en cm ; coupe en quart sur `corps`, `rotor`, `rotor_int` (« 28 pièces, 3 coques »). Marque coulée à `--cap 0.26` et non 0.36 : à 0.36 le texte (≈ 3,2 cm) ne tient pas sur une moitié de cylindre de 2,45 cm ; posée sur la moitié intérieure (x +1,72), face caméra, côté qui reste après la coupe. Elle se lit au bord des gros plans (10,8 s, 15,3 s, 19,9 s) et sur la couverture.
- **Pêne** raccourci à 28 mm (il pendait vers l'objectif, flou, dans le bord droit) ; caché hors de la coupe : il appartient à la serrure de la porte, pas au cylindre.
- **Bug trouvé et corrigé chez moi** : les cinq goupilles de clé (même forme) et les cinq contre-goupilles partagent un seul mesh à l'import ; cinq `E.origin` sur un mesh partagé s'additionnent (les contre-goupilles finissaient à 10 cm, ancre des bulles fausse). Correction dans `blender/eclate.py` : chaque objet reçoit son propre mesh avant les pivots.
- **Quart avant** : une fois glissé, il pendait flou au bord droit (la caméra est à ≈ 30 cm) ; caché de `coupe+16` à `uncut`, glissement porté à (0.6, −7, 6).
- **Image 0** : planche de quatre candidates (A trois quarts bas, h 13 ; B plus bas, h 10 ; C large avec béquille et huisserie, h 22 ; D contre-plongée, h 8). Choisie : A resserrée (h 12, clé de profil avec ses crans, rosace Ø 52 centrée sur le profil, minuterie 10 W rasante). C montrait mieux le lieu mais la clé y faisait 20 % de la largeur.
- **Ouverture** : planche dédiée 1,5 → 4,75 s (vis qui s'envole, bouchons, ressorts, contre-goupilles, goupilles en cascade, rotors qui sortent de leurs alésages, came, pêne) ; espacements resserrés (ressorts 3,6, contre-goupilles 3,1, bouchons 4,1) pour tenir sous la barre de recherche.
- **Couverture** : quatre titres rendus (`cover --titre … --out`), lus à 170 px : « La clé du voisin / ouvre ta *serrure* ? » retenu (l'enjeu + le mot cherché) ; « Ta serrure / lit ta clé ? » est le plus gros mais sans enjeu.
- **check** : 3 ✗ corrigés (bulles ①, ②, ③ de la carte hors zone → décalages [−200,−60], [60,170], [170,200]) ; ⚠ de durée de lignes (« cran par cran », « Toutes sur la ligne », « Libre, il tourne ») et deux plages mortes corrigés (lignes recalées, événements `voisin_entre` 13,2 et `voisin_sort` 16,6, sub de la réponse à 18,0). Reste : 5 ⚠ qui dépendent de la voix, du film, de la couverture et des légendes rendues (hors de mon cadre : rien dans `renders/`).
- **Planches** : `…/scratchpad/planche-finale.jpg` (0 · 3,6 · 6,8 · 9 · 10,8 · 15,3 · 19,9 · 21 s), `p3-ouverture.jpg`, `p5-fin.jpg`, `cands.jpg`, `covers.png`. Images lues : 15 sur 45.
- **Pas au niveau, franchement** : le lieu est mince — une porte peinte, la rosace, la minuterie ; ni palier ni huisserie à l'image 0 (C les avait, au prix de la clé). Le pêne est une barre reconstituée qui vit dans la zone des boutons sauf à 10,8 s. La bulle ② de la carte est petite et basse à 3,6 s.

## À changer ailleurs

- `scripts/eclate.mjs → planche()` : avec un seul instant (`--at 0`), l'assemblage casse (« Error applying option 'inputs' to filter 'xstack': Result too large ») ; avec une vignette, copier l'image au lieu d'appeler `xstack` (contourné ici avec `--at 0,0.6`).
- `kit/blender/sdb/eclate.py → __init__` (import des `.glb`) : les pièces de même forme partagent un mesh ; `origin()` sur l'une déplace les autres. Donner à chaque objet son propre mesh à l'import (`if o.data.users > 1: o.data = o.data.copy()`), comme fait dans `episodes/E01-serrure/blender/eclate.py`.
- `kit/blender/sdb/eclate.py → cut()` : le quart avant reste visible après son glissement ; sur un gros plan (caméra à 30 cm) il pend flou au bord du cadre. Le cacher de `CUT + 16` à `UNCUT` dans le moteur.
- `docs/recette-eclate.md → La marque coulée` : `--cap 0.36` suppose une pièce de 3 cm ; sur une moitié de cylindre de 2,5 cm il faut ≈ 0.26.

## Retouches (18/12, agent de retouche, liste fermée de 8 défauts)

Planches : `C:\Users\merwa.ORDI-MERWAN\AppData\Local\Temp\claude\s\845613928681\scratchpad\r\` — `cands2.jpg` (première image, quatre candidates), `ouverture2.jpg` (1,7 → 4,8 s), `planche-finale-retouches.jpg` (0 · 3,3 · 6,8 · 9 · 10,8 · 15,3 · 19,9 · 21,95). 13 images lues, ≈ 45 appels.

1. **Le lieu** : un vrai palier. Porte peinte sang-de-bœuf à moulures, plaque inox et béquille au-dessus du cylindre (entraxe 70 mm), chant arrondi, jeu de 3 mm, huisserie et chambranle crème, mur enduit, interrupteur de minuterie dont le poussoir luit ambre. Plafonnier chaud, haut, près de la porte (il la rase) ; le studio baisse à 25 % tant que le palier est là. Courte focale au palier (22 mm à l'image 0, 38 à 1 s, 50 dès 1,9 s ; le moteur cadre à 50 mm : chaque pose est convertie, `pose()`), f/22 au palier pour un fond flou mais lisible. Quatre candidates (A 22 mm trois quarts, B plus rasante, C 20 mm, D plus basse) : **B** retenue (la plus rasante : huisserie et interrupteur allumé dans le cadre, la clé 48 % de la largeur, perspective basse). Pour que le fond soit le palier, le chant de la porte est passé à +y : le pêne sort donc vers +y, le rotor tourne dans l'autre sens (+360°), les butées de la clé du voisin aussi.
2. **L'ouverture** : seule la moitié côté clé s'ouvre (les dix bouchons, une pièce Sculta, sont coupés en deux à l'import : `bouchons` / `bouchons_int`) ; cinq paires en cascade, de la face vers l'intérieur (ressort, contre-goupille, goupille, 0,11 s d'une paire à l'autre) ; empilement serré (sommet 5,7 cm au lieu de 6,65) ; le rotor sort à 3,45 s, la came à 3,3 s. Caméra serrée sur les paires à 2,9 s (h 8,6 : une goupille ≈ 17 px à 270), puis recul à 4,0 s (h 14,3) pour ② et ③ ; une pose à 4,7 s garde la pile sous la barre de recherche en se repliant. L'autre moitié passe dans l'ombre (boîte d'ombre invisible à la caméra, vue noire par les reflets) ; le bas du corps côté clé aussi pendant le plan serré, pour que l'accroche et la carte se lisent dessus. Bulles ② à 3,85 s et ③ à 4,15 s (là où la voix les dira).
3. **Le pêne** : caché jusqu'à son geste ; il paraît avec son coffre (traits craie, la têtière) de 9,15 à 12,5 s, en fondu. Sculta : `pene` allongé jusqu'à la têtière (y −1,1 → +3,5), puis `eclate -- E01 coupe`.
4. **10,8 s** : caméra à hauteur du pêne, de trois quarts côté clé : rotor, came, pêne qui sort de la têtière vers la gauche ; boîte du pêne x 54–625, y 841–997 ; petite lumière d'appoint sous le cylindre pendant ②.
5. **Colonne des boutons** : sujet décalé à gauche (x 430–440 au lieu de 520) en ①, ③ et à la réponse ; à 10,8 s rien de nommé à droite de 905. Restent dans la colonne, sans nom : la came en ① et ③, le bout intérieur du cylindre à 19,9 s.
6. **Bulle ②** : à 3,85 s, à gauche du rotor sorti (y ≈ 940), pleine taille à 4,05 s. ③ à droite de la came (x ≈ 830).
7. **L'accroche** : « Ce n'est pas ta clé. » ne tient pas à la taille actuelle (`check` : droite 958 > 878) ; gardé « Pas ta clé. / Elle *entre*. », et la voix aussi (mêmes mots). Une version qui tiendrait : « Une autre clé. / Elle *entre*. » (non essayée : hors consigne).
8. **Le quart avant** : déjà caché de `CUT + 16` à `UNCUT` dans `eclate.py` ; vérifié sur 6,8, 9 et 15,3 s.

`check` : 0 ✗ ; 5 ⚠ hors de mon cadre (voix non enregistrée, piste, film, couverture, légendes). Une bulle ① de la clé du voisin sortait à gauche de 12,13 à 12,47 s : décalage [−265, −330].

Pas au niveau, franchement : en plan large (3,7 → 4,4 s) une goupille fait ≈ 6 px à 270 ; elle ne se lit bien qu'au plan serré (2,6 → 3,3 s). À 10,8 s, ta clé (nickel) passe en reflet blanc flou au bord gauche pendant le tour, et le haut du corps coupé frôle la barre de recherche (y ≈ 200). La moulure du panneau tombe dans la colonne des boutons, peu visible.

### À changer ailleurs (retouches)
- `kit/blender/sdb/eclate.py → camera()` : la focale est fixée à 50 mm ; un argument `lens=[(t, mm)…]` (cadrage et décalage convertis comme `pose()` dans `episodes/E01-serrure/blender/eclate.py`) éviterait de recopier la conversion dans chaque épisode qui ouvre sur un lieu.
- `kit/blender/sdb/eclate.py` : une fonction `shade(lo, hi, keys)` (boîte d'ombre invisible à la caméra, noire aux reflets, en fondu) pour « l'autre moitié passe dans l'ombre » ; écrite ici dans l'épisode.
