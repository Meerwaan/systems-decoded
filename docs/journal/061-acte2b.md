# 061 · acte2b.js : journal (principe, repos)

## 01/12, monté

De `topair` (31,01) à `tozero` (49,88). Planches dans `.cache/planches/061/acte2b/` (p1 à p4, 26 images lues).

| instant | ce qu'on voit |
| --- | --- |
| coupe `topair` | la paire sur le banc (éclaté 1, `pair` 1), d 260, az −42 ; rotor à `turns` −1/16 : trous fermés |
| `croise` / `bouffee` | la caméra tourne vers az −26 et s'approche (d 230) ; `turns` 0 pile sur « croise », 1/8 pile sur « bouffée » ; `puffs` 1 : un anneau d'air à chaque croisement |
| `huit` | `chip-trous` sur le rotor ; le rotor prend de la vitesse (`turns` → 0,75, power2.in) |
| `k3000` | `spin` 0 → 1 (flou) ; la caméra recule (d 270) ; `chip-tours` sur le moteur |
| `k380` | chiffre géant 380 (veille, « Sa note », « bouffées par seconde ») ; la paire dessous (shift −260) ; `waves` 1 ; punch |
| `note` | `pair` → 0, la caméra recule jusqu'à toute la tête ouverte (d 700) : les fronts quittent les pavillons |
| `attend` −0,12 | coupe en ville : la tête au repos sur son mât, avant l'aube, sans panache (`plume` 0, `fire` 0), `mood` 0, rotor arrêté ; orbite lente |
| `demain` | `cal` 1 (l'en-tête : « Test · mer. 2/12 ») |
| `midi` −0,12 | coupe au même cadre à midi (`day` 1, `crowd` 1) : le rotor devient flou, un seul train de fronts ; `chip-test` sur « seul » ; tout s'arrête à `seul` +0,35 |
| `jour` −0,12 | coupe à l'aube sous le panache (`STAGED`, `cal` 0) : le rotor vu d'en dessous (`rotorBelow`, `pair` 1), `spin` 1 → 0,4 jusqu'à `tozero` ; punch court sur « finit » |

Rendu à l'acte 3 : ville, `STAGED` + `pair` 1, `spin` 0,4, `chrono` 0,3, `cal` 0, pose `rotorBelow` (az −40, d 150).

## Ce qui a raté, et pourquoi

- p1 : `VIEW.pair` à d 170, shift 120 : la paire montait dans l'en-tête. Corrigé à d 230–260, shift 0.
- p1 : « C'est sa note » avec l'éclaté qui se referme en 0,9 s : un amas flou (les pavillons en verre traversent le cadre avec le dof). Gardé ouvert, la coupe en ville le referme.
- p2 : un toit vu de bas avec l'armoire : la tête sortait par le haut ; la tête ET l'armoire ne tiennent pas dans un cadre vertical (3 m de mât). Pris : la tête seule, à 35 %.
- p4 : plus d'élévation (el 36–38) sur la paire fait entrer le chapeau (en verre) derrière l'en-tête ; revenu à el 24–26.

## Un cran en dessous

- `attend` (40,92) : le voyant vert de l'armoire n'est pas dans le cadre (l'armoire est au pied du mât). « Elle attend » n'a que la tête immobile dans la nuit.
- `k3000` (36,24) : le moteur reste sombre sous la paire ; l'étiquette « ≈ 3 000 » est posée au bord du rotor plutôt que sur le moteur.
- `k380` (37,61) : le chapeau en verre, soulevé par l'éclaté, frôle le haut de l'en-tête (gris, faible ; le contrôle de contraste passe).
- `finit` (49,24) : sous `rotorBelow`, le tambour de verre déborde vers l'en-tête, en haut du cadre.

## Couverture proposée

Repère `k380` +0,9 (38,5) ; pose `{ tx: -45, ty: 85, tz: -20, d: 640, az: -32, el: 30, fov: 30, shift: 60, side: 0, dof: 0 }` ;
état `{ explode: 1, pair: 0, puffs: 1, spin: 1, waves: 1, power: 1, litRotor: 0.4, litStator: 0.4, litMotor: 0.12 }` : toute la tête ouverte, l'armoire porte ouverte, le rotor qui luit vert, les fronts.

## Sons (pour le monteur-son)

- 31,01 coupe sur la paire.
- 33,12 et 34,36 : deux croisements, deux bouffées (souffle court, mettre le son après le mot).
- 36,2 → 37,3 : le rotor s'emballe (montée).
- 40,80 : coupe en ville, le silence de la sirène au repos.
- 44,16 : coupe à midi, le rotor repart ; 46,9 : il s'arrête.
- 47,52 : coupe à l'aube ; 48,6 → 49,9 : le rotor ralentit.

## À changer ailleurs

Rien.

## Retouche du 01/12

- qa ✗ images parasites 47,60 → 48,63 (aube, rotor vu d'en dessous) → le tambour de verre remplissait le cadre à d 150–175 : le tremblement du moteur et des pavillons (41–58 Hz, `shiver` ∝ `spin`, dans `sirene.js`) s'y repliait en sauts d'une image à l'autre. Caméra reculée (`BELOW_A` d 245, `BELOW_B` d 220, shift −70 comme les poses de l'acte 3) ; coupe à l'aube en `spin` 0,75 (même flou plein, un quart de tremblement en moins) ; le tween midi `waves/spin → 0` finit avant la coupe (0,7 → 0,6 s, il mordait 0,05 s dessus). Vérifié à 47,60 / 47,633 / 48,10 / 48,133 : continuité. À confirmer sur le prochain `qa --file`.
- 49,0–49,88 tambour qui déborde dans l'en-tête → même recul : le tambour tient dans la bande du sujet, rotor, trous et pavillons lisibles. Vérifié à 49,0 / 49,5 / 49,85. Couture de sortie inchangée en état (`pair` 1, `spin` 0,4, `cal` 0) ; la pose est coupée par l'acte 3 (`ZERO_A` d 205) : le raccord est plus doux qu'avant (220 → 205).
- 37,6 chapeau soulevé dans l'en-tête → `explode` 1 → 0,65 pendant que le chiffre 380 est là (de `huit` +0,2 à `k380` −0,75), retour à 1 sur « note » avec `pair` → 0 ; `PAIR_FIG` d 420, puis d 440. Vérifié à 36,9 / 37,6 / 38,3 / 39,6 : la pointe du chapeau arrive au bord bas de l'en-tête, plus dedans.
