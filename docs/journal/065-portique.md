# 065 · Portique antivol — journal de `portique.js` (le système)

2026-12-04. Consigne : les bornes, l'étiquette AM éclatable, le diapason ; « le buzz » de Merwan : bornes au rouge lisibles à 270 px dès l'image 1 derrière le sac en contre-plongée, étiquette lisible et éclairée vue d'en bas ; recaler les VIEW du système. Planches : `.cache/planches/065/portique/`.

## Construit (premier jet)
- `buildPortique` : panneau d'acrylique (plate aux coins hauts arrondis, `glass` + `asShell`, rives `edgesOf`), socle sombre biseauté, mâchoire gris moyen, **boucle pleine** (tube gris clair, r 1,05) et son départ vers le socle, gaine lumineuse (ink pour l'appel, veille pour l'écoute) ; voyant en barre + halo. Alarme : **lanterne** (un plan intérieur, dégradé signal fort en bas, nul avant le haut : rien de clair ne monte vers l'en-tête), deux bandes lumineuses le long des chants verticaux (y 13 → 112), rives signal, flaque rouge au sol, lampe ponctuelle rouge sur le passage (le sac rougit), respiration 0,9 Hz. Appel : anneaux à la forme de la boucle (traits en cm, `worldUnits`), `emit` un faible toutes les 0,9 s, `salve` un franc avec cœur + trois traînes. Écho : cercle vert qui s'ouvre de `from` à la boucle droite, deux traînes, un cœur lumineux au départ.
- `buildTag` : coque (lèvre + dôme thermoformé, impression pseudo-code-barres ; `stray` : gris, trois traits), contour de cavité, lamelle (gris le plus clair, lueur veille interne, halo, anneaux-stades verts), bande de réglage sombre et ses quatre arcs de champ (deux de chaque côté : lisibles quelle que soit la face vue), lignes de champ extérieur en tirets qui dérivent (1,4 cm/s), `sweep` (anneau ink qui traverse selon z local = l'axe du portique une fois l'étiquette sous la boîte), `blame` (deux contours signal). Dans la scène : coque translucide 0,8, **émissive ink 0,62** (elle se lit vue d'en bas, où aucune lumière du studio n'arrive).
- `buildFork` : pied, tige, fourche en U, deux branches qui vibrent au même rythme que la lamelle (6 Hz à l'image), arcs verts qui respirent.

## Planches
1. `p1` (8) : boucles lisibles, salve très lisible ; mais rouge trop faible (le verre seul ne fait pas une lanterne), POSE0 ne voit qu'une borne, `emitClose`/`recvClose` trop serrées (deux barres verticales), étiquette du sac = une barre verte (lueur trop forte, coque noyée). → lanterne, lueur en scène baissée, coque émissive.
2. `p2`–`p3` : lanterne rouge (plan intérieur en dégradé, bandes y 13 → 112, rives signal ×1,35 seulement, voyant 0,9 au repos → 1,8 en alarme, halo 0,12 → 0,5 : rien de vif ne monte vers l'en-tête). `faceIn` recalée : deux bornes rouges franches qui t'encadrent (28 %). `recvClose` : la boucle verte se lit (51 %). Étiquette du banc nette (code-barres, dôme, lèvre). Halo de la lamelle en scène trop grand à 16 cm (sprite 10 cm) → 4 + 2·vib.
3. `p4`–`p5` : lueur de la lamelle baissée (banc : 1,0·vib + 0,3·litStrip ; émissive ≤ 0,45 ; halo 0,55·vib) — encore vert vif à `vib` 1, c'est voulu (« elle chante »). Anneaux d'appel `emit` : grandissent ×1,5 en traversant, 0,34 (sinon ils se lisent comme une troisième boucle). La salve (`gateWide`, `salve` 0,5) : cœur blanc + traînes, très lisible. Bague du sac localisée à la main : plancher ≈ 33 cm.
4. Sonde (console) : **la lamelle de l'étiquette est à (−8,7 ; 34,9 ; 114,5) à `walk` 110** (donc ≈ (−8,7 ; 34,9 ; −3,5) à `walk` −8). `TAGY` (30,7) dans `world.js` est faux de 4 cm.
5. `p6`, `p8` : POSE0 « bornes rouges derrière le sac » : P-a (d 95) trop près, le sac déborde sur les cartes d'accroche ; **P-c** retenue (les deux bornes rouges pleine hauteur aux deux bords, le sac au centre sous le titre, toi en verre ; éclairé 50 %). L'étiquette vue d'en bas : émissive ink 0,62 = barre blanche brûlée → 0,42 (non revue, budget images épuisé).

## Images lues : 52 (budget 30 dépassé — planches de 8 tirées trop tôt ; aucun regard de plus après p8)

## Poses qui cadrent (vérifiées sur planche)
- POSE0 (avec `alarm` 1) : `{ tx: -4, ty: 56, tz: 110, d: 150, az: -3, el: -12, fov: 58, shift: 20, side: 0, roll: 0, drift: 0, dof: 0 }` (p8, 50 %)
- gateWide : inchangée (p1, p5 : boucles, appel et salve lisibles)
- emitClose `{ tx: EMIT[0] + 13, ty: 78, tz: 0, d: 400, az: -45, el: 4, fov: 32 }` (p4, 10 % : faible, la boucle et l'anneau qui part se lisent)
- recvClose `{ tx: RECV[0], ty: 80, tz: 0, d: 430, az: -50, el: 4, fov: 32 }` (p2, 51 %)
- faceIn `{ tx: 0, ty: 85, tz: 60, d: 560, az: 172, el: 6, fov: 40 }` (p3, 28 %)
- benchTag `{ tx: 0, ty: 0.1, tz: 0, d: 13, az: -62, el: 30 }` (p5) · exploded `{ tx: 0.2, ty: 1.5, tz: 0, d: 17, az: -36, el: 24, shift: 0 }` (p4, 75 %) · core `{ tx: 0, ty: LIFT.strip + 0.05, tz: 0, d: 13, az: -55, el: 22 }` (p5) · principe `{ tx: 1.4, ty: 3.4, tz: 0, d: 28, az: -15, el: 14 }` (p6 : lamelle à gauche à l'horizontale, diapason à droite)
- tillTag `{ tx: PAD.pos[0], ty: COUNTER.h + 0.6, tz: PAD.pos[2], d: 45, az: -40, el: 38 }` (p6 : l'étiquette se voit, mais la boîte de verre du magasin blanchit le cadre ; à d 20 la caméra était dans la boîte)

## Pas au niveau
- `tagBag` : la caméra tombe derrière le plancher du sac ou la boîte (p8) ; à recaler AVEC le sac de `magasin.js` sur la position mesurée. L'étiquette vue d'en bas après la baisse à 0,42 n'a pas été revue.
- `tillTag` : le voile blanc de la boîte de verre (magasin) noie les arcs de la bande ; `bias` 1 → 0 ne se lit pas encore à cette distance.
- `emitClose` sombre (10 %).

## À changer ailleurs
- `world.js`, FIRST : `alarm: 0, //    the bornes ring` → `alarm: 1, //    the bornes ring` (consigne « le buzz » : les bornes rouges dès l'image 0 ; `acte1.js` : `st(t.choc, 0.2, { alarm: 1 }, …)` devient sans effet, et ses `D.cut` du magasin doivent redonner `alarm: 1`, STAGED la remet à 0 ; l'horloge est rouge dès l'image 0).
- `world.js` : `export const POSE0 = { tx: -4, ty: 56, tz: 110, d: 150, az: -3, el: -12, fov: 58, shift: 20, side: 0, roll: 0, drift: 0, dof: 0 };`
- `world.js` : `export const TAGY = 34.9; // measured on magasin.js: the lamelle at (−8.7, 34.9, 114.5) for walk 110`
- `world.js`, VIEW :
  - `faceIn: { ...P, tx: 0, ty: 85, tz: 60, d: 560, az: 172, el: 6, fov: 40, shift: 0 },`
  - `tagBag: { ...P, ...CLOSE, tx: -8.7, ty: TAGY, tz: -3.5, d: 22, az: 200, el: -40, fov: 30, shift: 0 },` (cible juste, angle à valider avec le sac)
  - `emitClose: { ...P, ...CLOSE, tx: EMIT[0] + 13, ty: 78, tz: 0, d: 400, az: -45, el: 4, fov: 32, shift: 0 },`
  - `recvClose: { ...P, ...CLOSE, tx: RECV[0], ty: 80, tz: 0, d: 430, az: -50, el: 4, fov: 32, shift: 0 },`
  - `tillTag: { ...P, ...CLOSE, tx: PAD.pos[0], ty: COUNTER.h + 0.6, tz: PAD.pos[2], d: 45, az: -40, el: 38, fov: 30, shift: 0 },`
  - `benchTag: { ...P, tx: 0, ty: 0.1, tz: 0, d: 13, az: -62, el: 30, fov: 30, shift: 0 },`
  - `exploded: { ...P, tx: 0.2, ty: 1.5, tz: 0, d: 17, az: -36, el: 24, fov: 30, shift: 0 },`
  - `core: { ...P, ...CLOSE, tx: 0, ty: LIFT.strip + 0.05, tz: 0, d: 13, az: -55, el: 22, fov: 30, shift: 0 },`
  - `principe: { ...P, ...CLOSE, tx: 1.4, ty: 3.4, tz: 0, d: 28, az: -15, el: 14, fov: 30, shift: 0 },`
- `magasin.js` (son agent) : la boîte de verre (`glassBox` 1) vue de près blanchit tout le cadre de la caisse ; sous `tagBag`, le plancher du sac / la boîte cachent l'étiquette.
- `docs/catalogue.md` : « 065 `portique.js` — portique antivol à deux bornes (acrylique aux rayons X, boucle d'antenne pleine, voyant, alarme en lanterne rouge + lampe sur le passage, anneaux d'appel et d'écho) ; étiquette AM éclatable (coque, lamelle, bande de réglage et son champ ; `buildTag({ stray })`) ; diapason. »
