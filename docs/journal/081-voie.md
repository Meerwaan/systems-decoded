# 081 · voie.js — journal

## Fait
- Lieu neuf parti du `080/route.js` (ciel, soleil, bitume repris) : 2 × 2 voies, glissière centrale double, bornes blanches, fossé, talus, herbe givrée (62 000 touffes périodiques), arbres nus et buissons, champs par parcelles, deux lignes de collines, bois, quatre villages (clocher, fenêtres, sapin et guirlandes ambrés : deux côté soleil, deux côté −z), panneau « 90 » à (610, −900).
- Tout ce qui est sans fin (sol, rails, bornes, herbe, ciel, lointains) glisse avec `at` par périodes entières : la caméra peut rouler partout. Arbres, buissons et panneau sont fixes, de z −15000 à +25000.
- L'ombre du soleil avance par texels entiers : pas de bord qui rampe.
- Rubans, ligne et nappe infrarouge peints dans le shader du sol, par-dessus la lumière et l'air.

## Les nombres
`traceYou` `traceHim` longueur (60 m à 1), 58 cm de large, tête claire à l'essieu avant · `guilt` ton ruban veille → signal · `line` se trace de x −350 à +350, tête brillante, posée à 1 · `ir` pinceau de la tourelle à ta voiture, et un projecteur signal sur ta voiture · `dark` soleil, ciel, lampes du plateau · `bench` soleil × 0,45, lieu × 0,44, sillons fondus en champ uni · `at` centre de tout.

## Raté puis corrigé
- Reflet du soleil sur tout le bitume (5,5 et 32,9 lavés) : spéculaire écrasé ; un chemin de lumière séparé, seulement pour un œil bas qui regarde vers le soleil.
- 10,2 : la caméra du squelette (az + 12) passe derrière la glissière. Elle s'efface dès que la caméra est à x < −425 et y < 190 ; son ombre reste.
- Sol bleuté sous les voitures (la lampe `fill` du kit) : bleu borné dans le shader.
- Sillons rayés derrière l'éclaté : fondus par `bench`.

## Poses
- Plongée avec la ligne DANS le cadre : `plunge: aim([0, 0, 500], [430, 760, -1900], { fov: 40 })` (voitures vers 13 m).
- Le « 90 », la tourelle et la route : `aim([480, 200, -1100], [104, 142, -68], { fov: 40 })` ; décaler `tx` vers 560 pour centrer le panneau.
- La nappe infrarouge et la ligne en travers : `aim([100, 10, -700], [-592, 683, -3114], { fov: 44 })`, you 8.
- Le soleil au bout de la route : `aim([60, 90, 0], [-45, 38, -1495], { fov: 45 })`.

## À changer ailleurs
- `world.js`, `VIEW.plunge` : `plunge: aim([0, 0, 500], [430, 760, -1900], { fov: 40 }),` — avec la pose actuelle, la ligne (z = 0) tombe à y ≈ 1750, sous la légende de TikTok.
- `acte1.js` : sur `VIEW.wheel`, tourner de −12 au lieu de +12 en azimut garde la caméra devant la glissière.
