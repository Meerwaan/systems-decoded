# 068 · `src/ciel.js` — journal

Consigne (07/12) : le ciel (soleil bas, halo, mer de nuages, horizon) et `buildNext` (batterie morte, booster générique, câble rouge, pince). Barre 064. Régler les 2 ✗ de contraste de l'en-tête à 25,6 et 46,1 s (ciel trop clair sous le HUD). Planches : `.cache/planches/068/ciel/`.

## Lu
recette-agents, regles-image, standard-064 (+ planche 064), 068-decors (haut + ma section), plan.js, world.js, bouchon ciel.js, 064 `makeSky`, 037 `makeStreaks`, build3d (solid/glow/glass/asShell/box/cyl), blocks `makeBench`.

## Choix
- **Dôme à l'infini** (idiome 064/037 : `gl_Position` au fond, renderOrder −20, opaque). Ciel : bleu-noir en haut (≤ 0,02 linéaire au-dessus de 10°), une bande d'air chaude au ras de l'horizon, plus chaude côté soleil ; le soleil : cœur ≈ 2,5 (bloom léger), halo serré, couronne douce, **traîne horizontale** le long de l'horizon. Rien de signal.
- **Mer de nuages** dans le même shader : intersection avec une sphère (rayon terrestre) 1,8 km sous les avions → **horizon net** à −1,36° (la dépression vraie à 1,8 km), la bande d'air juste au-dessus plus claire que la brume sur les nuages lointains. Stratocumulus : fbm de bruit de valeur étiré en rangées, cellules ≈ 1,15 km, chaque octave fondue à 0,5 quand son pas passe sous le pixel (`fwidth`) → pas de scintillement en défilant. Éclairage : pente vers le soleil (deux fbm décalées), creux bleu-gris, diffusion avant (chemin de lumière sous le soleil). Brume par la distance (38 km). Défile +x de `flown` (m → km).
- **Traînées** (`streak`) : 37 `makeStreaks` tourné le long de x, enroulé autour de la caméra (densité constante partout), 2,6 px, ink, la tête vive et la queue qui s'éteint ; fondues sous l'en-tête. **Voiles** : rubans doux larges de 2 à 7 m, longs de 15 à 40 m, très pâles. `turb` les secoue (phase lue sur `flown` : figés quand le temps s'arrête).
- **buildNext** : batterie aux rayons X (bac + couvercle en verre `asShell`, arêtes fines, six cellules pleines sombres + barrettes de plomb, deux bornes pleines, un « + » en relief), morte (anneaux signal aux pieds des bornes + l'œil densimètre en signal, `dead`) ; booster générique plein (coins arrondis, bandeau, deux LED éteintes, un bouton, la prise au bout ; aucun texte) ; câble rouge (tube peint signal, révélé par `drawRange` de 0 à 1) ; pince crocodile (mâchoires acier, poignées rouges) qui chevauche la tête du câble, puis mord la borne + (`clamp` : mâchoire qui se ferme, la pince descend de 3 cm).

## Planches (`.cache/planches/068/ciel/p1…p9.jpg`, essais `e1…e8.json`)
- p1 (premier jet) : mer de nuages en taches floues kaki (or chaud × faible intensité + creux bleus = kaki) ; streaks invisibles ; next : booster coupé à gauche, câble raide comme un piquet.
- p2–p3 : couleurs reprises (le chaud seulement sur ce qui brille : soleil, halo, traîne ; les sommets `pale` à peine chauds, flancs `cool`), cellules nettes à seuil, gradient de ciel. Câble qui pend le long de la face avant. La pince montait au-dessus de la borne (inclinaison 0,5 rad) → ramenée à 0,24 rad, plus grosse (10 cm) : en gros plan, elle mord la borne +, poignées rouges, mâchoires acier.
- p4–p5 : macro-bruit (bancs épais / trouées) ; halo et traîne du soleil élargis ; **`tail` à az 95 : le soleil et son halo derrière le Rafale, 51 % éclairé** (39 % à az 88, soleil hors champ à 12° pour une demi-ouverture de 10,4°).
- p6 (avec en-tête, les quatre candidates) : A 62 %, B 45 %, C 39 %, D 46 % éclairé ; en-tête lisible. `npm run check` : **contraste 63/63** (les 2 ✗ de 25,6 et 46,1 s ont disparu).
- p7–p8 : les voiles (2–7 m de large) faisaient des taches de buée sur `chase` → amincis (0,35–1,2 m), plus loin (pleins à 33 m). Un cirrus en altitude essayé pour `under` : fumée brune, retiré. Rangées moins étirées (sur `chase`, au rasant, elles se lisaient comme un flou de bougé).
- p9 non lue (budget d'images dépassé) : contrôlée par sa luminance moyenne (aucune vignette noire) ; `check` passe.

## Poses
- `tail` (C) : `{ ...P, tx: -500, ty: 150, tz: 20, d: 4005, az: 95, el: -4, fov: 36, shift: 60 }` — contre-jour du 064 : le soleil, son halo et la traîne d'horizon derrière le Rafale de dos.
- `next` : `{ ...P, tx: -16, ty: 8, tz: 10, d: 170, az: -30, el: 26, fov: 30, shift: 40 }` — batterie ≈ 55 % de la largeur, booster entier en bas à gauche, câble lisible du booster à la borne.
- gros plan pince : `{ ...P, ...CLOSE, tx: -9, ty: 19, tz: 9, d: 75, az: -30, el: 18, fov: 30, shift: 40 }`.
- `wide`, `linked`, `face` (B) : la mer de nuages jusqu'à l'horizon, nette ; B (de face, soleil dans le dos) montre le mieux les cellules.

## Pas encore au niveau
- `under` : un dégradé bleu-noir, sans plus (1 % éclairé hors avions) : le ciel au-dessus d'un avion n'a rien d'autre à montrer à cette heure ; c'est le ventre du Phénix qui doit porter le plan.
- Sur `chase`/D, au rasant, la mer reste douce (les octaves fines fondent avant de scintiller) ; les cellules sont nettes vues de plus haut (B, wide).
- Scintillement en mouvement non mesuré ici : à vérifier au `qa` du brouillon (streaks 2,8–3,4 px, voiles, mer qui file à 139 m/s).

## À changer ailleurs
- `episodes/068-ravitaillement/src/world.js`, `VIEW.tail` : `tail: { ...P, tx: -500, ty: 150, tz: 20, d: 4005, az: 95, el: -4, fov: 36, shift: 60 },`
- `episodes/068-ravitaillement/src/world.js`, `VIEW.next` : `next: { ...P, tx: -16, ty: 8, tz: 10, d: 170, az: -30, el: 26, fov: 30, shift: 40 },`
- (si le premier choix est C) `.cache/planches/068/architecte/premiere-image.json`, candidate C : `"az": 95`.

## Retouche du 07/12 (passe 2, barre 064)
Planches : `.cache/planches/068/ciel2/` (`avant.jpg` / `apres.jpg` : POSE0 az 100, B5, chase, linked, basket ; `detail1-2.jpg` à 540 px ; état d'avant : `ciel.avant.js`).
- **Horizon à arête dure** (B4, chase, linked : bande sombre au-dessus de la brume) → le ciel et la brume des nuages lointains partent d'UNE couleur d'air à l'horizon (`airH` : lueur chaude du soleil bas tout le long, pêche-bleuté à l'opposé), le ciel en monte par deux exponentielles (2,4° et 7°), la mer s'y fond complètement à la ligne (`hz` = 1 à l'horizon, sur 1,4°) ; halo et traîne du soleil ajoutés des deux côtés (voile). Le haut reste noir-bleu. → vérifié sur `apres.jpg` (les cinq poses : aucune marche) ; `check` : contraste 63/63.
- **Mer de nuages en eau sombre au ras** (B5–B7, chase) → relief : chaque cellule a une hauteur (champ de hauteur, 200 m), le rayon entre par le dessus et descend jusqu'à la première cellule qui l'arrête (11 pas + 3 dichotomies, sinon des terrasses : `detail1.jpg`) ; au rasant, plus de couverture (les cellules cachent les creux) ; creux bleu-gris (`cool` × 0,12–0,15), flancs bas assombris (`ao` 0,68), plus de noir. → vérifié sur `detail2.jpg` et `apres.jpg` : dômes doux éclairés côté soleil, lisibles à 270 px.
- **Rubans blancs devant le panier** (basket, 35 s) → ce ne sont PAS les traînées du ciel : avec `streak: 0` ils restent, avec `air: 0` ils partent (`diag.jpg`) : c'est l'air qui traverse le panier, `model.js`. Ici, par précaution : plus aucune traînée fine à moins de 6 m de l'objectif (`near` 150 → 600 cm, pleines à 18 m) ; les voiles l'étaient déjà (11 m).
- Reste à voir au brouillon : scintillement du relief qui défile (silhouettes des dômes) ; coût du dôme (jusqu'à 16 fbm par pixel, ×16 sous-images).

## À changer ailleurs
- `episodes/068-ravitaillement/src/model.js` : les rubans de `air` (l'air qui traverse le panier) passent devant le panier en blanc sur `basket` à 35 s ; les garder derrière la toile ou les éteindre quand la caméra est à moins de ≈ 10 m.
