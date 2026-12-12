# 073 · acte2b.js — journal (02 AUTOPSIE 2/2, 29,17 → 40,56)

2026-12-13. Fichier `episodes/073-siphon/src/acte2b.js`. Planches : `.cache/planches/073/acte2b/` (p1, p2, p3, wc ; m1 en `--bare`, mesurée par `m.mjs` sans être lue).

## Lu
073-actes-maj, 073-actes (haut, ma section, coutures), recette-actes, recette-agents, regles-image, standard-064, world.js, acte2.js (sa fin), journaux acte2 / acte3 / siphon, direct.js (cut, path, shot, punch, chip), blocks.js (keyFigure), index.html (chip-air), la table des mots (`gen/episode.data.js`).

## Monté
| Instant | Plan | État |
| --- | --- | --- |
| 29,17 → 30,56 « Pourquoi ça marche ? » | coupe → le U en place, en coupe (`VIEW.section` reculé : ty −8, d 80, shift 25, az −18) ; **un seul `path`** jusqu'à 36,31 (orbite az −18 → −2, jamais arrêté) | `BENCHED` + `section` 1, `under` 1, `explode` 0, `level` 1, `litShower` 0,6, halo sur le U |
| 30,56 → 32,76 « Pour passer, l'air doit chasser ce bouchon du coude » | glissé sur la branche de sortie (x 143,5, d 54 → 51) : la bonde sort du cadre à droite | `gas` 0 → 0,7 (30,41 → 31,51 : l'air rouge arrive par le tuyau et bute sur l'eau) ; `push` 0 → 1 sur « chasser » ; `chip-air` 31,01 → 32,98 (fixe, 96/470) |
| 33,28 → 36,31 « Mais environ cinq centimètres d'eau, c'est trop lourd pour l'égout » | recul (d 90 → 86, shift −100) : le U sous le chiffre (vert mesuré y 868–1240) | `ruler` 0 → 1 (33,48) ; **keyFigure ≈ 5 centimètres** (veille, kicker « Le bouchon d'eau », at 33,73, `count` 0,4, sorti à 35,98) ; sur « lourd » `push` → 0 (0,6 s), `gas` → 0,15 (0,8 s) ; `punch` 35,40 |
| 36,31 → 37,88 « Chaque chasse la renouvelle » | coupe → la cuvette entière en coupe, basse (az −82, el 2, d 168 → 150) | `halfWC` 1, `under` 0,6, `litWC` 0,6 ; `flush` 0 → 0,5 (36,41 → 37,08, la cuvette se vide par le S) puis → 1 sur « renouvelle » (fini 37,83) ; `litWC` 1 (37,38 → 37,78) |
| 37,88 → 40,56 « Mais une douche oubliée… personne ne la remplit » | coupe → la douche : la grille sèche au-dessus, le U dessous à travers le sol de verre (d 112 → 104, az −20 → −10) | `section` 1, `under` 1, `litShower` 0,6 → 0,3 sur « oubliée », `level` 1 → 0,85 (38,40 → 40,01 : « Garde » descend dans l'en-tête) ; `punch` 39,96 |

Rendu à acte3 (40,56) : `level` 0,85, `section` 1, `under` 1, `litShower` 0,3, `gas` 0, `push` 0, `ruler` 0, `halfWC` 0, `mood` 0 ; étiquette et chiffre sortis. Acte3 coupe sur `VIEW.door` avec `STAGED`.

Grille : 29,17 coupe · 30,4 l'air arrive · 31,0 étiquette · 31,6 la poussée · 33,3 le chiffre · 33,5 la réglette · 35,4 l'eau tient · 36,31 coupe · 37,1 la chasse refait la garde · 37,88 coupe · 38,6 la garde s'éteint · 40,0 le niveau baisse.

## Essais et ce qui a raté
- p1 : le `D.path` de 150 cm de la cuvette à la douche (prévu au plan) montre à 38,75 un cadre vide (bord du receveur, lignes du sol) — comme l'acte 2 l'avait trouvé → **coupe** à 37,88 (avant « Mais »). Le U de `sectionLow` (shift −190) tombait sous les sous-titres → recadré. Le U de `section` d 62 était rogné à gauche et sa collerette chromée passait sous l'en-tête → d 80.
- p2/p3 : à 36,2 le bord en verre du receveur passait derrière la ligne des actes de l'en-tête (le ✗ de contraste à 36,2) → shift −100 ; le ✗ a disparu au `check`. La grille de la douche à 40,45 touchait la même ligne → d 104, shift −40 (mesuré : 0 % de pixels clairs dans la bande de l'en-tête).
- wc.jpg : quatre angles de la cuvette coupée contre le reflet brûlé de la cuvette ; le plus bas (el 2) brûle le moins → gardé.

## Un cran en dessous (franchement)
- **36,31 → 37,88, la cuvette** : le fond de la cuvette au-dessus de l'eau reste très clair (reflet), le réservoir passe derrière l'en-tête (25 % de pixels clairs dans sa bande ; le `check` passe). La chasse se lit au niveau de l'eau verte qui baisse puis remonte, sans plus.
- **37,88 → 40,56, la douche** : le receveur en verre vu d'en haut fait un voile gris sur la moitié haute ; la garde à `litShower` 0,3 devient un vert sourd. Lisible, pas « 064 ». Cadrage final (d 104, shift −40) mesuré, pas revu à l'œil.
- **33,3 → 36,0** : « CENTIMÈTRES » passe devant le corps chromé de la bonde (le seul moyen de garder le U dans la bande : la bonde fait 22 cm du dessus au fond du U) ; le bas du U descend à y ≈ 1240, au ras des sous-titres.
- La poussée (`push`, 1 cm) se devine plus qu'elle ne se voit à d 51.

## Sons (pour le monteur-son ; jamais sur un mot)
- 29,17 coupe sur le U : `hit` dans le souffle d'avant (29,05 → 29,29) ou après « marche ? » (30,08 → 30,42).
- 30,4 → 31,5 l'air de l'égout qui remonte le tuyau : `073-egout-reseau` très bas, **bus `fx`**, sortie ≤ 36,2.
- 32,76 → 33,28 (souffle) : la poussée qui bute, un `bulles-garde` court.
- 33,73 le chiffre : `click` dans le souffle 32,76 → 33,28 n'est pas possible (avant) — mieux après « d'eau » (34,84 → 35,04).
- 36,31 coupe sur la cuvette + chasse : `073-chasse` dans le souffle 37,56 → 38,0 (la recharge), jamais sous « Chaque chasse ».
- 37,88 coupe sur la douche : rien, ou un souffle d'air très bas (la douche oubliée, le silence).

## À changer ailleurs
- Rien d'obligatoire. Le ✗ de contraste qui reste (t 4,02) est dans l'acte 1 (`index.html`, `header > nav > span` : le check propose `rgb(183,179,171)`).

## Images lues : 28 (8 + 8 + 8 + 4) — deux au-dessus des 26 ; la planche m1 a été mesurée, pas lue.

## Retouche du 13/12 (retoucheur, film entier)
- **34,5 « CENTIMÈTRES » sur le corps chromé** → `LOW` d 90 → 104, shift −100 → −180 ; `LOW_B` d 112, shift −190 : la collerette passe sous le chiffre. **Vérifié** `.cache/planches/073/retouche/a4.jpg` (34,0 / 34,5 / 35,9 : collerette sous la ligne du chiffre, U au-dessus des sous-titres — à revoir au brouillon : ils se frôlent).
- **36,8 moitié haute de la cuvette brûlée** → `WC_S` el 2 → −4, `WC_S_B` el 3 → −2, `sun` 0,1 et `room` 0,2 dans la coupe. **Vérifié** `a4.jpg` (variante « el −4 ») : moins de brûlé, pas disparu.
- **40,69 « JOUR » / « 0 »** : non corrigé ici, le chiffre est celui d'acte3.js ; ⚠ transitoire pendant le pop du kit (`.fig__n` scale 1,14 → 1), à l'image ils ne se touchent pas (`a4.jpg`). Le check passe.

## Reprise v4 (13/12, décors v3, standard 064) — sauvegarde `.cache/planches/073/v4/acte2b/acte2b-avant-v4.js`
Lu : 073-actes-maj § v3, standard-064, planche validée `v3/planche-064.jpg` (+ `planche-073-final.json`), world.js, journaux salle / siphon / état (v3).

### Monté (v4)
| Instant | Plan | État |
| --- | --- | --- |
| 29,17 → 30,26 « Pourquoi ça marche ? » | coupe → le U PLEIN sous le receveur, vu côté droit (az 18, el 11, d 108) : la grille chromée sur le receveur au-dessus, la tranche de la dalle (béton à granulats, éclairée par la rasante `uKey`) derrière lui — pas de noir derrière le U ; **un seul `path`** jusqu'à 36,31 (az 18 → −2) | `BENCHED` + `room` 1, `sun` 1, `under` 1, `section` 0, `xray` 0, rien d'allumé |
| 30,26 → 35,70 « Pour passer… chasser ce bouchon du coude » + « cinq centimètres… trop lourd » | **les rayons X, deux phrases** : `xray` 0 → 1 (30,26 → 30,76), `litShower` 0,8 ; plus près sur la branche de sortie (d 94) puis recul sous le chiffre (d 112 → 106, shift −130) | `gas` 0,7, `push` sur « chasser », `chip-air` ; `ruler` 33,48 ; keyFigure ≈ 5 centimètres (33,73 → 35,98) ; « lourd » : `push` 0, `gas` 0,15, `punch` |
| 35,70 → 36,20 | **retour au plein** sur le U : `xray` 1 → 0, `ruler` 0, `litShower` 0 | — |
| 36,31 → 37,88 « Chaque chasse la renouvelle » | coupe → la cuvette coupée dans sa salle (`VIEW.wcHalf` abaissée : el 0 → 1, d 165 → 150) : cuvette ≈ 90 % de la largeur, le S vert, le sèche-serviettes et la faïence derrière | `halfWC` 1, `room` 0,7, `sun` 0,4 (la lumière de la salle, sans le reflet brûlé du bol), `flush` 0 → 0,5 → 1, `litWC` 0,6 → 1 |
| 37,88 → 40,56 « Mais une douche oubliée… personne ne la remplit » | coupe → la douche dans sa salle : receveur et grille sèche au-dessus, le U en coupe pleine dessous dans la découpe du sol (az −34 → −26, d 115 → 102) | `section` 1, `under` 1, `room` 1, `sun` 1, `litShower` 0,6 → 0,3, `level` 1 → 0,85 |

Rendu à acte3 (40,56) : `level` 0,85, `section` 1, `under` 1, `xray` 0, `room` 1, `sun` 1, `litShower` 0,3, le reste à 0 ; acte3 coupe sur `VIEW.door` avec `STAGED`.

Liste fermée : (1) ✓ X deux phrases puis plein ; (2) ✓ U plein jamais sur le noir à 29,45 (tranche de béton éclairée derrière, receveur au-dessus) — ⚠ voir « un cran en dessous » ; (3) ✓ cuvette coupée ≈ 90 % ; (4) ✓ plus de sol de verre ni de fil de fer (le plan de la douche passait « à travers le sol de verre » : repris dans la découpe pleine) ; (5) colonne 24,6–26,1 : hors de mon acte.

### Essais (planches `.cache/planches/073/v4/acte2b/`)
- p1 (8) : `sectionX` plein et X, room 1 / 0,3 (identiques : la pièce n'est pas dans le cadre), el 16 et 26, `wcHalf` et `POSE0` : le U toujours sur le noir du dessous.
- p2 (8) : vu d'en dessous (el −22), halo déplacé sur le fond (`fz` −42, `fs` 90 : rien), large el 8 (faïence visible, U à 25 %), az +20 (la tranche de béton s'éclaire derrière le U), az −50 (faïence en haut, fond noir derrière le U).
- a1 (8) : orbite az −50 → −24 : fond noir sauf à gauche ; cuvette au soleil plein, bol brûlé blanc à 36,9.
- a2 (6) : orbite az 18 → −2 (retenue), cuvette `room` 0,7 `sun` 0,4 el 0 (plus de brûlé), douche d 115 → 102.

### Un cran en dessous (franchement)
- **29,17 → 30,26, le U plein** : le fond derrière lui est la tranche de la dalle, éclairée par endroits seulement ; on ne voit ni le mur carrelé ni le sol de la salle derrière le U (le receveur au-dessus dit « sous la douche »). La consigne « mur carrelé et sol derrière » ne se tient pas depuis l'acte : le U est sous le sol, tout ce qui est derrière lui à sa hauteur est la tranche de la dalle ou le noir de l'étage du dessous.
- **36,31 → 37,88** : le haut de la cuvette (réservoir, rebord) passe sous l'en-tête ; le S et l'eau verte lisent, le tourbillon peu.
- **37,88 → 40,56** : le U fait ≈ 45 % de la largeur (receveur + grille + U dans un cadre vertical) ; le fond sous le receveur reste sombre à gauche.
- 30,3 → 35,7 (X) : le fond est sombre, c'est le moment des rayons X (point 6 du 064).

### Sons (v4, pour le monteur-son ; jamais sur un mot)
- 30,26 → 30,76 le U passe en verre, l'eau verte s'allume : un `ting` doux possible avant « Pour » (29,9 → 30,3, souffle après « marche ? »).
- 35,70 → 36,20 retour au plein : rien (sous « trop lourd pour l'égout »).
- Le reste comme plus haut (coupe 29,17, air 30,4, chiffre, chasse 37,56 → 38,0).

### À changer ailleurs (v4)
- `salle.js` : la tranche de la découpe `CUT.floor.shower` derrière le U (face z −42, y 0 … −27) reçoit la lumière de la salle (≈ `room` × chaude, comme la tranche à droite éclairée par `uKey`) : à `VIEW.sectionX` (el −4) et à az −50 le U plein tombe encore sur le noir. Sans cela, l'acte garde az 18 → −2.
- Rien dans `episode.json` : voix, cues, sfx inchangés ; aucun son ne tombe à faux (les coupes restent à 29,17, 36,31, 37,88).

### Images lues (v4) : 30 (8 + 8 + 8 + 6). `npm run check -- 073` passe (0 erreur ; ⚠ contraste 4,02 s acte1/index.html, ⚠ « JOUR » 40,69 acte3, connus).

## Retouche du 13/12 (v5, après le brouillon ; sauvegarde `.cache/planches/073/v5/retouche/avant/acte2b.js`)
- **36,31 : réservoir sous l'en-tête** → `WC_S` d 165 → 172, shift 40 → −20 ; `WC_S_B` d 150 → 158, shift −20. **Vérifié** `.cache/planches/073/v5/retouche/c3.jpg` (36,45 : le réservoir sous l'en-tête, la cuvette coupée ≈ 85 % de la largeur, le S vert).
- **36,3 : voile gris laiteux sur la moitié basse du U** → **non corrigé**. Pas `xray`, pas `ruler`, pas le soleil (`sun` 0,3), pas l'azimut (az 6) : les quatre variantes le gardent (`c2.jpg`, `c3.jpg`, 36,28). Son bord haut tombe sur le dessus de la dalle au fond de la découpe : une surface à y 0 au-dessus de l'ouverture du sol, vue de la caméra LOW (el 8, caméra ≈ 7 cm au-dessus du carrelage). Pistes : el ≥ 14 ou el ≤ 0 sur `LOW`/`LOW_B`, ou ce qui couvre `CUT.floor.shower` dans salle.js.
