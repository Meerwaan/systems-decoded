# 066 · Pneus hiver — les décors

Trois fichiers, un agent chacun, en parallèle : `episodes/066-pneus-hiver/src/route.js` (la route de montagne enneigée, le passage piéton, les deux voitures aux rayons X et leurs huit pneus pleins, le piéton), `src/pneu.js` (le système : le pneu hiver, plein) et `src/contact.js` (la neige, la bande de pavés, le pavé et ses lamelles, la gomme, les deux pavés du principe). Tous trois existent en **bouchon** (volumes gris, l'API définitive) : le film se construit ; tu remplaces ton fichier en entier en gardant exactement ce qu'il rend. Le contrat : `src/plan.js` (où tout se tient, sans import — lis-le en entier, il est court) et `src/world.js` (`FIRST`, `VIEW`, `BENCHED` / `STAGED`, `apply`). Recette : `docs/recette-agents.md`, `docs/memoire/regles-image.md`. Le plan des actes : `docs/066-actes.md` (son haut, et les plans où ton décor paraît). Faits : `docs/faits/066-pneus-hiver.md` § 10 « À ne pas dire » et `066-contre-verification.md` « Ce que l'image demandera ». **La voix est enregistrée** (88,5 s) : `npm run script -- 066`.

**Deux repères** (`plan.js`, en tête) : la ROUTE (origine sur l'axe, au bord proche du passage piéton ; les voitures roulent vers −z ; +x est leur droite ; ta voiture sur la voie de GAUCHE, x = −150 ; l'autre à droite, x = +150 ; la position d'une voiture = son nez, en mètres AVANT le bord du passage) et l'ÉTABLI (origine = le point où le pneu touche la neige ; le pneu debout, centre à y = 34, essieu selon x, flanc extérieur — celui du marquage — tourné vers −x ; le dessus de la plaque de neige à y = 0). **Azimut** (vérifié dans `kit/lib/stage.js` et sur planche) : `az` 0 se tient en +z (derrière une voiture), −90 en −x (son flanc gauche ; le flanc extérieur du pneu de l'établi), ±180 devant. La lumière clé vient de −x, +y, +z.

**Couleurs** : signal = la menace (les liserés de tes pneus été, tes traces de glissade, tes disques qui rougissent, le pavé d'été qui durcit) ; veille = le système vivant (les liserés des pneus hiver, les lamelles qui s'ouvrent, la gomme, les zones de contact qui tiennent la voiture, le marquage du flanc) ; ink = le reste. Aucune marque, ni sur les voitures ni sur les pneus. Personne n'est blessé : le piéton n'est jamais touché.

**L'échelle** : vraie pour la route, les voitures, le pneu (r 34 cm, l'essai roulait en 235/50 R19) et ses pavés (≈ 2,6 × 3,4 cm, 8,5 mm de creux). Ce qui n'est pas vrai, donc jamais mesuré à l'écran : l'ouverture des lamelles (quelques dixièmes de millimètre en vrai, dessinée ≈ 10 fois plus large : `SIPE.open`), les bosses de la neige (`BUMP`, une maquette), le thermomètre. **Les bosses sont une fonction partagée** : `bumpAt(x, z)` dans `plan.js` — `contact.js` dessine la neige avec, `pneu.js` y moule ses pavés (`hug`) ; ni l'un ni l'autre ne la redéfinit.

**Ce que tu rends** : ton fichier, qui passe `npm run check -- 066` ; ton journal `docs/journal/066-<ton fichier sans .js>.md` (les poses qui cadrent le mieux, ce que fait chaque nombre, « À changer ailleurs ») ; un message final de quinze lignes. 30 images lues au plus ; planches dans `.cache/planches/066/<ton fichier>/`, jamais dans `renders/`. Ne touche ni à `world.js`, ni à `plan.js`, ni aux autres décors : ce qui y manque s'écrit sous « À changer ailleurs ».

---

## route.js

**Ce qu'il construit** — une petite route de montagne un matin gelé, et l'essai de freinage qui s'y joue. Le cadre est fixe (ce sont les voitures qui avancent, pas la route qui défile — à l'inverse du 014 et du 025).

- **La route** (`ROAD`) : deux voies de neige tassée, plate de loin derrière jusqu'à `ROAD.climbAt`, puis elle monte à 6 % (`roadY(z)` : tout ce qui est sur la route s'y pose, les voitures aussi) vers la station (`STATION`), et tourne à gauche bien plus loin (jamais atteint). Bas-côtés de neige plate (`verge`), puis les **talus de neige déblayée** (`bank`). **La neige se lit par la lumière, pas par un sol plein gris** : un manteau clair qui prend la lumière, des ornières tassées plus sombres dans chaque voie, un grain fin qui s'efface avant quatre pixels, la grille du compte en traits fins dessous si elle aide. Idiome à reprendre : la neige comme surface de `episodes/029-airbag-avalanche/src/pente.js` (« THE SNOW AS A SURFACE », l. 116 et la suite : `grep -n` puis lecture ciblée), et pour les flocons et la gerbe, `makeSpray` / `makeStreaks` (`docs/catalogue.md` → « Effets et aides recopiés »). **La neige éclairée est le halo de la première image** : les pneus pleins sombres se découpent sur elle (barre des 25 % « éclairé », voir plus bas).
- **Le matin gelé** : ciel encore sombre, un horizon de crêtes en traits fins un ton plus clair (comme 064/col.js ou 029/pente.js, sans les importer si c'est lourd), aucune couleur hors des trois. Les phares des deux voitures allumés (deux cônes courts sur la neige, un cœur brillant et une traîne, jamais un voile).
- **Le passage piéton** (`CROSS`) : bandes le long de la route, à moitié prises dans la neige tassée — elles doivent se lire à 270 px de large depuis le ras du sol (c'est la ligne que la voiture d'hiver ne passe pas).
- **Les deux voitures** : la carrosserie de verre du 011, **importée telle quelle deux fois** — `import { buildCar } from "../../011-fusible-pyro/src/car.js";` (son repère : centre au sol, nez −z ; mêmes `CAR` que notre `plan.js`), avec `{ shell, wall: 0, you: 0 (ou 1 pour ta voiture, à juger sur planche), crush: 0, debris: 0, bags: 0, rescuer: 0, reach: 0, live: 0 }` ; `wall` 0 cache aussi son sol. On ne touche jamais au fichier du 011 (publié) : on enveloppe (modèles : `019/cabine.js`, `L01/car.js`). Ses roues de verre restent sous nos pneus pleins (ou s'effacent, si elles doublent le trait). Chaque voiture : un groupe placé à `carZ(pos)`, `roadY`, qui **pique du nez** (`dipMine`, `dipOther` : ≈ 1,5° autour de l'essieu avant à 1) ; ses feux stop (`lamps`).
- **Les huit pneus, PLEINS** (le seul plein de la route, avec tes disques) : caoutchouc sombre aux arêtes claires, la sculpture lisible à mi-distance (pavés, rainures en relief ou dans le shader — pas de traits fins qui défilent : quand la roue tourne vite, la sculpture se fond en gris, comme les rayons du 014), un **liseré** sur l'épaulement du flanc extérieur — signal sur tes quatre pneus tant que `gripMine` < 0,5, veille au-dessus (franc, jamais à mi-chemin ; un passage rapide sur « hiver »), veille toujours sur l'autre voiture. Ils tournent avec la position (`100·pos / TYRE.r` radians), étalés à vitesse. **Ton pneu avant gauche doit tenir le gros plan** (`VIEW.mineTyre`, la promesse : « flanc de trois quarts ») et porter le **cadre vide** du marquage (`markMine` : un carré de traits encre fins sur le flanc, à `MARK` — rien dedans). Le pneu avant gauche de l'autre tient `VIEW.tyreRoad` : la coupe vers l'établi raccorde sur lui (`VIEW.whole` le cadre pareil) — même taille, même angle, même sombre.
- **La gerbe et les traces** (`skid`) : tes deux pneus avant projettent de la neige vers l'avant et le côté (en traînées, jamais en points ; c'est ce qui bouge dès l'image 1), et laissent sur la neige deux traces signal derrière eux, de l'endroit où tu as freiné (`STOP.brakeAt`) jusqu'à toi.
- **Tes quatre disques** (`discs`) : un disque et un étrier simples côté intérieur de chaque roue de ta voiture, qui rougissent (signal, une lueur qui a un endroit) — la chute : « tes freins ». **Tes quatre zones de contact** (`patches`) : sous chaque pneu, la tache où il touche la neige s'allume veille (une ellipse franche, lisible vue de 3/4 haut) — « c'est ta gomme qui l'arrête ».
- **Le piéton** (`walker`, `walk`) : un personnage de verre (`makeFigure`, `@kit/figure.js`) qui traverse le long de x à `WALKER.z`, d'un talus à l'autre, d'un pas qui suit `walk` (jambes, bras) ; jamais en gros plan.
- **La règle au sol** (`ruler`, `rulerA`, `rulerB`) : une bande au sol dans ta voie, à gauche de ta voiture, qui se dessine de `rulerA` à `rulerB` (mètres de position) avec un trait d'arrêt au bout (`A.rulerEnd`) ; signal tant que `gripMine` < 0,5, veille au-dessus (dans la réponse, elle mesure tes 30 m). **Aucun chiffre en 3D** : le chiffre est un `keyFigure` dans la zone haute.
- **Flocons** (`flakes`) : quelques flocons qui tombent, en traînées dans la lumière des phares.

Le décorateur passera après toi (sapins sur les talus, le panneau d'entrée de station sans texte lisible, des balises à neige) : ne les fais pas ; laisse les talus et le fond assez sobres pour les recevoir.

**API (exacte)** : `export function buildRoute()` → `{ group, A, update(P, time, px) }` — `group` dans le repère de la route (world.js ne le bouge pas) ; `A` : `mine`, `other` (centre de chaque voiture), `mineFL`, `otherFL` (moyeux avant gauches), `walker` (sa poitrine), `cross`, `rulerEnd`, `station`. `update` seize fois par image, aucune allocation.

| nombre | ce que tu en fais |
| --- | --- |
| `shell` | les rayons X des voitures et des traits de la route (0–1) |
| `mine`, `other` | la position de chaque nez (m avant le bord du passage, − au-delà) : la voiture s'y pose (`carZ`, `roadY`, tangage de la pente), ses roues tournent d'autant |
| `kmh` | ta vitesse (lue pour l'étalement des roues et la gerbe ; l'en-tête la lit aussi) |
| `dipMine`, `dipOther` | chaque voiture pique du nez (0 à plat, 1 ≈ 1,5°) |
| `lamps` | les feux stop des deux voitures |
| `skid` | ta gerbe de neige et tes traces signal |
| `gripMine` | tes pneus : 0 été (liseré signal) → 1 hiver (veille) |
| `otherOn` | l'autre voiture affichée |
| `walk`, `walker` | le piéton : sa traversée (0 → 1) ; affiché |
| `ruler`, `rulerA`, `rulerB` | la règle au sol |
| `discs`, `patches` | tes quatre disques signal ; tes quatre zones de contact veille |
| `markMine` | le cadre vide sur ton pneu avant gauche |
| `flakes` | les flocons |

**Images à réussir** (liste fermée — poses de départ dans `world.js` → `VIEW`, à recaler et à rendre dans ton journal) :

1. **Les quatre candidates de la première image** à 0,04 s et 0,6 s (`.cache/planches/066/architecte/essais-premiere-image.json`, état `FIRST`) : (a) `VIEW.bands`, (b) `POSE0` « la roue », (c) `VIEW.otherWheel`, (d) `VIEW.map`. Chacune **au-dessus de 25 % « éclairé »** (le chiffre sous la vignette de `look`), la forme reconnue sur 40 % de la largeur pour (a), (b), (c) ; la gerbe et les roues bougent entre 0,04 et 0,6 s.
2. La promesse : `VIEW.mineTyre`, `mine` 0, `markMine` 1 — ton pneu avant gauche, flanc de 3/4, le liseré signal, le cadre vide lisible à 270 px.
3. La scène : `VIEW.scene`, `other` 0, `mine` −1,5, `walker` 1, `walk` 0,3, `ruler` 1, `rulerA` −1,5, `rulerB` −19 — l'autre arrêtée au bord des bandes, toi sur le passage, le piéton dans ta voie devant toi, la règle qui file au-delà du passage.
4. `VIEW.tyreRoad` (l'autre arrêtée, `other` 0) : son pneu avant gauche, plein, à la même taille que `VIEW.whole` sur l'établi (raccord).
5. La réponse : `VIEW.stop`, `mine` 0, `gripMine` 1, `walk` 0,6 — ta voiture arrêtée au ras des bandes, le piéton qui passe devant le capot.
6. La chute : `VIEW.chute`, `mine` 0, `discs` 1 puis `patches` 1 — les quatre disques, puis les quatre taches vertes sous la voiture : lisibles de 3/4 haut.
7. Le like : `VIEW.climb`, `mine` −40, `gripMine` 1 — ta voiture qui monte vers la station.

**Propre au dossier** : la première image se joue ICI — la candidate (b) est provisoire, et l'orchestrateur choisit sur ta planche (1.) ; la barre des 25 % « éclairé » passe par la neige éclairée et les pneus pleins, pas par le verre. Les voitures côte à côte sont l'image d'un essai, pas une scène de route. Le 067 (freinage d'urgence, un piéton) est le dossier suivant : une route, une voiture, un piéton — écris ton API pour qu'il puisse t'importer.

---

## pneu.js

**Ce qu'il construit** — LE pneu hiver, **plein** (le système), sur son halo : sombre, arêtes claires, trois valeurs de gris (le caoutchouc de la bande le plus sombre, les flancs un ton au-dessus, l'intérieur de la carcasse en coupe plus clair ; la jante et le disque en métal peu métallique, `metal` ≤ 0,5). À l'échelle vraie (`TYRE`), debout sur l'origine de l'établi.

- **La carcasse et les deux flancs** (tour en `lathe`, profil d'un vrai pneu : épaulement arrondi, flanc bombé, talon) ; sur le flanc extérieur (−x), le **marquage** à `MARK` : `frame` allume un cadre vide (traits encre fins) ; `mark` le remplit — un **flocon dans une montagne à trois pics** gravé en relief sur le flanc, qui s'allume veille (pictogramme générique reconstitué, aucune marque, aucun autre texte ; lisible à 270 px sur `VIEW.flank`). Ailleurs sur le flanc, quelques reliefs muets (une frise, des cannelures) : rien qui se lise comme un texte ou une marque.
- **La bande de roulement** : `TREAD` — 66 pas, 5 rangées de **pavés**, les **rainures** (circonférentielles et transversales) entre eux, chaque pavé fendu de **lamelles** en zigzag (`SIPE`) ; c'est ce qui fait reconnaître un pneu hiver d'un coup d'œil. Instances, pas 330 maillages. `litTread` : la bande luit faiblement veille quand la voix la nomme.
- **L'éclaté** (`explode`) : la bande de roulement reste posée sur la neige (c'est elle qui touche), la carcasse et ses flancs montent (`EXPLODE.rise`) et s'écartent (`EXPLODE.part`) — on comprend « le pneu, c'est sa bande ». Rien ne passe derrière l'en-tête sur `VIEW.exploded`.
- **La zone de contact** (le bas de la bande, ± `PATCH.half`°) — le cœur du film, à soigner : `press` aplatit le pneu sur la neige (la bande s'écrase sur `PATCH.l`) ; `sipes` ouvre les lamelles **des seuls pavés dans la zone** en arêtes qui mordent (bords veille, l'ouverture dessinée jusqu'à `SIPE.open`) — **en roulant** (`rolled` qui avance), un pavé s'ouvre en entrant dans la zone et se referme en la quittant, d'où la lueur verte qui « veille » en bas de la roue ; `lean` couche les pavés de la zone (cisaillés par le freinage, vers +z) ; `hug` moule leur gomme dans chaque bosse (`bumpAt(x, z − 100·rolled)` de `plan.js`, la même que la neige de `contact.js`).
- **La coupe** (`cutaway`) : le demi-pneu côté −x retiré le long du plan médian, la tranche pleine (gomme de la bande, ceinture, carcasse, en trois gris) — pour voir de profil, depuis `VIEW.section`, les pavés de la zone de contact se coucher et s'ouvrir sur la neige.
- **La jante, le disque, l'étrier** (`rim`, le repos seulement) : jante pleine à cinq branches, disque côté intérieur (`DISC`), étrier fixe sur son quart arrière haut (`CALIPER`) ; `clamp` serre les plaquettes, le disque prend une lueur signal faible. Repris du coin de roue du 014 si c'est plus vite (`episodes/014-abs/src/model.js`, en copie partielle, jamais en import qui le modifierait).
- **Le jumeau** (`twin`, le duel du commentaire) : un pneu d'été à `TWIN.at`, même taille, **flanc lisse** (aucun marquage), bande à rainures longitudinales sans lamelles, liseré signal.
- `tyre` fait disparaître tout le pneu (la bande de pavés et le principe se jouent sans lui).

**API (exacte)** : `export function buildTyre()` → `{ root, A, parts, update(P, time, px) }` — `root` à l'origine de l'établi (world.js l'y met, ne le bouge pas) ; `A` : `centre`, `tread`, `patch`, `sipe`, `mark`, `rim`, `disc`, `caliper`, `twin`, `carcass` ; `parts` : `{ carcass, flankOut, flankIn, tread, rim, disc, caliper, twin }`, chacune avec SES matières (`setPartOpacity`).

| nombre | ce que tu en fais |
| --- | --- |
| `tyre` | le pneu affiché (0–1) |
| `explode` | 0 entier → 1 carcasse et flancs montés et écartés, la bande sur la neige |
| `litTread` | la bande luit veille |
| `rim`, `clamp` | jante, disque, étrier ; les plaquettes serrent, le disque luit signal |
| `rolled` | mètres roulés : le pneu tourne de `100·rolled / TYRE.r` (vers −z) |
| `press`, `sipes`, `lean`, `hug` | la zone de contact : écrasée, lamelles ouvertes, pavés couchés, gomme moulée |
| `cutaway` | la coupe |
| `frame`, `mark` | le cadre vide ; le pictogramme qui le remplit |
| `twin` | le jumeau d'été |

**Images à réussir** (liste fermée) : 1. `VIEW.whole` — le pneu entier de 3/4 sur son halo, la sculpture d'hiver reconnue à 270 px (et le même cadrage que `VIEW.tyreRoad`). 2. `VIEW.exploded`, `explode` 1, `slab` 1 — l'éclaté, la bande sur la neige. 3. `VIEW.contact`, `explode` 1, `litTread` 1 — le bas de la bande sur la neige. 4. `VIEW.rolling`, `rim` 1, `rolled` qui avance, `sipes` 1, `slab` 1 — de côté au ras du sol, les pavés qui s'ouvrent en bas et se referment en remontant (deux images à 0,3 s d'écart) ; puis `clamp` 1. 5. `VIEW.section`, `cutaway` 1, `slab` 1 : `press` 1 → `sipes` 1 + `lean` 1 → `hug` 1 — trois images qui racontent « écrase, mord, épouse », lisibles à 270 px. 6. `VIEW.flank` : `frame` 1, puis `mark` 1. 7. `VIEW.duel`, `mark` 1, `twin` 1 — deux flancs, le flocon vert devant, le lisse à liseré rouge derrière. 8. La couverture : `cover` d'`episode.json` (`eclate:roulement`, `explode` 1, `litTread` 1, `slab` 1, `el` 30, `shift` −520) — tout éclairé, quelque chose luit.

**Propre au dossier** : la contre-vérification demande que l'image n'affirme pas que **toutes** les lamelles s'ouvrent en grand : seules celles de la zone de contact s'ouvrent, et `sources` dit que l'ouverture est dessinée plus large qu'en vrai. Le 3PMSF ne promet rien sur la glace : le pictogramme seul, sans légende.

---

## contact.js

**Ce qu'il construit** — tout ce qui se joue à l'échelle du pavé, sur l'établi, autour du point de contact.

- **La plaque de neige tassée** (`SLAB`, `slab` la fait monter du sol de l'établi) : dessus à y = 0, relief des bosses `bumpAt(x, z)` (plan.js) en maquette, neige claire qui prend la lumière (même idiome que la route : manteau clair, grain qui s'efface avant quatre pixels, jamais une dalle grise unie). `rolled` la fait glisser le long de +z sous le pneu qui roule (le motif suit : `bumpAt(x, z − 100·rolled)`). `press` y creuse l'empreinte du pneu (`CRUSH.depth`, sur `PATCH`) — la neige « écrasée », plus dense et plus sombre dans l'empreinte, quelques grains chassés sur les bords.
- **La bande déroulée** (`strip`) : `TREAD.rows` × `STRIP.pitches` pavés, à plat, centrés sur l'origine — la zone de contact déroulée, posée sur la neige, **à la même place et à la même taille** que le bas de la bande de `pneu.js` (la voix passe de l'un à l'autre : le pneu s'efface, la bande reste). `spread` écarte les pavés (`STRIP.spread`) : les **rainures** s'ouvrent entre eux (le fond des rainures un ton plus clair, qu'on les voie). Même dessin de pavé que `pneu.js` (`TREAD`, `SIPE` : lis-les, ne les invente pas).
- **Le pavé héros** (centre de la bande) : `solo` le soulève et le grossit (`SOLO`), les autres s'effacent ; ses **lamelles** en zigzag, fentes fines qui traversent le pavé, `litSipes` les allume veille.
- **La gomme** (`core`) : un cube taillé au cœur du pavé héros, tiré dehors et grossi (`CORE`) : la coupe d'un mélange de caoutchouc où se voient des **grains de silice** (petits points clairs semés, `rng`, qui ne scintillent pas), un liseré veille — c'est le cœur.
- **Le principe** (`pair`) : deux pavés grossis (`PAIR.grow`), en profil depuis −x, posés sur la neige bosselée : l'hiver devant (`PAIR.winter`, liseré veille), l'été derrière (`PAIR.summer`, liseré signal) ; entre eux, **un thermomètre** de verre (`PAIR.thermo`, `thermoH`), un seul trait de repère (pas de graduations fines, pas de chiffre : le chiffre est un `keyFigure`), sa colonne qui descend sous le repère avec `temp` (1 au-dessus → 0 en dessous). `squeeze` presse les deux pavés : leur gomme se moule dans les creux (« épouser le sol »). `cold` durcit le pavé d'été : son liseré passe franc au signal, sa face d'appui redevient plane et rigide, il remonte sur **les seuls sommets** des bosses (un jour visible sous lui, entre les bosses — c'est l'image qui explique tout) ; `slip` le fait glisser le long de −z, d'environ sa longueur. L'hiver reste moulé, vert.

**API (exacte)** : `export function buildContact()` → `{ root, A, update(P, time, px) }` — `root` à l'origine de l'établi ; `A` : `slab`, `blocks`, `groove`, `hero`, `sipe`, `core`, `winter`, `summer`, `thermo`, `bump`.

| nombre | ce que tu en fais |
| --- | --- |
| `slab` | la plaque de neige (0–1) |
| `rolled`, `press` | (nombres du pneu aussi) la neige glisse sous lui ; elle s'écrase dans l'empreinte |
| `strip`, `spread` | la bande déroulée ; ses pavés s'écartent, les rainures s'ouvrent |
| `solo`, `litSipes` | le pavé héros seul, grossi ; ses lamelles veille |
| `core` | le cube de gomme, ses grains de silice |
| `pair`, `squeeze`, `cold`, `slip`, `temp` | les deux pavés du principe, pressés ; l'été durcit, ne touche que les sommets, glisse ; le thermomètre |

**Images à réussir** (liste fermée) : 1. `VIEW.contact` avec `pneu` (`explode` 1, `slab` 1) puis `strip` 1, `tyre` 0 — la bande déroulée prend la place du bas du pneu sans saut. 2. `VIEW.strip`, `spread` 1 — pavés et rainures nommables. 3. `VIEW.block`, `solo` 1, `litSipes` 1 — le pavé, ses lamelles. 4. `VIEW.core`, `core` 1 — la gomme, ses grains, le liseré vert. 5. `VIEW.pair` : `squeeze` 1 (les deux moulés) ; puis `cold` 1, `temp` 0 (l'été sur les sommets, le jour dessous, rouge) ; puis `slip` 1. 6. Sous `pneu.js` : `VIEW.section`, `press` 1 — l'empreinte dans la neige ; `VIEW.rolling`, `rolled` qui avance — la neige glisse, sans scintiller.

**Propre au dossier** : les bosses sont une maquette (aucune grandeur affichée) ; le thermomètre montre « sous le repère », jamais un chiffre. Le principe est LE plan qu'on retient : le pavé d'été posé sur les sommets avec du vide dessous, contre le pavé d'hiver qui remplit chaque creux — vérifie-le à 270 px en profil.
