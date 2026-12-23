# E08 · le plan du son

Écrit par `node scripts/eclate.mjs E08 son` (`soundtrack()`) à chaque montage : ne pas le retoucher à la main.
Les instants viennent de `.cache/eclate/E08-detendeur-de-gaz/son/events.json`, que `blender/eclate.py` écrit ; les sons, de `eclate.json → sons`.
Chaque son est calé sur sa transitoire, mesurée dans le fichier (le pied de la montée, à 15 dB sous la crête du coup) ; la colonne « instant » est celle de l'événement, à la milliseconde.

Piste : -27.2 LUFS intégrés, crête vraie -3.7 dBTP, limiteur 0.0 dB au plus (à 0.00 s), mixée en boucle (22 s).

| instant (ms) | événement · pièce | son | calé sur | joue (ms) | niveau | pourquoi |
| ---: | --- | --- | --- | --- | --- | --- |
| 0 | jet | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 0 → 300 | -13 dB | à l'image 0, le tuyau vient de claquer hors de la tétine |
| 1650 | ressort_libere · ressort_tarage | `doux-ressort` | attaque (1 ms dans l'extrait) | 1649 → 2149 | -18 dB | le ressort, libéré, rebondit |
| 4170 | pose · clapet | `doux-tic` | attaque (0 ms dans l'extrait) | 4170 → 4240 | -18 dB | chaque pièce se repose sur l'axe |
| 4225 | pose · membrane | `doux-tic` | attaque (0 ms dans l'extrait) | 4225 → 4295 | -18 dB | chaque pièce se repose sur l'axe |
| 4335 | pose · ressort_tarage | `doux-tic` | attaque (0 ms dans l'extrait) | 4335 → 4405 | -18 dB | chaque pièce se repose sur l'axe |
| 4390 | pose · capot | `doux-toc` -2 dt | attaque (0 ms dans l'extrait) | 4390 → 4727 | -14 dB | le capot se pose |
| 4445 | pose · bouton | `doux-tic` | attaque (0 ms dans l'extrait) | 4445 → 4515 | -18 dB | chaque pièce se repose sur l'axe |
| 4500 | coupe | `doux-decoupe` | attaque (0 ms dans l'extrait) | 4500 → 4820 | -10 dB | la coupe s'ouvre |
| 5950 | gaz_retenu | `doux-bulles` | debut (0 ms dans l'extrait) | 5950 → 8750 | -21 dB | le filet de gaz passe, comme les billes à l'image |
| 8750 | tuyau_part | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 8750 → 9050 | -11 dB | le tuyau s'arrache de la tétine |
| 8750 | tuyau_part | `doux-bulles` -2 dt | debut (0 ms dans l'extrait) | 8750 → 11150 | -16 dB | le gaz se rue dehors, jusqu'au clapet |
| 9450 | membrane_tombe | `doux-ressort` -3 dt | attaque (1 ms dans l'extrait) | 9449 → 10044 | -20 dB | le ressort pousse la membrane vers le bas |
| 11300 | clapet_se_ferme | `doux-toc` | attaque (0 ms dans l'extrait) | 11300 → 11600 | -9 dB | le clapet se plaque sur son siège : contact |
| 12050 | tuyau_tombe | `doux-toc-grave` -2 dt | attaque (0 ms dans l'extrait) | 12050 → 12387 | -17 dB | le tuyau retombe |
| 16700 | tuyau_remis | `doux-toc` -2 dt | attaque (0 ms dans l'extrait) | 16700 → 17037 | -14 dB | le tuyau est de nouveau sur la tétine |
| 17160 | bouton_enfonce | `doux-tic` | attaque (0 ms dans l'extrait) | 17160 → 17230 | -13 dB | le bouton s'enfonce : clic |
| 17200 | clapet_s_ouvre | `doux-bulles` | debut (0 ms dans l'extrait) | 17200 → 19333 | -21 dB | le filet repasse |
| 19933 | coupe_refermee | `doux-toc` -3 dt | attaque (0 ms dans l'extrait) | 19933 → 20290 | -13 dB | le détendeur est de nouveau entier |
| 21200 | tuyau_s_arrache | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 21200 → 21500 | -13 dB | le tuyau s'arrache de nouveau : la boucle |

## Les événements sans entrée dans `sons`

- `lieu_s_efface` : rien ne l'entend
- `envol` (10 : bouton, capot, ressort_tarage, tetine, ecrou, coupelle, membrane, clapet, joint_clapet, tige) : rien ne l'entend
- `retour` (10 : clapet, joint_clapet, tige, membrane, coupelle, ressort_tarage, tetine, ecrou, capot, bouton) : rien ne l'entend
- `ressort_comprime` (1 : ressort_tarage) : rien ne l'entend
- `gaz_arrive` : rien ne l'entend
- `lieu_revient` : rien ne l'entend
