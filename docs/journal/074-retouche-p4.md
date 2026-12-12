# 074 — Retouche passe 4 (13/12) : l'éclaté et le climax

Liste fermée : (a) éclaté 17,2 / 17,85 ; (b) climax 43,9. Fichiers touchés : `src/levevitre.js`, `src/world.js`,
`src/acte2.js` (cascade de l'ouverture), `src/acte3.js` (coupe et pose du climax), `src/habitacle.js` (main et trait
du climax). Planches dans `.cache/planches/074/` : `p4-a1` … `p4-a9`, `p4-b1` … `p4-b4`, `p4-verif`, livrable
`porte-064-v3.jpg` (064 dessus, 074 dessous : `look --at 0.04,16.0,17.2,17.85,30.5,43.9 --no-zones --cols 6` →
`porte-074-v3.jpg`, puis `ffmpeg … scale=1620:-2, vstack` sous `docs/standard/064-planche.jpg`, comme v2). 16 images lues.

## Retouche du 13/12 — passe 4

### (a) Éclaté
- **Plan moyen, pièces à 15 %** → `VIEW.exploded` / `explodedClose` refaites : gros plan de trois quarts bas
  (`T(57.5, 72, 40)`, d 77 → 72, az −130 → −134, el −15 → −14, fov 36, shift 150, CLOSE, drift 0). L'entraînement
  (tambour + câble, roue, vis, carcasse, capot) fait ≈ 95 % de la largeur à 17,85. → vérifié 17,2 · 17,85 (`p4-a9`, `porte-064-v3`).
- **La cascade finie en 0,3 s** → `levevitre.js` `XSTEP` 0,107 (0,15 s par pièce sur `explode` 1,4 s), `XSPAN` 0,7
  (0,98 s), power2.out : à 17,85 le tambour sort encore ; 17,2 et 17,85 sont deux images différentes.
- **Pièces petites et devant le panneau clair** → `XP` : sorties de 17 cm vers la caméra, montées de 12, écarts serrés
  sur l'axe (u : capot −10, moteur −14, roue −19, tambour −25 ; l'ensemble glisse de −18 cm le long de la porte pour avoir
  le trou d'accès sombre derrière lui, plus le panneau blanc).
- **Calculateur lisible** → `setPartOpacity(parts.ecu, 1 − aC)` et le fil moteur → calculateur suit (opacité) : ils
  s'effacent quand le capot part (le premier) et reviennent quand il rentre (le dernier). Seul le capteur Hall reste,
  dans la coupelle (carte éclaircie 0x56605b).
- **Dent et filet illisibles** → roue 36 → 22 dents plus profondes ; vis pas 0,5 → 0,75, filet 0,24 → 0,3.
- **Métal plat** → la carcasse et le filet prennent leur poli (métal 0,75, rugosité 0,30, env 1,2) seulement pendant
  l'éclaté (suivent `aM`).
- **Lumière** → `world.js` apply : pendant l'éclaté (`explode` monte, `strip` 1, `slot` 1 : `xL`), la clé tombe à 28 %,
  le ciel à 40 %, le fill à 0, le rim vire chaud (0xffb070) et monte à 4,0 ; `acte2.js` : `sun` 1 → 0,15 et `cabin`
  0,55 → 0,35 sur « ouvre » (0,45 s), rendus à 1 / 0,55 dans le remontage (même tween que `explode` 0).
- **Forme claire en bas** → la caméra basse la fait descendre sous les sous-titres et elle passe au gris sombre ; elle
  reste dans le cinquième bas (c'est le bas du panneau intérieur, `portiere.js`, hors liste).
- Coupe 16,62 propre (16,60 / 16,64), remontage lisible à 18,7 · 19,2 (`p4-verif`).

### (b) Climax
- **Poignet en tube orange** → `acte3.js` : la coupe `reponse − 0,12` va sur la main de l'image 0, accrochée sur la
  glace de la porte arrière (slot 1, `hand` 1, `handAt` 0, `pinch` 0,7, `kid` 0, `strip` 0, `card` 1, glace à
  `glassAt(PINCH_LOW)`). `VIEW.climax` = POSE0 déplacée sur la porte arrière (`T(76, 127, 46)`, d 45, az −30, el −6,
  fov 33, shift −150) : même point de vue, même soleil derrière, plus serré (doigts ≈ 65 % de la largeur).
- **Mouvement** → poussée lente d 45 → 43 jusqu'à « inverse », puis la glace descend de 11 cm (`glassAt(PINCH_LOW − 11)`,
  « Écart » 11 cm cohérent) et la caméra la suit un peu (d 41, ty 124,5). Le doigt se détend (`pinch` 0) à `inverse + 0,08`.
- **La main suit la glace** → `habitacle.js` : à la porte arrière la main reste où elle a été serrée (`e` fixe), la
  glace descend sous elle (la porte avant et l'image 0 ne changent pas : 72 % éclairé à 0,04).
- **Le vert** → `glintYou` (son matériau) vire veille à la porte arrière avec `litMotor` (passé à `HP.lit`), allumé à
  `toverdict − 0,55` sur 0,4 s : à l'arrêt de la glace, sur son bord. → vérifié 45,0 · 45,75 (`p4-b4`).
- Coupes 41,77 → 41,80 et 45,8 propres (`p4-verif`).

## Grille 064 (points 1, 2, 6, 7)
- Éclaté : 1 ✓ (l'entraînement seul, plein, ≈ 95 %) · 2 ✓ (une source chaude derrière, fond sombre) · 6 ✓ (cascade sur
  l'axe, deux images différentes) · 7 ≈ (lisible, mais moins graphique que le collectif du 064 : rails clairs qui
  traversent, bas de panneau gris).
- Climax : 1 ✓ (la main de l'image 0) · 2 ✓ (même soleil, contre-jour) · 6 ✓ (la glace qui descend, seule) · 7 ≈ (rime
  avec 0,04 ; la main reste « mannequin » brun-rouge, la paume en masse sombre à gauche).

## Reste à voir au brouillon
- 17,2 : le fantôme du calculateur qui s'efface près du capot (0,3 s).
- 19,2 : le remontage passe de el −14 à el 14 (`VIEW.motor`) en 1,6 s : à regarder en mouvement.
- 41,77 (`climaxSun`, hors liste) : le dos de l'enfant tient encore le tiers gauche.
- 45,75 : le trait vert finit derrière les sous-titres.

## À changer ailleurs
- `portiere.js` (hors liste) : `FILLU.uFill` constant 1,8 éclaire le panneau intérieur nu ; pendant l'éclaté, le
  baisser avec `explode` (comme `uRake`) assombrirait le bas du cadre :
  `FILLU.uRake.value = 2.4 * au * clamp01(p.sun) * (1 - 0.35 * smooth(0, 0.2, p.explode));` → ajouter
  `FILLU.uFill.value = 1.8 * (1 - 0.6 * smooth(0, 0.3, p.explode));`.
- `acte3.js` `climaxSun` (hors liste b) : le dos de l'enfant sur le tiers gauche à 41,77.

## Retouche du 13/12 (brouillon)
Voir `docs/journal/074-retouche-brouillon.md` (défaut → correction → vérifié à).
