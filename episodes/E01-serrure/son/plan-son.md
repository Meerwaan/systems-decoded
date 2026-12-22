# E01 · le plan du son

Écrit par `node scripts/eclate.mjs E01 son` (`soundtrack()`) à chaque montage : ne pas le retoucher à la main.
Les instants viennent de `.cache/eclate/E01-serrure/son/events.json`, que `blender/eclate.py` écrit ; les sons, de `eclate.json → sons`.
Chaque son est calé sur sa transitoire, mesurée dans le fichier (le pied de la montée, à 15 dB sous la crête du coup) ; la colonne « instant » est celle de l'événement, à la milliseconde.

Piste : -27.3 LUFS intégrés, crête vraie -3.6 dBTP, limiteur -1.0 dB au plus (à 5.61 s), mixée en boucle (22 s).

| instant (ms) | événement · pièce | son | calé sur | joue (ms) | niveau | pourquoi |
| ---: | --- | --- | --- | --- | --- | --- |
| 1500 | devissage · vis | `doux-cliquet` | debut (0 ms dans l'extrait) | 1500 → 2060 | -15 dB | la vis de fixation se dévisse : un petit cliquetis |
| 2440 | ressort_libere · rs2 | `doux-ressort` | attaque (1 ms dans l'extrait) | 2439 → 2939 | -18 dB | les ressorts, libérés, s'allongent et rebondissent (un seul son pour les dix) |
| 4770 | pose · gc4 | `doux-tic` | attaque (0 ms dans l'extrait) | 4770 → 4840 | -18 dB | les cinq goupilles de clé retombent dans le rotor, une à une |
| 4815 | pose · gc3 | `doux-tic` | attaque (0 ms dans l'extrait) | 4815 → 4885 | -18 dB | les cinq goupilles de clé retombent dans le rotor, une à une |
| 4860 | pose · gc2 | `doux-tic` | attaque (0 ms dans l'extrait) | 4860 → 4930 | -18 dB | les cinq goupilles de clé retombent dans le rotor, une à une |
| 4905 | pose · gc1 | `doux-tic` | attaque (0 ms dans l'extrait) | 4905 → 4975 | -18 dB | les cinq goupilles de clé retombent dans le rotor, une à une |
| 4950 | pose · gc0 | `doux-tic` | attaque (0 ms dans l'extrait) | 4950 → 5020 | -18 dB | les cinq goupilles de clé retombent dans le rotor, une à une |
| 5600 | coupe | `doux-decoupe` | attaque (0 ms dans l'extrait) | 5600 → 5920 | -9 dB | la coupe s'ouvre |
| 8233 | goupille_tombe · gc0 | `doux-tic` | attaque (0 ms dans l'extrait) | 8233 → 8303 | -14 dB | ta clé : chaque goupille tombe dans son cran |
| 8267 | goupille_tombe · gc2, gc4 | `doux-tic` | attaque (0 ms dans l'extrait) | 8267 → 8337 | -14 dB | ta clé : chaque goupille tombe dans son cran |
| 8433 | goupille_tombe · gc1 | `doux-tic` | attaque (0 ms dans l'extrait) | 8433 → 8503 | -14 dB | ta clé : chaque goupille tombe dans son cran |
| 8467 | goupille_tombe · gc3 | `doux-tic` | attaque (0 ms dans l'extrait) | 8467 → 8537 | -14 dB | ta clé : chaque goupille tombe dans son cran |
| 9700 | rotor_tourne | `doux-cliquet` | debut (0 ms dans l'extrait) | 9700 → 10260 | -15 dB | le rotor part : cliquet |
| 10767 | pene_sort | `doux-toc` | attaque (0 ms dans l'extrait) | 10767 → 11067 | -12 dB | la came pousse le pêne : toc |
| 15708 | cle_bute · cle_voisin | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 15708 → 16008 | -11 dB | la clé du voisin force et bute : toc sourd |
| 16158 | cle_bute · cle_voisin | `doux-toc-grave` | attaque (0 ms dans l'extrait) | 16158 → 16458 | -11 dB | la clé du voisin force et bute : toc sourd |
| 20000 | coupe_refermee | `063-cassette` [1.106–1.31 s] -2 dt | attaque (10 ms dans l'extrait) | 19990 → 20216 | -10 dB | le quart se repose : laiton contre laiton, le cylindre est de nouveau entier |
| 20500 | lieu_revient | `amb-interieur-nuit` [1–5 s] | debut (0 ms dans l'extrait) | 20500 → 23500 | -18 dB | le palier revient puis s'efface : son air monte et retombe avec lui, à travers la boucle |

## Les événements sans entrée dans `sons`

- `lieu_s_efface` : sert d'instant à `amb-interieur-nuit` (lieu_revient)
- `envol` (19 : vis, bouchons, rs0, cg0, rs1, gc0, cg1, rs2, gc1, cg2, rs3, gc2, cg3, rs4, gc3, cg4, gc4, came, rotor) : rien ne l'entend
- `filet_lache` (1 : vis) : rien ne l'entend
- `retour` (19 : rotor, gc4, gc3, cg4, gc2, cg3, gc1, rs4, cg2, gc0, rs3, came, cg1, rs2, cg0, rs1, rs0, bouchons, vis) : rien ne l'entend
- `ressort_comprime` (1 : rs2) : rien ne l'entend
- `filet_reprend` (1 : vis) : rien ne l'entend
- `serre` (1 : vis) : rien ne l'entend
- `ligne_alignee` : rien ne l'entend
- `cle_retiree` : rien ne l'entend
- `voisin_entre` (1 : cle_voisin) : rien ne l'entend
- `goupille_trop_haute` (1 : gc2) : rien ne l'entend
- `voisin_sort` (1 : cle_voisin) : rien ne l'entend
