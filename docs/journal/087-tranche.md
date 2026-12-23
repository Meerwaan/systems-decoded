# 087 · tranche.js — journal (23/12/2026)

## Fait
- **Le pain** : un maillage fermé par tranche (anneaux qui suivent le contour), mie, croûte, alvéoles et charbon calculés dans le shader à partir de la position sur la tranche. La tienne est dessinée 2,6 cm plus haute que `SLICE.h`, le pied toujours sur le bras (`YOURS`, `RAISE`) : ce qui dépasse de la fente se lit comme du pain et non comme une bosse.
- `char` : le front noir descend du bord (≈ 2 cm à 0,7 · 4 cm à 0,8 · les deux tiers à 1), un brun au-dessous. Braises : quelques points très faibles sur le bord haut, seulement si `fumee` > 0,1.
- `strain` : flexion en S et torsion, une fissure qui s'ouvre du côté du levier, trois miettes au-delà de 0,6. `tremble` : deux trains de chocs amortis (0,61 s et 0,97 s), dès l'image 1.
- **La fumée** : volume en 40 tranches face caméra (recette 082/feu.js), éclairé depuis la fenêtre. Colonne (`fumee`) et nappe sous le placard (`nappe`), qui remonte au bord. Assombrie par `room`, effacée derrière l'en-tête.

## Ce qui a raté, et pourquoi
- t1 : trop de braises, mie marbrée (on lisait de la lave) ; colonne en accordéon à 12,7 s (l'enroulement grandissait avec le temps : il est maintenant borné) ; fissure en gribouillis.
- t2 : fissure en éclair, lambeaux détachés au pied de la fumée.
- t5 : points rouges sur la mie quand elle se tord : tenus au bord haut.

## Poses
- Tranche qui se tord (38,9) : `{ tx: -1, ty: 18, tz: 3.7, d: 40, az: 56, el: 16, fov: 34, shift: 0 }`
- Dorée (31,4) : `{ tx: -3, ty: 17, tz: 3.7, d: 38, az: 38, el: 20, fov: 34, shift: 0 }`
- Posée à côté (`slice` 2) : `{ tx: 26, ty: 5, tz: 8, d: 62, az: 30, el: 28, fov: 34, shift: 0 }`

## À changer ailleurs
- `world.js`, `POSE0` (la fumée tient entre le pain et le titre-choc) : `export const POSE0 = { ...P, tx: 0.5, ty: 19, tz: 1, d: 66, az: 64, el: 1, fov: 50, shift: -140, side: 0 };`
- `main.js`, la boucle (fumée et secousses identiques à la première image ; non essayé) : `stage.onUpdate((time) => world.apply(D.W, time >= T.toloop ? time - 63.467 : time));`

## Planches
`.cache/planches/087/tranche/` : t0 (bouchon) à t6, `vs064.jpg` (au-dessus du 064).

## Pas encore au niveau, ou pas vérifié
- Aux poses actuelles de 38,0 et 38,9, la tranche est presque hors cadre (cachée par la carte et l'en-tête) : la torsion ne se voit qu'avec la pose donnée ci-dessus. Même chose à 47,3 pour la tranche posée à côté.
- En autopsie (17,2 s, `fumee` 0,45), le filet de fumée ne se distingue pas : la coque ouverte et l'en-tête le couvrent.
- À 5,6 s, le noir remplit la fente et le sommet passe derrière l'en-tête : à recadrer dans `VIEW.slot`.
- `POSE0` proposée : éclairé 34 % (61 % avec l'actuelle), la fenêtre n'est presque plus dans le cadre.
- Mouvement jugé sur deux images fixes (0,04 et 0,34) seulement : ni `camera`, ni brouillon, ni `qa`. Images parasites et miettes en chute non vérifiées.
- `check` passe ; restent deux contrastes de `nav` à 17,63 s, là où la coque ouverte passe derrière l'en-tête.
- 46 vignettes lues, au lieu de 30.

## Retouche du 23/12/2026
- Fumée vue de loin : `FAR()` (0 à 115 cm de la caméra → 1 à 190) adoucit la colonne et la nappe. Aucune différence de près. Vaut aussi pour les deux appareils (48,3).
