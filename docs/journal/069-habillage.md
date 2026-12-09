# 069 · Coup de bélier — journal de l'habillage (`src/habillage.js`)

2026-12-08. Agent décorateur, sur la buanderie (`buanderie.js`). Planches dans `.cache/planches/069/habillage/`.

## Lu
recette-decorateur, regles-image, standard-064, 069-actes (haut, acte1, acte2, acte2b), world.js, plan.js, journal de la buanderie, buanderie.js (matières, construction, update), tête de details.js, journal 067-habillage (précédent : habillage plein et peint).

## Décision de matière
Comme au 067 : le lieu est peint (standard 064), l'habillage est **plein et peint**, pas en verre. Ma matière (`mat()`) reprend le tour de `roomMat` de la buanderie : la key du plateau baissée (`uKey` 0,45 ; 0,6 sur le bidon et le panier), assombrie vers le plafond (`uTop` [90, 205, 0,2]), atténuée avec `room` (`uDim`). Rien n'émet. Le tout vit dans `roomG` (caché avec la pièce).

## Touches (trois)
1. **Bidon de lessive** sur la machine, avant gauche (x −19, z 52), 16 cm bouchon compris : jour de lessive, la machine se remplit. Sa hauteur est bornée : vu de `wide` et `room`, son haut se projette à y ≈ 99–102 sur le mur, sous la course (y 105). Suit `machine` (caché à 0, fondu entre).
2. **Panier à linge en osier** sur le carrelage, à droite de la machine contre le mur (centre x 62, z 27, Ø 41, h 40), le linge qui déborde, une manche pendue sur le bord côté caméra. Osier : rangs de brins dessus-dessous, UV cylindriques en cm (un brin ≈ 1,2 cm) — première version, UV du tour : on lisait un baquet en bois.
3. **Évacuation** : la colonne PVC gris Ø 40 au mur (x 98), son coude dans le mur, son collier, et le tuyau de vidange de la machine le long de la plinthe, sa crosse accrochée dans la colonne. Une vraie machine a deux tuyaux.

## Où rien ne va
- À gauche de la machine (x < −30) : la colonne montante, C1 et la moitié gauche de la course ; `wide` et `room` les voient par-dessus le sol (un panier là passait devant la colonne).
- Au-dessus de y 102 devant la course ; près du robinet au-dessus de y 70.
- **Pas d'étagère** : POSE0 regarde le mur du fond jusqu'au mur de droite ; une étagère x 76 → 126, y 128 tombait au bord droit de la première image, au-dessus du robinet (éclairé 81 → 77 %). Retirée.

## Planches (24 images lues)
- `avant.jpg` (8) : POSE0 0,04 et 0,7, along, wide xray 0, wide xray 1 (le trajet de l'onde), room, machine, section. POSE0 81 / 80 %, wide 96 / 89 %, room 88 %.
- `apres1.jpg` (8) : avec l'étagère : POSE0 77 % → étagère retirée.
- `zoom1.jpg` (4, 540 px) : POSE0 81 % (revenu), wide 96 / 88 %, room 87 % ; le panier lu comme un baquet → osier refait.
- `zoom2.jpg` (4, 540 px, avec zones et en-tête) : POSE0 **69 %** (le chiffre du chef, inchangé), wide 84 / 79 %, room 81 %. Rien de l'habillage sous l'en-tête ; le panier et la colonne tombent dans la bande des boutons dans `room`, sombres, rien de lisible.
- `apres.jpg` (8, mêmes instants que `avant.jpg`) : tirée, non relue (budget).
`along`, `machine`, `section` : l'habillage n'y entre pas (hors champ, ou caché avec la machine).

## À changer ailleurs
- Rien. Les trois lignes d'accroche sont posées dans `buanderie.js` : l'import (l. 29), `const dress = dressBuanderie(); roomG.add(dress.group);` (avant « the machine »), `dress.update(P);` (dans `update`, avant le côté voisin).

## Pas au niveau
- L'habillage ne paie que dans `wide` et `room` (≈ 8 s du film) ; le panier y est coupé au bord droit dans `wide`.
- Le linge est fait de boules bosselées : lisible à 270 px, pas en gros plan.
