# 074 · La vitre anti-pincement — les décors

Contrat posé par l'architecte le 13/12 (`docs/journal/074-architecte.md`). Trois décors, **un agent `decor` par fichier, en parallèle** ; chacun lit le haut commun ci-dessous et **sa** section, rien d'autre. Le moteur est la chaîne Three.js du kit (pas Blender).

## Le haut commun (à lire par les trois)

- **La barre : `docs/standard-064.md`.** Le 073 a d'abord raté les points 1, 2, 3, 5, 6 (pièce grise vide, aucune source de lumière, coupe et rayons X partout) ; son niveau qui a passé : `.cache/planches/073/v4/planche-064.jpg`. Ici : **le héros est la VRAIE portière et la VRAIE vitre, peintes** (panneau de porte, garniture, poignée, bouton, joints, glace teintée qui reflète), ≥ 60 % de la largeur dans les plans qui la montrent ; **le vrai habitacle** d'une compacte garée dans une rue **au soleil couchant, en contre-jour** (le soleil derrière la glace vu de l'intérieur) ; des matières (tissu du siège, plastique grainé, moquette, caoutchouc des joints, verre teinté).
- **Le repère** (`src/plan.js`, sans import, à lire en entier : 150 lignes) : cm, y en haut, échelle vraie. Origine au sol, sur l'axe de la voiture, au pied du montant central. **+x la droite de la voiture (côté passagers, les portières héros, le trottoir)**, −z l'avant. Caméra : position = cible + d·(sin az·cos el, sin el, cos az·cos el) — **az −90 : dans l'habitacle, face aux portières de droite (le pare-brise à gauche de l'image)** ; az +90 : sur le trottoir ; az 0 derrière la cible, ±180 devant. La lumière clé du kit vient de −x, +y, +z : elle éclaire la garniture des portières de droite. **Le soleil** est dehors, bas (≈ 11°), devant à droite (`SUN.dir`) : vu de l'intérieur, il est derrière la glace.
- **Deux ouvertures à droite, même contour** (`SLOT`, `DOOR.opening`) : l'avant (ta porte : l'accroche, la promesse) et l'arrière (celle de ton enfant : la scène, l'acte 3, la chute). La portière héros (`portiere.js` + `levevitre.js`) est dans l'une (`slot`, changé sur une coupe), `habitacle.js` met dans l'autre une portière simple peinte (`glass2`). `portiere.js` et `levevitre.js` dessinent en **coordonnées de porte** : x et y du monde, **z = u** le long de la porte (0 au bord avant, les charnières) ; `world.js` pose `group.position.z = SLOT[slot]`.
- **Les nombres de l'état** (`src/world.js` → `FIRST`, liste fermée) : chacun ne lit que les siens (liste dans sa section). Un nombre qui manque s'écrit dans le journal sous « À changer ailleurs », jamais ajouté en douce.
- **Trois couleurs** : `signal` seulement sur la menace (ton doigt `pinch`, le poignet `wrist`, le courant au-delà de la ligne) ; `veille` seulement sur ce qui change d'état (moteur `litMotor`, calculateur `litECU`, son écoute `listen`, l'interrupteur `litSwitch` / `lit2`) ; **au plus un élément lumineux par plan** (point 4). Le soleil est un blanc chaud, jamais une quatrième couleur.
- **Rayons X seulement pour voir dedans** : `xray` (la porte sous la ceinture de caisse devient verre), le temps d'une ou deux phrases. « On l'ouvre » ouvre la porte **comme un mécanicien** : la garniture part, puis le film d'étanchéité ; le lève-vitre se voit alors **plein**, par les grandes découpes du caisson intérieur (`card` 0).
- **L'éclaté** (`EXPLODE`, `explodeOf`) : sur l'axe de montage, **vers l'habitacle (−x)**, en cascade, de l'extérieur vers le cœur : garniture, film, calculateur, moteur, réducteur (vis sans fin + roue), tambour ; la glace monte hors de ses rails (+y). Rails et câble restent dans la porte. Chaque pièce garde ses matières (`setPartOpacity` possible), rien ne se recouvre au moment où on la nomme.
- **Les bouchons** (volumes gris de l'architecte) donnent l'API définitive : `build…()` → `{ group, A, update(p, time, px) }`, ancres comprises. On remplace le corps, pas la signature. `update` : seize fois par image, aucune allocation, ne dépend que de `p` et `time`.
- **Exactitude** (`docs/faits/074-vitre-electrique.md` « À ne pas dire ») : **aucun capteur sur la glace** (rien collé au verre, aucune bande, aucun « capteur de couple ») ; le calculateur lit le courant du moteur. Aucune cote de recul, aucun temps en ms. Les gens sont des silhouettes pleines et mates, jamais blessés, jamais de sang. Pas de marque ni de logo sur la voiture.
- **Planches** dans `.cache/planches/074/<ton fichier>/`, jamais `renders/`. 30 images lues au plus. Ta planche de fin : tes images à réussir, puis la même planche **à côté de `docs/standard/064-planche.jpg`** à 270 px.
- Les candidates de la première image (`.cache/planches/074/candidates.json`) se tirent sur vos décors finis : gardez-les en tête (portiere et levevitre : A et B ; habitacle : le ciel derrière la glace dans A et C, le trottoir de D).

## habitacle.js

**Le lieu et les gens** : l'intérieur d'une compacte cinq portes garée le long du trottoir, un soir, le soleil bas devant à droite ; la rue dehors ; ta main, ton enfant, le parent au volant. **Décor neuf** (aucun habitacle plein au catalogue : 011/car, 019/cabine, 014, 025 sont en verre ; 067/voiture est une carrosserie peinte vue de dehors, sans intérieur — tu peux lire sa tête pour l'idiome de la peinture et de la carrosserie lissée, sans l'importer).

Construire (plein, peint, éclairé ; **les faces tournées vers l'intérieur** pour que les caméras de l'autopsie, au-delà de l'habitacle, voient à travers ce qui n'est pas retiré par `strip`) :
- **L'habitacle** : moquette (anthracite, une matière lisible), banquette arrière en **tissu** (deux places marquées, coutures, appuie-tête), sièges avant (dossiers, appuie-tête), planche de bord (plastique grainé, la bouche d'aération), volant, rétroviseur intérieur, ciel de toit (tissu clair), montants, pare-brise et lunette arrière en verre teinté, les **portières de gauche** et **la portière simple de droite** (même contour que le héros, sa garniture, son interrupteur `lit2`, sa glace `glass2` : une version allégée de la portière héros, **même allure** — elle est côte à côte avec le héros dans la chute).
- **Dehors** : la chaussée, le trottoir et sa bordure (le trottoir à droite, `STREET`), des façades basses, des arbres, un ciel de fin de journée en dôme (zénith sombre, horizon chaud vers le soleil), **le disque du soleil** et sa gloire (`A.sun`, `sun`), des taches de soleil chaud sur la banquette, la moquette et les garnitures de gauche (la lumière entre par les vitres de droite). Une `DirectionalLight` du décor pour le soleil si la planche y gagne (sans ombres portées coûteuses ; sinon des taches peintes, comme les 069 et 073). Un panorama `env` (PMREM) pour les reflets de la glace et de la peinture (comme 067 : un ciel calculé une fois).
- **Les gens** (silhouettes **pleines et mates**, gris chaud, sans visage ni ongles ; ce qui est menacé passe au `signal` par un liseré, pas par un néon plein) : **ta main droite** (`hand`, `handAt` : l'index recourbé par-dessus le bord de la glace contre le joint du haut, `HAND.pinch` ; ou l'index posé sur l'interrupteur) — la main suit la portière héros (`slot`) et **le doigt plie sous le bord de la glace** avec `pinch` (il suit `topY(glass)`) ; **ton enfant** (≈ 5 ans, 110 cm : `kid`, `kneel` assis → à genoux face à la portière, un genou sur l'interrupteur de l'accoudoir ; `arm` le bras droit sorti par la fenêtre, l'avant-bras sur la glace, **le poignet contre le joint du haut** `KID.wrist` ; il suit la glace quand elle monte et `wrist` le passe en `signal`) ; **le parent au volant** (`driver`), lisible dans le rétroviseur intérieur.
- `strip` 0 → 1 : retire ce qui est entre une caméra hors de l'habitacle et les portières de droite (toit, portières de gauche, sièges avant). `cabin` 1 → 0,35 : l'habitacle recule (l'autopsie), jamais noir.

API : `buildHabitacle()` → `{ group, A: { wrist, finger, knee, mirror, sun }, env, update(p, time, px) }` ; nombres lus : **`cabin sun strip kid kneel arm wrist driver hand handAt pinch glass glass2 lit2 slot mood`** (`glass` est celle du héros : le doigt et le poignet s'y appuient).

Images à réussir (poses de `VIEW`, provisoires, à régler et à rendre dans ton journal) :
1. **Candidate A** (`POSE0`, état de `candidates.json` A) : ta main, l'index sur la glace, **le ciel et le soleil derrière la glace** (contre-jour), la garniture et le ciel de toit lisibles.
2. **Candidate D** : dehors, sur le trottoir, bas : la portière avant droite peinte au soleil, tes doigts recourbés par-dessus la glace, la rue derrière.
3. `VIEW.kid` (≈ 13,4 s) : la banquette, ton enfant à genoux, le bras dehors, la glace qui monte vers son poignet, le soleil derrière (la pose du bouchon tombait dans le dossier du siège avant : cadre entre les sièges, d ≈ 80, fov 60, ou `strip`).
4. `VIEW.wrist` (CLOSE) : le poignet contre le joint, le bord de la glace sous lui (`wrist` 1).
5. `VIEW.pair` (la chute) : de l'intérieur, les deux portières passagers côte à côte, la portière simple (`glass2`, `lit2`) aussi crédible que le héros.
6. `VIEW.bench` (le like) : la banquette vue de l'avant, l'enfant assis, le parent dans le rétroviseur.
7. `BENCHED` (`cabin` 0,35, `strip` 1) derrière `VIEW.exploded` : l'habitacle en retrait, jamais une grille dans le noir.

Propre au dossier : la voiture est **garée** (rien ne défile dehors) ; aucune marque ; le genou de l'enfant **sur** l'interrupteur de l'accoudoir de la portière héros (NHTSA 2004 : des enfants ferment la vitre en s'agenouillant sur l'interrupteur) ; jamais de blessure ni de grimace.

## portiere.js

**Le héros, sa caisse et sa garniture** : la portière avant ou arrière droite d'une compacte, **pleine et peinte**, vue surtout de l'intérieur. **Décor neuf.**

Construire (coordonnées de porte, `DOOR`, `CARD`, `SWITCH`, `SEAL`) :
- **Dehors** : la peau de porte peinte (un gris-bleu nuit métallisé ou un blanc nacré : à choisir sur planche contre la rue au soleil couchant, vernis `coat`), la poignée extérieure, la baguette de ceinture de caisse ; **le cadre de vitre** (montant avant, traverse haute) et ses **joints** (coulisse de vitre en EPDM noir, mat, épaisse, lisible : c'est là qu'on se coince), les lèche-vitres de ceinture.
- **Dedans** : **la garniture** (plastique grainé foncé, un insert tissu, **l'accoudoir** et son vide-poche, **l'interrupteur à bascule** dans le bout avant de l'accoudoir — il bascule avec `press`, 0 repos, 0,5 premier cran, 1 second cran « d'un coup » —, la poignée d'ouverture chromée, la grille de haut-parleur, le bac de porte) ; derrière elle **le film d'étanchéité** (feuille translucide collée par un cordon) ; **le caisson intérieur** en tôle (`DOOR.inner`), avec ses **grandes découpes** qui laissent voir le lève-vitre une fois la garniture déposée.
- **`xray`** : la porte sous la ceinture (garniture, caisson, peau) devient verre (`glass` + `asShell` du kit), traits fins ; le cadre, les joints et l'interrupteur restent pleins. **`card` 1 → 0** : la garniture et le film s'effacent **en fondu** (leur opacité suit `card`, jamais d'un coup : l'acte 2 les efface là où l'éclaté les a laissés flotter, puis referme la pile) ; le caisson reste, plein. **`explode`** : la garniture (avec accoudoir, interrupteur, poignée) puis le film partent vers l'habitacle (`explodeOf("card")`, `explodeOf("sheet")`).
- **`frost`** : du givre blanc sur la coulisse du haut (le « repos » : le calculateur réapprend l'effort quand le joint durcit). **`litSwitch`** : l'interrupteur s'allume `veille` (la chute).

API : `buildPortiere()` → `{ group, A: { switch, handle, frameTop, armrest, card }, update(p, time, px) }` ; nombres lus : **`slot card xray press litSwitch frost explode cabin sun mood`**.

Images à réussir :
1. **Candidate A** : le bord haut de la glace, la coulisse noire, le cadre, en contre-jour ; la garniture et l'accoudoir en bas du cadre, lisibles.
2. **Candidate B** (`xray` 0,45) : la porte en contre-plongée, son pied en verre, le moteur (plein, vert) dedans, la fenêtre et le soleil en haut.
3. `VIEW.switch` / `VIEW.switchR` (CLOSE) : l'interrupteur de trois quarts sur l'accoudoir, un index dessus (`press` 0,5 puis 1) — on doit comprendre « je tire » ou « je pousse » (la question du commentaire).
4. `VIEW.whole` (« Alors… », `BENCHED`) : la portière entière, garniture posée, de trois quarts depuis l'avant de l'habitacle, sur son halo.
5. `VIEW.exploded` (`explode` 1) : garniture et film partis vers l'habitacle, lisibles à 270 px, **sans masquer** le lève-vitre (avec `levevitre.js`).
6. `VIEW.climax` (`card` 0) : la porte ouverte, le caisson et ses découpes, le lève-vitre plein dedans, la glace jusqu'en haut, le soleil derrière.
7. Le givre (`frost` 1) sur la coulisse, en gros plan (`VIEW.pinch` à l'arrière).

Propre au dossier : **rien collé sur la glace ni dans le joint** (pas de capteur : c'est la chute de l'accroche, « elle ne sent pas ton doigt ») ; l'interrupteur est une bascule réaliste (on ne tranche pas pour le spectateur s'il se tire ou se pousse) ; la porte est fermée tout le film.

## levevitre.js

**Le système : la glace, le lève-vitre à câble, le calculateur de porte.** Plein, métal (≤ 0,5 de `metal`), arêtes claires, posé dans la porte. **Décor neuf** (aucun lève-vitre au catalogue). Le cœur est **le calculateur**.

Construire (coordonnées de porte, `GLASS`, `REG`, `GAUGE`, `KG`, `ROD`) :
- **La glace** : verre trempé teinté (vert-gris léger), 4,5 mm, bords polis lisibles (le bord haut est l'arme du film : une arête claire), **qui reflète** (le panorama `env` de l'habitacle, la rue, le soleil) ; inclinée de 6° vers l'intérieur ; son bord haut à `topY(glass)`.
- **Le lève-vitre à câble, deux rails** (AN7559 fig. 2, EP1271739) : deux rails d'acier embouti (`REG.rails`), un **chariot** sur chacun qui pince le bas de la glace, le **câble** gainé (gaines noires, câble acier) en boucle sur les poulies hautes et basses des rails, **le tambour** (qui enroule), **la roue** dentée et **la vis sans fin** sur l'arbre du **moteur à courant continu** (carcasse acier, flasque plastique, connecteur) ; **le calculateur de porte** (`REG.ecu` : boîtier plastique noir, son couvercle qui se retire dans l'éclaté pour montrer **la carte** — composants, connecteur), relié au moteur par **un fil** (`REG.wire`).
- Tout suit `glass` (pas d'horloge) : chariots, longueur de câble enroulée, angle du tambour, de la roue et du rotor (`REG.ratio`). **`rpm`** dit seulement comment le rotor se voit (flou, sens).
- **La jauge de courant** (`gauge`, `amps`, `ref`) : un glyphe 3D sobre collé au fil (`GAUGE`) — une barre qui monte, **la ligne de référence verte** (`ref`, ce que le calculateur a appris), **le trait de la limite** en haut (amps 1 = 100 N, son trait `ink`) ; la barre passe en `signal` au-dessus de la référence. Aucun chiffre gravé dessus (les chiffres sont à l'en-tête et en chiffre géant).
- **`listen`** : des impulsions `veille` qui courent le long du fil, du moteur vers le calculateur (« il écoute le moteur »). **`litMotor`**, **`litECU`** (1,6 : l'éclair de l'inversion, bref).
- **`kg`** : un kettlebell de fonte de 10 kg (Ø ≈ 21) pendu par une sangle au bord haut de la glace, côté habitacle — la glace le soulève. **`rod`** : la tige d'essai (Ø 2,5) en travers de l'ouverture (`ROD`).
- **`explode`** : calculateur, moteur, réducteur, tambour vers −x, la glace vers le haut (`explodeOf`), en cascade ; rails et câble restent.

API : `buildLeveVitre()` → `{ group, A: { glassTop, motor, worm, drum, cable, ecu, gauge, kg }, update(p, time, px) }` ; nombres lus : **`slot glass rpm amps ref gauge litMotor litECU listen explode kg rod cabin mood`**.

Images à réussir :
1. **L'éclaté** (`VIEW.exploded`, `explode` 0 → 1, planche de 8 instants de 16,4 à 19 s) : la cascade sur l'axe de montage, chaque pièce isolée, du vide entre elles, le halo dessous ; **le plan le plus soigné du film** (`docs/recette-actes.md` → « L'ouverture »).
2. `VIEW.motor` (CLOSE) : le moteur et sa vis sans fin qui entraîne la roue, de trois quarts.
3. `VIEW.cable` : le câble qui file du tambour aux rails, le chariot qui hisse la glace.
4. `VIEW.ecu` (CLOSE) : le calculateur, couvercle levé, la carte, `litECU` 1 — **la pièce la plus éclairée du cadre** ; `listen` 1 le long du fil.
5. `VIEW.principle` / `principleLow` (`card` 0, `gauge` 1, `kg` 1) : la glace qui soulève le kettlebell, la barre qui monte vers la limite, le moteur — sous un chiffre géant (y > 800).
6. `VIEW.gaugeClose` (CLOSE) : la jauge, la ligne verte, la barre rouge qui la franchit.
7. `VIEW.climax` (`card` 0) : l'inversion — rotor qui repart à l'envers (`rpm` −1), câble qui file, glace qui redescend sur toute la hauteur, l'éclair du calculateur.
8. **Candidate B** : le moteur vert, net, au pied de la porte en verre.

Propre au dossier : **pas de capteur à effet Hall dessiné ni nommé** (la voix ne le dit pas ; la carte peut rester générique) ; le câble et la vis sans fin sont nommés par la voix à 19,4 et 20,8 s : ils doivent se lire seuls à 270 px ; les formes et tailles sont reconstituées (`sources`).
