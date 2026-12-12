# 075 · prise.js — journal du décor

2026-12-13. La prise double (poste A le héros, poste B propre), la fiche classe II de l'aspirateur et son cordon, l'éclaté sur +z, la coupe pleine, le point, le pont, l'arc. Contrat : `docs/075-decors.md` § prise.js. Planches : `.cache/planches/075/prise/`.

## Choix de construction
- **La coupe** (`half`) : un seul jeu de matières « coupables » (shader : tout ce qui est à x < plan est jeté ; les faces arrière vues par la coupe sont peintes à plat dans la couleur de la pièce : la face coupée pleine, sans modéliser de capuchon). Le plan balaie de x −12 à `SECTION.x` quand `half` monte (la coupe « tranche » la prise de gauche à droite). Ombres : un matériau de profondeur qui jette aussi la moitié ôtée. Les arêtes des pièces coupées s'effacent avec `half`.
- **Le mur coupé** : prise.js dessine un bloc de plâtre (peau grège + plaque de plâtre, morsure de la boîte) dans `SECTION.box` et le parpaing derrière le vide (z −6,1), coupés par le même plan ; visible seulement quand `half` > 0.
- **Terre** : la broche de terre est celle de la prise, en haut du puits (1,0 au-dessus de l'axe, comme le 030) ; le trou de la fiche est en face d'elle (au centre de la face, 1,0 au-dessus de l'axe des broches). Pas de griffes latérales.
- **Bornes** : trois bornes à levier en rangée sous le socle (phase x −0,95 — coupée en son milieu —, terre x 0, neutre x +0,95) ; les conducteurs arrivent par-dessous depuis la gaine, qui entre dans la boîte par le fond (le câble monte du bas dans le vide de la cloison).

## À changer ailleurs (lignes exactes)
- `salon.js` : **percer le mur du fond** de deux trous Ø 6,7 (r 3,35) aux axes des postes, (0 ; 20) et (7,1 ; 20) — sans quoi, dans l'éclaté, on voit le plâtre à travers le support au lieu de la boîte et des trois conducteurs tendus. Et dans le bloc `SECTION.box` (quand `half` > 0) : ôter le mur **sans dessiner de face au bord du trou** (prise.js dessine le plâtre, la peinture, le parpaing coupés).

## Fait (planches p1 → p4, 30 vignettes lues)
- p1 : tout construit du premier coup ; défauts : grain d'usinage (`finish`) en vagues sur le plastique blanc → `finish` éteint sur plastiques, plâtre, caoutchouc, zinc ; faces coupées trop claires (uCapL 0,92 → 0,62) ; arc trop petit et halo de dehors en disque plat ; socle « boîte ».
- p2 : socle refait (plaque avant, dos étagé, nervures, bossage de la broche de terre) ; broche nickelée **laiton dans la coupe** (couleur propre de la face coupée) ; arc resserré (halo serré, lumière portée à courte portée), gouttes de dehors plus longues et plus larges (grossies).
- p3/p4 : cand B lisible (étincelle et traits qui jaillissent de l'écart, la lumière orangée sur la plaque) ; éclaté intérieur lisible, pinces les plus éclairées (`heartLight`) ; coupe assise : broche serrée par les deux lèvres (profil « >< »), impulsions veille ; climax : cœur blanc, gerbe, broche laiton, impulsions.
- Après p4 (non revu, budget d'images épuisé) : suie élargie (rayon 1,9, remonte le puits : à 1,35 elle ne se voyait pas sur le duo) ; cratère grossi (rayon 0,11, brûlure 0,5).

## Poses qui cadrent (à coller dans VIEW)
- `exploded` : `{ ...P, ...T(1.5, 20, 10), d: 80, az: -52, el: 15, fov: 30, shift: 0 }` (d 92 : tout dans le cadre, ≈ 65 % de la largeur, éclairé 21 % ; d 80 pour ≈ 70 %).
- `explodedIn` (la cascade intérieure, pinces au centre, éclairé 60 %) : `{ ...P, ...T(-0.3, 20, 5), d: 38, az: -40, el: 16, fov: 30, shift: 0 }` — le bon cadre de fin d'ouverture : la fiche et la plaque sortent du cadre vers la caméra.
- `heart` : `{ ...P, ...CLOSE, ...T(-0.6, 20, 5.6), d: 12, az: -50, el: 16, fov: 30, shift: 0 }`.
- `seated` : `{ ...P, ...CLOSE, ...T(L, 20, -1.2), d: 11, az: -70, el: 8, fov: 32, shift: 0 }`.
- `terminal` : **le VIEW actuel (az −78) bute sur le mur** (la caméra passe derrière le plâtre hors du bloc coupé : image noire) → `{ ...P, ...CLOSE, ...T(L, 18.2, -3.0), d: 14, az: -52, el: 14, fov: 32, shift: 20 }` (non vérifiée).
- `pointLow` : le VIEW actuel tient (état du principe : `pull` 1,35, `arc` 1, `half` 1, `flow` 1).
- `climax` : `{ ...P, ...T(L, 20.25, -1.15), d: 4.2, az: -68, el: 4, fov: 38, shift: 0 }`, `pull` 1,45 (l'écart 0,35 : l'arc au centre, la broche laiton à droite, la gerbe).
- `crater` : `{ ...P, ...CLOSE, ...T(L, 20.2, 6.1), d: 6, az: -60, el: 14, fov: 30, shift: 0 }` (à revoir).
- Candidate B, `duo` : les VIEW tiennent.

## Pas encore au niveau
- L'arc « remplit le cadre » seulement par sa lumière : son écart vrai (0,3 cm) fait ≈ 15 % de la largeur à d 4,2 ; pour plus grand, rapprocher (d 3) ou monter `pull` à 1,6.
- Les faces coupées sont à plat (pas d'ombre) : lisibles, mais la coupe en gros plan reste chargée (beaucoup de gris clair) ; à juger dans le film.
- `tug`, la chute de la fiche (`pull` > 3,4 → couchée au sol à 9), la suie et le cratère après réglage, la pose `terminal` : **non revus en image**.

## À changer ailleurs (suite, lignes exactes)
- `world.js` → `VIEW.terminal` : `terminal: { ...P, ...CLOSE, ...T(L, 18.2, -3.0), d: 14, az: -52, el: 14, fov: 32, shift: 20 },` (az −78 voit le dos du plâtre).
- `world.js` → `VIEW.exploded` : `exploded: { ...P, ...T(1.5, 20, 10), d: 80, az: -52, el: 15, fov: 30, shift: 0 },` et ajouter `explodedIn: { ...P, ...T(-0.3, 20, 5), d: 38, az: -40, el: 16, fov: 30, shift: 0 },`.
- `salon.js` : le cordon reprend à `CORD.drop` avec le rayon `PLUG.cord` et la couleur `0x2b2d30` (rough 0,62).
- `docs/catalogue-notes.json` : « prise murale française double + fiche classe II, pleines, éclaté sur +z, coupe pleine (shader de coupe réutilisable), arc et gouttes sur `flick` — `075/prise.js`, `buildPrise({ plug })` ».

## Retouche du 13/12 (passe 2 de décor, avant les actes ; planche `.cache/planches/075/porte/p2.jpg`, essais `.cache/planches/075/retouche/r1…r8b`)
- Principe illisible (broche et pince toutes deux laiton dans la coupe) → **la broche gauche reste entière dans la coupe** (`cutMat(…, { whole: true })` sur `nickelWorn` : convention ISO 128, on ne coupe pas une broche en long) : broche nickel contre lèvres laiton. Vérifié à 30 s (assise, état forcé) et 33 s (principe).
- Coupe chargée de gris clair → faces coupées des plastiques et du plâtre à mi-gris (`uCapK` 0,5 si métal < 0,2 ; les métaux gardent 1). Vérifié à 33 et 46 s.
- Impulsions vertes en concurrence avec l'arc → `flow` × (1 − 0,88 × `arc`) : un filet quand l'arc brûle, entières quand il est éteint (assise). Vérifié à 30 et 33 s.
- Climax (gerbe) : les gouttes de dehors vivent aussi en coupe (`nOut` × (1 − 0,35 hs) au lieu de (1 − hs)) ; à `spray` > 0,7 seulement, l'éclair qui sort de l'écart grossit (rayon + 0,14, intensité × 1,25, lumière × 1,6) — l'image 0 (spray 0,6) ne bouge pas. Vérifié à 46 s et 46 s + 1/30 (flick 41 → 41,6 : continuité).

## Retouche du 13/12 (passe 3 de décor ; planche `.cache/planches/075/porte/p3.jpg`, essais `.cache/planches/075/retouche/p3-r1…r3`)
- Climax : la « coupe » à gauche de la fiche sur `c.jpg` (col. 2) était bien une coupe involontaire — `c.json` ne forçait pas `half`, le film hérite de `half 1` posé par la coupe `tozero` d'acte3 ; forcé à 0 : mur plein, plaque entière. Puis la plaque, vue rasante côté soleil, brûlait (vernis à incidence rasante + `spillLight` collé à la face) → à `spray` > 0,7 seulement, plastiques blancs satinés (vernis 0,04, rugosité 0,66, blanc × 0,8) et `spillLight` décollé de 1,6 cm de la plaque. Vérifié à 46 s et 46 s + 1/30 (flick 41 → 41,6 : continuité), image 0 inchangée (61 %).
- **Pas possible** : « la broche à nu entre fiche et plaque » dehors à `pull` 1,45 — la face de la fiche est à z 0,95, celle de la plaque à 1,0 : toute la broche est dans le puits. Il faudrait `pull` ≥ 1,9 (écart de l'arc 8 mm), contraire à « l'écart reste minuscule » (world.js, exactitude). La broche et l'éclair à la lèvre ne se voient qu'en coupe (`climaxIn`).
- Éclaté : la plaque et l'enjoliveur blancs brûlés au premier plan → `heartLight` de portée courte (24 → 6, intensité 60 → 28, posée à zC + 1,6) : il n'atteint plus le cadre ni la face ; plastiques blancs satinés avec `explode` ; broche de terre assombrie à 45 % avec `explode` (elle ne dispute plus aux pinces). Vérifié à 19,6 s (d 38, d 60, `explodedEnd`).
- Principe : blocs gris → faces coupées des plastiques et du plâtre à `uCapK` 0,3 (0,5) ; en coupe, les plastiques et le support assombris (× 0,4) et satinés ; broche de terre à 80 % vers le brun sombre. Vérifié à 33 s (éclairé 33 %).
