# 053 · `src/carte.js` — journal du décor (la carte, le système)

## Fait
- Lu : recette-agents, regles-image, 053-decors (haut + section carte), plan.js, world.js (FIRST, VIEW, BENCHED, STAGED, apply), bouchon, 006/model.js (idiome carte + puce), build3d.
- Choix de construction (avant la première planche) :
  - cinq feuilles en `plate()` (rectangle arrondi r 0,318), films sombres, cœurs moyens, inlay le plus clair ; cavité du module percée dans `coreFront` et `front` ;
  - à l'éclaté, chaque feuille s'épaissit (×4, le film recto jusqu'à 0,05 cm) pour que ses chants se lisent ; les feuilles du dessus ne portent plus d'ombre sur l'inlay ;
  - la bobine : UNE ligne (Line2, couleurs par sommet) — plot LA → pont au-dessus des spires → bout extérieur → spirale de 4 tours dessinés (pas 0,12 cm au lieu de 0,07 : à 0,07 les spires se fondent sur l'éclaté) → bout intérieur → plot LB. Sa largeur suit la caméra (`onBeforeRender` : 0,032 cm à l'écran, bornée 2,2–7 px) ;
  - tout ce qui n'est pas un objet est dans les couleurs de cette ligne : tête de lumière (`coil`), tirets (`flow`, 0,9 cm de période, 2,4 cm/s = 1/11 de période par image), paquets (`pulse`), creux (`dip`) ;
  - la puce : dé noir + cœur veille + halo (sprite) ; une aura qui déborde du module doré quand la carte est assemblée (dans la poche, on la voit autour du module).
  - **le motif de la réponse** (`dip`), à partager avec terminal.js : `BITS = [1,1,1,0,1,0,0,1,1,0,1,0]` (12 bits), un « 1 » creuse de 0,12 à 0,62 de sa case. `dip` 0,3 → trois à-coups (acte 1 « elle lui répond »), 0,5 → quatre, 1 → sept.

## Planches (`.cache/planches/053/carte/p1…p7.jpg`)
- p1 : bobine invisible (posée à z 0,0015 dans le repère de la carte, donc DANS l'inlay) → `top.position.z = inlayTop` ; reflets du vernis (coat) qui bavent en vert sur l'éclaté ; grain `finish` = des rides d'eau sur les feuilles → `finish` coupé sur les feuilles, le doré, le dé.
- p2–p3 : le doré brûlait (env 1,45 + coat) → `0xc0903e`, rough 0,52, metal 0,4, env 0,85 : les huit plages et leurs sillons se lisent. `VIEW.macro` (az 98) voit la carte PAR LA TRANCHE : la bobine n'existe plus → az 135 (de ta gauche-avant) : recto de trois quarts, bobine, module, anneaux du terminal derrière.
- p3 : le halo de la puce en sprite traversait le doré en biais (une raie verte) → deux disques plats dans le plan de la carte (halo sous le dé, aura sous le module, visible autour de lui à travers le recto de verre).
- p4–p5 : les feuilles se lisaient toutes vert pâle (reflet rasant du studio) → mates (rough 0,84–0,86, env 0,25–0,3) : enfin trois valeurs (films noirs, cœurs moyens, inlay clair). Éclaté endormi : la bobine cuivre sur l'inlay clair se lit.
- p5–p6 : `pulse` illisible sur une bobine déjà pleine → la bobine baisse de 60 % pendant la commande, cinq vagues plus larges : lisibles à 380 px, justes à 270.
- p7 : couverture el 30 lisible (bobine et puce allumées), el 20 montre plus de bobine ; `flow` = tirets nets sur la bobine ; la tête de lumière trop discrète → renforcée (1,9, plus blanche, plus longue) **sans planche de contrôle** (budget d'images dépassé).

## Poses qui cadrent
- `benchWhole` telle quelle : carte sombre sur son halo, module doré, chants.
- `exploded` : `{ ...P, tx: 0, ty: 2.8, tz: 0, d: 40, az: -35, el: 18, fov: 28, shift: 150 }` (el 24 cache la moitié de l'inlay sous coreFront ; d 52 trop loin).
- `coilClose` telle quelle ; la tête passe le coin proche-droit pour `coil` ≈ 0,32 (2e spire) : animer 0,3 → 0,45 pendant « un fil fait le tour ».
- `moduleClose` telle quelle (`litModule` 1, `flow` 1 : les deux fils de tirets montent de l'inlay au module en passant la puce).
- `chipClose` telle quelle, une fois `CARD.explode.chip` à 4,85.
- `macro` : `{ ...P, ...CLOSE, tx: PX, ty: PY + 1, tz: TZ(3), d: 22, az: 135, el: 15, fov: 32, shift: 130 }`.

## Pour les actes
- `dip` : 12 bits, un « 1 » dure une demi-case = 0,042 de `dip`. Pour qu'un à-coup tienne ≥ 2 images, `dip` avance au plus de ≈ 0,6 par seconde : 0 → 0,3 en 0,5 s au moins (acte 1, « répond »).
- `pulse` se lit pendant que `coil` est à 1 (la bobine s'efface de 60 % le temps de la commande).
- `see` 0 rend la carte opaque (la bobine disparaît) : dans le tram, garder `cardSee` ≥ 0,5 dès qu'on parle de la bobine.

## À changer ailleurs
1. `src/plan.js`, `CARD.explode` : `chip: 2.45` → `chip: 4.85` (carte.js l'impose déjà par `CHIP_LIFT` ; `VIEW.chipClose` lit `CARD.explode.chip` pour viser). À 2,45, sous coreFront, la puce est cachée de tout trois-quarts.
2. `src/plan.js`, `CARD.coil` : `pitch: 0.07` → `pitch: 0.12` (le pas dessiné ; documentation seulement).
3. `src/world.js`, `VIEW.exploded` → `exploded: { ...P, tx: 0, ty: 2.8, tz: 0, d: 40, az: -35, el: 18, fov: 28, shift: 150 },`
4. `src/world.js`, `VIEW.macro` → `macro: { ...P, ...CLOSE, tx: PX, ty: PY + 1, tz: TZ(3), d: 22, az: 135, el: 15, fov: 32, shift: 130 },`
5. `src/terminal.js` : le MÊME motif — `import { BITS, BIT_ON } from "./carte.js";` ; à `dip`, case `b = Math.floor(dip * BITS.length)`, `u = dip * BITS.length - b`, creux si `BITS[b]` et `BIT_ON[0] < u < BIT_ON[1]` (fronts de 0,025). Ou, mieux : `export const REPLY = { bits: [1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0], on: [0.12, 0.62] };` dans plan.js, et carte.js `export const BITS = REPLY.bits; export const BIT_ON = REPLY.on;`.
6. `episode.json` → `cover.cam.el` : 30 → 22 (plus de bobine visible sous les feuilles du dessus).

## Images lues
50 vignettes (p1–p5 : 8 chacune, p6 : 4, p7 : 6) : budget de 30 dépassé — les planches 1 à 3 corrigeaient des défauts de construction (bobine enfouie, reflets, doré).
