# L08 · c2-oeil.js — journal (agent chapitre)

2026-11-26. Fichier : `episodes/L08-lentille-de-contact/src/c2-oeil.js` (69,47 → 176,13). Planches : `.cache/planches/L08/c2-oeil/` (b1 à b4). Instants des mots : `.cache/planches/L08/c2-oeil/words.mjs` (lit `gen/episode.data.js`).

## Ce qui est monté (chaque coupe et son raccord)

| Instant | Plan | Raccord |
| --- | --- | --- |
| 69,47 | couture `c12` « in » (dip 0,25, sous la carte « Pourquoi… ») : le dôme de la cornée de profil, la poussée continue (sine.out) | forme : le creux de la lentille (c1) → le dôme, même place |
| 70,87 → 77,0 | `path` du profil vers la cornée de trois quarts (SHARP sous la carte, CLOSE après) ; étiquettes « Ta cornée », « Les vaisseaux » | — |
| 77,0 | `section` (cut 1), puis poussée vers la cornée ; « Pas de sang » | mouvement : l'orbite se pose sur la coupe |
| 79,23 | `sectionCornea` sans lentille (d 24 → 19,5), recul sur « Toute la journée » ; « Tes larmes », « Ta cornée » | dans l'axe : la poussée continue |
| 85,47 | `sectionCornea` d 22 ; `kMur` : un clignement, la lentille posée sous la paupière (`onEye` 1, `through` 0, l'en-tête s'éteint) ; 89,4 `through` → 1 | objet à la même place, sur « Pose une lentille » |
| 91,4 | `D.match` (dip 0,2) : plongée dans la lentille en coupe (d 19,5 → 5,6, sine.in) → le filet `filetClose` (d 90 → 48, sine.out), `soak` 0,6 → 1 à « d'eau » | mouvement (vitesses accordées : 1,11 / 0,99 en log/s) |
| 96,37 | le filet vu de plus loin dans le tour (az −32 → −46, même sens) : `sil` 0 → 1, `soak` → 0,4 ; « Le silicone » (mot-clé coupé par `D.quiet`) | mouvement (l'orbite continue) |
| 101,7 | `D.match` (dip 0,2) : recul hors du gel (d 39 → 78) → la lentille en coupe (d 7 → 13), `through` 0,15 ; `starve` 0 → 1 à « gonfle » | mouvement (recul des deux côtés) |
| 105,4 | `cornea` de trois quarts (az −48, d 31), `mood` 1 : `vessels` 0 → 1 de 106,4 à 109,5 ; **punch « pousser »** 107,61 | objet à la même place (la cornée au centre) |
| 110,07 | `eye34` d 50, œil nu : `shut` 0 → 1 ; en-tête « ≈ 33 % » signal (110,63 → 114,22) ; la paupière se rouvre (113,55 → 116,15) ; recul, l'œil glisse à droite (`side` −260) | mouvement : le recul continue |
| 117,87 | `D.match` sous la carte « Avant… » : fouet autour de l'œil (az −54 → −68 | −22 → −42, ≈ 35 °/s des deux côtés), la coque de 1888 posée ; fil ouvert « Une lentille qui laisse passer l'air ? Pas encore. » | mouvement |
| 118,77 → 128,77 | un seul glissement : l'œil et sa coque de trois quarts, puis de plus haut (el 17) sur le blanc ; panneaux « En 1888 · VERRE SOUFFLÉ » (122,66 → 124,40), « ≈ 2 CM » (126,83 → 128,55) ; étiquette « Une coque de verre » ; **punch « soufflé »** 123,06 | — |
| 128,77 | `sectionCornea` d 27, GLASS, `through` 0 ; `kSupporte` : `starve` 0,6, `mood` 1 | forme : la coque → la coque en coupe |
| 134,47 | `eye34` d 38, PMMA posée (`through` 0,05), `mood` 0 ; panneau « En 1949 · PLEXIGLAS » ; « Plus petite · posée sur la cornée seule » | objet à la même place (la cornée) |
| 142,9 | `sectionCornea` d 18, PMMA : les paires buttent | la poussée continue |
| 149,37 | `cornea` (az −30) : un clignement tire la lentille (`decenter` 0,8), elle revient à « glisse » (150,41 → 151,41) | objet à la même place |
| 152,9 | `eye34` d 40, PMMA : la paupière accroche le bord dur (`decenter` 0,5) ; `kImpossible` : un clignement et elle n'est plus là (`onEye` 0) ; recul, l'œil glisse à droite (`side` −400) ; « Il fallait · un plastique mou… et plein d'eau » | dans l'axe (petit recul) |
| 161,8 | BANC `gel` (dip 0,25, sous la carte « Noël 1961 ») : la coupelle à droite, 35 %, d 100 → 46, la gauche noire pour la carte ; montée (el 28 → 44) | forme : l'œil rond → la coupelle ronde, même place, même taille |
| 165,37 | `docs` (`ITEM.DOCS`, `doc` 1) : la montée continue (el 62 → 71), `docIn` 1 → 2 (la ligne des noms) ; panneau « Brevet US 2 976 576 · WICHTERLE · LÍM » | mouvement (inclinaison) |
| 169,57 | `gel` (el 40 → 26) : `bath` 0 → 1 à « boit », « Le gel de Wichterle · sec : dur », `dry` 1 → 0 à « Mouillé » (2,2 s) | mouvement (l'inclinaison redescend) |
| 174,93 → 176,13 | couture `c23` « out » | — |

## Couture rendue (`HAND.c23`, 176,13)

BANC, `ITEM.GEL`, `KIND.GEL`, `dry` 0 (fini à 175,49), `bath` 1, `etape` 0, en-tête éteint (`oxyOn` 0, `tempOn` 0), `mood` 0. Caméra : `path` posée au repos sur `{ ...VIEW.gel, az: -40 }` à 174,93, puis la moitié « out » de la couture : glissement vers `{ ...VIEW.gel, az: -30, d: 48 }` en `sine.in` (à pleine vitesse sur la coupe).

## Contraste à 164,0 (relevé de `check`)

C'était le « 04 » (signal, 150 px) de la carte « Noël 1961 » posé sur le bord clair de la coupelle (d 40, qui remplissait le cadre). Sous la carte, la coupelle est maintenant à d 100, poussée à droite (`side` −420) : la gauche est la grille sombre. `check` : 39/39 textes passent. Même chose sous la carte « Avant… » (l'œil glisse à droite, `side` −260, avant le fouet).

## Un cran en dessous (dit franchement)

- **79 → 91, la coupe de la cornée** : à d 20 la lentille et les larmes ne sont qu'un trait clair sur la tranche de la cornée ; « un mur » se lit par l'étiquette et par les paires qui buttent, pas par l'épaisseur.
- **134,5 → 142,9, la lentille de plexiglas sur l'œil** : petite et transparente, elle se confond avec la cornée ; on la devine aux paires d'oxygène qui s'amassent contre elle. L'étiquette porte « posée sur la cornée seule ».
- **74,6 et 108** : les étiquettes de droite (x 1240) tombent sur l'œil, qui remplit la moitié droite.
- **175,2** : une petite lueur verte au bord haut de la coupelle (vue sur b3) — non identifiée (reflet ? habillage ?), à regarder.
- Non regardés en image : le fouet en mouvement (117,3 → 118,8), les deux plongées (89,6 → 92,4 et 100,7 → 102,7), le clignement qui pose la lentille (87,0).

## Ce que `qa` risque de signaler

91,4 et 101,7 (plongée / recul rapides en fondu `dip`) ; 117,87 (le fouet, ≈ 35 °/s) ; 87,1, 149,5, 153,6, 157,5 (clignements, la lentille qui paraît ou disparaît sous la paupière) ; 161,8 (fondu `dip` sous la carte).

## À changer ailleurs

- `episode.json` (titre du chapitre de `principe`) : « Pourquoi ta lentille doit laisser passer l'air » sort du cadre à droite sous la carte (vu à 70,2 s, coupé après « PASSER L ») — le raccourcir, par exemple « Pourquoi ta lentille laisse passer l'air » ou « Une lentille qui laisse passer l'air ».
- Aucun son ajouté à `sfx`.

## Images lues

28 (b1 8, b2 8, b3 8, b4 4).
