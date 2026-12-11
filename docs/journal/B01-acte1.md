# B01 · acte1.js — journal

09/12. Agent acte, fichier `episodes/B01-booster/src/acte1.js` (01 MENACE, 0 → `toopen`). Planches dans `.cache/planches/B01/acte1/` (p1–p4).

## Lu
recette-agents, recette-actes, regles-image, standard-064, B01-actes (haut, acte1, chiffre géant, candidates), B01-actes-maj, world.js, main.js, index.html (étiquettes), table de `npm run script`, API direct.js / blocks.js, journaux voiture / model / habillage / état, 017 acte1 (forme), model.js `update`.

## Monté (tout sur repères : `D.times`, aucun instant en dur)
| repère | plan |
| --- | --- |
| 0 → `boite` −0,15 | `POSE0` → poussée `glide(2.2, 1)` vers `{ d 97, az −52, el 22, shift −40 }` (batterie plus grande, la charnière noire repoussée dans le coin) ; dès l'image 1 : `frost` 0,8 → 1, `breath` 0 → 1, les anneaux `dead` battent deux fois (le premier retombe sur « morte ») ; punch `choc` ; `charge` 0 → 0,55 sur « vide » |
| `boite` −0,15 | coupe : le booster dans ta main, vu d'au-dessus (`{ VIEW.held, d 52, az −24, el 28, shift 80, side 120 }`), `lift` 0 → 1 ; la batterie morte derrière |
| `promesse:redémarre` −0,12 | coupe : la voiture entière givrée (`VIEW.car`, d 1250, side 90 → d 1130, az −42), `you` 0 ; punch « voiture » |
| `promesse:mais` −0,1 | coupe : la batterie seule de près (`CLOSE`), `trickle` 0 → 1 jusqu'à « quoi » |
| `scene` −0,14 | coupe `VIEW.dash` (shift 200 : le 7:52 au-dessus des sous-titres) → glissement lent vers `VIEW.key` dès « tournes » ; `key` 1 sur « clé » |
| `scene:démarreur` −0,12 | coupe `VIEW.starter` (`skin` 0, `pinion` 1), `crank` +0,8 tour en `sine.out` jusqu'à « clic » ; `volts` 4,2 puis 8 ; « clic » : `pinion` 0, punch |
| `scene:plus` −0,12 | coupe sur le combiné : tout meurt sur « rien » (`dash`, `warn` 0) ; `volts` 12,4 |
| `pince` −0,12 | coupe `VIEW.plus` : le câble se déroule, la pince rouge arrive et mord sur « plus » ; `chip-plus` fixe en haut à gauche (110, 520) |
| `scene:et` −0,12 | coupe : booster, batterie, pince rouge, la noire au-dessus (`{ tx −14, ty 88, tz 50, d 185, az −24, el 34, fov 38, shift 110 }` → d 168, az −20) ; `doubt` 0 → 1 sur « noire » ; punch « où » |

`clock` −75 → −75 + `toopen` (≈ −56) en `none`. Toutes les étiquettes `.chip--live` sont mises à opacité 0 à 0 s (l'étiquette parasite « LE RELAIS · ALTERNATEUR » disparaît ; chaque acte montre les siennes avec `chip`).

## Ce que les planches ont appris
- p1 : le recul de ta main à la voiture entière rentrait dans ton mannequin de verre, en grand → coupe sur la voiture, `you` 0. `held` d'origine : booster coupé à droite, manchette blanche du gant. Combiné sous les sous-titres (shift −150) → shift 200.
- p2 : la poussée vers az −50 / el 21 grandit la batterie et pousse la dalle noire dans le coin : gardée. `held` bas (el −10) : manchette en anneau blanc, rejeté.
- p3 : `held` d'au-dessus (el 28) : la boîte à 65 % de la largeur, la batterie morte derrière, le gant caché. `VIEW.doubt` : ni booster ni pince noire lisibles → p4.
- p4 : la pose de « pas n'importe où » de trois quarts gauche (az −22) met tout le système dans un cadre.
- `npm run camera` : plus de plage fixe dans l'acte (la poussée de l'accroche finit lancée) ; le glissement combiné → clé à 39–53 °/s (au lieu de 84).

## Un cran en dessous (franchement)
- La jauge (`charge`) ne se lit pas à 270 px, ni dans l'accroche ni sur le gros plan (« pas vide » n'est porté que par le mot vert) ; le filet rouge (`trickle`) est à peine visible.
- L'haleine (`breath`) ne se voit dans aucune vignette de l'accroche : le mouvement du sujet à l'image 1 tient aux anneaux qui battent et au givre — modeste.
- `held` : un fantôme de verre (ton bras, ta tête) passe flou en haut à gauche.
- Le démarreur au « clic » se lit mal (cylindre sombre, la couronne hors cadre) ; « Plus rien » est noir ≈ 0,5 s (voulu).
- Non revus après la dernière retouche (plus d'images) : la pose finale de « pas n'importe où » avec shift 110 (le haut de la pince noire doit rester sous l'en-tête), `held` à 4,3 s dans le film.

## Sons (pour le monteur-son ; tous dans le souffle qui suit)
- ≈ 0,5 et 1,4 s : les anneaux de la batterie battent (pulsation sourde) ; après « morte » (0,84 → souffle) le coup.
- `boite` −0,15 (≈ 3,5) : coupe, la boîte soulevée 3,6 → 4,6 (swish léger).
- ≈ 4,7 : coupe sur la voiture (vent froid, rue).
- 6,85 → `quoi` (7,40) : le filet de courant qui cale (souffle électrique très bas, bus `fx`).
- `scene` −0,14 (≈ 8,2) : coupe intérieur ; ≈ 10,9 la clé tourne ; 11,5 → 13,3 le démarreur qui traîne (`B01-demarreur-faible`) ; après « clic » (13,30) le pignon qui retombe.
- après « rien » (≈ 14,3) : le combiné s'éteint.
- 14,9 → 15,6 le câble se déroule ; après « plus » (15,94) `B01-pince-borne`.
- ≈ 16,5 → 17,6 la pince noire se lève et hésite.

## À changer ailleurs
- `episodes/B01-booster/index.html` : `#chip-toi` n'est montrée par aucun plan de l'acte 1 (ni du plan) — à retirer si aucun autre acte ne la prend : supprimer la ligne `<div id="chip-toi" class="chip chip--live"><b>Toi</b></div>` et `#chip-toi { color: var(--ink); }`.
- `episodes/B01-booster/src/model.js` (si une retouche passe) : la ligne de niveau de la jauge plus lisible (`levelMat` : `glow(PALE, 1.2…)` → 1,8, et un remplissage moins transparent), sinon « pas vide » n'a pas d'image.

Images lues : 26 (p1 8, p2 8, p3 8, p4 2).

## Retouche du 09/12 (retoucheur ; planches `.cache/planches/B01/retouche/` k1–k3, v1–v4, `avant-apres-1.jpg`)
- (1) première demi-seconde, mouvement 1,5 → le sujet bouge dès l'image 2 : anneaux morts, un battement rapide (0 → 0,38 s) avant celui de « morte » ; givre 0,8 → 0,96 en 0,7 s (`power2.out`) puis 1 ; haleine `power1.out` sur 1,6 s, visible désormais (voiture.js) ; poussée `glide(2.8, 1)` vers HOOK_IN d 92 → vérifié à 0,04 (40 % éclairé, mesuré 40,2 % sur l'image 0), 0,3, 0,6 (haleine au bord gauche, 48 %). Le chiffre `qa` reste à mesurer sur le brouillon.
- (2) plages lentes → 8,5–10,5 : le voyant bat deux fois (« gel », « retard »), poussée DASH_IN d 56 → 46 ; 12–14 : `crank` 0,8 → 1,6 tour ; 16,5–18,5 : la pince noire hésite (`black` 0 → 0,22 → 0,03 → 0,15 → 0 entre `scene:pas` −0,15 et `toopen` −0,03). `npm run camera` : plus aucune plage fixe dans l'acte (restait 1,8–3,2 s : HOOK_IN d 97 → 92) → vérifié à 9,6, 13,0, 17,4, 17,8.
- (3) 13,6 « clic » → STARTER `{ tx 3, ty 46, tz 30, d 115, az 28, el 14, shift 70, dof 0 }`, STARTER_IN d 100 az 34 : la couronne entière et ses dents, le démarreur et son pignon → vérifié à 13,0, 13,35, 13,6.
- (4) 17,8 « pas n'importe où » → DOUBT de l'arrière droit, haut et serré `{ tx −16, ty 96, tz 38, d 85, az 122, el 48, fov 38, shift 60 }` → d 76 az 128 : la pince noire pend au-dessus du couvercle givré, la borne − dessous, la rouge sur + (le booster n'est plus dans ce plan) → vérifié à 17,4, 17,8.
- (5) 4,3 fantôme du bras de verre → `you` 0,2 sur la coupe HELD (le gant est caché sous la boîte à cette hauteur) → vérifié à 4,3 : un reste très pâle en haut, plus de forme floue.
- À voir sur le brouillon : `qa` à 0–0,5 s ; l'haleine (une bouffée claire à gauche de la batterie : ne doit pas faire « boule ») ; la coupe az −38 → az 122 à 16,42 (contrechamp franc) ; la pince noire en haut du cadre à 17,4.
