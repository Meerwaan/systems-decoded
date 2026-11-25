# 054 · tour.js — journal du décor

Agent décor, 20/11. Fichier : `episodes/054-demolition/src/tour.js` (neuf, remplace le bouchon ; API inchangée : `buildTour()` → `{ group, A, update(p, time, px) }`). Planches : `.cache/planches/054/tour/` (p1 à p4).

## Ce qui est construit

- **La coque** : UNE géométrie (quatre façades en rangées à chaque plancher et mi-étage, le toit, l'édicule), UN shader de verre (rim, lèvre, `through` 0,32 pour le fond) qui dessine dans le verre : la dalle sous chaque plancher (bande de 25 cm de près, trait de 2 px de loin, gris moyen plus loin), les faces des poteaux, une baie par travée (cadre + meneau + vitrage, qui partent avec `gut`), les bords de chaque face. Les étages des dix niveaux minés passent en veille (`mined`), celui du haut en signal (`early`). Le haut de l'écran (sous l'en-tête, 76 → 84 % de la hauteur) fond la coque dans le noir.
- **La chute** : une carte unique CPU (`crush`, `mapY`, `mapS`) / GPU (`fallMap`, tableaux `uY`, `uH`, `uS`) — 29 étages, un front d'écrasement qui monte depuis le sol sur 4 étages de profondeur ; écrasé, un étage garde 10,5 % de sa hauteur (le tas fait 10 m) ; les étages en cours d'écrasement plient vers l'intérieur (`BOW` 8 %), les écrasés s'évasent un peu ; le haut descend en bloc, sans jamais pencher, en dernier. Le verre écrasé s'efface pendant que les **dalles pleines s'empilent** (28 plaques, décalées et inclinées un peu), avec une **jupe de gravats** et 46 morceaux. `fall` 0,5 = le toit à mi-hauteur ; 0,85 = le toit à ≈ 15 m ; 1 = le tas seul.
- **Plein dedans** : poteaux des dix niveaux minés (deux tronçons chacun : la tranche entre les trous part quand le niveau est tiré), charges en points (630, signal ou veille selon `mood`, disparaissent au tir de leur niveau ; les trois du poteau-héros cachées quand `hero`), colonne montante de la ligne de tir (trait sombre, trait veille qui monte, tête de lumière) et une branche veille le long de chaque niveau miné, anneaux de retard (piste sombre, arc veille = rang, trait de rappel vers le niveau).
- **Le tir** (`fire`) : par niveau, un cœur blanc par poteau de façade et de pignon, un halo signal, une traîne signal le long du niveau ; gros deux images, puis petits, et s'éteignent dès que la tour descend (`fall` 0,05 → 0,22).
- **La poussière** (`dust`) : bouffées éclairées (ombrage de sphère, bords bosselés), jamais un voile — jets hors des niveaux tirés (petits, avalés par la chute), anneau au pied (bas et mince côté caméra : on voit les étages s'empiler), nuage qui monte le long des pignons et derrière (jamais au-dessus du toit qui tombe) ; au-delà de 0,55 elle retombe, s'éloigne et s'amincit ; une bouffée où la caméra se trouve n'est pas dessinée.
- **Fantôme** (`ghost`) : boîte de traits signal + étages + verre signal, bascule autour de `GHOST.pivot`, arc pointillé de la trajectoire du sommet. **Cote** : trait ink à deux talons qui monte, rappel pointillé depuis l'édicule. **Caisse** : pleine, bande signal, ombre de contact. **`weaken`** : 12 pans de voile (niveaux 0 à 3, refends) au contour signal, sortis par la façade (+z) puis effacés. Grille au sol autour de la tour (cellule 3,30 m, portée ≈ 75 m) et l'emprise en pointillé qui s'affirme quand la tour est à terre.

## Nombres de l'état

`shell` verre · `fall` la chute (carte ci-dessus) · `fire` tir bas → haut, un niveau à chaque dixième · `dust` 0 → 0,55 gonfle, 0,55 → 1 retombe · `ghost` bascule 0 → `GHOST.deg` · `mined` niveaux veille (le reste baisse de 30 %) · `charges` points · `delays` anneaux, du bas vers le haut, arcs qui se dessinent · `early` anneau et niveau du haut signal, respiration lente (0,55 Hz) · `climb` tête dans la colonne montante, branches allumées au passage · `crate` caisse (grandit) · `cote` trait qui monte, talon et rappel en haut à la fin · `gut` cadres et vitrages partent, la grille de béton se renforce · `weaken` pans découpés puis sortis · `hero` cache le poteau-héros et ses trois charges · `mood` couleur des charges.

## Planches

- p1 (8) : coque, xray, ghost, front lisibles ; poussière en boules de coton flottantes aux niveaux tirés et mur blanc sur le tas → refaite en trois familles, retombée, coupe près de l'objectif.
- p2 (8) : première image : trois rangées de flashs lisibles ; braises des derniers niveaux qui restaient dans le tas → éteintes par `fall` ; tas encore blanc ; fantôme très lisible ; charges visibles de près.
- p3 (8) : xray (dix niveaux veille, anneaux) et `early` (niveau et anneau signal) très lisibles ; tas lisible (dalles empilées) ; pans de `weaken` lisibles ; charges peu lisibles à 255 m (tirets beiges) → plus grosses et plus chaudes ; la jupe de poussière devant cachait l'empilement → abaissée côté caméra.

## Poses qui cadrent bien

- `xray` et `stand` de `world.js` tels quels. `early` : `{ tx: 1200, ty: 8450, tz: 300, d: 5600, az: -26, el: 4, fov: 32, shift: 60 }` — le niveau et l'anneau signal, gros.
- Fantôme : `{ tx: 2500, ty: 4750, tz: 0, d: 27500, az: -20, el: 2, fov: 34, shift: 60 }` (la tour et le voisin de droite dans le cadre).
- Tas : `VIEW.pile` tel quel avec `dust` ≤ 0,8.
- `weaken` : `{ tx: -490, ty: 900, tz: 800, d: 5200, az: -26, el: 6, fov: 40, shift: 100 }`.

## À changer ailleurs

- `plan.js` : `export const GHOST = { pivot: [1500, 0, 0], deg: 38 };` — à 24° le fantôme passe 25 m au-dessus du voisin de droite (11 niveaux, 31 m) ; il ne le touche qu'à 39° : à 38° il est « couché sur le voisin ».
- `plan.js` : `export const COTE = { x: 2300, z: 900, y0: 0, y1: TOWER.top };` — à x 1650 la cote se confond avec l'arête de la tour vue de `stand` (1,5 px d'écart).
- `world.js` `VIEW.crate` : la caisse n'est pas « au premier plan » (≈ 2 px à 270) ; une pose basse près d'elle, à régler par l'acte : caméra ≈ (−2700, 150, 2400), cible le milieu de la tour, `fov` 55–60.
- Le décorateur : les cloisons des logements (`gut`) ne sont pas dessinées — le vitrage et les cadres qui partent le disent ; les balcons sont pour lui.
- `site.js` : ma grille au sol couvre ≈ 75 m autour de la tour (`y` 1) ; si le site en pose une sur tout le périmètre, garder la sienne seule et me le dire (une ligne à retirer ici).

## Fin (p4, 6 images — 30 lues)

- Première image A et B : trois rangées de flashs, jets et jupe de poussière, colonne montante veille ; le haut de la tour fond dans le noir sous l'en-tête. `stand` : les charges se lisent en tirets signal sur les dix niveaux. `base` : le poteau du modèle dans son emplacement, les poteaux voisins pleins derrière le verre (raccord). `fall` 0,25 et 0,5 : le bloc du haut descend droit, nuage aux pignons, jupe basse devant, l'accordéon des étages visible au-dessus.
- Pas vu sur planche après les dernières retouches : `fall` 0,85 / 1 (le tas vu de `wide`), `cote` avec un x écarté, la tête de `climb` en mouvement, `delays` en train de se dessiner, `weaken` 1 (pans effacés). `check -- 054` passe (avertissements : bord du canevas, pas ce fichier).
