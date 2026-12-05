# 064 · acte2b.js — journal (principe et repos, toprincipe 29,02 → tozero 46,24)

## Lu
recette-agents, recette-actes, regles-image, 064-actes (haut + acte2b), 064-actes-maj, world.js, main.js, index.html (chips), direct.js (cut/path/punch/chip), blocks.js (keyFigure), journaux model/helico/col.

## Plan monté (premier jet)
- 29,02 coupe `PROF` (profil, az 8, d 3000), rotor nr 0,9, fumée 0,4, mood 0 ; path lent vers az −4.
- 30,73 coupe tête rotor az −68 d 820 (le pas se lit) : levier 0,55 → 0 de « baissé » à « s'aplatissent ».
- path : recul tête → hélico entier bas dans le cadre (`DESC`, az −30) sur « sept » ; chiffre géant « 7 à 10 mètres par seconde » posé d'un coup à `principe:sept` − 0,15, sorti à « monte » + 0,1 ; vz 2 → 9 sur « descends » ; alt 305 → 252.
- path continue sous le disque (`UNDER`, az 4, el −7) : flow sur « monte », ring + energy 0,2 → 1 sur « tourner » → « moulin », nr 0,9 → 1, punch ; étiquettes « Air » et « Énergie ».
- 38,23 coupe établi assemblé (roue libre en coupe, cadran) : chip-embraye ; sur « plus lent » n2 1 → 0,8, clutch → 0,3, slip → 0,3 (laissé lâché jusqu'à la coupe).
- 44,37 coupe VIEW.wide (moteur tourne) ; sur « lâche » fumée et mood 1, punch court (fini avant 46,24).

## Planches (26 images lues, `.cache/planches/064/acte2b/p1..p4.jpg`)
- p1 (8) : premier jet. Profil : queue coupée → visée tx 180. Tête az −68 d 820 : les pales en vol ne montrent pas leur pas (même image avant / après). Roue libre trop bas (1 190 px, sous-titres) → d 350, shift 150. « Air » posé sur le nez → x 80, y 1 195.
- p2 (8) : disque vu de chant (el 1 et 5) : une ligne dans les deux cas, le pas ne se lit pas. Profil, chiffre géant, anneau, établi : bons.
- p3 (4) : système aux rayons X (skin 0) : levier caché sous les sous-titres ; vu un peu d'au-dessus (el 12), le flou des pales cabrées fait un large éventail, à plat une pale fine : c'est ce qui se lit.
- p4 (6) : tête az −56 el 12 d 1050, skin 1 : éventails larges → pales fines + `litBlades` sur « pales » ; le chrono passe veille sur « baissé ». Recul, anneau qui se remplit, établi, « lâche » : bons.
- `npm run check -- 064` passe (info : le kicker touche le chiffre pendant son rebond d'entrée, 33,41 s, kit).

## Monté (final)
1. 29,02 coupe profil (`PROF` az 8 → −4), rotor nr 0,9, fumée 0,4, mood 0.
2. 30,73 coupe tête rotor (az −56, el 12, d 1050, dof) : « baissé » levier 0,55 → 0 jusqu'à « s'aplatissent », `litBlades` sur « pales ».
3. path recul → hélico entier bas (`DESC`) : chiffre géant 3 « 7 à 10 mètres par seconde » (`principe:sept` − 0,15, posé d'un coup, sorti à « monte » + 0,1), vz → 9, alt 305 → 252, travel → 130.
4. path sous le disque (`UNDER`) : flow sur « monte », ring + energy 0,2 → 1 de « tourner » à « moulin », nr 0,9 → 1, punch « tourner » ; étiquettes « Air / Il monte » et « Énergie / Dans les pales ».
5. 38,23 coupe établi assemblé (roue libre en coupe, cadran) : chip-embraye « embraye » → « plus » − 0,35 ; sur « plus lent » n2 → 0,8, clutch → 0,3, slip → 0,3 (laissé lâché jusqu'à la coupe : pas de retour, l'acte 3 rejoue pour de bon).
6. 44,37 coupe `VIEW.wide` resserré (d 3000 → 2800), moteur tournant, mood 0 ; « lâche » : fumée 0 → 1, mood → 1 (0,12 s), punch court (fini à 46,15).

## Pose et état rendus à tozero (46,24)
`{ ...VIEW.wide, az: -32, d: 2800, el: -2, shift: 60 }`, scène, `skin` 1, `alt` 450, `nr` 1, `n2` 1, `clutch` 1, `smoke` 1, `mood` 1, `clock` 0, `vz` 2.

## Un cran en dessous
- 30,73–32,8 : le pas des pales se lit par la largeur du flou (éventail → pale fine), pas comme sur l'établi ; à 270 px c'est net mais pas spectaculaire. Le levier lui-même n'est pas à l'image (le chrono qui passe veille le dit).
- 33,05 : pendant le recul, un reflet blanc passe sur la bulle (une à deux dixièmes) : à revoir sur le brouillon (`qa`).
- L'anneau d'énergie déborde du cadre des deux côtés (le disque fait toute la largeur à d 2 550).

## Sons (pour le monteur-son)
- 29,02 coupe vers la scène : souffle de rotor (fx, bas) dans le souffle avant « Pourquoi ».
- ≈ 31,55 (après « baissé ») : clic du levier en butée basse.
- ≈ 33,35 (avant « sept ») : impact du chiffre géant 3 — à caler dans le souffle 33,33–33,41 ou après « seconde » (34,95).
- ≈ 36,48 (après « tourner ») : montée du rotor (swish ascendant) + l'anneau qui se remplit.
- 38,23 coupe vers l'établi : hit dans le souffle (37,9–38,35).
- ≈ 39,68 (après « embraye ») : clic des rouleaux coincés.
- ≈ 43,76 (entre « lent » et « que ») : rouleaux qui lâchent, cliquetis bref.
- 44,37 coupe vers la scène ; ≈ 45,92 (après « lâche ») : toux du moteur / fumée — la détonation reste à l'acte 3.

## À changer ailleurs
- Rien d'obligatoire. (`docs/064-actes.md`, acte2b : le repère du chiffre 3 est `principe:sept` − 0,15 = 33,38, pas `principe:mètres` − 0,75 — même instant.)

## Retouche du 04/12 (retoucheur)
- content_overlap « IL MONTE » 37,21 → l'étiquette « Air » sort à « moulin » − 0,55 (avant « comme ») → `check` : plus signalé.
- Parasites 38,43 / 38,67 / 39,10 (rouleaux de la roue libre stroboscopés à 1,5 tr/s) → l'établi tourne à 0,12 tr/s → `qa` : aucune image parasite.
- Heurté 32,5 et reflet blanc 33,05 (recul tête → hélico) → coupe `kDesc` (« descends » − 0,1) sur `DESC` → `qa` : 32,5 sorti ; 32,8 (14,8) reste, c'est le balayage des pales dans le gros plan de la tête.
- 31,5 tête floue, chrono rouge → `HEADC` `dof` 0 ; levier baissé sur « baissé » (0,5 s, power2.out) : chrono veille → a2-1 (31,5 net, vert).
- Anneau qui déborde 36–38 → `UNDER` d 3500, `UNDER_B` d 3400 → a2-1 (37,0 : l'anneau tient dans le cadre).
