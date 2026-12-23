# 087 · personne.js — journal

- Méthode du 080 (`enfant.js`) reprise : un squelette de 23 os, des peaux continues tirées de champs de distance, aux mesures d'un adulte (1,72 m). Robe de chambre rayée (col châle, ceinture nouée), pantalon, chaussettes, cheveux en bataille.
- Liseré du soleil dans la matière (`sunMat`, `edge`) : il suit `sun` et `room`. Ombre douce posée sous les pieds (la carte d'ombre du plateau ne va pas jusque-là).
- `who` 1 : `geste` 0 → 1, le poids part avec le bras droit. `who` 2 : la main tient la barre et suit `tiroir`, un pas en arrière quand il est ouvert.
- Ratés corrigés : cheveux blancs (liseré trop fort sur des mèches rasantes), robe coupée en biais (la coupe de la manche s'appliquait à la jupe), genou qui traversait la jupe.
- Vérifié : 7,9 · 8,2 · 8,4 · 10,3 · 10,9 · 11,0 · 54,8 · 55,8, et la main sur la barre à `tiroir` 0,9 / 0,45 / 0. Images fixes seulement, le geste n'a pas été vu en mouvement.
- Reste faible : l'avant de l'ourlet se creuse un peu à `who` 2, `tiroir` 0 (visible de près, pas à 270 px). Le liseré de soleil est discret : `edge` 3,4 sur la robe.

## À changer ailleurs
- `world.js` › `VIEW.room` : la tête passe derrière l'en-tête (7,9 · 11,0). Remplacer par
  `room: { ...P, tx: -46, ty: -12, tz: 42, d: 262, az: 84, el: 7, fov: 58, shift: -70 },`
  (vue à 8,4 et 10,3 : tête sous l'en-tête, pieds entiers, grille-pain dans le cadre).
  Variante plus proche, vue à 11,0 : `{ ...P, tx: -62, ty: -10, tz: 46, d: 232, az: 78, el: 3, fov: 58, shift: -60 }` (le grille-pain y est coupé à droite).
  `acte1.js` et `fin.js` partent de `VIEW.room` : revoir leurs mouvements après.
- Planches : `.cache/planches/087/personne/` (p1 à p6, `vs064.jpg`). 42 vignettes de travail lues, plus a0 (8) et la planche du 064 : au-dessus des 30 prévues.
