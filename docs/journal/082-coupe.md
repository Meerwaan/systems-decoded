# 082 · coupe.js — journal

- 21/12, 22 h : première écriture complète (pied à eau peint, écorce, bois ouvert, coupe, filets, branche-héros propre au fichier, aiguilles plates, vapeur, bec d'arrosoir). Planches : `.cache/planches/082/coupe/`.
- Écorce : trois essais (mur de pierres → camouflage → écailles). Branche : longues aiguilles serrées = feuille de fougère ; aiguilles courtes sur brindilles espacées = sapin. Aiguille : épaule longue et épaisseur forte = cosse de haricot ; lame mince à bords parallèles = aiguille.
- La branche-héros est dessinée ici (`buildBranche`), plus avec `buildRameau()` / `fir()` : de près il faut de vraies aiguilles et une tige ouverte. `sapin.js` peut garder ses exports.
- Coupe en place (`section`) : la rondelle reste entière sous le bois ouvert ; c'est elle qui montre le bouchage, vue de el 28 à 34.
- Planches : `ouverture.jpg` (la cascade), `g1.jpg` (les quatre organes, pied, aiguilles), `f1.jpg` (la cassure).

## Nombres
- `explode` : vis qui reculent (0,20), tronc (0,32), moitié avant (0,46), coupe (0,56), branche (0,44), aiguille (0,60). `section` : pied et tronc ouverts en place, branche cachée. `water` : niveau ; avec `mark` 1, le bec d'arrosoir entre à 0,10-0,20, verse, remonte à 0,86-0,95.
- `sap` : 0-0,6 bois, 0,6-0,8 branche, 0,8-1 aiguille. `hiX` : l'organe garde sa lumière, les autres perdent la moitié ; `hiCut` allume l'anneau et ses pores. `clog` : voile gris du bord au centre.
- `test` 0 : `heat` (nappe à gauche), `steam`, `ember`. `test` 1 : `bend`, `snap` (fibres, quatre éclats). En `test` 1 les aiguilles s'écartent (y 11 et −10).

## À changer ailleurs
`src/plan.js`, PIECES (mon fichier applique déjà ces valeurs par `GO` ; à reporter pour la lecture, sans effet sur l'image) :
- trunk `by: [0, 32.5, 0]` · front `by: [-22.5, 1, 13]` · slice `by: [0, 23, 6], tilt: 1.08` (grossit à 1,85) · bough `by: [9, -5, 8]` · needle `by: [-3, -2.6, 4], grow: 13, turn: -1.38`.

`src/world.js`, VIEW (nécessaire : les poses d'origine visent les bouchons) :
- `exploded: { ...P, tx: 9.5, ty: 36, tz: 4, d: 250, az: -20, el: 8, shift: 170 },`
- `wood: aim([0, 53, 2], [-34, 50, 96], { ...CLOSE, shift: 70 }),`
- `bough: aim([21, 50, 14], [-4, 62, 112], { ...CLOSE, shift: 110 }),`
- `needle: aim([33, 36, 20], [8, 46, 112], { ...CLOSE, shift: 90 }),`
- `cut: aim([0, 28.5, 6], [-20, 52, 64], { ...CLOSE, shift: 80 }),`
- `fin.js`, phrase « sa coupe se bouche » : `el` 28 à 34 (à 20 la rondelle est trop rasante). `acte2.js` : la fin du chemin sur `wood` écrit `ty: 66` en dur → `ty: 56`.
