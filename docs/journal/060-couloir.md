# 060 · `src/couloir.js` — journal du décor (le lieu, aux rayons X)

## Ce qui est construit

- **Le mur et le tableau du 016**, importés (`buildWall`), pilotés par leurs nombres (`you` 0, `kettle` 0, `heater` 0, `others` 1, `diff` 0, `load` 0, `dark` 0, `shell` ← `shell`). Masqués une fois à la construction : tout ce dont la boîte englobante est à droite de x = −100 (prise, multiprise, cordons, buffet, bouilloire, radiateur, un montant), le circuit du 016 (phase, neutre, halos, gaine, fumée), toi. Les traits du coffret du 016 sont **redessinés** : sa fenêtre s'arrêtait au milieu de notre contacteur (emplacement −1) ; la nouvelle va du contacteur au dernier disjoncteur. Après `wall.update`, le verre et les traits du 016 sont redosés : ils suivent `shell^1.7` (≈ 0,36 à l'accroche) au lieu de `shell`.
- **Le couloir** : le mur d'en face (verre presque nul), sa plinthe, ses lignes de sol et de plafond qui s'effacent à leurs bouts ; la grille est celle du sol du 016.
- **Le placard** : ses joues, son dessus, sa plinthe (verre à lèvre serrée : pas de dalle grise vue en rasant), le cadre de l'ouverture ; **la porte de verre ouverte à 110°**, charnière à gauche, moulure et poignée.
- **La salle de bain** : son mur du fond juste derrière la cuve (z = −140), ses lignes de sol, de plafond et de haut de faïence.
- **Le ballon** (75 L) : cuve de verre (deux fonds bombés, deux brides, deux tuyaux d'eau, le groupe de sécurité et son levier) dans un verre à moi : la lumière de la résistance est prise par la cuve elle-même (rouge près de la résistance, rien en haut), et le haut de la cuve s'éteint (−55 %) — à l'accroche, c'est la résistance qui dessine la cuve, le haut du cadre reste noir. L'eau : un souffle de verre. Pleins : le capot sombre (sa molette), la bride, **la résistance en épingle** (deux branches côte à côte vues du couloir), le doigt de gant du thermostat (sans grain d'usinage : il se lisait comme un ressort).
- **La ligne 20 A** : gaine de verre, deux conducteurs pleins (r 0,5 cm, écartés de 1,24) ; sombres tant que le courant n'y est pas, encre derrière la tête, tirets à 12 cm/s pour 9 cm (1/22 de période par image), une lueur autour vue de loin seulement (près de l'objectif elle faisait un voile : 99 % « éclairé » sur la première planche) ; près de l'objectif la traîne baisse (elle passe derrière les cartes de l'accroche).
- **Le scan** : un cadre lumineux (encre) autour de la face d'UN appareil à la fois, du disjoncteur 8 au contacteur (8 → 3, le 2 A, le différentiel en entier, le contacteur) ; il s'arrête sur chacun puis saute (fondu de l'un à l'autre sur le dernier quart du pas) : à `scan` 0,5, le seul module 4.

## Les nombres

`shell` les rayons X (verre et traits ∝ shell^1.7 ; la cuve, l'eau et la gaine ∝ shell³ ; les pleins du lieu ∝ smooth(0, 0,4)) · `tank` le ballon et le bout de ligne sur le mur du fond · `hot` la résistance gris → signal (couleur + émission 1,55, halo serré 0,32), la cuve prend sa lumière (√hot) · `convect` un cône d'ondulations qui montent (4 cm/s), signal faible, surtout sur ses bords · `power` la tête épaisse du contacteur à la résistance, puis la ligne allumée ; 1 → 0 la fait reculer · `scan` voir plus haut · `mood` assombrit de 20 % le couloir, le placard et la grille (rien n'est teinté).

## Poses qui cadrent (planches p1–p5)

- Accroche `POSE0` : la résistance ≈ 370 px à gauche du contacteur, à sa hauteur. **À az −61 elle passe derrière le contacteur et sa manette** (p5) : la poussée de l'accroche ne doit pas tourner au-delà de az −64 (ou tourner vers −68).
- `VIEW.tank`, `VIEW.element` (dof 8) : tels quels.
- Le câble : sortie du tableau `{ tx: -110, ty: 150, tz: -5, d: 110, az: -35, el: 10, fov: 30, shift: 0, side: 0 }` · plafond (tracé proposé) `{ tx: -40, ty: 238, tz: -70, d: 150, az: -50, el: -16, fov: 30, shift: 0, side: 0 }` · capot `{ tx: -10, ty: 176, tz: -120, d: 100, az: -40, el: -4, fov: 30, shift: 0, side: 0 }`.
- `VIEW.chain` proposé : `{ ...P, tx: -105, ty: 180, tz: -55, d: 470, az: -40, el: 14, fov: 34, shift: 40, side: 0 }` (Linky en bas à gauche, le tableau, la boucle de la ligne, le ballon en haut ; petit : 4 % éclairé).
- `VIEW.board` à `scan` 0,5 : un module cerclé, lisible.

## Ce qui n'est pas au niveau

- **Le halo du contacteur (model.js) recouvre la résistance à l'accroche** : vert + orange additifs = une résistance jaune-vert (p3, p4). Ce n'est pas dans mon fichier.
- `VIEW.hookPlacard` (d) reste faible (9 % éclairé) : le couloir n'est que des traits ; pas revu après les corrections.
- À l'accroche, le dôme de la cuve est dans la zone haute (traits très sombres, sous le titre-choc : lisible, p4).

## À changer ailleurs

- `plan.js` : `export const BATH = { z0: -10, z1: -140 };` (le mur du fond derrière la cuve, là où descend `LINE20` ; −190 laissait le ballon flotter à 54 cm de son mur).
- `plan.js` — la ligne descend à côté de la cuve, plus derrière elle (sur l'ancien tracé, sa descente traverse la cuve au milieu dans `VIEW.tank` et s'allume à gauche de la cuve à l'accroche) :
  `export const LINE20 = [[-189, 160.9, 3.8], [-189, 152, 3.8], [-189, 146, -5], [-40, 146, -5], [-40, 242, -5], [-40, 244, -16], [-40, 244, -138], [-40, 175, -138], [-40, 175, -114], [-12.5, 175, -114]];`
  (essayé sur la planche p3 : hors du cadre à l'accroche, à gauche de la cuve dans `VIEW.tank`, entre dans le capot par le côté ; `couloir.js` lit `LINE20` tel quel et trouve seul son premier point sur le mur du fond.)
- `world.js` : `chain: { ...P, tx: -105, ty: 180, tz: -55, d: 470, az: -40, el: 14, fov: 34, shift: 40, side: 0 },`
- `model.js` : le halo veille du contacteur reste à droite de x ≈ −197 (le bord gauche du coffret) ou s'éteint vers la gauche : à l'accroche, la résistance est vue juste derrière l'arête gauche du coffret, ≈ 370 px à gauche du contacteur.
- Actes (`docs/060-actes.md`, accroche) : « az −66 → −60 » → **az −66 → −68** (à −61 la résistance se cache derrière le contacteur ; vérifié p6 : à az −68, d 68, `hot` 1, la résistance orange se lit à gauche du contacteur, le capot dessous). À `power` 1, la ligne allumée traverse le haut du cadre au plafond (y ≈ 380, bas de l'en-tête, au-dessus de la zone haute).
