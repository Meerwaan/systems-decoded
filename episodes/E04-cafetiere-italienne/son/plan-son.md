# E04 · le plan du son

Écrit par `node scripts/eclate.mjs E04 son` (`soundtrack()`) à chaque montage : ne pas le retoucher à la main.
Les instants viennent de `.cache/eclate/E04-cafetiere-italienne/son/events.json`, que `blender/eclate.py` écrit ; les sons, de `eclate.json → sons`.
Chaque son est calé sur sa transitoire, mesurée dans le fichier (le pied de la montée, à 15 dB sous la crête du coup) ; la colonne « instant » est celle de l'événement, à la milliseconde.

Piste : -27.2 LUFS intégrés, crête vraie -3.6 dBTP, limiteur -0.1 dB au plus (à 5.91 s), mixée en boucle (22 s).

| instant (ms) | événement · pièce | son | calé sur | joue (ms) | niveau | pourquoi |
| ---: | --- | --- | --- | --- | --- | --- |
| 1450 | devissage · carafe | `doux-cliquet` -2 dt | debut (0 ms dans l'extrait) | 1450 → 2079 | -15 dB | le haut se dévisse, puis la valve, plus petite |
| 2000 | devissage · valve_corps | `doux-cliquet` +1 dt | debut (0 ms dans l'extrait) | 2000 → 2529 | -15 dB | le haut se dévisse, puis la valve, plus petite |
| 2520 | ressort_libere · valve_ressort | `doux-ressort` | attaque (1 ms dans l'extrait) | 2519 → 3019 | -17 dB | le ressort de la valve, libéré, rebondit |
| 5120 | pose · entonnoir | `doux-tic` | attaque (0 ms dans l'extrait) | 5120 → 5190 | -17 dB | chaque pièce se repose à sa place |
| 5180 | pose · cafe | `doux-tic` | attaque (0 ms dans l'extrait) | 5180 → 5250 | -17 dB | chaque pièce se repose à sa place |
| 5300 | pose · joint | `doux-tic` | attaque (0 ms dans l'extrait) | 5300 → 5370 | -17 dB | chaque pièce se repose à sa place |
| 5300 | filet_reprend · carafe | `doux-cliquet` -1 dt | debut (0 ms dans l'extrait) | 5300 → 5893 | -18 dB | le haut se revisse |
| 5540 | pose · valve_bille | `doux-tic` | attaque (0 ms dans l'extrait) | 5540 → 5610 | -17 dB | chaque pièce se repose à sa place |
| 5700 | pose · valve_bouton | `doux-tic` | attaque (0 ms dans l'extrait) | 5700 → 5770 | -17 dB | chaque pièce se repose à sa place |
| 5760 | serre · carafe | `doux-toc` | attaque (0 ms dans l'extrait) | 5760 → 6060 | -13 dB | vissé à fond : toc |
| 5900 | coupe | `doux-decoupe` | attaque (0 ms dans l'extrait) | 5900 → 6220 | -9 dB | la coupe s'ouvre |
| 6600 | eau_monte | `doux-bulles` | debut (0 ms dans l'extrait) | 6600 → 11850 | -17 dB | l'eau monte dans le tube et le café coule, jusqu'à la sortie bouchée |
| 11850 | sortie_bouchee | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 11850 → 12150 | -14 dB | plus rien ne passe : un arrêt sourd |
| 13900 | valve_s_ouvre | `doux-tic` -2 dt | attaque (0 ms dans l'extrait) | 13900 → 13979 | -15 dB | la bille recule contre son ressort |
| 15310 | valve_se_ferme | `doux-toc` +1 dt | attaque (0 ms dans l'extrait) | 15310 → 15593 | -13 dB | la bille revient sur son siège : contact |
| 15750 | valve_coincee | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 15750 → 16050 | -15 dB | le tartre la bloque |
| 18500 | bouton_appuye | `doux-tic` | attaque (0 ms dans l'extrait) | 18500 → 18570 | -15 dB | le bouton s'enfonce et revient |
| 19450 | bouton_appuye | `doux-tic` | attaque (0 ms dans l'extrait) | 19450 → 19520 | -15 dB | le bouton s'enfonce et revient |
| 20500 | coupe_refermee | `063-cassette` [1.106–1.31 s] -2 dt | attaque (10 ms dans l'extrait) | 20490 → 20716 | -12 dB | le quart avant se pose : la cafetière est de nouveau entière |
| 20500 | lieu_revient | `amb-interieur-nuit` [1–5 s] | debut (0 ms dans l'extrait) | 20500 → 23500 | -18 dB | la cuisine revient puis s'efface : son air monte et retombe avec elle, à travers la boucle |
| 20750 | joint_relache | `doux-bulles` -2 dt | debut (0 ms dans l'extrait) | 20750 → 23300 | -17 dB | le café bout et déborde au joint : il gargouille à travers la boucle, sans souffle de vapeur |

## Les événements sans entrée dans `sons`

- `joint_lache` : sert d'instant à `doux-bulles` (joint_relache)
- `lieu_s_efface` : sert d'instant à `amb-interieur-nuit` (lieu_revient)
- `envol` (12 : carafe, couvercle, pommeau, anse, joint, filtre, cafe, entonnoir, valve_bouton, valve_corps, valve_ressort, valve_bille) : rien ne l'entend
- `filet_lache` (5 : carafe, couvercle, pommeau, anse, valve_corps) : rien ne l'entend
- `retour` (12 : entonnoir, valve_corps, cafe, filtre, joint, carafe, couvercle, pommeau, anse, valve_bille, valve_ressort, valve_bouton) : rien ne l'entend
- `ressort_comprime` (1 : valve_ressort) : rien ne l'entend
- `eau_cafe` : rien ne l'entend
- `cafe_monte` : rien ne l'entend
- `cafe_coule` : rien ne l'entend
- `cafe_tasse` : rien ne l'entend
- `pression_monte` : rien ne l'entend
- `tremble` : rien ne l'entend
- `eau_sous_valve` : rien ne l'entend
