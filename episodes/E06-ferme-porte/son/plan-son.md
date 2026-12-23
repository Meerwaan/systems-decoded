# E06 · le plan du son

Écrit par `node scripts/eclate.mjs E06 son` (`soundtrack()`) à chaque montage : ne pas le retoucher à la main.
Les instants viennent de `.cache/eclate/E06-ferme-porte/son/events.json`, que `blender/eclate.py` écrit ; les sons, de `eclate.json → sons`.
Chaque son est calé sur sa transitoire, mesurée dans le fichier (le pied de la montée, à 15 dB sous la crête du coup) ; la colonne « instant » est celle de l'événement, à la milliseconde.

Piste : -27.3 LUFS intégrés, crête vraie -3.6 dBTP, limiteur -0.4 dB au plus (à 21.80 s), mixée en boucle (22 s).

| instant (ms) | événement · pièce | son | calé sur | joue (ms) | niveau | pourquoi |
| ---: | --- | --- | --- | --- | --- | --- |
| 0 | sac_ecrase | `065-sac-courses` | attaque (346 ms dans l'extrait) | -346 → 1654 | -20 dB | le papier kraft se froisse |
| 550 | oranges_tombent | `doux-toc` -5 dt | attaque (0 ms dans l'extrait) | 550 → 950 | -15 dB | la première orange touche le carrelage |
| 860 | oranges_roulent | `doux-toc` -3 dt | attaque (0 ms dans l'extrait) | 860 → 1217 | -19 dB | une autre rebondit |
| 1900 | corps_s_ouvre | `doux-decoupe` | attaque (0 ms dans l'extrait) | 1900 → 2220 | -10 dB | le corps s'ouvre en deux |
| 1950 | devissage · vis | `doux-cliquet` -3 dt | debut (0 ms dans l'extrait) | 1950 → 2616 | -17 dB | la vis et les bouchons se dévissent |
| 2190 | envol · ressort | `doux-ressort` | attaque (1 ms dans l'extrait) | 2189 → 2689 | -16 dB | le ressort, libéré, rebondit |
| 4260 | serre · vis | `doux-toc` | attaque (0 ms dans l'extrait) | 4260 → 4560 | -16 dB | vissé à fond : toc |
| 4350 | coupe | `doux-decoupe` | attaque (0 ms dans l'extrait) | 4350 → 4670 | -13 dB | le piston et le pignon s'ouvrent dans le même plan |
| 5950 | ca_claque | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 5950 → 6250 | -8 dB | le piston arrive à fond, d'un coup : ça claque |
| 9320 | ca_reclaque | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 9320 → 9620 | -9 dB | le même claquement, vu du petit trou |
| 10000 | on_serre | `doux-cliquet` -3 dt | debut (0 ms dans l'extrait) | 10000 → 10666 | -15 dB | la vis tourne |
| 11000 | vis_serree | `doux-toc` -2 dt | attaque (0 ms dans l'extrait) | 11000 → 11337 | -15 dB | vis serrée |
| 12000 | goutte | `doux-plic` | attaque (0 ms dans l'extrait) | 12000 → 12220 | -17 dB | une goutte d'huile franchit le petit trou |
| 12900 | goutte | `doux-plic` | attaque (0 ms dans l'extrait) | 12900 → 13120 | -17 dB | une goutte d'huile franchit le petit trou |
| 13800 | goutte | `doux-plic` | attaque (0 ms dans l'extrait) | 13800 → 14020 | -17 dB | une goutte d'huile franchit le petit trou |
| 15020 | coupe_refermee | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 15020 → 15320 | -12 dB | le corps se referme |
| 15067 | lieu_revient | `amb-interieur-nuit` [1–5 s] | debut (0 ms dans l'extrait) | 15067 → 23933 | -18 dB | le hall revient puis s'efface : son air monte et retombe avec lui, à travers la boucle |
| 18200 | porte_touche | `doux-tic` -5 dt | attaque (0 ms dans l'extrait) | 18200 → 18293 | -15 dB | la porte se pose contre le sac, sans l'écraser |
| 21800 | porte_reclaque | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 21800 → 22100 | -5 dB | la porte frappe le sac : le coup sourd de la première image |

## Les événements sans entrée dans `sons`

- `lieu_s_efface` : sert d'instant à `amb-interieur-nuit` (lieu_revient)
- `filet_lache` (3 : vis, bouchon_g, bouchon_d) : rien ne l'entend
- `retour` (9 : vis, bouchon_g, bouchon_d, piston, joint_piston, bille, ressort, joint_g, joint_d) : rien ne l'entend
- `filet_reprend` (3 : vis, bouchon_g, bouchon_d) : rien ne l'entend
- `pose` (6 : piston, joint_piston, bille, ressort, joint_g, joint_d) : rien ne l'entend
- `ressort_pousse` : rien ne l'entend
- `piston_recule` : rien ne l'entend
- `huile_file` : rien ne l'entend
- `piston_recule2` : rien ne l'entend
- `trou_cercle` : rien ne l'entend
- `compte_gouttes` : rien ne l'entend
- `clapet_se_ferme` : rien ne l'entend
- `vue_large` : rien ne l'entend
- `porte_revient` : rien ne l'entend
- `porte_ralentit` : rien ne l'entend
- `porte_repart` : rien ne l'entend
