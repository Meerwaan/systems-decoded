# 070 · model.js — journal (l'obus de 75, sa fusée)

## Choix de construction (avant la première planche)

- Chaque pièce de révolution est un profil fermé tourné (`LatheGeometry`) ; les pièces qu'on coupe (corps, ceinture, charge, fusée, masselotte) sont faites de **deux moitiés** (z < 0 gardée, z > 0 qui part) et d'une **face de coupe** pleine dans le plan z = 0 (hachure fine en texture répétée, s'efface d'elle-même au loin). Pas de plan de découpe GPU : le kit n'active pas `localClippingEnabled`.
- `section` 1 : les moitiés z > 0 glissent de 4,5 cm vers +z et s'effacent. Le plan ne tourne pas avec `spin` : `spin` ne fait tourner que les marques (rouille, pochoir, goupille, encoches de la fusée) par un uniforme.
- **L'éclaté** : le corps s'ouvre en deux (même mécanisme, `explode` 0,02 → 0,15) avant que la charge sorte, sinon la charge (r 2,85) traverserait l'ogive. Les pièces internes sont **poussées** par celle du dessous (charge → relais → détonateur → verrous → percuteur : chacune à max(sa course, celle du dessous)), donc jamais d'interpénétration pendant la cascade ; l'ordre de départ reste celui de `EXPLODE`. Courbe par pièce `power3.out`, sans rebond (pas l'`explode` du kit, qui rebondit) : **l'acte anime `explode` en linéaire**.
- La fusée est ouverte en dessous (le bouchon porte le détonateur) : elle monte en passant par-dessus les pièces internes sans en traverser aucune.
- Verrous : un disque, deux montants, **deux bras** pivotant en pied (y 28,3) dans le plan de coupe (z −0,3 → 0), la **masselotte** (manchon r 0,5–0,78) autour de leur haut ; le collet du percuteur repose sur les crochets des bras. `setback` 1 : la masselotte descend de 0,7 sous le pivot ; `swing` 1 : les bras s'ouvrent de 0,6 cm en tête (pas 0,75 : la cavité de la fusée n'a que 1,2 cm de rayon à cette hauteur).
- La goupille de transport traverse le chapeau plein (y 31,5), pas la cavité : à 30,1 elle aurait traversé la tête du percuteur pendant l'éclaté.

## Journal

- **Planche 1** (8 images) : construit, rendu. Champ : la rouille claire se lit sur la terre, fusée de laiton nette. **Raté** : l'éclaté en coupe z = 0 faisait disparaître le corps (la charge, r 2,84, couvre tout l'intérieur de la moitié restante : il ne restait que deux filets de 0,9 cm).
- **Correction : la coquille s'ouvre en deux** pour l'éclaté — deux moitiés séparées par le plan x = 0 (le local x est dans le plan de l'image à `tilt` 50), +3 cm / −4 cm (la moitié basse reste au-dessus du sol), chacune avec sa face de coupe hachurée ; la ceinture s'ouvre avec elles et glisse de −2,5 (elle s'élargit de 5 % avant de quitter sa gorge). La coupe z = 0 reste celle de `section`.
- **Planche 2** (8) : coquille ouverte lisible (deux demi-obus rouillés, la charge entre eux) ; `section` armée : masselotte descendue, bras ouverts veille, très lisible ; jumeaux (neuf pâle / vieux en grains signal) nets ; tube de verre, caisse, cheminée en pierre OK. Murs de la caisse abaissés ensuite (le haut de l'obus dépasse).
- **Planche 3** (8) : `fire` lisible éclaté (trait signal, front dans la charge) et dans le champ aux rayons X ; liserés `warn` sur la fusée ; anneaux d'usinage (`finish`) du relais lus comme un filetage → `finish` éteint sur le relais ; hachure adoucie, plus fine.
- **Planche 4** (4) : `hook`, `whole`, éclaté 0,55 et 1 : pas d'interpénétration pendant la cascade. `npm run check -- 070` passe.

## Poses qui cadrent (à coller dans world.js → VIEW)

- `whole` : telle quelle (`T(onAxis(16, 50))`, d 110, az −25, el 12) : l'obus sur ≈ 75 % de la largeur.
- `exploded` : `{ ...P, ...T(onAxis(35, 50)), d: 250, az: -20, el: 10, fov: 28, shift: 40 }` (la colonne va jusqu'à 70 cm : fusée levée de 38).
- `heart` : `{ ...P, ...CLOSE, ...T(onAxis(52.6, 50)), d: 24, az: -30, el: 10, fov: 30, shift: 40 }` (verrous levés de 24 ; à d 40 ils ne font que ≈ 40 px à 270).
- `section` : telle quelle (d 40) ; pour le geste setback/swing, d 26, shift 0.
- `twins`, `crate`, `mantel`, `barrel` : telles quelles ; `fuse` (champ) telle quelle.

## Ce qui n'est pas au niveau

- Dans l'éclaté large (d 250), relais, détonateur, verrous et percuteur font 3 à 10 px à 270 px : la coquille, la charge et la fusée se lisent, le reste demande la glissade de la caméra le long de la colonne puis `heart` serré. Pièces vraies à l'échelle d'une fusée de 3,4 cm : je ne les ai pas grossies.
- `mantel` : la tablette est sous le sol de l'établi tant que world.js ne le cache pas (ligne ci-dessous).

## À changer ailleurs

- `world.js`, dans `apply`, bloc `if (onBench)`, après `bench.set(…)` : `bench.surface.group.visible = S.mantel < 0.5; // the mantel shelf stands where the floor is`
- `plan.js` → `EXPLODE` (pour que le plan dise ce que fait model.js, qui les impose) : fuse 38, band −2.5, charge 11, relay 18.5, det 21, striker 29, locks 24 (ordre et `delay` inchangés).
- `world.js` → `VIEW.exploded` et `VIEW.heart` : les deux lignes ci-dessus.
- Acte 2 : `explode` en `"none"` (déjà prévu) ; chaque pièce a sa courbe `power3.out` dans model.js.
- `BENCH.crate` n'est plus lu : la caisse fait 38 × 18,4 × 15,2 cm, son fond au sol de l'établi à `tilt` 90.

## Retouche du 09/12 (l'éclaté resserré)

- **Éclaté trop long (70 cm), pièces de 3 à 10 px** → `LIFT` : fuse 11,9 · charge 1 · relay 2,2 · det 2,85 · locks 3,2 · striker 5,65 (band −2,5 inchangé). La coquille s'ouvre en deux, la charge se lit entre les demi-coques sans sortir ; le relais garde 3,4 cm dans son alésage ; ≈ 0,7 cm d'air entre relais, détonateur, verrous, percuteur, 1 cm sous la fusée. Colonne ≈ 44 cm. Zéro interpénétration : la poussée (max) est inchangée, la fusée reste au-dessus du percuteur à chaque k (vérifié par calcul k = 0,4 → 1, puis à l'image 14,40 → 16,60).
- **Fusée qui file hors cadre** → fenêtre propre `FUSE_SPAN` 1,0 (power3.out, part sur le mot, monte pendant toute la cascade) ; le quart de tour reste sur la fenêtre de 0,5.
- Ancres ajoutées : `shellUp` (demi-coque haute), `chargeFront` (face de la charge) ; `relay` posée sur la partie qui sort (y 25). Vérifié sur `.cache/planches/070/ouverture-v2.jpg` et `retouche/glide-v3.jpg`.
- À changer ailleurs : `plan.js` → `EXPLODE` (lift) : fuse 11.9, charge 1, relay 2.2, det 2.85, striker 5.65, locks 3.2 (ordre et `delay` inchangés) ; `plan.js` → `BENCH.size` commente « colonne ≈ 70 » (≈ 44 désormais) ; `world.js` → `VIEW.exploded` : `{ ...P, ...T(onAxis(20, 50)), d: 194, az: -18, el: 12, fov: 28, shift: 140, side: 35 }`, `VIEW.heart` : `T(onAxis(31.8, 50))`.
