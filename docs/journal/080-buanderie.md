# 080 · buanderie.js — journal (21/12/2026)

## Construit
- Machine 60 × 85 émaillée (tôles, rainures, plinthe et trappe, tiroir, bouton, écran éteint, voyant), hublot : bague satinée, jonc chromé, verre bombé, poignée sur deux pieds, charnières, soufflet, tambour perforé, trois aubes.
- **Le linge est une seule nappe** calculée dans le shader (épaisseur sur θ × profondeur) : traînées à `spin` 1, vêtements plissés vers 0,3, tas en bas à 0. Aucun changement d'objet entre flou et net.
- Pièce : carrelage en damier 20 cm avec reflet calculé de la machine et du hublot, faïence jusqu'à 112 cm, mur peint qui s'assombrit derrière l'en-tête, porte entrouverte sur un couloir.
- Demandés par la consigne, donc **à ne pas refaire par le décorateur** : panier de linge (73, 13), étagère basse (105, −16) avec serviettes et bidon sans étiquette. Restent à lui : tuyaux, chaussures, torchon, interrupteur.

## Raté, et pourquoi
- Hublot à moitié bouché : `ExtrudeGeometry` avec biseau remplit les trous si un point du contour est doublé ou si l'arrondi est plus petit que le biseau (`rect`, `ringHole`).
- Sol brûlé en blanc : le contre-jour du kit se reflétait en rasant. Reflet direct du sol réduit à 12 %.
- Bas du hublot voilé : le faisceau partait de l'intérieur et brûlait la bague. Il part juste devant le verre.

## Écarts à plan.js
- Bouton en x −3,4 au lieu de −17 (place du tiroir). Écran centré en x 9,8. Voyant à (19,4 ; 78,05).
- Porte du couloir dans le mur du fond (x 138–206) et mur de droite à x 215 : à x 150, aucune pose ne la montrait.

## Lumière : ce que world.js garde
Vu bon avec les valeurs actuelles de `apply` : clé 1,5 (2,2 en `seat`), hémisphère 0,2 × `place`, appoint 0,15 × `place`, contre-jour 0xffe6cc à 0,7. Ne rien monter.

## Poses
`POSE0`, `scene`, `whole`, `lock`, `plug`, `exploded`, `profile` de world.js cadrent telles quelles.

## À changer ailleurs
1. `world.js`, `VIEW.open` : à az −30 l'ouverture de la porte ne se voit pas. Mettre
   `open: { ...P, ...T(14, 46, 40), d: 150, az: 60, el: 9, fov: 42 },`
   (vu : la porte s'écarte nettement ; l'enfant, à gauche, est coupé par le bord : décaler `KID.wait` ou la pose).
2. Climax (acte 3) : avec `STAGED.kid` 1, les mains de l'enfant sur la poignée passent en gros plan à gauche. Mettre `kid: 0` dans `SECTION`.
3. `plan.js`, pour mémoire : `PANEL.knob` → `[-3.4, 78.05, 30.8]`.

## Planches
`.cache/planches/080/buanderie/` : p1 à p9, 39 vignettes, plus celle du 064 (budget 30 dépassé).
Dernier réglage (faisceau sans décroissance, 10) revu sur p9.
