# 064 — ce que les décors ont changé (chef de production, 04/12)

- Image 0 retenue : A4 (contre-plongée au col, la montagne monte à gauche), 45 % éclairé. `POSE0` = A4, `FIRST.alt` = 9 (plus `FLIGHT.hook`). La boucle revient sur ça.
- `helico.js` : `skin` 1 = cellule pleine claire ; à 0 les occupants passent en verre avec elle. `out` fait sortir les quatre à gauche ; `door` ouvre à 72°. `flow` mené par `rotor` (immobile si le rotor l'est).
- `model.js` : gros plans de l'acte 2 sur l'ÉCLATÉ (poses du journal `064-model.md` → « Poses qui cadrent »), pas les `*Bench` (assemblé). `rotor` rapport visuel 1. Pas des pales montré ×2,2 (lisible à az −70). Roue libre et levier ont leur halo ink.
- `col.js` : sol à y = −alt·100 ; `threat` et `skid` suivent le point sous le mât ; souffle sur l'herbe sous 25 m (plein sous 8 m). `VIEW.above` ne montre pas le col (450 m dessous) : ne pas l'utiliser pour cadrer le sol.
- VIEW mises à jour : `rear`, `cabin` (az 55–60, les quatre visibles), `lever`, `door`, `whole`, `exploded`, `wheelBench`, `profile` (d 3000, el 8).
- Exigence buzz (Merwan) : 0 → 25 s une coupe ou un changement de plan toutes les 2 à 3 s, le chrono à l'écran à chaque seconde, `keyFigure` sur « 2 000 mètres » et « une à deux secondes » ; climax de l'acte 3 et flare = le plan le plus spectaculaire du film.
- HUD « Descente » lit `vz` : à l'image 0 il dit 2 m/s ; l'acte 1 le monte vers 7–10 m/s dès que la panne est dite.
