# 068 · Ravitaillement en vol — les décors

Quatre fichiers, un agent chacun, en parallèle : `episodes/068-ravitaillement/src/model.js` (le système, plein : la nacelle, le tuyau, le panier), `src/phenix.js` (l'A330 MRTT, plein et peint), `src/rafale.js` (le Rafale, plein et peint, sa perche) et `src/ciel.js` (le ciel au soleil bas, la mer de nuages ; et la vignette du prochain dossier). Tous quatre existent en **bouchon** (volumes gris, API définitive) : le film se construit ; on remplace le fichier en entier en gardant exactement ce qu'il rend. Le contrat : `src/plan.js` (où tout se tient, sans import, **à l'échelle vraie**) et `src/world.js` (`FIRST`, `VIEW`, `STAGED` / `BENCHED`, `flownOver`, `reelTurns`, `apply`). Recette : `docs/recette-agents.md`, `docs/memoire/regles-image.md`, **la barre : `docs/standard-064.md`** (planche à côté de `docs/standard/064-planche.jpg` à 270 px). Plan de mise en scène : `docs/068-actes.md` (son haut, et les lignes qui te concernent). Faits : `docs/faits/068-ravitaillement.md` § 4, § 10 et `068-contre-verification.md` (« Reste ouvert »). **La voix est enregistrée** (92,23 s) : `npm run script -- 068`.

**Quatre décors et non trois** : la consigne impose deux avions pleins et peints au standard 064 et un vrai ciel ; aucun ne se réutilise (vérifié au catalogue : l'A330 du 023 et l'A350 du L03 sont de verre, le Rafale du 015 et du L04 aussi ; le dôme du 026 est un ciel de fusée, le col du 064 une montagne). On **recopie des idiomes**, on n'importe rien de publié :
- la peau lissée d'un fuselage par sections (`skin`, `spline`, `foil` : `episodes/L05-hudson/src/avion.js` l. 51–110, lui-même du L03) et la peau **peinte** éclairée par le soleil bas (`episodes/064-autorotation/src/helico.js`, en-tête « THE AIRFRAME IS ONE SMOOTH SKIN », `skin` 1 → 0) ;
- la forme du Rafale (`episodes/015-brin-arret/src/rafale.js` : delta, plans canard, dérive, entrées d'air — à **peindre**, pas à garder en verre) ;
- le dôme à l'infini et le halo du soleil bas (`064/src/col.js` → `makeSky`, l. 501 ; `037/src/ciel.js` → `domeMat`) ; la couche de nuages (`023/src/habillage.js`) ; les traînées (`makeStreaks`, `026/src/sky.js`).

**Le repère** (`plan.js`, vérifié sur bouchons, planches `.cache/planches/068/architecte/stubs*.jpg`) : **origine sur le raccord du panier au repos**, ses 27 m de tuyau sortis ; **les deux nez vers −x** ; y en haut ; **+z = la GAUCHE des deux avions**. `az` 0 voit le flanc gauche, −90 l'avant, **90 l'arrière** (le Rafale de dos), 180 le flanc droit (convention de `kit/lib/stage.js`, vérifiée : `VIEW.tail` à az 88 montre le Rafale de dos, `VIEW.face` à −76 son nez de l'avant-gauche). La clé vient de −x, +y, +z : **le soleil bas, devant, ≈ 12° à gauche, ≈ 5° au-dessus de l'horizon** (`SUN`). **Le Phénix est le repère : il ne bouge jamais.** Il vole devant et à DROITE (−z) : son axe à z −24,5 m, sa nacelle GAUCHE à z 0, le tuyau descend en arrière jusqu'à l'origine. Le Rafale arrive par derrière (+x) et un peu en dessous ; l'origine de son repère est **la pointe de sa perche** ; `world.js` le pose à (`gap`·100, −`below`, `abeam`).

**Couleurs** : signal = la menace (l'anneau de la valve fermée quand rien ne passe, l'onde du fouet qui court sur le tuyau, la batterie morte). Veille = le système vivant (le carburant : ligne d'alimentation dans l'aile, tuyau, raccord, perche, réservoir du Rafale ; les valves ouvertes ; le frein qui tient ; la pièce nommée). Ink = le reste (l'air : onde de proue, filets dans le panier, fantôme de parachute ; le halo chaud du soleil). **Au plus un élément lumineux par plan** ; tout le reste est **éclairé**, pas lumineux (standard 064, point 4).

**Jamais montré** : le Rafale sur la perche rigide centrale (elle reste rentrée sous la queue), une perche qui se rétracte, une altitude ou une distance écrite, une cocarde (bleu-blanc-rouge = hors des trois couleurs), une immatriculation, un logo, une marque sur le booster. Aucune grandeur affichée par les décors.

---

## `src/model.js` — le système (plein)

**À lire pour l'idiome** : `episodes/064-autorotation/src/model.js` (pièces pleines, `lit…`, ancres, `section`), `episodes/036-eolienne/src/model.js` (une pièce qui tourne en tours écrits par les actes), `kit/lib/build3d.js` (`makePart`, `addMesh`, `lathe`, `cyl`, `fatLine`), `makeRibbon` (`episodes/L04-porte-avions/src/bord.js` : un tuyau posé sur des points).

**Ce qu'il construit**, en cm, à l'échelle vraie, en coordonnées du MONDE (`POD`, `HOSE`, `DROGUE`, `APPROACH`, `PHENIX.pods`) — plein, trois valeurs de gris, `metal` ≤ 0,5, arêtes fines :
- **La nacelle de l'aile gauche** (≈ Cobham/Eaton 905E, ≈ 3,6 m × Ø 0,84 m) : un fuseau lisse (pas un cylindre : nez arrondi, ventre plat, cône arrière), gris clair comme le Phénix ; **sur son nez, la turbine à air dynamique** (hélice à quatre pales, ≈ Ø 0,72 m) qui tourne avec `flown` (vite : floue, jamais stroboscope) ; à l'arrière, le tunnel d'où sort le tuyau. **Le capot** (`cowl`) : deux panneaux latéraux qui s'écartent vers le haut et le dehors (on reste dans le ciel, pas d'établi) ; dedans, pleins et métalliques : **la pompe** derrière la turbine, **l'enrouleur** (un tambour en travers, le tuyau enroulé en spires visibles, qui tourne de `reel` tours) et **son frein** (un étrier sur le flasque gauche, serré à `brake` 1). La nacelle droite (`twin`, z = −2 × 2450 depuis l'axe du Phénix) : extérieur seulement, son panier rangé dans le cône arrière.
- **Le tuyau** (27 m, ≈ Ø 9 cm, caoutchouc noir mat à fines bagues) : de la sortie (`HOSE.exit`) au raccord, **une chaînette** (la corde droite fait ≈ 25,7 m : il pend un peu), jamais une tige ; il ondule doucement avec `turb`. `trail` le déroule (0 rangé → 1 sorti : le panier recule de la sortie jusqu'à l'origine, l'enrouleur tourne de `reelTurns(27)`). `slack` : une boucle de mou qui se forme (≈ 1,6 m de trop à 1). `whip` : **le fouet** — une onde signal qui remonte du panier à la nacelle quand `whip` va de 0 à 1, le tuyau qui claque en S, le panier qui part de côté puis revient ; jamais un tuyau cassé. `flow` : **le carburant**, des tirets veille larges qui descendent de la nacelle au raccord (clairs sur le caoutchouc sombre, au plus 1/7 de leur période par image).
- **Le panier** (« drogue », ≈ Ø 0,76 m, ≈ 0,75 m de long) — **c'est le cœur, la pièce la plus claire** : au centre, **le raccord** (un manchon métallique qui regarde vers l'arrière, +x, où entre la perche) et **sa valve** (un clapet qui recule de quelques cm à `valve` 1) ; autour, **la corolle** qui s'évase vers l'arrière : vingt-quatre baleines fines en éventail et une couronne de toile (clair, bord net), vraie forme de volant de badminton, pas un cône plein. `ring` + `alarm` : un anneau fin autour du raccord, signal (alarm 1 : rien ne passe) ou veille (0 : fermé, il attend). Le panier **danse** avec `turb` (sa phase lue sur `flown`, déterministe : ± 15 cm en haut-bas, ± 12 de côté, une respiration de 1 à 2 s), **s'écarte** avec `dodge` (vers `APPROACH.dodge` : un peu vers le haut et à droite, −z, loin du nez), et **monte sur la pointe de la perche** quand `contact` = 1 (position = `P.tip`, le Vector3 que lui passe `world.js`).
- **Le principe** : `air` — des filets d'air ink qui traversent la corolle d'avant en arrière et une flèche de traînée vers l'arrière (≥ 1,8 px, traînées, pas de points) ; la corolle se gonfle un peu ; `para` — le contour fin d'un parachute (ink) posé sur la corolle, en surimpression, qui s'efface.

**Réglages qui changent son allure** : `litPod`, `litReel`, `litHose`, `litBasket` (la pièce nommée luit faiblement veille, jamais au-dessus de 3).

**API à rendre** (exactement) : `export function buildSystem()` → `{ root, A, parts, update(P, time, px) }`.
- `root` : ajouté par `world.js` à la scène, en coordonnées du monde ; jamais déplacé.
- `A` : `pod`, `rat`, `reel`, `brake`, `pump`, `exit`, `hoseMid`, `basket`, `coupling`, `twin` — ils suivent ce qu'ils marquent (le panier qui danse, le milieu du tuyau qui bouge).
- `parts` : `{ pod, cowl, rat, pump, reel, brake, hose, basket, coupling, valve, twin, air, para }`, chacune avec SES matières.
- `update(P)`, seize fois par image, aucune allocation. `P` : `trail`, `reel`, `brake`, `cowl`, `turb`, `flown`, `dodge`, `slack`, `whip`, `ring`, `alarm`, `valve`, `flow`, `contact`, `air`, `para`, `litPod`, `litReel`, `litHose`, `litBasket`, `tip` (Vector3, la pointe de la perche dans le monde), `mood`.

**Images à réussir** (liste fermée — poses de `VIEW`, réglées sur bouchons) :
1. **La première image** : les quatre candidates (`.cache/planches/068/architecte/premiere-image.json`), le panier qui danse lisible à 270 px dans A et C.
2. `VIEW.basket` (`turb` 0, `litBasket` 1, `ring` 1, `alarm` 0) : **le panier seul, de trois quarts, sur le halo du soleil** — corolle, baleines, raccord, anneau ; la couverture (`episode.json` → `cover`, el 28) sur le même état.
3. `VIEW.pod`, `cowl` 0 puis 1 : la nacelle se reconnaît (turbine sur le nez), puis s'ouvre ; `VIEW.reel`, `cowl` 1, `reel` 0 puis 0,5, `brake` 1 puis 0 : le tambour tourne, les spires du tuyau, l'étrier serré / desserré — **lisibles à 270 px**.
4. `VIEW.hose` puis `VIEW.wing` : le tuyau, du panier à la nacelle, en chaînette ; `trail` 0,3 → 1 : il se déroule.
5. `VIEW.principle`, `air` 1, `para` 1 : les filets traversent la corolle, le parachute se lit.
6. `VIEW.rear` puis `VIEW.probe`, `turb` 1 : le panier danse (deux images à 0,5 s d'écart) ; `dodge` 1 : il s'écarte franchement.
7. `VIEW.contact`, `contact` 1, `valve` 0 puis 1, `flow` 1 : la perche dans le raccord, la valve recule, le carburant passe.
8. `VIEW.chase` ou `VIEW.wide`, `whip` 0,3 puis 0,7 : l'onde signal court sur le tuyau, le panier claque ; `slack` 1 : la boucle de mou.

**Propre au dossier** : 27 m de tuyau (fiche Phénix [P]) — jamais « 20 m ». « Valve fermée », « les valves s'ouvrent ensemble » : la tienne (`valve`) et celle de la perche (`rafale.js` lit le même nombre). `reel` est écrit par les actes (`reelTurns`) : ne l'anime jamais avec `time`.

---

## `src/phenix.js` — l'A330 MRTT Phénix (plein, peint)

**À lire pour l'idiome** : `episodes/L05-hudson/src/avion.js` (en-tête et l. 51–110 : `spline`, `skin`, `foil`, l'A320 à l'échelle vraie : les proportions d'un Airbus), `episodes/064-autorotation/src/helico.js` (la peau **peinte** : gris clair mat, `lift`, liseré clair ; `skin` 1 → 0 vers le verre `asShell`), `kit/lib/build3d.js` (`glass`, `asShell`, `edgesOf`).

**Ce qu'il construit** (`PHENIX`, repère propre : origine sur l'axe du fuselage à l'emplanture, nez −x, aile GAUCHE +z ; `world.js` le pose à `PHENIX.at`) : **un A330-200 qu'on reconnaît en un tiers de seconde**, à sa taille vraie (58,8 m × 60,3 m, fuselage Ø 5,64 m) — long fuselage lisse en sections (nez rond d'Airbus, pare-brise à six vitres sombres, rangée de hublots, carénage ventral), **aile basse en flèche (≈ 30°) avec dièdre** et ses **winglets relevés**, ses deux gros réacteurs sous l'aile (nacelles longues, entrée d'air sombre, liseré clair), dérive haute, plan horizontal, cône de queue ; le **ventre du MRTT** : la perche rigide centrale **rentrée** sous la queue (`PHENIX.boom`) ; deux **pylônes** sous les ailes gauche et droite jusqu'aux nacelles (les nacelles sont à `model.js`). Peinture **gris clair uni, mate** (le Phénix est gris : pas de bande, pas de cocarde, pas d'immatriculation), **éclairée par le soleil bas** : le dessus des ailes et le flanc gauche prennent la lumière, **le ventre reçoit la lumière renvoyée par la mer de nuages** (un éclairage d'en dessous, chaud et doux : sans lui, le ventre vu de dessous est un trou noir — mesuré sur bouchon : 13 % « éclairé » sous le ventre).
- `skin` 1 : plein et peint. `skin` 0 : **aux rayons X** (verre `glass` + `asShell`, traits fins) — on voit dedans, pleins, **les réservoirs de voilure** (sombres) et **la ligne d'alimentation** de l'emplanture à la nacelle gauche (`feed` : veille, une tête de lumière qui avance de l'aile vers la nacelle, pas un fil qui s'allume d'un coup). `shell` dose tout (0 : plus rien).

**API à rendre** : `export function buildPhenix()` → `{ group, A, update(P, time, px) }`. `A` : `nose`, `cockpit`, `wingL`, `tipL`, `pylonL`, `pylonR`, `feed`, `boom`, `tail`. `P` : `skin`, `shell`, `feed`, `flow`, `flown`, `mood`.

**Images à réussir** (liste fermée) :
1. **La première image** (les quatre candidates, `premiere-image.json`) : l'aile gauche et son winglet au-dessus du panier (A, C), éclairés.
2. `VIEW.wide` et `VIEW.linked` : **l'A330 entier**, plein, reconnu à 270 px (silhouette d'Airbus, pas un tube), les nuages dessous.
3. `VIEW.under` : le ventre et l'aile vus de dessous, **éclairés par la mer de nuages** (≥ 25 % « éclairé » dans la bande).
4. `VIEW.phenix`, `skin` 0, `feed` 0 → 1 : l'A330 aux rayons X, la ligne veille qui court de l'emplanture à la nacelle.
5. `VIEW.wing` : le bord d'attaque, le winglet, le pylône et la nacelle — rien ne flotte (la nacelle est sous son pylône).
6. `VIEW.chase` : l'A330 au fond, plein, derrière le Rafale et le tuyau.

**Propre au dossier** : « avion de ligne » est accepté pour le Phénix (A330-200 militarisé) ; le Rafale ne prend **jamais** la perche centrale. Deux nacelles, **en bout d'aile** (fiche [P]) : ≈ 81 % de la demi-envergure, sous l'aile, en dedans du winglet.

---

## `src/rafale.js` — le Rafale (plein, peint), sa perche

**À lire pour l'idiome** : `episodes/015-brin-arret/src/rafale.js` (la forme : delta, canards, dérive, entrées d'air, tuyères — à recopier en idée, **pas en verre**), `episodes/064-autorotation/src/helico.js` (la peau peinte, les occupants pleins), `kit/lib/figure.js` (le piéton).

**Ce qu'il construit** (`RAFALE`, repère propre : **origine sur la pointe de la perche**, nez −x, GAUCHE +z ; `world.js` le déplace) : **un Rafale monoplace qu'on reconnaît en un tiers de seconde** (15,3 m × 10,9 m) — radôme pointu, verrière bulle et son arceau, **plans canard**, grande aile delta, entrées d'air sous les canards, dérive unique, deux tuyères. Peinture **gris-bleu mat** (Armée de l'Air), plus sombre que le Phénix, éclairée par le soleil bas (le flanc gauche prend la lumière, liseré clair à contre-jour) ; aucune cocarde, aucun numéro. **La perche** : **fixe**, sur le côté DROIT du nez, devant le pare-brise (`RAFALE.probeRoot` → pointe à l'origine), un tube clair qui monte un peu vers l'avant, **sa pointe ≈ 1 m en retrait de la pointe du radôme** et ≈ 90 cm à droite de l'axe — à recaler à l'œil sur les photos du Rafale ; l'embout (`valve` : son clapet s'ouvre avec celui du panier, `contact` × `valve` le fait luire veille). **Toi** (`pilot`) : une silhouette pleine, sombre, casque, sous la verrière.
- `jetSkin` 0 : **aux rayons X** (verre + traits) — dedans, pleins, **les réservoirs de fuselage** et le carburant veille qui monte avec `tank` (et un filet veille de la perche au réservoir quand `flow` × `contact`).
- `bow` : **l'onde de proue** — des traits d'air ink qui partent du radôme, s'étalent devant et sur les côtés en arc (une vague de pression qui avance avec le nez), lisibles d'au-dessus (`VIEW.bow`) ; jamais un cône plein.
- `walker`, `walk` : **le piéton** (`WALKER` : à côté et un peu sous la perche, sur un trait de sol à lui) — une figure de verre du kit, 1,76 m, qui marche au même pas que la perche avance (sa foulée suit `walk`, en mètres) ; il est dans le repère du Rafale : il avance avec lui.
- Le Rafale vibre à peine avec `turb` (quelques cm, phase lue sur `flown`).

**API à rendre** : `export function buildRafale()` → `{ group, A, update(P, time, px) }`. `A` : `tip`, `probe`, `nose`, `canopy`, `tank`, `walker`, `tail`. `P` : `jetSkin`, `tank`, `valve`, `flow`, `contact`, `bow`, `pilot`, `walker`, `walk`, `flown`, `turb`, `mood`. Ne déplace jamais `group`.

**Images à réussir** (liste fermée) :
1. **La première image** : A (la perche au premier plan, ≈ 40 % de la largeur, le haut du nez et la verrière au bord), B (le nez de face-gauche, éclairé), C (le Rafale de dos, ≈ 60 % de la largeur, ses tuyères, sa perche vers le panier), D (le flanc gauche au soleil).
2. `VIEW.tail` et `VIEW.chase` : reconnu à 270 px (canards, delta, dérive) — pas un jouet.
3. `VIEW.probe` (`gap` 1,5) : la perche en enfilade jusqu'au panier ; `VIEW.contact` : l'embout dans le raccord.
4. `VIEW.bow`, `bow` 0 → 1 : la vague part du nez et pousse ; lisible à 270 px.
5. `VIEW.principle` avec `walker` 1, `walk` 0 → 2 : le piéton marche à côté de la perche, même allure.
6. `jetSkin` 0, `tank` 0,25 → 0,9 (de trois quarts arrière-gauche) : le réservoir se remplit.

**Propre au dossier** : « fixe, à droite du nez » vient d'une source secondaire ; « rétractable » ne se montre jamais. Le chasseur s'approche **par derrière et un peu en dessous** du panier (brevet [S]).

---

## `src/ciel.js` — le ciel (le lieu) et la vignette du prochain dossier

**À lire pour l'idiome** : `episodes/064-autorotation/src/col.js` (en-tête, `makeSky` l. 501 : le dôme qui suit l'œil, au fond de tout, le soleil bas et son halo), `episodes/037-parachute/src/ciel.js` (`domeMat`), `episodes/023-eolienne-de-secours/src/habillage.js` (la couche de nuages), `makeStreaks` (`episodes/026-soyouz-ms10/src/sky.js`).

**`buildCiel()` construit** (`SUN`, `CLOUDS`, `FLIGHT`) — **un vrai ciel de fin de journée à quelques kilomètres d'altitude** : en haut un bleu-noir profond, **le soleil bas devant** (≈ 12° à gauche de l'axe de vol, 5° au-dessus de l'horizon) — un cœur blanc chaud, un halo serré, une longue traîne douce le long de l'horizon (ink chaud, **jamais signal**) ; **l'horizon net** ; dessous, **une mer de stratocumulus** (rangées de moutons gris chaud, dessus éclairé par le soleil rasant, ombres bleu-gris entre eux, la perspective qui les resserre vers l'horizon et les brume) qui **défile vers l'arrière** avec `flown` (à 139 m/s, 1,8 km plus bas : ça file, mais sans scintiller) ; quelques **voiles et filaments proches** qui passent vite près des avions (`streak` : traînées, jamais des points ; `turb` les secoue). Le dôme et les nuages sont **à l'infini** (comme `makeSky` : `gl_Position` au fond, aucune géométrie à 1,8 km — `far` vaut 90 000). `A.sun` : un point loin dans la direction du soleil.

**`buildNext()` construit** (`NEXT`, sur l'établi du kit, `SET.NEXT`) : **une batterie de voiture aux rayons X** (bac de verre, six cellules sombres dedans, deux bornes pleines), **morte** (`dead` 1 : ses bornes et une marque de charge vide en signal) ; **un booster de poche générique** (boîtier plein, sombre, coins arrondis, une ou deux LED éteintes, **aucune marque, aucun texte**) posé devant à gauche ; **son câble rouge** qui part du booster (`cable` 0 → 1 : il se déroule jusqu'à la borne +) et **sa pince** qui mord la borne (`clamp`). Le rouge du câble est le signal (la batterie morte, ce qui est en jeu), pas une quatrième couleur.

**API à rendre** : `export function buildCiel()` → `{ group, A, update(P, time, px) }`, `P` : `flown`, `streak`, `turb`, `mood` ; `export function buildNext()` → `{ group, A, update(P, time, px) }`, `A` : `battery`, `plus`, `booster`, `clamp` ; `P` : `cable`, `clamp`, `dead`, `mood`.

**Images à réussir** (liste fermée) :
1. **La première image** (les quatre candidates) : A et C avec **le halo du soleil dans le cadre**, près du panier ; ≥ 25 % « éclairé » sur les quatre (bouchons : 87 à 96 %).
2. `VIEW.wide`, `VIEW.linked` : la mer de nuages jusqu'à l'horizon, profonde ; deux images à 0,5 s : elle défile, sans scintiller.
3. `VIEW.chase`, `streak` 1 : les voiles passent, la vitesse se lit.
4. `VIEW.under` : le ciel au-dessus du Phénix (dégradé, pas de dalle).
5. `VIEW.next`, `cable` 0 puis 1, `clamp` 1 : la batterie, le booster, le câble rouge, la pince sur la borne — un objet par seconde, lisible à 270 px.

**Propre au dossier** : **le haut du dôme reste sombre derrière l'en-tête** (y 236–410) : sur bouchon, le contrôle de contraste de `npm run check` échoue à 25,6 et 46,1 s (libellés « 01 Menace… » sur un ciel trop clair) — le halo et l'horizon vivent sous l'en-tête, le bleu-noir au-dessus. Aucune altitude n'est dite (deux sources se contredisent) : la mer de nuages dit « haut », c'est tout. Le soleil est **devant** : le contre-jour se joue en regardant vers l'avant (A, `VIEW.basket`, `VIEW.probe`).
