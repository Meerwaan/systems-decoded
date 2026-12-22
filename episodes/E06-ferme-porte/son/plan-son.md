# E06 · le plan du son

Écrit par `node scripts/eclate.mjs E06 son` (`soundtrack()`) à chaque montage : ne pas le retoucher à la main.
Les instants viennent de `.cache/eclate/E06-ferme-porte/son/events.json`, que `blender/eclate.py` écrit ; les sons, de `eclate.json → sons`.
Chaque son est calé sur sa transitoire, mesurée dans le fichier (le pied de la montée, à 15 dB sous la crête du coup) ; la colonne « instant » est celle de l'événement, à la milliseconde.

Piste : -27.2 LUFS intégrés, crête vraie -4.5 dBTP, limiteur 0.0 dB au plus (à 0.00 s), mixée en boucle (22 s).

| instant (ms) | événement · pièce | son | calé sur | joue (ms) | niveau | pourquoi |
| ---: | --- | --- | --- | --- | --- | --- |
| 1550 | corps_s_ouvre | `doux-decoupe` | attaque (0 ms dans l'extrait) | 1550 → 1870 | -10 dB | le corps s'ouvre en deux |
| 1620 | devissage · vis | `doux-cliquet` -3 dt | debut (0 ms dans l'extrait) | 1620 → 2286 | -17 dB | la vis et les bouchons se dévissent |
| 1860 | envol · ressort | `doux-ressort` | attaque (1 ms dans l'extrait) | 1859 → 2359 | -16 dB | le ressort, libéré, rebondit |
| 4740 | pose · piston | `doux-tic` -4 dt | attaque (0 ms dans l'extrait) | 4740 → 4828 | -19 dB | le ressort et le piston se reposent dans le corps |
| 4790 | pose · ressort | `doux-tic` -4 dt | attaque (0 ms dans l'extrait) | 4790 → 4878 | -19 dB | le ressort et le piston se reposent dans le corps |
| 4960 | serre · vis, bouchon_d | `doux-toc` | attaque (0 ms dans l'extrait) | 4960 → 5260 | -15 dB | vissé à fond : toc |
| 5000 | coupe | `doux-decoupe` | attaque (0 ms dans l'extrait) | 5000 → 5320 | -12 dB | le piston et le pignon s'ouvrent dans le même plan |
| 5500 | tu_ouvres | `doux-bulles` -3 dt | debut (0 ms dans l'extrait) | 5500 → 7500 | -17 dB | l'huile passe par la bille ouverte |
| 7500 | ressort_comprime_a_fond | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 7500 → 7800 | -14 dB | la porte est grande ouverte, le ressort est serré |
| 8900 | clapet_se_ferme | `doux-toc` | attaque (0 ms dans l'extrait) | 8900 → 9200 | -12 dB | la bille retombe sur son siège |
| 14150 | on_serre | `doux-cliquet` -3 dt | debut (0 ms dans l'extrait) | 14150 → 14816 | -16 dB | la vis tourne |
| 14850 | porte_ralentit | `doux-toc` -2 dt | attaque (0 ms dans l'extrait) | 14850 → 15187 | -15 dB | vis serrée |
| 18750 | on_relache | `doux-tic` -4 dt | attaque (0 ms dans l'extrait) | 18750 → 18838 | -20 dB | la porte est lâchée, la bille se ferme |
| 20333 | lieu_revient | `amb-interieur-nuit` [1–5 s] | debut (0 ms dans l'extrait) | 20333 → 23467 | -18 dB | le lieu revient puis s'efface : son air monte et retombe avec lui, à travers la boucle |
| 20570 | coupe_refermee | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 20570 → 20870 | -11 dB | le corps se referme |

## Les événements sans entrée dans `sons`

- `lieu_s_efface` : sert d'instant à `amb-interieur-nuit` (lieu_revient)
- `filet_lache` (3 : vis, bouchon_g, bouchon_d) : rien ne l'entend
- `retour` (9 : vis, bouchon_g, bouchon_d, piston, joint_piston, bille, ressort, joint_g, joint_d) : rien ne l'entend
- `filet_reprend` (3 : vis, bouchon_g, bouchon_d) : rien ne l'entend
- `pignon_mord` : rien ne l'entend
- `tu_laches` : rien ne l'entend
- `huile_pressee` : rien ne l'entend
- `trou_cercle` : rien ne l'entend
- `gros_plan_trou` : rien ne l'entend
- `filet_mince` : rien ne l'entend
- `on_passe` : rien ne l'entend
