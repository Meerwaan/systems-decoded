# 079 · Le groupe de sécurité — les décors

Contrat : `episodes/079-groupe-de-securite/src/plan.js` (cotes, axes, azimut vérifié), `world.js` (`FIRST` commenté nombre par nombre, `VIEW`, `apply`). Le lieu est **la buanderie du 069 importée telle quelle** (`buildBuanderie`, jamais modifiée : carrelage, mur peint, lave-linge, son habillage), **de nuit** (`sun` tenu à 0 par `world.js`). Deux décors neufs, deux agents :

| fichier | ce qu'il construit | matière |
| --- | --- | --- |
| `ballon.js` | le chauffe-eau 200 L, son cuivre, l'ampoule nue, la cuve aux rayons X, les accessoires du principe, les mains | plein et peint ; rayons X seulement pour la cuve |
| `model.js` | le système : le groupe de sécurité 3/4", son tuyau d'évacuation, l'entonnoir-siphon, l'eau (filet, jet, goutte), le calcaire | plein, laiton |

Repère commun (celui du 069) : origine sur le carrelage au pied du mur du fond, sous le milieu du lave-linge ; y en haut ; le mur peint est z = 0, la pièce côté +z ; la fenêtre à −x. **az 0 regarde le mur depuis +z, az −90 depuis −x (la fenêtre), el < 0 regarde vers le haut.** La clé du plateau vient de −x, +y, +z : c'est le côté de l'ampoule.

La barre (`docs/standard-064.md`) : un héros reconnu, plein et peint (le ballon blanc, le groupe en laiton), une lumière qui a un endroit (l'ampoule nue, dans le cadre ou devinée), un vrai lieu (la buanderie du 069), le néon seulement pour ce qui change d'état, les rayons X seulement pour voir dans la cuve et dans la soupape.

## ballon.js

**Ce qu'il faut construire** (bouchon en place, API définitive : `buildBallon() → { group, A, update(P, time, px) }`, coordonnées de la pièce) :
- **Le ballon** : cuve verticale murale 200 L, Ø 56 × 130 cm (`BALLON`), tôle émaillée **blanc cassé, peinte** (vernis, léger reflet, le dégradé de l'ampoule sur le cylindre), dômes haut et bas, jaquette, deux pattes murales (`straps`), le capot plastique du bas (ses ouïes, le voyant du thermostat éteint), l'étiquette signalétique **sans texte lisible** ; les deux piquages sous le dôme : eau froide (bague bleue, x 88) et eau chaude (bague rouge, x 72). Échelle vraie.
- **La cuve aux rayons X** (`skin` 1 → 0) : la peinture s'amincit **du bas vers le haut** (à 0,8 la lueur de la résistance perce le bas de la tôle : la menace derrière, première image) ; à 0, coque de verre et traits fins, l'isolant en coupe, et pleins dedans : la résistance stéatite (`element`, rouge signal avec `heat`, l'eau qui frémit au-dessus en volutes), le thermostat, l'anode, le tube plongeur d'eau froide (qui s'arrête en bas, déflecteur), le tube de puisage d'eau chaude (qui monte en haut). L'eau : `warm` la stratifie (couche chaude qui descend du haut) ; `swell` la fait **gonfler** contre les dômes (exagéré, maquette) ; `push` des flèches de pression signal contre les parois ; `press` un piston (gris, plein) qui descend sur l'eau dans le dôme haut et **s'arrête net** à 1,5 cm (« ne se laisse pas écraser »).
- **Le cuivre** 16/18 (`COLD`, `HOT`, coudes brasés r 2,5, colliers au mur), le raccord diélectrique (`UNION`) entre le groupe et le piquage froid ; la croix signal des robinets fermés à l'étage sur la colonne d'eau chaude (`shut`) ; l'évacuation PVC Ø 32 blanche qui part du pied du siphon dans le mur (`DRAIN`).
- **L'ampoule nue** (`BULB`) : douille, fil depuis le plafond, ampoule à incandescence chaude, et **sa lumière** (une `SpotLight` ou `PointLight` chaude, ombres douces) : c'est elle qui éclaire la pièce de nuit et fait briller le cuivre, le laiton et l'émail. Le bouchon la met à 3e4 et ça brûle déjà le blanc du ballon : la doser pour que le ballon tourne du blanc au gris (dégradé), jamais un aplat.
- **La bouteille de 3 L** sur le dessus du lave-linge (`BOTTLE`) : plastique transparent, bouchon, l'eau qui monte avec `litres` (0 → 3).
- **Les mains peintes** (pas de verre) : `hand` (doigts sous la manette, la main suit `lever`, le geste du contrôle mensuel ; écartée de l'eau qui sort : risque de brûlure, sans un mot) ; `plug` (la main du like tient un bouchon, s'approche du bout du tuyau et **s'arrête à 3 cm**, jamais dessus). Une main de face, de trois quarts, jamais seule en très gros plan.

**Ce qu'il réutilise** : rien d'un autre décor (la pièce est importée par `world.js`, pas par lui). Les recettes de matières du 069 (`buanderie.js`, `tuyau.js` : cuivre, laiton, colliers, lumière qui a un endroit) se lisent pour le ton, sans import.

**Nombres lus** : `room skin heat warm swell push press bottle litres shut bulb hand plug lever bar mood`. Ancres `A` : `tank element dome cold shut bulb bottle hand plug`.

**Images à réussir (liste fermée)** :
1. Première image, candidate A (`POSE0`) : contre-plongée depuis le carrelage, l'entonnoir et le bout du tuyau au premier plan, le ballon blanc au-dessus, l'ampoule dans le haut du cadre ou son halo ; `skin` 0,8 : la lueur rouge perce le bas de la tôle.
2. `VIEW.tank` : le ballon entier dans la buanderie de nuit, l'ampoule, le lave-linge à gauche dans la pénombre.
3. `VIEW.xray` avec `skin` 0, `room` 0,35, `warm` 0 → 1, `swell` 1, `push` 1 : la cuve en coupe, lisible à 270 px, cadrée bas (un chiffre géant au-dessus).
4. Même pose, `press` 0 → 1 : le piston qui descend et s'arrête net.
5. La bouteille qui se remplit à côté du ballon (`bottle` 1, `litres` 0 → 3), les deux dans un cadre.
6. `shut` 1 : la croix sur la colonne chaude, la caméra qui la trouve en remontant le cuivre.
7. `hand` 1, `lever` 1 : la main sous la manette, de trois quarts (fin, « soulève sa manette »).
8. `plug` 1 : la main au bouchon arrêtée à 3 cm du bout du tuyau (like).

**Propre au dossier** : la pièce du 069 a son habillage (le tuyau de vidange du lave-linge, une colonne grise vers x 30–45) qui passe entre la machine et le ballon dans les plans bas depuis −x : on ne le touche pas ; si un plan le gêne, cadrer depuis az 0 à +30 (l'ampoule passe alors en contre-jour, c'est un gain). Aucun texte, aucune cote sur le ballon. Ne jamais montrer une cuve qui éclate ni une déformation de tôle.

## model.js

**Ce qu'il faut construire** (bouchon en place, API définitive : `buildSystem() → { root, parts, A, update(P, time, px) }`, repère **du groupe** : origine au centre du té, x = le chemin de l'eau du réseau (−x) vers le ballon, y en haut, z vers la caméra ; `world.js` le pose à `GROUP.at` dans la pièce, ou à `BENCH.lift` au-dessus du banc) :
- **Le groupe de sécurité 3/4"**, laiton plein (poli sur les arêtes, satiné ailleurs, filetages), à l'échelle (≈ 22 cm avec son robinet) : à gauche l'entrée filetée et le **robinet d'arrêt** quart de tour (papillon noir vers +z) ; dans l'alésage d'entrée la cartouche du **clapet anti-retour** (plastique blanc, son disque, son petit ressort) ; au centre le té et la **colonne** qui monte au ballon ; à droite la **soupape** : siège horizontal, **disque** (le cœur), **ressort** dans un **chapeau** vissé, la **manette** noire à charnière sur le chapeau ; dessous, l'**ajutage** d'évacuation vers le bas.
- **La coupe** (`section` 0 → 1) : le chapeau et le corps de la soupape ouverts en quart (coupe propre, faces de coupe plus claires) : le siège, le disque, le ressort se voient de trois quarts. Le gros plan des actes 2 et 3 est sur elle.
- **Le tuyau d'évacuation** : PVC souple translucide Ø 16, de l'ajutage jusqu'à 5,5 cm au-dessus de l'entonnoir (`HOSE`), son bout net ; sur le banc un bout de 3 cm. **L'entonnoir-siphon** blanc (`FUNNEL`) : sa garde d'air, son siphon ; sur le banc juste sous l'ajutage.
- **L'eau** : `flow` le filet d'eau froide qui entre par le robinet, passe le clapet et monte (veille quand le système vit) ; `back` la flèche signal du retour, arrêtée net au clapet fermé, barrée ; `bar` la flèche de pression signal sous le disque (de 4 à 7) et **le ressort qui frémit** au-delà de 6,8 tant que le disque est assis ; `lift` le disque qui décolle, le ressort qui se comprime ; `jet` l'eau qui passe le siège, descend l'ajutage et le tuyau ; **`drop` la goutte** : elle grossit au bout du tuyau (0 → 0,6), tombe dans la garde d'air (0,6 → 0,85), touche l'entonnoir et fait sa petite couronne (0,85 → 1) — **elle se lit à 270 px** (≈ 0,5 cm, un reflet de l'ampoule dessus, jamais un point gris) ; `drip` le goutte-à-goutte rythmé par le temps (≈ 1,1 s).
- **Le calcaire** (`tartre`) : croûte blanche mate dans l'ajutage et en anneau au bout du tuyau, un liseré signal ; plus aucune goutte.
- **L'éclaté** (`explode`, sur le banc seulement) : chaque pièce part **sur son axe de montage**, de l'extérieur vers le cœur, 0,08 s d'écart, `power3.out` : robinet vers −x (dévissé de l'entrée), manette vers +y, entonnoir vers −y, clapet anti-retour vers −x (il sort de l'alésage), chapeau vers +y, ressort vers +y, **disque en dernier**, juste au-dessus de son siège. Tout tient dans un cadre vertical, le corps reste. Le bouchon donne l'ordre et les distances (`EXPLODE`) : à garder, à régler à l'œil.
- Les lueurs `lit` (le contour veille du groupe entier) et `litRobinet`, `litClapet`, `litSoupape` (la pièce que la voix nomme, faiblement veille). Une seule à la fois.

**Ce qu'il réutilise** : rien à importer. Le laiton et le ressort du 069 (`069/src/model.js`, l'anti-bélier : son ressort en hélice, le robinet en laiton) sont le niveau à égaler : se lire en tête pour le ton, sans import.

**Nombres lus** : `bench explode section lever lift bar flow back jet drop drip tartre lit litRobinet litClapet litSoupape mood`. Ancres `A` : `robinet clapet soupape ressort manette nozzle hoseEnd funnel`.

**Images à réussir (liste fermée)** :
1. Dans la pièce, `VIEW.group` : le groupe sous le ballon, le laiton qui brille sous l'ampoule, le tuyau qui descend.
2. `VIEW.drip` et `drop` 0,4 / 0,75 / 0,95 : la goutte qui grossit, qui tombe, qui touche (macro, `dof`).
3. `tartre` 1 au même cadre : le bout sec, cerné de blanc.
4. Banc, `VIEW.whole` puis `explode` 0 → 1 → `VIEW.exploded` : **la planche dédiée de l'ouverture**, 8 instants de 16,45 à 19,3 s, comparée au 064 et au 069 (`docs/recette-actes.md` → « L'ouverture ») ; à la fin le groupe éclaté ≥ 60 % de la largeur.
5. Banc, `flow` 1 puis `back` 1 : le filet qui entre, le retour arrêté au clapet.
6. `section` 1, `VIEW.soupape` (banc) et `VIEW.valve` (pièce) : la soupape en coupe, ressort et disque lisibles à 270 px.
7. `bar` 7 → `lift` 1 → `jet` 1 : le climax, le disque qui décolle, l'eau qui file dans le tuyau.
8. `lever` 1 avec la main de `ballon.js` : la manette levée, l'eau qui sort.

**Propre au dossier** : jamais de cote ni de chiffre gravé (le 7 bars passe en chiffre géant). L'eau est `ink` (claire, reflets) ; le vert n'est que pour le système qui agit (le clapet qui se ferme, la soupape qui laisse partir), le rouge pour la pression et le calcaire. Le groupe réel existe aussi « droit » avec une molette : on montre le modèle à manette, la voix dit « manette » (contre-vérification).
