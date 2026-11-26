# 059 · Canon à neige — les décors

**Contrat** : `episodes/059-canon-a-neige/src/plan.js` (sans import : toutes les cotes, `groundAt`, `barrelPt`, `plumeAt`, `plumeR`) et `world.js` (`FIRST`, `apply`, `VIEW`). La voix est enregistrée (92,1 s). Trois fichiers, un agent chacun, en parallèle ; chacun part d'un **bouchon** qui construit déjà et porte l'API définitive (signature, ancres, nombres lus) : on réécrit tout l'intérieur, on garde l'API. Un manque dans `plan.js` / `world.js` s'écrit sous « À changer ailleurs » dans ton journal (`docs/journal/059-<fichier>.md`).

**Repère** (vérifié sur planche) : origine au pied de la tour, sur sa dalle ; la piste monte vers **+x** (`SLOPE` 9°), descend vers **−x** (la vallée, d'où vient le brouillard) ; z en travers de la piste. Le canon tire **vers −x**, relevé de `ELEV` 20°. **az 0** : caméra sur le flanc +z, la bouche à GAUCHE de l'image ; **az −90** : devant la bouche, regardant le canon vers le haut de la piste ; **az +70** : derrière, à droite (la première image provisoire). Clé de lumière depuis −x, +y, +z.

**Ce qui n'existe pas déjà.** Le catalogue n'a ni canon, ni gerbe, ni piste de nuit réutilisable : `052/ligne.js` (télésiège) mêle sol, pylônes et sièges sous un seul nombre `line` et garde son câble plein ; `029/pente.js` est une pente d'avalanche inclinée dans son propre repère ; `027/col.js` est une route. On n'en importe pas le décor ; on en **recopie des idiomes** (cités dans chaque section). Les sapins, piquets, canons lointains et lumières de station sont pour le **décorateur** (`habillage.js`, après vous) : ne les modélisez pas.

**Échelle.** Canon, piste, brouillard, gerbe : à l'échelle vraie. **Maquettes** (aucune taille affichée, `sources` le dit) : la goutte héros (`DROP.r` 3 cm), les billes « 1 g / 7 g » (`BEADS`), les deux tas (`PILES`).

**À ne pas montrer comme un fait** (faits § 10, contre-vérif) : aucun nombre de buses affiché (« plusieurs » nucléateurs, petits, SUR la couronne, jamais un seul au milieu) ; aucune durée de gel ; « des sondes », pas une station météo ; l'arrêt montre vannes ET hélice sans imposer d'ordre ; pas d'additif, pas de mot sur l'eau ou le climat.

## model.js

**Le système, plein** — `buildCanon() → { root, A, update(P, time, px) }` (bouchon en place). Un enneigeur à ventilateur sur sa tour (type TechnoAlpin TF10 / Demaclenko, sans modèle précis ni logo) :

- **La tour** (`TOWER`, Ø 18, 300 cm) sur sa dalle (`PAD`), le **regard** (`HYDRANT`) d'où sortent le flexible d'eau et le câble (cachés sur l'établi, `bench` 1) ; l'**armoire** (`CABINET`) sur la face −x de la tour, son **voyant** veille (`ready`) ; la **sonde** (`PROBE`) : un abri à coupelles empilées au bout d'un bras côté +z, son câble jusqu'à l'armoire (`sense` : impulsions veille lentes qui descendent).
- **La tourelle** au sommet (`PIVOT`) et le **capot** (`BARREL` : coque Ø 124, 150 de long, s de −75 à +75 le long de `AXIS`), la **grille** arrière, le **moteur** et l'**hélice** (`FAN` : 7 pales, moyeu, s −22). À pleine vitesse (`fan` 1) les pales se fondent en un disque flou qui tourne lentement (`turns` donne l'angle, il ne sert que quand `fan` < 0,6) : **rien de fin qui tourne vite** ; à l'arrêt, pales nettes.
- **La couronne** (`RING` : tore Ø 132 autour de la bouche, s 74) et ses **buses d'eau** en **trois rampes** (une électrovanne chacune) : secteurs ou anneaux, au choix, pourvu qu'à 270 px on voie une rampe s'éteindre. Les **buses de nucléation** (`NUCL` : 6, plus grosses, sur la moitié BASSE de la couronne, θ 120–240°), chacune avec son petit flexible d'air depuis le **compresseur** embarqué (`COMPRESSOR`, côté +z de la tourelle).
- Les **électrovannes** (`VALVES` : 3, bobine sur corps, sur une nourrice sous le capot) ; le **tube d'eau** qui monte la tour, passe la tourelle, la nourrice, puis trois tubes vers les rampes.
- **Les jets proches** (de chaque buse allumée jusqu'à `NEAR`, ≈ 60 cm) sont dessinés ICI : cônes d'eau sombres et fins ; ceux des nucléateurs **blancs** (« les premiers grains »). `gerbe.js` dessine la suite.

**Matières** : plein, trois gris (capot moyen, couronne et buses plus claires — la pièce-héros —, tour plus sombre), arêtes fines, `metal` ≤ 0,5 ; le flux d'eau en **tête de lumière veille qui avance** (idiome `climb`/`flow` de `008/src/model.js`), jamais un fil qui s'allume d'un coup ; chaque pièce qui s'éclate a ses matières.

**Nombres lus** : `bench explode turns fan water valves nucl sense ready litValves litRing litNucl litFan litProbe` (le détail est en tête du bouchon). **Ancres** : `mouth ring nucl valves fan probe cabinet lamp compressor head foot` (elles suivent les pièces éclatées).

**L'éclaté** (`explode` 0 → 1, sur l'établi, UN cadre vertical, `VIEW.exploded`) : le capot se soulève, l'hélice et son moteur reculent, la couronne avance avec ses nucléateurs, les vannes descendent, compresseur et sonde s'écartent côté +z, la tour reste ; on lit le trajet de l'eau (tour → vannes → couronne). Pas une colonne maigre : écarter en largeur autant qu'en hauteur.

**Images à réussir** (liste fermée, poses de `VIEW` à recaler) : 1. `head` — la tête de trois quarts avant sur le halo, couronne veille, pales en disque ; 2. `whole` sur l'établi, assemblé ; 3. `exploded` à `explode` 1, `water` 1 ; 4. `valves` — les trois vannes, l'une s'ouvre (`water` 0,5, `litValves` 1) ; 5. `ring` — la couronne qui s'allume buse par buse (`water` 0,75) ; 6. `nucl` — les nucléateurs, `nucl` 1, leurs jets blancs ; 7. `fan` — dans la bouche, l'hélice derrière la couronne, à `fan` 1 puis 0,2 (pales nettes) ; 8. `probe` et `cabinet` — la sonde nommable, le voyant ; 9. **arrêt** : `valves` 0,5 (une rampe éteinte, deux allumées) en gros plan ; 10. la première image provisoire (`POSE0`, de dos) : capot et grille plein cadre, lisibles sombres sur la gerbe blanche.

**Propre au dossier** : la première image le montre **de dos** (grille, moteur, carter) — soigner l'arrière autant que l'avant. Le `voir` de la promesse veut « le voyant de son armoire allumé (rien n'est cassé) » : il doit se lire à 270 px dans `VIEW.cabinet`.

## gerbe.js

**La gerbe, dans le repère de la piste** — `buildGerbe() → { group, A, update(P, time, px) }` (bouchon en place ; `world.js` cache le groupe sur l'établi). C'est le phénomène du film : il porte la première image et le principe.

- **La gerbe** : des milliers de gouttes le long de `plumeAt(u)` (de `NEAR` au sol, `LAND` à 26 m), dans un cône de rayon `plumeR(u)`, sur des trajectoires semées (`rng`), qui avancent avec `time`. **Sombres près des buses, blanches plus loin** (`frozen` 1 : elles blanchissent en vol et retombent en neige ; `frozen` 0 : elles restent sombres et tombent en pluie, des traînées signal sous la gerbe). **Toujours des traînées** (la ligne couverte en une image, ≥ 1,8 px, idiome `029/pente.js` « THE TRAP », et `makeSpray` de `025/route.js`) — des points qui filent scintillent. Le cycle `spray` : 0 → 1 le front part de la couronne et file jusqu'au sol ; 1 → 2 l'eau coupée, le vide part de la couronne et chasse les dernières gouttes ; rien n'apparaît ni ne disparaît d'un coup. `fan` raccourcit et fait plonger la gerbe quand l'hélice ralentit. `nucl` : les germes blancs des premiers mètres. `fog` : le bout de la gerbe se fond dans le banc.
- **La neige qui tombe** sous la gerbe, au bout (lente, en traînées), et la lumière : la gerbe blanche est le **halo** de la première image (dosée : ≤ 3 au cœur).
- **La goutte héros** (`hero`, `flight`) : une goutte-maquette (`DROP.r` 3 cm) qui vole le long de `plumeAt(flight)` décalée de `DROP.off` ; de près (`VIEW.drop`, puis un très gros plan d ≈ 60) : `vapor` — une vapeur fine arrachée de sa surface vers l'air sec (filets, pas un voile) ; `ice` — la glace qui gagne de la peau vers le cœur (on doit voir une coque blanche et un cœur encore d'eau à `ice` 0,5).
- **La goutte d'eau** (`splash`) : une goutte sombre qui quitte la gerbe vers u 0,5, tombe et s'écrase sur l'herbe en `SPLASH` (0,8), son éclaboussure signal (1).
- **Les billes « 1 g / 7 g »** (`beads`) à côté de la goutte héros : 0,5 huit billes d'eau en rang, 1 la première part en vapeur, les sept autres blanchissent une à une. Aucune étiquette en 3D.
- **Les deux tas** (`piles`, sous le projecteur en `PILES`) : à gauche des grains ronds (la neige du canon), à droite des flocons ramifiés (celle du ciel) — maquettes, lisibles à 270 px.

**Nombres lus** : `spray frozen nucl fan hero flight vapor ice splash beads piles fog`. **Ancres** : `drop splash land beads grains flakes`.

**Images à réussir** : 1. la gerbe pleine de dos (`POSE0`) : une masse blanche qui file vers la vallée, éclairée ≥ 25 % de la bande 440–1160 avec le canon ; 2. la même de face (candidates b et d de `docs/059-actes.md`) ; 3. sous la gerbe (`VIEW.under`) : la neige qui tombe autour de l'objectif ; 4. `spray` 1,5 : la gerbe coupée qui se vide sans scintiller ; 5. `frozen` 0,3 : des gouttes sombres qui tombent ; 6. `VIEW.drop` à `flight` 0,32, `ice` 0,5 ; 7. très gros plan `vapor` 1 ; 8. les billes à `beads` 0,5 puis 1 ; 9. `splash` 0,9 sur l'herbe ; 10. les deux tas (`VIEW.piles`).

**Propre au dossier** : aucune durée de vol ni de gel ne s'affiche ; la goutte est une maquette — jamais de règle ni de chiffre à côté. Les gouttes « restées en eau » sont en **signal** (la menace : la piste qui reste verte), la neige en **ink**.

## piste.js

**La piste de nuit, aux rayons X** — `buildPiste() → { group, A, update(P, time, px) }` (bouchon en place). Un lieu léger : il ne doit rien voler au canon.

- **La pente** (`SLOPE`, `PISTE`) : pas de sol plein, une **grille** (qui s'efface en rasant, `gridMaterial` de `054/tour.js` ou `028/foyer.js`) et l'**herbe** : des touffes de brins fins (traits ink sombres, ≥ 1,8 px, qui ne bougent pas : rien de fin ne se balance) sur toute la piste — c'est par leur forme qu'on lit « encore de l'herbe », pas par une couleur (trois couleurs seulement). `powder` : la neige qui poudre l'herbe autour de `LAND` et remonte vers le canon (blanc ink, mat).
- **Le projecteur** (`LAMP`) en haut de la piste : mât de verre, tête pleine, son cône vers le bas de la piste, et le **halo** (cœur brillant, longue traîne : `halo()` de `006/hall.js`, `makeGlow` de `029/pente.js`) — `flood`.
- **Le panneau** (`SIGN`) au bord de la piste : une plaque vierge sur deux poteaux (le texte « Ouverture / Samedi » est l'étiquette `chip-samedi`, ancrée sur `A.sign`).
- **Le ciel et les crêtes** : dôme à l'infini, crêtes lointaines en traits ink au-dessus de la piste (idiome du ciel de `029/pente.js`, à recopier) ; **l'horizon bas** au-dessus de la vallée (−x) qui se réchauffe en signal avec `mood` : la menace derrière le canon dans la première image.
- **Le banc de brouillard** (`FOG`, `fog`) qui monte de la vallée : un front qui avance (0 invisible au fond → 0,6 au pied de la tour → 1 il a avalé le canon), bas et dense au ras de la piste, qui roule ; il doit **voiler** sans faire une dalle grise (des couches, un bord qui s'effiloche, le canon plein encore lisible dedans à 1).

**Nombres lus** : `shell flood fog powder mood`. **Ancres** : `lamp sign fog land crest`.

**Images à réussir** : 1. la première image provisoire (`POSE0`) : derrière le canon, la piste qui file vers la vallée, l'horizon signal au fond ; 2. candidate b (`docs/059-actes.md`) : le canon noir sur le halo du projecteur (déplace `LAMP` si le halo n'est pas derrière la tête : « À changer ailleurs ») ; 3. `VIEW.under` : l'herbe au premier plan, `powder` 0,12 ; 4. `VIEW.sign` ; 5. `VIEW.fogwide` à `fog` 0,45 (le banc qui monte) ; 6. `fog` 1 sur `VIEW.whole` (le canon dans le brouillard, encore lisible) ; 7. `powder` 1 (la piste blanchie sous la gerbe).

**Propre au dossier** : ni neige au sol hors de `powder`, ni sapins (décorateur), ni lumière qui clignote ; le brouillard n'est pas une couleur d'ambiance mais un objet qui avance.
