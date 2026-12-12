# 076 — retouche v2 (13/12)

Liste fermée de cinq défauts (porte-064.jpg). Hors liste, non touchés : l'éclaté 19–20 s, les butées de la manette 55–57 s.

## Défaut → correction → vérifié à

1. **Lumière plate, mur gris** → un vrai soleil bas sur le carrelage, seulement dans l'histoire (`room` ≥ 0,8 ; facteur `warm = smooth(0,75, 0,95, room) × sun`, nul à 30,5 s (room 0,7), 45 s (0,65) et sur le mur aux rayons X (0,45)) :
   - `douche.js` : `sunWall`, SpotLight chaud `0xffc68c` qui entre par le bord avant de la fenêtre (−86, 182, 16), visé sur la faïence du fond (160, 92, −68), 13°, pénombre 0,75, **avec ombres** (la barre, la colonne, le bras posent leur ombre dans la tache) ; intensité 3,2 × warm. La vitre (RectAreaLight) passe du froid `0xd2def2` vers `0xffe4c6` (× 0,65 warm), l'hémisphère froid recule (× 1 − 0,45 warm).
   - `world.js` : la clé prend la couleur du soleil (`0xffd6a8`, 0,6 warm ; intensité × 1 − 0,12 warm), le contre-jour (rim) devient chaud `0xffc488` et monte de 0,8 à 1,7.
   - Vérifié : l1.jpg, l2.jpg, l3.jpg (0,04 / 3 / 7 / 14 / 47–48,8 / 51,5 / 60 : faïence chaude, ombres portées) ; 30,5 et 45 identiques à la porte.
2. **Première image** → `POSE0` M3 → K5 `{ tx 146, ty 118, tz −40, d 105, az 14, el −22, fov 64, shift 0, side 30 }` : barre entière ≈ 120 → 880 px (≈ 70 % de la largeur, manette à gauche de 905, aussi à 1,8 s pendant la poussée), l'avant-bras entre par la droite au-dessus, la main au-dessus de la barre au bord du jet, le jet à gauche (plus un rideau sur la barre). Éclairé **54 %** (était 36). Planches p0 (A–H, poses décalées : main coupée au bord gauche), p1, p2 (K1–K8 ; K3/K7 halo dans le titre, K1/K4/K6 lueur au bout de la barre), hook-full.jpg (0,04 et 3,5 en demi-résolution). `fin.js` et `acte1.js` partent de POSE0 : la boucle suit.
3. **Éclat blanc au bout gauche de la barre, climax large** → isolé (g.jpg : il part avec `flow 0, steam 0`, reste sans le bras) : c'était le halo serré de la vapeur dans l'axe de la fenêtre (+ les filets en contre-jour). `douche.js` : halo serré 0,55 → 0,22, halo large 0,12 → 0,16, plafond de la vapeur 1,7 → 1,25 ; filets contre la fenêtre (1 + 0,9 vB) → (1 + 0,55 vB). Et `mitigeur.js` `tame()` : genou du chrome resserré dans l'histoire seulement (`TAME` = smooth(0,75, 0,95, room) ; direct 0,45/1,0 → 0,25/0,55, panorama 0,8/1,45 → 0,55/0,9). Vérifié l3.jpg à 47,25 / 47,6 / 48 / 48,8 : plus de point blanc, la barre se lit par son dégradé.
4. **Bras vert à 51,5 s** → `douche.js`, `makeArm().update` : `safe` ne touche plus la peau (émissif de peau fixe, transluciscence gardée) ; l'eau, la colonne, la coupelle restent veille. Vérifié l2.jpg 51,5 : bras peint.
5. **« × » et « fois »** → `acte2b.js` : `prefix: "×"` retiré, « 17 FOIS PLUS » (le compteur 10 → 20). Vérifié l1/l2 à 30,5.

## Reste à voir sur le brouillon
- 14 s (« Sous le jet », hors liste) : une bande claire sur la barre derrière la main, en contre-jour ; à 47,6 s la barre garde un reflet clair (pas un point) à peu près de la luminance de la main.
- La main de l'image 0 est plus petite qu'en M3 (la barre entière l'exige) ; elle est au bord du jet, pas en son centre.
- Le soleil sur le mur ajoute une carte d'ombre (2048) : à surveiller au temps de rendu.

## Images lues : 10 (porte-064, l1, glint, p0, p1, p2, hook-full, l2, g, l3). check : passe (0 erreur ; avertissements : bruit du compilateur, bord du canvas, « TON BALLON » 5,5 s, déjà là).
