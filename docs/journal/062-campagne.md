# 062 · campagne.js — journal

## 01/12 — lecture et parti pris

- Sol de la maquette : UN shader (anneau au-delà de `LAND.near` + disque de comblement en fondu sur `high` + colline gaussienne, mêmes uniformes) qui dessine la carte de nuit en coordonnées du monde : champs en damier tourné (sillons fondus par `fwidth`), haies, bois (masse sombre, cimes en points), routes (distance à 14 segments, largeur ≥ 1 px), halos des villages et cours des fermes, courbes de niveau sur la colline. Brouillard du plateau inclus (chunks three).
- La zone et le petit cercle dans ce même shader : disque flou signal → en `shrink` rayon en log, centre glissant de l'antenne vers le fossé (le fossé reste dedans), teinte → veille, bord net en trait, **rayon plancher 14 px** (jamais un point).
- Satellites : pas l'import du 049 (son `buildSky` place ses satellites à ses propres coordonnées, avec sphères et anneaux à éteindre) ; deux satellites de verre de la même forme (corps, deux ailes à cellules, parabole), qui dérivent lentement.
- Lumières de village : `Points` à taille fixe en pixels (disque doux), semés (`rng`).
- Message : trois traits pointillés à un seul tiret (dashOffset) = tête + traîne dégradée, sans allocation.
- Salle : canevas de carte dessiné une fois (même campagne), disque signal en surimpression, cercle veille qui apparaît d'un coup (opacité, jamais d'échelle).

## 01/12 — construit et vu (7 planches lues ; la salle reste dans ce fichier, pas de secours.js)

Planches : `.cache/planches/062/campagne/p1–p7.jpg` (essais `e1–e7.json`).

- p1 : tout tient, mais le trou de `LAND.near` faisait une ellipse noire à high 0 ; satellites hors cadre dans VIEW.wide ; carte du haut trop sombre ; salle : l'opérateur coupé au bord.
- p2–p3 : sol en un disque, coupé seulement sur la bande du sol du 025 (x ROAD_X ± 4500, z −8000…36000) tant que high < 0,98 ; gain du sol ×1,8 et brouillard propre au sol (densité ×0,55) : la maquette se lit enfin de loin. Salle : la pose `room` de l'architecte coupe l'opérateur ; nouvelle pose (az 6, d 420) = le dos, le casque, l'écran au-dessus.
- p5 : **le point vert invisible vu d'en haut** : à 5 km, 30 cm au-dessus du sol = même profondeur (z-fight). Le point, son halo, les fenêtres des fermes et les lumières des villages sont dessinés sans test de profondeur (`over`). Arc du message abaissé (bosse 15 m au lieu de 45 m : sinon il tombe du ciel sur l'antenne).
- p7 : VIEW.wide final, le point vert vu d'en haut (cœur ≈ 5 px), le disque qui avale tout.

### Les poses qui cadrent (prêtes à coller dans VIEW)

- `wide: { ...P, tx: 0, ty: 0, tz: 0, d: 185000, az: -47, el: 14, fov: 46, shift: -140 }` — le fossé (les rais Wi-Fi, les fermes) à y ≈ 1180, l'antenne et sa lumière rouge à ≈ 960, les deux satellites à ≈ 600 ; les traits montent en V. (Avec les satellites du plan tels quels ; l'ancienne pose les laissait hors cadre.)
- `antenna: { ...P, tx: AX, ty: 4300, tz: AZ, d: 9000, az: -47, el: -4, fov: 34, shift: 0 }` — le mât en treillis plein cadre, ses panneaux, la lumière rouge ; à `send` 0,44 le flash veille sur les panneaux.
- `top` : celle de l'architecte est bonne (carte de nuit, routes, bois, villages, antenne en point rouge à courbes de niveau, fossé introuvable).
- `room: { ...P, tx: 0, ty: 118, tz: -70, d: 420, az: 6, el: 8, fov: 34, shift: 0 }` — l'opérateur de dos, casque, l'écran au-dessus (y ≈ 680–1220) ; le cercle est à gauche de sa tête, libre.
- `map` : celle de l'architecte est bonne (le cercle ≈ 70 px de rayon).

### Ce qui n'est pas au niveau

- VIEW.wide est un plan d'ensemble : l'antenne y fait ≈ 30 px (sa lumière la porte), les fermes ≈ 15 px. C'est la maquette qui le veut (satellites à 420–460 m, antenne à 0,8 km).
- La bande du sol du 025 se lit vue de VIEW.wide comme une dalle noire aux bouts francs (c'est le sol de fosse.js, pas le mien).
- Les champs gardent un air de damier vus d'en haut (lisible, mais régulier).

## À changer ailleurs

- `world.js`, dans `apply()` (le brouillard : l'antenne à 0,8 km, ses panneaux pleins à ≈ 15 % au lieu de 34 % ; le sol de la maquette a son propre brouillard, plus léger) :
  `      scene.fog.density = onBench ? bench.fog(d) : inRoom ? 0.0004 : MIX(0.000005, 0.0000012, S.high);`
- `world.js`, VIEW : `wide`, `antenna`, `room` remplacées par les trois lignes ci-dessus.
- fosse.js (à son agent ou au retoucheur) : vue de VIEW.wide (d 185000), le sol du 025 est une bande noire de 440 m aux bouts francs ; la fondre en bout (z) et la tenir au ton du sol voisin, ou la cacher quand la caméra est à plus de ≈ 50 000 cm.
