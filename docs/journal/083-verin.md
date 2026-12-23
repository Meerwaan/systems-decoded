# 083 · verin.js : journal

## Fait (23/12)
- Colonne complète, fermée et ouverte. Tige et piston fixes, même dans l'éclaté ; valve en haut ; rien ne sort du tube.
- Coupe : un plan descend du haut du tube au pied (`coupe` 0 → 1) ; ombre coupée aussi, tranche crème au ras du plan. Aucune transparence.
- Reflets du chrome, de la peinture, de la tige et du piston : bandes calculées sur la normale vue par la caméra ; plafonnés sous le seuil du bloom.
- Descente visible : rayures et deux traces de graisse sur le chrome, elles rentrent dans la bague du fourreau.
- Gaz : 1 700 points, nombre constant, répartition régulière. Valve ouverte : siège, passage latéral, canal, trou du bas. Valve fermée : en file au bord du piston, côté `A.joint`.
- `usure` : joint aminci, ébréché, décollé du côté de `A.joint` ; `hiJoint` éclaire surtout cette zone, en signal.

## Raté puis corrigé
- Points tirés d'une suite régulière : rangées visibles. Remplacé par « le plus loin de ses voisins ».
- Tranches crème trop fortes : halo de néon à 29,2. Sortie des matières plafonnée à 0,88.
- Un commentaire `//` dans le shader, sur une seule ligne, éteignait tous les points.

## Poses
- Ouverture finie : `{ tx: 0, ty: 46, tz: 0, d: 158, az: -40, el: 6, fov: 34, roll: 32, shift: 40 }`
- Valve et canal : `{ tx: 0, ty: 38, tz: 0, d: 34, az: -34, el: 6, shift: 0 }` avec `descente: 0.62`, `valve: 1`
- Bord usé : `VIEW.joint` à `d: 13` → `17`, `az: -20` → `-12`
- Colonne fermée, gros : `{ tx: 0, ty: 36, tz: 0, d: 90, az: -40, el: -4, fov: 34, shift: 0 }` avec `descente: 0.3`

## À changer ailleurs
L'ouverture en `ease3` part à trois fois la vitesse moyenne : la plaque et la valve sont floues à 13,45 et 13,65. Valve, tube, demi-tube, bague, joint et demi-fourreau ont été essayés avec les nombres ci-dessous (planche `.cache/planches/083/verin/q.jpg`) : nets. `assise` et `mecanisme` : calculés, pas essayés.

`plan.js` :
1. `export const part = (p, e) => 1 - (1 - clamp01((e - p.at) / p.span)) ** 2;`
2. dans `PIECES`, `at` / `span` seulement : assise 0 / 0.5 · mecanisme 0.07 / 0.5 · valve 0.15 / 0.5 · tube 0.23 / 0.5 · tubeAvant 0.32 / 0.48 · bague 0.4 / 0.44 · joint 0.46 / 0.4 · fourreauAvant 0.5 / 0.5

`world.js` :
3. `eclatee: { ...P, tx: 0, ty: 46, tz: 0, d: 158, az: -40, el: 6, fov: 34, roll: 32, shift: 40 },` (à 205, le tube est trop petit à 270 px)
