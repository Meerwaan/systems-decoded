# 059 · Canon à neige — journal de `model.js` (le système plein)

## Ce qui est construit

`buildCanon() → { root, A, update(P, time, px) }`, API du bouchon gardée (ancres, nombres lus). 865 lignes.

- **Le site** (caché sur l'établi, `bench` 1) : la dalle (`PAD`, dessinée 30 cm de profondeur), le regard (`HYDRANT`) avec son couvercle ouvert, le flexible d'eau du regard au pied de la tour, le câble d'alimentation jusqu'au bas de l'armoire.
- **Le mât** : platine, 8 boulons, 4 goussets, tube Ø 18 jusqu'à y 186, couronne d'orientation (tourelle, y 186–208), cadre du berceau (x −27..46) et tablette du compresseur ; deux selles sous le capot (s −62 et s 12) avec leurs jambes ; la colonne montante d'eau sur la face +z (3 colliers), le coude qui ressort au-dessus du berceau.
- **L'armoire** (face −x) : porte, poignée, charnières, auvent, colliers, presse-étoupes, **voyant veille** (dôme + lunette + halo de 9 px minimum).
- **Le capot** (coque Ø 124, lèvre avant, bride arrière, 2 bandes, 2 anneaux de levage, plaque sans texte) et sa **grille arrière** (5 anneaux, jante, 12 rayons, moyeu), le **moteur** (14 ailettes, boîte à bornes, 4 bras), le **moyeu + ogive**, l'**hélice 7 pales** (pas 32°) et le **disque flou** qui la remplace à pleine vitesse (7 ombres qui tournent à 0,15 tr/s).
- **La couronne** : **trois arcs = trois rampes** (bas 122–238°, −z 242–358°, +z 2–118°), raccords à 0/120/240°, 6 pattes vers la lèvre du capot ; 8 buses par arc (corps clair, embout qui s'allume veille), chacune son **jet proche** (cône de verre sombre aux bords clairs, 62 cm, qui pousse quand l'eau arrive et se détache quand on la coupe) ; les **6 nucléateurs** (plus gros, collier sombre) DEHORS sur la moitié basse (θ 130–230°), pointés vers le flux, leurs **jets blancs** (50 cm), le bloc d'air sous la couronne et 6 flexibles ; la ligne d'air le long du flanc +z.
- **Les électrovannes** : trois, **le long de l'axe** sous le capot (s 10, 28, 46 ; `VALVES.at` = celle du milieu), corps clair, bobine sombre, **anneau veille** sur la bobine, connecteur ; la nourrice dessous (s 3 → 53), deux suspentes ; sorties latérales vers deux couloirs (z ±15) et une sortie droite.
- **Le compresseur** (+z) : caisse, grille de ventilateur, ailettes, manomètre, sortie d'air. **La sonde** : abri à 6 coupelles + chapeau, poteau, bras, suspente, son câble jusqu'à l'armoire.
- **Les tuyaux élastiques** : entre deux pièces qui s'écartent (pivot → nourrice, vanne → départ de rampe ×3, compresseur → ligne d'air), un cylindre unitaire posé chaque appel entre ses deux bouts, sans allocation : à l'éclaté, le trajet de l'eau reste une seule ligne.

## Les nombres de l'état, chez moi

- `bench` : cache la dalle, le regard, le flexible et le câble.
- `explode` 0 → 1 : capot + grille montent (+104 le long de UPV), moteur + hélice reculent (+140), couronne + nucléateurs + départs avancent (−104), vannes + nourrice descendent (−64), compresseur (+92 z, +30 y) et sonde (+80 z, −36 y) s'écartent ; mât, berceau, armoire restent. Fenêtres décalées (0 → 0,4 de retard), arrivée avec un léger rebond.
- `turns` : angle des pales (rotation sur l'axe), visible tant que `fan` < 0,85.
- `fan` : pales nettes jusqu'à 0,55, fondues de 0,55 à 0,85 ; le disque arrive de 0,4 à 0,8.
- `water` : 0 → 0,03 le flexible se remplit ; 0,03 → 0,5 la tête monte le mât, traverse la tourelle, le coude, rejoint la nourrice par l'arrière et **atteint les vannes une à une** (arrière ≈ 0,46, milieu ≈ 0,48, avant 0,5) : l'anneau de chaque bobine s'allume quand l'eau y arrive (si elle est ouverte). Après la vanne k : son départ est franchi en 0,08 de `water`, puis **son arc en tout le reste jusqu'à 1**, buses allumées une à une (l'arc du bas s'allume du milieu vers les bouts, les deux autres de leur bout bas vers le haut), chaque jet poussant quand la tête le passe.
- `valves` : vanne k fermée quand `valves` descend sous (k+0,5)/3 (transition sur 0,16). **k 0 = vanne avant → arc du bas (avec les nucléateurs), k 1 = vanne arrière → arc −z, k 2 = vanne du milieu → arc +z.** À `valves` 0,5 : arc +z éteint (celui que les caméras voient de face), les deux autres allumés. Le noir part de la vanne et chasse l'eau jusqu'aux buses ; les jets se détachent ; les traits de la nourrice s'arrêtent de courir quand toutes sont fermées.
- `nucl` : l'air (veille, plus discret que l'eau) du compresseur à la ligne, au bloc, aux flexibles, puis embouts veille et **jets blancs** ; leur blancheur suit l'eau de l'arc du bas (0,3 sans eau).
- `sense` : impulsions veille étroites (période 70 cm, 30 cm/s) de la sonde à l'armoire. `ready` : voyant + halo.
- `litValves` (corps), `litRing` (arcs, buses, raccords), `litNucl` (nucléateurs), `litFan` (pales + disque), `litProbe` (coupelles) : émissif veille 0,26–0,32.

## Poses qui cadrent bien (vérifiées sur planche)

- `head` (VIEW, tel quel) : la couronne grise, sa bande veille et ses buses, le capot, la tourelle — l'image 1, bonne.
- `cabinet`, `probe`, `fan` (VIEW, tels quels) : lisibles. `fan` 0,2 + `turns` : pales nettes ; `fan` 1 : disque.
- `ring` (VIEW) avec `valves` 0,5 : arc +z éteint (à droite), les deux autres allumés.
- **`exploded` à remplacer** : `{ ...P, tx: -40, ty: 285, tz: 30, d: 1200, az: -55, el: 18, fov: 30, shift: 100, side: 0 }` — le capot en haut, la couronne à gauche, moteur + hélice, compresseur et sonde à droite, les vannes en dessous, la ligne d'eau veille de la tour à la couronne. (La pose d'origine d 1450 az −40 est lisible mais trop petite.)
- **`valves` à remplacer** : `{ ...P, ...CLOSE, tx: -45, ty: 234, tz: 0, d: 230, az: -10, el: -4, fov: 30, shift: 120 }` — les trois vannes en rang, de profil, leurs anneaux qui s'allument un à un (`water` 0,44 → 0,5). La pose d'origine (az −36 el 14) voit la couronne et les nucléateurs devant les vannes.
- **`nucl`** : `{ ...P, ...CLOSE, tx: -88, ty: 262, tz: 20, d: 230, az: -25, el: -14, fov: 30, shift: 120 }` avec `litNucl` 1 — les nucléateurs par en dessous, leurs jets blancs. Meilleure que celle d'origine (d 170, face aux flexibles), mais encore chargée (voir plus bas).
- `POSE0` (provisoire, candidate a) : le capot, la grille et le moteur se lisent sombres sur la gerbe, éclairé 73 % — mais la grille tombe sous la colonne de boutons (x > 905) : décaler `side` d'environ +80 ou tourner `az` vers +60.

## Ce qui a raté, et pourquoi

1. Gaines de lumière d'abord trop fortes et trop grosses : la couronne devenait un néon vert, la pièce-héros disparaissait. Corrigé : lumière dosée (0,17 + 0,27 barres, tête 1,7), gaines fines, et sur la couronne **seulement une bande sur la face avant** (`uFront`) : l'anneau reste gris clair, la bande dit quelle rampe coule.
2. Profils de révolution (moteur, coupelles) tournés à l'envers : normales vers l'intérieur. Retournés.
3. Vannes en travers (z) derrière la couronne : illisibles sous tous les angles. Mises le long de l'axe, l'eau les atteint une à une.
4. L'arc ne s'allumait qu'à `water` 0,9 : les départs longs mangeaient la plage. Les départs se franchissent désormais en 0,08.
5. Une barre verte en pointillé devant le moyeu sur la piste : la ligne d'air élastique partait du centre du capot (un `Vector3` lu comme un tableau). Corrigé après la dernière planche (non revu en image, le correctif est sûr).

## Pas encore au niveau

- **Le gros plan des nucléateurs** reste chargé (buses, départs, flexibles, bloc dans le même cadre) : lisible, pas beau. Si l'acte veut mieux : `litNucl` 1 et `water` 0 (les jets d'eau et la bande se taisent, il reste les nucléateurs et leurs jets blancs).
- Les jets d'eau proches se lisent comme des traits clairs de près : volontairement discrets, à juger avec la vraie gerbe.
- Non revus après les derniers réglages (budget d'images épuisé) : embouts de buse plus gros (r 1,75, éclat 2,4) et bande de couronne ×1,35 pour l'arrêt ; impulsions de sonde plus étroites.

## À changer ailleurs

- `world.js`, `VIEW.exploded` : `exploded: { ...P, tx: -40, ty: 285, tz: 30, d: 1200, az: -55, el: 18, fov: 30, shift: 100, side: 0 },`
- `world.js`, `VIEW.valves` : `valves: { ...P, ...CLOSE, tx: -45, ty: 234, tz: 0, d: 230, az: -10, el: -4, fov: 30, shift: 120 },`
- `world.js`, `VIEW.nucl` : `nucl: { ...P, ...CLOSE, tx: -88, ty: 262, tz: 20, d: 230, az: -25, el: -14, fov: 30, shift: 120 },`
- `piste.js` (pour son agent) : la dalle du canon est horizontale (y −30..0, 140 × 140) ; la piste monte de 9° : côté amont (x > 0) l'herbe la recouvre jusqu'à 11 cm à x = 70. Aplanir une plateforme |x| ≤ 75, |z| ≤ 75 à y 0, ou laisser la dalle dépasser côté aval.
- `docs/059-actes.md` (pour les actes) : correspondance vanne ↔ rampe ci-dessus (à 0,5, l'arc +z s'éteint) ; les vannes s'allument une à une entre `water` 0,44 et 0,5 ; l'ancre `ring` est le haut de la couronne, `nucl` le bas des nucléateurs (entre les deux du milieu).

## Pour le catalogue

**Canon à neige (enneigeur à ventilateur sur tour)** `059/model.js` — `buildCanon()` : tour, armoire et son voyant, tourelle, capot et grille, moteur, hélice 7 pales (disque flou à `fan` 1), couronne en 3 rampes × 8 buses avec jets proches, 6 nucléateurs, 3 électrovannes sur nourrice, compresseur, sonde. Nombres : `water` (tête veille qui monte puis fait le tour), `valves` (rampes qui s'éteignent une à une), `nucl`, `sense`, `ready`, `fan`/`turns`, `explode`, `lit*`. Idiome réutilisable : `elastic()` (un tuyau droit entre deux pièces éclatées, gaine de flux comprise) et la gaine `flowMat` (tête, queue, barres, impulsions, `uMid`/`uRev`/`uFront`) — candidats au kit.

## Images lues

30 / 30 (planches de 8, 8, 4, 6, 4).
