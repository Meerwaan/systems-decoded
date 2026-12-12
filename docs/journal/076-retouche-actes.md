# 076 · Retouche des actes avant le brouillon (13/12)

Retoucheur, liste fermée du chef (relecture r1–r5). Lu : journaux acte1, acte2, acte2b, acte3, retouches du 13/12 de mitigeur et douche ; les quatre actes ; mitigeur.js (matières, coupe, `update`), douche.js (mur aux rayons X, jet, paroi). Planches : `.cache/planches/076/retouche-actes/` (avant, b1–b4, v1–v3). `npm run check -- 076` passe (deux ⚠ déjà connus : bord du canvas, « TON BALLON » 5,5 s).

## Retouche du 13/12

### src/acte1.js (5 : le calcaire, 9,28 → 10,1)
- Le calcaire faisait un rouleau blanc lisse → **mitigeur.js** : `crust()` fait des plaques (trois sinus basse fréquence autour de la pièce et le long d'elle, des grumeaux plus épais dedans) et le métal nu entre elles (la croûte rentre sous la surface) ; `calcMat` 0xebe8e0 → 0xc6bea9, grège mat. Sur le tiroir et sur la face des deux sièges. Vérifié à 9,6 (b1, v1) : une croûte gris-beige irrégulière, le laiton entre les plaques.
- Secondaire, l'éclat blanc près du poignet (5,4 → 8,3) : **non corrigé**. C'est le chrome de la barre qui renvoie la fenêtre (l'image du panorama), pas le soleil (`sun` 0,5 ne le change pas, b3) ; il reste entre az 42 et 62 (b1 : az 54). Le chasser = baisser le reflet de tous les chromes du film (`tame` dans mitigeur.js), hors de cette liste.

### src/acte2.js (6 : le bord haut de la barre, 26,4 → 27,6)
- La bande blanc-jaune brûlée était la face coupée de la barre, en laiton pâle (`capBrass`) sous la lampe de la coupelle → **mitigeur.js** : la barre et la manette ont leur propre face coupée, `capChrome` (acier poli froid 0xa4abb2, dompté par `tame`) ; l'alésage passe de bronze 0x3a2c1c à acier sombre 0x23262a. Vérifié à 27,0 (b1, v1) : une bande grise de chrome, plus rien de brûlé. `st(t.explode, 2.15, { explode: 1 }, "none")` intact.

### src/acte2b.js (1 : le principe 28,8 → 32,8 ; 4 : le mur 38,4 → 39,99)
- 1 · Trop loin (coupelle ≈ 20 px) → `PRINCIPE` `{ tx 148,8, d 38, az 30, el 15, shift −40 }`, `PRINCIPE2` `{ tx 149, d 34, az 27, el 13 }` : la coupelle et le piston ≈ 40–45 % de la largeur, à y ≈ 950–1100 sous le ×20 ; la boule chromée et la face coupée grise de la barre autour (deux métaux : la barre froide, la cartouche en laiton chaud, grâce à `capChrome`) ; la cire qui gonfle reste le seul mouvement fort. `chip-cire` sort à « dix » − 0,15 (29,58 → 30,25) : il ne partage plus la zone haute avec le ×20 (sa place est celle de l'acte 3, 60 / −250 de la coupelle, au-dessus de la barre). Vérifié à 29,9 · 30,0 · 31,3 · 31,5 · 28,4 · 33,4 (b1, v1, v2).
- `SHIFT ×3` **non appliqué** : le jeu au repos entre tiroir et siège chaud est 0,6 cm = `travel × 2` exactement (`hotGap = 0.6 − d`) ; à ×3 le tiroir entre de 0,3 cm dans le siège à `spool` 1 (le claquement de 46,75), se ferme dès 0,67, et le « décale » (0,85) fermerait déjà le chaud. Le piston se lit par le cadre plus serré.
- 4 · Les filets du jet devant les colonnes, et une « colonne froide verte » qui était le chant vert de la paroi (8 mm, toute la hauteur) → **douche.js** : avec `xwall`, le jet recule (`uAmount × (1 − 0,6 xw)`) et le chant de la paroi s'efface (opacité 0,85 → 0,17). Vérifié à 39,3 (v1).

### src/acte3.js (2 : climax serré ; 3 : climax large ; 4 : le mur 39,99 → 41,98)
- 2 · `CL1` `{ tx 149, d 33, az 28, el 15, shift −40 }` → `CL2` `{ tx 149,4, d 31, az 27 }` → `CL3` `{ tx 151, d 29, az 25, el 16 }` : plus serré que le principe, coupelle + piston ≈ 45 %, puis le tiroir et le siège chaud pour le claquement. Vérifié à 44,2 · 45,0 · 43,4 et au claquement 46,72 / 46,75 / 46,79 (le tiroir frappe, l'anneau veille du siège, `chip-tiroir`) (b1, v1, v2, v3).
- 3 · `WIDE` `{ tx 149, ty 112, tz −44, d 118, az 42, el 10, fov 40, shift −20 }` → `WIDE2` `{ d 108, az 43 }` : un peu plus haut, la fenêtre sort du cadre (plus de tache brûlée), la barre chromée en diagonale et sa manette à l'anneau veille (x ≈ 875, hors des boutons), la main à gauche sous le jet ; les filets lisibles autour des doigts à 47,3–47,7, cassés en gouttes à 47,95, la main dans le cadre à 48,55. az 42 : hors de 30–38. Vérifié (b2, b3, b4, v3). La sortie ne change pas : fin.js coupe à 48,82 sur sa propre pose.
- 4 · À « Zéro » la colonne froide restait pleine → **douche.js** : le cœur de la colonne froide au-dessus du té s'éteint avec `cold` (`uAmt × (0,06 + 0,94 smooth(0,02 ; 0,25 ; cold))`) : il reste le tube de verre vide ; le chant vert de la paroi s'efface (ci-dessus). Vérifié à 40,2 · 40,35 · 41,0 (v1, v2, v3).

## À voir sur le prochain brouillon
- 47,25 → 48,82 : un reflet blanc ponctuel sur le bout gauche de la barre, près des doigts (le même qu'en 5,4 → 8,3) ; petit, mais c'est le plus clair du cadre.
- 10,2 → 13,5 (acte 1, mur) : le jet y est aussi atténué de 60 % et le chant de la paroi effacé (même réglage `xwall`) ; à relire.
- 2b, `chip-cire` : 0,67 s à l'écran au principe (il a déjà été lu à 26,3–27,3).

## À changer ailleurs
- rien.

## Images lues : 8 (avant, b1, b2, b3, b4, v1, v2, v3 ; planches de 6 à 8).
