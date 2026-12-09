# 069 · tuyau.js — journal

Agent décor, fichier `episodes/069-coup-de-belier/src/tuyau.js`. Planches : `.cache/planches/069/tuyau/`.

## Lu
recette-agents, regles-image, standard-064, 069-decors (haut + § tuyau.js), plan.js, world.js, bouchon, build3d (API), finish.js (chaînage `onBeforeCompile`), helico.js du 064 (`glowSprite`).

## Choix de construction (premier jet)
- **Une seule matière « ligne »** (cuivre, laiton, caoutchouc, chrome, eau) : `solid()` + `onBeforeCompile` qui lit deux attributs par sommet, `aS` (abscisse PATH du sommet) et `aW` (poids du saut). Le front est une émission signal **dans** la matière (bande `FRONT.len`, tête nette, queue qui s'efface vers la vanne) ; le saut est `transformed += aW · uJolt`. Le grain `finish` du kit se chaîne derrière (clé de programme distincte).
- **Le saut** : sans mémoire (le rendu tourne sur trois navigateurs en parallèle : une mémoire « dernier coup » sauterait à chaque début de tronçon). Deux sinus 7 Hz et 5,6 Hz (battement à 1,4 Hz : on lit des coups), amplitude `(jolt − 0,4) / 0,6`, ≤ 1 cm à C1, poids en bosse entre les colliers (0,95 dans la travée de C1, 0,2 à 0,3 ailleurs, 0,06 à 0,1 aux colliers, 0 à l'applique et dans la dalle). **L'amorti est celui que les actes donnent à `jolt`** (monter à 1, laisser redescendre) : écrit pour les actes.
- **Les filets d'eau** (coupe) : une phase intégrée (`flow` × 21 cm/s par m/s), avec repli `flow × 21 × time` après un saut de temps. Risque connu : une image parasite si une frontière de tronçon du rendu tombe pendant que les filets coulent.

## Construit (état final, `npm run check -- 069` passe)
- **Le tube** : un seul balayage le long de `ROUTE` (applique → C2 → course → C1 → montée → dalle), 720 tronçons, cuivre `0xa4664a` rugosité 0,3, `metal` 0,45, sans le grain `finish` (il faisait des anneaux de tube annelé). `aS` suit `PATH` par stations (applique 81, C2 86, C1 186, sol 291).
- **C1 et C2** : coudes à souder (manchon sur le coude, deux emboîtures, une bague de brasure à chaque bouche, un ton plus sombre). Les bagues de C1 **blanchissent** (signal → ink brûlé, émission ≤ 2,4) quand le front passe à ± 13 cm de C1 et que `jolt` > 0,6.
- **Cinq colliers** : bande, deux pattes et leurs vis, bossage, contre-écrou, tige filetée dans le parpaing (axe à 2 cm du mur). Ils claquent avec le tube (fraction du saut).
- **Le robinet** : applique, six pans, corps sphérique, six pans, filetage 3/4" mâle (rainures lisibles), tige et manette quart de tour chromée (ouverte, dans l'axe). Laiton désaturé `0xb39159`.
- **Le flexible** : caoutchouc gris mat, écrou six pans chromé + douille à chaque bout. Deux formes en cibles de morphing (`fitted` 0 : écrou sur la sortie z 9 ; 1 : sur le té z 14) et un **fouet** (cible 2, 8,5 Hz) quand le front plein (surge > 0,55) le traverse.
- **L'électrovanne** : corps plastique gris foncé en deux moitiés (−x plein ; +x en verre `asShell` ordre 12 quand `see`, plein et coupé quand `cut`), chapeau, bobine cuivre et deux cosses, noyau acier + membrane noire sur un siège : `valve` 1 → membrane 0,75 cm au-dessus du siège ; 0 → posée.
- **La coupe** (`cut`) : un tronçon droit de flexible (z 1 → 12) et la vanne coupés dans leur longueur (tranches ink), l'eau en demi-colonne sombre et ses **filets ink** qui filent vers le clapet à `flow` × 21 cm/s, figés à 0 ; le front y vire en bande signal. Les moitiés −x **montent hors du cadre** (34 cm) de 0 à 1. **À `cut` > 0,02, le vrai flexible et l'écrou d'arrivée disparaissent** : la coupe s'entre sur une coupe de montage.
- **Le manomètre** : boîtier chromé, cadran ink gradué 0 → 30 (majeures tous les 10, sans chiffres), « bar », aiguille sombre ; tourné vers la pose `section` (az −50). Lisible à 270 px.
- **La fuite** : goutte (perle 0 → 0,4, puis une goutte qui grossit et tombe toutes les 1,5 s, en chute libre) ; **tache** multiplicative (assombrit comme l'humidité, jamais un film clair) au dos du plâtre, sous C1, 6 → 46 cm de haut avec une auréole ; visible seulement avec `xray`.
- **Le front** : émission dans la matière (≤ 2,5, bornée), plus deux lumières qui ont un endroit (cœur à la tête, plus doux sur la queue), cachées en coupe. Pas d'anneau, pas d'onde qui sort de l'eau.
- **L'aller-retour** (`trace`) : trait ink 5 px sur un lit sombre 11 px (sinon invisible sur le plâtre clair), dessiné par-dessus tout, tête lumineuse ink ; il s'allonge de 0 à 291 puis se rétracte.
- **Le voisin** (`twin`) : la même ligne, miroir z → −25 − z, robinet nu, saute avec `twin` (phase décalée).

## Planches (7 images lues + la planche du 064)
- p1 : tout tient ; défauts : laiton trop jaune, écrou d'arrivée dans la coupe, lumière du front trop faible au crochet, trait d'aller-retour invisible sur le mur clair → corrigés.
- p2/p3 : grain `finish` = tube annelé → éteint sur cuivre et caoutchouc ; tache « silhouette d'ombre » → reprise ; vieux flexible visible à mi-coupe → masqué.
- p4 : le saut se voit d'une image à l'autre mais faiblement à 1 cm → **amplitude portée à 1,3 cm à C1** (au lieu de « jusqu'à 1 cm » du plan des décors) et travées voisines plus souples (0,35 à 0,45).
- p5 (zones TikTok) : « run de face » est la plus forte image du tube ; le crochet actuel (POSE0) montre un tube trop petit sous le titre.
- p6/p7 : tache sous C1, multiplicative : lisible, sobre.

## Poses qui cadrent bien (prêtes à coller)
- **run de face** (le front qui arrive sur toi le long de la course, le cuivre allumé, un collier au premier plan) : `{ ...P, ...T(0, 105, -3), d: 45, az: -75, el: 8, fov: 40, shift: 0 }` avec `front` 120 → 170, `jolt` 1.
- **valve** plus près : `{ ...P, ...CLOSE, ...T(22, 79, 16), d: 30, az: 62, el: 20, fov: 34, shift: 0 }`.
- **raccord** (VIEW actuel) : bon pour le blanchiment (front 175 → 200, `jolt` 1) et pour la fuite (`leak` 0 → 1, `jolt` 0,38).
- **section** (VIEW actuel, d 46) : la colonne, la vanne, le manomètre tiennent ensemble ; d 32 coupe la vanne.

## Pour les actes
- Le saut n'a pas de mémoire : **un coup = monter `jolt` à 1, le laisser redescendre** (≈ 0,8 à 1,5 s). Tenu à 1, le tube tremble sans fin (battement 1,4 Hz).
- La queue du front est toujours côté vanne (s plus petit) : un front qui revient vers la vanne garde sa tête vers C1 — le dessiner en aller seulement, ou baisser `surge` au retour.
- `cut` > 0,02 remplace le flexible réel par le tronçon de coupe : entrer en coupe sur un `cut()`.
- Les filets de la coupe intègrent `flow` dans le temps : une image parasite possible si une frontière de tronçon du rendu parallèle tombe pendant qu'ils coulent (à surveiller dans `qa`).

## À changer ailleurs
- `world.js` → `VIEW.run` : `run: { ...P, ...T(0, 105, -3), d: 45, az: -75, el: 8, fov: 40, shift: 0 },` (le front qui arrive de face ; candidate de première image à poser sur la planche des quatre).
- `world.js` → `VIEW.valve` : `valve: { ...P, ...CLOSE, ...T(VALVE.at[0], VALVE.at[1] + 1, VALVE.at[2] - 1), d: 30, az: 62, el: 20, fov: 34, shift: 0 },`
- `buanderie.js` (le voisin) : sa machine doit être le **miroir** de la tienne par z → −25 − z (pas une rotation de 180°), sinon le flexible du voisin (miroir) n'arrive pas sur son arrivée d'eau.
- `docs/069-decors.md` § tuyau.js : « jusqu'à 1 cm à `jolt` 1 » → « jusqu'à 1,3 cm » (lisibilité à 270 px).

## Retouche du 08/12, seconde passe (retoucheur)
- 59,5, masse rosée floue en bas du cadre : c'est l'écrou du flexible sur le té, marqué `PATH.flex + 2` (69), à 3 cm sous la tête tenue à `PATH.tee − 0,005`. La bande du front l'éclairait. → Nouvel uniform `uClip` : la bande est coupée à 1 → 2,5 cm sous la tête (`sdBand *= 1 − uClip · smoothstep(1, 2.5, sdX)`). `uClip = fitted · smooth(flex − 3, flex + 2, front) · (1 − smooth(tee, c2, front))` : il entre et sort en rampe, donc la queue ne réapparaît d'un coup sur aucune image. L'écrou est maintenant éteint, gris et flou. Vérifié à 59,5 (avec `front` −1 à côté : même gris).

## Retouche du 08/12, « les 10 premières secondes » (retoucheur)
- Nouveaux nombres (world.js) : `shock` (âge 0 → 1 d'un coup vu, ≈ 1,1 s) à `shockS` (cm le long de PATH) : un anneau signal face à l'œil qui s'étend depuis le collier frappé (rayon monde 0,8 → 8,3 cm, borné à 300 px, sans test de profondeur), un éclair blanc les premières images, 280 grains de plâtre projetés dans le plan de la cloison, freinés, qui tombent. Fonction pure de l'âge (rendu en tronçons). Le coup est le TUBE contre son support : rien ne sort de l'eau.
- `hot` (0–1) : le front plus lumineux (émission × 1,55, tête × 1,9). `zap` (0–1) : éclair veille sur la bobine de l'électrovanne (vu avec `see`).
- Vérifié à 0,04 · 1 · 3,42 · 4,68 · 10 · 11 (`.cache/planches/069/patate/apres-*.jpg`).
