# 074 · portiere.js — journal du décor

2026-12-13. Agent `decor`, fichier `episodes/074-vitre-electrique/src/portiere.js` (le héros : la portière droite, peinte, sa garniture, son interrupteur, son cadre et ses joints). Planches : `.cache/planches/074/portiere/`.

## Lu
recette-agents, regles-image, standard-064, 074-decors (haut + ma section), journal de l'architecte, plan.js, world.js, bouchon, build3d (API), 067/voiture.js (le ciel `skyEnv` et le plafond des reflets, pour l'idiome de la peinture), 073/salle.js (textures sur canvas). Planche de référence : `.cache/planches/073/v4/planche-064.jpg` (1 image lue).

## Choix
- **Peinture blanc nacré chaud** (0xd9d3c6, vernis `coat` 1) comme la 067 et l'hélico du 064 : contre le soleil couchant elle se lit par son dégradé ; à l'intérieur, le cadre blanc fait ressortir la coulisse noire (là où l'on se coince).
- **Un ciel à moi** (équirectangulaire, 512 × 256, calculé une fois) pour les reflets de la peinture et des chromes, indépendant du panorama d'`habitacle.js` (qui sert le reste via `scene.environment`).
- **Le soleil sur la peau** : un terme de lumière dans le shader des seules matières du dehors (peau, cadre, rétroviseur, poignée extérieure, baguette), réglé par `sun` ; pas de `DirectionalLight` (elle éclairerait aussi la garniture, qui est à l'ombre de la porte). Reflets directs plafonnés (leçon de la 067 : pas de tache de bloom sur les arrondis).
- Garniture en couches (coque grainée, bandeau tissu, accoudoir en simili, bac, haut-parleur, poignée chromée dans sa cuvette noir piano, cuvette de tirage), caisson en tôle avec trois grandes découpes à bords emboutis (moteur et tambour dans A, rail A dans B, rail B dans C ; le calculateur posé sur la tôle au-dessus de A), tapis anti-bruit noir et barre de renfort derrière (fond sombre pour le mécanisme), haut-parleur nu sur le caisson.
- L'interrupteur : bascule avec lèvre de tirage à l'avant ; `PULL` (+1) : son bord avant monte quand `press` grandit. Une constante en tête du fichier si l'on veut l'inverser.
- L'éclaté : la garniture bascule un peu sur son bord haut en partant (le bas d'abord, comme on la dépose), le bloc interrupteur et la poignée s'en détachent de quelques centimètres ; le film se décolle par le bas.

## Planches
- p1 (8, avec zones) : tout se construit ; la porte se lit dans whole / exploded / climax ; le cône du haut-parleur était invisible (lathe vu de l'intérieur) → matière double face. Givre lu comme du gravier sombre → émissif léger.
- p2 (4, 405 px) : garniture lisible (bandeau tissu, poignée chromée, cuvette, accoudoir, interrupteur, grille) ; caisson et découpes nets, moteur vert dans A. L'éclaté vu à az −165 : garniture vue par la tranche, illisible.
- p3 (8) : interrupteur net (bascule, lèvre, pictogramme ; allumé : anneau et pictogramme veille) ; éclaté : **az −150 / el 24 le meilleur** ; le film se lisait comme une vitre → plus blanc, mat, opacité 0,72 ; stries sur la traverse du cadre (acné d'ombre) → cadre et joints sans ombre ; peau vue du dehors trop plate.
- p4 (8) : décors voisins en cours (façades, ciel, main). Rayons X à 0,3 : garniture à moitié transparente = de la boue → la radio devient un fondu 0,3 → 0,5 (sous 0,3 la porte reste pleine). Peau trop pêche → soleil 1,1, moins saturé. Garniture trop sombre dans `whole` (5 %) → teintes relevées (coque 0x5a5651, tissu 0xb3ac9f, simili 0x69635b). Givre en taches → nappe blanche continue + cristaux en relief.
- p6 (4) : poses de l'éclaté depuis l'arrière (az −40 à −58) : la banquette arrière bouche la vue → on garde l'avant de l'habitacle.
- p7 / p8 (8 + 8) : garniture gris clair (coque 0x857f75), bandeau tissu et accoudoir anthracite, seuil sombre : trois valeurs. **Lumière renvoyée par l'habitacle** (`FILL`, depuis −x, un peu au-dessus) sur la garniture, la tôle et l'interrupteur : `whole` 5 % → 21 %, l'éclaté et le climax lisibles. Givre : nappe claire continue, se lit comme du givre.
- p9 (6, 270 px) à côté de `docs/standard/064-planche.jpg` : `whole`, éclaté, climax tiennent (porte claire sur habitacle sombre, arêtes, trois valeurs) ; la peau vue du dehors était plate → assombrissement vers le sol (`AO`) sur la peau, la garniture et la tôle.
- p10 (4) : la peau du dehors se lit par son dégradé (haut clair, bas sombre, ligne de caisse qui accroche la lumière).
- `npm run check -- 074` : construit ; échoue sur deux contrastes de l'en-tête (`index.html`, pas ce fichier).

## Les nombres
- `slot` : le rétroviseur n'existe que sur la porte avant (`slot` < 0,5). `card` : garniture et film en fondu (opacité), invisibles à 0. `xray` : **fondu 0,3 → 0,5** (sous 0,3 la porte est pleine ; à 0,45 garniture, tôle et peau sont presque en verre ; cadre, joints, baguettes et interrupteur restent pleins). `press` : la bascule tourne de `PULL × press × 12°` (bord avant qui monte = on tire). `litSwitch` : pictogramme et anneau de la bascule en veille. `frost` : nappe de givre sur la coulisse haute. `explode` : garniture puis film vers −x (explodeOf, recalculé sans tableau), la garniture bascule de 5,7° au plus en vol (le bas d'abord), bloc interrupteur −4,5 cm / +2,4 cm et poignée −3 cm en fin de course, le film se décolle par le bas (12,6° au plus). `sun` : le soleil sur la peau, le cadre, le rétroviseur, la poignée extérieure (×1,1). `cabin`, `mood` : lus, sans effet (la porte est le héros, elle reste éclairée dans l'autopsie).

## Poses (complètes, réglées sur les décors voisins en cours)
- `whole` (« Alors… », BENCHED) : `{ tx: 72, ty: 80, tz: 50, d: 200, az: -138, el: 16, fov: 36, shift: 0, dof: 0 }`
- `exploded` (explode 1, BENCHED) : `{ tx: 58, ty: 88, tz: 50, d: 230, az: -150, el: 24, fov: 36, shift: -20, dof: 0 }` — la garniture couvre la moitié arrière de la porte (inévitable sur l'axe −x vu de l'avant) : la passer à `card` 0 dès la fin de la cascade.
- `climax` (card 0) : celle de l'architecte tient (`az -124, el -2, d 150, fov 46`).
- `switch` (CLOSE) : `{ tx: 62, ty: 72, tz: -66, d: 26, az: -135, el: 32, fov: 36, shift: 30 }` ; `switchR` : même, `tz: 38`.
- givre (slot 1) : `{ tx: 74, ty: 128, tz: 45, d: 40, az: -100, el: -25, fov: 38, shift: 0 }`.
- candidate A avec la garniture en bas : `{ tx: 76, ty: 100, tz: -58, d: 118, az: -112, el: -8, fov: 54, shift: -40 }`.
- dehors (candidate D) : celle de l'architecte (`az 64, el -12, d 150`).

## Pas encore au niveau
- L'éclaté vu de l'avant : la garniture partie masque le calculateur et le rail B (l'acte doit l'effacer vite, ou l'architecte allonger `EXPLODE.dx.card`).
- La peau vue du dehors : correcte, moins spectaculaire que le blanc de l'hélico du 064 (dépend aussi du ciel d'`habitacle.js` derrière).
- Budget d'images dépassé : 66 vignettes lues (planches de 8 à 405 px), au lieu de 30.

## À changer ailleurs
- `src/world.js` → `FIRST` : `xray: 0.3` lit désormais une porte pleine ; pour voir le moteur dans l'accroche, `xray: 0.45` (ou 0 si l'accroche reste pleine, standard 064 point 6). Idem dans `.cache/planches/074/candidates.json` (A : 0,3 → 0 ; B : 0,45 tient).
- `src/world.js` → `VIEW.whole`, `VIEW.exploded`, `VIEW.switch`, `VIEW.switchR` : les poses ci-dessus.
- `index.html` : `header > nav > span:nth-of-type(3)` à `rgb(189,183,172)` (contraste 3,82:1 à 35,27 s et 4,3:1 à 19,59 s, suggestion du contrôle).
- `docs/catalogue.md` : « **La portière de voiture pleine** `074/portiere.js` — peau nacrée vernie au soleil (ligne de caisse, ourlets), cadre et coulisse EPDM, baguettes, rétroviseur (porte avant), garniture complète (coque grainée, tissu, accoudoir simili et surpiqûre, interrupteur de lève-vitre à bascule, poignée chromée, cuvette, bac, haut-parleur), film d'étanchéité, caisson à trois découpes embouties ; nombres `slot card xray press litSwitch frost explode sun` ; coordonnées de porte (z = u). »

## Retouche du 13/12 (retoucheur ; planches `.cache/planches/074/retouche/r1…r8.jpg`, `.cache/planches/074/ouvre.jpg`)
- **Le caisson cachait le lève-vitre au principe et au climax** → les trois trous A B C remplacés par UNE grande ouverture de service (u 18,5 → 77,5, y 40,5 → 92,5, bord embouti autour) : rails A et B, diagonale du câble, entraînement à nu ; une langue de tôle monte sous l'entraînement (u 40 → 66, jusqu'à y 52 : il y est boulonné) et une traverse passe sous le calculateur (u 57,2 → 81, y 70,2 → 77,8). Le haut-parleur passe au dos de la garniture (il part avec elle ; il bouchait le bas du rail A). Trous d'agrafes hors de l'ouverture. → vérifié à 26,3 · 36,0 · 43,8 · 45,0 (r8) : rails, câble, tambour, roue, moteur, calculateur, jauge, pleins.
- **Ombre portée en rayons X** → `CAST` : garniture (et film), caisson, peau ne portent d'ombre que pleins (`sol` > 0,95 ; garniture aussi `card × vol` > 0,95). → vérifié à 43,8 / 45 (le lève-vitre dans la lumière).
- **`SUNU.uSun`** : laissé à 1,1 × `sun` — la planche D (r1) ne montre pas de peau brûlée (elle y est en rayons X) ; la peau pleine au soleil (r1, « dehors arrière ») se lit par son dégradé.
- **Arche de roue sur la porte arrière** → découpe dans le shader de toutes les matières `lit()` (cercle z 110, y 31, r 37 dans le repère du monde : la porte avant ne l'atteint jamais), poutre, agrafes et butyle passés par `lit()` ; un bandeau caoutchouc ferme la porte le long de l'arche (`archBand`, slot 1 seul). → vérifié à 40,0 (r1, vue de dehors, roue dans l'arche).
- **L'ouverture** → la garniture et le film se dissolvent en vol (`fly` = 1 − smooth(0,3 ; 0,8 ; leur course)) : plus de dalle blanche devant le mécanisme ni qui sort du cadre ; `VIEW.exploded` (world.js) de même azimut que `whole`, plus haut (el 36), sur la cascade tambour → roue → moteur → calculateur, tout dans le cadre. → vérifié sur `.cache/planches/074/ouvre.jpg` (16,6 → 18,15).
- Hors liste, demandé par la consigne (principe et climax ≥ 60 % du cadre) : `VIEW.principle` ty 92 → 71 et `VIEW.climax` ty 88 → 73, d 150 → 172 — l'entraînement passe au-dessus des sous-titres.
- Reste : les jumeaux rayons X (`glass()` du kit) ne sont pas découpés par l'arche (porte arrière en `xray` : un coin fantôme sur la roue) ; `VIEW.principleLow` laisse l'entraînement sous les sous-titres.

## Retouche du 13/12 — passe 3 (retoucheur ; planches `.cache/planches/074/ouvre.jpg`, `.cache/planches/074/retouche3/p1…p3, final, plow.jpg`)
- **L'ouverture : la garniture en fantôme** → plus de dissolution en vol : `FLY` + `flight()` — elle part pleine sur « ouvre », le bas d'abord (bascule −0,45 rad), vers la caméra et en haut (dx −95, dy +150 en carré, du −40), **hors cadre en 0,21 d'`explode` (0,3 s)**, puis cachée ; le film la suit 0,035 plus tard. Bloc interrupteur et poignée ne décollent plus (inutile à cette vitesse). `along()` et l'import `EXPLODE` retirés. → vérifié à 16,75 · 16,85 · 16,95 (`ouvre.jpg`) : une traînée floue à 16,85, partie à 16,95, plus aucun voile.
- **L'autopsie sombre et brune** → `BENCHED` (world.js) : `cabin` 0,35 → 0,55, `sun` 0,6 → 1, lumière visée sur l'entraînement (`fx 66, fy 70, fz SLOT[1]+54, fs 55`) ; ici **le soleil rasant de l'autopsie** (`uRake`, dans le shader des matières « cabin ») : chaud, depuis l'avant et le haut, fort près de la ceinture et qui tombe vers le seuil (dégradé), reflet sur le vernis ; il suit `cabin` (0 dans l'histoire, 2,4 × `sun` à `cabin` 0,5). Tapis anti-bruit réduit à une plaque (u 34 → 60, y 54 → 78, 0x2e2c29) : la porte nue se lit claire autour ; traverse sous le calculateur en acier (`M.beam`) : plus d'étiquette crème vide quand le calculateur est parti. → vérifié à 16,0 · 19,6 · 21,6 · 24,3 · 27,5 (`final.jpg`) : porte claire sous une lumière qui vient d'en haut, habitacle sombre mais pas noir.
- Reste : à 16,85 la garniture traverse le quart droit en traînée claire (un tiers d'image, une seule vignette) ; `whole` coupe un peu plus le bord avant de la porte (az −132).

## Retouche du 13/12 — passe 3/3 (retoucheur ; planches `.cache/planches/074/ouvre-v2.jpg`, `.cache/planches/074/passe3/a.jpg`)
- **Traînée claire de la garniture à 16,85** → plus de vol visible : acte2 coupe à « ouvre » − 0,1 (16,62) sur `VIEW.exploded`, `card` 0 (la garniture déjà déposée) ; `FLY`/`flight()` restent mais ne s'affichent plus. → vérifié à 16,633 et 16,867 : aucune dalle, aucune traînée.
- **Palette de l'autopsie, sortir du brun** → le soleil rasant de l'autopsie (`uRakeCol`) devient une lumière du jour froide (0,8 · 0,88 · 1) ; le rebond de l'habitacle (`uFillCol`) passe du chaud au neutre-froid à mesure que `cabin` baisse ; tôle intérieure `M.panel` 0xb3ada2 → 0xafb1b0 (gris neutre) ; pendant l'éclaté la porte nue derrière le héros baisse d'un tiers (`uRake` × (1 − 0,35 · smooth(0 ; 0,2 ; explode))). → vérifié à 16,0 · 19,3 · 21 · 30,5 (`passe3/a.jpg`) : noirs neutres, plus de voile sépia.
- Reste : pas de soleil en contre-jour dans les plans d'autopsie (les poses regardent vers l'arrière, le soleil est devant : il est dans le dos de la caméra) ; le chaud ne vient que du liseré de `stage.lights.rim` (world.js `apply`).

## À changer ailleurs (passe 3/3)
- `src/world.js` → `apply` (hors de ma liste) : pour un vrai contre-jour chaud dans l'autopsie, `stage.lights.rim.intensity = 0.8;` → `stage.lights.rim.intensity = S.strip > 0.5 ? 1.4 : 0.8;` (à valider sur planche).
- `src/habitacle.js` : effacer l'assise de la banquette arrière (rb(-64, 64, 33, 57, 36, 94)) quand `strip` ≥ 0,5 et `kid` < 0,5 — elle remplit le bas du cadre de l'éclaté en masse noire.
