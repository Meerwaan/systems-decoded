# 063 — ce que les décors ont changé (à lire avant d'écrire un acte)

- Image 0 choisie : **A** (POSE0 inchangé, 61 % éclairé ; planche .cache/planches/063/image0.jpg). La capuche et l'écran passent sous le titre-choc : le titre reste lisible.
- `world.js` VIEW recollé : `hookWide` (pièces posées dans le cadre), `empty` (auvent au milieu, plus de barre blanche), `till` (NON vérifiée : à tirer), `whole`, `exploded`, `bundle`, `ctrl`, `core`, `section` (la coupe est dans le coin taché −x −y, plus au bord +x).
- Façade : `burst` 0 → 0,08 la façade se fend, à 0,08 tout part ; vers 0,5 tout est posé. Suggestion acte 1 : `st(0, 1.8, { burst: 0.4, flash: 0.2, smoke: 0.7 }, "sine.out")` (pas `power2.out` sur 1,2 s : plaques trop floues à l'image 0).
- Station : `flash` passe désormais à la station (fumée et trottoir prennent sa lumière). La main du caissier part à 85 cm de ta paume (`A.cashier`). Pose `trace` : `{ tx: -260, ty: 110, tz: -230, d: 420, az: -34, el: 34, fov: 34 }` (reculer d ≈ 600 pour voir paume ET coffre).
- Cassette : le flanc qui tombe à l'éclaté est −x (côté caméra), pas +x. Éclaté sombre (11 % éclairé) : plan de milieu d'acte. Le `jet` se voit à peine dans le coffre : c'est le front d'`ink` qui porte le climax. Pose accident (`drip`, banc) : `{ ...P, ...CLOSE, tx: 0, ty: 7, tz: -6, d: 80, az: -55, el: 12, fov: 30, shift: 80 }`. Billet (tache) : d 50, `shift: -60`.
- Une bande blanche laiteuse en haut du cadre sur `VIEW.climax` / `VIEW.slot` (verre du coffre ?) : l'acte qui les tire vérifie et le signale.
- Contraste `header > nav` à 46,95 s : à surveiller dans l'acte 2b / 3 (flash ou verre derrière la barre d'actes).
