# E03 · le plan du son

Écrit par `node scripts/eclate.mjs E03 son` (`soundtrack()`) à chaque montage : ne pas le retoucher à la main.
Les instants viennent de `.cache/eclate/E03-chasse-d-eau/son/events.json`, que `blender/eclate.py` écrit ; les sons, de `eclate.json → sons`.
Chaque son est calé sur sa transitoire, mesurée dans le fichier (le pied de la montée, à 15 dB sous la crête du coup) ; la colonne « instant » est celle de l'événement, à la milliseconde.

Piste : -27.2 LUFS intégrés, crête vraie -4.2 dBTP, limiteur 0.0 dB au plus (à 0.00 s), mixée en boucle (22 s).

| instant (ms) | événement · pièce | son | calé sur | joue (ms) | niveau | pourquoi |
| ---: | --- | --- | --- | --- | --- | --- |
| 1533 | cuve_s_ouvre | `doux-decoupe` | attaque (0 ms dans l'extrait) | 1533 → 1853 | -10 dB | le couvercle part, la face du réservoir s'ouvre |
| 2140 | envol · chapeau | `doux-ressort` | attaque (1 ms dans l'extrait) | 2139 → 2639 | -17 dB | le robinet s'écarte en cascade |
| 4620 | pose · corps_robinet | `doux-tic` -4 dt | attaque (0 ms dans l'extrait) | 4620 → 4708 | -21 dB | chaque pièce se repose à sa place |
| 4670 | pose · flotteur | `doux-tic` -4 dt | attaque (0 ms dans l'extrait) | 4670 → 4758 | -21 dB | chaque pièce se repose à sa place |
| 4820 | pose · chapeau | `doux-tic` -4 dt | attaque (0 ms dans l'extrait) | 4820 → 4908 | -21 dB | chaque pièce se repose à sa place |
| 4980 | pose · levier | `doux-tic` -4 dt | attaque (0 ms dans l'extrait) | 4980 → 5068 | -21 dB | chaque pièce se repose à sa place |
| 5133 | coupe | `doux-decoupe` | attaque (0 ms dans l'extrait) | 5133 → 5453 | -11 dB | les organes s'ouvrent en coupe |
| 5750 | tu_tires | `doux-toc` | attaque (0 ms dans l'extrait) | 5750 → 6050 | -12 dB | tu tires : le clapet se soulève |
| 5750 | tu_tires | `doux-bulles` -3 dt | debut (0 ms dans l'extrait) | 5750 → 7050 | -14 dB | l'eau part |
| 7050 | eau_partie | `doux-bulles` | debut (0 ms dans l'extrait) | 7050 → 10300 | -19 dB | le réservoir se remplit |
| 7150 | clapet_retombe | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 7150 → 7450 | -13 dB | le clapet retombe sur son siège |
| 10300 | petit_trou_ferme | `doux-tic` -4 dt | attaque (0 ms dans l'extrait) | 10300 → 10388 | -18 dB | le petit trou est fermé |
| 12620 | membrane_claque | `doux-toc` -1 dt | attaque (0 ms dans l'extrait) | 12620 → 12938 | -9 dB | la membrane se plaque : contact, tout s'arrête |
| 14000 | fuite | `doux-plic` -4 dt | attaque (0 ms dans l'extrait) | 14000 → 14277 | -18 dB | le filet passe sous le joint : ensuite, rien ne s'entend |
| 15000 | robinet_se_rouvre | `doux-tic` -4 dt | attaque (0 ms dans l'extrait) | 15000 → 15088 | -22 dB | le robinet se rouvre pour compléter |
| 17900 | colorant | `doux-plic` -4 dt | attaque (0 ms dans l'extrait) | 17900 → 18177 | -16 dB | la goutte de colorant touche l'eau |
| 20467 | coupe_refermee | `doux-toc` | attaque (0 ms dans l'extrait) | 20467 → 20767 | -15 dB | les organes se referment |
| 20467 | lieu_revient | `amb-interieur-nuit` [1–5 s] | debut (0 ms dans l'extrait) | 20467 → 23500 | -18 dB | le lieu revient puis s'efface : son air monte et retombe avec lui, à travers la boucle |
| 20750 | couvercle_se_pose | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 20750 → 21050 | -11 dB | le couvercle se repose : le réservoir est entier |

## Les événements sans entrée dans `sons`

- `lieu_s_efface` : sert d'instant à `amb-interieur-nuit` (lieu_revient)
- `couvercle_s_envole` : rien ne l'entend
- `retour` (8 : corps_robinet, flotteur, membrane, joint, chapeau, clapet, patin, levier) : rien ne l'entend
- `robinet_s_ouvre` : rien ne l'entend
- `trou_cercle` : rien ne l'entend
- `flotteur_remonte` : rien ne l'entend
- `cuvette_recoit` : rien ne l'entend
- `cuvette_se_colore` : rien ne l'entend
- `cuve_refermee` : rien ne l'entend
