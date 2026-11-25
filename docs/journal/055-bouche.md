# 055 · bouche.js — journal du décor

Agent `decor`, fichier `episodes/055-roulette-dentiste/src/bouche.js`. Planches : `.cache/planches/055/bouche/`.

## Le parti pris (avant la première planche)

- **Une dent analytique.** Les quatre couches (émail, dentine, pulpe, nerf) sont des fonctions de distance (SDF) écrites
  une fois en JS et recopiées en GLSL depuis les mêmes constantes (le GLSL est généré). Les maillages sortent de ces
  fonctions par *surface nets* au chargement (≈ 2 M d'évaluations, une demi-seconde).
- **La coupe est exacte, sans stencil** : les faces arrière de la coque extérieure, quand le plan `z = uZP` les découvre,
  dessinent la tranche — le rayon de l'œil est prolongé jusqu'au plan, le point est classé (émail / dentine / pulpe /
  nerf / cavité / dehors) par les SDF, et `gl_FragDepth` est posé sur le plan. La pulpe est **creuse** dans la coupe (on
  voit la chambre, ses parois, et le nerf plein dedans), les traits fins de la tranche viennent des SDF (`fwidth`).
- **Le plan de coupe** passe par `z = 0.55` (par la carie, les canaux et le nerf : la pulpe et ses canaux ont été
  rapprochés du plan, z ≈ 0.25–0.5, invisible pour l'œil et nécessaire pour que le nerf soit dans la tranche).
- **La chaleur est dans la matière** : un front signal (distance au point de contact) sur toutes les surfaces et la
  tranche, une traîne orangée derrière, la tache brûlante qui grossit et descend le long de la fraise, la lumière de la
  pulpe qui déborde dans la dentine (`exp(-dPulpe)`).
- Canaux élargis pour la lecture (rayon 0.62 au lieu de 0.35 de `plan.js`), pas de cote affichée.

## Journal

### Planche a (8) — premier jet
- La coupe marche du premier coup (tranche claire émail, dentine tan, pulpe creuse, nerf en fil). Défauts : des points
  noirs sur les racines (triangles retournés : le test d'orientation par la normale du quad bascule sur les faces raides
  → remplacé par la règle de l'arête : sens fixé par l'axe et le côté intérieur), pulpe pas assez sombre, onde de chaleur
  trop fine, lueur de la pulpe et veille trop larges (toute la dentine repeinte).
### Planches b (8) et c (4) — corrections
- Points noirs partis. La « dentine dans la pulpe » vue sur b était la dentine inter-radiculaire (sous le plancher de la
  chambre) : vérifié de près sur c (az 0, −16, −60) — la chambre est bien creuse et sombre, le nerf dedans.
- Racines translucides en entier (uAlphaR 0.6) sur un **corps de dentine** maillé jusqu'aux apex : la pulpe rougit à
  travers les racines quand `hot` monte.
### Planche d (8)
- Nerf affiné (rayons × 0.8, couleur 0.4) : il ne domine plus la pulpe. `litDentin` / `litPulp` : liserés justes.
  `litEnamel` repeignait la couronne (+ bloom) → ramené à une lèvre en `fres²`.
- **Accroche plus forte que POSE0** : la caméra plus près, en contre-plongée (pose `hookClose` ci-dessous) : la couronne
  de verre est grande, on lit la dentine et la silhouette de la pulpe (cornes) au travers, la fraise dans le puits.
### Planche e (2) — une image parasite non reproduite
- Premier tirage : un carré magenta (NaN étalé par le bloom) sur les deux images (lift 4–5, bite 0.6). Retiré à
  l'identique sans rien changer à `bouche.js` : propre (mesuré au pixel avec sharp sur sept variantes : 0 %). Sans
  doute un autre fichier en cours d'écriture à cet instant. À surveiller au `qa`.
- e2 : la coupe avec `litEnamel`, `heat` 0.6 et la cavité ouverte (lift 4) : le puits creusé se lit dans la tranche,
  rouge ; la cavité vue d'en haut : puits rouge, poussière en traînées.

## Les poses qui cadrent bien
- `hookClose` (candidate d'accroche) : `{ tx: 2, ty: 7, tz: 1, d: 50, az: -34, el: -16, fov: 40, shift: 120, side: -30, dof: 0 }`
  avec `hot` ≈ 0.5, `heat` ≈ 0.3 (FIRST a `hot` 0.2 : la pulpe ne se voit pas encore au travers).
- `section` de `world.js` tient (la dent ≈ 45 % de la largeur) ; plus serrée, couronne + haut des racines :
  `{ tx: 0.5, ty: 3.5, tz: 0, d: 60, az: -20, el: 6, fov: 32, shift: 60, dof: 0 }`.
- `pulp` de près, chambre + cornes + nerf + canaux : `{ tx: 0.5, ty: 1, tz: 0.5, d: 40, az: -16, el: 4, fov: 30, shift: 0, dof: 8 }`.
- La cavité vue d'en haut (bur relevé, `lift` ≥ 4) : `{ tx: 1.4, ty: 6.5, tz: 0.6, d: 30, az: -24, el: 30, fov: 30, shift: 40, dof: 8 }`.
- Ancres : `enamel`, `dentin`, `pulp`, `root` sont SUR le plan de coupe (z 0.55), au milieu de leur bande ; `nerve` sur
  le fil du canal mésial (y −7).

## Pas encore au niveau (dit franchement)
- L'onde : on lit « la chaleur avance » (zone rouge qui grandit, bord plus clair), mais le front net reste fin à 270 px
  sur la pose `section` ; mieux sur la pose serrée (d 60). Dernier réglage (bande 0.36, traîne 0.5) vu sur une image seulement.
- Vue de très près par-dessus (pose `bur`), l'émail de verre paraît laiteux : peu de relief des cuspides.
- `litEnamel` garde un peu de bloom autour de la couronne.

## À changer ailleurs
- `episodes/055-roulette-dentiste/src/world.js`, dans `apply`, bloc `if (inMouth)`, après `PM.halo = S.halo;` :
  `PM.lean = S.lean;` (la cavité et la poussière suivent l'inclinaison de la fraise ; sans elle, 24° fixe).
- (Suggestion) `FIRST.hot` 0.2 → 0.45 si l'accroche doit montrer « la pulpe qui rougit au cœur » au travers du verre.
- (Kit, plus tard) `surfaceNets(sdf, lo, hi, h)` de `bouche.js` mérite `kit/lib/` : tout objet organique (dent, os,
  organe) se maille en 30 lignes depuis une SDF.

Images lues : 32 (a 8, b 8, c 4, d 8, e 2, e2 2) — deux de trop, le carré magenta de e a coûté le retirage.
