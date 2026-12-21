# 081 — interieurs.js (journal)

Construit : `desk` (Rennes), `table` (console de l'entrée), `tree` (salon, sapin sec, feu). Planches : `.cache/planches/081/interieurs/e1 → e6`.

## Ce que fait chaque nombre
- `shot` : 0 → 0,5 le cliché descend sur l'écran (à 0,5 il est entier) ; 0,5 → 1 le cadre vert se resserre sur la plaque, le pointeur le suit, la case « À VÉRIFIER » se coche en vert à partir de 0,9.
- `seal` : l'enveloppe entre par la droite, glisse et se pose. `open` : photo (gauche) et carte (droite) sortent de dessous ; invisibles tant que `seal` < 0,98.
- `burn` : 0 → 0,15 lueur au creux des branches (hauteur 58 cm, côté caméra) ; ≈ 0,75 l'étoile est prise ; 1 tout brûle. Les branches noircissent derrière le front.

## Choix
- Consigne du chef de production : aucune personne. La silhouette du contrat est remplacée par le dossier d'un fauteuil vide et un pointeur qui bouge.
- La photo est la vraie voiture : `buildVoitures()` est photographiée une seule fois (caméra privée, `infrared(true)`) au premier `light()`. Elle suit donc le travail de `voitures.js` ; elle a besoin de `A.plate`, `update`, `infrared`.
- Les lampes sont dans les groupes : aucune ne pèse sur la route. Les lampes du studio sont mises à 0, `voie.light` les remet.
- Carte et photo : 11,6 et 12,6 cm de large (carte un tiers trop grande) pour l'égalité à l'écran demandée.

## Poses vérifiées (`{ ...P, … }`)
- desk, départ (raccord) : `VIEW.desk` avec `d: 90`, `shot` 0,5.
- desk, arrivée : `{ tx: 2, ty: 34, tz: 0, d: 176, az: -15, el: 8, shift: 60, fov: 38 }`, `shot` 0,5 → 1 sur « vérifie ».
- table : `{ tx: 0, ty: 0, tz: 0, d: 94, az: -9, el: 30, shift: -10, side: 8, dof: 6, fov: 34 }` (départ possible : `d: 98, az: -16`).
- tree : `{ tx: 0, ty: 96, tz: 0, d: 500, az: -16, el: 3, shift: -130, side: 30, fov: 40 }` → `{ d: 440, az: -8, el: 2 }`. Rester entre az −20 et −4 : plus à gauche le lampadaire sort du cadre.

## À changer ailleurs (`world.js`, VIEW)
- `desk: { ...P, tx: 2, ty: 34, tz: 0, d: 176, az: -15, el: 8, shift: 60, fov: 38 },`
- `table: { ...P, tx: 0, ty: 0, tz: 0, d: 94, az: -9, el: 30, shift: -10, side: 8, dof: 6, fov: 34 },`
- `tree: { ...P, tx: 0, ty: 96, tz: 0, d: 500, az: -16, el: 3, shift: -130, side: 30, fov: 40 },`
- `acte3.js` : à la coupe, `shot: 0.5` (pas 1), puis `st(vérifie, 0.45, { shot: 1 })`. Reculer de d 90 à 176 au lieu de `d * 0.75`.
- `fin.js` : `az: VIEW.tree.az + 16` amène à 0 : préférer `+ 8`, `d * 0.88`. `seal: 0` à la coupe, → 1 sur « avis ».

## À savoir
- Fait : la contre-vérification dit que la photo se DEMANDE, elle n'est pas dans l'avis. Le contrat la fait sortir de l'enveloppe ; elle glisse de dessous, à trancher si on veut être strict.
