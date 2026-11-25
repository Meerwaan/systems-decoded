# 057 · acte1.js — retouche du 22/11

Agent `retoucheur`. Fichier : `episodes/057-machine-a-laver/src/acte1.js`. Planches : `.cache/planches/057/retouche-acte1/` (p1, p2, p3). Couture de sortie (22,38, `INSIDE2` et l'état) intacte ; `POSE0` / `FIRST` intacts.

## Défaut → correction → vérifié à
1. **Première demi-seconde, mouvement 1,5** → le sujet bouge plus fort dès l'image 1 : `knock` 0,8 → 1,25 en 0,1 s (FIRST reste 0,8 à l'image 0, la boucle retombe dessus), et la machine glisse déjà vers l'objectif avant le cran (`walk` W0 → W0 + 0,4 de 0 à « avance », linéaire). Le coup plus fort sur « place » passe de 1 à 1,45 pour rester plus fort. → vu à 0 / 0,17 / 0,33 (p3) ; **à mesurer sur le prochain brouillon** (`qa` → rythme), `look` ne le chiffre pas.
2. **Heurté 9,2 s** (le tour vers le dos : 78° et la visée qui traverse la machine en 2,3 s, 8:76 et 9:105 °/s) → une coupe nette sur le dos à 10,10 (quatre images avant « derrière », posée sur une image) ; avant elle, une poussée lente qui tourne encore (`TURN` az −60, d 445). `litTub` 0,3 passe dans l'état de la coupe ; plus de punch sur « derrière » (il tombait sur la coupe). → `camera` 8:12, 9:7 ; vu à 10,0 / 10,17 (p1, p2).
   **Heurté 13,6 s** et **12 s quasi fixe** (même cause : le glissé du large vers le hublot faisait un quart du chemin en 1,7 s puis le reste en 1,3 s) → `GLIDE` à mi-chemin sur « cartons » (tx 21, ty 62, tz 37, d 465, fov 45, shift 55) : vitesse régulière. `chip-toi` sort à « cartons » − 0,2 (sinon soulevé dans l'en-tête). → `camera` 12:19 (était 11), 13:29 (était 40) ; vu à 12,0 / 12,6 / 13,0 / 13,2 / 13,6.
   **Heurté 15,8 s** (bascule du hublot vers le carrelage, el 6 → 34 en 1,3 s) → une coupe à 15,80 (quatre images avant « avance ») sur `TILES0` (TILES un peu plus haut et plus loin), qui glisse vers TILES ; avant elle, la poussée de « tape » continue (`HIT2`). Punch de « tape » relâché en 0,35 s (fini avant la coupe). → `camera` 15:16, 16:20 (étaient 36, 39) ; vu à 15,77 / 15,80.
3. 12 s : voir 2.
4. **18,4 s, « Carrosserie abîmée » rouge sur rouge sombre** → l'étiquette descend (dy 40 → 95), hors de la flaque rouge sous la machine, sur le sol sombre, et entre trois images avant le mot (à 18,4 elle finissait d'apparaître) ; elle sort à « Ce » − 0,25 (à dy 120 elle frôlait les sous-titres en sortant). → vu à 18,27 / 18,4 / 18,8 / 19,1 (p3, dy 120 ; dy 95 non revu en image, contrôlé par `check`).
5. **11,2 s, la carrosserie déborde à droite** → le dos s'ouvre plus large et poussé à gauche : `BACK0` d 282, az −130, `side` 90 → `BACK2` d 268, az −134. → vu à 10,17 / 11,27 (p2) : la carrosserie tient dans le cadre.

## Reste à voir sur le prochain brouillon
- `qa` → rythme : la première demi-seconde (visée ≥ 3 comme les 010 à 014).
- 17 s : la bascule TILES → DENT (el 34 → −6 en 1,7 s) mesure 74 °/s à `camera` ; elle n'était pas dans la liste, `qa` dira si elle heurte.

## À changer ailleurs
- Rien (aucun son posé sur « derrière » dans `episode.json → sfx` : le punch retiré ne laisse rien orphelin).

## Images lues : 3 planches. `npm run check -- 057` : passe.
