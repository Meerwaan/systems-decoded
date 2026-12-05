# 064 · model.js — journal (agent décor)

Consigne : le système plein (levier, tringlerie, plateau, tête et trois pales, mât, BTP, arbre, roue libre en coupe, moteur, cadran à double aiguille, anneau d'énergie). Le levier et la roue libre se lisent à 270 px, sur leur halo.

## Fait
- Lu : recette-agents, regles-image, 064-decors (haut + ma section), plan.js, world.js, bouchon, build3d, idiome 036/model.js (softGlow, lit, explode maison).
- Remarque contrat : l'acte 2 fait ses gros plans **sur l'éclaté** (`explode` 1 tout l'acte, docs/064-actes.md) ; l'acte 2b et 3 sur l'assemblé (`section` 1). Les poses `*Bench` du VIEW visent l'assemblé : je donne aussi les poses sur l'éclaté.

## Choix
- `explode` maison (le kit ne lève qu'en y), valeurs finales : tête/pales/anneau +90 y, plateau +55, mât +30, roue libre (−6, +42, +72), arbre (+4, +16, +34), moteur +50 x, levier et fantôme (−22, 0, +45), tringlerie (−10, 0, +22). Les biellettes de pas suivent les pales.
- Roue libre : rapport visuel **1** (pas 3) — à 3, 4,5 tr/s apparents, l'obturateur (1/60 s) étale 27° : les rouleaux deviennent des traînées. À 1 : 9°, ils se lisent.
- Pas des pales montré ×2,2 ; signe : bord d'attaque vers +z local (rotation horaire vue de dessus).
- `NR_LOW` 0,88 recopié dans model.js (il ne peut pas importer world.js, qui l'importe).

## Pas encore au niveau
- Vue d'ensemble et éclaté : la chaîne est longue et maigre (levier 150 cm sous la BTP, tringle fine) ; beaucoup de vide. Lisible, pas spectaculaire.
- Le pas des pales se lit sur une seule pale, à az −70 ; à az −40 la différence 0,55 → 0 reste faible.
- Le flou des pales en vol (seize instants, `rotor` animé) et l'accroche ne sont pas vérifiés ici : col.js et helico.js étaient en cours (caméra de l'accroche dans la crête).

## Planches (6 lues, `.cache/planches/064/model/p1..p6.jpg`)
- p1 : premier jet. Taches de `finish` sur les grandes faces planes (BTP, pales, étoile) = de la saleté à 270 px → `userData.finish = false` sur elles (option `flat`). Halo du levier trop gros (voile blanc) → 70 cm, 0,06–0,17. Éclaté trop haut (tête dans l'en-tête) et trop large.
- p2 : cadran de l'établi hors cadre (GAUGE.bench y 300) → `GAUGE_BENCH` local (88, 253, 26) r 15, au-dessus de la roue libre. Pales qui brillaient comme des panneaux → rough 0,74, metal 0,05. Anneau d'énergie invisible de profil (arcs aux bouts des pales, hors cadre) → arcs centrés sur ±z : de profil, un trait qui raccourcit vers le mât.
- p3 : roue libre (a) / (b) lisibles à 270 px : (a) rouleaux veille + lueur entre les bagues, aiguilles l'une sur l'autre ; (b) rouleaux gris acier, plus de lueur, N2 tombée à gauche. Levier + fantôme + flèche : OK.
- p4 : profil `ring` 1 / `energy` 0,3 + disque signal à `nr` 0,8 : franc, lisible. Système dans l'hélico (`skin` 0) : lisible sous le verre.
- p5 : `lit*` à 0,17 repeignait la BTP et le moteur en vert → 0,045. Gros plans sur l'éclaté calés (poses ci-dessous). `wheelIn` dans l'hélico : la came et les rouleaux se lisent.
- p6 : pas ×2,2 (au lieu de ×1,6) : la différence 0,55 → 0 se voit enfin sur la pale de droite à az −70.
- `npm run check -- 064` passe.

## Poses qui cadrent (repère monde ; `B(x, y, z)` de world.js ajoute −55 à y)
- whole : `{ ...P, ...B(45, 185, 0), d: 760, az: -38, el: 20, fov: 32, shift: 110 }`
- exploded : `{ ...P, ...B(35, 230, 20), d: 1050, az: -38, el: 22, fov: 32, shift: 0 }` (la tête juste sous l'en-tête)
- wheelBench (assemblé, `section` 1, `gauge` 1, roue + cadran) : `{ ...P, ...CLOSE, ...B(84, 233, 14), d: 250, az: -35, el: 14, shift: 110 }`
- Sur l'ÉCLATÉ (acte 2, `explode` 1) :
  - levier : `B(-118, 77, 37), d: 230, az: -50, el: 24, shift: 40`
  - tête/pales (le pas se lit sur la pale de droite) : `B(0, 375, 0), d: 400, az: -70, el: 16, shift: 110`, `rotor` ≈ 0,02
  - BTP : `B(0, 230, 0), d: 330, az: -40, el: 18, shift: 130`
  - roue libre : `B(74, 257, 72), d: 200, az: -40, el: 14, shift: 120`
  - moteur : `B(200, 220, 0), d: 420, az: -30, el: 16, shift: 130`
- profile (anneau d'énergie) : `T(0, 240, 0), d: 3000, az: 0, el: 8, fov: 34, shift: 140` — à d 1700 le disque déborde du cadre ; à `alt` 3 et el 3 la caméra est dans la crête du col (affaire de col.js).
- head (scène), panel, system, wheelIn : les VIEW de world.js cadrent tels quels.

## À changer ailleurs
- `plan.js` : `bench: { at: [88, 253, 26], r: 15 }, //      on the bench: above the freewheel, facing the camera (−x, +z)` (remplace la ligne `bench: { at: [80, 300, 55], r: 26 }` de `GAUGE` ; model.js utilise déjà ces valeurs, `GAUGE_BENCH`).
- `plan.js`, commentaire de `ROTOR.pitchUp` : « shown exaggerated ×≈2.2 to read » (model.js montre ×2,2).
- `world.js`, VIEW : remplacer `whole`, `exploded`, `wheelBench` par les poses ci-dessus ; `profile` → `d: 3000, el: 8`.
- `docs/064-actes.md`, acte 2 : les gros plans se font sur l'éclaté → les poses « sur l'ÉCLATÉ » ci-dessus, pas `leverBench` / `headBench` / `boxBench` / `wheelBench` / `engineBench` (qui visent l'assemblé).
