# E90 · le plan du son

Écrit par `node scripts/eclate.mjs E90 son` (`soundtrack()`) à chaque montage : ne pas le retoucher à la main.
Les instants viennent de `.cache/eclate/E90-groupe-de-securite/son/events.json`, que `blender/eclate.py` écrit ; les sons, de `eclate.json → sons`.
Chaque son est calé sur sa transitoire, mesurée dans le fichier (le pied de la montée, à 15 dB sous la crête du coup) ; la colonne « instant » est celle de l'événement, à la milliseconde.

Piste : -27.2 LUFS intégrés, crête vraie -7.0 dBTP, limiteur 0.0 dB au plus (à 0.00 s), mixée en boucle (22 s).

| instant (ms) | événement · pièce | son | calé sur | joue (ms) | niveau | pourquoi |
| ---: | --- | --- | --- | --- | --- | --- |
| 94 | goutte_entonnoir | `doux-plic` | attaque (0 ms dans l'extrait) | 94 → 314 | -9 dB | la goutte tombe dans l'entonnoir |
| 1320 | devissage · vis | `doux-cliquet` +2 dt | debut (0 ms dans l'extrait) | 1320 → 1819 | -15 dB | chaque pièce filetée se dévisse : un petit cliquetis |
| 1420 | devissage · chapeau | `doux-cliquet` -2 dt | debut (0 ms dans l'extrait) | 1420 → 2049 | -15 dB | chaque pièce filetée se dévisse : un petit cliquetis |
| 1500 | devissage · rob_ecrou | `doux-cliquet` | debut (0 ms dans l'extrait) | 1500 → 2060 | -15 dB | chaque pièce filetée se dévisse : un petit cliquetis |
| 1550 | devissage · embout | `doux-cliquet` +1 dt | debut (0 ms dans l'extrait) | 1550 → 2079 | -15 dB | chaque pièce filetée se dévisse : un petit cliquetis |
| 1600 | devissage · presse | `doux-cliquet` -1 dt | debut (0 ms dans l'extrait) | 1600 → 2193 | -15 dB | chaque pièce filetée se dévisse : un petit cliquetis |
| 2505 | ressort_libere · ressort_soupape | `doux-ressort` | attaque (1 ms dans l'extrait) | 2504 → 3004 | -17 dB | le ressort de la soupape, libéré, rebondit |
| 4690 | pose · disque, joint | `doux-tic` | attaque (0 ms dans l'extrait) | 4690 → 4760 | -17 dB | chaque petite pièce se pose à sa place : une cascade de petits clics |
| 4810 | pose · tige_levee, clapet_joint | `doux-tic` | attaque (0 ms dans l'extrait) | 4810 → 4880 | -17 dB | chaque petite pièce se pose à sa place : une cascade de petits clics |
| 4850 | pose · ressort_soupape, clapet_ressort, clapet_disque | `doux-tic` | attaque (0 ms dans l'extrait) | 4850 → 4920 | -17 dB | chaque petite pièce se pose à sa place : une cascade de petits clics |
| 4900 | pose · clapet_torique | `doux-tic` | attaque (0 ms dans l'extrait) | 4900 → 4970 | -17 dB | chaque petite pièce se pose à sa place : une cascade de petits clics |
| 4900 | pose · clapet | `doux-toc` | attaque (0 ms dans l'extrait) | 4900 → 5200 | -15 dB | une pièce plus grosse se pose |
| 4940 | filet_reprend · embout | `doux-cliquet` +2 dt | debut (0 ms dans l'extrait) | 4940 → 5439 | -18 dB | elle se revisse |
| 4970 | pose · joint_plat | `doux-tic` | attaque (0 ms dans l'extrait) | 4970 → 5040 | -17 dB | chaque petite pièce se pose à sa place : une cascade de petits clics |
| 4980 | pose · rob_corps | `doux-toc` | attaque (0 ms dans l'extrait) | 4980 → 5280 | -15 dB | une pièce plus grosse se pose |
| 5010 | pose · collier, siege_d | `doux-tic` | attaque (0 ms dans l'extrait) | 5010 → 5080 | -17 dB | chaque petite pièce se pose à sa place : une cascade de petits clics |
| 5020 | filet_reprend · chapeau | `doux-cliquet` -1 dt | debut (0 ms dans l'extrait) | 5020 → 5613 | -18 dB | elle se revisse |
| 5060 | pose · bille | `doux-tic` | attaque (0 ms dans l'extrait) | 5060 → 5130 | -17 dB | chaque petite pièce se pose à sa place : une cascade de petits clics |
| 5140 | pose · tige, siege_g | `doux-tic` | attaque (0 ms dans l'extrait) | 5140 → 5210 | -17 dB | chaque petite pièce se pose à sa place : une cascade de petits clics |
| 5180 | pose · joint_tige2, joint_tige1 | `doux-tic` | attaque (0 ms dans l'extrait) | 5180 → 5250 | -17 dB | chaque petite pièce se pose à sa place : une cascade de petits clics |
| 5230 | filet_reprend · presse, rob_ecrou | `doux-cliquet` -2 dt | debut (0 ms dans l'extrait) | 5230 → 5859 | -18 dB | elle se revisse |
| 5350 | filet_reprend · vis | `doux-cliquet` +1 dt | debut (0 ms dans l'extrait) | 5350 → 5879 | -18 dB | elle se revisse |
| 5380 | pose · papillon | `doux-toc` | attaque (0 ms dans l'extrait) | 5380 → 5680 | -15 dB | une pièce plus grosse se pose |
| 5400 | serre · embout | `doux-toc` | attaque (0 ms dans l'extrait) | 5400 → 5700 | -13 dB | vissée à fond : toc |
| 5480 | serre · chapeau | `doux-toc` | attaque (0 ms dans l'extrait) | 5480 → 5780 | -13 dB | vissée à fond : toc |
| 5560 | pose · axe | `doux-toc` | attaque (0 ms dans l'extrait) | 5560 → 5860 | -15 dB | une pièce plus grosse se pose |
| 5620 | pose · manette | `doux-toc` | attaque (0 ms dans l'extrait) | 5620 → 5920 | -15 dB | une pièce plus grosse se pose |
| 5690 | serre · presse, rob_ecrou | `doux-toc` | attaque (0 ms dans l'extrait) | 5690 → 5990 | -13 dB | vissée à fond : toc |
| 5810 | serre · vis | `doux-toc` | attaque (0 ms dans l'extrait) | 5810 → 6110 | -13 dB | vissée à fond : toc |
| 5900 | coupe | `doux-decoupe` | attaque (0 ms dans l'extrait) | 5900 → 6220 | -9 dB | la coupe s'ouvre |
| 6450 | eau_arrive | `doux-bulles` | debut (0 ms dans l'extrait) | 6450 → 8333 | -17 dB | l'eau entre et court dans le groupe : des bulles, comme à l'image |
| 8333 | robinet_ferme | `doux-toc` +2 dt | attaque (0 ms dans l'extrait) | 8333 → 8601 | -12 dB | le quart de tour bute : le robinet est fermé |
| 9133 | eau_repart | `doux-bulles` [1.2–4 s] | debut (0 ms dans l'extrait) | 9133 → 11833 | -17 dB | l'eau repart |
| 9133 | robinet_ouvre | `doux-toc` +1 dt | attaque (0 ms dans l'extrait) | 9133 → 9417 | -12 dB | le quart de tour bute : rouvert |
| 9733 | clapet_s_ouvre | `doux-tic` -2 dt | attaque (0 ms dans l'extrait) | 9733 → 9812 | -16 dB | le flux pousse le disque du clapet |
| 11833 | clapet_claque | `doux-toc` -1 dt | attaque (0 ms dans l'extrait) | 11833 → 12151 | -11 dB | l'eau qui revient plaque le clapet sur son siège |
| 15300 | soupape_cede | `doux-tic` | attaque (0 ms dans l'extrait) | 15300 → 15370 | -16 dB | le disque de la soupape se lève |
| 17400 | goutte_soupape_tombe | `doux-plic` -2 dt | attaque (0 ms dans l'extrait) | 17400 → 17647 | -14 dB | une goutte se détache, au ralenti |
| 17533 | soupape_reposee | `doux-toc` | attaque (0 ms dans l'extrait) | 17533 → 17833 | -12 dB | la soupape se repose sur son siège |
| 20000 | coupe_refermee | `063-cassette` [1.106–1.31 s] -2 dt | attaque (10 ms dans l'extrait) | 19990 → 20216 | -10 dB | il se pose : laiton contre laiton, l'objet est de nouveau entier |
| 20500 | cave_revient | `amb-interieur-nuit` [1–5 s] | debut (0 ms dans l'extrait) | 20500 → 23500 | -18 dB | la cave revient puis s'efface : son air de nuit (ronron, lointain) monte et retombe avec elle, à travers la boucle |

## Les événements sans entrée dans `sons`

- `goutte_tombe` : rien ne l'entend
- `cave_s_efface` : sert d'instant à `amb-interieur-nuit` (cave_revient)
- `envol` (26 : manette, axe, vis, papillon, chapeau, presse, rob_ecrou, embout, collier, joint_plat, joint_tige2, joint_tige1, tige, siege_g, ressort_soupape, bille, tige_levee, siege_d, rob_corps, disque, joint, clapet_torique, clapet, clapet_ressort, clapet_disque, clapet_joint) : rien ne l'entend
- `filet_lache` (5 : vis, chapeau, presse, rob_ecrou, embout) : rien ne l'entend
- `retour` (26 : disque, joint, tige_levee, clapet_joint, ressort_soupape, clapet_ressort, clapet_disque, clapet_torique, clapet, joint_plat, rob_corps, embout, collier, siege_d, bille, chapeau, tige, siege_g, joint_tige2, joint_tige1, presse, rob_ecrou, papillon, vis, axe, manette) : rien ne l'entend
- `ressort_comprime` (2 : ressort_soupape, clapet_ressort) : rien ne l'entend
- `eau_s_arrete` : sert d'instant à `doux-bulles` (eau_arrive)
- `eau_chaude_redescend` : rien ne l'entend
- `pression_monte` : rien ne l'entend
- `evacuation` : rien ne l'entend
- `goutte_soupape_se_forme` : rien ne l'entend
- `goutte_boucle_se_forme` : rien ne l'entend
