# 065 · magasin.js — journal du décor (le lieu)

2026-12-04. Fichier : `episodes/065-antivol/src/magasin.js` (remplace le bouchon, même API : `buildMagasin()` → `{ group, A, update(p, time, px) }`). Planches : `.cache/planches/065/magasin/`.

## Construit
- Magasin aux rayons X : sol en grille (carreaux de 60 cm, shader `fwidth`), plus clair sous la lumière de sortie (la flaque est dans le shader de la grille) ; murs, façade vitrée, plafond en traits ; deux vantaux coulissants (traits + verre très faible) ; dehors : trottoir en grille fine, bordure, chaussée, façades d'en face en traits, cinq fenêtres faiblement allumées, un lampadaire et son halo. Tout ce qui est X s'efface avec `shell`.
- Lumière de sortie : plafonnier, lentille, petit halo ; `SpotLight` vers le sol ; **rebond** = `PointLight` sous le sol (y −42), à l'aplomb du sac, intensité selon la profondeur du sac dans la flaque → éclaire le fond du sac, le dessous de la boîte et l'étiquette PAR DESSOUS.
- Quatre caisses en traits (tapis, scanner, tour, poste caissière, écran, TPE, plateau d'emballage) ; caisse héros : plateau plein sombre, tapis sombre, **plateau de désactivation** plein (arêtes claires, bobine en trait qui s'allume avec `zap`), trois anneaux ink qui montent (`zap`), lampe en cône serré sur le plateau quand `atTill`.
- Rayons du fond en traits faibles.
- Personnages (`makeFigure`, `shell`) : file (8, plus pâles, chacun sa pose : bras vers le tapis, téléphone, bras ballants), caissière (verre de la tête aux mains), vigile (casquette, radio, plus net), passant (sac de verre), toi (`hands: "real"`). **Cheveux** sombres sur l'arrière et le dessus de chaque tête : un corps de verre est le même de face et de dos ; le visage clair contre les cheveux dit de loin où regarde une tête (les têtes qui se retournent se lisent).
- Sac kraft plein, clair (parois chanfreinées, soufflets et leurs plis, revers sombre, anses en cordon torsadé qui se rejoignent dans ta main), fenêtre aux rayons X (bas de la face −x + fond) avec cadre clair ; dedans en verre : baguette qui dépasse, bouteille, brique. Boîte cadeau pleine (corps sombre, couvercle plus clair, ruban pâle, arêtes), jumelle de verre pour `glassBox`. Poche latérale (revers kraft) sur le haut de la face −x, côté +z.

## L'état
- `shell` : traits, grilles, verres, corps de verre (pas le sac, la boîte, les têtes).
- `walk` : ta place ; foulée de 70 cm (cycle 140) calée pour que les pieds soient joints à `walk` −8 ; amplitude qui s'éteint en approchant de −8 ; le sac pend au point où la main est demandée (connu : les actes visent juste), balance en retard, amorti.
- `peek` : kraft de la fenêtre et du fond qui s'efface (0 → 0,8), cadre clair, articles de verre qui apparaissent.
- `glassBox` : fondu plein → verre. `receipt` : le ticket monte de ta poche gauche (côté caméra). `crowd` : chacun à son tour (le plus proche d'abord, 0,08 d'écart), tête et épaules d'abord, puis les pieds ; bras qui retombent ; la caissière tourne les épaules en dernier. `guard` : deux vrais pas, regard sur toi. `door` : vantaux. `atTill` / `slide` / `zap` : boîte sur le tapis → plateau, anneaux. `passer` : traverse, invisible à 0 et 1.

## Planches
1. `p1` : poses de l'architecte avec le vrai sac : le sac monte dans le titre (A 39 %, B 71 %).
2. `p2` : sac descendu (shift −420…) : trop bas, éclairé 20–25 %.
3. `p3` : grand angle bas (fov 64) : 35–37 %, l'étiquette verte visible sous le fond du sac, la borne rouge derrière.
4. `p4`, `p5` : spot trop fort (tête blanche), rebond trop fort de près (dessous de boîte gris), grain d'usinage (`finish`) sur la boîte → éteint sur papier, boîte, comptoir, plateau. C 51 % (grâce à la borne rouge, pas au sac), D 17 % ✗.
5. `p6` : `tagBag` réglé : l'étiquette claire, lamelle verte, sur le dessous sombre de la boîte, en diagonale ✓.
6. `p7`–`p9` : `faceIn` repris depuis la rue (téléobjectif) ; cheveux ajoutés : le retournement se lit.
7. `p10` (avec en-tête) : POSE0 recalée 35 % (`alarm` 0), 36–37 % (`alarm` 1), 35 % à 0,3 s et 36 % à 0,7 s (caméra qui suit, tz = walk − 2) ; `tagBag` ✓ ; `tillTag` ✓ (étiquette claire à travers la boîte de verre, sur le plateau sombre, anneaux) ; `till` trop pâle (lampe baissée de 1,5e5 à 6e4 ensuite, **non revu**) ; `faceIn` à fov 17 + shift 120 perdait « toi » → garder la version `p9`.
- **Budget d'images dépassé : 56 vignettes lues pour 30.** Rien tiré après `p10`. `npm run check -- 065` passe (0 erreur).

## Poses qui cadrent (prêtes à coller dans `world.js`)
- `POSE0` : `{ tx: -8, ty: 48, tz: 108, d: 130, az: -34, el: -18, fov: 64, shift: -30, side: 0, roll: 0, drift: 0, dof: 0 }` : grand angle au ras du sol, sous le sac (≈ 37 % de la largeur, y 790–1180), le fond du sac ouvert sur l'étiquette verte, la borne derrière, tes jambes de verre qui cadrent. Pour suivre : même pose, `tz` = `walk` − 2.
- `faceIn` : `{ ...P, tx: 10, ty: 140, tz: 520, d: 1900, az: 171, el: 6.5, fov: 19, shift: 0 }` : depuis la rue, téléobjectif : le vigile de dos, toi de face entre les bornes rouges, la file derrière (les visages clairs apparaissent un à un). Depuis la porte, +x tombe à GAUCHE de l'image : **le vigile entre par la gauche**, pas par la droite.
- `bagDive` : `{ ...P, ...CLOSE, tx: -9, ty: 44, tz: -10, d: 92, az: 210, el: -16, fov: 32, shift: 0 }` (celle de l'architecte recentrée sur le sac à `walk` −8 ; à d 80 on est dans le sac).
- `tagBag` : `{ ...P, ...CLOSE, tx: BAGX - 3.45, ty: TAGY + 0.1, tz: -7.8, d: 16, az: 228, el: -30, fov: 30, shift: 0 }` : l'étiquette claire en diagonale sur le dessous sombre de la boîte, éclairée par dessous (az 228 = la diagonale de `benchTag`, tournée de 90° comme l'étiquette).
- `till` : `{ ...P, tx: TILLS[HERO_TILL].x, ty: COUNTER.h + 4, tz: 430, d: 110, az: -40, el: 32, fov: 32, shift: 0 }`.
- `tillTag` : `{ ...P, ...CLOSE, tx: PAD.pos[0], ty: COUNTER.h + 1, tz: PAD.pos[2], d: 46, az: -40, el: 50, fov: 30, shift: 0 }` (à d 20, la caméra touchait le verre de la boîte : un voile).
- `pocket` (fin, « autre magasin ») : `{ ...P, ...CLOSE, tx: -16.8, ty: 59.6, tz: -0.8, d: 24, az: -120, el: 6, fov: 30, shift: 0 }`.
- Candidates : C 51 % (c'est la borne rouge au premier plan qui éclaire, pas le sac), **D 17 % ✗ : sort**.
- Où sont les choses à `walk` −8 (sac au repos) : poignée (pivot) (−8, 80, −11) ; fond du sac y 30 ; boîte (−11,45, 30,9, −7,8) ; étiquette dessous à y ≈ 30,8 ; poche (−16,8, 59,6, −0,8).

## Pas encore au niveau
- `till` : comptoir trop pâle sur `p10`, lampe baissée sans revoir ; la boîte de verre (posée par `fin.js` dès la coupe) se lit mal sur un fond clair.
- `faceIn` : la file reste petite (≈ 12 % de la hauteur par personne) : le retournement se lit par les visages, pas par les corps.
- La pastille du plafonnier peut tomber sous l'en-tête dans les plans vus de la rue (halo réduit à 26 cm, 0,3).
- Toi : le corps de verre du kit domine le haut de l'image 0 (derrière le titre, sombre : le titre reste lisible).

## À changer ailleurs
- `world.js` : `export const POSE0 = { tx: -8, ty: 48, tz: 108, d: 130, az: -34, el: -18, fov: 64, shift: -30, side: 0, roll: 0, drift: 0, dof: 0 };`
- `world.js` (Merwan : « portique déjà au rouge ») : dans `FIRST`, `alarm: 0,` → `alarm: 1,` ; `acte1.js` ne passe plus `alarm` 0 → 1 sur `choc` (le `D.punch` et le son restent) ; conséquence voulue : l'horloge est signal dès l'image 0 (`main.js`).
- `world.js` `VIEW` : `faceIn`, `bagDive`, `tagBag`, `till`, `tillTag` remplacés par les lignes ci-dessus ; ajouter `pocket`.
- `docs/065-actes.md` (acte1, 11,82) : « il entre par la droite » → « il entre par la gauche ».
- `portique.js` / `acte1.js` : sur la caméra qui suit le sac (0,7 s), le voyant vert de la borne droite (147 cm) passe dans la zone du titre : le garder sous y ≈ 790 ou l'éteindre tant que le titre est là.
- `.cache/planches/065/candidates.json` : D sort (17 %).
