# 079 · retoucheur, passe 2 — journal (15/12)

Liste fermée de la passe 2 (1 à 6). Fichiers touchés : `src/ballon.js`, `src/world.js`, `src/acte1.js`, `src/acte3.js`, `src/fin.js`. Ni `FIRST`, ni `POSE0`, ni `episode.json`, ni la voix. Planches : `.cache/planches/079/retouche2/` (p1 à p4, apres). `check` passe (les deux mêmes ⚠ qu'avant). `camera` : 2 % quasi fixe, aucune plage ≥ 1 s, 21 coupes ; de 7 à 11 s : 30 · 31 · 18 · 37 · 19 °/s.

## Retouche du 15/12 (passe 2)

| défaut | correction | vérifié à |
| --- | --- | --- |
| 1 · main en segments (54,8, ≈ 60) | `ballon.js` : `makeHand` remplacé par `makeArm`, la main et l'avant-bras peints du 076 (`douche.js`, passe 3 : phalanges effilées, pulpes, ongles, teinte par sommet, lumière qui traverse au bord), à l'échelle adulte (× 1,45), en miroir (main droite), une manche sombre retroussée. Levier : pulpes de l'index et du majeur posées sous le bout de la manette par marqueurs (plus de cotes à la main). Bouchon : tenu entre le pouce et la première phalange de l'index. La main du kit (`figure.js`, `hands: "real"`) n'est pas exportée hors de `makeFigure` (silhouette de verre) : non comparée | 53,0 · 54,8 · 55,3 · 56,5 (p4) ; 61,0 · 62,0 (p4) |
| 2 · goutte de la chute 47,6 | `fin.js` : `END_A…D` d 38 → 14 … 12,8, fov 30 : la goutte ≈ 30 px à 270 ; le duel garde l'ancien cadre (`END_W`). `ballon.js` : `pool`, la lumière de l'ampoule qui passe devant le ballon et tombe chaude sur le mur derrière l'évacuation, seulement quand `room` > 0,5 (chute et duel) ; `world.js` : l'entonnoir est caché sous d 15 (plus de flou blanc en bas) | 47,6 · 48,3 · 50,8 (p3), 47,6 (apres) |
| 3 · anneau noir 43,52 | `acte3.js` : `UNDER0/1` el −60 → −9 / −10, az −14 → −8, fov 50 : la bouche du tuyau n'est plus vue par-dessous ; la goutte claire pend sous une lèvre claire, devant le mur sombre | 43,3 (p3), 43,52 (apres) |
| 4 · coupe du ballon 28,6 | `ballon.js` : le coin coupé a une direction fixe (az −23) et de vraies faces de coupe sur ses deux bords : émail blanc, isolant (mousse pâle), cuve d'acier ; l'eau coupée aussi (son dégradé à plat : sombre en bas, rouge en haut, convection), plus de coques de verre (`jacketGlass`, `tankGlass` à 0), plus de bande de chauffe rouge sur l'intérieur. Tuyaux, raccords (`ballon.js`) et groupe, flexible, entonnoir (`world.js`, `mount`) cachés pendant la coupe : rien sous 1 600 hormis le lave-linge du lieu | 28,6 (p1, p2, p3, apres) |
| 5 · rythme 0–0,5 s et 7–11 s | `acte1.js` : la perle 0,05 → 0,58 en 0,8 s (deux fois plus vite) et la caméra pousse et tourne avec elle (d 56 → 51, az 15 → 20) — image 0 inchangée ; « s'il ne goutte jamais ? » : une vraie poussée sur le tartre (d 28 → 19,5, az −20 → 2) ; « Cette nuit, il chauffe » ouvre sur la moitié basse du ballon (le cadre de « chauffe » de la promesse, froid), le voyant s'y allume, puis recul jusqu'au ballon entier à « gonfle » | 0,04 · 0,4 · 7,9 · 9,0 · 9,3 (p1, p3) ; `camera` |
| 6 · néon 44,8 ; groupe 52,18 | `acte3.js` : `litSoupape` 0,65 → 0,4 sur « retombe » ; `fin.js` : `FOOT` d 135 → 100, `NEAR_LEVER` d 125 → 92 (le groupe ≈ 47 % de la largeur) | 44,8 (p2, p3) ; 52,4 (p1) |

## Reste à voir sur le prochain brouillon

- 0–0,8 s et 7–11 s : relancer `qa` (rythme) sur le brouillon — `camera` ne mesure que la caméra.
- 61–62 : la main au bouchon se lit (une main peinte qui tient un bouchon noir), mais l'axe du bouchon vers la bouche est à vérifier en mouvement.
- 28,6 : un point de lumière verte au coin haut droit du ballon (le contre-jour `mood` 0 = veille sur l'émail) : hors liste, non touché.
- 43,52 : à el −9, la bouche reste une fine ellipse sombre au-dessus de la goutte (plus d'anneau autour).

## À changer ailleurs

- `docs/079-actes-maj.md` point 2 : le climax « dessous » (43,10) est maintenant vu presque à niveau (el −9), pas par-dessous ; la chute (45,38 →) est un macro (d 14) contre une tache chaude sur le mur (`pool`).

Images lues : 6 (apres de la passe 1, p1, p2, p3, p4, apres).
