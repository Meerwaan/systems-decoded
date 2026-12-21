# 080 · route.js — journal (beat `abo`)

**Construit** : départementale un soir d'hiver, à contre-jour (+z : soleil au ras des collines). Radar tourelle plein (`buildTurret`, 4,2 m : semelle, platine boulonnée, mât gris carré, collier, cabine claire à trois vitres noires, deux objectifs éteints, porte à charnières côté talus) ; bitume à grain, axe et rives, herbe instanciée, rangées de platanes nus dont les ombres traversent la chaussée, glissière ; voiture du 067 (héros) avec feux de croisement doux. Aucun éclair, rien ne s'allume sur la tourelle.

**État** : `car` = mètres entre le NEZ de la voiture et le mât (45 → −6). Rien d'autre.

**Raté, corrigé** : objectifs vernis = étoiles blanches lues comme des lampes (vernis retiré) ; village au loin = château fantôme (retiré) ; caméra de l'ombre portée : les lointains côté soleil sont vers `bottom` ; voie à −330 = la voiture sort du cadre avant d'arriver au mât (−265).

## Poses
- Arrivée : `VIEW.route` ci-dessous. Fin du mouvement : `{ d: 940 }` (en dessous, le toit de la cabine touche le panneau).
- Pour le 081, la tourelle entière : `{ tx: -60, ty: 230, tz: 0, d: 1150, az: 150, el: 0, fov: 34, shift: -60 }` (`car` 8).

## À changer ailleurs
`world.js` :
1. `import { buildRoute, lightRoute } from "./route.js";`
2. dans `if (onRoad)`, à la place de la ligne `// PROVISIONAL (stubs)` : `lightRoute(stage); // key 0 (the sun is route.js's own), hemi, rim, fill, warm haze`
3. `route: { ...P, ...T(-105, 350, 0), d: 1120, az: 180, el: 0, fov: 36, shift: -156 },`

`plan.js` :
4. `export const ROUTE = { lane: -265, half: 350, mast: 320, turret: 62 };` (route.js tient déjà −265 en dur dans `LANE`)

`fin.js` (son acte) :
5. `cut(t.abo - 0.14, SET.ROUTE, VIEW.route, { car: 45, fx: -150, fy: 150, fz: 0, fs: 500, mood: 0 });`
6. `st(t.abo - 0.14, t.toloop - t.abo + 0.14, { car: -6 }, "none");`
7. `shot(t.abo - 0.14, t.toloop - t.abo + 0.14, { d: 940 }, "none");`

Tant que 1 et 2 ne sont pas posées, la route sort avec la lumière provisoire (deux soleils, pas de brume chaude).
Planche de référence : `.cache/planches/080/route/p6.jpg` (tirée avec `lightRoute` branchée).
