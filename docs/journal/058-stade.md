# 058 · stade.js — journal du décor

Consigne : le lieu aux rayons X (pelouse, but et filet, cuvette et toit, 10 caméras, 22 joueurs chaussés + squelettes 29 points, arbitre, ligne et rideau bas, bande de 5 cm), touches de vie dedans. Planches : `.cache/planches/058/stade/` (p1 à p4, essais e1 à e4). 30 images lues (4 planches : 8 + 8 + 8 + 6). `npm run check -- 058` : passe.

## Construit

- **Pelouse** : `MeshStandardMaterial` patché (elle reçoit l'ombre du ballon), presque noire, 20 bandes de tonte en deux valeurs sombres filtrées (elles se fondent au loin), toutes les lignes peintes (12 cm) dessinées dans le shader : jamais sous 1,8 px, plus pâles au lieu de plus fines → rien ne scintille, de près comme à 100 m.
- **Brins d'herbe** (≈ 48 000, verre ink additif, instanciés) : seulement autour de la passe, de la ligne (orteil du coéquipier + soulier de l'avant-dernier) et du tir ; disparaissent avant 1 px et près de l'objectif.
- **But** : poteaux et barre pleins clairs ; filet en vraie forme (dos incliné, 80 cm en haut, 2 m au sol), mailles de 12 cm dessinées au shader (fondues en voile quand elles passent sous 5 px), le dos qui se gonfle là où le ballon arrive (`netBulge(clock)`, épinglé aux bords), arêtes en traits.
- **Cuvette** : plan en rectangle arrondi (coins concentriques), gradins (40 rangées + allées, shader), toit (fermes + pannes), bande de rive à 37 m (sa lèvre en trait clair), colonnes, panneaux sans texte (verre + arêtes), deux bancs de touche en verre, quatre drapeaux de coin qui ondulent lentement.
- **Vie** : couronne de ≈ 110 projecteurs sous la rive (cœur + longue traîne, fixes, jamais à côté d'une caméra), 15 000 points de foule qui respirent (période ≈ 9 s, ±18 %, jamais un flash).
- **10 caméras** (`makeTrackCam` de model.js, objectif allumé par `cams`) sur une potence sous la rive ; **leurs cônes sont dessinés ici** en traits fins veille (4 arêtes de l'objectif jusqu'à l'herbe + l'empreinte au sol), entrent au-dessus de `cams` ≈ 0,3 ; le cône de `makeTrackCam` est laissé à 0.
- **22 joueurs + arbitre** : `makeFigure({ shell })`, tête et mains en verre (`ghost`), pieds remplacés par `makeBoot()` (semelles assombries ×0,5 pour la défense et l'arbitre ; défense `glassK` 0,5, ton équipe 1, arbitre 0,75). **Foulée** tirée de la vitesse (cycle 150–270 cm, appui 34 %), pied d'appui fixe sur l'herbe (il recule sous le corps exactement à la vitesse du corps), hanches abaissées juste ce qu'il faut pour que la jambe atteigne (le pied tombe toujours où il doit). La pointe du pied droit (le pied de devant) est posée **exactement** sur `toe` à `clock` 0, en appui de −0,09 à +0,16 s d'histoire pour `mate` et `second` (au ralenti, elle ne glisse pas). Marche (gka), gardien en garde qui rebondit à peine (gkd, ignore son `v` de 20 cm/s), **passeur** : frappe du droit (armé −0,25, laçage sur le côté −x local du ballon à 0, accompagné, il reprend appui), son corps placé depuis le ballon ; **toi** : frappe en course à `T.strike` (pied gauche planté à côté du ballon, droit à travers) ; arbitre qui court, `refEar` monte la main droite à l'oreillette (coude dehors, il se redresse).
- **Squelettes** : les 29 points dans l'ordre du plan, pris sur les articulations de la figure posée (tête et tronc depuis la matrice du tronc, pieds depuis l'orientation des souliers), points veille de 3,4 cm jamais sous 6 px, 33 os en traits de 2 px. L'avant-dernier a ses propres os (couleur ×1,9) et ses points plus gros/plus vifs avec `second`.
- **Orteil** : un point signal à lui (1,8 cm, 11 à 30 px), par-dessus tout, visible quels que soient `bodies` et `skel` ; la pointe du soulier s'allume aussi. La bande l'éteint à 15 %.
- **Ligne** : au sol, jamais sous 2,5 px + un halo de quelques px, plus sombre quand elle est très large (gros plan : elle ne noie pas l'image) ; **rideau bas** (26 cm, s'efface vers le haut) qui la rend lisible au ras de l'herbe, et qui disparaît près de l'objectif ou vu par la tranche ; **rideau qui tombe** (`line` 0 → 0,7, de 6,5 m jusqu'à l'herbe, lèvre claire, traîne courte) ; `sweep` : 1,4 m autour de l'avant-dernier → touche à touche.
- **Bande de 5 cm** : un ruban ink translucide de 7 cm de haut côté but (il couvre la pointe), qui s'efface près de l'objectif.
- **Rien n'est alloué dans `update`** ; les figures ne se reposent que si `clock` a bougé et que quelqu'un est vu (sinon seul `mate` pour l'orteil).

## Poses qui cadrent (vues sur planche, `...P` = `side 0, roll 0, drift 0, dof 0`)

- `defence` (clock −1,3, line 1, sweep 1) — la ligne en diagonale, les défenseurs et ton coéquipier dessus : `{ tx: -340, ty: 80, tz: 150, d: 2300, az: -18, el: 9, fov: 34, shift: 40, ...P }`
- `toe` (clock 0, toe 1, line 1, sweep 1 ; puis band 1) — la ligne en bande diagonale, le soulier et sa pointe signal juste au-delà, l'avant-dernier 2,6 m derrière, flou : `{ tx: 3, ty: 3, tz: 0, d: 82, az: 6, el: 6, fov: 36, shift: 120, ...P, ...CLOSE }`
- `roof` (cams 1) — une caméra grande, l'objectif vert, les cônes en traits : `{ tx: -500, ty: 3560, tz: 4300, d: 560, az: 112, el: -16, fov: 34, shift: 0, ...P }`
- `skeletons` (clock −0,6, skel 1, bodies 0,3) — 8 squelettes nets : `{ tx: -450, ty: 90, tz: 0, d: 1700, az: -15, el: 14, fov: 34, shift: 40, ...P }`
- `wide` (clock 0, skel 1, bodies 0,25, line 1, sweep 1) — **20 squelettes** lisibles et la ligne de la touche du fond à la touche proche, en perspective : `{ tx: -500, ty: 0, tz: 400, d: 6600, az: -6, el: 36, fov: 54, shift: 60, ...P }`
- `fall` : celle de l'architecte marche (clock 0, line 0 → 0,7, sweep 0,1, skel 1, bodies 0,25, second 1).
- `ref` (refEar 1, avec REF à [620, 110]) — de trois quarts face-droite, la main à l'oreillette : `{ tx: 591 + 180 × clock, ty: 150, tz: 110, d: 330, az: 55, el: 4, fov: 30, shift: 40, ...P, ...CLOSE }` (vue à clock 2,4 : tx 1030).
- `stadium` (clock 3) — derrière le but attaqué, sous le toit : le terrain en perspective, la foule du fond, le but du fond : `{ tx: -2600, ty: 600, tz: 0, d: 8600, az: 90, el: 18, fov: 46, shift: 0, ...P }`
- `toeGoal` : celle de l'architecte marche (orteil signal, ligne, filet 22 m derrière ; l'arbitre au poteau droit avec REF à [620, 110]).

## Ce qui n'est pas au niveau

- **POSE0** (provisoire de l'architecte) : la caméra est à 85 cm derrière le passeur, ses jambes remplissent le cadre et cachent l'arrière du ballon. Essai `az −72` (`{ tx: -655, ty: 20, tz: 650, d: 115, az: -72, el: -3, fov: 44, shift: -90, side: 60 }`) : le but au centre, la ligne en travers, mais le ballon coupé au bord gauche (essayer `side` −40). À trancher sur la planche des candidates.
- `toeGoal` : le soulier gauche de ton coéquipier, en l'air, passe près de l'objectif → une masse sombre en haut à gauche (semelle pleine vue de dessous). Remonter la caméra (`el` 8) ou reculer (`d` 120) si gênant.
- `stadium` : correct, pas spectaculaire ; la couronne de projecteurs n'est qu'une rangée de points au bord haut (variante non vue : `el` 12, `shift` −100 pour la faire entrer).
- Le ballon roule vers le passeur de −2 à 0 depuis derrière-gauche de lui : sur ses 20 derniers cm il passe à ≈ 15 cm de son centre (entre ses pieds). Invisible si aucun plan ne montre clock −0,3 → 0 près du passeur ; sinon déplacer `P_IN` (plan.js) vers +z (≈ [−1000, r, 2500]).
- Le rideau qui tombe (line 0,5) reste une nappe de lumière au-dessus de sa lèvre ; traîne raccourcie à 1,8 m et baissée après la dernière planche (non revu).
- Les mesures de `makeBoot` (pointe, talon) sont lues à l'exécution : si l'agent de model.js déplace `A.toe`, la pointe reste juste.

## À changer ailleurs

- `episodes/058-hors-jeu/src/plan.js` : `export const REF = { toe: [620, 110], v: [180, 0], face: 0 }; // 6 m beyond the line, just right of the goal mouth: in the frame behind your team-mate (toeGoal), at the right post`
- `episodes/058-hors-jeu/src/world.js`, dans `VIEW` (lignes exactes) :
  - `defence: { tx: -340, ty: 80, tz: 150, d: 2300, az: -18, el: 9, fov: 34, shift: 40, ...P },`
  - `toe: { tx: 3, ty: 3, tz: 0, d: 82, az: 6, el: 6, fov: 36, shift: 120, ...P, ...CLOSE },`
  - `roof: { tx: -500, ty: 3560, tz: 4300, d: 560, az: 112, el: -16, fov: 34, shift: 0, ...P },`
  - `skeletons: { tx: -450, ty: 90, tz: 0, d: 1700, az: -15, el: 14, fov: 34, shift: 40, ...P },`
  - `wide: { tx: -500, ty: 0, tz: 400, d: 6600, az: -6, el: 36, fov: 54, shift: 60, ...P },`
  - `ref: { tx: 1030, ty: 150, tz: 110, d: 330, az: 55, el: 4, fov: 30, shift: 40, ...P, ...CLOSE }, // clock 2.4; tx = 591 + 180·clock`
  - `stadium: { tx: -2600, ty: 600, tz: 0, d: 8600, az: 90, el: 18, fov: 46, shift: 0, ...P },`

## Pour docs/catalogue.md

`058/src/stade.js` — stade de foot aux rayons X : pelouse shader (bandes, lignes peintes jamais sous 1,8 px), herbe en brins localisés, but et filet qui se gonfle, cuvette et toit (rangées, fermes, rive), 10 caméras et cônes en traits, 22 figures qui courent sur une horloge d'histoire (pied d'appui fixe, pointe posée à un instant donné), passe et tir, squelettes de 29 points, ligne + rideau bas + rideau qui tombe, bande de marge, foule qui respire, projecteurs, drapeaux, bancs. Nombres : `clock shell cams bodies skel toe second line sweep band refEar`.
