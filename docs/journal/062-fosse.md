# 062 · fosse.js — journal du décor

2026-12-01. Le fossé de nuit : route du 025 importée, voiture de verre sur le toit, brume éclairée par ses phares, herbe, toi tête en bas, roue qui tourne, secours au loin, le like.

## Fait
- Voiture du 025 sortie de son groupe `roll` (re-parentée dans `group`) : posée par une matrice (`LIE`) ou droite dans sa voie (`flip` 0, rotation π à `ROAD_X`). La `SpotLight` du 025 suit la voiture.
- Faisceaux du shader de route du 025 : son repère voiture (`uCar`) est déplacé sur la voiture retournée (x −ROAD_X, cap yaw−180) ; un uniforme `uBeamK` est greffé dans son fragment shader (remplacement de chaîne avant compilation : le 025 n'est pas touché) et suit `beams`.
- La brume : 14 tranches face caméra dans un volume autour de la voiture (bruit 3D lent, dense au ras du sol), éclairées par les deux faisceaux (`BEAM_GLSL`, partagé avec l'herbe) et un peu de lumière renvoyée autour de la voiture.
- Herbe : touffes de brins (triangles), sombres, la pointe qui prend la lumière des faisceaux, qui frémissent ; rien de haut devant le téléphone, la main, ni à travers la voiture.
- Toi : `makeFigure` posé comme celui du 025 (la ceinture du 025 tombe juste), la figure du 025 cachée ; bras gauche par la vitre jusqu'à l'herbe, `reach` → la main sur le téléphone, `taps` : le pouce descend à chaque entier.
- Roue arrière gauche (`wheelRL` du 025) tournée autour de son axe, repère peint (solide clair) sur le flanc.
- Secours : deux phares bas (ink) et deux gyrophares veille qui tournent (intensité en cos³, jamais un clignotement), une lueur dans la brume.
- Le bois du 025 est caché : ses troncs se plaçaient entre la caméra et la voiture côté champ (traits verticaux sur p1).

## Calage
- Pied de la voiture calculé (script `.cache/planches/062/fosse/foot.mjs` sur les courbes du 025) : une voiture de 1,84 m ne s'enfonce pas dans un fossé de 1,40 m ; le toit repose sur les deux lèvres : `at[1]` ≥ 143,6 (bank 0), 140,8 (bank −6). Retenu 142, bank −5 (côté conducteur plus bas, vers le champ).
- Épaule gauche dans la scène ≈ (−50, 40, 7) : le téléphone et la main recalés à portée de bras (57 cm).

## Planches
- p1 (8) : brume trop forte (voile : 55 à 99 % éclairé, coupe et like gris), troncs du bois en traits verticaux, herbe à travers la voiture, main loin du téléphone (GRASS hors de portée), route vide toute noire (0 %).

- p2 (8) : brume réglée (gain 0,6, renvoi 0,09) ; accroche A 28 %, A1 (d 1000, az −30) 49 % ; « inside » illisible (tête en boule, herbe dans l'habitacle) ; route vide 1 %.
- p3 (8) : figure en verre sauf tête et main gauche (la tête dit « en bas », la main tient le téléphone) ; nouvelle route proposée vers +z (là où vont nos phares et d'où viennent les secours) : 18 %, la brume au loin, les balises.
- p4 (8), p5 (4, avec en-tête), p6 (4), p7 (4) : main sur le téléphone (poignet en deçà, doigts sur le bord, l'écran reste visible), repère de roue qui tourne, gyrophares lisibles, titre-choc lisible sur la brume sombre. Accroche avec en-tête : **53 % éclairé**.
- **44 vignettes lues : budget de 30 dépassé** (planches de 8 pour régler la brume). Non revérifiées après les derniers `Edit` (allocations retirées, conducteur du 025 au like) : `check` passe.

## Poses (à coller dans `world.js`)
- **POSE0 / VIEW.hook** (candidate A recalée, 42 % nu, 53 % avec l'en-tête) : `{ tx: -40, ty: 40, tz: 100, d: 1000, az: -30, el: 1, fov: 40, shift: -170, side: 0, roll: 0, drift: 0, dof: 0 }`
- **VIEW.inside** (tête solide en bas, jambes en l'air, bras qui pend, ceinture) : `{ ...P, tx: -40, ty: 35, tz: -10, d: 280, az: -100, el: 4, fov: 36, shift: 0 }`
- **VIEW.phoneGrass** (avec le nouveau GRASS) : `{ ...P, ...CLOSE, tx: GX + 4, ty: GY + 2, tz: GZ - 2, d: 90, az: -72, el: 34, fov: 34, shift: 60 }` ; variante plus haute `az: -40, el: 40`.
- **VIEW.road** (la route vide, vers où vont nos phares) : `{ ...P, tx: 120, ty: 70, tz: 3500, d: 3400, az: 172, el: 3, fov: 34, shift: 120 }` ; **VIEW.roadBack** = la même pose (les secours viennent de +z, au bout de nos faisceaux). L'ancienne VIEW.road (az 6, vers −z) est noire (1–3 %).
- **VIEW.like** : celle de l'architecte tient (48–54 %).
- Roue : `{ tx: -48, ty: 108, tz: -150, d: 260, az: -80, el: 6, fov: 34 }`.

## Ce qui n'est pas au niveau
- Les faisceaux se lisent en halo et en deux cœurs, pas en deux pinceaux nets vers nous : la brume les étale.
- « inside » se lit (tête en bas, jambes en l'air) mais reste chargé à 270 px (sièges, volant, jambes).
- Le pouce qui tape : un creux de 1,4 cm du poignet et la main qui se ferme un peu ; lisible en gros plan seulement.
- Le téléphone sur le siège au like : non vu sur planche (l'ancre est là, `A.seat`, couché écran en haut) — à vérifier par `telephone.js` / l'acte.
- Le bois du 025 est caché (ses troncs passaient devant la caméra côté champ) : la nuit n'a plus de lisière.

## À changer ailleurs
`src/plan.js` (les trois lignes ; `fosse.js` les lit déjà en dur, identiques — `LIE`, `GR`, `HAND` en tête du fichier peuvent ensuite relire le plan) :
```
export const CRASH = { at: [0, 142, 0], yaw: 168, roll: 180, bank: -5 };
export const YOU = { seat: [-37, 62, 8], hand: [-84, 2, 0] }; // seat in the CAR's own frame; hand in the scene's
export const GRASS = { at: [-92, 1, 18], tilt: 18, turn: -30 };
```
(`bank` : roulis autour de l'axe long, négatif = côté conducteur plus bas, vers le champ ; le toit repose sur les deux lèvres du fossé.)

`src/world.js` :
```
export const POSE0 = { tx: -40, ty: 40, tz: 100, d: 1000, az: -30, el: 1, fov: 40, shift: -170, side: 0, roll: 0, drift: 0, dof: 0 };
  phoneGrass: { ...P, ...CLOSE, tx: GX + 4, ty: GY + 2, tz: GZ - 2, d: 90, az: -72, el: 34, fov: 34, shift: 60 },
  inside: { ...P, tx: -40, ty: 35, tz: -10, d: 280, az: -100, el: 4, fov: 36, shift: 0 },
  road: { ...P, tx: 120, ty: 70, tz: 3500, d: 3400, az: 172, el: 3, fov: 34, shift: 120 },
  roadBack: { ...P, tx: 120, ty: 70, tz: 3500, d: 3400, az: 172, el: 3, fov: 34, shift: 120 },
```

## Retouche du 01/12
- Bande du sol du 025 vue de loin (dalle noire aux bouts francs) → le shader de route du 025 (déjà greffé ici) jette ses pixels quand la caméra est à plus de 10 000 cm du fossé (`discard` sur `length(vCam − (ROAD_X, 0, 0))`). **Seul, ça ne suffit pas** : campagne.js perce son sol sur la même bande tant que `high` < 0,98, et le trou reste noir (vérifié à 4,6 s, `.cache/planches/062/retouche/r3.jpg`). À changer ailleurs, `src/campagne.js` l. 172 :
  `if (uCut > 0.5 && length(cameraPosition) < 10000.0 && p.x > uStrip.x && p.x < uStrip.z && p.y > uStrip.y && p.y < uStrip.w) discard; // 025's ground is there (fosse.js drops it beyond 100 m)`
  Aucun plan monté ne traverse 10 000 cm en mouvement (acte 1 y entre et en sort par des coupes) : pas de saut à prévoir.
