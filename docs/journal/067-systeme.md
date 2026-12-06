# 067 · Freinage d'urgence — journal de `systeme.js`

2026-12-07. Agent décor, fichier `episodes/067-freinage-urgence/src/systeme.js`. Planches dans `.cache/planches/067/systeme/` (générateur de poses `gen.mjs`).

## Construit (premier jet)

- **Radar** (repère : centre du boîtier, radôme vers −z) : boîtier de fonte à six nervures au dos, joint, radôme lisse vernis, connecteur latéral et son verrou, deux oreilles boulonnées, barrette de fixation. La face vit (`radar`) : une lueur douce derrière le radôme (carte d'émission 64², plus claire au centre, à peine les colonnes de l'antenne).
- **Caméra** : construite dans un repère parallèle au pare-brise (`SCREEN`, 29°), le dessus 0,5 cm sous la vitre : support collé, étage électronique nervuré, bloc optique, fût qui regarde à l'horizontale, lentille vernie qui s'allume (`eye`), pare-soleil en éventail et ses deux joues, connecteur arrière.
- **Calculateur** : boîtier de fonte d'alu, huit ailettes usinées (le plus clair), quatre oreilles boulonnées, deux connecteurs noirs et leurs leviers ; `ecu` = un liseré veille autour de la base (tube fermé).
- **Bloc hydraulique** : bloc usiné (clair), six bouchons sur la face avant, capot des bobines (sombre) et sa prise, moteur de pompe (lathe) vers −x, quatre raccords hexagonaux dessus, deux entrées du maître-cylindre bouchées, support et trois silentblocs.
- **Lignes** : `TubeGeometry` sur des chemins routés le long de la caisse (radar → longeron → tablier → calculateur ; caméra → pavillon → montant A gauche → sous la planche → calculateur ; calculateur → tablier → bloc ; bloc → quatre étriers, les arrière sous le plancher à y 22). Chaque extrémité porte le décalage de sa pièce dans l'éclaté (uniformes `uOffA/uOffB`, mêlés le long de la ligne) : les fils suivent leurs pièces sans rien allouer. Une couche de lumière par ligne (shader) : `wires` un liseré encre faible, `flow` des impulsions veille capteur → calculateur (34 cm de période, 85 cm/s : 1/12 de période par image), `cmd` un remplissage + impulsions, `fluid` le liquide signal qui remplit, l'avant puis l'arrière.
- **Rue** : éventail du radar à plat sur la chaussée (biseau doux, deux bords nets au `fwidth`, arcs de portée qui dérivent à 70 cm/s, un balayage lent à 0,9 rad/s), coupé à x 142 → 156 (les voitures garées le cachent : il ne touche jamais l'intervalle) ; cône de la caméra (quatre faces, arêtes nettes barycentriques, une onde lente, coupé au même x et sous la chaussée) accroché à la caméra ; trace radar → piéton (cœur + halo, elle jaillit du radar puis tient) et deux anneaux d'écho à ses pieds ; cadres en équerres (piéton veille, sac gris), tournés vers la caméra de la voiture ; bande 19,3 m (remplissage additif, deux bords, deux bouts ; veille → signal par `tooShort`) ; distance (trait encre de 14 cm, deux traits de bout) ; six silhouettes plates (`plate` fusionnées : marcheurs, enfants, un cycliste).
- **Garde « caché »** : `lock` et `box` multipliés par `clamp((168 − kidX)/8)` — rien de vert sur le piéton tant que `kidX` > 160 (pleins à 160).

## Planches

- **a** (8) : radar trop « écran à LED » (grille de pastilles), éventail lisible sur la chaussée, caméra illisible vue de dessus (support noir trop grand), calculateur hors cadre (poses de l'architecte visent les positions montées, pas l'éclaté), conduites trop roses (encre + signal mêlés), bande lisible, distance trop fine, cadre du piéton trop large. Acte 3 (`drive` 18,5, `lock`) : la trace se lit, l'éventail coupé net au bord de la voie.
- **b** (8, gros plans) : radar à 55–95 cm lisible ; caméra lisible de 3/4 bas (le fût, la lentille) ; **calculateur réussi** (ailettes claires, connecteurs, liseré) ; conduites de l'éclaté = néons en l'air ; `top` + `tooShort` lisible à 270 px.
- Corrigé après b : radôme lisse (lueur douce au lieu des pastilles), support de caméra plus petit et gris foncé, cône plus présent, conduites moins épaisses (gaine lumineuse 1,22×), câble de caméra rentré de 6 cm dans le montant A.
- **c** (8) : radôme = lueur douce (bien) ; bloc hydraulique de près réussi (bouchons, moteur, raccords, silentblocs) mais la matière `finish` y faisait un moiré → éteinte sur son alu ; cône trop voilé (faces) → faces 0,025, arêtes 0,7 ; conduites de l'éclaté en l'air = néons sans lecture (l'image `brakes` a besoin des rayons X de la voiture, pas de l'éclaté).
- **d** (6, sur le vrai décor de la rue) : radar, caméra, calculateur, bloc lisibles en gros plan ; `camView` : le cadre veille autour de la silhouette se lit net, le cadre du sac (gris) trop discret → passé à l'encre ; `top` 25 m : la bande se lit, la distance (trait encre) est juste à côté.
- `update` : aucune allocation (boucles indexées, tableaux pré-construits). `npm run check -- 067` passe (le ✗ de contraste à 44,8 s est l'en-tête, déjà noté par l'architecte).

**Images lues : 30 / 30.**

## Ce que fait chaque nombre ici

`sys` tout le système (fondu des pièces, des lignes) · `explode` les quatre pièces sortent le long de `EXPLODE`, décalées (radar 0→0,7, bloc 0,1→0,8, caméra 0,2→0,9, calculateur 0,3→1), les lignes suivent · `radar` la lueur du radôme · `eye` la lentille · `ecu` le liseré du calculateur · `beam` l'éventail sur la chaussée (son sommet suit le radar, éclaté compris) · `cone` le cône de la caméra · `wires` les câbles et conduites visibles + liseré encre faible · `flow` impulsions veille radar → calculateur ← caméra · `cmd` la ligne calculateur → bloc se remplit (veille) · `fluid` les quatre conduites se remplissent en signal, l'avant (0 → 0,6) puis l'arrière (0,35 → 1) · `lock` la trace radar → piéton, jaillit puis tient, deux anneaux d'écho · `box` / `boxBag` les cadres · `band` la bande se déroule depuis le nez · `tooShort` veille → signal · `dist` la distance nez → piéton · `learned` les silhouettes · `seen` épaissit le cadre du piéton · `drive kidX kidZ` placent ce qui est dans la rue. Gardes : `lock` et `box` éteints si `kidX` ≥ 168 (pleins ≤ 160) ; éventail et cône coupés à x 142 → 156.

## Poses (voiture à `D_HOME`, éclaté à 1 ; `P`, `CLOSE` de world.js)

```js
radar: { ...P, ...CLOSE, tx: 0, ty: 78, tz: NOSE_HOME - 111, d: 50, az: -130, el: 12, fov: 34 },   // le radar sorti, son radôme vivant
eye:   { ...P, ...CLOSE, tx: 0, ty: 186, tz: NOSE_HOME + 176, d: 50, az: -140, el: -4, fov: 34 }, // la caméra vue d'en dessous : fût, lentille, pare-soleil
ecu:   { ...P, ...CLOSE, tx: 140, ty: 110, tz: NOSE_HOME + 136, d: 60, az: 140, el: 30, fov: 34 }, // ailettes, connecteurs, liseré, câbles qui arrivent
hydro: { ...P, ...CLOSE, tx: -92, ty: 148, tz: NOSE_HOME + 33, d: 48, az: -130, el: 18, fov: 34 }, // le bloc, ses raccords, les conduites signal
```
`camView` (architecte) tient tel quel ; `top` aussi (la bande et la distance côte à côte). Pour l'éventail à l'acte 3, une vue large de face-gauche : `{ tx: 80, ty: 50, tz: 100 * drive - 900, d: 1200, az: -150, el: 8 }` (planche c, « radar roulant 20 »).

## Pas encore au niveau (franchement)

- **`brakes` (bloc → étrier avant gauche) jamais vu sur la vraie voiture** : il faut `xray` 1 (carrosserie en verre de `voiture.js`) et la pose de l'architecte ; dans l'éclaté seul, les conduites pendent en l'air (néons sans lecture). À tirer par le chef de production : `brakes` + `{ xray: 1, wires: 1, cmd: 1, fluid: 1 }`.
- **Le calculateur sort vers +x** (`EXPLODE.ecu` [120, 40, 0]) : depuis `exploded` (caméra devant-gauche) il est sans doute caché derrière la caisse — non vérifié (budget d'images épuisé).
- **Les poses `radar`, `eye`, `ecu` de l'architecte visent les pièces montées**, pas sorties : remplacer par celles ci-dessus si l'acte les filme éclaté.
- La caméra a un support collé (plaque sombre) qui reste la plus grande surface vue d'en dessous ; lisible, pas encore « bijou ».
- Le radôme : une lueur douce, sans grain ; à 270 px il se lit « face vivante », de près un peu « lampe ».

## À changer ailleurs

- `src/world.js` › `VIEW` : remplacer `radar`, `eye`, `ecu` par les trois poses ci-dessus, et ajouter `hydro` (même bloc) si l'acte 2 nomme le bloc.
- `src/plan.js` › `EXPLODE.ecu` : si la planche de `exploded` ne montre pas le calculateur, `ecu: [0, 70, 50]` (il monte au-dessus de la planche de bord, derrière le pare-brise, visible de face) — à vérifier sur une planche avant de coller ; les câbles suivent sans retouche.

## Pour `docs/catalogue.md`

- **Freinage d'urgence radar + caméra** `067/systeme.js` — Radar de calandre (radôme vivant), caméra de pare-brise (pare-soleil), calculateur à ailettes (liseré), bloc hydraulique (moteur, raccords), câbles et conduites routés qui suivent l'éclaté ; dans la rue : éventail radar et cône caméra coupés aux voitures garées, trace et échos, cadres de classement, bande d'arrêt, distance, silhouettes apprises. Options : tout par l'état (`explode`, `beam`, `cone`, `flow`, `cmd`, `fluid`, `lock`, `box`, `band`, `tooShort`…).

## Retouche du 07/12 (passe 2 de décor, barre 064)

Planches : `.cache/planches/067/systeme/p2-avant.jpg` (cles du chef, avant), `p2-a.jpg` (cles, après), `p2-b.jpg` (`p2-poses.json` : poses recalées sur les pièces agrandies), `p2-c.jpg` (toit, éclaté haut).

1. **radar sorti** (dalle verte) → le plan lumineux `patches` est retiré ; radôme plein en plastique satiné noir (`0x30373d`, vernis), éclairé comme le boîtier ; la vie = un liseré fin autour de la lèvre du radôme (`bead`, glow 1,1) et une lueur de 0,05 dans le radôme (`emissiveMap`). Vérifié : `p2-b` « radar d110 » (boîtier, nervures, connecteur, radôme plein, liseré).
2. **hydro** (dé) → les six bouchons en grille sont retirés ; bloc usiné en deux étages (corps + épaulement fraisé), les deux entrées du maître-cylindre passent sur le dessus à côté des quatre raccords, un seul bouchon d'accumulateur bas et décentré sur la face avant ; moteur, capot des bobines et prise inchangés. Vérifié : `p2-b` « hydro d95 ».
3. **front (repos)** → tout ce qui luit dans les pièces (liseré du radar, lueur du radôme, lentille, liseré du calculateur) est multiplié par `out = max(ramp(explode, 0,03, 0,3), xray)` : rien ne luit tant que la pièce est dans la voiture peinte. La tache verte du bouclier est partie (`p2-a` « front »). **Les taches bleues du capot / pare-brise ne sont pas de `systeme.js`** : elles restent avec `sys: 0` (`p2-b` « front sys0 », `p2-c` « toit sys0 ») — reflets dans la carrosserie ou le pare-brise.
4. **exploded** → les pièces grandissent en sortant (`GROW` radar 2,2, bloc 2, caméra 2, calculateur 1,8 ; échelle liée à leur fenêtre d'`explode`) ; les prises suivent l'agrandissement ; les câbles radar → calculateur ← caméra et calculateur → bloc se **tendent** dans l'éclaté (`uTaut` = `explode` 0,25 → 0,85 : un arc propre prise à prise, un vrai tube reconstruit dans le shader, plus rien ne pend) ; les conduites de frein restent routées vers les roues, seul leur premier tiers monte au bloc (`uWin` 0,3). Vérifié : `p2-a` « exploded », `p2-b` « exploded proche », « mi-éclaté 0,5 », `p2-c` « exploded haut » (caméra, calculateur et son liseré, bloc lisibles à 270 px). **Le calculateur avec `EXPLODE.ecu` [0, 70, 50] tombe au ras du haut du pare-brise, sous la caméra sortie : caché dans la pose `exploded` (el 8,6), visible seulement d'en haut (el 22).** Le radar sort du cadre de `exploded` (bas-gauche).
5. **brakes xray** → la gaine lumineuse des conduites passe à 1,6 × le tube et `uK` 0,85 → 1,25 : elles se lisent en signal à travers la voiture en `xray` (`p2-a` « brakes xray ») ; leur dernier tronçon passe derrière le pneu, opaque même en `xray`.

Images lues : 4 / 12. `npm run check -- 067` passe.

### À changer ailleurs (retouche du 07/12)

- `src/world.js` › `VIEW` (les pièces sorties sont 1,8 à 2,2 fois plus grandes) — vérifiées sur `p2-b` :
  `radar: { ...P, ...CLOSE, tx: 0, ty: 80, tz: NOSE_HOME - 111, d: 110, az: -130, el: 12, fov: 34 },`
  `eye:   { ...P, ...CLOSE, tx: 0, ty: 188, tz: NOSE_HOME + 179, d: 100, az: -140, el: -4, fov: 34 },`
  `ecu:   { ...P, ...CLOSE, tx: 22, ty: 142, tz: NOSE_HOME + 189, d: 105, az: -140, el: 28, fov: 34 },` (avec l'`EXPLODE.ecu` actuel)
  `hydro: { ...P, ...CLOSE, tx: -92, ty: 150, tz: NOSE_HOME + 33, d: 95, az: -130, el: 18, fov: 34 },`
- `src/plan.js` › `EXPLODE.ecu` : [0, 70, 50] le colle au haut du pare-brise sous la caméra ; à essayer `ecu: [60, 100, 20]` (au-dessus du pavillon, à droite de la caméra) puis la pose `ecu` à `tx: 82, ty: 172, tz: NOSE_HOME + 159` — non vérifié.
- `src/world.js` › `VIEW.exploded` : el 8,6 cache le calculateur et laisse le radar hors cadre ; une pose plus haute (el ≈ 20) le montre (`p2-c` « exploded haut »).
- `src/voiture.js` : taches bleues sur capot / pare-brise (présentes avec `sys: 0`) ; le capot sorti à `explode` 0,5 fait un grand reflet blanc au centre du cadre (`p2-b` « mi-éclaté 0,5 ») ; en `xray`, le pneu avant reste opaque et cache l'étrier et la fin de la conduite.

## Passe qualité 07/12

Consigne : « un cran sous le 064 » (points 4 et 5). Planches : `.cache/planches/067/systeme/qd-a.jpg` (8 instants, premier jet), `qd-b` (gros plans 540), `qd-c` (`qd-c.json` : baie en X, radar, caméra deux angles), `qd-d` / `qd-f` (8 instants, 270 px), `qd-e` (`qd-e.json` : radar sur la traverse, calculateur, caméra au pare-brise, voiture en X), `qd-g`, `qd-h` (gros plans finaux). Sauvegarde d'avant : scratchpad `systeme-avant-qd.js`.

1. **Radar** → boîtier en fonte (`0x8a9197`, metal 0,32), sept ailettes au dos, joint, **radôme bombé** (`pillow` : grille lissée, lèvre droite + bombé de 1,1 cm) en plastique sombre mat satiné (`0x394047`, plus aucune émission) ; connecteur, verrou, manchon de câble ; deux oreilles boulonnées sur une **équerre emboutie** (deux montants, une traverse basse, deux pieds boulonnés) qui pose sur la **poutre de pare-chocs** (dans `mounts`). Le vert : **une diode** sur le flanc (le liseré autour du radôme faisait « écran »). `qd-h` 23,5 ; `qd-e` « radar sur traverse ».
2. **Caméra** → frit noir imprimé sur le verre (seulement dans la voiture), support collé réduit à un rebord autour du boîtier (la grande plaque faisait le « palet »), boîtier gris clippé (`0x4b5259`), nervures, nez optique, fût, **bague claire**, lentille vernie avec son **reflet** (un croissant encre), **cache anti-reflets en V** : plancher horizontal sous la ligne de visée jusqu'au verre, six nervures, deux joues basses ; connecteur, verrou, manchon. Hors de la voiture, **un morceau de pare-brise** vient avec (opacité 0,1, arêtes 0,16). Le vert : une **bague fine autour de l'objectif** (la lentille n'émet plus). Arêtes de toutes les pièces à 0,42 × leur valeur, 1,3 px. `qd-g` 26,8.
3. **Calculateur** → fonte pleine (plus de verre vert : ailettes `0xaaaeb1` metal 0,2), semelle des ailettes, étiquette, quatre oreilles boulonnées sur un **plateau embouti** dont la bride arrière se boulonne à la **traverse de planche de bord** (`mounts`), connecteurs et manchons ; le vert : un **liseré fin** (0,075, glow 0,75) autour du haut du boîtier. `qd-h` 31.
4. **Voiture de verre** → nouvelle pièce `mounts` (jamais éclatée) : poutre de pare-chocs + deux absorbeurs, traverse de planche de bord (tube Ø 4,4 sur deux pattes, placée depuis `ECU.pos`), bras + flasque + gousset boulonnés sur le passage de roue gauche sous les silentblocs du bloc hydraulique. En `xray`, les câbles et les conduites sont là en matière (noir, acier) même sans `wires` ; la lumière reste à `wires` / `flow` / `cmd` / `fluid`. `qd-c` « 17 xray proche » (le bloc sur son bras), `qd-e` (radar sur sa poutre).
- Toutes les matières `M` ont `finish` éteint (le moiré faisait un damier sur l'acier). `update` n'alloue toujours rien. `npm run check -- 067` passe (deux ✗ de contraste de l'en-tête, pas de ce fichier).

**Pas encore au niveau** : la caméra reste petite et basse dans le cadre à 26,8 et coupée au bord droit à 28 (cadrage) ; à 17 et 44,8 s, plan large, les fixations font quelques pixels à 270 px ; le calculateur est **dans** la planche de bord (`ECU.pos` y 70, planche 71 → 97) : invisible en X, d'où la ligne ci-dessous.

Images lues : 11 / 30.

### À changer ailleurs (passe qualité 07/12)

- `src/plan.js` › `ECU` : `export const ECU = { pos: [22, 62, -96], size: [18, 4, 13] };` — sous la planche de bord, pas dedans (la traverse et la bride suivent d'elles-mêmes) ; recaler alors `VIEW.ecu.ty` de −8 (`ty: 164`).
- Retoucheur (cadrage) : 26,8 s, la caméra plus haute et plus grande (le sous-titre mange l'objectif) ; 28 s, la caméra entière dans le cadre.
