# 068 · phenix.js — journal

## Fait
- 1er jet : A330-200 lofté (nez et cône Airbus en nœuds, repris du L05), aile 30° à cassure (z 10 m), dièdre, winglets, 5 carénages de rails de volets par aile, deux Trent 772B (lèvres polies, faces de soufflante sombres), pylônes moteurs et pylônes de nacelles, dérive, plan horizontal, perche stockée (carénage d'articulation, tube, deux gouvernes en V), 4 vitres de poste par côté (Airbus), hublots instanciés, joints de portes et charnières de volets.
- Peinture : `paint()` à la 064 + deux lumières dans le shader : le soleil bas devant (SUN.dir, chaud, nez et bords d'attaque) et le renvoi de la mer de nuages (toute face tournée vers le bas : ventre jamais noir).
- Rayons X : même géométrie en `glass` + `asShell`, traits ink (contours d'aile, longerons, ceinture des hublots), réservoirs pleins sombres, ligne `feed` (tête veille qui avance + tirets `flow`).
- Pas d'ombre portée (la boîte d'ombre de la clé est cadrée sur le panier, fs ≈ 6 m).

## Planche 1 (p1.jpg)
- wide / linked : l'Airbus se lit (hublots, moteurs, winglets) ; peinture trop blanche → LIGHT 0x959ba1, rebond 0,5.
- feed invisible : `smoothstep(e0 > e1)` non défini sous ANGLE → corrigé.
- carénages de volets : des missiles détachés sous l'aile → profil effilé, collés sous l'intrados.

## Planches 2 à 5 (p2–p5.jpg)
- p2 : l'A330 entier se reconnaît (3/4 avant : nez Airbus, deux Trent, winglets, dérive ; arrière-haut : silhouette juste). Défauts : trou au bout du radôme (premier anneau ouvert) → anneau fermé, normales vers l'avant ; tache verte sur le nez et point cyan sur le cône APU = le contre-jour veille du plateau reflété par le gris foncé brillant → gris foncé mat (rough 0,5) ; `feed` caché par la profondeur des réservoirs → réservoirs `depthWrite: false`, plus clairs (0x6b737b).
- p3 : `feed` 0,6 lisible (tête veille dans l'aile gauche), `feed` 1 + `flow` 1 : les tirets courent jusqu'à la nacelle. Les carénages de volets faisaient des missiles (6 m) → 3 à 4,7 m, plus fins.
- p4/p5 : ventre vu de dessous (pose `under'`) 29 % éclairé ; rebond 0,5, lift 0,04 (dégradé plus franc, comme le 064).
- Comparé à `docs/standard/064-planche.jpg` : le héros plein et peint, son dégradé blanc → gris, le lieu (mer de nuages) tiennent ; à 270 px, l'A330 se lit comme un Airbus.

## Poses qui cadrent bien (à coller dans VIEW)
- `linked`  : `{ ...P, tx: -2500, ty: 450, tz: -1500, d: 11500, az: 55, el: 14, fov: 40, shift: 0 }` — l'A330 entier (≈ 70 % de la largeur), le tuyau, le Rafale branché dessous, les nuages.
- `wide`    : `{ ...P, tx: -2600, ty: 600, tz: -1800, d: 14000, az: 120, el: 20, fov: 38, shift: 0 }` — l'A330 de trois quarts arrière, haut, sur la mer de nuages (souffre du contre-jour veille : voir plus bas).
- `under`   : `{ ...P, tx: -3000, ty: 700, tz: -1200, d: 3200, az: 40, el: -55, fov: 50, shift: 0 }` — l'aile gauche et le moteur vus de dessous, 29 % éclairé (l'actuelle regarde surtout le ciel).
- `phenix` (rayons X) : `{ ...P, tx: -2400, ty: 750, tz: -1100, d: 5000, az: -25, el: -35, fov: 40, shift: 0 }` pour la ligne `feed` (lisible) ; `{ ...P, tx: -3200, ty: 700, tz: -1600, d: 12000, az: -40, el: -25, fov: 40, shift: 0 }` pour l'avion entier.
- `wing`    : `{ ...P, tx: -2350, ty: 860, tz: 300, d: 2300, az: -60, el: -8, fov: 36, shift: 0 }` — bord d'attaque, winglet au soleil, nacelle et tuyau.
- Entier, 3/4 avant bas (contrôle des proportions) : `{ tx: -3325, ty: 830, tz: -2450, d: 9500, az: -35, el: -8, fov: 40 }`.

## Écarts au plan, voulus
- Moteurs : la lèvre d'entrée à 4,2 m devant le bord d'attaque, centre ≈ 3 m sous l'axe (le `x: -700` de `PHENIX.engines` mettait toute la nacelle devant l'aile).
- Perche stockée : du carénage d'articulation (2400, −205) à la pointe (3520, −140), quasi horizontale sous le cône de queue, sa pointe ≈ 3 m derrière lui ; `PHENIX.boom` (−280 → −330) la faisait pendre 3 m sous la queue. Personne d'autre ne lit `PHENIX.boom` (vérifié).

## À changer ailleurs
- `src/world.js`, dans `apply`, juste après `setMood(stage, S.mood, onBench ? 0 : S.mood * 0.25);` : `if (!onBench) { stage.lights.rim.color.setRGB(1, 0.82, 0.62); stage.lights.rim.intensity = 0.9; }` — dans le ciel, le contre-jour du plateau (veille ou signal selon `mood`) teinte de vert ou de rose tout le flanc droit, la dérive et les winglets des deux avions peints (p3 `wide'`, p5 `az-105`) ; une lumière de soleil voilé chaude garde le néon pour ce qui change d'état (standard 064, point 4).
- `src/plan.js`, `PHENIX.boom` : `boom: { from: [2400, -205, 0], to: [3520, -140, 0] }` (ce que dessine phenix.js).
- `src/world.js`, `VIEW.linked`, `VIEW.under`, `VIEW.wing` : les poses ci-dessus.

## Pas encore au niveau
- Les vitres du poste restent un peu « autocollant » en gros plan (le nez n'est dans aucune image de la liste).
- Le contre-jour veille (ci-dessus) tant que world.js ne le change pas.
- La nacelle (model.js) était encore un bouchon pendant mes planches : le pylône est réglé sur `PHENIX.pods` (il plonge de 22 cm dans le dos de la nacelle) ; à revoir quand le vrai fuseau est là.

Images lues : 32 (p1 8, p2 8, p3 8, p4 4, p5 3, planche du 064 1) — deux au-dessus du plafond de 30.
