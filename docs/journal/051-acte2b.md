# 051 · acte2b.js — journal (le repos : la glace plate, puis le pack qui se referme)

2026-11-15. `torepos` 43,43 → `tozero` 49,99.

## Lu
recette-agents, recette-actes, regles-image, 051-actes-maj, 051-actes (haut + acte2, acte2b, couture acte3), world.js, main.js, direct.js (cut, path, punch, jolt), journaux glace, banquise, habillage, model (poses), 017 acte2 (forme).

## Monté
- **Coupe à 43,43** (`torepos`) sur la même étrave, côté bâbord, dans la glace : état complet (`STAGED`, `shok` 0, `apart` 11 000, `close` 0,7, `wake` 1, `prop` 0,6, `bowWater` 1, `mood` 0, tout le reste de la glace à 0). Lumière sur l'étrave (`fz` CONTACT.edge, `fs` 4 000).
- `run` 0 → 9 jusqu'à « Mais » (`"none"`, 2 m/s), puis → 11 (`power2.out`) : il ralentit pour l'acte 3.
- « plie » : `bend` 0 → 1 de 43,78 à `plie`+0,2. « fend » : `crack` 0 → 1 en 0,8 s `"none"` (le trait blanc vit sur le mot) + `punch` 0,06. « basculent » : `tumble` 0 → 1 de `basculent`−0,45 à `labas`+0,6 (ralenti : à 1,2 s, le bloc qui se dresse faisait une tache floue).
- « Mais » : `mood` 1 en 0,3 s sur le mot. `bowWater` → 0 à `labas`+0,75 (la caméra est déjà au-dessus de la coque, les blocs sont dessous). `close` 0,7 → 1 et `wake` 1 → 0 jusqu'à `referme`+0,15 ; `punch` 0,05 court sur « referme » (relâché à 49,87, avant la coupe).
- **Caméra : un seul `path`**, sans arrêt, `az` monotone −100 → −40 : SIDE (43,43) → SPLIT (`fend`) → TUMBLE (`basculent`+0,2) → RISE (`labas`) → UP (`referme`) → `VIEW.high` (`tozero`). La lumière suit (étrave → flanc `fs` 9 000 → navire `fs` 15 000, `fz` −1 500).

## Ce qu'ont dit les planches (26 images, budget épuisé)
- p1 (8) : `VIEW.bowSide` et toute pose de profil au ras de la glace (d 3 600 à 6 000, el 3 à 7) = de la tôle de glace au premier plan, la coque en mur sombre, rien ne se lit. La montée vers `high` (48,4 → 49,95) est bonne : le navire, le chenal qui se ferme, les blocs.
- p2 (8) : quatre profils bas, tous illisibles (même raison).
- p3 (8) : quatre poses plus hautes (el 10 à 18) : l'étrave se lit en entier, la plaque dessous. Retenue : az −95/−100, el 10, d ≈ 8 500–10 000, visée plus en avant (tz −5 800).
- p4 (2) : « se fend » (45,8) : l'étrave sur la plaque, la fissure blanche en éclair — net à 270 px. « sous la coque » (47,4) : les blocs passent sous la coque, l'eau noire — net.

## Poses qui cadrent
- glace plate, étrave + plaque : `{ tx: 0, ty: 400, tz: -5800, d: 8500, az: -100, el: 10, fov: 30, shift: 150 }`
- blocs sous la coque : `{ tx: 0, ty: 400, tz: -4600, d: 8800, az: -89, el: 14, fov: 30, shift: 150 }`

## Un cran en dessous (dit franchement)
- 43,43 → 44,9 (« la plaque plie ») : la flèche de la plaque se lit mal à cet angle (el 10) ; vue de profil au ras de l'eau, c'est la tôle de glace qui bouche tout. Non revu après le recadrage (budget). Le raccord avec la dernière image de l'acte 2 (profil az −90 sur l'établi) se fait à 10° près, mais l'élévation change (9 → 10) et le décor aussi : c'est une coupe « même étrave », pas un raccord au cadre près.
- La montée 47,96 → 49,99 (d 11 000 → 32 000 en 2 s) n'a pas été revue après le changement de clés ; la version d'avant (p1) était propre.

## Sons (pour le monteur-son)
- 45,64 « fend » : la plaque craque — dans le souffle juste après (≈ 45,95).
- ≈ 46,9–47,6 : les blocs basculent et raclent sous la coque (dans le souffle avant « Mais », ≈ 47,7).
- 49,32 « referme » : les plaques se touchent, le chenal se ferme — dans le souffle après (≈ 49,7), avant la coupe de 49,99.

## À changer ailleurs
Rien.

## Retouche du 15/11/2026
- 43,4 → 47 s, coque coupée sous l'en-tête, plaque et blocs petits → `SIDE` { ty 0, tz −5 200, d 13 000, az −110, el 22, fov 28, shift 60 } (plus haut, plus loin, shift 150 → 60) ; `SPLIT` { tz −5 100, d 12 500, az −105, el 23 } ; `TUMBLE` { tz −4 600, d 12 500, az −96, el 26, fov 30 }. Vérifié à 43,50 / 44,60 / 45,80 / 47,00 : l'étrave entière sous y 436, la fissure nette, les blocs sous la coque lisibles. Encore à voir : à 47,0 les blocs tombent en partie à droite (x > 905, y ≈ 1 060–1 180, zone des boutons) ; la flèche de la plaque à 44,6 reste discrète.
- 48,6 s heurté (montée vers `VIEW.high`) → clés `RISE` et `UP` retirées : une seule montée `TUMBLE` (46,80) → `VIEW.high` (49,99). `npm run camera` : 46–49 s passent de 31 / 44 / 75 / 77 à 28 / 44 / 60 / 63 °/s, en rampe. Vérifié à 47,96 / 48,60 / 48,633 (continues) / 49,32. La superstructure touche le bas du HUD à 47,96.
- Entrée (coupe à 43,43, état) et sortie (`VIEW.high`, close 1, wake 0, mood 1) inchangées.
