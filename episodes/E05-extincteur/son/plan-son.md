# E05 · le plan du son

Écrit par `node scripts/eclate.mjs E05 son` (`soundtrack()`) à chaque montage : ne pas le retoucher à la main.
Les instants viennent de `.cache/eclate/E05-extincteur/son/events.json`, que `blender/eclate.py` écrit ; les sons, de `eclate.json → sons`.
Chaque son est calé sur sa transitoire, mesurée dans le fichier (le pied de la montée, à 15 dB sous la crête du coup) ; la colonne « instant » est celle de l'événement, à la milliseconde.

Piste : -26.6 LUFS intégrés, crête vraie -4.1 dBTP, limiteur 0.0 dB au plus (à 0.00 s), mixée en boucle (22 s).

| instant (ms) | événement · pièce | son | calé sur | joue (ms) | niveau | pourquoi |
| ---: | --- | --- | --- | --- | --- | --- |
| 600 | goupille_tiree | `doux-tic` | attaque (0 ms dans l'extrait) | 600 → 670 | -12 dB | la goupille finit de sortir : clic, et rien ne part |
| 1700 | devissage · bouchon | `doux-cliquet` -2 dt | debut (0 ms dans l'extrait) | 1700 → 2329 | -16 dB | le bouchon et le cadran se dévissent : un petit cliquetis |
| 2150 | filet_lache · cadran | `doux-tic` | attaque (0 ms dans l'extrait) | 2150 → 2220 | -18 dB | le dernier filet lâche, la pièce s'envole |
| 2300 | filet_lache · bouchon | `doux-tic` | attaque (0 ms dans l'extrait) | 2300 → 2370 | -18 dB | le dernier filet lâche, la pièce s'envole |
| 2640 | ressort_libere · ressort_soupape | `doux-ressort` | attaque (1 ms dans l'extrait) | 2639 → 3139 | -17 dB | le ressort, libéré, rebondit |
| 4940 | pose · soupape | `doux-tic` | attaque (0 ms dans l'extrait) | 4940 → 5010 | -18 dB | chaque pièce du cœur se pose à sa place |
| 5020 | pose · siege | `doux-tic` | attaque (0 ms dans l'extrait) | 5020 → 5090 | -18 dB | chaque pièce du cœur se pose à sa place |
| 5240 | pose · poignee | `doux-tic` | attaque (0 ms dans l'extrait) | 5240 → 5310 | -18 dB | chaque pièce du cœur se pose à sa place |
| 5340 | pose · levier | `doux-tic` | attaque (0 ms dans l'extrait) | 5340 → 5410 | -18 dB | chaque pièce du cœur se pose à sa place |
| 5430 | serre · bouchon | `doux-toc` | attaque (0 ms dans l'extrait) | 5430 → 5730 | -14 dB | le bouchon vissé à fond : toc |
| 5480 | pose · goupille | `doux-tic` | attaque (0 ms dans l'extrait) | 5480 → 5550 | -18 dB | chaque pièce du cœur se pose à sa place |
| 5533 | coupe | `doux-decoupe` | attaque (0 ms dans l'extrait) | 5533 → 5853 | -10 dB | la coupe s'ouvre |
| 6750 | goupille_tourne | `doux-cliquet` | debut (0 ms dans l'extrait) | 6750 → 7050 | -19 dB | l'anneau fait un quart de tour |
| 7050 | scelle_casse | `doux-tic` | attaque (0 ms dans l'extrait) | 7050 → 7120 | -13 dB | le scellé cède |
| 7850 | goupille_sort | `doux-tic` +3 dt | attaque (0 ms dans l'extrait) | 7850 → 7909 | -15 dB | la goupille quitte ses trous |
| 9800 | gaz_pousse | `doux-pousse` | debut (0 ms dans l'extrait) | 9800 → 11100 | -25 dB | le gaz pousse sur l'eau : une note ronde qui descend avec la vague |
| 13050 | levier_serre | `doux-toc` | attaque (0 ms dans l'extrait) | 13050 → 13350 | -12 dB | le levier arrive en bout de course : la voie s'ouvre |
| 13900 | eau_monte | `doux-bulles` | debut (0 ms dans l'extrait) | 13900 → 19000 | -17 dB | l'eau court dans le tube, comme à l'image, puis sort |
| 16000 | jet | `doux-plic` | attaque (0 ms dans l'extrait) | 16000 → 16220 | -18 dB | les premières gouttes sortent |
| 19300 | levier_relache | `doux-toc` -2 dt | attaque (0 ms dans l'extrait) | 19300 → 19637 | -15 dB | le levier remonte, la voie se referme |
| 19933 | coupe_refermee | `doux-toc` -3 dt | attaque (0 ms dans l'extrait) | 19933 → 20290 | -13 dB | la cuve se referme |
| 20450 | scelle_revient | `doux-tic` | attaque (0 ms dans l'extrait) | 20450 → 20520 | -16 dB | la goupille et son scellé sont de nouveau en place |
| 20450 | lieu_revient | `amb-interieur-nuit` [1–5 s] | debut (0 ms dans l'extrait) | 20450 → 23600 | -18 dB | la pièce : son air monte et retombe avec elle, à travers la boucle |
| 20450 | lieu_revient | `doux-crepite` | debut (0 ms dans l'extrait) | 20450 → 23600 | -17 dB | le fauteuil brûle à l'image 0 : le feu s'entend avec la pièce, à travers la boucle (des petits poc de bois, aucun souffle) |

## Les événements sans entrée dans `sons`

- `lieu_s_efface` : sert d'instant à `amb-interieur-nuit` (lieu_revient), `doux-crepite` (lieu_revient)
- `envol` (15 : scelle, goupille, levier, axe, poignee, cadran, cadran_face, cadran_vert, cadran_rouge, aiguille, bouchon, siege, soupape, joint_soupape, ressort_soupape) : rien ne l'entend
- `retour` (15 : ressort_soupape, soupape, joint_soupape, cadran, cadran_face, cadran_vert, cadran_rouge, aiguille, siege, bouchon, axe, poignee, levier, goupille, scelle) : rien ne l'entend
- `ressort_comprime` (1 : ressort_soupape) : rien ne l'entend
- `filet_reprend` (6 : cadran, cadran_face, cadran_vert, cadran_rouge, aiguille, bouchon) : rien ne l'entend
- `voie_s_ouvre` : rien ne l'entend
- `aiguille_tombe` : rien ne l'entend
- `eau_passe_le_niveau` : rien ne l'entend
- `aiguille_revient` : rien ne l'entend
- `goupille_revient` : rien ne l'entend
- `goupille_reprise` : rien ne l'entend
