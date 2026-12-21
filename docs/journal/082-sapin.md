# 082 · sapin.js — journal (21/12/2026)

## Fait
- **Rameaux refaits** : `buildRameau({ L, seed, dense, len, wide })`, bois (tige, rameaux, ramilles) et aiguilles une à une, trois tailles (60, 38, 20 cm). Index : bois d'abord, aiguilles mélangées ensuite — on raccourcit le tirage pour alléger (dos de l'arbre 35 %, ombre 5 %).
- **Forme** : 13 étages + 12 entre-étages plus courts, même enveloppe (`radiusAt`) que le 081 ; places des boules, ampoules, étoile et cadeaux inchangées. Le feuillage, lui, est redistribué (l'ancien nuage de 500 brins faisait un cône flou).
- **Matière `fir(u)`** : dessus sombre, dessous pâle, pousses claires au bout ; intérieur de l'arbre sombre ; chaque ampoule pose sa flaque de lumière sur les aiguilles voisines ; plafond de lumière (une lampe proche ne brûle plus le vert). Sans `uTree`, un rameau seul est éclairé à plat (usage de `coupe.js`).
- **Sec** : rameaux tombants, brun par taches, aiguilles tombées une à une ; à `dry` 0, vert.
- **Feu** : aiguilles qui rougissent, noircissent, disparaissent ; bois noir à points de braise ; boules et étoile ternies, ampoules mortes là où le feu est passé.
- **`hang`** : le fil sous t 0,257 est éteint ; un tronçon pend et sort de l'arbre, douille noircie, dessinés par-dessus les flammes (`renderOrder` 9). `A.garland` est la douille elle-même.
- **Ouverture** : `openLift` de `plan.js`, avec un départ adouci sur les dix premiers centièmes (à 0,01 la levée de plan.js fait déjà 15 cm en haut). Comparé 0 / 0,01 : écart moyen < 0,1 sur 255. L'ombre suit. Boules et ampoules baissées pendant la course de leur étage.
- **`xray`** : aiguilles et bois en verre, boules et fil à 28 %.
- Chute d'aiguilles : 42 en boucle selon `shed`, 1 500 au sol.

## Raté puis corrigé
- Reflets des guirlandes dans les boules en grille régulière : balles de golf. Remplacés par des points rares, décalés.
- Étages trop réguliers : lames de store. Hauteurs, tangage et roulis des rameaux dispersés.
- Lueur de feu trop large sur les aiguilles : saumon partout (vu aussi par l'agent du feu). Réduite de moitié, lisière étroite.

## Poses
- Guirlande qui a lâché : `{ tx: -32, ty: 54, tz: 36, d: 105, az: -48, el: -8, fov: 34, shift: 130 }` (vu à 8,6 et 9,0). Plus large : `{ tx: -28, ty: 52, tz: 34, d: 128, az: -30, el: -6, fov: 34, shift: 70 }`.
- 0,04 · 1,8 · 3,6 · 13,9 · 30 · 54,5 : les poses actuelles conviennent.

## À changer ailleurs
- `world.js`, `VIEW.garland` : `garland: { ...P, tx: -32, ty: 54, tz: 36, d: 105, az: -48, el: -8, fov: 34, shift: 130 },` (l'actuelle vise trop haut, la douille sort par le bas).

- `index.html`, `#hud-shade` : `check` échoue au contraste de la barre des actes (3,46 s et 31,15 s ; 3,73 à 4,28 pour 4,5 demandés), arbre et murs éclairés derrière. Foncer un peu le voile, ou les libellés inactifs en `rgb(194,187,175)`.

## Reste
- Coût : 68 ms par image contre 41 avec le bouchon, sur la même planche, carte partagée avec les autres agents (mesure bruitée) : au-dessus des ≈ 20 ms visés. Levier : `dense` dans `SIZES`, ou 0,35 (dos).
- 14,45 et 14,6 : le feuillage qui monte se lit en traînées, un peu peignées (seize instants).

## Planches
`.cache/planches/082/sapin/` : base, v1 à v4, g1, fin, h, h2 ; le bouchon d'origine : `sapin-bouchon.js`.
