# 063 · acte2b.js (30,29 → 48,55 : principe, repos)

## Monté (01/12)
| instant | plan |
| --- | --- |
| 30,29 coupe → 34,32 | station calme, VIEW.vault → `{ d 205, az −48, el 13 }` ; `chip-butin` 31,03 → 33,41 (zone haute) ; l'encre gagne les quatre liasses (`ink` 0 → 1, 31,50 → 33,40, `"none"`) ; `marked` reste 0 |
| 34,32 coupe → 38,07 | banc, le billet debout `{ ...VIEW.note, d 62, az −34, shift −150, side −90 }` → d 56 az −40 ; `stain` 0 → 1 sur « l'encre » (35,48, 1,9 s) ; chiffre géant 20 (36,45 → 38,02) ; punch `k20` |
| 38,07 → 41,04 | glissement par rapport (fromD 56) vers VIEW.section, puis dérive d 22 az −64 ; `section` 0 → 1 sur « Indélébile » ; `chip-indelebile` 38,30 → 40,37 (zone haute, après la sortie du chiffre à 38,26) |
| 41,04 coupe → 43,76 | station, VIEW.vault → `{ d 190, az −52, el 15 }` : les quatre boîtiers qui respirent, personne |
| 43,76 coupe → 46,00 | banc, cassette fermée, pose « accident » du décor (d 80) → d 60 az −61 ; `glitch` 0 → 1 → 0 (44,67 → 45,69), `drip` sur « accident » ; `chip-accident` 45,12 → 45,72 |
| 46,00 coupe → 48,55 | POSE0, façade entière (`STAGED`), poussée d 340 → 300 ; sur « explose » `burst` 0 → 0,08, `flash` 0 → 0,6 ; punch `repos:explose` (la coupe est 1,84 s avant) |

Rendu à l'acte 3 : POSE0 ≈ d 300 az −31, `STAGED` + `burst` 0,08, `flash` 0,6, `marked` 0 ; l'acte 3 coupe sur VIEW.wide avec `STAGED`.

## Planches (26 images lues : p1 8, p2 8, p3 8, p4 2 — `.cache/planches/063/acte2b/`)
- p1 : VIEW.slot (d 95) → **bande blanche laiteuse en haut du cadre, derrière l'en-tête** ; la goutte en station ne se voit pas ; billet trop de face, coin taché coupé au bord gauche.
- p2 : `shell` 0,3 et `vault` 0,4 n'enlèvent pas la bande ; pose accident du banc lisible (liasse, lueur du boîtier).
- p3 : VIEW.slot en long foyer (d 200, fov 14,5) : la bande reste → elle n'est pas la proximité, elle est sur l'axe de visée de la cassette-héros. Billet, chiffre, coupe, coffre, POSE0 : bons.
- p4 : VIEW.vault poussé à d 175 : la cassette du haut passe sous l'en-tête, l'étiquette touche la cassette suivante → poussée réduite (d 205, non retirée). Départ du repos à az −34 : un pilier de la boutique traverse le cadre → revenu au trajet vu sur p3 (az −42 → −52).
- `check` : passe, contraste 69/69 (le défaut à 46,95 s venait du squelette, en glissement vault → slot ; il n'existe plus).

## Pas au niveau, dit franchement
- 43,76 → 46,00 (accident) : la goutte et le grésillement se lisent comme une lueur verte au bout de la liasse, pas comme une goutte ; c'est l'étiquette qui porte le mot.
- 30,29 → 34,32 et 41,04 → 43,76 : deux fois le coffre sous le même angle (seul angle propre trouvé) ; la poussée finale du premier (d 205) n'a pas été revue à l'image.
- 39,6 : la tache du grand billet, derrière la coupe, monte près de l'en-tête (contraste OK).
- `check` : chevauchement « AU MOINS » / chiffre 36,52 → 36,68 pendant l'entrée du chiffre (`fig--stack`, unité longue) : comportement de `keyFigure`.

## Sons (pour le monteur-son, aucun posé)
- 30,29 coupe vers la station (souffle avant « Pourquoi », 30,29 → 30,41).
- 31,5 → 33,4 l'encre qui gagne les liasses (continu, dans les souffles : 32,60 → 32,84, 33,96 → 34,44).
- 34,32 coupe vers le banc ; 36,45 chiffre 20 qui se pose (souffle 37,80 → 38,32).
- 38,4 → 39,6 la coupe du billet qui s'ouvre (souffle 37,80 → 38,32 ou après « papier » 40,76).
- 41,04 coupe ; 44,67 → 45,69 le boîtier grésille, 45,24 la goutte (souffle 45,56 → 46,08).
- 46,00 coupe sur la façade ; 47,84 la façade se fend (souffle 48,28 → 48,55).

## À changer ailleurs
- `facade.js` / `station.js` : la bande blanche laiteuse sur l'axe de VIEW.slot et VIEW.climax (à d 95 comme à d 200) — à identifier par le décor ; l'acte 3 tire VIEW.climax.

## Retouche du 01/12

- 31,5 · 33,4 : la cassette du haut sous l'en-tête → la poussée de `toprincipe` va vers `{ VIEW.vault d 255 az −47 el 13 shift −25 }` en `sine.out` (la coupe d'entrée inchangée) → vérifié à 31,5 sur une version voisine (d 265 shift −70 : cassette juste sous l'en-tête, rien au-dessus) ; à shift −70 la dalle de verre du coffre entrait en haut (vu à 41,5 · 43,0), d'où le compromis −25, **non revu** (budget d'images atteint).
- 41,5 : même défaut → coupe `toRest` sur `{ VIEW.vault d 255 az −46 el 13 shift −20 }`, poussée vers `{ d 245 az −50 el 13 shift −20 }` → **non revu** à l'image (à voir sur le brouillon : cassette du haut sous l'en-tête ET pas de dalle laiteuse au-dessus).
- 44 : dalle laiteuse en haut (le couvercle vu de dessous, de trop près) → DRIP reculé au-dessus du couvercle (d 115 az −58 el 20 shift 40 → d 100 az −61 el 19) → vérifié à 44,0 et 45,5 : la cassette entière, couvercle lisible comme pièce, goutte verte et étiquette lisibles.
