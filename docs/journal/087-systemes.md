# 087 — second.js, fiches.js, poele.js (journal du décor, 23/12)

Planches : `.cache/planches/087/systemes/` a (6), b (5), c (5) ; s (2, seulement mesurée en luminance, pas regardée). 30 images lues avec les deux planches de référence.

## Fait
- **fiches.js** : prise encastrée (cadre, puits, deux trous, broche de terre), fiche moulée (prise en main, manchon nervuré, broches, contacts de terre), cordon en B-spline à nombre d'anneaux fixe, sans allocation. Finition d'usinage éteinte : plus de moiré à 52,6.
- **second.js** : carré, inox brossé cannelé, bakélite noire, boule, gros cadran ; avant scié net, la demi-face noire cache l'aimant, il reste les deux lames. Intérieur : `buildEntrailles`.
- **poele.js** : corps peint, porte en fonte, creuset, flamme en volume (recette du 082), réservoir fermé vu par une découpe du flanc droit, plein de granulés ; salon : soubassement, tapis, canapé, fauteuil, fenêtres au fond.

## Nombres
- `plugA` / `plugB` : 0 au mur · 0 → 0,1 le cordon se tend, la fiche penche mais tient · 0,1 → 0,4 elle vient d'un coup · 0,4 → 1 elle tombe, rebondit, se couche broches vers nous.
- `courant2` : longueur de cordon allumée, comptée depuis l'appareil (1 → 0 : il se retire de la prise).
- `second` montre l'appareil ; `fils2` ses fils. `feu` : flamme, braises, lumières du foyer et du sol.

## Passes
1. Poêle sombre sur sombre ; cordon du second caché derrière la face noire ; second reconnu, mais cadré trop serré.
2. Peinture éclaircie, cordon sorti vers +x, cannelures élargies. Poêle encore terne.
3. Lampe, retour du sol, lampe du fond : façade à ≈ 95-110/255 (mesurée sur s, avant de baisser un peu `mur` et `loin`). Le cordon à tirets faisait « sucre d'orge » : fond continu renforcé APRÈS la dernière planche, non revu à l'image.

## Pas encore au niveau
- Poêle : le panneau « Prochain dossier » couvre le haut du réservoir (59,0) et la légende le bas de la vitre. Le réservoir entier ne se voit que si le panneau entre plus tard.
- Le mouvement de la fiche est vérifié sur images fixes (k 0,1 · 0,4 · 0,7 · 1), pas en lecture.
- 9,3 : la prise passe sous l'en-tête (pose `cord`).

## À changer ailleurs
- `acte3.js`, à la place de `st(t.debranches - 0.05, 0.18, { plugB: 0.4 }, "power3.out")` (0,18 s d'un trait : la tension ne se voit pas) :
  `st(t.debranches - 0.4, 0.34, { plugB: 0.1 }, "sine.in"); st(t.debranches - 0.04, 0.16, { plugB: 0.4 }, "power3.out");`
- `world.js` `VIEW.plug` : `{ ...P, tx: 58, ty: 13, tz: -13, d: 66, az: 42, el: 19, fov: 40, shift: 90 }`
- `acte3.js` `b0` (le second entier, puis resserrer sur les lames) : `{ ...VIEW.meca, tx: 48, ty: 9, tz: 1, d: 98, az: 50, el: 15, shift: 60 }`
- `world.js` `VIEW.both` (les deux fiches dans le cadre) : `{ ...P, tx: 33, ty: 7, tz: 2, d: 205, az: 30, el: 15, fov: 36, shift: 60 }` ; `fin.js` part de d 198 et finit à d 172 : garder d ≥ 200 une fois les fiches posées.
- `world.js` `VIEW.stove` : `{ ...P, tx: 0, ty: 62, tz: 0, d: 350, az: 40, el: 8, shift: -60 }` ; `fin.js`, arrivée au `toloop` : `{ ...VIEW.stove, tx: 2, ty: 50, tz: 10, d: 215, az: 28, el: 7, shift: -110 }`
- `grillepain.js` : rien. Son agent a exposé `parts.bouton`, `second.js` le masque.
