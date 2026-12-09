# 069 · Coup de bélier — les décors

Contrat : `episodes/069-coup-de-belier/src/plan.js` (cotes, sans import) et `world.js` (`FIRST`, `VIEW`, `apply`). Trois fichiers, trois agents en parallèle ; chacun ne lit que sa section, le haut commun ci-dessous, `plan.js` et le haut de `world.js` (jusqu'à `STAGED`). Les bouchons en volumes gris sont en place : l'API (exports, signature d'`update`, nombres lus, ancres `A`) est **définitive** ; on remplace la construction, pas le contrat. Planches dans `.cache/planches/069/<ton fichier>/`, jamais dans `renders/`.

## Commun aux trois

- **La barre : le 064** (`docs/standard-064.md`, planches `docs/standard/064-planche*.jpg`). Héros reconnu, **plein et peint**, sous **une vraie lumière qui a un endroit** : le soleil bas de fin d'après-midi par la fenêtre de gauche (−x), c'est la clé du plateau (blanc chaud `0xfff1e0`, de −x +y +z). Un **vrai lieu** : carrelage, plâtre peint, parpaing. **Le néon** (signal, veille) **seulement pour ce qui change d'état** : le front de pression (signal), le coude qui blanchit (signal), la tache de fuite (signal sombre), l'air de l'anti-bélier (veille), le voyant de remplissage (veille). **Les rayons X seulement pour voir dedans** : la fenêtre dans le plâtre (`xray`), le coin arrière de la machine (`see`), le corps de l'anti-bélier (`inside`) ; dès que le plan n'a plus besoin de voir dedans, on revient au plein.
- **Exactitude (contre-vérification)** : le coup de bélier, c'est **l'eau arrêtée net dont la vitesse devient pression** ; le **bang, c'est le tube qui vibre et tape dans ses colliers**. Aucune image ne montre l'eau « faire le bruit » : pas d'anneau, pas d'onde sonore, pas de trait de choc qui sorte de l'eau. Le front est une bande de pression **dans** l'eau. Ce qu'on voit du bruit : le tube qui saute, les colliers qui claquent, un peu de poussière de plâtre. L'électrovanne se ferme « en une fraction de seconde » (aucun chiffre).
- **Échelle vraie partout** : lave-linge de 60 cm, cuivre 12/14 (Ø 14 mm), anti-bélier 84,5 × Ø 46 mm. Rien n'affiche une cote.
- **Le chemin du front** (`plan.js` → `PATH`) : `front` est une abscisse en cm depuis le clapet de l'électrovanne (0), vers l'amont ; chaque fichier dessine l'eau et le front **sur son tronçon** (tuyau.js : 0 → 67 et 72 → 291 ; model.js : 67 → 72 et la remontée dans le corps). Le front a partout la même allure : une bande signal de `FRONT.len` = 14 cm, tête nette, queue qui s'efface, émission ≤ 2,5 à `surge` 1 ; à `surge` 0,35, bande mince et pâle (≈ 0,8 d'émission). L'eau au repos : l'intérieur du tube, sombre ; l'eau qui coule (`flow` > 0) : des filets ink fins qui avancent vers la machine à la vitesse de `flow` (≈ 1,2 m/s → ≈ 25 cm de film par seconde) ; arrêtée (`flow` 0), les filets figés.
- Trois couleurs : ink, veille, signal. Le soleil est ink (blanc chaud), jamais une quatrième couleur. `metal` ≤ 0,5. `update` appelé seize fois par image : rien d'alloué, rien d'aléatoire hors `kit/lib/rng.js`.
- Ce que chaque nombre fait est écrit dans `world.js` → `FIRST` ; ne pas en inventer : un nombre qui manque s'écrit sous « À changer ailleurs » dans ton journal `docs/journal/069-<fichier>.md`.

## buanderie.js

**Ce qu'il construit** : la buanderie réelle et le lave-linge. Décor neuf (la buanderie du 030 est aux rayons X et le lave-linge du 057 a une carrosserie de verre : tous deux feraient reculer la planche). On peut lire les proportions du lave-linge du 057 (`episodes/057-machine-a-laver/src/plan.js` : `CAB`, `DOOR`, `PANEL`) — pas son code.

- **Le sol** : carrelage 30 × 30 grès cérame beige gris mat, joints plus sombres (0,3 cm), légère variation de teinte d'un carreau à l'autre ; le soleil y pose une **tache chaude** (fenêtre projetée, `SUN.floorPatch`), qui reçoit l'ombre douce de la machine.
- **Le mur du fond** (z = 0) : plâtre peint blanc cassé mat (une plinthe de 8 cm), sur un vide de 3,7 cm, sur un mur de **parpaings** (gris moyen, joints tous les 20 cm en hauteur, 50 cm en longueur). La tache de soleil s'y pose en biais (`SUN.wallPatch`) : c'est elle qui donne le dégradé du plâtre.
- **La fenêtre X** (`WALL.xray`, `xray` 0 → 1) : la plaque de plâtre de ce rectangle (bord adouci sur 12 cm) devient du verre (`glass` + `asShell`, traits fins : la tranche de la plaque, un joint de plaque vertical). **Derrière, le vide et les parpaings sont PLEINS et ÉCLAIRÉS** (gris moyen, la tache de soleil continue dessus) : le tube de cuivre se lit sur un fond gris clair, **jamais sur du noir** (sur bouchon, la fenêtre X sur fond noir donnait 2 % « éclairé »).
- **La fenêtre** dans le mur de gauche (x = −170) : châssis blanc, vitre qui émet un blanc chaud (≤ 2,2), appui ; c'est la source qu'on voit ou qu'on devine dans les plans en contre-jour. Le mur de gauche et le plafond ferment la lumière (sombres, jamais vides).
- **Le lave-linge**, PLEIN ET PEINT (`machine`) : 60 × 85 × 57, émail blanc (`solid` + `coat`, rugosité 0,3 : le dégradé du soleil doit tourner sur son flanc), hublot cerclé chromé, verre sombre bombé avec le tambour inox et un peu de linge derrière, bandeau de commande (bouton rond, afficheur : **le voyant de remplissage veille**, `filling`), plinthe, pieds, joint de porte. Le panneau arrière (vis, la bride de transport rebouchée) et **l'arrivée d'eau 3/4" mâle** (`MACHINE.inlet`, pointe vers −z) — le flexible et l'électrovanne sont à tuyau.js.
- **Le coin arrière droit en verre** (`MACHINE.see`, `see` 0 → 1) : ce bloc de la carrosserie passe aux rayons X pour montrer l'électrovanne (tuyau.js) ; le reste de la machine reste peint.
- **Le côté du voisin** (`voisin`, pour le like) : derrière le parpaing, son vide (`NEIGHBOUR.cavity`), sa plaque de plâtre (sa propre fenêtre X, au même endroit en x/y), son carrelage, **sa machine** (un clone de la tienne, tourné vers −z), sa lumière plus froide (pas de soleil : une ampoule nue au plafond, ink). Invisible à `voisin` 0.
- **Le tremblement** (`jolt`) : à `jolt` > 0,4, quelques grains de poussière de plâtre tombent des colliers (dans la fenêtre X) et la plaque frémit à peine (≤ 0,1 cm). Rien de plus : c'est le tube qui saute, pas la pièce.
- **`room`** : 1 la pièce dans son soleil ; 0,25 la pièce en fond assombri (le principe : le lieu reste là, il recule) ; jamais un noir vide.

**API** (définitive) : `buildBuanderie() → { group, A, update(P, time, px) }` · `P` = `room sun machine see xray filling voisin jolt mood` · `A` = `window sunFloor wall tiles porthole display corner neighbour`.

**Images à réussir** (liste fermée ; poses `VIEW` de `world.js`, provisoires) :
1. `hook` (POSE0, état `FIRST`) : ras du carrelage, la machine blanche à droite sur ≥ 45 % de la largeur dans le soleil, le mur à gauche avec sa fenêtre X ouverte sur le parpaing éclairé ; **éclairé ≥ 37 %**.
2. `along` (`xray` 1) : contre-jour le long du mur depuis le côté du robinet, la fenêtre et sa lumière au fond, la machine en bas à gauche.
3. `wide` et `room` (`xray` 0 puis 1) : la pièce entière, on sait où on est en un tiers de seconde.
4. `valve` (`see` 1) : le coin arrière droit de la machine en verre, l'arrivée d'eau, le reste du lave-linge plein.
5. `neighbour` (`voisin` 1, `xray` 1) : de l'autre côté du parpaing, la plaque du voisin ouverte, sa machine.
6. `section` (`room` 0,25, `machine` 0) : la pièce en fond sombre mais lisible derrière la coupe.

**Propre au dossier** : la machine **ne bouge pas** (pas d'essorage : on est en fin de remplissage) ; le seul mouvement de la pièce est la lumière. Le soleil est le même dans tous les plans de la scène (pas de cheat de lumière d'un plan à l'autre) : c'est la règle du 064.

## tuyau.js

**Ce qu'il construit** : la ligne d'eau et tout ce qui s'y passe. Décor neuf. Rien dans le catalogue ne fait de tuyauterie pleine ; les effets « traînées / boules de lumière » recopiés (catalogue, « Effets et aides recopiés ») peuvent servir au front.

- **Le tube** : cuivre 12/14 (`TUBE`), plein, cuivre satiné un peu oxydé (rugosité 0,35, `metal` 0,45 : le soleil y fait un reflet long), dans le vide du mur à z = −3 : **montée** du sol (`ROUTE.floor`) à **C1**, **coude C1** (le raccord héros : un coude à souder, ses deux bagues de brasure visibles, un peu plus sombres), **la course** vers +x à y = 105, **coude C2**, la traversée de la plaque par une **applique** (plaque de sortie) jusqu'au robinet.
- **Les cinq colliers** (`COLLARS`) : colliers simples à vis, acier zingué, vissés dans le parpaing par une tige filetée (le tube tenu à 2 cm du mur).
- **Le saut** (`jolt`) : le tube se déplace dans ses colliers (jusqu'à 1,3 cm à `jolt` 1, le long de son axe et un peu de côté, plus fort près de C1, nul aux colliers serrés), à ≈ 6 à 8 Hz **visible** (pas 40 Hz : ça stroboscope), **amorti** dans le temps tant que les actes tiennent `jolt` (chaque « coup » repart quand un acte le relève) ; les colliers claquent (un petit tressaut). **C1 blanchit** sous le choc : ses bagues prennent un éclat signal → ink brûlé pendant ≈ 0,2 s au passage du front quand `jolt` > 0,6. Sous 0,4, rien ne se voit : à 0,38 (acte 3), le raccord reste immobile.
- **La fuite** (`leak` 0 → 1) : une goutte perle à la bague de C1 côté course, grossit, tombe le long de la montée ; **une tache sombre** (signal très sombre, presque brun) s'étend au dos de la plaque de plâtre (côté vide, z = −1,3) : invisible côté pièce, visible dans la fenêtre X.
- **Le robinet** (`TAP`) : robinet d'arrêt machine à laver, laiton, manette quart de tour, sur sa plaque murale ; sortie 3/4" mâle vers +z. **Sans anti-bélier** (`fitted` 0), l'écrou du flexible est vissé directement dessus (z 9) ; **avec** (`fitted` 1), il est vissé sur la sortie du té (z 14) : le départ du flexible glisse de 5 cm en même temps que model.js visse l'anti-bélier.
- **Le flexible** (`FLEX`) : caoutchouc gris mat, deux écrous, il tombe le long du flanc droit de la machine et revient dans l'arrivée ; au passage du front à `surge` 1, il **tressaute** (un petit fouet).
- **L'électrovanne** (`VALVE`, dans le coin `see` de la machine) : corps plastique sombre, bobine (cuivre émaillé sous capot), noyau, **membrane et clapet** ; `valve` 1 ouvert → 0 fermé : on voit le clapet tomber. Elle se lit en transparence quand `see` = 1, sinon cachée.
- **L'eau et le front** (`flow`, `front`, `surge`) sur le tube, le robinet, le flexible et la vanne (tronçons 0 → 67 et 72 → 291 de `PATH`) : dans le tube plein, le front se voit **par transparence** là où le tube est dans la fenêtre X **ou** par une lueur qui traverse le cuivre (le cuivre plein s'allume de dedans, comme un fil chauffé, sur 14 cm) — à toi de régler ce qui se lit à 270 px.
- **L'aller-retour** (`trace` 0 → 1) : un trait ink fin parcourt `PATH` de 0 à 291 (0 → 0,5) puis revient (0,5 → 1) : le temps que l'onde fait l'aller-retour.
- **La coupe du principe** (`cut` 0 → 1) : le tube juste avant la vanne et l'électrovanne s'ouvrent en deux dans leur longueur (moitié avant retirée, tranches ink nettes) : la colonne d'eau dedans, ses filets qui filent vers le clapet (`flow`), puis à l'arrêt (`flow` 0, `valve` 0) les filets qui **s'écrasent sans se tasser** contre le clapet et **virent en bande signal** (le front qui naît : `front` 0 → quelques cm).
- **Le manomètre** (`gauge`, `bar`) : un manomètre à cadran (Ø 8 cm, boîtier chromé, verre, graduations ink de 0 à 30 sans chiffres hors « bar ») vissé sur un té du tube juste avant la vanne (`GAUGE.at`) ; l'aiguille lit `bar` (bars au-dessus de la pression du réseau). Visible seulement à `gauge` > 0.
- **Le tube du voisin** (`twin`) : la même route, symétrique de l'autre côté du parpaing (dans `NEIGHBOUR.cavity`), son robinet nu, son flexible ; il saute comme le tien à `twin` 1 (même règle que `jolt`).

**API** (définitive) : `buildTuyau() → { group, A, update(P, time, px) }` · `P` = `flow front surge jolt leak valve cut gauge bar trace twin fitted xray see room mood` · `A` = `c1 c2 collar tap flex valve gauge leak twin run`.

**Images à réussir** (liste fermée) :
1. `hook` (FIRST : `jolt` 1, `front` 150, `xray` 1) : le tube cuivre qui saute **déjà** dans ses colliers, le front rouge dans la course qui file vers C1 — lisible à 270 px.
2. `raccord` (`jolt` 1 puis 0,38 ; `leak` 0 → 1) : C1 et ses colliers en gros plan dans la fenêtre X, C1 qui blanchit ; la goutte, la tache dans le plâtre.
3. `run` : dans la course, le front qui arrive de face, le cuivre qui s'allume de dedans.
4. `tap` (`fitted` 0 puis 1) : le robinet nu et l'écrou du flexible ; puis le départ du flexible qui recule quand l'anti-bélier se visse.
5. `valve` (`see` 1, `valve` 1 → 0) : l'électrovanne dans le coin de verre, le clapet qui tombe.
6. `section` (`cut` 1, `gauge` 1, `flow` 1 → 2 → 0, `valve` 0, `bar` 0 → 10 → 20) : la colonne d'eau, les filets qui s'écrasent et virent au rouge, l'aiguille qui gagne dix bars par cran.
7. `wide` (`trace` 0 → 1) : la ligne entière, le trait de l'aller-retour.
8. `neighbour` (`twin` 1) : le tube du voisin qui saute.

**Propre au dossier** : c'est le fichier le plus lourd ; s'il faut sacrifier, la jauge peut être plus simple (cadran, aiguille, pas de verre), jamais le saut, le front ni la coupe. Le saut doit faire bouger la première demi-seconde (`qa` vise ≥ 4) : le front qui file + le tube qui saute + la poussière.

## model.js

**Ce qu'il construit** : l'anti-bélier, le système, plein. Décor neuf (rien de semblable au catalogue). D'après la fiche Caleffi 525 (dossier § 4) : **le té** (laiton : écrou tournant 3/4" femelle côté robinet, −z ; mâle 3/4" côté flexible, +z ; le passage de l'eau le long de z), **le corps** cylindrique debout sur le té (laiton chromé, Ø 4,6, hauteur totale 8,45 avec le té ; méplats de clé six pans à la base, un fond bombé en haut), **la chambre ouverte** (en bas, reliée au té : l'eau), **le piston** (polymère sombre, « amortisseur ») et **ses deux joints toriques** (EPDM noirs), **la chambre fermée** (en haut : **l'air**, `air` veille), **le ressort inox** derrière le piston. Plein : laiton chromé (reflet long, `metal` 0,5, rugosité 0,25), polymère, inox.

- **`fitted`** (scène) : 0 absent ; 0 → 1 il se visse sur la sortie du robinet (glisse de 3 cm le long de z en tournant d'un tour, puis s'allume faiblement) ; 1 en place.
- **`inside`** : le corps passe au verre (`glass` + `asShell`) pour voir l'eau, le piston, les joints, le ressort, l'air ; le té reste plein.
- **`explode`** (banc) : le long de son axe (vertical) : écrou et té en bas, le corps qui monte, le piston et ses deux joints entre les deux, le ressort, le fond. Une seule image verticale, chaque pièce lisible.
- **`piston`** 0 → 1 : la course du piston vers le haut ; le ressort se tasse, la chambre d'air rétrécit (l'air veille devient plus dense, plus lumineux, `air`).
- **L'eau et le front** dans le té et la chambre ouverte (tronçon 67 → 72 de `PATH`, puis la remontée vers le piston) : le front arrive par +z, **monte dans la chambre ouverte et pousse le piston** ; ce qui ressort vers le robinet (−z) est le front pâle (`surge` 0,35). L'eau qui entre (éclaté) : des filets ink qui remplissent la chambre ouverte jusqu'au piston.
- **`litBody`, `litPiston`, `litSpring`** : la pièce que la voix nomme s'éclaire faiblement veille (≤ 1,2).
- **`compare`** (banc, la chute) : à côté, un tube de cuivre rigide bouché (`RIGID`, 22 cm couché sur le banc) où un front signal rebondit d'un bout à l'autre (aller-retour ≈ 0,8 s de film, en boucle sur `time`), sans s'affaiblir ; dans l'anti-bélier, à côté, le front entre et s'éteint dans l'air.

**API** (définitive) : `buildSystem() → { root, parts, A, update(p, time, px) }` · `root` = le centre du té (scène : `AB.at` ; banc : `BENCH.at` + `lift`) · `parts` = `tee nut body cap piston seals spring air water rigid` · `A` = `tee nut body piston seals air spring cap top rigid rigidEnd` · `p` = `bench fitted inside explode piston air litBody litPiston litSpring front surge compare mood`.

**Images à réussir** (liste fermée) :
1. `system` (scène, `fitted` 1) : le cylindre de laiton vissé au robinet, plein, sur le plâtre ensoleillé ; ≥ 60 % de la largeur.
2. `whole` (banc) : l'anti-bélier entier de trois quarts, plein sur son halo.
3. `exploded` (banc, `explode` 1) : l'éclaté vertical, chaque pièce lisible à 270 px.
4. `pistonBench` (`inside` 1, `litPiston` 1) : le piston et ses deux joints, l'eau dessous.
5. `airBench` (`air` 1) : la chambre d'air veille et le ressort — « le cœur ».
6. `system` en scène, `inside` 1, `piston` 0 → 1, `front` 67 → 72 : le climax — le front qui entre, le piston qui recule, l'air qui se comprime, le front qui ressort pâle. **Le plan le plus fort du film** (point 7 du 064).
7. `compare` (banc, `compare` 1) : le tube rigide où le front rebondit, à côté de la chambre d'air qui l'avale.

**Propre au dossier** : la disposition en té (corps debout, chambre en cul-de-sac) est une reconstitution sourcée par la fiche (raccord F × M) : `sources` le dit ; ne pas dessiner de marque ni de texte gravé lisible. Le vert ne marque que l'air (et la pièce nommée, faiblement) ; le laiton reste du laiton.
