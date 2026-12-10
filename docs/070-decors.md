# 070 · L'obus de 14-18 — les décors

Contrat : `episodes/070-obus/src/plan.js` (cotes, sans import) et `world.js` (`FIRST`, `VIEW`, `apply`). Trois fichiers, trois agents en parallèle ; chacun ne lit que sa section, le haut commun ci-dessous, `plan.js` et le haut de `world.js` (jusqu'à `STAGED`). Les bouchons en volumes gris sont en place : l'API (exports, signature d'`update`, nombres lus, ancres `A`) est **définitive** ; on remplace la construction, pas le contrat. Planches dans `.cache/planches/070/<ton fichier>/`, jamais dans `renders/`. Trois fichiers et non deux : le champ et le tracteur sont deux lieux de travail distincts (un sol et un ciel ; une machine et des gens) — en un seul fichier, l'agent le plus lent aurait porté deux décors.

## Commun aux trois

- **La barre : le 064** (`docs/standard-064.md`, planches `docs/standard/064-planche*.jpg`). Héros reconnu **plein et peint** : l'obus rouillé, sa ceinture de cuivre, sa fusée de laiton. **Une vraie lumière qui a un endroit** : le soleil bas de fin de journée, côté −z un peu −x (`plan.js` → `SUN`, peint dans le ciel par `champ.js`) ; l'accroche le regarde (contre-jour), la clé du plateau (−x, haut, +z) éclaire la face vue. **Un vrai lieu** : un champ labouré de l'ancien front, chaume, sillons retournés, haies, lisière, un clocher au loin. **Le néon seulement pour ce qui change d'état** : la fusée qui pulse (`warn`, signal), l'explosif vieilli (`age`, signal), le chemin du feu (`fire`), le souffle (`blast`) ; les verrous, le cœur (`litLocks`, veille). **Les rayons X seulement pour voir dedans** (`xray`, `section`, `cut`), puis retour au plein.
- **Exactitude** (`docs/faits/070-contre-verification.md`) : **le choc du soc n'arme jamais l'obus** — aucune pièce de la fusée ne bouge dans le champ, au repos les verrous sont **engagés** ; aucun « 12 000 », aucun chiffre de tours ; **rien de « désaligné »** ; à la destruction, c'est **la charge des démineurs** (`donor`) qui fait partir l'obus, jamais le percuteur ; aucun lieu reconnaissable ni nommé ; personne n'est blessé à l'image.
- **Échelle** : l'obus est une **maquette de l'obus explosif de 75** (calibre 7,5 cm, seule cote vraie ; 32 cm fusée comprise) ; tracteur moyen (roues arrière Ø 170 cm), charrue portée trois corps. **Rien n'affiche une cote.**
- Trois couleurs : ink, veille, signal ; le soleil est ink (blanc chaud), la rouille, le cuivre, le laiton, la terre sont des **matières** (désaturées, jamais une quatrième couleur qui luit). `metal` ≤ 0,5. `update` appelé seize fois par image : rien d'alloué, rien d'aléatoire hors `kit/lib/rng.js`.
- **La première image** (`POSE0`, provisoire : candidate B de `docs/070-actes.md`) : l'obus sur ≈ 50 % de la largeur, **sous le titre-choc** (y 900–1160), la fusée en haut à droite, le soc qui la frappe, le tracteur et le soleil derrière. L'œil de la caméra reste **au-dessus du chaume** (ty + d·sin el ≥ 4 cm) : ne creuse rien pour une pose.
- Ce que chaque nombre fait est écrit dans `world.js` → `FIRST` ; ne pas en inventer : un nombre qui manque s'écrit sous « À changer ailleurs » dans ton journal `docs/journal/070-<fichier>.md`. Les poses de `VIEW` sont réglées sur bouchons : écris dans ton journal celles qui cadrent sur ton décor.

## model.js

**Ce qu'il construit** : le système, **plein et peint** — l'obus explosif de 75 et sa fusée d'ogive, dans le repère de `plan.js` → `SHELL` (axe +y, culot à l'origine). Décor neuf : rien d'approchant au catalogue.

- **Le corps** (`body`) : acier forgé, cylindre puis ogive (`SHELL.body`), culot plat chanfreiné. `rust` 1 : rouille brun-orangé **claire** (jamais rouille sombre : sur la terre il doit se lire), piqûres, écailles, terre collée dans les creux et au culot ; `rust` 0 : neuf, peint (gris-vert mat, un liseré au pochoir **sans texte lisible**). Le dégradé du soleil doit tourner sur le cylindre.
- **La ceinture** (`band`) : cuivre, un peu en saillie, rainurée ; verdie à `rust` 1, rouge cuivre à 0.
- **La charge** (`charge`) : l'explosif coulé qui remplit la cavité (`SHELL.cavity`), une matière claire (ink chaud, mat) ; `age` 0 un seul bloc, `age` 1 **en grains** qui virent au signal (émission ≤ 1,5) ; `rattle` > 0 les fait frissonner (la chute : « plus sensible au choc »).
- **La fusée** (`fuse`) : corps de laiton vissé dans le nez (filet visible quand elle se dévisse), son chapeau, la goupille de transport en travers (`SHELL.pin`). `warn` : un liseré signal qui pulse sur la fusée (jamais tout l'obus).
- **Dedans, dans l'ordre de l'axe** : le **relais** (`relay`, tube qui plonge dans la charge), le **détonateur** (`det`, la petite amorce), les **verrous** (`locks` : la **masselotte** d'inertie, un manchon autour de la tige du percuteur, et **deux bras** centrifuges qui la bloquent ; le cœur, `litLocks` les allume veille), le **percuteur** (`striker`, aiguille pointée vers l'arrière, sur le détonateur). `setback` 1 : la masselotte recule de `SHELL.travel.setback` et libère son ergot ; `swing` 1 : les bras pivotent vers l'extérieur. **À 0 les deux : verrous engagés, le percuteur tenu.**
- **`xray`** : le corps et le laiton passent en verre (`glass` + `asShell`, traits fins), dedans tout reste **plein** et éclairé. **`section`** : coupe par le plan local z = 0 (la moitié z > 0 s'en va, faces de coupe pleines, hachure fine) — **le plan de coupe ne tourne pas avec `spin`** : `spin` fait tourner les marques de surface et la ceinture, la coupe reste face caméra ; les bras restent dans le plan de coupe.
- **`fire`** : un trait de feu signal qui court percuteur → détonateur → relais → charge (0,33 / 0,66 / 1), lisible éclaté comme assemblé. **`burst`** : la charge flambe signal (0 → 0,5), l'obus disparaît à ≥ 0,6.
- **L'éclaté** (`explode`, sur l'établi seulement) : **le long de l'axe**, dans l'ordre de `plan.js` → `EXPLODE` (la fusée se dévisse d'un quart de tour et monte la première, la ceinture glisse, la charge sort à moitié du corps, puis relais, détonateur, percuteur ; les verrous se posent en dernier). Écarts 0,06 à 0,12 s, `power3.out`, sans rebond ; du vide entre chaque pièce. Tu peux retoucher les `lift` si la colonne lit mieux (≤ 62 cm au total), pas l'ordre.
- **Les accessoires de l'établi** (dans `root`, invisibles à 0) : le **jumeau neuf** (`twin`, `BENCH.twin` : un second obus, `rust` 0, `age` 0, mêmes pièces simplifiées, passe aux rayons X avec `xray`) ; le **tube du canon** (`barrel` : verre fin, rayures hélicoïdales en traits, la bouche ; `bore` fait monter l'obus dedans et en sortir ; `flash` l'éclair de départ à la culasse puis à la bouche) ; la **caisse** de munitions (`crate` : planches de bois, couvercle ouvert, l'obus couché dedans ; `rattle` la fait cahoter, **la fusée ne bouge pas**) ; la **tablette de cheminée** (`mantel` : pierre, sous l'obus debout).

**API** (définitive) : `buildModel() → { root, parts, A, update(P, time, px) }` · `parts` = `body band charge relay det locks striker fuse` · `P` = `bench explode xray section rust age setback swing spin fire burst warn twin barrel bore flash crate rattle mantel litBody litCharge litFuse litStriker litDet litRelay litLocks mood` · `A` = `base body band charge relay det locks striker fuse tip pin twin muzzle`.

**Images à réussir** (liste fermée ; poses de `VIEW`, provisoires) :
1. Dans le champ, `hook` / `system` (état `FIRST`) : l'obus rouillé se lit en un tiers de seconde comme un obus (ogive, ceinture, fusée), plein, dégradé du soleil sur le cylindre, **clair sur la terre**.
2. `whole` (établi, `tilt` 50) : l'obus entier sur son halo, 60–80 % de la largeur.
3. **L'ouverture** : `whole` → `exploded`, planche de 8 instants (`explode` 0 / 0,1 / 0,2 / 0,35 / 0,5 / 0,7 / 1 et `exploded` net) ; à 270 px, sept pièces séparées, le cœur le plus éclairé.
4. `heart` (`explode` 1, `litLocks` 1) : masselotte et bras, gros, veille.
5. `section` (`section` 1) à `setback` 0 / 1 et `swing` 0 / 1 : le geste se lit à 270 px.
6. `barrel` (`barrel` 1, `bore` 0 → 120, `flash`) ; `crate` (`tilt` 90, `crate` 1) ; `twins` (`twin` 1, `xray` 1, `age` 0 et 1) ; `mantel`.
7. `fire` 0 → 1 sur l'éclaté et dans le champ (`xray` 1).

**Propre au dossier** : le 75 est l'obus le plus fabriqué par la France, mais **aucune cote ni aucun modèle n'est affiché** ; les pièces de la fusée suivent l'ordre des sources, leur forme est reconstituée (`sources` le dit). La charge n'est jamais signal à `age` 0.

## champ.js

**Ce qu'il construit** : le lieu — le champ de l'ancien front à la fin du jour, et le site des démineurs. Décor neuf (le catalogue n'a ni champ ni terre labourée ; on peut lire `064-autorotation/src/col.js` pour son ciel en dôme, son soleil peint dans une encoche, son herbe en rubans — son idée, pas son code).

- **Le ciel** : dôme à l'infini, haut sombre, bande d'air chaude à l'horizon vers `SUN`, **le soleil bas** (cœur et couronne ink, jamais plus lumineux que le héros), ses rayons rasants ; avec `dusk` 1 il descend et rougit d'un ton (toujours ink), le champ s'assombrit (1916).
- **Le sol** : `+z` la terre à labourer (chaume de blé coupé court, `FIELD.stubble`, en rubans fins qui attrapent le contre-jour) ; `−z` les **sillons retournés** (bandes de terre de `FIELD.ridge`, faces luisantes côté soleil, mottes) ; la terre brune **assez claire pour que l'obus rouillé s'en détache** (jamais rouille sombre sur terre sombre). Autour de l'obus : **la motte arrachée** par le soc, la terre déchirée, des cailloux.
- **Le loin** : haies et lisière à ≈ 90 m (`FIELD.edge`) avec des trouées, une ligne d'arbres plus loin, **un clocher de village** sans nom contre le soleil, une brume légère qui étage les plans (perspective aérienne ink).
- **`engine`** : de petites ondes concentriques dans la terre fine autour de l'obus, des grains qui sautillent (le moteur au ralenti). Rien d'autre ne tremble.
- **`others`** : douze obus rouillés qui affleurent dans les sillons (`FIELD.others`, simples, pleins, sans fusée détaillée), lisibles de haut (`above`).
- **`fall`** (1916, `dusk` 1) : trois obus qui tombent en oblique et **éclatent** en gerbes de terre (signal bref au cœur de la gerbe, puis terre) aux points `FIELD.fall` ; le quatrième, c'est le héros, que l'acte fait plonger par `sink` — dessine le trou qu'il fait à l'origine et la terre qui se referme sur lui quand `sink` > 20.
- **`cut`** : la terre coupée net au plan z = `FIELD.cut.z` (la moitié z > 0 disparaît, chaume compris) : la tranche montre **les couches** (terre arable plus sombre, sous-sol plus clair, cailloux, racines) et l'obus dedans (le héros, placé par `world.js`, qui dépasse de la tranche). Les sillons et le chaume continuent au-dessus de la tranche.
- **Le site** (`site` 1, même origine) : une plaine nue et rase, terre grise, rien à l'horizon que le ciel et une ligne basse (aucun bâtiment, aucun panneau), **une fosse** (`SITE.pit`) où l'obus est couché (placé par `world.js`), et rien d'autre. `donor` : un bloc sombre (la charge des démineurs) contre le corps de l'obus, son fil qui court hors du cadre. **`blast`** : **le plan le plus fort du film** — l'éclair, puis une **colonne de terre et de feu** qui monte haut (≈ 15 m), des mottes qui retombent vers la caméra, la lumière du souffle sur le sol ; le feu signal au cœur, la terre ink-brun.

**API** (définitive) : `buildChamp() → { group, A, update(P, time, px) }` · `P` = `dusk cut others fall site donor blast engine mood` · `A` = `sun edge pit fall steeple`.

**Images à réussir** (liste fermée) :
1. `hook` (POSE0, `FIRST`) avec le tracteur et l'obus : **éclairé ≥ 37 %** (ciel chaud + chaume en contre-jour + obus) ; on sait qu'on est dans un champ en un tiers de seconde.
2. `above` (`others` 1) : le champ vu de haut vers le soleil, les obus qui affleurent lisibles à 270 px.
3. `dusk` (`dusk` 1, `fall` 0 → 1) : trois gerbes, le ciel du soir.
4. `ground` (`cut` 1, `sink` 40) : l'obus endormi dans la tranche de terre, le chaume au-dessus.
5. `pit` (`site` 1, `donor` 1) puis `blast` (`blast` 0,3 / 0,6 / 1) : la colonne, énorme et éclairée.

**Propre au dossier** : le champ est **une reconstitution** (scénario, aucun lieu réel) ; le site n'a **aucun signe** qui le situe. Le soleil est le même dans tous les plans du champ (règle du 064).

## tracteur.js

**Ce qu'il construit** : la machine et les gens — le tracteur, sa charrue portée, la gerbe du soc ; toi ; les démineurs et leur fourgon ; le piquet. Décor neuf (`027-voie-de-detresse/src/camion.js` est un poids lourd aux rayons X : ni ses formes ni sa matière ne servent ; `kit/lib/figure.js` pour les personnes).

- **Le tracteur**, PLEIN ET PEINT (`TRACTOR`) : un tracteur agricole moyen d'aujourd'hui, nez vers −x, **qui chevauche la ligne de l'obus** (ses roues passent de part et d'autre, jamais dessus) ; grandes roues arrière à crampons en chevrons (pneus noirs mats, jantes peintes), petites roues avant, capot, cabine vitrée (verre sombre, montants), **pot d'échappement vertical** (`TRACTOR.exhaust`). Peinture sombre et sobre (graphite ou vert très sombre, jamais signal ni veille), poussière de terre sur le bas. Sans marque ni logo. En contre-jour, **sa silhouette se découpe sur le ciel** et ses arêtes prennent le soleil.
- **La charrue portée** (`PLOUGH`) : trois corps en diagonale depuis l'attelage trois points (`TRACTOR.hitch`) ; chaque corps : **soc** d'acier poli par la terre (la pièce la plus brillante après le héros), **versoir** courbe qui retourne la bande, étançon, age. **La pointe du soc du dernier corps touche l'ogive** à `advance` 0 (`HIT`) ; le versoir tourné à l'opposé de la caméra de l'accroche (on voit le contre-sep et la pointe). `advance` fait glisser tracteur et charrue le long de −x.
- **`spray`** : la gerbe au choc — mottes, poussière dorée par le soleil, trois petites étincelles **à l'acier du corps**, jamais sur la fusée ; à 1 elle jaillit, l'acte la fait retomber. **`engine`** : fumée de l'échappement (gris chaud, qui tressaute), le tracteur frémit (≤ 0,4 cm) ; à 0 la fumée s'éteint en deux bouffées.
- **Toi** (`makeFigure`, verre comme partout dans le compte ; jamais en gros plan, jamais la main seule) : `you` 0 assis dans la cabine (silhouette derrière la vitre), 1 debout dans le sillon à côté de l'obus ; `reach` 1 : la main droite tendue à quelques centimètres de la rouille — **jamais au contact** ; `call` : tu recules de deux pas, téléphone à l'oreille.
- **`stake`** : un piquet de bois planté à un mètre de l'obus, un petit fanion signal.
- **`squad`** : le fourgon des démineurs à la lisière (plein, sombre, **aucune inscription, aucun gyrophare**), deux démineurs (figures, casque et gilet en volumes simples) qui marchent vers le piquet.

**API** (définitive) : `buildTracteur() → { group, A, update(P, time, px) }` · `P` = `advance engine spray tractor you reach call stake squad site cut dusk mood` · `A` = `share exhaust cab wheel you hand van stake`.

**Images à réussir** (liste fermée) :
1. `hook` (POSE0, `FIRST`) : soc et gerbe sur l'ogive, roues et cabine derrière dans le contre-jour — le tracteur reconnu en un tiers de seconde ; **le soc ne cache pas la fusée**.
2. `share` : le long du soc jusqu'à la pointe de l'obus, l'acier poli.
3. `cab` (`engine` 1 → 0) : la fumée qui s'éteint.
4. `you` et `hand` (`you` 1, `reach` 0 → 1) : la main qui s'arrête, l'obus net derrière.
5. `squad` (`squad` 1, `stake` 1, `call` 1) : le fourgon au loin, les deux démineurs, le piquet.
6. `ground` (`cut` 1, `advance` −300 → −120) : le tracteur qui arrive au-dessus de la tranche de terre.

**Propre au dossier** : la géométrie du labour est **lisible avant d'être exacte** (scénario reconstitué), mais jamais une roue sur l'obus ni un soc qui l'arme ; à `site` 1 tout ce fichier est caché.
