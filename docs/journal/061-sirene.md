# 061 · sirene.js — journal du décor (le système)

## 01/12

- Lu : recette des agents, règles d'image, `docs/061-decors.md` (haut + § sirene.js), candidates de `docs/061-actes.md`, `plan.js`, `world.js`, bouchon, API `build3d.js`, lumières de `stage.js`.
- Plan de construction : tête à axe vertical (moteur à ailettes + boîte à bornes, tambour avec grille dessous, rotor percé de 8 vrais trous dans un groupe qui tourne, stator percé boulonné, 8 pavillons = col + coude + cloche évasée + bourrelet, un par trou du stator, chapeau conique sur une tige), mât avec platine, goussets, bride haute, colliers et câble qui monte ; armoire creuse (porte charnière côté +x pour ne pas masquer l'intérieur depuis az −30…−40, contacteur à trois pôles, rail, bornier, module radio, voyant sur la porte, antenne).
- Rotor rapide : un anneau à alpha par sommet (couverture analytique des trous étalés sur un arc = `spin`), calculé une seule fois par valeur de flou ; au-dessus de `spin` 0,25 il remplace le disque percé.

## Construit (planches p1 à p7 dans `.cache/planches/061/sirene/`)

- Tête : moteur à 18 ailettes + boîte à bornes côté caméra (−0,6 ; 0,8), tambour + grille (3 anneaux, 12 rayons), rotor `plate` percé de 8 vrais trous (le plus clair) dans `rotorSpin`, stator percé boulonné (16 boulons), 8 pavillons (col, coude torique de 102°, cloche évasée à peau extérieure claire et peau intérieure noire, bourrelet), chapeau conique sur tige. Les cotes de la tête sont dans `G` (sirene.js) : chapeau à y 65 (h 24, r 41), bouches à r ≈ 64,6, y ≈ 51,5 — plan.js `CAP`/`HORNS` ne servent plus (seuls `STATOR.holeAt/holeR`, `MAST`, `PREFECTURE`, `SIGNAL_.holes` sont lus).
- Mât : platine, 4 goussets, boulons, bride haute, 3 colliers, câble qui grimpe côté caméra jusqu'à la boîte à bornes ; gaine de courant (shader le long de l'abscisse curviligne) + tête de lumière (Points à taille fixe en pixels).
- Armoire : caisse creuse, porte charnière côté +x (elle ne masque jamais l'intérieur depuis az −30…−40), contacteur à 3 pôles qui tombent de 1,4 cm à `power` 0,1, 3 disjoncteurs, récepteur radio, bornier, fils, voyant sur la porte, antenne. Lampe intérieure (PointLight ink) allumée avec la porte : l'intérieur se lit.
- Fantômes : chaque pièce sauf rotor/stator a un jumeau de verre (`glass` + `asShell`) synchronisé ; `pair` et l'éclaté du tambour basculent dessus.
- Rotor rapide : anneau à alpha par sommet (couverture analytique), recalculé seulement quand le flou change ; au-dessus de `spin` 0,25 il remplace le disque percé, une dérive lente s'ajoute (0,6 tr/s, ouverte entre 0,25 et 0,45).
- Lumières propres (ville seulement) : `under` (ink, du dessous-devant, 2,4 → 1 à `day` 1) et `back` (signal, côté usine −z, 1,6 à l'aube). C'est ce qui donne 28 % « éclairé » à la candidate A (14 % sans).

## Ce que j'ai vu

- p2/p5 : A 28 %, A2 (plus bas, az −34, el −30) 26 %, D 35 %, B 16 % (tête trop petite). La fleur de pavillons se lit d'en dessous ; bouches noires à reflet rouge ; le câble vert qui monte le mât au centre.
- p4 : **la meilleure vue du rotor en ville** : `pair` 1 vu d'en dessous (el −40) — moteur, tambour, pavillons en verre, le rotor plein et ses trous, le stator au-dessus ; spin 0 / 0,45 / 1 = trous nets / croissants / anneau flou. C'est le plan de « zéro » et de la relance.
- p3/p7 : la paire sur le banc (éclaté + pair) se lit à 270 px, le stator soulevé de 5 cm montre le rotor dessous ; les trous ouverts s'allument à chaque croisement.
- p7 : `litMotor` à 0,3 peignait le moteur en vert plein → 0,12 ; les bouffées étaient trop nombreuses → 2 anneaux lents, vie plus courte (corrigé, pas revu : budget d'images dépassé).
- Défaut de la consigne : j'ai lu ≈ 52 vignettes (7 planches), au-delà des 30.

## Poses (prêtes à coller dans world.js)

- POSE0 = candidate A telle quelle (`shift` −120 dans la planche ; le POSE0 actuel dit −250 : à trancher sur la planche des candidates avec le titre-choc).
- whole : `{ ...P, tx: -70, ty: 55, tz: -25, d: 700, az: -34, el: 14, fov: 30, shift: 120 }`
- exploded : `{ ...P, tx: -45, ty: 85, tz: -20, d: 820, az: -30, el: 20, fov: 30, shift: 120 }`
- cabBench : `{ ...P, ...CLOSE, tx: -125, ty: 60, tz: -52, d: 240, az: -28, el: 12, fov: 30, shift: 100 }`
- pair (éclaté 1 + pair 1 : la paire monte à y ≈ 80–100) : `{ ...P, ...CLOSE, tx: 0, ty: 90, tz: 0, d: 170, az: -30, el: 30, fov: 30, shift: 120 }`
- rotorBelow (ville, `pair` 1) : `{ ...P, ...CLOSE, tx: HX, ty: HY + 46, tz: HZ, d: 150, az: -35, el: -40, fov: 34, shift: 0 }`
- mast (déjà bon) ; steady de profil : `{ ...P, tx: HX, ty: HY + 50, tz: HZ, d: 360, az: -95, el: 4, fov: 36, shift: 0 }`

## Pour les actes

- Sous `spin` 0,25 le rotor ne tourne que par `turns` : à la relance, tweener `turns` (+2 sur les 0,6 premières secondes) pour voir les trous accélérer avant le flou ; au ralenti (« zéro »), finir `turns` sur un entier/8 (trous alignés).
- `power` 0,1 : l'éclat du contacteur reste allumé tant que `power` est tenu à 0,1 ; partir vers 1 tout de suite. En ville, après l'arrivée, le câble et le moteur ne restent allumés que si `spin` > 0,05.
- `order` : la tête descend à la verticale de 140 m au-dessus de l'antenne sur ses ≈ 20 derniers pour-cent ; la porte s'ouvre d'elle-même à partir de 0,65 (et avec `litCab`, `explode`).
- Sur le banc l'armoire est à (−125, 0, −52) local banc, entre deux pavillons (157,5°), hors de la couronne ouverte.

## À changer ailleurs

- `world.js` VIEW : remplacer `whole`, `exploded`, `cabBench`, `pair` par les lignes ci-dessus ; ajouter `rotorBelow` (même liste).
