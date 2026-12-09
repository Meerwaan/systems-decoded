# 069 · acte2b.js — journal (02 AUTOPSIE 2/2 : principe, repos, 30,93 → 49,16)

2026-12-08. Agent acte. Planches dans `.cache/planches/069/acte2b/` (p1 → p4). 26 images lues (8 + 8 + 8 + 2).

## Lu
recette-agents, recette-actes, regles-image, standard-064, 069-actes (haut + acte2b + coutures), 069-actes-maj, world.js, main.js (lignes utiles), index.html (étiquettes), journaux tuyau / model / habillage / état, API direct.js + blocks.js, callouts (overlay.js), 017 acte2.js.

## Monté
| Instant | Plan | Ce qui se passe |
| --- | --- | --- |
| 30,93 | coupe → la coupe du tube et de la vanne (`section`, d 80, az −64, side 110), `path` qui longe l'eau vers le clapet | `cut` 1, `gauge` 1, `room` 0,25, `sun` 0,3, `machine` 0, `xray` 0, `flow` 1 : les filets filent, espacés |
| 34,40 « net » | même path, d 60 → 48 sur le clapet | `valve` 1 → 0 (0,1 s), `flow` → 0, `front` 0 puis 0 → 10 jusqu'à « pression » 35,80 (bande signal née au clapet) ; `chip-clapet` (fixe 600, 470) 34,50 → 36,10 |
| 36,24 « coup de bélier » | path | callout « Coup de bélier » (danger) ancré sur la bande, étiquette en bas à gauche (150, 1120) ; `punch` 0,06 sur « coup » 36,54 |
| 37,81 → 40,73 | recul d 95 (shift −60, side 90) : manomètre + coupe dans y ≈ 820–1180 | **keyFigure « + 10 bars »** (signal, kicker « Par mètre par seconde ») ; `bar` 0 → 10 sur « dix » ; « pour » 38,92 : le clapet se rouvre, `bar` → 0, `flow` → 2 (l'eau deux fois plus vite) ; « d'eau » 40,20 : il reclaque, `front` 0 → 10, `bar` → 20 sur « arrêtée » |
| 41,03 | coupe → l'anti-bélier sur le robinet, en verre (`inside` 1), path d 37 → 28 qui monte du piston à l'air (az −42 → −30) | `piston` 0 → 0,12 sur « appuie », `litPiston` 0,8 sur « piston » puis 0,25, `air` 0 → 0,6 sur « air » ; `chip-attend` (fixe 96, 560) 43,98 → 44,58 |
| 44,76 | coupe → `wide` (d 340 → 400 → 380, az −31 → −19), `xray` 1, `see` 1, `filling` 1, `flow` 1,2 | « ferme » 45,52 : `valve` → 0, `flow` et `filling` → 0, `trace` 0 → 1 (45,52 → 47,63, `none`) ; « coup » 47,68 : `front` 0 → 64 (part de la vanne, remonte le flexible jusqu'au robinet), `mood` → 1 ; `punch` sur « entier » 48,56 |

Repères utilisés : `principe:pour#2` (« pour » simple attrape « Pourquoi » !), `principe:arrêtée#2`, `principe:bélier$`.
Rendu à 49,16 : acte3 coupe et pose tout (front 64, mood 1, trace 0 au moment de la coupe).

## Ce qui a raté, et pourquoi
- p1 : cadrages trop hauts et vanne coupée au bord droit ; manomètre dans la zone du chiffre géant → `side` 90–110, recul d 95 + shift −60 pendant le chiffre.
- p1 : `principe:pour` résolvait « Pourquoi » (31,05) : `flow` 2 dès la coupe. → `#2`.
- p2 : `system` trop près (le chapeau dans l'en-tête) ; reflets verts (`mood` 0) sur le cuivre et l'écrou à az −50 → az −42 → −30, d ≥ 28.
- p3 : départ du large sur `machine` (coin de verre) : machine délavée, vanne invisible, étiquette qui flotte → abandonné, le large part directement de `wide`.
- p3 : `chip-clapet` ancré sur `world.line.A.valve` tombait sur le manomètre quelle que soit l'offset → position fixe.

## Poses qui cadrent
- Section, chiffre géant : `{ ...VIEW.section, tx: 22, ty: 81, tz: 11, d: 95, az: -60, el: 16, shift: -60, side: 90 }` (manomètre + coupe sous le chiffre).
- Section, clapet : `{ ...VIEW.section, tx: 22, ty: 79.5, tz: 15, d: 48, az: -47, el: 13, shift: 40, side: 110 }`.
- Anti-bélier, l'air : `{ ...VIEW.system, ty: AY + 4.6, d: 28, az: -33, el: 15, side: -80 }` (cylindre ≈ 55 % de la largeur, étiquette à gauche).

## Pas au niveau
- **Large 44,76 → 49,16** : le trait d'aller-retour (`trace`, 5 px) ne se voit pas à 270 px à d 375–400 ; la vanne qui ferme est trop petite pour se lire ; le front n'est visible qu'au robinet à la fin (petit, en haut à droite). La phrase la plus abstraite de l'acte a l'image la plus faible.
- Section pendant le chiffre (37,8 → 40,8) : le sujet ≈ 50 % de la largeur (le manomètre doit tenir sous 800).
- 41,03 → 43 : reflets verts possibles encore sur le cuivre (az changé, pas revu en image).
- `chip-clapet` à (600, 470) : placé par calcul, pas revu en image.
- `flow` 2 (39,0 → 40,2) : filets à 42 cm/s, à surveiller dans `qa` (image parasite possible).

## Sons (pour le monteur-son ; tous dans les souffles)
- 34,60 → 34,80 : le clapet claque (`069-electrovanne`), après « net ».
- 37,08 → 37,56 : `hit` du « coup de bélier » (punch 36,54).
- 38,76 → 38,92 : le clapet se rouvre, l'eau repart (clic doux).
- 40,76 → 41,03 : le second claquement / l'aiguille qui se pose à 20, puis la coupe vers l'anti-bélier.
- 44,44 → 44,76 : coupe vers la ligne entière (`swish` léger).
- 45,80 → 45,92 : la vanne ferme (très court) ; le remplissage s'arrête.
- 47,32 → 47,68 : l'onde part (après « l'onde… ») ; 48,84 → 49,16 : `hit` vers « Zéro ».

## À changer ailleurs
- `src/tuyau.js` l. 634 : `const trace = fatLine(tracePts, { color: BRAND.ink, width: 14, opacity: 0.95 });` et l. 638 : `const under = fatLine(tracePts, { color: 0x101316, width: 26, opacity: 0.6 });` — sinon « l'aller-retour de l'onde » n'a pas d'image à 270 px.
- `src/tuyau.js` (à vérifier) : l'ancre `A.valve` (`anchor(group, VALVE.at[0], valve.seatTop, VALVE.at[2])`) ne semble pas tomber sur la vanne (une étiquette suivie se posait sur le manomètre) : `valve.seatTop` est peut-être une cote locale.

## Couverture proposée
Repère `repos:attend` (44,28) ; pose `{ ...VIEW.system, ty: AY + 4.6, d: 30, az: -34, el: 28, side: 0 }` ; état `{ ...STAGED, fitted: 1, inside: 1, air: 1, piston: 0.12, litPiston: 0.8, mood: 0 }` (tout l'anti-bélier en verre sur le robinet ensoleillé, l'air luit veille). Non tirée (budget d'images).
