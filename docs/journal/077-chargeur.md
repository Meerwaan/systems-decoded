# 077 · chargeur.js — journal

## Ce qui est construit (15/12)
- **Coque** blanc satiné (vernis léger, sans grain d'usinage), r 0,6, en deux demi-coques : la boîte arrondie entière, chaque sommet au-delà du plan de joint (z 2,4) écrasé dessus → un vrai trait de joint sombre de 0,04. Face ouverte de chaque demi-coque : un fond gris (l'intérieur à l'ombre). Bossage Ø 3,6, broches à fourreau isolant blanc + bout nickel arrondi. Port USB-C : liseré métal, ouverture sombre, languette. Aucun texte.
- **`see`** : la peinture s'efface (matières propres), les jumeaux de verre (`glass` + `asShell`, réglage du 062) entrent ; le câble aussi passe au verre et montre **son fil** (veille, par paquets, plus fin avec `flow`).
- **Dedans, plein** : carte anthracite (pistes cuivre mat, pastilles, sept CMS), pont (noir, 4 pattes), condensateur (gaine sombre vernie, bande de polarité, dessus argent rainuré en croix), transistor TO-220 debout (face large vers −x, **languette nickel** qui luit veille × `chop` × paquets), transformateur EE (ferrite mate et son trait de jonction, **deux bobinages cuivre à spires en relief**, ruban crème entre eux, joues sombres, picots), contrôleur SOIC-8 (8 pattes, point de repère ; `heart` : sa puce veille + halo), réceptacle USB-C sur sa petite carte.
- **Courant** : instances (conducteur sombre + tirets veille, ≤ 1/9 de période par image). Sinus qui voyage broches → pont (amplitude et longueur d'onde grandissent à l'éclaté pour se lire), impulsions droites après le pont, **barres serrées** transistor → primaire (fixes à l'œil, par paquets), secondaire → USB par paquets, commande contrôleur → transistor (`heart`). Assemblé, le trajet suit les pistes ; à l'éclaté, les points de carte glissent sur le lien direct entre pièces, et les liens longs qui traverseraient l'éventail s'effacent (gardés : broches → pont → condensateur, transistor → transformateur).
- **Anneaux** : quads à profil radial (cœur net `fwidth` ≥ 1,4 px + halo 0,32, ≤ 2,2 d'émission), dans le plan du mur, qui avancent un peu en grandissant ; naissance douce, un par paquet (`ring`), signal → veille (`mood`).
- **Chaleur** : `hot` teinte la peinture et pose un voile signal qui ondule (mélange normal, pas additif : sur du blanc, l'additif brûlait en blanc). `smoke` : douze volutes grises du haut du joint ; une étincelle courte toutes les 1,3 s sous l'arête basse, à la face de la prise (un éclat + six brindilles).
- **Câble** : tube recalculé en place (Catmull-Rom centripète, transport parallèle, 140 anneaux) seulement quand `pull`/`unplug` changent ; surmoulages aux deux bouts ; `unplug` : le bout glisse au bord avant de la table (0 → 0,45), puis tombe le long de la façade (CABLE.hang).
- **Éclaté** (voir « À changer ailleurs ») : une petite lumière chaude suit le contrôleur (le mieux éclairé du cadre en fin de cascade).
- `npm run check -- 077` passe.

## Ce qui a raté et pourquoi
- p1 : câble brun = triangles à l'envers (corrigé). L'éclaté du plan d'origine (`back` à 12 cm, le reste ≤ 6,8, vu de az −46) : une rangée horizontale minuscule dans un cadre vertical, des liens de courant en spaghetti.
- p2/p3 : même en reculant (d 58–66), les pièces font 3 à 15 % de la largeur. D'où le nouvel éclaté : vu de az −20, el 40, l'axe +z descend dans le cadre haut ; un éventail sous la prise. Placé par projection (script : `.cache/…/scratchpad/proj.py`, aucune image) puis vérifié sur p4.
- Étincelle d'abord placée DANS la coque (corrigée, non revue à l'image).

## Poses qui cadrent (vérifiées p4 sauf mention)
- `exploded` : `{ ...P, ...T(-2.1, 21.7, 7.5), d: 32, az: -20, el: 40, fov: 30, shift: 0 }` — ≈ 80 % de la largeur, la coque avant + carte en haut, la coque arrière en bas.
- `climax` (`explode` 0,35, `see` 1) : `{ ...P, ...CLOSE, ...T(1.2, 18.9, 5.4), d: 10, az: -48, el: 14, fov: 32 }` — transformateur ≈ 60 %, barres vertes depuis le transistor.
- `heart` (`explode` 1) : `{ ...P, ...CLOSE, ...T(-2.6, 18.3, 5.4), d: 7, az: -30, el: 30, fov: 30 }` (vu à d 8 : puce lisible, halo).
- `bridge` : `{ ...P, ...CLOSE, ...T(-4.8, 22.3, 4.9), d: 7.5, az: -40, el: 20, fov: 30 }` (vu à d 13 : trop loin ; d 7,5 calculé, non revu).
- `transistor` : `{ ...P, ...CLOSE, ...T(2.0, 24.0, 5.4), d: 8, az: -40, el: 16, fov: 30 }` (calculé).
- `transformer` : `{ ...P, ...CLOSE, ...T(1.5, 18.1, 6.3), d: 11, az: -44, el: 16, fov: 30 }` ; `transformerLow` : même cible, `d: 13, az: -40, el: 12, shift: -300` (calculés).
- `near`, `hook` C/D, `hand`, `xray` : celles de world.js tiennent (p1).

## À changer ailleurs
1. `plan.js`, `EXPLODE.parts` (les `at` ne changent pas) — chargeur.js écrit déjà ces valeurs dans `EXPLODE` au chargement ; une fois plan.js à jour, retirer le bloc `OFFSETS` en tête de chargeur.js :
   `front: { off: [0, 0, 0], at: 0 }, back: { off: [-2.05, -2.6, 7.75], at: 0 }, usb: { off: [-6.2, 0.15, 7.7], at: 0.08 }, transformer: { off: [0.75, -2.9, 4.05], at: 0.16 }, transistor: { off: [0.7, 5.2, 3.2], at: 0.22 }, capacitor: { off: [-3.85, -1.75, 3.95], at: 0.28 }, bridge: { off: [-3.65, 3.45, 3.35], at: 0.34 }, board: { off: [0, 0, 1.3], at: 0.4 }, controller: { off: [-2.9, -0.6, 3.95], at: 0.48 },`
2. `world.js`, `VIEW` : remplacer `exploded`, `bridge`, `transistor`, `transformer`, `transformerLow`, `heart`, `climax` par les poses ci-dessus ; `const XC` n'est plus le centre de l'éclaté : `BENCHED.fx/fy/fz` → `-2.1, 20.5, 6.5`.
3. `world.js` : `VIEW.exploded` change d'azimut (−42 → −20) et d'élévation (14 → 40) depuis `whole` : 22° et 26° en 1,8 s, sous le quart de tour.

## Passe 2 (15/12) — liste fermée du chef
- (1) **Pont et transistor à leur vraie taille** (pont DB 1,0 × 0,66 × 0,38, quatre marques moulées ; transistor TO-220 réel 1,0 × 0,9 × 0,42 + languette 0,6 percée), époxy sombre vernie qui prend un reflet (`bridgeBody`, arêtes 0,6), deux petites lumières chaudes qui les suivent dans l'éventail (plus faibles que celle du contrôleur). Éclaté : pont 16 %, transistor 13 % de la largeur (projection), lisibles par leurs lumières et le courant qui les touche. Languette : lueur veille 0,26 (0,55 la faisait lire comme une plaque verte).
- (3) **Cascade re-minutée** (bloc `AT` en tête de chargeur.js, `EXPLODE.run` 0,42) : coque arrière 0 et port 0,1 d'abord, puis l'intérieur à partir de 0,36 (transfo 0,36, transistor 0,41, condensateur 0,46, pont 0,5, carte 0,53, contrôleur 0,58). Les décalages (l'éventail de la passe 1) ne changent pas. À `explode` 0,35 : la coque est ouverte, **le trio est sur sa carte, tel que monté**, éclairé (`ajar` : la lumière du contrôleur et celle du transistor). Le courant suit les pistes jusqu'à 0,38.
- (5) **Le sinus** : l'AC sort des broches à travers la carte, puis **traverse en travers** vers le pont à sa profondeur (`AC_OUT`) : vu de flanc depuis `exploded` et `bridge`, l'ondulé se lit, le droit repart du pont vers le condensateur. Longueur d'onde 1,05 cm, amplitude 0,33 ; pas de sinus sur le bout qui traverse la carte.
- (4) **Fumée** : un filet (quad tourné vers la caméra autour de la verticale, deux filaments qui ondulent et s'élargissent en montant), plus de taches. **Étincelle** : orange-blanc en mélange normal (le blanc additif disparaissait sur la plaque blanche), devant la plaque (z 1,55).
- Planches : p5 (8), p6 (8).
- **Étincelle** (suite) : le sprite se dessinait, mais sous les sous-titres (sous l'arête basse, ≈ 1 500 px dans `VIEW.hand`). Devenue un quad face caméra (le shader du filet), sans test de profondeur, posée **dans la fente entre le chargeur et la plaque, côté gauche, mi-hauteur** (`SPARK` −2,5 ; 20,4 ; 1,35) ; un **crépitement** (trois éclats par 1,3 s, grand, moyen, petit) sur une **braise** qui luit tant que `smoke` > 0 — une image fixe la montre toujours. Mesurée par différence de pixels (fumée 1 / 0, sans lire d'image) : 1 060–1 340 px dans `VIEW.hand`, au bord gauche du cadre. Non revue à l'œil.
- Planches : p7 (6 : cascade à 17,6 / 17,9 / 18,2 / 19,0, trio, fumée), p8 (2 : climaxOut, fumée). 24 images lues. `npm run check -- 077` passe.

## Poses, passe 2 (remplacent celles de la passe 1)
- `exploded` : inchangée (p7 : cascade lisible, ≈ 80 % de la largeur, sinus net du bord de la carte au pont).
- `bridge` : `{ ...P, ...CLOSE, ...T(-4.8, 22.1, 5.0), d: 11, az: -10, el: 20, fov: 30, shift: 0 }` (p6 : le pont au centre, le sinus arrive de la droite, le droit repart vers le bas).
- `transistor` : `{ ...P, ...CLOSE, ...T(2.0, 24.0, 5.6), d: 8, az: -40, el: 16, fov: 30, shift: 0 }` (p5 ; languette baissée depuis, non revue).
- `transformer` : `{ ...P, ...CLOSE, ...T(1.5, 18.1, 6.2), d: 11, az: 15, el: 25, fov: 30, shift: 0 }` (p6 : à az −44 la coque arrière passait devant, en flou blanc). De `transistor` (az −40) : 55° en 1,8 s.
- `transformerLow` (acte2b, `explode` 1) : `{ ...P, ...T(1.5, 18.1, 6.2), d: 13, az: 15, el: 18, fov: 30, shift: -300 }` (calculée).
- `trio` (NOUVELLE, `explode` 0,35, acte 3 et fin) : `{ ...P, ...T(0.8, 19.9, 2.2), d: 15, az: 20, el: 22, fov: 30, shift: 40 }` (p7 : transfo en haut, contrôleur allumé au milieu, transistor et sa languette à droite, pont à gauche ; ≈ 80 % de la largeur, 600–1 500 px). Sous la bande « TON OREILLE » : `d: 18, shift: -120` (calculée).
- `climax` (`explode` 0,35) : `{ ...P, ...CLOSE, ...T(0.75, 20.85, 2.25), d: 7.5, az: 28, el: 14, fov: 32, shift: 100 }` (p6 : les bobinages sur ≈ 75 % ; vu de +x, le condensateur passe derrière au lieu de devant).
- `climaxOut` (`explode` 0,35) : `{ ...P, ...T(0.2, 20.5, 3.5), d: 26, az: 12, el: 10, fov: 36, shift: 0 }` (p8 : l'anneau veille qui sort de la coque de verre quand frac(`ring`) ≈ 0,1–0,2). De `climax` : 16°.
- Lumière des plans à `explode` 0,35 : `fx: 0.75, fy: 20.5, fz: 2.3`.

## À changer ailleurs (passe 2)
1. `plan.js`, `EXPLODE` : `run: 0.42`, et les `at` : `back 0, usb 0.1, transformer 0.36, transistor 0.41, capacitor 0.46, bridge 0.5, board 0.53, controller 0.58` (les `off` ne changent pas). Ensuite, retirer le bloc `AT` en tête de chargeur.js.
2. `world.js`, `VIEW` : remplacer `bridge`, `transistor`, `transformer`, `transformerLow`, `climax`, `climaxOut` par les poses ci-dessus ; ajouter `trio` (ligne ci-dessus, commentaire : « the trio on its board, shell open (explode 0.35): act 3 and the verdict »).
3. `acte3.js` (stub) : `VIEW.climax` avec `explode: 0.6` → **0,35** (à 0,6 l'intérieur est en éventail, le trio n'existe plus). `docs/077-actes.md` : à 41,70 et à 50,49 (fin.js), `VIEW.trio` au lieu de `VIEW.transformerLow` (même `explode` 0,35).
4. `docs/077-actes.md`, « crépitement » (60,25 → 61,6) : l'étincelle est côté gauche, à mi-hauteur ; dans `VIEW.hand` elle tombe au bord gauche, 1 060–1 340 px : `VIEW.hand` avec `shift: 120` ou `az: -55` la ramène dans le cadre, au-dessus des sous-titres.

## Retouche du 15/12 (2)
- Éventail (18,42) : `GROW_AT` (centre de chaque pièce), `update` applique `grow` autour de ce centre et `away` à la coque arrière et au port (plan.js `awayOf`) ; la clé du contrôleur garde sa portée sur la puce grossie ; les points du courant suivent l'échelle des pièces (`fpos … multiplyScalar(scale)`). Vérifié 18,44 (`.cache/planches/077/retouche/ver2.jpg`).
- Crépitement (60,5) : un arc en zigzag orange signal (deux formes alternées, ≈ 2,8 cm, `arcMat` sans test de profondeur) sur les deux plus gros claquements, le cœur de l'étincelle en orange signal, une lumière `sparkLight` (signal, 0 hors fumée) qui éclaire le boîtier au claquement ; la phase du crépitement recalée pour que le gros claquement tombe sur « crépitement » (60,80) ; le filet de fumée décalé vers z 3,3 (devant la plaque, sur la chambre sombre), plus dense et plus clair. Vérifié 60,5 · 60,81 · 60,84 · 61,28 (`ver3.jpg`, `snap-60.6.png`) : arc ≈ 90 px de haut à 270, boîtier éclairé, fumée lisible au-dessus du chargeur.
