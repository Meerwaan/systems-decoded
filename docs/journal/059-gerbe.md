# 059 · gerbe.js — journal (agent decor, 26/11)

Fichier : `episodes/059-canon-a-neige/src/gerbe.js`. API du bouchon gardée : `buildGerbe() → { group, A, update(P, time, px) }`, ancres `drop splash land beads grains flakes`, nombres `spray frozen nucl fan hero flight vapor ice splash beads piles fog`.
Planches : `.cache/planches/059/gerbe/`.

## Lu
recette-agents, regles-image, 059-decors (haut + gerbe.js), plan.js, world.js, bouchon, idiomes `025/route.js` (`STREAK`, `makeSpray`) et `029/pente.js` (« THE TRAP »), `kit/lib/build3d.js` (solid/glow/glass).

## Parti pris (avant d'écrire)
- Tout ce qui vole est calculé dans le shader (instances, aucune boucle CPU par image) : la gerbe en **traînées** (7 000), son **corps** en bouffées douces (1 000, le halo de la première image), les **germes** des nucléateurs (700), la **neige** (2 600) et la **pluie** signal (1 600) qui tombent dessous.
- Chaque goutte avance sur τ = fract(phase + time·RATE) (RATE 0,25 : 4 s de vol), u = warp(τ) (rapide à la sortie, lente au bout). La traînée couvre l'obturateur (0,5/30 s), jamais moins de 6 px, jamais plus fine que 2 px (au-dessous, elle pâlit).
- `fan` ne touche jamais la vitesse (τ·RATE sauterait) : il replie la courbe (le point de contrôle se rapproche, la retombée revient vers la tour, le cône se resserre).
- `spray` : un front et une queue en τ, bords doux ; la neige qui tombe garde un retard (elle finit de tomber après la coupure).
- Gouttes héros, compagnes, billes, goutte qui reste en eau, couronne d'éclaboussure : UNE InstancedMesh, un shader analytique (rayon contre sphère) — l'eau sombre et brillante au cœur, la glace blanche qui gagne de la peau vers le cœur (coque blanche, cœur d'eau visible au travers à `ice` 0,5).
- Autour de la goutte héros, de près, la gerbe s'écarte (`cleared`) et 23 compagnes volent avec elle : pas de traînées géantes qui frôlent l'objectif.
- Vapeur : des filets (rubans) qui partent de la surface vers l'arrière (l'air sec), une pulsation qui court le long ; la bille n°0 part en filets vers le haut.
- Tas : billes rondes (420 sphères) | flocons à six branches (130), qui se remplissent du bas vers le haut avec `piles`.

## Fait
