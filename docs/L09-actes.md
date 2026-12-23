# L09 · La chambre forte — les dix chapitres

La voix est enregistrée : 996,7 s, 105 beats, 20 chapitres. Dix agents travaillent en même temps, **un fichier chacun** (`src/c01…c10`). Lis ce haut, puis **ta section seulement**.

## Haut commun

**À lire** : `docs/L09-direction.md` ; ce haut ; ta section ; `docs/L09-actes-maj.md` s'il existe (il prime) ; `src/world.js` (`FIRST`, `etat`, `VIEW`, `aim`, `P`) ; la tête de `src/panneaux.js` ; les journaux `docs/journal/L09-<décor>.md` de **tes** décors (leurs poses priment sur `VIEW`). Dans `kit/lib/direct.js` : `st now shot cut path match punch quiet carry glide`. Pas les autres sections, pas les décors.

**Le fichier** : `export default function ({ D, world }) { … }`. Que des `D.st / now / shot / cut / path / match`, des `D.tl`, et les fonctions de `panneaux.js`. **Il commence par une coupe à un état complet** : `cut(at, SET.X, VIEW.y, etat({ … }))`, à l'instant de sa carte (`at("beat") - 0.9`). Il s'arrête où commence le suivant. Jamais une seconde en dur : `D.at("beat")`, `D.at("beat:mot")`, `D.at("beat$")` (la fin). Un repère `beat:mot` attrape le début des mots et la forme dite des nombres : tous ceux des tableaux sont vérifiés ; vérifie les tiens (`npm run -s script -- L09`). Des reprises de voix sont possibles sur `murs7`, `lond3`, `test5`.

**Le rythme** (Merwan : « une rétention de fou ») : un plan neuf toutes les **5 à 8 s**, 3 à 5 s dans les 30 premières secondes et au test, jamais 12 s sur une composition. **La caméra ne s'arrête jamais** : `D.path([[repère, pose], …])` à l'intérieur d'un plan long (elle passe les poses sans freiner), jamais une suite de `shot` en `sine.inOut`. Image quasi fixe ≤ 10 % et aucune plage de 1,5 s : `npm run camera -- L09`. Plus d'un quart de tour en une seconde est une coupe. Une coupe se pose 2 ou 3 images **avant** sa phrase.

**Chaque coupe est un raccord** (colonne « Raccord ») : sur l'objet (le même, à la même place), sur la forme (rond pour rond), sur le mouvement (`D.match`), ou **à travers la matière** : la caméra traverse un mur, un trottoir, une dalle ; la coupe tombe dans le noir de l'épaisseur. Fondu `{ fade: 0.2 }` seulement entre deux lieux, jamais sur un mouvement vif. **Jamais `kind: "dip"`** : pour un noir, `st(…, { noir: 1 })`.

**Ce que dit la voix est à l'image, sur le mot.** Un organe nommé : `etiquette(D, { anchor: world.porte.A.serrure, text: "Serrure", dx, dy, at, to })`, un ou deux mots simples, trois à la fois au plus, `tone: "veille"` ou `"signal"` pour une seule. Les ancres sont en tête de chaque décor.

**La pose-carte** : `VIEW.carte`, telle quelle, `coupe: 1`, 3 à 4 s, toujours une couche qui se pose (`st(…, { couche: n + 1 })`). Elle passe à `defi`, `poids2`, `serrure2`, `barr3`, `murs6`, `seuil`, `vitre6`, `note3`. C'est la carte du jeu : jamais une autre vue pour cela.

**Le tableau de score** est automatique (`panneaux.js`) : il s'allume sur `defi:compte`, bascule sur le mot, passe plein cadre sur `tableau`, s'éteint sur `gel4:points`. Sur une bascule, **l'image se calme** : pas d'étiquette, pas de coupe dans les 0,4 s.

**Les pièces à conviction** (le vrai, dans la 3D) : `piece(D, { … })` et `carton(D, { … })`. Elles tombent **sur le mot** ; crédit exact dans `assets/pieces/pieces.json` ; la 3D dessous continue tout doucement ; à la fin, si `entre` est donné, on traverse la photo et la coupe 3D qui suit se pose à `to − 0.16`. Quinze pièces, numérotées dans l'ordre du film : 1 `promesse` · 2 `penes` · 3 `horloge` · 4 `horloge2` · 5 `nice6` (notre mur, étiquette « Reconstitution ») · 6 `fort` · 7 `anv` · 8 `lond` · 9 `lond6` · 10 `jeu2` · 11 `gel` · 12 `gel:trou` · 13 `gel3` · 14 `gel5` · 15 `du`. Une photo de rue montre le lieu **aujourd'hui** : son étiquette le dit. Le jour de la sortie, une pièce refusée se retire en une ligne : le plan 3D dessous doit tenir seul.

**La page** : 1920 × 1080. En-tête 0 → 170 px (lieu et heure automatiques, `world.js · LIEU`) ; mots-clés en bas à gauche (automatiques ; `D.quiet(a, b)` les coupe) ; plaque de chapitre en bas à gauche, 2,6 s, automatique. Le sujet se tient au centre ou à droite pendant une plaque. Rien d'important sous 910 px.

**Trois pauses de jeu**, l'image attend avec le spectateur, quelque chose bouge, **aucun indice** : `murs7`, `lond3`, `anv6`. La réponse arrive sur la coupe.

**Ce qui est interdit** : direction § 6. Et : pas de vert ni d'effet après `gel4`.

**Contrôles** : une planche `npm run look -- L09 --at … --cols 4 --width 460 --no-zones --out .cache/planches/L09/<ton-fichier>/pN.png` par tiers de chapitre (12 instants au plus ; 24 images lues au plus), `npm run camera -- L09`, `npm run check -- L09`. Journal : `docs/journal/L09-<fichier>.md`, 40 lignes au plus.

Dans les tableaux, **part** = la largeur du cadre que tient le sujet. `S:` = l'état à donner à `etat({ … })`.

---

## La première image (six candidates, à choisir par le chef quand `salle.js` et `gens.js` sont rendus)

Poses et états prêts : `.cache/planches/L09/architecte/premiere-image.json` (la première vignette ne compte pas). Notées sur bouchons ; barre « éclairé » : 25 % du cadre.

| | L'image | événement en cours | perspective | menace | forme reconnue | le système | bouge par son sujet | éclairé |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A** | **Depuis l'intérieur de TON coffre** : la petite porte s'ouvre sur une silhouette | oui | jamais vue | oui, elle te regarde | une tête et des épaules, 30 % | tôle, porte | la porte s'ouvre | 20 à 30 % (mur d'en face à tenir clair) |
| **D** | **Par le trou**, bords cassés au premier plan, quelqu'un au fond devant les coffres | oui | on est dans le mur | oui | un trou, 60 % | les murs de coffres | la vague, la silhouette | 55 % |
| E | Au ras des gravats, la silhouette devant le mur ouvert, le trou derrière | oui | basse | oui | silhouette | mur, porte à droite | la vague | 30 % |
| B | La salle entière, la vague qui court, la porte fermée, le trou à côté | oui | moyenne | non | une salle | tout | la vague | 40 % |
| C | Le long de ton mur, des portes qui sautent vers toi | oui | rasante | un peu | des petites portes | oui | la vague | 45 % |
| F | Le trou et la porte intacte, côte à côte | non | moyenne | un peu | une porte, un trou | oui | non | 40 % |

**Recommandée : A**, avec D en seconde (la meilleure des deux au contrôle « éclairé » si A reste sombre). A dit la phrase à la lettre, et la boucle (« ton coffre est bien fermé… jusqu'à un certain ») y retombe. F est une fin de film, pas un début : elle vend la mèche du trou à la première seconde.

---

## c01-ouverture.js — 0 → 88,9 s (accroche → principe3)

**Entrée** : `POSE0`, l'état de `FIRST` (pas de coupe à 0). **Sortie** : `VIEW.porteTrois`, la porte fermée, la caméra qui s'approche de l'émail ; c02 ouvre dans l'atelier sur la même forme en tôle nue.

| Repère | Image | Ce qui bouge | Page | Part | Raccord |
| --- | --- | --- | --- | --- | --- |
| 0 → `accroche:fermée` | `VIEW.ton`, S: FIRST | `ton` 0,12 → 0,3 dès l'image 1 (`glide(3, .5)`), la lumière entre | — | 90 | — |
| `accroche:quelqu'un` | la même, on avance de 8 cm | la porte s'ouvre en grand (`ton` → 1) sur « ouvrir » ; la silhouette se penche | — | 90 | continu |
| `promesse` | `VIEW.rangee` puis `VIEW.salle` à `promesse:plus` | **la vague** part du trou (`vague` 0,2 → 1 en 2,4 s) | — | 100 | la caméra sort de ton coffre |
| `promesse:trois` | **pièce 1** `police-salle.jpg` jusqu'à `promesse:c'est` + 0,4, marque sur les bacs au sol à `promesse:presque` | elle grossit doucement | pièce | 58 | la salle 3D dessous |
| `promesse:allemagne` | `VIEW.trouDedans`, plus loin et plus bas | la poussière dans le rai | étiq. « Le trou » : **non** (fil ouvert) | 60 | la photo part, même salle |
| `curiosite` | `VIEW.salle`, la porte blindée intacte d'abord, on glisse vers le noir à sa gauche **sans montrer le trou** (`sTrou` 0) | travelling | étiq. « Fermée », sur la porte, à `curiosite:faite` | 50 | mouvement |
| `curiosite:passés` | caméra stoppée net par le mur : `D.punch` | — | — | 70 | — |
| `curiosite:ton` | `VIEW.tonDehors`, `ton` 1, `sGens` 0, coffre vide (`tonDedans` 0) | plongée dans le vide du coffre | — | 60 | on entre dans le noir → coupe |
| `defi` | `VIEW.carte`, S: couche 0,9 → 1, coupe 1 | la porte se pose, puis tout s'empile à `defi:couche` en 1,6 s (`couche` 1 → 6), se défait à `defi:voleurs` (6 → 1) | — | 55 | on ressort du noir, plein jour |
| `defi:compte` | `VIEW.tour`, on tourne | le tableau s'allume | tableau | 60 | mouvement |
| `defi:attaque` | `VIEW.porteTrois`, on fonce sur la porte | `D.punch` sur « porte » | — | 60 | — |
| `ouvre` | **seul dans son plan** : `VIEW.carte` décalée à l'est, boîte entière (`couche` 6, `coupe` 0), rien d'autre | presque rien ; 0,4 s de silence visuel | aucune carte | 60 | — |
| `explode` | `VIEW.boiteEclate` | `bEclate` 0 → 1 **sur « l'ouvre »**, en 1,1 s, cascade : plafond, avant, côtés, fond ; et la porte commence à s'ouvrir en tranches (`pEclate` → 0,25) | — | 85 | continu |
| `eclate:quatre` | le même, on tourne | chaque côté nommé avance d'un cran : `eclate:murs`, `eclate:sol`, `eclate:plafond`, `eclate:porte` | étiquettes « Sol », « Plafond », « Porte » | 85 | continu |
| `eclate:seul` (« un seul plus faible ») | on passe derrière | le mur avant se referme sauf un panneau, en signal | « Le plus faible » (signal) | 60 | — |
| `eclatePorte` | `VIEW.porteEclate`, S: couche 6 | **`pEclate` 0 → 1**, cascade avant → arrière | — | 85 | la caméra plonge sur la porte |
| `eclate2:barreaux` | on longe l'éclaté | `pOrgane` 1, `pPenes` 0 → 1 | « Dix pênes » | 60 | `path` |
| `eclate2:serrure` · `eclate2:horloge` · `eclate2:vitre` | le même `path` | `pOrgane` 2 · 3 · 4 | « Serrure » · « Horloge » · « Vitre » | 50 | — |
| `eclate2:oui` | gros plan `VIEW.vitre` | un reflet passe sur la vitre | mot-clé VITRE | 70 | avancée |
| `eclate3` | `VIEW.murDedans`, S: couche 6, coupe 0 | `onde` 0 → 1, `capte` | « Capteur » | 45 | on traverse le mur |
| `eclate3:fil` | `VIEW.fil` | `fil` 0 → 1 : la caméra le suit jusqu'à la fenêtre | « Le fil » (veille) | 60 | mouvement |
| `eclate3:pourquoi` | bout du fil, dehors | il s'arrête au bord du cadre | — | 50 | — |
| `principe` | `VIEW.porteTrois` un peu plus basse, S: couche 6 | la porte se referme lourdement (`pOuvre` 0,25 → 0 en 2,5 s) | — | 60 | — |
| `principe:du` (« Du temps ») | gros plan `VIEW.horloge`, `pRayx` 1 | `pHeure` file | mot-clé TEMPS | 60 | — |
| `principe2` | `VIEW.test`, S: couche 6, `pAttaque` 0,6, `pFumee` 0,6 | bruit, fumée, poussière : trois temps sur trois mots | — | 60 | rond du cadran → point chaud |
| `principe2:résister` | `VIEW.carte`, S: couche 5, coupe 1, `bGens` 2 | la porte, puis `capte`, puis le vigile entre | « Résister » · « Détecter » · « Intervenir » | 60 | — |
| `principe3` | les trois mêmes, l'une s'éteint | — | « Il en manque une » (signal) | 60 | continu |
| `principe3:porte` | `VIEW.porteTrois`, on fonce | — | — | 70 | — |

---

## c02-porte.js — 88,9 → 162,5 s (etape1 → serrure3)

**Entrée** : ATELIER, la coque de la porte à plat, même place dans le cadre que la porte de c01. **Sortie** : `VIEW.cadran`, une main hors champ, le cadran s'arrête ; c03 ouvre sur une lampe ronde.

| Repère | Image | Ce qui bouge | Page | Part | Raccord |
| --- | --- | --- | --- | --- | --- |
| `etape1` − 0,9 | ATELIER `VIEW.atelier`, large, soleil | la tôle arrive | plaque | 60 | forme de la porte |
| `etape1:découpe` · `etape1:plie` · `etape1:soude` | trois plans de 1,2 s | `uTole` · `uPli` · `uSoude` | — | 60 | sur le mot |
| `etape1:usine` | `VIEW.arc`, deux autres soudeurs au fond | l'arc court, étincelles | « Plus de la moitié » à `etape1:moitié` | 55 | — |
| `coeur` | `VIEW.atelier` plongeante : la coque est vide, on tombe dedans | plongée | « Creuse » (signal) | 80 | — |
| `coeur:cœur` | le béton coule | `uCoeur` 0 → 1 en 4 s | « Béton spécial » | 70 | continu |
| `coeur:celui` | coupe franche : HANGAR `VIEW.test`, S: couche 1, `pCoupe` 1 | la caméra traverse l'acier, s'arrête sur le béton | — | 70 | à travers la tôle |
| `penes` | **pièce 2** `porte-lisbonne.jpg` 2,4 s, `entre` sur les pênes | — | pièce | 58 | — |
| `penes:sortent` | HANGAR `VIEW.porteBord`, S: couche 1, `pOuvre` 0,45, `pPenes` 0 | `pVolant` tourne, les dix pênes sortent sur « sortent » | « Pênes » | 55 | ronds → ronds |
| `penes:cadre` | la porte se referme, les pênes entrent dans le cadre | `pOuvre` → 0 puis `pPenes` 1 | — | 60 | continu |
| `penes:dix` | recul : les dix ensemble (`pRayx` 1) | ils jouent une fois | « Dix » | 60 | — |
| `poids` | `VIEW.porteOuverte`, S: couche 1 | elle s'ouvre, l'épaisseur vient vers nous | cote « 50 cm » à `poids:centimètres` | 65 | — |
| `poids:sept` | **le moment du chapitre** : `VIEW.elephant` | la porte se referme en 2,5 s, l'éléphant entre (`elephant` 0 → 1) et s'arrête à côté | « 7 tonnes » | 80 | recul |
| `poids2` | `VIEW.cadran` | quatre petits tours de cadran, la porte obéit | — | 45 | on plonge entre eux deux |
| `poids2:voleurs` | `VIEW.carte`, S: couche 1 → 2 | la serrure se pose | — | 55 | — |
| `serrure` − 0,9 | `VIEW.cadran` puis on **traverse l'émail** | `pRayx` 0 → 1 | plaque | 50 | — |
| `serrure:disques` | `VIEW.serrure`, S: couche 2, `pRayx` 1 | un, deux, trois disques s'avancent | « Disques » | 60 | continu |
| `serrure:encoche` | gros plan, on longe les trois | une encoche luit | « Encoche » (veille) | 65 | `path` |
| `serrure:tourne` | le même | `pCadran` 0 → 3, `pDisques` 0 → 1 : les encoches se rejoignent **sur « s'alignent »** | — | 65 | — |
| `serrure:tombe` | très gros plan | **`pBarre` 0 → 1 sur « tombe »**, `D.punch` ; puis les pênes rentrent | — | 70 | — |
| `serrure2` | le même axe, `pDisques` 1, `pFaux` 1, `pBarre` 0 | l'encoche du milieu est à côté | « Un seul faux » (signal) | 65 | même cadre |
| `serrure2:porte` | `VIEW.carte`, S: couche 2 puis `VIEW.porteTrois` | on tourne autour d'une porte muette | — | 60 | — |
| `serrure3` | ATELIER ou HANGAR : une clé, puis un cadran, en deux plans | — | — | 50 | — |
| `serrure3:quelque` | HANGAR, S: couche 2, `bGens` 3 : le banquier de dos devant le cadran | on tourne vers lui jusqu'à ce que son ombre couvre la porte | — | 40 | son dos → c03 |

---

## c03-horloge.js — 162,5 → 247 s (north → barr3)

**Entrée** : NORTH, un dos dans le noir se déplace et découvre la lampe. **Sortie** : `VIEW.carte`, couche 3. **Ton** : la nuit, la peur, sans victime en gros plan ; puis le soulagement (une horloge qui dit non).

| Repère | Image | Ce qui bouge | Page | Part | Raccord |
| --- | --- | --- | --- | --- | --- |
| `north` − 0,9 | NORTH, la maison calme, la lampe | la flamme | plaque | 50 | un dos s'écarte |
| `north:masqués` | `VIEW.north`, S: `hEntree` 0 → 1 | quatre silhouettes entrent, on recule devant elles | — | 60 | — |
| `north:masques` | gros plan sur UN masque, trois quarts dos, lampe derrière | il se tourne | « Jambe de caleçon » à `north:caleçon` | 45 | — |
| `north2` | les quatre, à la file | un éclairage passe sur chacun | « N° 1 », « N° 2 »… sur les têtes, à `north2:numéros` | 60 | — |
| `north2:attachent` | large, de derrière les chaises | `hLies` 1, dos et ombres seulement | « 7 personnes » | 60 | — |
| `north3` | la table, l'ardoise | `hCode` 1 puis 2 à `north3:répéter` | — | 45 | — |
| `north3:arrive` | l'ardoise reste vide, la lampe vacille | — | « Faux » (signal) | 45 | — |
| `north4` | `hCode` 3 | — | « Vrai » | 45 | — |
| `north4:repartent` | `VIEW.northPorte` : `hOuvre` 0 → 1 | la porte s'ouvre toute seule sur « obéi », les titres sortent (`hTitres`) | « 1 600 000 $ » à `north4:million` | 60 | rond du cadran |
| `north5:voleurs` | la porte ouverte, vide | le tableau bascule : **on se calme** | tableau 1 – 0 | 60 | — |
| `north5:porte` | HANGAR, `VIEW.porteTrois`, S: couche 2 | on s'approche ; 1,4 s de silence qui avance encore (coupure pub) | — | 60 | porte → porte |
| `horloge` − 0,9 | **pièce 3** `horloge.jpg`, sur « horloge », `entre` par le cadran du milieu | — | pièce, plaque | 58 | — |
| `horloge:montée` | `VIEW.porteDos` puis `VIEW.horloge`, S: couche 2 → 3 | l'horloge se pose **à l'intérieur** ; les trois mouvements battent | « Horloge » (veille) | 60 | rond → rond |
| `horloge:soir` | HANGAR, `bGens` 3 | le banquier règle, la porte se ferme | — | 50 | recul à travers la porte |
| `horloge2` | `VIEW.horloge`, `pRayx` 1 | `pDisques` 1, `pBarre` 1 : le code est bon… et rien | « Bon code » | 60 | — |
| `horloge2:verrou` | gros plan : `pVerrou` 1 tient les pênes | les pênes poussent, butent ; **pièce 4** `brevet-1877.png` 2 s sur « verrou » | « Verrou » (signal) | 60 | le dessin → la pièce 3D |
| `horloge2:patron` | l'extérieur, le banquier essaie, attend | — | — | 45 | on ressort |
| `barr` | BARR `VIEW.barr`, S: `hPose` 1, `hPeur` 1 | l'employé devant, deux ombres derrière | — | 55 | même geste, même cadre |
| `barr2` | `VIEW.barrHorloge` | **l'aiguille n'est pas à l'heure** ; à `barr2:poser`, un éclair de jour : on visse l'horloge (`hPose` 0 → 1) | « Une horloge » | 55 | — |
| `barr2:fermée` | la porte fermée, les ombres reculent, s'en vont | — | — | 60 | — |
| `barr2:partout` | plan calme | le tableau bascule | tableau 1 – 1 | 60 | — |
| `barr3` | `VIEW.carte`, S: couche 2 → 3 | l'horloge se pose | — | 55 | — |
| `barr3:empêche` | `VIEW.porteTrois`, `bGens` 1 et 3 : le voleur, le banquier, la porte | on tourne ; le voleur s'en va | — | 60 | — |

---

## c04-siecles-murs.js — 247 → 368,5 s (chubb → murs7)

**Le chapitre le plus long (121 s)** : neuf lieux. Coupes serrées dans la première moitié (« un coup, une réponse »), plus amples à l'usine. **Entrée** : CHUBB, la serrure ouverte à la place de l'horloge. **Sortie** : `VIEW.tour`, la question reste ouverte ; c05 ouvre sur l'avenue.

| Repère | Image | Ce qui bouge | Page | Part | Raccord |
| --- | --- | --- | --- | --- | --- |
| `chubb` − 0,9 | CHUBB `VIEW.chubb`, jour doré | la clé entre, `hCle` 0 → 1, six leviers montent | plaque, « 1818 » | 65 | laiton → laiton |
| `chubb:bloque` | plus près | `hBloque` 0 → 1 : clac | « Bloquée » (signal) | 65 | — |
| `chubb2:américain` | recul : une halle claire | `hAmericain` 0 → 1 sur « l'ouvre » | « 1851 » | 50 | la lumière change |
| `siecle` | COFFRES `VIEW.coffres` | un petit coffre sur son bureau | — | 40 | — |
| `siecle:fenêtre` | **le moment drôle** : `hFenetre` 0 → 1 | il sort par la fenêtre au bout de sa corde, la chaise tourne | — | 45 | on le suit |
| `siecle2` | `hLourd` 0 → 1 | le gros coffre tombe à sa place, le plancher plie | — | 50 | même place |
| `siecle2:levier` | `VIEW.coffrePres` | `hLevier` 0 → 1, la fente s'ouvre | « La fente » | 60 | — |
| `siecle2:escalier` | même cadre, en coupe | `hEscalier` 0 → 1 : le bord devient un escalier | « Escalier » (veille) | 65 | — |
| `siecle2:droite` | HANGAR `VIEW.porteBord`, S: couche 3, `pOuvre` 0,4 | on longe NOS marches | — | 55 | escalier → marches |
| `siecle3` | COFFRES, la goutte | `hGoutte` 0 → 1, la caméra descend avec elle, s'arrête à la marche | — | 55 | la même marche |
| `siecle3:bouchon` | `VIEW.bouchon` | `hBouchon` 0 → 1, sans un jour | « Bouchon » | 65 | rond |
| `siecle3:réponse` | montage : quatre plans de 0,7 s (levier, escalier, goutte, bouchon) | un coup, une réponse | — | 65 | cadence |
| `gonds` | HANGAR `VIEW.porteTrois` par la droite, S: couche 3 | les gonds partent d'un coup (hors cadre l'outil) ; la porte ne bouge pas | « Gonds » | 55 | — |
| `gonds:barre` | `VIEW.porteDos`, `pRayx` 1, `pOrgane` 6 | la barre s'allume sur toute la hauteur | « Barre fixe » (veille) | 60 | à travers |
| `gonds:vitre` | un reflet passe derrière l'acier | — | « Patience » : non, la voix suffit | 50 | — |
| `acote` | `VIEW.porteTrois`, S: couche 4 | on glisse **vers la gauche**, la porte sort du cadre | — | 60 → 0 | — |
| `acote:côté` | `VIEW.mur` : du béton, rien d'autre | on s'arrête dessus ; le mur est nu | — | 100 | continu |
| `murs` − 0,9 | BETON `VIEW.moule`, on sort du béton du mur | le moule vide, la lumière | plaque | 60 | à travers le béton |
| `murs:béton` | le béton tombe en paquets | `uVerse` 0 → 0,5 | « Béton raide » | 60 | — |
| `murs2` | `VIEW.moulePres` | `uFers` puis `uGrains` à `murs2:métal` | « Acier » · « Grains durs » | 65 | — |
| `murs3` | le même, ras du moule | `uVerse` → 1, `uVibre` 1, les bulles crèvent | « Bulles » | 65 | — |
| `murs3:bulle` | très près d'une bulle : on entre dedans | noir une seconde | — | 90 | trou → c'est un mur |
| `murs4` | **le moment** : `uDemoule` 0 → 1 | le panneau monte, la lumière passe dessous | « 265 kg / m² » à `murs4:soixante` | 70 | — |
| `murs5` | à côté, le 28 cm | `uEpais` 0 → 1 | « 28 cm » | 60 | chant → chant |
| `murs5:voiture` | la petite voiture sur son mètre carré | elle se pose | « 830 kg / m² » | 50 | — |
| `murs6` | `VIEW.camionUsine` 1,6 s | `uCamion` | — | 60 | — |
| `murs6:assemble` | `VIEW.carte`, `coupe` 0, S: couche 3 → 4 | sol, fond, côtés, avant, plafond se posent **dans l'ordre où la voix les dit** | « Murs » · « Sol » · « Plafond » | 60 | les panneaux du camion |
| `murs6:fermée` | la coupe se referme, soudure | on tourne | — | 65 | — |
| `murs7` | `VIEW.tour`, S: couche 4, `bGens` 1 : **toi, de dos**, devant la boîte | un tour lent et continu | — | 60 | — |
| `murs7:passes` → fin | **pause de jeu** : on tourne encore, quatre étiquettes neutres : « La porte ? » « Le mur ? » « Le toit ? » « Le sol ? » | l'image attend, elle ne choisit pas | étiquettes | 65 | le sol → c05 : non, pas d'indice |

---

## c05-nice.js — 368,5 → 457,9 s (nice → nice7)

**Entrée** : l'avenue, plein soleil : le film respire. **Sortie** : la caméra descend sous la dalle de la salle ; c06 ressort au soleil, au Brésil.

| Repère | Image | Ce qui bouge | Page | Part | Raccord |
| --- | --- | --- | --- | --- | --- |
| `nice` − 0,9 | NICE `VIEW.niceRue`, S: `nVie` 1 | la vie, les stores, on avance | plaque | 100 | — |
| `nice:salle` | on **descend à travers le trottoir** jusqu'à `VIEW.niceSalle` | bitume, terre, béton défilent | — | 80 | la matière |
| `nice:mètre` | `VIEW.niceMur` | on longe l'épaisseur | « 1,80 m » | 60 | — |
| `nice:alarme` | la salle, un capteur absent | — | « Aucune alarme » (signal) | 50 | — |
| `nice:égouts` | on traverse le mur, l'égout de l'autre côté | l'eau, les lampes | « Égout » | 60 | — |
| `nice2` | **le moment** : `VIEW.niceCoupe`, jour ↔ nuit trois fois | `nJour` 1 → 0 → 1 → 0, `nGens` 1, `nTunnel` 0 → 0,7 | « 3 mois » puis « 8 mètres » | 90 | recul |
| `nice2:jour` | la même : la rue vit dessus, eux dessous | — | — | 90 | — |
| `nice2:personne` | la salle des coffres, déserte, vue de son mur : de l'autre côté, ils sont là | — | — | 60 | — |
| `nice3` | `VIEW.niceTunnel`, nuit, `nTunnel` 1 | — | (en-tête 21:30) | 60 | — |
| `nice3:tombe` | `VIEW.niceMur` depuis la salle | `nPerce` 0 → 1, poussière | — | 60 | — |
| `nice3:pâté` | `nGens` 2, la nappe | — | « Vin et pâté » | 50 | — |
| `nice4` | SALLE, S: habit NICE, `vague` 0,4 ; la porte, l'arc derrière une silhouette | la soudure court le long du cadre | « Soudée » (signal) | 55 | — |
| `nice4:protection` | la porte vue de dehors : quelqu'un pousse, rien | — | — | 60 | à travers la porte |
| `nice5` | NICE, l'avenue sous la pluie | `nPluie` 0 → 1 | — | 100 | — |
| `nice5:eau` | l'égout | `nEau` 0 → 1, `nGens` 3, de l'eau jusqu'au cou sur « cou » | — | 60 | la pluie coule en bas |
| `nice6` | SALLE habit NICE, l'autre côté de la porte | elle s'ouvre enfin, lumière | — | 60 | — |
| `nice6:coffres` | `VIEW.salle`, `force` 0,12, `sGens` 3 | — | « Plus de 350 » | 80 | — |
| `nice6:mur` | **pièce 5** : la phrase sur NOTRE mur | `sMot` 0 → 1, au rythme de la voix | « Reconstitution » | 80 | — |
| `nice6b` | un petit coffre ouvert, vide, une main absente | — | « 46 millions de francs » | 50 | — |
| `nice6b:client` | **ton** coffre (`tonDehors`), vide | — | — | 50 | même cadre |
| `spag` | JUGE `VIEW.jugeTable`, `nObjets` 1 · 2 à `spag:vanté` · 3 à `spag:lingots` | trois objets, un par phrase | « Un photographe » · « La CIA ? » · « Lingots » | 45 | coupes sur l'objet |
| `spag2` | `VIEW.juge` | la chaise, le juge hors cadre | — | 60 | recul |
| `spag2:saute` | `nFuite` 0 → 1 | il saute, le rideau vole ; on avance jusqu'à l'appui | — | 50 | — |
| `spag2:repris` | la fenêtre vide, le ciel | — | « Jamais repris » | 60 | — |
| `nice7:deux` | NICE `VIEW.niceCoupe`, jour | le tableau bascule | tableau 2 – 1 | 90 | le ciel |
| `nice7:murs` | on descend le long du mur | — | — | 80 | — |
| `nice7:sol` | on s'arrête **sous la dalle** de la salle, on regarde le sol par en dessous | ça continue de descendre pendant le silence (pub) | — | 90 | — |

---

## c06-fortaleza-capteurs.js — 457,9 → 579,8 s (fort → sism4)

**Entrée** : FORT au soleil, une maison ordinaire. **Sortie** : `VIEW.carte`, couche 5 allumée, qui s'éteint d'un coup sur « week-end ».

| Repère | Image | Ce qui bouge | Page | Part | Raccord |
| --- | --- | --- | --- | --- | --- |
| `fort` − 0,9 | `VIEW.fortMaison` | les rouleaux arrivent (`fGazon`) | plaque | 70 | on sort de terre |
| `fort:banque` | **pièce 6** `fortaleza-banque.jpg` 2,4 s | — | pièce | 58 | — |
| `fort:gazon` | la maison, l'enseigne | — | « Gazon synthétique » | 60 | — |
| `fort2` | `fGens` 3 : deux uniformes au portail, de dos, repartent | — | « Rien remarqué » | 55 | — |
| `fort2:tunnel` | la caméra **tombe par le puits** et file dans le tunnel (`VIEW.fortTunnel`, 15 m) | `fVent` 0 → 1 devant elle | « 80 mètres » | 90 | à travers le sol |
| `fort2:ventilation` | la gaine | — | « Ventilation » | 60 | — |
| `fort3` | `VIEW.fortCoupe`, `fTunnel` 0,4 → 1, `fJour` alterne | — | — | 95 | recul |
| `fort3:remontent` | `VIEW.fortSalle` : `fPerce` 0 → 1 | la dalle se soulève sur « sol » | « Par le sol » (signal) | 60 | — |
| `fort4` | la chambre, les piles | on longe les billets | « 164 millions de reais » | 70 | — |
| `fort4:trois` | une palette de billets, le sol qui plie | — | « 3,5 tonnes » | 60 | — |
| `fort4b` | **le moment** : le tunnel en long, `fSacs` 0 → 1, `fBillets` 1 → 0, `fGens` 2 | les sacs n'en finissent pas | « 75 cm » (cote) | 90 | — |
| `fort5` | une caméra au plafond de la chambre, sa led | — | « Elle filme » | 45 | — |
| `fort5:enregistraient` | `VIEW.fortEcran` : quatre écrans, **la chaise vide** | `fEcran` 1, une horloge avance | « Personne » (signal) | 60 | l'écran → la salle |
| `fort6` | la maison en coupe | `fChaux` 0 → 1 | « Chaux » | 70 | — |
| `fort6:camion` | CAMION `VIEW.camion` | `tRoule` → 1, `tGardes` | — | 80 | — |
| `fort6:millions` | `VIEW.camionPres` | `tOuvre` 0 → 1 | — | 60 | — |
| `fort7:trois` | FORT `VIEW.fortCoupe`, vide | le tableau bascule | tableau 3 – 1 | 90 | — |
| `fort7:nice` | deux plans courts : l'oreille (Nice, le mur), l'œil (l'écran) | — | « N'écoutait pas » · « Regardait sans voir » | 60 | — |
| `fort7:touche` | HANGAR `VIEW.mur` : une main ? **non** : une onde naît seule | `onde` 0 → 0,2 | — | 90 | — |
| `sism` − 0,9 | TABLE `VIEW.tableLarge`, S: `tTable` 7 : la table nue, une cuillère dans un verre | **`tChoc` 0 → 1** : un choc au bout, la ride court dans le bois, la cuillère tremble | plaque | 70 | — |
| `sism:solide` | HANGAR `VIEW.mur`, S: couche 4 | **`onde` 0 → 1 sur « voyage »** | « Une onde » | 90 | bois → béton, même ride |
| `sism2` | on traverse le mur → `VIEW.murDedans`, S: couche 4,3 | le boîtier se fixe | « 228 grammes » | 45 | à travers |
| `sism2:cristal` | dedans | `capte` 0 → 1 : le cristal pressé, une étincelle | « Cristal » (veille) | 60 | — |
| `sism3` | quatre chocs, quatre mots, quatre angles de 0,9 s | `onde` repart à chaque fois | mots dits | 80 | cadence |
| `sism3:dénonce` | l'onde arrive au boîtier, le fil s'allume | `capte`, `fil` | — | 60 | — |
| `sism3:allemagne` | SALLE, 1,5 s : la salle de l'image 1, muette | — | — | 100 | — |
| `infra` | HANGAR `VIEW.coin`, S: couche 4,6 | `infra` 0 → 1 : la pièce froide, une silhouette chaude | « Chaleur » (signal) | 60 | noir |
| `aimant` | `VIEW.aimant` | la porte s'entrouvre (`pOuvre` 0,05), le contact lâche (`aimant`) | « Aimant » | 55 | — |
| `seuil` | `VIEW.carte`, S: couche 4 → 5, fil 1 | porte, horloge, murs, oreilles s'allument l'un après l'autre sur leurs mots | — | 55 | — |
| `seuil:vitre` | la place vide de la vitre dans la porte | — | — | 60 | — |
| `seuil:abonne-toi` | on fonce vers la porte, le hangar s'assombrit (`sombre` 0 → 0,6) | **aucun panneau** ; le nom du compte s'allume (`D.blip` interdit : `D.tl` sur `.hud__brand`) | — | 70 | — |
| `sism4` | `VIEW.tour`, S: couche 5, tout allumé | on tourne | — | 65 | — |
| `sism4:suffi` | tout s'éteint d'un coup | — | — | 65 | noir → c07 |

---

## c07-anvers-vitre.js — 579,8 → 693,6 s (anv → vitre6)

**Entrée** : ANVERS, matin froid. **Sortie** : `VIEW.carte`, couche 6 : « cette fois, tout est là ».

| Repère | Image | Ce qui bouge | Page | Part | Raccord |
| --- | --- | --- | --- | --- | --- |
| `anv` − 0,9 | **pièce 7** `anvers-rue.jpg` sur « diamants », `entre` par la rue | — | pièce, plaque | 58 | — |
| `anv:salle` | `VIEW.anversCoupe`, on **tombe de deux étages** à travers les dalles | — | « − 1 » · « − 2 » | 80 | la photo → la rue 3D |
| `anv:combinaison` | `VIEW.anversSalle` | `aListe` 1 … 5, un par mot | cinq étiquettes, une à la fois | 60 | — |
| `anv2` | `VIEW.anversBureau`, `aBureau` 1 | on remonte vers la fenêtre allumée | « Un bureau » | 45 | par la cage |
| `anv2:coffre` | `aHomme` 0 → 1, la salle, il salue presque | — | « Un client » | 45 | on redescend |
| `anv3` | SALLE, S: habit ANVERS, `vague` 0 → 0,5, `force` 0,55 | la vague, blanche et froide | « 109 coffres » | 100 | — |
| `anv3:millions` | un tiroir ouvert, des pierres | l'éclat | « 100 millions $ » | 50 | — |
| `anv4` | la même salle ; **un volet descend et ferme l'image** sur « raconterai pas » | on passe | — | 90 | le volet = le sac noir |
| `anv5` | TERRAIN `VIEW.terrain` | la brume, `aProprio` 0 → 1 | — | 40 | noir → sac |
| `anv5:police` | le propriétaire s'arrête, se penche | — | — | 50 | — |
| `anv6` | **pause de jeu** : `VIEW.sac`, le sac fermé, un pli bouge | on avance très lentement | — | 70 | — |
| `anv6:sandwich` | **coupe** : `VIEW.sandwich`, `aSandwich` 1 | il est là, énorme, au soleil | « Salami » | 60 | sac → sandwich |
| `anv6:entamé` | on tourne vers la morsure | — | — | 65 | — |
| `anv6:l'adn` | `aAdn` 0 → 1 | — | « ADN » (veille) | 65 | — |
| `anv6:arrêté` | ANVERS, l'homme au bureau revient ; deux uniformes à la porte | — | — | 50 | — |
| `anv7:quatre` | la salle vide | le tableau bascule | tableau 4 – 1 | 90 | — |
| `anv7:capteur` | un témoin qui s'éteint | — | — | 50 | — |
| `anv8` | HANGAR `VIEW.porteTrois`, S: couche 5 ; on plonge dans la porte (`pRayx`) | tout se tait : fil coupé, capteurs éteints, un par mot | — | 60 | — |
| `anv8:vitre` | un reflet dans le noir du mécanisme | il glisse encore pendant le silence (pub) | — | 60 | — |
| `vitre` − 0,9 | `VIEW.porteEclate`, S: couche 5 → 6, `pEclate` 0,7 | **la vitre se glisse** entre le béton et le mécanisme | plaque, « Vitre » | 70 | le reflet |
| `vitre2` | `VIEW.vitre` | on longe | — | 65 | l'éclaté se referme |
| `vitre2:ressort` | gros plan d'un verrou, son ressort, son câble | il vibre | « Ressort armé » (signal) | 60 | — |
| `vitre3` | un point touche la vitre (hors cadre, une étincelle) | rien, puis à `vitre3:éclate` : **`pVitre` 0 → 1**, ralenti | — | 80 | — |
| `vitre3:portière` | les dés de verre au sol ; en fond une vitre de portière en dés, même tas | — | « Verre trempé » | 60 | tas → tas |
| `vitre4` | `pRessort` 0 → 1 sur « partent » | trois claquements, trois coupes de 0,5 s ; puis les dix pênes bloqués | « Condamnée » (signal) | 60 | — |
| `vitre5` | `VIEW.serrure` | `pDisques`, `pBarre` 1 : la serrure dit oui | « Bon code » | 60 | — |
| `vitre5:porte` | `VIEW.porteTrois`, le banquier tire (`bGens` 3) | la porte ne bouge pas | — | 60 | — |
| `vitre6` | `VIEW.carte`, S: couche 5 → 6, puis tout s'allume dans l'ordre dit | — | — | 55 | — |
| `vitre6:nuit` | le soir tombe sur la boîte (`sombre` → 1), une lampe s'allume au bout du fil | — | — | 60 | la lampe → un réverbère |

---

## c08-londres-tableau.js — 693,6 → 803,1 s (lond → client)

**Entrée** : le réverbère. **Sortie** : ton coffre fermé, 2 s, la relance « il arrive bientôt ».

| Repère | Image | Ce qui bouge | Page | Part | Raccord |
| --- | --- | --- | --- | --- | --- |
| `lond` − 0,9 | LONDRES `VIEW.londresRue`, `lMinutes` −20 | on descend du réverbère | plaque | 100 | lampe |
| `lond:garden` | **pièce 8** `londres-rue.jpg` 2,2 s | — | pièce | 58 | la rue |
| `lond:coffres` | on traverse le trottoir → `VIEW.londresCoupe` | rideaux baissés, tout est fermé | « 996 coffres » | 90 | — |
| `lond2` | la rue ; **le bus** (`lBus`), le doyen en descend (`lDoyen`) | — | « 76 ans » | 60 | — |
| `lond2:carte` | il marche, de dos, casquette | — | « Carte senior » | 40 | — |
| `lond3` | `lAlarme` 1 : la boîte clignote | le signal part par le toit (`VIEW.londresHaut`) | — | 45 | — |
| `lond3:avis` → `lond3b` | **pause de jeu** : l'horloge de rue, plein cadre | `lMinutes` 21 → 75, l'alarme clignote toujours | — | 60 | — |
| `lond3b` | la rue vide, mouillée | rien ne vient ; un feu passe au vert pour personne | « Sans intervention » (signal) | 100 | — |
| `lond4` | le vigile (`lVigile`) | sa lampe, la poignée, il repart | — | 50 | — |
| `lond4:sous-sol` | **le moment** : `VIEW.londresCoupe`, lui en haut, eux en bas (`lGens` 1, `lCave` 1) | les deux bougent | — | 90 | on recule, le sol s'ouvre |
| `lond5` | `VIEW.londresCave` : le trou, derrière, les armoires qui tiennent | SALLE habit LONDRES, `sPoste` 0 → 0,4 | « Elles tiennent » (veille) | 60 | par le trou |
| `lond5:abandonne` | `lGens` 2 ; un seul s'en va, puis les autres | — | « Échec » | 70 | — |
| `lond6` | le même cadre, `lGens` 3 | ils reviennent, exactement à la même place | — | 70 | même image |
| `lond6:coffres` | SALLE habit LONDRES, `vague` → 0,6, `force` 0,08 | — | « 73 coffres » | 90 | — |
| `lond6:partie` | `lPoubelles` 0 → 1 dans la rue ; **pièce 9**, carton du juge, à `lond6:poubelles` | — | carton « two wheelie bins » | 58 | — |
| `lond7` | `lVoiture`, `lFilme` : la voiture blanche dans le cadre d'une caméra | — | « Filmée » (signal) | 45 | — |
| `lond7:écoute` | `lEcoute` : garée, l'onde au plafonnier | — | — | 50 | — |
| `lond7b` | TABLE `tTable` 6 | on tourne autour du livre | — | 45 | — |
| `lond8:cinq` | LONDRES, la rue au matin | le tableau bascule | tableau 5 – 1 | 100 | — |
| `lond8:manquait` | l'escalier du sous-sol, vide, allumé | on le descend… personne ; silence (pub) | — | 70 | — |
| `tableau` − 0,9 | SALLE habit LONDRES, calme | **le tableau plein cadre** (automatique, jusqu'à `tableau:jeu`) | tableau, plaque | 100 | — |
| `tableau:jeu` | la salle, `jeu(D, { at: "tableau:jeu", to: "tableau:vrai" })` | caméra à l'épaule, on entre, on prend, on file : trois coupes | cadre de jeu | 100 | — |
| `tableau:vrai` | le cadre de jeu tombe, la même salle, vide | — | — | 100 | — |
| `jeu2` | **pièce 10** : le total du FBI (carton recomposé : « Total : 6,748 · 158 »), cerne `6,748` | — | carton | 58 | — |
| `jeu2b` | la même, cerne `158` à `jeu2b:cinquante` | — | carton | 58 | — |
| `jeu3` | TABLE `tTable` 1, `tMonte` 0 → 1 | la montagne s'enfonce, il reste une liasse | « ≈ 10 000 $ » | 45 | — |
| `prolong` | CAMION, sandwich, voiture : trois plans de 1,2 s sur leurs mots | — | — | 60 | — |
| `prolong:casses` | CAMION, `tGardes` 1 : les uniformes de dos, on recule | — | cinq étiquettes fixes s'empilent : « Northampton », « Nice », « Fortaleza », « Anvers », « Londres » (jamais Gelsenkirchen : personne n'est arrêté) | 60 | — |
| `client` | SALLE `VIEW.tonDehors`, `ton` 0 | on s'approche de ton coffre, fermé | — | 50 | — |

---

## c09-test.js — 803,1 → 879,9 s (note → test10)

**LE PLAN LE PLUS FORT DU FILM.** Un seul agent, un seul lieu : le hangar, assombri d'un cran. Coupes de 3 à 5 s au test. Étincelles, fumée, jamais d'outil reconnaissable. **Entrée** : `VIEW.porteTrois`, S: couche 6. **Sortie** : `VIEW.miniature`, `bTrou` 0 : la porte abîmée, tenue, et le mur nu à côté ; c10 ouvre dans un parking.

| Repère | Image | Ce qui bouge | Page | Part | Raccord |
| --- | --- | --- | --- | --- | --- |
| `note` − 0,9 | `VIEW.porteTrois` | on tourne, elle est neuve | plaque | 60 | — |
| `note:zéro` | la même, plus bas | `echelle(D, { at: "note:zéro", to: "note$" })` | l'échelle 0 → 13 | 60 | — |
| `note2` | `VIEW.test`, deux têtes d'acier : une petite, une grosse (`pOutil`) | les points montent plus vite sous la grosse | deux jauges sans chiffre, à dessiner dans `#facts` | 55 | — |
| `note2:bruit` | la fumée, le bruit, un témoin qui s'allume | `pFumee` 0,5, `capte` | « Repéré » (signal) | 60 | — |
| `note3` | `VIEW.carte`, S: couche 6, coupe 1 → 0 | la boîte se referme | — | 55 | — |
| `note3:nôtre` | `VIEW.porteTrois`, `sombre` 0 → 1 | le hangar descend d'un cran ; on fonce sur « attaque » | — | 65 | — |
| `test` − 0,2 | `VIEW.test`, S: couche 6, sombre 1 | **choc** : `D.jolt`, étincelles, rien ne bouge | — | 70 | sans plaque longue : elle part à 1,6 s |
| `test:mur` | `VIEW.mur` puis dedans | `onde`, `capte`, le fil s'allume | « Entendu » (veille) | 70 | l'onde nous emmène |
| `test2` | `VIEW.testPres` | `pChauffe` 0 → 1 sur « rougit » | — | 60 | — |
| `test2:s'ouvre` | on **passe par l'ouverture** | `pPerce` 0 → 1 | — | 80 | — |
| `test2:béton` | dedans : le béton | — | — | 90 | à travers |
| `test3` | `VIEW.test`, `pCoupe` 1 : la coupe | `pBeton` 0 → 0,4, `pOutil` 0 → 1 | — | 70 | — |
| `test3:s'use` | la tête émoussée, rouge | — | — | 50 | — |
| `test3:change` | trois têtes usées au sol, une quatrième tombe | ellipse : la lumière des fenêtres tourne | — | 50 | cadence |
| `test4` | la coupe, plus profond | `pBeton` → 0,95 | — | 80 | — |
| `test4:noir` | le fond du trou, noir ; un reflet | tout ralentit, `pAttaque` 0 | — | 90 | — |
| `test4:vitre` | la vitre, plein cadre | **0,5 s de silence** : rien, `noir` 0 → 0,35 | — | 100 | — |
| `test5` | **`pVitre` 0 → 1 sur « éclate »** : le réseau court, puis la pluie de dés ; `D.jolt` | 1 s de silence dit : le verre finit de tomber | — | 100 | — |
| `test6` | `pRessort` 0 → 1 : trois coupes de 0,5 s | puis les dix pênes, bloqués | « Bloqués » (signal) | 65 | — |
| `test7` | `VIEW.serrure` : `pDisques`, `pBarre` 1 | — | « Oui » (veille) | 60 | — |
| `test7:non` | `VIEW.porteTrois`, on tire, rien | — | « Non » (signal) | 65 | — |
| `test8` | montage : étincelles, fumée, béton, étincelles (0,8 s chacun) | — | — | 70 | cadence |
| `test8:dehors` | le fil, au bout, une lampe qui clignote ; `bGens` 2 arrive | — | — | 50 | — |
| `test9` | recul lent : la porte marquée, noire autour du point, **debout** | la fumée retombe | — | 65 | — |
| `test9:cinq` | le même | le tableau bascule | tableau 5 – 2 | 65 | — |
| `test10` | `VIEW.porteTrois` au plus beau, la lumière revient | — | — | 65 | — |
| `test10:allemagne` | SALLE habit GELSEN, S: `sTrou` 0, `vague` 1 : la porte intacte, vue de dedans | (en-tête : voir c10) | — | 60 | porte → porte |
| `test10:parce` | on glisse vers la gauche… et on s'arrête **avant** le trou | silence, 1,2 s | — | 60 → 20 | — |

---

## c10-gelsenkirchen-fin.js — 879,9 → 996,7 s (gel → boucle)

**Le ton devient grave dès `gel4`** : `grave` 0 → 0,6 en 3 s, plus un effet, plus un vert, des plans plus longs (7 à 9 s) qui avancent lentement. Aucune hypothèse sur les auteurs. Puis la lumière revient avec toi (`du`). **Les 15 dernières secondes laissent la moitié droite libre** (écran de fin) : `side` positif. **Sortie** : `D.loop` sur `POSE0`.

| Repère | Image | Ce qui bouge | Page | Part | Raccord |
| --- | --- | --- | --- | --- | --- |
| `gel` − 0,9 | **pièce 11** `gelsen-rue.jpg` sur « Gelsenkirchen », moitié haute seulement | — | pièce, plaque | 58 | — |
| `gel:parking` | PARKING `VIEW.parking` | on avance ; `tSecours` 0 → 1 à `gel:secours` | « Parking » · « Porte de secours » | 70 | — |
| `gel:archives` | SALLE, la caméra dans les archives (`VIEW.trouArchives` reculée), `sTrou` 0 | des cartons, un mur | « Archives » | 80 | par le noir de la porte |
| `gel:trou` | **le moment du film** : notre porte intacte (`VIEW.salle`), on glisse à côté, **pièce 12** `police-trou.jpg` sur « trou », 4 s, `entre` par le trou | — | pièce | 58 | la vraie photo, traversée |
| `gel2` | on sort du trou côté salle, `vague` 0 | trois mille petites portes fermées | « 3 256 coffres » | 100 | par le trou |
| `gel2:premier` | ton mur : **une** porte s'ouvre | `ton` 0 → 1 | (10:45) | 50 | — |
| `gel2b` | la vague, lente, du trou au fond | `vague` 0 → 1 en 6 s ; l'heure tourne | (14:44) | 100 | — |
| `gel2b:aucune` | un boîtier au mur, éteint | — | — | 45 | — |
| `gel3` | PARKING, `tPompiers` | **pièce 13**, carton du parlement régional, sur `gel3:six`, cerne « 06:09 Uhr » (sans la ligne du jour) | carton | 58 | — |
| `gel3:pompiers` | des silhouettes passent devant une porte fermée, repartent | — | — | 50 | — |
| `gel3:derrière` | la même porte, on la traverse : du noir, les archives | conditionnel : **personne n'est montré** | — | 70 | à travers |
| `gel4` | SALLE `VIEW.salle`, `sGens` 3, `grave` → 0,6 | — | — | 90 | — |
| `gel4:points` | rien ne bouge que la caméra | **le tableau s'éteint** | — | 90 | — |
| `gel4:victimes` | les coffres ouverts, un par un, vides | — | « Plus de 3 000 victimes » (sans ton) | 80 | — |
| `gel5` | **pièce 14** `police-salle-2.jpg` sur « objets », 3 s | — | pièce | 58 | — |
| `gel5:qui` | la salle, vide, le trou au fond | un pas en arrière | — | 90 | — |
| `chute` − 0,9 | HANGAR `VIEW.porteTrois`, S: couche 6, `grave` 0,3 → 0 | la lumière du jour revient | plaque ; `retitle` : « Inviolable » barré → « Trop longue » à `chute:trop` | 60 | porte |
| `chute:sept` | **la porte de sept tonnes, et le trou à côté** : `VIEW.miniature`, `bTrou` 1 | on glisse de l'une à l'autre | — | 90 | — |
| `du` | **pièce 15** `casiers.jpg` 2 s, puis SALLE `VIEW.tonDehors`, `ton` 0,6, `tonDedans` 1 | — | pièce | 58 | casiers → casiers |
| `du:contrats` | TABLE `tTable` 2 | `tPlafond` 0 → 1 sur « plafond » | « Plafond » (signal) | 60 | — |
| `du2` | TABLE `tTable` 3 | `tEfface` : la photo à `du2:photo`, la facture à `du2:facture` | — | 60 | — |
| `du2:trésor` | la bague seule, puis sa trace | — | — | 45 | — |
| `du3` | TABLE `tTable` 4 | la liste s'écrit ; `tPhoto` à `du3:photos` ; le plafond ; le dossier s'en va à `du3:ailleurs` | « Liste » · « Photos » · « Plafond », une à une (veille) | 60 | — |
| `comment` | TABLE `tTable` 5, `VIEW.tableLarge` | on passe de l'un à l'autre, sans choisir | « Au coffre ? » · « Chez toi ? » | 60 | — |
| `comment:surtout` (« ne dis pas où ») | la petite maison ferme son volet | — | — | 45 | — |
| `like` | la porte du héros, `VIEW.porteTrois`, au soleil ; tout le jeu à gauche | elle s'ouvre lentement | — | 55 (gauche) | — |
| `abo` | elle est ouverte ; derrière, une autre porte, dans l'ombre | on avance, sans y entrer | — | 50 (gauche) | — |
| `boucle` − 0,12 | `cut` SALLE `VIEW.tonDehors`, l'état de `FIRST` avec `ton` 0, `side` 260 | ton coffre, fermé, tout va bien | — | 45 (gauche) | — |
| `rewind` | `D.loop({ at: at("toloop"), rewindAt: at("rewind") })` | on entre dans le coffre, la petite porte s'entrouvre : l'image 1 | — | 90 | la boucle |
