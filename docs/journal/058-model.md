# 058 · model.js — journal

## Fait
- Ballon : 32 panneaux d'icosaèdre tronqué (pentagone centré sur −x, le bas sur une couture), tuiles bombées avec épaisseur, couture creusée et assombrie dans le shader. Deux programmes à nous : plein (MeshPhysical patché : `squash` aplatit le côté frappé dans le vertex, `wave` en émissif), verre (lèvre + couture + remplissage des pentagones).
- Vessie de verre (bol + calotte qui se soulève), suspension (8 filins pleins + pastilles), capteur (module clair, fenêtre sombre, LED veille, halo doux).
- Trace : un seul shader sur un plan qui se tourne vers la caméra (lacet seulement) ; courbe, points d'échantillon, axe, pic + trait de datation + caret ; `stream` = fondu entre une couche figée et une couche qui défile à 5 cm/s (pas de saut quand `stream` varie).
- `makeBoot` (tige de verre lissée par stations, semelle extrudée, 7 crampons, lacets, bout lumineux ink → signal), `makeTrackCam` (boîtier ≈ 70 cm, objectif veille + halo, cône en 8 segments de traits, `flash`).
- `buildLab` : tireur (figure de verre, 2 souliers, swing en Catmull-Rom, contact résolu sur le ballon tel qu'il est), stroboscope (grille + flaque locales, bande de ligne + rideau, deux images de coureur à ±8 cm, 10 échantillons dont le 5e sur la ligne, flèche signal mesurée), caméra sur mât, cabine (bureau/chaise en verre, deux écrans à nous : image figée + trace datée, arbitre assis avec casque).

## Planche 1 (8 images)
- Ballon plein : se lit. Trace + pic : se lit.
- Éclaté : panneaux du fond chargés derrière la vessie ; capteur petit. → couronne (anneau autour de l'axe caméra, fond ouvert) + le ballon éclaté monte de 10 cm.
- Capteur : halo trop gros (bave). Onde : perd sa cohérence une fois éclatée → onde en espace monde.
- Tireur devant la caméra (z +16) → pied d'appui toujours côté −z.
- Soulier : tige invisible de profil → verre plus présent. Rayons X : coutures trop faibles.

## Planches 2 à 4 (24 images ; total lu : 32, deux au-delà du plafond de 30)
- Éclaté en couronne : tous les panneaux glissent entre 72° et 128° de l'axe de la caméra d'éclaté (az −40, el 16), le devant ET le fond ouverts ; le ballon ouvert monte de 10 cm (`RISE`), la trace avec lui. Le pentagone frappé (−x) se soulève seul de 6 cm le long de −x, fini à `explode` 0,45 : c'est lui que touche le soulier à `kick` 1.
- Onde en espace monde (le front balaie les pièces là où elles sont, ouvertes ou non) : se lit (vessie teintée, couronne gauche allumée, capteur qui s'embrase à 0,7).
- Capteur de près : module clair + LED + halo serré, filins jusqu'aux bords : se lit.
- Soulier : lignes de style (ligne de dessus, col, couture du bout) : se lit de profil et d'en haut.
- Stroboscope : les deux souliers se recouvrent (16 cm < longueur d'un soulier) ; la lecture tient sur les deux pointes (blanche derrière, signal devant), la flèche mesurée, les dix traits, la ligne. Image 1 en fantôme (45 %), sa pointe reste allumée (`tip`).
- Cabine : l'écran se lit parfaitement à az 45 (pictos à nous, ligne veille, orteil signal) ; l'arbitre est coupé au bord droit.
- Caméra du labo : NON validée. À 150 cm elle est à hauteur du coureur ; essayée à [−130, 300, −40] (code provisoire, retiré) : le cône se lit, le boîtier reste petit dans un coin.
- Après la dernière planche, sans la regarder : bande de ligne raccourcie (110 cm) aux bouts fondus, image 1 un peu plus présente.

## Poses vues (prêtes à coller dans world.js)
- ball : VIEW.ball tel quel.
- exploded : `{ tx: 0, ty: 21, tz: 0, d: 165, az: -40, el: 16, fov: 28, shift: 110, ...P }` (ty 21 : le ballon ouvert est monté de 10). Avec la jambe du tireur : même pose, `tx: -8, d: 190`.
- sensor : `{ tx: 0, ty: 21, tz: 0, d: 42, az: -36, el: 12, fov: 28, shift: 80, ...P, ...CLOSE }` (ballon ouvert).
- trace (défile / pic) : `{ tx: 0, ty: 33, tz: 0, d: 150, az: -40, el: 8, fov: 28, shift: 0, ...P }`.
- kick : `{ tx: -16, ty: 14, tz: 0, d: 110, az: -15, el: 4, fov: 28, shift: 60, ...P, ...CLOSE }` (jambe, soulier, ballon écrasé).
- strobe : VIEW.strobe tel quel.
- booth : `{ tx: -15, ty: 112, tz: 0, d: 230, az: 45, el: 14, fov: 30, shift: 60, ...P }` (vu : écran parfait, arbitre coupé à droite → à élargir, d 270).

## Ce que font les nombres
- pose : `explode` couronne + montée (0,6 : moitié avant ouverte et pentagone frappé levé) · `xray` verre (0,5 : tout verre, coutures et pentagones dessinés) · `squash` méplat côté −x (0,5 : ≈ 6 cm) · `wave` 0 → 0,7 front du côté frappé au centre, capteur qui s'embrase, puis s'éteint · `heart` LED + halo, respiration lente (≤ 3) · `trace` / `spike` / `stream` (pic avec `stream` 0 ; `stream` fond une couche figée dans une couche qui défile).
- update : `kicker` · `kick` 0 armé → 1 pointe sur le panneau frappé (ballon fermé, écrasé ou ouvert) → 1,3 accompagné au-dessus du ballon ; la pointe s'allume au contact · `lab` caméra, cône, stroboscope · `frames` 0,25→0,5 image 1 (flash de la caméra) · 0,5→0,75 image 2 (flash) · 0,8→1 la flèche · `ticks` les dix traits un à un (le 5e sur la ligne) · `booth` · `slide` la ligne de l'écran glisse et passe en veille.
- Ancres en plus : lab `A.arrow` (milieu des 16 cm), `A.tick` (le trait sur la ligne).

## À changer ailleurs
- world.js, VIEW.exploded : `exploded: { tx: 0, ty: 21, tz: 0, d: 165, az: -40, el: 16, fov: 28, shift: 110, ...P },`
- world.js, VIEW.sensor : `sensor: { tx: 0, ty: BALL.r + 10, tz: 0, d: 42, az: -36, el: 12, fov: 28, shift: 80, ...P, ...CLOSE },` (pour le ballon ouvert ; fermé : ty BALL.r)
- world.js, VIEW.kick : `kick: { tx: -16, ty: 14, tz: 0, d: 110, az: -15, el: 4, fov: 28, shift: 60, ...P, ...CLOSE },`
- world.js, VIEW.booth : `booth: { tx: -15, ty: 112, tz: 0, d: 230, az: 45, el: 14, fov: 30, shift: 60, ...P },` (puis d 270 si l'arbitre doit entrer en entier)
- plan.js, LAB.kicker : `kicker: [-34, 0, -16],` (le code pose déjà le pied d'appui côté −z, loin des caméras de l'établi ; la valeur doit le dire)
- plan.js, LAB.cam : `cam: [-130, 300, -40],` (proposition : à 150 cm, caméra et coureur à la même hauteur ; la pose du plan « Les caméras filment » reste à trouver sur planche)
- docs/058-actes.md, acte 2 : `frames` 0,5 → 0,75 sur « deux » (image 2), 0,75 → 1 sur « seize » (la flèche) ; ouvert, le ballon monte de 10 cm (viser ty 21).
