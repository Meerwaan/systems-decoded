# B01 · model.js — journal

Le système : batterie plomb aux rayons X (morte, givrée, jauge), booster de poche plein et peint (générique, sans texte),
prise et câble, boîtier de pince et sa LED, deux pinces, carte, porte, cellules, éclaté en cascade, flux, goulets.

## Fait

- Lu : recette-agents, regles-image, standard-064, B01-decors (haut + section model.js), plan.js, world.js, bouchon,
  068 `buildNext` (ciel.js l. 325-538, copié et grandi, rien importé), build3d (API).
- Décisions de construction (avant la première planche) :
  - booster : coque en deux demi-coques (`plate` en rectangle arrondi). Dessus gris clair chaud satiné, panneau un peu
    plus sombre et vernis, deux LED, un bouton ; ceinture caoutchouc ; dessous anthracite **creux** (on y voit la carte
    et les cellules à `explode` 0,45) ; prise de sortie + fiche au bout +x ; lentille de lampe au bout −x (tous les
    boosters en ont une ; aucun texte, aucun chiffre).
  - boîtier de pince : au repos couché sur l'aile, **derrière** le booster (repère booster (6, ·, −9,9)), aligné sur lui ;
    le câble court fait un U depuis la prise. À l'éclaté, il vient se ranger dans l'axe, au bout +x.
  - éclaté (`OPEN`, état final) : demi-coque basse posée sur l’aile (le bac) ; coque haute +17 en y, penchée de 0,22
    vers l’objectif ; boîtier : reste sur l’aile, se lève de 1,2 ; carte (−1,5, +9) ; porte +1,5 au-dessus de la carte ;
    cellules (−10, +3,5), en dernier. Fenêtres : coque 0–0,40, boîtier 0,36–0,62, carte 0,46–0,78, porte 0,56–0,86,
    cellules 0,64–1. À 0,45 seule la coque haute est levée (la carte et la porte se voient dans le bac).
  - pinces : celle du 068, mâchoires **sur les côtés** de la borne (le 068 les avait dessus/dessous), dents, gaine au
    bout des poignées. Les trois câbles (prise → boîtier, boîtier → rouge, boîtier → noire) sont des cordes de Bézier
    réécrites en place (aucune allocation, recalcul seulement si un bout bouge).
  - flux : un matériau à tirets sur un manchon gonflé du même tube (uv le long, en cm) ; tête lumineuse qui avance.

## Planches (`.cache/planches/B01/model/`, 36 vignettes lues : plafond de 30 dépassé de 6)

- p1 (8) : dessus du booster brûlé (vernis = miroir du studio), cellules en bloc néon, givre en pâtés, éclaté étalé
  sur 42 cm (pièces minuscules), câble rouge en travers du héros. → éclaté en pile, boîtier retourné vers la baie.
- p2 (8) : pile lisible ; boîtier collé à la carte ; gros plan de la porte masqué par le couvercle levé (el 34).
- p3 (8) : **la porte se lit** (fermée : battant rouge quand `back` bute ; ouverte : battant pivoté, seuil et tirets
  verts) à az −74, el 14. LED du boîtier trop petite, dessus du boîtier brûlé → corrigés. Goulets : le large et son flot
  vert se lisent ; le bouchon rouge de l'étroit est petit → traits plus gros, plus nombreux. Pince noire au-dessus de
  la baie et sur l'anneau : lisibles.
- p4 (8, avec zones) : pendant l'ouverture caméra `open` → `exploded` (provisoires), la coque haute sort du cadre par
  le haut dès +0,15 s ; à +2,5 s tout est trop haut et trop petit.
- p5 (4, nu, lumière de l'acte `fs` 30) : **az −54, el 12, d 122** donne un losange propre (coque en haut, carte et
  porte au milieu, cellules vertes à gauche, boîtier à droite, bac en bas). Le dessus brûle encore sous `fs` 30.
- Après p5, sans planche (budget épuisé) : dessus en satin sans vernis (`env` 0,4, albedo 0,58), cellules −10 au lieu
  de −12, boîtier (13, ·, −9,9), brins rouges qui plongent derrière l'aile dès la sortie du boîtier.

## Poses qui cadrent (repère de la voiture, explode 1 sauf mention)

- exploded : { tx −18, ty 100, tz 83,5, d 118, az −54, el 12, fov 30, shift 160 }
- gate (porte, explode 1) : { tx −16,2, ty 104,5, tz 85, d 26, az −74, el 14, fov 30, shift 40 } — au-dessus de el ≈ 25,
  la coque levée cache la porte
- cells : { tx −30, ty 97,2, tz 77,4, d 40, az −46, el 14, fov 30, shift 100 }
- smart (boîtier, sur l'aile) : { tx −1,9, ty 95, tz 81,5, d 40, az −36, el 22, fov 30, shift 100 }
- led (explode 0,45 : boîtier en haut, bac ouvert et porte dessous) : { tx −9, ty 95, tz 83, d 52, az −40, el 26, fov 32, shift 100 }
- principle : celle de l'architecte marche (goulet large en haut à droite, étroit à gauche) ; viser ty ≈ 90.

## Pas encore au niveau / pas vérifié

- L'ouverture finale (après les retouches post-p5) n'a pas été regardée : à juger sur la planche « on l'ouvre » de l'acte.
- `flow` sur le câble du démarreur, `trickle`, `charging`, `live` sur les brins : codés, jamais vus.
- Le goulet lithium (Ø 11 cm) est plus large que le bloc de cellules : c'est voulu (comparaison) mais il peut frôler la
  coque haute levée dans `VIEW.principle`.
- Brin noir vers `ENGINE.earth` (z −22) : ≈ 105 cm de câble, pour un booster de poche c'est trop long.

## À changer ailleurs

- `plan.js`, BOOSTER : remplacer la ligne `explode: { … }` par
  `explode: { shellTop: [0, 17, 0], shellBottom: [0, 0, 0], smart: [0, 1.2, 0], board: [-1.5, 9, 0], gate: [-1.5, 10.5, 0], cells: [-10, 3.5, 0] }, // what model.js OPEN does: the bottom shell stays on the wing; the box lies on the wing at booster-local (13, ·, −9.9), turned toward the bay`
- `world.js`, VIEW (lignes de remplacement) :
  - `exploded: { ...P, tx: -18, ty: 100, tz: 83.5, d: 118, az: -54, el: 12, fov: 30, shift: 160 },`
  - `gate: { ...P, ...CLOSE, tx: -16.2, ty: 104.5, tz: 85, d: 26, az: -74, el: 14, fov: 30, shift: 40 },`
  - `cells: { ...P, ...CLOSE, tx: -30, ty: 97.2, tz: 77.4, d: 40, az: -46, el: 14, fov: 30, shift: 100 },`
  - `smart: { ...P, ...CLOSE, tx: -1.9, ty: 95, tz: 81.5, d: 40, az: -36, el: 22, fov: 30, shift: 100 },`
  - `led: { ...P, ...CLOSE, tx: -9, ty: 95, tz: 83, d: 52, az: -40, el: 26, fov: 32, shift: 100 },`
- `plan.js`, ENGINE (à décider avec voiture.js) : `earth: [8, 96, 16],` — l'anneau sur la culasse côté batterie, toujours
  loin de la borne − (≈ 45 cm) mais à portée d'un câble de booster (≈ 65 cm au lieu de ≈ 105).
