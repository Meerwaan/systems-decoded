# 059 · piste.js — journal

Agent `decor`, 26/11. Planches et essais : `.cache/planches/059/piste/`.

## Construit (premier jet, une écriture)

- **Ciel** : dôme à l'infini (idiome du 029), trois plans de crêtes en traits ink (hautes vers +x au-dessus de la piste, basses vers −x de l'autre côté de la vallée), rien là où le plan de la piste coupe le rayon. **Horizon chaud** : juste au-dessus de la crête de la vallée (−x), signal × `mood`, et les traits de crête de ce secteur virent au signal.
- **Grille** sur la pente (idiome `gridMaterial` du 054) : 1 m pâle, 5 m plus nette, les deux bords de piste (z = ±1800), effacée au loin, en rasant et là où elle serrerait sous le pixel ; plus claire dans les flaques des projecteurs.
- **Herbe** : ≈ 65 000 brins en touffes de 3 à 6 (dense 46 cm de −3 800 à 1 800, 80 cm ailleurs), courbe à deux segments, ≥ 1,9 px, ink sombre (pointe plus claire), plus clairs dans les flaques ; enterrés depuis la racine sous la neige ; effacés sous ≈ 4 px de haut à l'écran et près de l'objectif. Immobiles.
- **Poudre** : ellipse autour de `LAND`, bord cassé par un bruit semé, qui remonte vers le canon avec `powder` (0,12 : quelques plaques ; 1 : la piste blanche sous la gerbe), ink mat 0,4–0,9.
- **Deux projecteurs** (mât de verre, barre, deux corps pleins, deux optiques `glow` 2,4, faisceau très pâle, flaque sur l'herbe et la grille, halo cœur + corps + longue traîne + filet horizontal, fort quand la lampe regarde l'objectif) : `LAMP` (plan.js, en haut, pour la candidate b) et **`LAMP2`** (provisoire dans piste.js, en bas de la piste sur le bord −z, 13 m) pour que le halo soit derrière le capot dans la première image (a, de dos) — demandé par la consigne.
- **Panneau** : plaque de verre vierge + arêtes, deux poteaux de verre ; `A.sign` au centre de la plaque.
- **Brouillard** : ≈ 1 400 bouffées d'un seul gris (trois couches : dense au ras de l'herbe, milieu, crêtes fines), front `mix(FOG.from, FOG.to, fog)` (la correspondance linéaire de plan.js, celle que les actes utilisent : 0,45 → −32 m, 0,8 → −7 m, 1 → +7 m), bord déchiqueté sur ≈ 10 m, dérive lente vers l'amont et texture qui tourne (il roule), éclairé dans les faisceaux ; s'efface près de l'objectif. `renderOrder` 40 (après la gerbe).

## Planches

- p1 (8) : halo absent (bug : `V3()` sur un Vector3 → NaN), corrigé. La gerbe des autres (bouchon : un gros nuage blanc) mange la moitié des cadres → planches suivantes avec `spray: 0`. Grille trop forte dans la flaque de LAMP2 autour du canon (×3,6 → ×2,5). Brouillard à 1 trop maigre (densité 0,17 → 0,3, front plus franc).
