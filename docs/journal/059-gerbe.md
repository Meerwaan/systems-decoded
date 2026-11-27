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
- Fichier écrit (une fois), puis 8 passes d'`Edit` ciblées sur 9 planches (`.cache/planches/059/gerbe/p1…p9.jpg`). `npm run check -- 059` passe.
- **Ratés et leur règle** : (1) le corps de la gerbe en bouffées additives a d'abord tout brûlé (94 % éclairé, une dalle blanche) → densité ÷ 4, bouffées plus petites, et **chaque bouffée s'amincit quand on regarde la gerbe dans son axe** (`across`), et le bout s'amincit (la neige en tombe). (2) Les filets de vapeur ne sortaient pas : `AdditiveBlending` de three multiplie par l'alpha → `vec4(c, 1.0)`. (3) « sombre » en linéaire : 0,085 sort à 82/255 → l'eau à 0,012–0,03. (4) La goutte à demi gelée vue aux rayons X faisait **un œil** (blanc + pupille) → la goutte héros est **ouverte** : un huitième retiré (pointe vers l'objectif), et sur les trois faces la coupe : coque blanche à aiguilles, cœur d'eau sombre, front de gel flou. Le couteau entre avec la glace (`ice` 0 → 0,15). (5) Le voile au téléobjectif (candidate d) vient de la neige qui tombe entre l'objectif et le canon (vérifié : `spray` 0 → net) ; les traînées et bouffées plus larges que 9–16 px ou que la moitié de l'image s'effacent, ça ne suffit pas.

## Poses qui cadrent (à coller ; tx/ty/tz de la goutte = `plumeAt(flight) + DROP.off`, suivre `A.drop`)
- `POSE0` (a) inchangé : **74 % éclairé** sur les vrais décors (gerbe blanche en traînées à gauche, canon plein à droite, horizon signal).
- goutte suivie : `{ tx: -799.1, ty: 390.9, tz: 45, d: 90, az: -8, el: 4, fov: 30, shift: 60, dof: 8 }` (à `flight` 0,32 ; `d` 180 du `VIEW.drop` actuel : la goutte fait 6 % de la hauteur, illisible).
- très gros plan (vapeur, glace) : même chose, `d: 55, shift: 40`.
- billes : `{ tx: -799.1, ty: 380, tz: 45, d: 175, az: -8, el: 4, fov: 30, shift: 60, dof: 8 }` (le rang de 50 cm tient en largeur).
- goutte qui tombe : `{ tx: -1440, ty: -180, tz: 140, d: 330, az: -40, el: 8, fov: 30, shift: 60, dof: 0 }` ; impact : `VIEW.splash` tel quel.
- tas : `{ tx: -320, ty: -40, tz: 262, d: 450, az: -62, el: 22, fov: 30, shift: 120, dof: 8 }` (à `az` −40 les deux tas ne tiennent pas côte à côte).
- sous la neige : `{ tx: -1500, ty: 60, tz: 0, d: 300, az: -100, el: -30, fov: 40, shift: 100, dof: 0 }`.

## Pour les actes
- La gerbe coule toute seule (τ·0,25/s) ; `fan` la replie (plus courte, plus basse, plus mince), jamais plus lente.
- `ice` 0 → 0,15 OUVRE la goutte héros (un huitième retiré) : l'ouvrir sur le mot. `ice` 0,5 : coque et cœur ; 1 : toute blanche.
- Compagnes : 23 gouttes volent avec la goutte héros (de près seulement) ; elles s'effacent quand `beads` monte.
- Billes : rang sous la goutte (−16 cm), le long de +x ; la n° 0 (à gauche) part en filets vers le haut entre `beads` 0,5 et 0,66 ; les sept autres blanchissent de 0,62 à 0,98, de gauche à droite. Elles apparaissent une à une de 0 à 0,42.
- `splash` : 0 → 0,8 la goutte (sombre, reflet signal) tombe de sous la gerbe (u 0,5) ; 0,8 elle s'écrase ; 0,8 → 1 la tache s'étale, l'anneau court, quatorze gouttelettes signal retombent autour (elles restent).
- `piles` : les deux tas se remplissent du bas vers le haut (chaque grain tombe de 14 cm).

## Pas encore au niveau
- Candidate (d) (contre-jour, longue focale) : voilée par la neige qui tombe (100 % éclairé, rien ne se lit) ; si elle est choisie, sortir la caméra de l'axe de la retombée (az −120, ou plus haut).
- `frozen` 0,3 en plan large : une brume grise rosée, la pluie signal se lit mal à 34 m ; elle se lit de près (`VIEW.under` à `frozen` 0 : pluie rouge nette).
- Germes des nucléateurs (`nucl`) : pas vérifiés à part, couverts par les jets de `model.js` dans `VIEW.nucl`.

## À changer ailleurs
- `world.js`, `VIEW.drop` : `d: 180, … shift: 60` → `d: 90` (le reste identique).
- `world.js`, `VIEW.piles` : `piles: { ...P, ...CLOSE, tx: PILES.at[0], ty: PILES.at[1] + 11, tz: PILES.at[2] + 2, d: 450, az: -62, el: 22, fov: 30, shift: 120 },`

Images lues : 9.
