# 065 · acte2b.js — journal (principe et repos, 30,93 → 49,68)

2026-12-04. Planches : `.cache/planches/065/acte2b/` (p1–p4). Consigne « le buzz » : un changement de plan toutes les 3 à 5 s, rien d'immobile.

## Ce qui est monté
- 30,93 coupe sur la lamelle EN TRAVERS (LAM_A, d 15, az −14, el 30 : toute sa longueur se lit), `core` 1, `litStrip` 1 ; un `D.path` tourne autour (az −14 → −5 → 7) à distance FIXE pendant « change de longueur » : l'allongement est celui de la lamelle, pas de l'objectif.
- 32,06 `field` 0,6 (aimante) ; 33,62 `stretch` 1 en 0,5 s puis 0,3 ; `chip-magneto` en zone haute (96, 470) de `longueur` − 0,1 à `diapason` − 0,3.
- 35,94 `fork` 1 ; recul vers BOTH (lamelle basse ≈ y 1120, pointes du diapason ≈ 450, `shift` 120) ; `chip-diapason` en zone haute jusqu'à la coupe.
- 37,32 (`k58` − 0,72) coupe sur la lamelle seule, basse (LAM_FIG, `shift` −140) : le `keyFigure` 58 000 « fois par seconde » (Sa note, veille) entre avec la coupe, seul en zone haute, sort à `joue` − 0,15.
- 39,6 → 41,43 recul vers les deux ; `field` 1 sur `joue`, `vib` 1 sur `chante` − 0,3 (l'en-tête passe à « 58 000/s » seulement là) ; `D.punch(chante)`.
- 41,43 coupe au magasin : `VIEW.tagBag` tel quel (sac à `walk` −8, `peek` 1, `alarm` 0, `vib` 0), lente orbite ; `chip-pile` en zone haute.
- 43,96 (`antenne` − 1,0) coupe sur tout le portique (GATE d 600, az −34, el 16), `walk` 110 ; orbite + poussée continue jusqu'à `tozero` (az −25, d 540) ; `emit` 1 sur `antenne` (`chip-emet` au-dessus de la borne gauche), `listen` 0,5 sur `ecoute` (`chip-ecoute`) ; tu marches de 110 à 18 entre `ecoute` − 0,5 et `entre` + 0,1 puis 10 à `tozero` ; `D.punch(entre)`.

## Rendu à l'acte 3
Pose : `{ tx: 0, ty: 75, tz: 10, d: 540, az: -25, el: 14, fov: 34 }` (en mouvement, lancée). État : `STAGED` + `walk` 10, `emit` 1, `listen` 0,5, `peek` 0,65, `fz` 10.

## Essayé et retiré
- Le diapason et la lamelle dans un cadre pendant le chiffre géant : le diapason fait 9 cm de haut, il monte dans la zone haute quel que soit l'angle → coupe sur la lamelle seule pour le chiffre.
- `tagBag` recalé à `walk` 110 (mesure du journal portique, puis calcul de la foulée) : la caméra tombait dans le kraft du sac deux fois. Gardé : `VIEW.tagBag` vérifié, sac à −8 (rien ne dit où tu es à d 16 par en dessous).
- Le long recul par rapport de l'étiquette au portique : une seconde de noir (le kraft du sac), remplacé par une coupe avant « Dans les bornes ».

## Pas au niveau
- Sur le banc, la coque éclatée (fantôme à 12 %, `core` 1) reste une plaque beige au-dessus de la lamelle (31–35 s, sous le chiffre à 38,3) : elle ne gêne pas la lecture, mais elle encombre. Seul remède : un nombre qui l'efface (`core` > 1 ne fait rien).
- 47,2 → 48,7 : `chip-ecoute` tombe sur ton buste de verre, à gauche de la borne droite (toi, de verre, passes devant la borne droite à cet angle).
- L'étiquette dans le sac (41,4 → 44) est grise, muette (`vib` 0, voulu) : lisible, mais moins forte que le reste.

## Couverture proposée
Repère `chante` + 0,45 (41,2), pose `{ tx: 0.6, ty: 1.6, tz: 0, d: 19, az: -64, el: 32, fov: 30, shift: 0 }`, état `{ set: SET.BENCH, ...BENCHED, explode: 1, core: 0, vib: 1, litShell: 0.6, litBias: 0.8, litStrip: 1 }` (p3 : la coque au code-barres, la lamelle verte qui chante dessous, le contour de la cavité).

## Sons
- 30,93 coupe sur la lamelle (porte du principe) · 33,7 la lamelle s'allonge (dans le souffle après « longueur ») · 35,9 le diapason se pose · 37,32 coupe + le chiffre qui compte · ≈ 41,1 la note (après « chante », souffle avant la coupe) · 41,43 coupe au magasin · 43,96 coupe sur le portique · 45,0 la boucle gauche appelle (anneaux, faibles) · 47,2 la boucle droite s'allume · ≈ 49,2 le sac dans le passage (après « entre »).

## À changer ailleurs
- Rien d'obligatoire. Si l'on veut la coque hors du principe : `portique.js`, `fade(coque, …)` → `(bench ? 1 : 0.88) * (1 - core)` (la coque disparaît à `core` 1 ; acte2 l'utilise aussi : à revoir sur sa planche).

## Images lues : 26 / 26 (p1 8, p2 8, p3 8, p4 2).

## Retouche du 04/12
- Plage fixe 44,0–47,2 → la coupe sur le portique part de az −42, d 650 (au lieu de −34, 600) vers la même clé `ecoute` : `camera` 10, 10, 8, 6 °/s aux secondes 44–47, aucune plage fixe. Vérifié à 45,5 (planche a).
- 32 s, la lamelle sort par la droite → `LAM_B` d 15,5 → 20, `tx` 0,25 (même distance à `LAM_C`) : bout droit ≈ x 875. Vérifié à 32,0 / 33,9 (planche d).
- 41,4–44 étiquette grise, « sans pile » mal lu → `litShell` 0,8 sur `torepos` + 0,1 : l'étiquette luit veille, le cartouche sur fond sombre. Vérifié à 42,5 (planche a).
- Images lues : 5.
