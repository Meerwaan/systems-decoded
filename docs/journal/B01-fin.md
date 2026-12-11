# B01 · fin.js — journal (09/12)

Consigne : chute → comment (duel) → like → abo (cuisine/bouilloire du 071) → boucle = première image ; contraste de l'en-tête à 89,9 s à régler en recadrant ; `trickle` et `charging` jamais vus par le décor. Rien hors de `src/fin.js` et de ce journal.

## Monté (tout sur repères : `toverdict`, `verdict`, `relais`, `alternateur`, `tocta`, `watt`, `comment:peut`, `pousser`, `commentaire`, `coffre`, `redemarrer`, `rien`, `like`, `like$`, `abo`, `prochain`, `abo:bout`, `abo$`, `toloop`, `rewind`)

| Instant | Plan |
| --- | --- |
| 67,45 coupe | baie large (`WIDE` : tx −20 ty 80 tz 40, d 340 → 310, az −40 → −31, el 26 → 28, shift −120), moteur qui tourne (`idle` 1, `crank` +5 tours/s), booster branché, brins vivants (`live` 1, `led` 1), jauge 0,55 immobile ; `retitle` « Recharge » barré sur « pas » + `D.punch` + `D.verdict` ; « Prend le relais » sur `relais` |
| 71,56 → 72,9 | le relais : `live`/`led` → 0, `charging` 0 → 1 (le filet vert de l'alternateur, pointillé, descend jusqu'à la batterie : **vu, il se lit**) ; `chip-alternateur` ancré sur `ENGINE.alternator` (−60, −150), sous le titre, de `alternateur` à `tocta` −0,15 |
| 73,38 coupe | la batterie de l'accroche, de près (`BATT` : tx −30 ty 72 tz 44, d 82 → 74, az −40 → −48, el 28 → 26, `CLOSE`) ; `volts` 12,4 (« pas vide ») ; `charge` 0,55 → 0,5 sur « watt » ; `neck` 1 sur « peut », `rush` 0,6 sur « pousser » : le goulet givré au-dessus du +, bouché rouge — **se lit** |
| 79,02 coupe | le coffre ouvert vu de derrière, soleil dans le dos (`BOOT` : tx 300 ty 80 tz 10, d 520 → 490, az 105 → 109, el 16, shift −150) ; `boot` 0 → 1 sur « coffre », `slot` 1 après ; `duelCall` (A veille sur « redémarrer », B signal sur « rien »), `D.punch` léger sur « rien » |
| 84,18 coupe | la rue : notre voiture givrée capot ouvert, les pavillons (`STREET` : tx 130 ty 70 tz 0, d 1350 → 1260, az −32 → −26, el 4, shift −100), `street` 1 ; `likeCall` « N voisins » |
| 87,62 coupe | la cuisine du 071, la bouilloire **basse et sous le panneau** (`KETTLE` : `VIEW.kettle` + d 240 → 228, el −3, shift −95, az −38 → −43) ; `kboil` 0 → 1 jusqu'à « bout », `ksnap` sur « bout » +0,12 ; `nextFile` |
| 93,39 coupe | `POSE0` × 1,15, `{ ...STAGED, ...FIRST }`, givre 0,68 → 0,8 jusqu'à `rewind` ; `D.loop` |

## Le contraste de 89,9 s

Recadré : à d 240, el −3, la bouilloire tient de y ≈ 890 à 1210 sous `#next`, et la crédence claire ne monte plus derrière la nav. `npm run check -- B01` : **71/71 contrastes passent**, plus aucun ✗ (celui de 5,29 s vu au premier passage venait de l'acte 1 et a disparu au second).

## Planches (`.cache/planches/B01/fin/`, 26 images lues)

- p1 (8) : le film tel qu'écrit. Baie trop petite et décentrée ; batterie de près mangée par une dalle noire (aile) et sans jauge ; coffre illisible (noir) ; bouilloire sous les sous-titres.
- p2 (8) : `BATT` resserré : couvercle givré, pince rouge, jauge et goulet se lisent. Rue « flanc » bonne. Coffre az 62 (`VIEW.boot` brut) et az 120 : noirs.
- p3 (8) : coffre az 105 d 520 retenu (hayon levé, plancher, place en pointillés, plafonnier). Première image / dernière : mêmes cadrage et état ; la différence visible est le voile du titre-choc à 0,04 s (voulu), et l'horloge « T−1 min 15 » → « 14 » à la couture (le chrono qui repart).
- p4 (2) : coffre resserré (d 440) plus sombre → revenu à d 520 (non revu après retour, pose identique à p3 sauf la poussée finale d 490 / az 109). Bouilloire au clac : bulles lisibles.

## Un cran en dessous

- Coffre (79,0 → 84,2) : lisible mais sombre, la place en pointillés est petite (≈ 60 px). C'est le plan le plus faible de la fin.
- Rue (84,2) : la voiture remplit la largeur, son nez touche le bord gauche ; « notre tableau allumé » ne se voit pas à cette distance.
- Bouilloire : en verre (`see` 1 dans `world.js` → `BP`), pas pleine et peinte comme dans le 071 ; on voit l'eau bouillir, c'est utile à « quand l'eau bout ».
- Chute : le moteur qui tourne ne se lit pas comme tel (pas de vapeur dans ce cadre).

## Sons (pour le monteur-son ; tous dans le souffle qui suit)

- 67,45 coupe sur la baie (`hit`) · 68,7 la barre sur « Recharge » (après « pas »).
- ≈ 72,0 les brins s'éteignent, le filet de l'alternateur part (clic doux, après « alternateur »).
- 73,38 coupe sur la batterie · ≈ 76,3 la tranche de jauge qui part (après « watt-heures ») · ≈ 78,95 le goulet qui bouche (après « pousser »).
- 79,02 coupe · ≈ 80,9 le hayon qui s'ouvre (après « coffre ») · les deux réponses du duel qui s'allument (après « redémarrer », après « rien »).
- 84,18 coupe sur la rue · les tuiles du like (déjà dans `likeCall`).
- 87,62 coupe dans la cuisine · l'eau qui chauffe de 87,9 à 91,4 (bus `fx`, sous la voix : doux) · **le clac de l'interrupteur ≈ 91,55, dans le « … » après « bout »** (le geste du prochain dossier).
- 93,39 coupe sur la première image.

## À changer ailleurs

- Rien d'obligatoire. Option : `episodes/B01-booster/src/world.js`, dans `buildWorld`, `const BP = { see: 0, …` au lieu de `see: 1` (la bouilloire pleine et peinte comme au 071) — à juger sur une planche à 89,9 s avant de la prendre.

## Retouche du 09/12

Planches : `.cache/planches/B01/retouche/apres1.jpg`, `t3.jpg`, `apres.jpg`, `coffre.jpg` (avant : `.cache/planches/B01/relecture/p5.jpg`).

- (5) 72,0 titre + étiquette dans la zone haute → `chip-alternateur` ancré à (30, 60) de l'alternateur : sous 790, à côté de la pièce ; le titre est seul en haut. Vérifié à 72,0.
- (6) plages fixes 67,5–68,6, 71,7–74,9, 77,5–83,3, 87,7–93,4 → les quatre dérives en `none`, plus larges : baie az −42 → −28 d 340 → 300 ; batterie az −38 → −50 ; coffre voir (7) ; bouilloire az −34 → −46, d 250 → 226. `npm run camera` : plus aucune plage fixe après 33 s (13 % du film, seule 30,4–32,3 reste, hors de ce fichier).
- (7) 81,0 coffre sombre et confus → `BOOT` plus haut et plus près (tx 312 ty 70 tz 25 d 440 az 104 el 34 → d 400 az 114 el 40), lumière sur la place (fx 318 fy 66 fz 34 fs 60) ; le hayon monte de `commentaire`−0,2 jusqu'à `coffre`−0,1 et la place en pointillés s'allume sur « coffre » (≈ 100 px). Vérifié à 79,1, 79,9, 80,5, 81,0, 81,03, 82,0, 83,5, 84,1. Reste : à 79,1 le hayon fermé remplit le cadre (le geste commence) ; le plancher reste brun sombre.
- (8) dernière image 95,17 = première image 0,04 : même cadrage, même état (seuls le titre-choc voulu et l'horloge 14 → 15 diffèrent). Vérifié.
- Bouilloire recadrée (az + 4 → − 8) : 89,9 et 92,6 sous le panneau ; contrastes 71/71.
