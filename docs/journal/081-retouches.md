# 081 — retouches du 21/12/2026 (un seul retoucheur, tout le film)

Planches avant (dessus) / après (dessous) : `.cache/planches/081/retouches/defaut-1.jpg` à `defaut-10.jpg`. Les fichiers d'avant : `.cache/planches/081/retouches/avant/`.

| # | Défaut | Correction | Vérifié à |
| --- | --- | --- | --- |
| 1 | 11,4 → 12,2 flou, tourelle minuscule | **coupe neuve à 11,62** (dans le souffle) : sa voiture tenue nette avec « Limite 90 » (10,99 → 11,5), puis la tourelle plein cadre, tournée vers le couchant, qui grossit jusqu'à `VIEW.head` ; `dark` négatif (−0,6 → 0) = soir plus clair | 11,4 → 13,22 |
| 2 | onde = tache blanche devant la vitre | `voitures.js` : tourelle ouverte, les fronts naissent à l'antenne éclatée (`SRCX`), pas de 15 cm, bords nets, comptés depuis le premier ; caméra sur le flanc de l'antenne (`FLANK`) | 16,1 → 16,8 |
| 3 | « Au cœur » flou, étiquette sur l'objectif | la caméra part à 19,76 et arrive à 20,75 ; `hiCpu` 0,12 s plus tôt ; PROJECTEUR sous le projecteur | 19,75 → 21,0 |
| 4 | nez coupé, onde grise | `side` 130 → 210, focale 53 ; ta voiture seule : fronts comptés depuis elle (nets), fins, pleins | 26 → 30,2 |
| 5 | seuil sombre, tourelle petite | la caméra passe AU-DESSUS des deux voitures et de la ligne, finit sur la tourelle ; `dark` −0,5 puis retour | 34 → 36,65 |
| 6 | cadre vert, pivot sur « vite » | `guilt` 1 à 38,36 ; toi jusqu'à la fin de « vite » (39,49), **coupe neuve à 39,62** sur lui | 38,5 → 39,68 |
| 7 | « À VÉRIFIER » coupée | `interieurs.js` : elle apparaît avec la vérification (46,2), quand elle tient en entier ; « CLICHÉ 1/1 » aligné dessus | 45,6 → 46,95 |
| 8 | cliché minuscule | fin à d 110 au lieu de 176 | 46,95 |
| 9 | ta voiture sort à gauche | `side` −170, recul | 49,0 → 49,8 |
| 10 | console vide, bois orangé, bords | `seal` 0,82 dès la coupe, posée sur « l'avis » ; bois et lampe moins orangés ; d 101 | 51,78 → 55,3 |

Frôlement 1,0 → 1,3 et contournement 7,1 → 7,6 : rien ne traverse la caméra, aucune image vide. Rien changé.

## Pour le son
- 11,62 est une coupe (plus un élan de 11,6 à 12,3) ; ensuite poussée continue jusqu'à 13,26.
- 39,62 est une coupe (plus de pivot 39,25 → 39,88).
- 34,3 → 35,2 : passage au-dessus des voitures (plus entre elles, plus de passage à 35,4 → 36,6) ; accélération jusqu'à 36,66.
- 51,77 : l'enveloppe est déjà là et glisse lentement ; elle se pose à 52,64 → 52,94.

## Retouche du 21/12, second passage (trois reprises)

Fichiers d'avant : `.cache/planches/081/reprises/avant/`. Planches finales : `r1.jpg`, `r2.jpg`, `r3.jpg`, `raccords.jpg` (même dossier).

| # | Défaut | Correction | Vérifié à |
| --- | --- | --- | --- |
| 1 | « On l'ouvre » petit, terne, posé 0,3 s | `reveal` (FIRST, 1 de 13,26 à 15,38 puis 0) : pièces 20 % plus serrées sur l'axe, brume dorée derrière, arêtes claires, vitres un peu transparentes, écran vert. `explode` en 0,78 s au lieu de 1,3 (départ inchangé, 14,37). `VIEW.exploded` fov 39,4 → 35 | 13,9 → 15,75 |
| 2 | seuil vide et sombre | la caméra file à la tourelle, en fait le tour côté route et finit derrière elle, les deux voitures en face. `turn` (30° → 0, 35,3 → 36,25), `gold` (lumière dorée). `dark` remonte à 0,05 vers 35,2 : avec −0,5 la caisse au soleil brillait comme un flash | 34,2 → 36,67 |
| 3 | trace rouge sur le radiateur | `keep` : elle reste dans l'écran, vient au centre, s'élargit et s'épaissit ; l'écran s'assombrit derrière | 41,2 → 41,95 |

- L'écran du calculateur garde un fond vert faible dans tous les plans ouverts (18,42 → 22,1 et 40,87 → 42).
- Seuil : aucune voiture dans le cadre de ≈ 34,5 à 36,2. À 24 m de la ligne, une voiture et une tête à 35 % ne tiennent ensemble que vues de derrière la tourelle.

### Pour le son
- L'antenne part à 14,47, la caméra à 14,55, le projecteur à 14,63, le calculateur à 14,71 ; tout est posé vers 14,95 (avant : 15,3). Les deux `doux-tic` de 15,11 et 15,25 tombent maintenant après la pose.
- Seuil : la caméra accélère de 34,2 à 35,4, tourne jusqu'à 36,3.
