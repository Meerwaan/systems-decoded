# E02 · le plan du son

Écrit par `node scripts/eclate.mjs E02 son` (`soundtrack()`) à chaque montage : ne pas le retoucher à la main.
Les instants viennent de `.cache/eclate/E02-enrouleur-ceinture/son/events.json`, que `blender/eclate.py` écrit ; les sons, de `eclate.json → sons`.
Chaque son est calé sur sa transitoire, mesurée dans le fichier (le pied de la montée, à 15 dB sous la crête du coup) ; la colonne « instant » est celle de l'événement, à la milliseconde.

Piste : -27.2 LUFS intégrés, crête vraie -3.6 dBTP, limiteur -0.1 dB au plus (à 19.77 s), mixée en boucle (22 s).

| instant (ms) | événement · pièce | son | calé sur | joue (ms) | niveau | pourquoi |
| ---: | --- | --- | --- | --- | --- | --- |
| 270 | sangle_figee | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 270 → 570 | -12 dB | image 0 : la sangle se fige, un clac mat |
| 1550 | envol · capot | `doux-toc` | attaque (0 ms dans l'extrait) | 1550 → 1850 | -16 dB | le capot se déclipse |
| 2700 | envol · ressort | `doux-ressort` | attaque (1 ms dans l'extrait) | 2699 → 3199 | -19 dB | le ressort sort de sa cage |
| 5020 | pose · verrou | `doux-tic` | attaque (0 ms dans l'extrait) | 5020 → 5090 | -17 dB | chaque pièce se repose sur l'axe, une à une |
| 5100 | pose · couronne | `doux-tic` | attaque (0 ms dans l'extrait) | 5100 → 5170 | -17 dB | chaque pièce se repose sur l'axe, une à une |
| 5180 | pose · cliquet | `doux-tic` | attaque (0 ms dans l'extrait) | 5180 → 5250 | -17 dB | chaque pièce se repose sur l'axe, une à une |
| 5260 | pose · disque | `doux-tic` | attaque (0 ms dans l'extrait) | 5260 → 5330 | -17 dB | chaque pièce se repose sur l'axe, une à une |
| 5340 | pose · moyeu | `doux-tic` | attaque (0 ms dans l'extrait) | 5340 → 5410 | -17 dB | chaque pièce se repose sur l'axe, une à une |
| 6000 | tire | `doux-ressort` | attaque (1 ms dans l'extrait) | 5999 → 6499 | -17 dB | tu tires : le ressort se tend |
| 7350 | ramene | `doux-ressort` -2 dt | attaque (1 ms dans l'extrait) | 7349 → 7911 | -18 dB | tu lâches : il ramène la sangle |
| 10950 | retard | `doux-toc` | attaque (0 ms dans l'extrait) | 10950 → 11250 | -12 dB | l'à-coup : la bobine part sans le disque |
| 12950 | cliquet_sort | `doux-tic` | attaque (0 ms dans l'extrait) | 12950 → 13020 | -13 dB | le petit cliquet prend une dent |
| 13600 | couronne_tourne | `doux-cliquet` | debut (0 ms dans l'extrait) | 13600 → 14160 | -17 dB | la couronne tourne d'un cran |
| 14150 | verrou_tombe | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 14150 → 14450 | -9 dB | le verrou tombe dans les dents : clac mat |
| 19770 | bloque | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 19770 → 20070 | -9 dB | à sa vraie vitesse : tout claque d'un coup |
| 20600 | lieu_revient | `amb-interieur-nuit` [1–5 s] | debut (0 ms dans l'extrait) | 20600 → 23500 | -18 dB | l'habitacle revient puis s'efface : son air monte et retombe avec lui, à travers la boucle |
| 20700 | capot_pose | `doux-toc` -1 dt | attaque (0 ms dans l'extrait) | 20700 → 21018 | -14 dB | le capot se clipse |

## Les événements sans entrée dans `sons`

- `lieu_s_efface` : sert d'instant à `amb-interieur-nuit` (lieu_revient)
- `retour` (9 : verrou, couronne, cliquet, disque, rep_disque, moyeu, rep_bobine, ressort, capot) : rien ne l'entend
- `disque_suit` : rien ne l'entend
- `mesure` : rien ne l'entend
- `relache` : rien ne l'entend
