# L08 · c5-bain-controle.js — journal (agent chapitre, 25/11)

`HAND.c45` (368,97) → `HAND.c56` (478,07). Étape 4 (démoulage, bain), le test, étape 5 jusqu'à l'autoclave. `npm run check -- L08` passe (seuls avertissements : bruit des shaders, contraste à 164 s chez c2, bord du cadre 295–492 s).

## Lu
recette-agents, regles-image, recette-long (exigences, ratés, transitions), retention (grille, dispositifs), image § 2, L08-actes (haut commun + c5 + coutures c4/c6), L08-actes-maj, world.js (REST, AT, VIEW, HAND, seam), main.js, direct.js (match, path, cut, punch), threadCall, fact, createCallouts, journaux des trois décors (poses, états tenus), en-têtes et `update` de machines.js / lentille.js / oeil.js (filet), L04 c2 (idiome).

## Monté (un plan par ligne · raccord de la coupe)
- 368,97 seam c45 « in » (dip 0,25 sous la carte) : `D.match` direct avec `HAND.c45` mais `to` en SHARP (HAND.c45.to porte le CLOSE de VIEW.demold) ; la palette finit d'arriver (+x, `along` −60 → 0 en 1,4 s), `threadCall` « Celles qu'on jette ? On y arrive. » ; dof 5 seulement après la carte.
- 369,9 → 374,09 `demold` 3/4 (moule ≈ 40 %) : `heat` à kChauffe, `demold`+`grip` (un seul tween) à kSepare.
- 374,09 coupe (même place de l'image : le moule) en coupe `cut 1` : la lentille sur FC (étiquette « lentille »), grue vers BC levé et son anneau (étiquette « anneau de surplus »).
- 377,70 coupe sur le bain large (cuve ≈ 70 %, `demold` 0 pour que l'anneau ne flotte pas, voir plus bas), l'eau monte (kPlonge → ≈ le « plouf » à kBoire−1,15) pendant que la caméra plonge vers le moule du héros.
- 380,93 dip 0,2 → BANC filet (raccord : la plongée dans le moule devient le filet), `soak` 0 → 1.
- 382,20 mix 0,15 → `bathHero` (la lentille à la même place), `swell` 0 → 1 jusqu'à 384,67.
- 386,23 coupe en coupe `cut 1`, el 15 : la lentille mouillée flotte au-dessus du creux de FC, plus large que lui (« moule », « lentille mouillée »).
- 390,33 mix 0,2 → `filetClose`, `leach` à kSort.
- 396,10 coupe (même lieu) → `filet` `sil 1` (« silicone »), à kGlisserait la larme perle (`wetting` 0,05, « une larme »), à kTraite elle s'étale ; poussée de d 78 à 34.
- 405,10 mix 0,2 → `bathHero` (la goutte étalée → la lentille dans l'eau, même place), « eau pure », `mood` 1 à kChezToi, punch « forcément ».
- 411,93 dip 0,25 sous la carte « Le test » → `scanRig` (ctrl 1), une palette avance d'un pas sous les caméras (2,6 s) ; punch « Toutes » (fini à 416,77, avant la coupe).
- 416,83 coupe en continuant la poussée → plan bas (la lampe rasante et la cuvette), grue jusqu'à `scanTop` pendant que `dark` 0 → 1 (« anneau de lumière »).
- 424,83 / 426,43 / 428,27 trois coupes sur la même pose (la cuvette à la même place) : `defect` 1, 2, puis 0 → 3 à kBrise ; étiquettes « bulle », « poussière », « bord ébréché » (≈ 1,4 s chacune : la phrase n'en laisse pas plus).
- 430,33 coupe (même objet au centre) → la cuvette sous le jet d'air (`along = ST.reject.x`, `scan 0` : les caméras remontent, la cuvette reste par `dark 1`), « jet d'air » ; `reject` 0 → 1 de 432,47 à 432,91 (le « wow » est dans sfx à test4$).
- 432,93 coupe → l'objectif de la caméra vu d'en dessous (un disque clair dans un fût sombre).
- 436,03 mix 0,2 → OEIL `eye34`, `onEye 0`, oxygène veille (raccord de forme : le disque de l'objectif → ton œil, au même endroit).
- 438,83 mix 0,2 → `scanTop`, lentille suivante, anneau entier (« anneau intact » ; jamais « parfaite »).
- 441,43 coupe → la jauge (`sample` 0 → 1), « puissance », « diamètre » ; puis la jauge repart, `ride` 1 à 446,23 (`along` = `rideAt` : aucun saut), la lentille repart en accélérant (`sine.in`) jusqu'à la carte.
- 450,70 dip 0,25 sous la carte « Étape 5 » → `pack` (SHARP puis CLOSE), la palette finit son élan (`sine.out`, même vitesse) ; `blister`, `saline` (« eau salée »), `foil` 0,65, `seal`, `foil` 1 (scellé à 459,57, le son à blister$+0,04 ; « opercule d'aluminium »).
- 459,80 coupe → l'autoclave large (60 %), le chariot entre (2,1 s), « autoclave », la porte se ferme à kCocotte.
- 463,43 coupe dans la même poussée → l'intérieur aux rayons X (d 2500 → 2000), la vapeur, « 121 °C » à kDegres ; panneau « 20 à 30 min » 466,58 → 469,05.
- 469,10 coupe → le blister du héros dans la vapeur (CLOSE), lente orbite jusqu'à 476,87.
- 476,87 coupe sur `HAND.c56.from[0]` (l'autoclave d 4600) juste avant « personne », puis `seam(D, "c56", "out")`.

## Couture rendue (c56)
À 476,87 : l'autoclave entier (`VIEW.autoclave`, d 4600, SHARP), poussée `sine.in` jusqu'à d 3800 à 478,07 (la coupe de c6, la caméra va vite vers l'avant). État : USINE, `along` = `ST.autoclave.x`, `ride` 0, `blister` 1, `saline` 1, `foil` 1, `seal` 0, `pierce` 0, `fc` 0, `bc` 0, `scan` 0, `dark` 0, `door` 1 → 0 (477,07 → 477,97), `steam` 1 → 0 (476,95 → 477,85), `tempOn` 0 à 477,07, `etape` 5, `ctrl` 0, `mood` 0. Tous les tweens finis avant 478,07.

## Poses qui cadrent (vues sur planche)
- coupe du bain (deux tailles) : `{ tx: BX, ty: DY + 12, tz: BZ, d: 54, az: 0, el: 15, fov: 32, CLOSE }`, `cut 1` — à el 4, le dessus de l'eau fait une barre blanche en haut du cadre ; au-dessus de el 14 elle sort.
- `bathHero` : el ≥ 16 pour la même raison (la caméra est sous la surface de l'eau).
- blister (scelleuse et autoclave) : **az ≥ −12, el 34–37** ; à az −32 / el 22 le plastique plat renvoie le panneau du studio en grosse tache verte (la règle du L01).
- objectif de la caméra : `{ tx: SX, ty: DY + 72, tz: SZ, d: 96, az: -26, el: -30, CLOSE }`.
- jauge : `{ tx: SX, ty: DY + 13, tz: SZ - 70, d: 190, az: -36, el: 20, CLOSE }`, `sample` 1.
- autoclave large : `{ ...VIEW.autoclave, tx: ST.autoclave.x - 700, d: 4400, az: -44 }` ; intérieur : `{ tx: ST.autoclave.x, ty: 850, tz: 0, d: 2500, az: -32, el: 12, SHARP }`.

## Un cran en dessous (dit franchement)
- **430,3 → 432,9 le rejet** : recadré à d 150 sur la cuvette (vue à d 210 seulement, cuvette trop petite) ; **la cuvette entière disparaît** quand `reject` > 0,04 (seule la lentille devrait partir) ; le bac n'est pas dans le cadre (c6 s'ouvre dessus). `VIEW.reject` ne cadre ni le bac ni la cuvette (calcul : bac 32° sous l'axe, cuvette hors cadre à droite) ; des côtés (az ±90, −55, −130) la lentille de 14 cm fait 20 px dans un treillis : illisible.
- 374,1 → 377,7 la grue vers BC : fin recadrée (ty DY+52), non revue.
- 380,9 fin de la plongée : le moule ≈ 15 % sur la nappe d'eau (plan de passage, sous un dip).
- 463,4 → 469,1 l'intérieur de l'autoclave : chargé (anneaux de la coque, étagères, traînées).
- Non vus : 390–396 (`leach`), 405–411 (rappel, `mood` 1), 416,8–420 (le plan bas), 425–430 (les trois défauts), 441–450 (le départ en `ride`), 477 (la porte).

## Ce que qa risque de signaler
432,49 (la cuvette disparaît d'un coup) · 412,3 → 414,9 (une palette de 12 m passe sous les caméras en 2,6 s, treillis) · 446,3 → 450,7 (`ride` 1 en accélérant : rouleaux du tapis entre les palettes) · 380,93 (dip pendant la plongée) · 459,80 et 476,87 (gros plan → plan de 44 m, sans fondu) · 374,09 et 386,23 (passage instantané en coupe).

## À changer ailleurs
- `world.js` · `HAND.c45` : `to: { ...VIEW.demold, az: -36, ...SHARP },` (sous la carte) — c5 pourra alors reprendre `seam(D, "c45", "in", …)` ; c4 n'est pas touché (sa moitié « out » ne lit pas `to`).
- `world.js` · `VIEW.reject` : `reject: { ...P, tx: ST.reject.x + HERO.slot[0] + 4, ty: LINE.y + PALLET.t + 8, tz: HERO.slot[2] + 12, d: 150, az: -100, el: 40, ...CLOSE }, // state: scan 0, dark 1 (the cameras up, the cuvette shown)` — pour c1 (même instant).
- `lentille.js` (scan) : ne cacher que la lentille au rejet, pas la cuvette : `scan.visible = S.scan > 0.01 || dk > 0.01;` et `sLens.visible = !(S.reject > 0.04);` (avec l'anneau `dRing` / `dBroken` / `defBall` dans la même condition).
- `lentille.js` (moule) : l'anneau de surplus reste visible quand `bc` 0 et `demold` 1 (il flotte 40 cm au-dessus de FC) : `ringG.visible = rg > 0.005 && (S.bc > 0.5 || S.demold < 0.5);` — contourné ici par `demold` 0 au bain large.
- sfx : rien d'ajouté (au monteur-son : un souffle d'air à 432,47 existe déjà ; la porte qui se ferme 462,03 et le chariot 459,85 sont libres, dans les souffles).

Images lues : 30 (p1 8, p2 8, p3 8, p4 6), planches dans `.cache/planches/L08/c5-bain-controle/`.

## Retouche du 26/11 (agent retoucheur)
- **405 « une larme » illisible sur le disque blanc** → étiquette à gauche, (260, 330), sur le fond sombre du bloc → vu à 404,7 (lisible, hors du disque).
- **463,4 → 469,1 intérieur chargé** → le blister du héros devient le sujet : `CM` = `{ tx: CX, ty: DY + 40, tz: CZ, el: 24, CLOSE }`, d 420 / az −20 (463,43) → d 340 / az −14 (kDegres) → d 290 / az −10 / el 25 (469,10) ; la vapeur et la paroi de la coque derrière, floues ; `FOC(CX, 2000)` inchangé → vu à kDegres (465,71, la pose exacte du chemin) : blister net, aucun reflet vert à el 24.
- **469,5 → 476,5 sans mouvement** → `BOX` d 104 et une vraie poussée sur la voix : d 88 / az −5 (kCuit) → d 68 / az 4 / el 35 (kIntacte) → d 58 / az 10 (476,87) → `npm run camera` ne compte plus de plage fixe entre 463 et 477 ; la pose de fin vue à 476,5 (blister plein cadre, propre).
- **430,3 → 432,9 le rejet** → gros plan `JET` gardé jusqu'à 432,37 (vu à 431,5 : la cuvette et sa lentille au liseré se lisent) ; coupe quelques images avant le souffle sur un large depuis derrière le jet, `WIDE` = `{ tx: RX + 10, ty: DY − 50, tz: 250, d: 900, az: −165, el: 16, SHARP }` (sans changer `FOC`) : la buse, la cuvette, la traînée de la lentille et le bac dans le même cadre → vu à 432,60. L'étiquette « jet d'air » s'efface avant la coupe. `tObj` (432,93) inchangé.
- Couture c56 intacte (coupe à 476,87 sur `h56.from[0]`, `seam` out), aucun état touché.
- **Reste faible** : l'atterrissage dans le bac est caché par la palette (le fond du bac, y 560, est sous son niveau : il faudrait el ≥ 40, alors la cuvette sort du cadre) ; le haut du bac frôle la ligne de l'en-tête dans le large ; 430,6 → 432,4 reste une plage fixe pour `camera` (gros plan sur la lentille condamnée) ; à 431,5 le trait de « jet d'air » part hors champ (la buse est juste à gauche du cadre : `tz: RZ − 15` la ferait entrer, non essayé).
- `npm run check -- L08` passe. Images lues : 12 (p1 6, p2 6), planches dans `.cache/planches/L08/c5-bain-controle-retouche/`.

## Retouche du 26/11 (bis, agent retoucheur) — la vapeur
- **465 → 469 et 469,5 → 476,5 « aucun mouvement visible » (qa, rendu final)** → la cause : la vapeur du tambour (`steam` de machines.js) fait 150 traînées de 7 cm sur 24 m, aucune dans un cadre de 30 cm. Ajouté dans la partie vapeur de `machines.js`, pilotés par le même `steam` : `plume` (30 volutes fines, 1,3 à 2,4 cm, qui montent de 3 à 4 cm/s de l'opercule et autour, devant comprise) et `haze` (30 voiles de 4 à 8 cm, derrière, sur les côtés et au premier plan du plan intérieur, 9 à 14 cm/s). Chaque volute s'arrête sous la bande de l'en-tête (19 % du haut) à la pose la plus serrée qui la voit — h < 13,5 + 0,58 z au plan serré, h < 84 + 0,29 z − x/18 au plan intérieur — et aucune n'est entre la caméra serrée et le blister (projection de chaque trajectoire sur les poses du chemin, `.cache/planches/L08/c5-bain-controle-retouche2/geo.mjs`). Dans c5, `steam` 0 → 1 part de la coupe (463,45 → 464,55, `power1.out`) au lieu de 463,48 → 465,08. Aucune pose, aucune coupe, aucun autre état touchés.
- **En passant** : 11 traînées du tambour couraient sous la palette du héros, vues à travers la palette aux rayons X par le plan serré (7 cm à 55–115 cm/s) : elles courent maintenant de l'autre côté (x > héros + 420). Le plan large de 476,87 en montre la même quantité, autrement réparties.
- **Premiers essais ratés** (vus) : volutes fines et vives = de la pluie ; larges et courtes = des cartes grises. Version gardée : longues, fines, douces.
- **Vérifié** (mesures sur paires d'images à 1/30 s, avec / sans vapeur, même rangée de planche) : plan serré, vapeur sur 6 à 17 % du cadre (+24 à +30), 0 % dans la bande de l'en-tête, écart d'une image à l'autre 0,37–0,58 (0,29–0,39 sans vapeur) ; plan intérieur 0,24–0,27 (0,20–0,22 sans) : **gain faible là**. La couture c56 (476,87) intacte : coupe nette sur `h56.from[0]`. `npm run check -- L08` passe.
- **Non vu** : la version gardée n'a été lue sur aucune image (les 12 sont allées aux deux premiers essais) — à regarder sur le prochain brouillon à 464,5, 467, 471, 474, 476,5, et `qa` sur 463–477.
- **Reste** : les traînées du tambour qui passent dans le haut du plan intérieur (6, sous et derrière l'en-tête) et l'intérieur de la coque qui s'éclaire avec `steam` (pression) sont d'avant, non touchés.
- Images lues : 12 (8 + 4), planches et mesures dans `.cache/planches/L08/c5-bain-controle-retouche2/`.
