# 072 · Feu rouge — les décors

Contrat : `episodes/072-feu-rouge/src/plan.js` (sans import, tout en cm, y en haut, l'origine sur le bord proche de TA ligne d'arrêt au milieu de TA voie, tu roules vers −z, +x ta droite), `world.js` (`FIRST`, `VIEW`, `apply`). Trois fichiers, trois agents en parallèle ; chacun a déjà son bouchon, dont l'API (exports, signature d'`update`, nombres lus) est **définitive** : le commentaire de tête de chaque fichier fait foi.

**Azimut (vérifié sur bouchons, planches `.cache/planches/072/architecte/p1–p3.jpg`)** : caméra = cible + d·(sin az·cos el, sin el, cos az·cos el). az 0 : derrière toi (+z), tu vois le feu rouge de face ; az 180 : devant ta voiture, sa calandre ; az −90 : à ta gauche (−x) ; az +90 : sur ton trottoir. `world.js → aim(cible, caméra)` fabrique une pose.

**La barre (docs/standard-064.md, points 1 à 3), choisie ici** : le héros est **ta voiture** (la compacte blanc chaud mat du 067, pleine et peinte, importée telle quelle) et **la tête de feu** sur son mât, deux objets que tout le monde reconnaît ; le lieu est **un vrai carrefour de ville, la nuit, à une heure du matin** : bitume sec avec son grain, ligne d'arrêt, passage piéton, bordures, trottoirs, façades avec quelques fenêtres allumées, lampadaires. La lumière a des endroits : les lampadaires (LED blanc chaud, **jamais orangés** : l'orange-rouge est la menace), les phares, et la lentille du feu qui éclaire le bitume en rouge puis en vert. Le néon ne marque que ce qui change d'état (la lentille, le fil vivant, la carte, l'impulsion). Rayons X **seulement** pour voir sous l'asphalte (`dig`, `cut`) et dans l'armoire (`cab`), le temps d'une ou deux phrases.

**Rien ne laisse entendre qu'on passe au rouge** (« À ne pas dire ») : aucun véhicule ne franchit la ligne tant que la lentille est rouge, aucune image ne montre quelqu'un qui « force » le feu. Pas de marque, pas de plaque lisible, pas de logo de fabricant sur l'armoire ou la carte.

## carrefour.js

**Ce qu'il construit (neuf, plein et réel)** : le carrefour où tout le film se passe, à l'échelle vraie (`ROAD`, `STOPLINE`, `CROSSWALK`, `JUNCTION`, `MASTS`, `LAMPS`).
- **La chaussée** : enrobé sec, grain fin (granulats clairs dans un liant sombre), légère usure dans les traces de roues, raccords de reprise, une plaque d'égout ; **un trou exact de la taille de `BLOCK`** que bouche la plaque de `detection.js`. Le marquage blanc légèrement usé : ligne d'arrêt pleine de 50, passage piéton, axe discontinu, les lignes de la rue transversale. `asphaltMaterial()` est **exporté** et sert aussi à la plaque : au repos, on ne doit pas voir où elle commence.
- **Les bordures et trottoirs** (14 cm, béton clair, bateaux aux passages), les angles arrondis (`JUNCTION.corner`), la façade continue des deux côtés et dans la rue transversale : des immeubles de ville avec de la profondeur (retraits, balcons, rez-de-chaussée de boutiques fermées, rideaux de fer), quelques fenêtres allumées en blanc chaud, le reste noir. Au fond, la rue qui file (profondeur, lampadaires qui se répètent).
- **Les feux** : quatre mâts (`MASTS`), dont **la tête héros** (la tienne, `MASTS[0]`) modélisée de près : caisson anthracite, trois lentilles Ø 20 (rouge en haut), visières, plaque de contraste noire à liseré blanc si elle tient à 270 px, colliers sur le mât, et **le petit répétiteur** à hauteur d'yeux sur le même mât (le cycliste le regarde). La lentille allumée a un cœur, un halo serré et **éclaire le bitume et ce qui est dessous** (une flaque de lumière rouge, puis verte) ; les trois autres approches restent rouges.
- **Les lampadaires** (`LAMPS`), mâts de 8 m, crosse, lanterne LED : chacun une vraie source (flaque au sol, ombres portées douces). `LAMPS[0]`, derrière-droite de ta voiture, est la lumière clé de la première image.
- **`dig`** : le couloir `DIG` (la saignée de la queue jusqu'à la bordure, le trottoir au-dessus de la chambre et du fourreau) passe aux rayons X (verre + arêtes de coupe) : on voit dessous ce que dessine `detection.js`. Le reste de la rue reste plein.
- **`place`** : de 1 à 0, tout le lieu descend dans le noir sauf l'abord de la plaque (les plans de l'éclaté et du principe : le sujet seul sur son halo). La lentille garde sa lumière.

**Ce qu'il réutilise** : rien tel quel (aucune rue de nuit en ville au catalogue) ; l'idiome du sol mouillé de `067/rue.js` (bruit, reflets) peut se reprendre pour le grain, au sec. `kit/lib/atmo.js` pour l'ombre de contact.

**API** : `buildCarrefour() → { group, A, lights, update(S, time, px) }`, `asphaltMaterial({ worn })`, `LIGHT` (lu par `world.js` à chaque image : `key hemi sky ground fill fog`). Ancres : `head red green repeater mast line rect corner lamp junction`. **Nombres lus** : `go`, `place`, `dig`.

**Les images à réussir** (liste fermée, poses dans `world.js → VIEW`) :
1. `hook` (POSE0) à 0,04 s : la tête rouge sur son mât, à droite, nette, sa lumière sur le bitume ; la flaque de `LAMPS[0]` sur le flanc de la voiture ; éclairé ≥ 25 % avec la voiture (sur bouchons : 14 %).
2. `hook` à 2,3 s (`go` 1) : la même tête au vert, son halo vert sur le capot et la chaussée.
3. `junction` (12 s) : le carrefour entier de trois quarts haut, désert, les quatre têtes rouges, lisible à 270 px (on sait où on est en un tiers de seconde).
4. `waiting` (15 s, voiture à `STORY.wait`, `brake` 1) : ta voiture seule arrêtée, la tête rouge devant, la rue qui file.
5. `rect` (17,8 s) : au ras de l'enrobé, la ligne d'arrêt, le rectangle découpé et son joint noir, seul éclairé par tes phares.
6. `route` (26 s, `dig` 1, `place` 0,5) : le couloir aux rayons X de la bordure à l'armoire, le reste plein.
7. `bikeBack` (53,8 s) : la tête rouge et le répétiteur au-dessus du cycliste, en contre-plongée.
8. `sky` (85 s) : la rue vue de haut vers le carrefour, sous le panneau du prochain dossier (rien de lisible ne doit rivaliser avec le panneau).

**Propre au dossier** : la lumière de nuit est la difficulté — le 067 avait un soleil ; ici le modelé vient des lampadaires et des phares (lumières à toi, `lights`), le plateau ne garde qu'un ciel de nuit (`LIGHT`). Pas d'orange. Le feu ne passe jamais par l'orange dans ce film (rouge → vert seulement).

## detection.js

**Ce qu'il construit (neuf, le système, plein et métallique)** — à l'échelle vraie, dimensions non sourcées donc jamais affichées (`LOOP`, `BLOCK`, `EXPLODE`, `CHAMBER`, `DUCT`, `CABINET`) :
- **La plaque d'enrobé** (`BLOCK`) qui bouche le trou du carrefour, peinte avec `asphaltMaterial()` : couche de roulement (`wear`) creusée de la **saignée** (le trait de scie de 8 mm, le rectangle et sa queue vers la bordure), couche de base (`base`) dessous ; **le mastic** noir et brillant qui ferme la saignée, en bourrelet à fleur ; **le fil de cuivre** isolé, plusieurs tours (`LOOP.turns`) serrés au fond de la saignée, cuivre visible aux extrémités et sous l'isolant quand il s'allume ; **le câble de liaison** (la queue) qui plonge sous la bordure dans **la chambre de tirage** (`CHAMBER` : regard béton, tampon fonte à fleur du trottoir), puis **le fourreau** (`DUCT`, PVC gris) sous le trottoir jusqu'au pied de l'armoire.
- **L'éclaté** (`explode`, sur « on l'ouvre ») : en cascade sur l'axe vertical, de l'extérieur vers le cœur : le mastic se soulève hors de ses traits, la couche d'asphalte monte, le fil sort de sa saignée en rectangle à lui seul, la queue suit vers la chambre ; la couche de base reste. Écarts 0,06 à 0,12 s portés par `explode` seul (le fichier répartit les retards), sans rebond, aucune pièce ne sort de `VIEW.exploded`.
- **La coupe** (`cut`) : la moitié de la plaque côté carrefour (z < `SECTION.z`) s'en va ; la face montre la base, l'enrobé, **les deux saignées avec le fil en section**, le mastic dessus, la terre au fond. C'est le plan du principe et du climax, vu depuis le carrefour (`VIEW.section`).
- **Le principe** (dessiné par ce fichier) : `flow` le courant (impulsions veille qui vont et viennent dans le fil, pas un tourbillon), `field` les anneaux du champ autour de chaque côté du fil, qui respirent ; `sense` les tasse sous le métal, allume des **tourbillons de courant** (petits anneaux) dans le plan `eddyY` au-dessus (le plancher d'une voiture ≈ 25, les jantes d'un vélo ≈ 34 : à peine), et resserre **la trace** du détecteur (`trace` : une sinusoïde en ruban, avec la ligne de seuil franchie à `sense` 1 ; elle se place à côté de la carte dans l'armoire, et au-dessus de la plaque dans la coupe — à toi de trancher, une seule trace). Aucun chiffre dans la 3D.
- **L'armoire grise du coin** (`CABINET`) : tôle peinte gris clair, socle béton, porte sur la face −x (vers la rue), serrure, grille d'aération, plaque sans texte ; `cab` la fait passer aux rayons X (coque de verre, arêtes) avec, **pleins dedans**, le rack : **la carte détecteur** (le cœur : face avant, deux LED, bornier où arrive le câble), **le contrôleur** (la grande carte, ou le châssis à côté), un bornier, les relais des lampes. `heart` allume la carte (liseré veille, la plus éclairée du cadre), `notify` envoie une impulsion carte → contrôleur, `tempo` vide une barre de délai sur le contrôleur (le vert « calculé »), `link` fait courir une impulsion de la boucle à la carte par la queue, la chambre, le fourreau.

**Ce qu'il réutilise** : `asphaltMaterial` de `carrefour.js` (import, déjà dans le bouchon) ; l'idiome d'un flux sur un conducteur (`regles-image.md` : tirets clairs larges en unités monde sur un fil foncé) ; `makeBall` / `softGlow` (recopiés, voir le catalogue) pour la tête de l'impulsion.

**API** : `buildDetection() → { group, A, update(S, time, px) }`. Ancres : `plug wire lead chamber cabinet heart ctrl trace field`. **Nombres lus** : `explode cut dig loop flow field sense eddyY link cab heart trace notify tempo`.

**Les images à réussir** :
1. `plug` (19,5 s, `BENCHED`) : la plaque entière, pleine, de trois quarts sur son halo, le rectangle de mastic lisible, le fil éteint (`loop` 0,4 : à peine).
2. `exploded` à `explode` 0,3 / 0,6 / 1 : la cascade, du vide entre les couches, le fil le plus lumineux, lisible à 270 px (comparer à l'ouverture du 064).
3. `under` (5 s, `dig` 1, `loop` 1, voiture dessus) : sous la roue, le fil dans sa saignée qui s'allume.
4. `route` (`link` 0,3 puis 0,8) : l'impulsion dans la queue, la chambre, le fourreau, l'armoire.
5. `cabinet` puis `card` (28 s, `cab` 1, `heart` 1) : l'armoire en verre, la carte pleine et allumée, le contrôleur à côté.
6. `section` (31 à 39 s, `cut` 1, `flow` 1, `field` 1, `sense` 0 → 1,3) : les anneaux autour des deux côtés du fil, puis tassés sous un plancher, les tourbillons, la trace qui se resserre.
7. `section` avec le vélo (`sense` 0,15, `eddyY` 34) : les anneaux bougent à peine — puis `sense` 1,25 : ils s'écrasent (le climax, le plan le plus fort du film).
8. `card` (40 à 43 s, `trace` 1, `notify`, `tempo`) : la trace franchit son seuil, l'impulsion part au contrôleur, la barre se vide.

**Propre au dossier** : ni le nombre de tours, ni la taille, ni la profondeur ne sont sourcés : rien de chiffré à l'image. La « trace » est un schéma (les `sources` le disent), pas l'écran d'un produit réel : ne dessine pas d'écran de fabricant sur la carte.

## vehicules.js

**Ce qu'il construit** :
- **Ta voiture** : `buildVoiture({ role: "hero" })` du **067, importée telle quelle** (`../../067-freinage-urgence/src/voiture.js`, ne jamais toucher ce fichier : le 067 est publié), enveloppée : on lui passe un état privé (`drive`, `lamps`, `clamp`, `xray`, `driver`…) rempli depuis le nôtre, sans allocation (c'est fait dans le bouchon). Son repère est le nôtre (nez −z, +x sa droite, nez à z = 100·`drive`). **À faire pour la nuit** : ses peintures et vitres reflètent un ciel de jour (`streetEnv`, `SUN` du 067) — remplace leur `envMap` par une rue de nuit (ou baisse `envMapIntensity`) en parcourant ses matières ; ajoute **les phares de nuit** (deux faisceaux et une flaque sur l'enrobé devant elle, une `SpotLight` qui éclaire vraiment le rectangle au plan `rect`), éteins-les sous `xray`.
- **La voiture de derrière** : une seconde instance, même carrosserie, son propre état (`drive2`, `car2`) ; ses phares éclairent le cycliste de dos au climax.
- **Toi à vélo** (neuf) : un vélo de ville plein et peint (cadre en tubes, fourche, guidon, selle, garde-boue, **roues à rayons fins mais lisibles**, jantes alu, moyeux, pédalier, chaîne, porte-bagage), le cycliste plein et peint (veste sombre, casque clair, silhouette sans visage dessiné) posé sur le vélo, qui roule en roue libre puis **pose le pied droit** (`foot`). Repère : contact du pneu avant à z = 100·`ride`, x = `BIKE.x`.
- **`metal`** : ce que la boucle « sent » s'allume en veille — la caisse de tôle de la voiture (énorme : une coque qui épouse la carrosserie), et sur le vélo les seules pièces de métal (jantes, chaîne, plateau, moyeux, rayons) : minuscules à côté. **`ghost`** : le conducteur et le cycliste deviennent des silhouettes de verre (verre + arêtes, `kit/lib/figure.js` si tu repars de lui). **`xray`** : les carrosseries passent au verre (celui du 067), la peinture du vélo aussi.

**Ce qu'il réutilise** : la voiture du 067 (≈ 1 470 lignes, le meilleur héros du compte en voiture) ; `067/personnages.js` vient avec elle (le conducteur) ; `kit/lib/figure.js` pour poser le cycliste si utile. **Ce qui change son allure** : `xray`, `driver` (via `ghost`), `headlamps` (toujours 1 la nuit), `lamps`/`clamp` (via `brake`), `spray` 0 (route sèche).

**API** : `buildVehicules() → { group, A, update(S, time, px) }`. Ancres : `nose grille hubFR hubFL floor roof head lampR nose2 floor2 bike hubF rims rider riderHead`. **Nombres lus** : `drive car brake drive2 car2 ride bike foot xray metal ghost`.

**Les images à réussir** :
1. `hook` à 0,04 s (`drive` 2,2) : la roue avant droite et l'aile, pleines, éclairées par `LAMPS[0]` et leurs propres phares, la roue qui tourne dès l'image 1 ; éclairé ≥ 25 %.
2. `grille` à 0,04 s : la face de ta voiture de trois quarts, phares allumés sans éblouir, le rectangle allumé sous la roue.
3. `rect` (17,8 s, `drive` 3,3, `brake` 1) : tes phares éclairent le rectangle devant toi (le seul objet en lumière).
4. `section` (36 s, `drive` 0,7, `xray` 1, `metal` 0 → 1) : le plancher au-dessus de la boucle, lisible à travers le verre.
5. `bikeBack` (53,8 s, `ride` 0,6, `foot` 1) : toi de dos sur ton vélo, pied à terre, à la ligne, sous la tête rouge.
6. `both` (61 à 64 s, `drive2` 8 → 2,3) : la voiture arrive derrière toi, ses phares sur ton dos, puis vous deux sous le vert.
7. `metalView` (67 s, `xray` 1, `ghost` 1, `metal` 1) : deux silhouettes de verre, la caisse énorme allumée, les jantes et la chaîne minuscules.
8. `like` (80 s) : le cycliste seul qui attend, pied à terre, vu de trois quarts avant.

**Propre au dossier** : le vélo est **un vélo ordinaire avec ses vraies pièces métalliques** (« peu de métal », jamais « vélo en carbone » : non sourcé). Personne ne passe la ligne au rouge : `drive` et `ride` restent ≥ 0 tant que `go` vaut 0.
