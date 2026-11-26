# CR05 · piste.js (et habillage.js) — journal

Agent décor, 22/11. Fichiers : `episodes/CR05-air-transat/src/piste.js` (réécrit en entier, API du bouchon gardée), `src/habillage.js` (copie du 023 passée en noir chaud). Planches : `.cache/planches/CR05/piste/` (p1 à p4). `npm run check -- CR05` passe.

## Ce qui est construit

- **La mer** (le dôme du 023, à l'infini) : brun-noir ; elle se lit par un **relief sculpté** (cinq trains de houle à crêtes tordues, par plaques, éclairés par la clé du studio, chacun effacé avant de descendre sous ≈ 6 px) et quelques crêtes claires ; ancrée sur l'île (`uIsle`) et **tournée avec le monde** (`uYaw` : le 360° la fait tourner, pas seulement glisser) ; le ressac au pied de l'île. Ciel : noir chaud, horizon fin, trois strates ; `dawn` : bande ambre basse vers −x (du monde) et son reflet.
- **Terceira** : maquette d'argile **en terrasses** (chaque terrasse = une courbe de niveau du 023, arête claire fine), argile foncée (×0,42 : c'est le décor, l'avion est le sujet) ; trois collines en terrasses côté −z (le massif ouest, la crête derrière la base, un cône à l'est) — derrière l'avion dans les plans pris du côté gauche (az −20…−70) ; contour revu pour que la piste tienne entière sur le plateau (`isleR` partagé avec habillage.js, les deux bouts ≥ 1,02).
- **Lajes** : piste d'argile sombre (prend les ombres), peinture papier, feux **ambre** (bords, barre de seuil, extrémité, rampe d'approche et sa barre transversale) qui **respirent** (période 1,7 s, jamais un clignotement) ; trois hangars et la tour (argile plus claire) derrière l'aire (−z) : l'échelle de l'avion arrêté ; **la lumière de l'île** (A.light, sur le seuil) : un cœur et une traîne, éteinte quand l'œil s'approche (< 9 000).
- **Les camions de pompiers** : quatre engins d'aéroport en argile claire (cabine, caisse, jupe, lance sur le toit, trois essieux), nez vers le fuselage, qui **arrivent** (5 200 cm en ligne droite) ; deux gyrophares ambre chacun, qui tournent (≈ 0,75 Hz, déphasés).
- **Les toboggans** : aux quatre portes gauches, deux boudins, le lit, le boudin de pied posé sur la piste (alt 0) ; ils se déroulent de la porte (raides, minces) jusqu'à leur pente (≈ 32°) en gonflant ; décalés (porte 1, 4, 2, 3) ; celui de la porte 3 penche vers l'arrière (40°) pour passer derrière le volet.
- **Toronto** : un tapis de lumières (rues en grille tournée de 16° par rapport à la piste, **allumées îlot par îlot** : une rue se lit comme une ligne, pas comme du bruit ; 18 % de blanc papier), deux autoroutes plus denses, le centre-ville plus dense (−x, −z), le **lac Ontario** (rien au sud d'une rive ondulée), la lueur que les rues jettent au sol ; la piste de départ **derrière** l'avion (il a quitté son bout), l'aire noire étroite autour ; lueur de ville basse sur tout l'horizon.
- **Les lignes ambre** (rubans en espace écran, ≥ 3,6 px de large à toute distance, tête plus vive là où elles se tracent) : `glide` du nez (suit `pitch`) à A.light, recalculée à chaque image sans allocation ; « vers Lisbonne » tout droit (64 000) ; « vers les Açores » qui s'infléchit à droite (−z) ; **la boucle du 360°** sur la mer : son tour entier en fantôme (0,2), la partie volée vive, qui finit toujours sous l'avion.
- **habillage.js** : étoiles, couche de nuages en rues (plus présente : 0,5), villages et deux villes en ambre ; les étoiles tournent avec le monde ; les sièges du 023 retirés ; Angra déplacée côté +z (les collines sont à −z).

## Les nombres de l'état, chez moi

| Nombre | Effet |
| --- | --- |
| `site` | 0 : tout caché sauf les toboggans · 1 : Toronto (ville, piste de départ, ciel à lueur, étoiles à 35 %) · 2 : Atlantique (mer, île, nuages, étoiles) |
| `alt` (par `place.ground`) | profondeur de la mer et de l'île ; nuages visibles au-dessus de 6 400 m (partis dessous) ; la boucle s'efface sous 2 200 m |
| `ahead` | l'île et la houle glissent ; à Toronto la ville aussi : `x = ISLAND.far · (1 − ahead)` → **à Toronto, garder `ahead` ≈ 1** et le faire descendre un peu (0,995 ≈ 4 m) |
| `orbit` | le monde tourne (placeOf) ; la boucle : fantôme du tour entier + arc volé vif, tête lumineuse sous l'avion |
| `dawn` | bande ambre basse vers −x et reflet sur l'eau, étoiles qui s'éteignent, villes qui pâlissent, dessus des nuages plus clairs |
| `glide` | 0 → 1 la ligne de plané se trace du nez à la lumière de l'île ; la lumière s'avive |
| `route` | **0 → 0,2 : le trait « Lisbonne » se trace** · 0,2 → 1 : il pâlit (jusqu'à 22 %) pendant que « Açores » se trace. Pour l'entrée de t5 : `route: 0.2` à la coupe, puis 0,2 → 1 SUR « détournes » |
| `runway` | les feux de Lajes s'allument et respirent ; la peinture se lève ; la lumière de l'île s'avive |
| `trucks` | 0 → 1 les camions arrivent à leur place ; gyrophares |
| `slides` | 0 → 1 les quatre toboggans se déroulent et gonflent (décalés de 0 à 0,22) |
| `pitch` | le départ de la ligne de plané suit le nez |
| `time` | respiration des feux, gyrophares |

Ancres (dans le monde qui bouge : `getWorldPosition` à chaque image) : `island` (sommet du massif ouest, hors piste) · `threshold` · `runway` (milieu) · `light` · `loop` (centre de la boucle, sur la mer) · `toronto` (milieu de la piste de départ) · `truck` (toit du premier camion) · `slide` (pied du toboggan avant) — et en plus : `sea` (un point de la mer devant-gauche, pour « Atlantique ») · `lisbon`, `azores` (bouts des deux traits) · `city` (centre-ville de Toronto) · `tower` (tour de Lajes).

## Les poses qui cadrent

| Image | Pose | Ce qu'on voit |
| --- | --- | --- |
| 1 décollage | `around([-600, -100, 0], 16000, 40, 22, { fov: 34 })` | l'avion ≈ 70 %, la ville en grille de rues remplit le fond et le bas ; (VIEW actuel d 13000 el 14 : avion coupé, la ville seulement en haut) |
| 2 avion / virage / fuite | VIEW tels quels | derrière l'avion la houle sculptée et les rues de nuages : plus d'aplat noir |
| 3 la promesse | `around([-9965, -3000, -906], 30000, 88, 30, { fov: 34 })` (ahead 1, alt 10500, glide 1) | **de trois quarts arrière, au-dessus** : l'avion en bas, la ligne ambre qui monte jusqu'à l'île en haut (terrasses, collines, villes). Depuis VIEW.avion (avant-gauche), la ligne part vers la caméra et l'île est derrière elle : jamais dans le cadre |
| 4 t5 la route | `around([-6000, 1150, -3860], 30000, 59.7, 31.9, { fov: 34 })` (route 0,2 → 1, bank −15) | arrière-gauche, haut : l'avion en bas, le trait qui s'infléchit à droite vers le haut du cadre. Depuis VIEW.virage, les traits partent derrière la caméra |
| 5 le tour | VIEW.tour à `orbit` 0 : l'île sous et devant l'avion · la boucle : `around([0, -13500, 12000], 42000, 180, 60, { fov: 38 })` | vue de dessus : l'avion en bas du cadre, l'arc volé et le fantôme du tour ; les flancs du cercle (120 m) sortent du 9:16 |
| 6 seuil | VIEW.seuil tel quel | les feux ambre qui filent, le premier plan sombre |
| 7 arrêt | `around([-200, -250, 0], 11000, -55, 10, { fov: 34 })` | l'avion ≈ 80 %, camions, toboggans, hangars, tour, collines derrière |
| 7b toboggans | `around([-600, -350, 900], 6500, -35, 14, { fov: 34 })` (ahead −0,2) | les toboggans gonflés, un camion au premier plan |

## Ce qui n'est pas encore au niveau (franchement)

- **La mer** a de la matière (bandes chaudes, plaques, nuages en rues) mais, en vignette, elle peut se lire comme des traînées de vitesse plus que comme des vagues. Pas vue en pleine résolution.
- **Le 360°** : `orbit` 0 → 1 en 1,4 s (plan des actes, 100,2 → 101,6) fait tourner le monde d'un tour en 1,4 s : dans VIEW.tour l'île sort du cadre en 0,3 s (plus d'un quart de tour par seconde = une coupe). Mieux : couper sur la vue de dessus pour « tour complet », ou étaler `orbit` sur ≥ 3 s, ou finir le plan à `orbit` 0,25.
- La lumière de l'île (A.light) n'a pas été vérifiée en pleine résolution.
- `ahead` −0,3 à l'arrêt : le nez dépasse de ≈ 9 m le bout de la piste dessinée (26 000) ; −0,2 recommandé (l'image à −0,3 reste lisible).
- Les hangars de Lajes sont génériques ; Toronto n'a pas de repère reconnaissable (une grille de lumières).

## À changer ailleurs

- `world.js` VIEW (lignes exactes) :
  - `decollage: around([-600, -100, 0], 16000, 40, 22, { fov: 34, shift: 0 }),`
  - `promesse: around([-9965, -3000, -906], 30000, 88, 30, { fov: 34, shift: 0 }), // la ligne de plané jusqu'à l'île, l'avion de dos en bas`
  - `route: around([-6000, 1150, -3860], 30000, 59.7, 31.9, { fov: 34, shift: 0 }), // t5 : le trait qui s'infléchit vers les Açores`
  - `boucle: around([0, -13500, 12000], 42000, 180, 60, { fov: 38, shift: 0 }), // t7 : la boucle sur la mer, de dessus`
  - `arret: around([-200, -250, 0], 11000, -55, 10, { fov: 34, shift: 0 }),`
  - `toboggans: around([-600, -350, 900], 6500, -35, 14, { fov: 34, shift: 0 }),`
- `avion.js` (autre agent) : les traînées blanches de « l'air qui passe » convergent, dans les vues de dos (promesse, VIEW.tour), en un faisceau vertical en « code-barres » devant le nez : à effacer quand la caméra regarde dans l'axe de l'avion (ou à baisser dans ces plans).
- `docs/CR05-actes.md` t5 : `route: 0.2` à la coupe (le trait « Lisbonne » déjà là), puis 0,2 → 1 SUR « détournes ».

## Catalogue

- **Le monde de l'avion en noir chaud** `CR05/piste.js` — mer sculptée à l'infini (houle éclairée + crêtes, ancrée sur l'île, tourne avec le monde), île en maquette de courbes de niveau (terrasses d'argile, collines, piste et feux ambre qui respirent, hangars, tour, lumière d'arrivée), Toronto en tapis de lumières (rues par îlots, autoroutes, lac), lignes ambre en ruban écran (plané, routes, boucle avec fantôme), camions de pompiers, toboggans ; nombres : site 0/1/2, alt, ahead, orbit, dawn, glide, route, runway, trucks, slides. Briques reprenables : `ribbonMat` + `ribbon` + `trace` (ligne ambre ≥ N px, tracée, tête, fantôme), `backdropMat` (mer sculptée), `slab` (terrasse d'argile depuis un contour).

## Images lues : 29 (p1 8, p2 8, p3 8, p4 4, p5 1 : la boucle et son fantôme, le shader compile).

## Retouche du 22/11

- **Défaut** : « code-barres » (faisceau de traits clairs verticaux / en éventail au-dessus de l'avion et sur l'île) à 5,87–9,20 (promesse), 70–72,6 (t5) et 102,5–104,4 (traits en diagonale dans le ciel). **Source** trouvée par élimination sur planches (habillage masqué : reste ; dôme masqué : reste ; groupe `ocean` masqué : disparaît ; lignes de `ocean` masquées : disparaît ; peinture de piste masquée : reste ; arêtes des `slab` masquées : disparaît) : **les arêtes des terrasses et des collines** (`slab()`, l. 439). `plate()` (kit) rend une géométrie `outlined` dont `applyMatrix4` tourne aussi `userData.edges` ; `slab()` les tournait une seconde fois → les courbes de niveau se dressaient à la verticale le long de l'axe de la piste (± 90 m de haut), vues dans l'axe = le code-barres. Ce n'était ni les nuages d'habillage.js, ni `crest()` / `stratum()`, ni avion.js.
- **Correction** : la seconde rotation retirée (une ligne, commentée). Effet de bord voulu : les courbes de niveau de l'île (arête claire 0,3) sont enfin posées sur les terrasses — l'île se lit par ses terrasses comme prévu au journal.
- **Vérifié à** 5,9 · 7,5 · 9,1 · 70,2 · 71,3 · 72,5 · 102,6 · 103,5 · 104,3 (plus de faisceau), 0,04 et 83 (mer et nuages inchangés). `npm run check -- CR05` passe. Planches : `.cache/planches/CR05/retouche-decor/` (p3 à p6 l'élimination, p7 après).
- À voir au prochain brouillon : l'île de près (`arret`, `toboggans`, `seuil`) avec ses courbes de niveau désormais visibles.
