# B01 · acte3.js — journal

09/12, agent acte. Planches : `.cache/planches/B01/acte3/p1…p4.jpg` (26 images lues : 8 + 8 + 6 + 4, plafond atteint).

## Monté (tout sur repères, rien en dur)

| Repère | Plan | État |
| --- | --- | --- |
| `tozero` 53,60 | coupe sur le combiné (`VIEW.dash`, shift 330), à demi éteint ; poussée lente | `clock` 0, l'horloge de l'en-tête bat sur `zero` (×1,22) ; `clock` 0 → 9 jusqu'à `toverdict` (none) ; `mood` 1 |
| `tournes` 54,64 | même plan | `key` 1 ; `dash` 0,45 → 1, `warn` 1 : 7:52 et le voyant s'allument (écho du « Plus rien » de l'acte 1) |
| `zero:Ton-0.12` 55,40 | coupe baie aux rayons X (`skin` 0), el 34 (au-dessus de la roue, hors de l'angle miroir du booster) ; poussée + quart de tour lent | `pinion` 1 sur `reclame`, `crank` 0 → 0,45 qui se traîne et cale ; `volts` 4,2 ; `trickle` 0 → 1 sur « Ta batterie ne suit pas » (filet rouge qui meurt) |
| `reponse-0.12` 58,59 | coupe sur le booster refermé, plein, au soleil (az −57 el 11 : ne brûle pas) ; puis **un seul `path`** qui suit le courant : recul et descente le long du câble, la voiture passe au verre (`skin` 1 → 0 de `boîte`+0,4 à `batterie`), la borne +, le câble du démarreur, le démarreur | `flow` 0 → 0,12 (sort de la prise) → 0,55 (borne +, sur « batterie ») → 1 sur `demarreur` ; `volts` « — » sur `part` |
| `reponse:Qui-0.12` 62,36 | coupe démarreur + couronne (`VIEW.starter` reculé, d 92 → 80) | `crank` s'emballe (power2.in → ≈ 5,6 tours/s) ; `chip-demarreur` fixe en haut à gauche (96, 470) ; `punch` court sur `tourne`, relâché avant la coupe |
| `reponse:moteur-0.2` 63,16 | **le climax** : la voiture entière, pleine, capot ouvert, objectif à ≈ 40 cm du sol qui regarde vers le haut, recul par rapport (900 → 1100) + orbite −39 → −44 ; aucune coupe sur « prend » | `idle` 1 sur `trigger`, `pinion` 0, `jolt` 0,6, `mood` 0, `warn` 0 ; la vapeur monte en contre-jour à l'arrière droite ; `crank` +5,5 tours/s jusqu'à `toverdict` |
| `reponse:porte-0.32` 64,24 | coupe booster, coque haute qui se lève (`explode` 0,22 → 0,45), le bac, la porte au centre | `gate` 1 → 0 sur `referme` ; `flow` 0 et `live` 0 juste après ; `back` 0 → 1 de « rien » à `revient` : la flèche rouge bute sur la porte fermée |

Sortie à `toverdict` : `idle` 1, `gate` 0, `back` 1, `flow` 0, `live` 0, `explode` 0,45, `skin` 1, `key` 1, `dash` 1, `warn` 0, `mood` 0, `clock` 9, `volts` 0. fin.js coupe avec un état complet.

## Vérifié

- **Le flux sur le câble du démarreur (jamais vu par le décor) : il marche.** Tirets verts larges qui descendent de la borne + au démarreur, lisibles à 270 px (p2 61,90, p4 60,95) ; le filet rouge `trickle` aussi (p2 57,95).
- Le booster brûle (dessus blanc) à az −40…−48, el 11…26 → plans à az −57 (booster) et el ≥ 30 (rayons X) : plus de brûlure (p4).
- `VIEW.key` est **noir** (p1, p2) : la clé est dans une cabine sans lumière. Les rayons X n'aident pas (p3). Remplacé ici par le combiné.
- Climax (p4 64,05) : la voiture déborde la largeur, capot ouvert, le câble vert dans la baie, la vapeur rétroéclairée en haut à droite, ciel plus clair : l'image la plus grande et la plus claire de l'acte.
- Porte (p3 66,25) : bac, cellules vertes, la porte rouge au centre (y ≈ 750), au-dessus des sous-titres.
- `npm run check -- B01` : passe (aucune alerte de l'acte 3).

## Un cran en dessous (franchement)

- 54,64 « Tu tournes la clé » : la clé ne se voit pas ; le geste se lit par le combiné qui s'allume.
- 55,40 → 58,59 : le démarreur est petit et peu lisible sous la batterie dans ce cadre ; « réclame » se voit surtout par le chiffre (4,2 V) et le filet rouge.
- 62,36 « Qui tourne » : démarreur sombre sur gris, la couronne floue ; la lueur verte au solénoïde porte le plan.
- 63,16 climax : le soleil se devine (lueur derrière la vapeur) mais son disque ne se voit pas ; la roue arrière tombe sous les boutons TikTok (rien d'important). Pas d'éclats ni de débris : le plus fort de l'acte, pas sûr d'être le plus fort du film à côté de l'ouverture.
- 64,24 → 65,08 : la porte ouverte avant « referme » n'est pas vue sur planche (budget d'images épuisé) ; la flèche rouge sur le câble non plus, seule la porte rouge qui bute.

## À changer ailleurs

- `episodes/B01-booster/src/world.js`, `VIEW.key` (utilisé par acte1 l. 35/109 et acte2b l. 14, « Reste ta clé ») tombe sur une image noire. Soit le décor éclaire la clé (voiture.js : la lueur du combiné sur la clé et le barillet), soit :
  `key: { ...P, ...CLOSE, tx: 108, ty: 104, tz: 36, d: 64, az: 82, el: 8, fov: 40, shift: 330 }, // the key is unlit in the cabin: the cluster stands for it`

## Sons (pour le monteur-son ; jamais sur un mot)

- 53,72 « Zéro » : l'horloge bat (impact-lourd déjà posé).
- ≈ 55,25 (souffle après « clé », 55,16 → 55,52) : `B01-cle-contact` — le combiné s'est allumé à 54,76 → 55,06.
- ≈ 56,90 (souffle après « courant », 56,84 → 57,24) : `B01-demarreur-faible` — le pignon est lancé à 56,07, le vilebrequin se traîne.
- ≈ 58,20 (souffle avant « Le courant », 58,12 → 58,71) : coup de coupe vers le booster (58,59).
- ≈ 59,90 (souffle après « boîte », 59,84 → 60,16) : le courant qui part (souffle électrique court).
- ≈ 62,25 (après « démarreur », 62,16 → 62,48) : le courant arrive ; ≈ 62,95 (après « tourne », 62,88 → 63,28) : le démarreur qui monte en régime.
- ≈ 64,05 (après « prend », 64,00 → 64,36) : `B01-moteur-prend` (déjà posé), avec le `jolt` de 63,79.
- ≈ 65,45 (après « referme », 65,36 → 65,76) : le claquement de la porte (elle claque à 65,04 → 65,20).
- La flèche bute à 66,16, sur « revient » : son bruit va dans le souffle après « boîte » (≈ 66,95), juste avant la coupe de fin (67,45).

## Retouche du 09/12

Planches : `.cache/planches/B01/retouche/climax.jpg`, `t2.jpg`, `apres1.jpg`, `apres.jpg` (avant : `.cache/planches/B01/relecture/p4.jpg`).

- (1) 63,9 climax plat, voiture coupée → `CAR0` d 1250 az −42 el −2 tx 150, poussée vers `CAR1` d 1150 az −34 tx 165 : voiture entière, disque du soleil dans le cadre au-dessus de la caisse, vapeur à contre-jour, poussée + orbite + `jolt`. Vérifié à 63,5 / 63,9 / 64,2. Reste : la caisse beige est éclairée de face (lumières de `voiture.js`, pas d'ici), le liseré chaud se lit peu à 270 px ; la route givrée sous les sous-titres est claire.
- (2) 57,0 batterie verte → `charge` 0,04 sur la coupe rayons X (la jauge quasi éteinte sous la charge ; la coupe `toboost` remet 0,55 par `LIVE`), `trickle` part dès `reclame`+0,1 au lieu de « Ta » : le filet rouge domine. Vérifié à 57,0 et 57,7. Les bords verts du bac aux rayons X et les câbles vivants restent.
- (3) 62,6 démarreur illisible → `STARTER0` `dof` 0, d 115 el 18 (→ d 100) : la couronne entière se lit comme une roue, le démarreur et sa lueur dessous. Vérifié à 62,6.
- (4) 54,64 clé → laissée : le combiné pousse (d × 0,86, 3°) et s'allume sur « tournes ». Vérifié à 54,64.
- `npm run camera` : plus aucune plage fixe dans l'acte 3. `npm run check -- B01` passe.
