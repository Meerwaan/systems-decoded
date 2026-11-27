# 059 · piste.js — journal

Agent `decor`, 26/11. Planches et essais : `.cache/planches/059/piste/`.

## Construit (premier jet, une écriture)

- **Ciel** : dôme à l'infini (idiome du 029), trois plans de crêtes en traits ink (hautes vers +x au-dessus de la piste, basses vers −x de l'autre côté de la vallée), rien là où le plan de la piste coupe le rayon. **Horizon chaud** : juste au-dessus de la crête de la vallée (−x), signal × `mood`, et les traits de crête de ce secteur virent au signal.
- **Grille** sur la pente (idiome `gridMaterial` du 054) : 1 m pâle, 5 m plus nette, les deux bords de piste (z = ±1800), effacée au loin, en rasant et là où elle serrerait sous le pixel ; plus claire dans les flaques des projecteurs.
- **Herbe** : ≈ 90 000 brins en touffes de 3 à 6 (gazon 13 cm sous la gerbe et autour de SPLASH, 46 cm de −3 800 à 1 800, 80 cm ailleurs), courbe à deux segments, ≥ 1,9 px, ink sombre (pointe plus claire), plus clairs dans les flaques ; enterrés depuis la racine sous la neige ; effacés sous ≈ 4 px de haut à l'écran et près de l'objectif. Immobiles.
- **Poudre** : ellipse autour de `LAND`, bord cassé par un bruit semé, qui remonte vers le canon avec `powder` (0,12 : quelques plaques ; 1 : la piste blanche sous la gerbe), ink mat 0,4–0,9.
- **Deux projecteurs** (mât de verre, barre, deux corps pleins, deux optiques `glow` 2,4, faisceau très pâle, flaque sur l'herbe et la grille, halo cœur + corps + longue traîne + filet horizontal, fort quand la lampe regarde l'objectif) : `LAMP` (plan.js, en haut, pour la candidate b) et **`LAMP2`** (provisoire dans piste.js, en bas de la piste sur le bord −z, 13 m) pour que le halo soit derrière le capot dans la première image (a, de dos) — demandé par la consigne.
- **Panneau** : plaque de verre vierge + arêtes, deux poteaux de verre ; `A.sign` au centre de la plaque.
- **Brouillard** : ≈ 1 400 bouffées d'un seul gris (trois couches : dense au ras de l'herbe, milieu, crêtes fines), front `mix(FOG.from, FOG.to, fog)` (la correspondance linéaire de plan.js, celle que les actes utilisent : 0,45 → −32 m, 0,8 → −7 m, 1 → +7 m), bord déchiqueté sur ≈ 10 m, dérive lente vers l'amont et texture qui tourne (il roule), éclairé dans les faisceaux ; s'efface près de l'objectif. `renderOrder` 40 (après la gerbe).

## Planches

- p1 (8) : halo absent (bug : `V3()` sur un Vector3 → NaN), corrigé. La gerbe des autres (bouchon : un gros nuage blanc) mange la moitié des cadres → planches suivantes avec `spray: 0`. Grille trop forte dans la flaque de LAMP2 autour du canon (×3,6 → ×2,5). Brouillard à 1 trop maigre (densité 0,17 → 0,3, front plus franc).
- p2 (8, `spray` 0) : horizon chaud très bon derrière le canon en (a) ; le halo de LAMP2 était caché derrière le capot (calcul direction écran → monde depuis POSE0 : LAMP2 replacé à [−4200, 887, −1650], 15,5 m) ; halo de LAMP au-dessus de la tête en (b), pas derrière. **Herbe invisible** : les bandes tournent dans le sens horaire à l'écran → toutes éliminées en faces arrière ; `DoubleSide`.
- p3 (8) : (a) le halo de LAMP2 encadre le haut-gauche du capot ; (b) avec LAMP essayé à [3000, 1347, −1560] (8,7 m, bord −z) le halo encadre le haut de la tête : gardé, part dans « À changer ailleurs ». Défaut : l'herbe fait un tapis de points blancs (éclairée par les flaques) qui noie le panneau et le premier plan.
- p4 (8, gerbe allumée) : herbe assombrie (0,07–0,21, flaque +0,15), effacée sous ≈ 9 px de haut ; un gazon dense (13 cm) sous la gerbe et autour de `SPLASH` : le gros plan `VIEW.splash` se lit comme de vraies touffes. (a) 74 % éclairé, (b) 43 %, `wide` fog 0,8 : le banc roule en couches vers le canon ; `wide` powder 1 : la plaque de neige, bord déchiqueté. Défaut vu : sur `fogwide` le halo de LAMP2 tombe dans l'en-tête → le halo se fond dans le noir quand son centre monte au-dessus de y ≈ 410 (`vHud`), **non revu en image** (budget d'images atteint : 32 lues, 2 de trop).
- p5 : rendu de contrôle (pas lu) — aucune erreur de shader. `npm run check -- 059` passe.

## Les nombres chez moi

- `shell` : grille, herbe, poudre, ciel et crêtes, mâts et panneau de verre, corps des projecteurs (opacité), arêtes.
- `flood` : optiques (`glow` 2,4 × flood), halos, faisceaux, flaques sur l'herbe, la grille, la neige et dans le brouillard.
- `fog` : front à `mix(FOG.from, FOG.to, fog)` (linéaire, comme plan.js et les actes ; le commentaire de world.js « 0,6 au pied de la tour » est faux : le front y est vers 0,9) ; densité ×`sst(0, 0,05, fog)` ; un projecteur avalé par le banc voit son halo s'étaler (`uMist`). `A.fog` suit le front à 0,55 × FOG.h.
- `powder` : 0,12 quelques plaques autour de LAND ; 0,5 la neige jusqu'à ≈ −800 ; 1 la piste blanche de −5 600 à −150, l'herbe enterrée depuis la racine (pointes qui dépassent au bord).
- `mood` : l'horizon bas au-dessus de la vallée (−x) et ses traits de crête virent au signal ; 0 : un air ink très pâle.

## Poses

- `POSE0` (a) telle quelle : halo de LAMP2 derrière le haut-gauche du capot, horizon signal, gerbe vers la gauche. 74 % éclairé.
- (b) `{ tx −40, ty 300, tz 0, d 900, az −62, el −12, fov 32, shift 170, side 60 }` : avec LAMP déplacé, le halo encadre le haut de la tête. 43 %.
- `VIEW.splash`, `VIEW.wide` (fog 0,8 ; powder 1), `VIEW.sign` : bons tels quels.
- `VIEW.head` (calculé, non vu) : `{ tx: -30, ty: 300, tz: 0, d: 520, az: -62, el: -12, fov: 30, shift: 130, side: 0, roll: 0, drift: 0.3, dof: LOOK.dof }` met LAMP (déplacé) derrière la tête ; avec `el` 8 il sort du cadre (22° trop haut).
- `VIEW.fogwide` : le banc à 0,45 se lit (bande en couches sous le halo de LAMP2) ; le halo est près de l'en-tête : `shift` 60 au lieu de 110 le redescendrait (non vu).

## Pas encore au niveau

- Le capot (model.js) est argent clair en (a) et (b) : le halo est bien derrière, mais « sombre sur son halo » dépend du ton du capot.
- Brouillard à 1 vu d'en haut (`whole`) : un voile gris texturé, le canon lisible, la tête qui dépasse du banc ; les crêtes du dessus du banc pourraient être plus dessinées. Derniers réglages (banc plus épais vers la vallée, gris par bouffée) non revus en image.
- L'herbe ne se lit que dans ≈ 15–25 m ; au-delà, la grille seule (voulu : sinon un tapis de points qui scintille).
- LAMP2 est haut (15,5 m) : c'est le prix d'un halo à hauteur d'œil en (a) au-dessus d'une pente de 9°.

## À changer ailleurs

1. `plan.js`, remplacer la ligne `export const LAMP = …` par :
   `export const LAMP = { at: [3000, 1347, -1560], pole: [3000, groundAt(3000), -1560] };`
2. `plan.js`, ajouter juste après :
   `/** The second floodlight, down the piste on its −z edge: from behind the cannon (POSE0) its halo stands behind the cowling. */`
   `export const LAMP2 = { at: [-4200, 887, -1650], pole: [-4200, groundAt(-4200), -1650] };`
   puis dans `piste.js` : ajouter `LAMP2` à l'import de `./plan.js` et supprimer la ligne `const LAMP2 = { at: [-4200, 887, -1650], pole: [-4200, groundAt(-4200), -1650] };` (et son commentaire) ; dans `world.js`, ajouter `LAMP2` à l'`export { … }` final.
3. `world.js` l. 69 (commentaire de `fog`) : `fog: 0, //      the fog bank's front at mix(FOG.from, FOG.to, fog): 0 unseen down the valley → 0.45 ≈ 33 m below → 0.8 ≈ 7 m below → 1 past the tower, the cannon inside`.
4. `gerbe.js` : ses `renderOrder` doivent rester sous 40 (le brouillard est dessiné après pour voiler la gerbe qui y entre).
5. Pour les actes (`docs/059-actes.md`) : `VIEW.head` ci-dessus (el −12) si la tête doit être « sur le halo ».

## Catalogue

`059/piste.js` — piste de ski de nuit aux rayons X : grille sur pente, herbe en touffes (brins ≥ 1,9 px, gazon dense là où regardent les gros plans), neige au sol qui grandit (`powder`), deux projecteurs (mât de verre, halo qui regarde l'objectif, flaque, faisceau), panneau vierge, ciel à crêtes et horizon signal (`mood`), banc de brouillard en bouffées qui monte de la vallée (`fog`). Nombres `shell flood fog powder mood` ; positions dans plan.js (`SLOPE`, `PISTE`, `LAMP`, `LAMP2`, `SIGN`, `FOG`, `LAND`).
