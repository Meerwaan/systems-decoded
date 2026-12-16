# 079 · Le groupe de sécurité — le plan des actes

Voix réelle 68,93 s, 14 beats. Repères vérifiés mot à mot (`episode.json` → `cues`, `npm run script -- 079`). Contrat : `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`, `CLOCK`), `src/plan.js` (`AT` : les points à viser). Les poses de `VIEW` sont **provisoires** (réglées sur bouchons) : les recaler sur les vrais décors (journaux `docs/journal/079-ballon.md`, `079-model.md`).

## Le haut commun (à lire par tous)

**Le lieu et la barre.** La buanderie du 069, la nuit, sous une ampoule nue ; le ballon blanc plein et peint, le groupe en laiton plein. Rayons X seulement pour voir dans la cuve (`skin` < 1) et dans la soupape (`section`), le temps d'une ou deux phrases, puis retour au plein. Néon : un seul élément qui change d'état par plan. Le climax (acte 3, « Une goutte ») est le plan le plus fort du film : le plus grand, le plus mobile, le plus éclairé.

**Le rythme exigé (Merwan : « que ça choque par la qualité et le rythme »).**
- 0 → 10 s : un plan neuf ou un changement d'échelle toutes les **1,5 à 2,5 s** ; chaque coupe est un raccord (la goutte, le tuyau, le cuivre, la forme du ballon). Ça bouge dès l'image 1 **par le sujet** : la goutte qui grossit.
- Ensuite : une relance toutes les **4 à 6 s** (une coupe, un geste du mécanisme, un chiffre géant, une étiquette).
- **Aucune image quasi fixe plus de 1,5 s** (`npm run camera`) : les plans calmes glissent (`D.path` ou `shot` lancé), jamais trois reculs posés bout à bout.
- 10 → 25 s est une deuxième accroche : un changement toutes les 2 à 3 s.

**Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe, jamais à moins d'1 s d'un autre) : « goutte » 0,92 (non : c'est l'image 0 + la goutte qui tombe ; punch à 0,95 seulement si aucune coupe avant 1,6), « jamais » 7,96, « calcaire » 14,82, « robinet » 19,12, « soupape » 25,64, « écraser » 29,68, « cède » 40,04, « goutte » 43,36, « pas » 47,42, « sec » 59,30. `D.captionStyle({ hit: 0.25 })` une fois (acte 1).

**« Alors… on l'ouvre » (15,92 → 17,44)** : seul dans son plan. Coupe au banc à `tobench` 15,80 (dans le souffle), le groupe entier, plein, de trois quarts, presque immobile sur « Alors… » ; **la première pièce décolle sur « l'ouvre » (`explode` 16,75)**, cascade de l'extérieur vers le cœur sur les axes de montage (l'ordre est dans `model.js` : un seul `st(explode 0 → 1)` en `none` de 1,1 s, le modèle fait la cascade) ; la caméra pousse et tourne lentement (`sine.inOut`) jusqu'à `VIEW.exploded` : **le groupe éclaté ≥ 60 % de la largeur à la fin**, aucune pièce hors du cadre 440–1160 ni sur une autre. Le banc : `pool` 0,3, **`grid` 0** (jamais une grille dans le noir) — à passer à `benchCut`. Planche dédiée de 8 instants de 16,45 à 19,3 s, posée à côté du 064 et du 069.

**Ce qui s'affiche.** Trois chiffres géants (`keyFigure`), seuls dans la zone haute, sujet cadré dessous (y 800–1160), sortis avant la coupe :

| repère | valeur | unité | kicker | ton | source |
| --- | --- | --- | --- | --- | --- |
| `deuxcents` 30,64 (poser à 30,49) | 200 | litres | Ton ballon | ink | taille du ballon (énoncé) |
| `trois` 32,44 (poser à 32,29, sortir à 33,40) | ≈ 3 | litres de plus | Après la chauffe | signal | calcul [O], `sources` |
| `sept` 34,80 (poser à 34,65, sortir à 35,50) | 7 | bars | Le ressort tient | veille | Watts [S], `sources` |

Le 200 sort à 32,05 (avant le 3). Étiquettes XL (`data-labels="xl"`), un ou deux mots, déjà dans `index.html` et placées par les bouchons (à reprendre) : `chip-tuyau`, `chip-chauffe`, `chip-ferme`, `chip-groupe`, `chip-calcaire`, `chip-robinet`, `chip-clapet`, `chip-soupape`, `chip-ressort`, `chip-cede`, `chip-retombe`, `chip-manette`. Jamais une étiquette pendant un chiffre géant.

**L'en-tête.** `clock` (minutes après minuit, `main.js` écrit 03:12:04) et `bar` (la pression, `main.js` écrit « 7,0 bars », rouge à partir de 6,8). L'accroche EST la goutte de 03:12:04 (7,0 bars) ; à `tonight` la scène revient à 03:04:10 (4,0 bars) et court : 03:10:40 / 6,3 à la coupe du banc, tenu au banc, 6,3 → 6,9 au repos, **7,0 et 03:12:00 sur « Sept bars »**, 03:12:04 sur « Une goutte », 6,6 sur « retombe ». Toujours en `none` (une horloge ne freine pas).

**La boucle.** `toloop` 67,13 : coupe sur `POSE0` avec l'état de `FIRST` (la goutte à 0,35) ; `rewind` 67,88. La dernière image est la première : tirer les deux côte à côte.

**Anti-parasites.** Aucune image parasite de `ouvre` à +2,5 s ; ce que la caméra frôle est invisible (`room`, `machine`, `bottle` 0) ; pas de reflet de l'ampoule plein cadre sur l'émail (le régler par l'azimut, pas par la lumière) ; pas plus d'un quart de tour en 1 s sans coupe ; une coupe se pose 0,1 à 0,2 s avant sa phrase ; `dof` seulement sur les poses qui étalent `CLOSE`.

**Les sons** (le monteur-son les posera après les actes ; les actes posent l'image qu'ils suivent) : goutte (`079-goutte-entonnoir`) sur chaque goutte qui touche l'entonnoir, dans un souffle ; clapet (`079-clapet-retour`) quand le clapet se ferme (≈ 20,6) ; soupape (`079-soupape-lache`) dans le souffle après « cède » (40,46 : `apres`) ; manette (`079-manette`) à 55,0 ; résistance (`060-resistance-chauffe`) sous la scène, bus fx. Les deux impacts du modèle ont été déplacés dans les souffles (`apres` 40,46, `apanne` 48,18).

## acte1.js

**0 → 15,80 (accroche, promesse, scène).** Entrée : `FIRST`, `POSE0`. Sortie : `VIEW.group` dans la pièce, `tartre` 1, `bar` 6,3, `clock` 03:10:40, `skin` 1.

| t | voix | plan | part du cadre |
| --- | --- | --- | --- |
| 0,00 | « Ton chauffe-eau | `POSE0` (candidate choisie) ; la goutte grossit dès l'image 1 (`drop` 0,35 → 0,6 à 0,80) ; la caméra monte de 3 cm | entonnoir + bout du tuyau 40–50 % de la largeur, ballon au-dessus |
| 0,92 | goutte. » | la goutte tombe et touche (`drop` → 1 à 1,05) ; `titleCard` en haut | idem |
| 1,55 | « Ce n'est pas une fuite : | coupe (raccord sur le tuyau) : le ballon entier dans la buanderie de nuit, l'ampoule, `drip` 1 ; changement d'échelle | ballon 45 % |
| 2,75 | ce tuyau te protège. » | travelling vers le bas le long du tuyau, du groupe au bout ; « protège » 3,64 : `lit` 1 (contour veille), `chip-tuyau` | groupe + tuyau 50 % |
| 4,40 | « Quand il chauffe, | coupe sur le bas du ballon, `skin` 0,9 → 0,3 : la résistance rouge apparaît sous la tôle | cuve 60 % |
| 5,25 | ton ballon recrache de l'eau. » | la caméra suit une poussée d'eau vers le piquage froid, puis descend au bout du tuyau : goutte sur « recrache » 5,76 (`jet`, `drop`) | tuyau 40 % |
| 6,72 | « Et le tien, s'il ne goutte jamais ? » | coupe au même cadre que la goutte (`VIEW.drip`), `tartre` 1 : le bout sec, cerné de blanc, liseré signal ; punch « jamais » 7,96 | bout du tuyau 45 % |
| 8,91 | « Cette nuit, il chauffe. » | `tonight` : coupe large, la buanderie de nuit, `clock` 03:04:10, `bar` 4,0, `tartre` 0, `skin` 0,4 (la lueur), `chip-chauffe` | ballon 40 % |
| 10,45 | « L'eau gonfle, | poussée dans la cuve aux rayons X (`skin` 0), `swell` 0 → 0,6, `push` 1 | cuve 60 % |
| 11,30 | le ballon est fermé. » | la caméra remonte la colonne chaude jusqu'à la croix (`shut` 1 sur « fermé » 11,94), `chip-ferme` | colonne + croix 30 %, ballon en bord |
| 12,45 | « Seule sortie : ce bloc. » | descente le long du tube froid jusqu'au groupe (`VIEW.group`), `skin` → 1, `chip-groupe` sur « bloc » 13,62 | groupe 55 % |
| 14,20 | « Bouché par le calcaire ? » | la croûte envahit l'ajutage et le bout du tuyau (`tartre` 0 → 1), punch « calcaire », `chip-calcaire` | groupe + ajutage 60 % |

`bar` 4,0 → 6,3 et `clock` 03:04:10 → 03:10:40 de 8,91 à 15,80, en `none`.

## acte2.js

**15,80 → 37,10 (on l'ouvre, éclaté, principe, repos).** Entrée : coupe au banc depuis `VIEW.group` (`benchCut`, origine `BENCHCUT_ORIGIN`, `BENCHED`, `pool` 0,3, `grid` 0). Sortie : dans la pièce, `VIEW.valve`, `section` 1, `bar` 6,9, `clock` 03:11:52.

| t | voix | plan | part du cadre |
| --- | --- | --- | --- |
| 15,80 | « Alors… | banc, groupe entier de trois quarts, presque immobile | groupe 50 % |
| 16,75 | on l'ouvre. » | l'éclaté en cascade (voir le haut) ; pousse lente vers `VIEW.exploded` | éclaté ≥ 60 % |
| 17,95 | « L'eau froide entre par un robinet. | `flow` 1 : le filet entre par la gauche ; la caméra glisse de gauche à droite le long du chemin de l'eau ; `litRobinet`, `chip-robinet`, punch « robinet » 19,12 | éclaté 70 % |
| 19,80 | Puis un clapet : | `litClapet`, `chip-clapet` ; le clapet se ferme derrière le filet (veille) | clapet au centre |
| 20,90 | elle ne peut plus repartir vers le réseau. » | `back` 1 : la flèche signal du retour s'arrête net au clapet, barrée | idem |
| 22,70 | « Et au bout… le cœur de ce groupe de sécurité : | sur « cœur » 23,68 la caméra monte à la soupape ; l'éclaté se referme (`explode` → 0, `power3.out`) pendant la poussée ; `section` 0 → 1 à 24,4 | soupape 60 % |
| 25,55 | une soupape. » | `VIEW.soupape` : ressort, disque, siège ; `litSoupape`, `chip-soupape`, punch « soupape » | soupape 65 % |
| 26,45 | « Pourquoi elle s'ouvre ? | `toprincipe` : coupe dans la pièce, `VIEW.xray`, `skin` 0, `room` 0,35 ; la résistance rouge | cuve 55 %, cadrée bas |
| 27,60 | L'eau prend de la place en chauffant, | `warm` 0,2 → 1 (la couche chaude descend), `swell` 0 → 1 sur « place » 28,32 | idem |
| 29,10 | et ne se laisse pas écraser. » | `press` 0 → 1 : le piston descend et s'arrête net sur « écraser » 29,68 (`D.jolt`), punch | dôme haut 40 % |
| 30,49 | « Deux cents litres chauffés : | chiffre géant 200 litres ; recul lent, cuve entière cadrée sous le chiffre | cuve 45 % |
| 32,05 | environ trois litres de plus. » | le 200 sort ; glissé latéral vers la bouteille sur le lave-linge (`bottle` 1) ; chiffre géant ≈ 3 litres de plus ; `litres` 0 → 3 de 32,44 à 33,3 | bouteille + cuve, 55 % |
| 33,60 | « Son ressort tient jusqu'à sept bars. | `torepos` : coupe dans la pièce, `VIEW.valve`, `skin` 1, `room` 1, `section` 1 ; chiffre géant 7 bars ; `bar` 6,3 → 6,9 | soupape en coupe 60 % |
| 35,55 | Au bout… rien. » | travelling vers le bas le long du tuyau sec jusqu'au bout vide (aucune goutte, pas de calcaire) | bout du tuyau 40 % |

## acte3.js

**37,10 → 45,38 (zéro, réponse).** Entrée : coupe `tozero` dans la pièce, plus serré que `VIEW.valve`, `section` 1, `bar` 7,0, `clock` 03:12:00, `mood` 1. Sortie : `lift` 0, `jet` 0, `bar` 6,6, `litSoupape` 1, `mood` 0, `clock` 03:12:06.

| t | voix | plan | part du cadre |
| --- | --- | --- | --- |
| 37,10 | « Sept bars. | la soupape en coupe, très grande ; l'en-tête passe au rouge | soupape 75 % |
| 37,85 | L'eau pousse la soupape. » | flèche de pression sous le disque, le ressort frémit sans céder ; pousse lente | idem |
| 39,99 | « Le ressort cède. | `trigger` : `lift` 0 → 1 en 0,35 s `power3.out`, `D.jolt` ; `chip-cede` à 40,46 ; punch « cède » | idem |
| 40,60 | La soupape se soulève. | `jet` 0 → 1 : l'eau passe le siège ; la caméra commence à descendre avec l'eau | soupape + ajutage |
| 41,80 | L'eau en trop file. | on suit l'eau dans le tuyau, d'un seul tenant, jusqu'au bout | tuyau 50 % |
| 43,15 | Une goutte. | **le climax** : la grosse goutte tombe et touche l'entonnoir en gros plan, `VIEW.funnel`, éclairée par l'ampoule (`drop` 0 → 1, contact à 43,55, sans coupe dessus) ; punch « goutte » | entonnoir + goutte 60 % |
| 44,00 | La pression retombe. » | `bar` 7 → 6,6, `lift` → 0, le disque se rassied, `litSoupape` 1 ; `mood` → 0 sur « retombe » 44,52 ; `chip-retombe` | groupe 50 % |

## fin.js

**45,38 → 68,93 (chute, commentaire, like, prochain dossier, boucle).** Entrée : dans la pièce. Sortie : `POSE0` et `FIRST` à `toloop`.

| t | voix | plan | part du cadre |
| --- | --- | --- | --- |
| 45,38 | « Voilà son secret : ces gouttes ne sont pas une panne. | `VIEW.drip` élargi, orbite lente basse autour du bout du tuyau et de l'entonnoir, `drip` 1, `lit` 1 ; `retitle` « Une panne » barrée sur « pas » 47,42, `D.verdict` | tuyau + entonnoir 45 % |
| 48,25 | C'est sa preuve de vie. | « Preuve de vie » prend la place (≈ 48,7) | idem |
| 49,70 | L'inquiétant, c'est quand rien ne sort. » | coupe au même cadre, `tartre` 1, `drip` 0 : le bout sec cerné de blanc | idem |
| 52,18 | « Le tien ne goutte jamais ? | `tocta` : le groupe entier sous le ballon, de trois quarts | groupe 50 % |
| 53,55 | Chaque mois, soulève sa manette. | la main entre (`hand` 1), lève la manette sur « manette » 54,62 (`lever` 1), l'eau file (`jet`, `drip`) ; `chip-manette` | groupe + main 55 % |
| 55,30 | Rien ? Fais-le contrôler. | coupe au même cadre, `tartre` 1, manette levée, rien ne coule | idem |
| 57,00 | En commentaire : ça goutte… ou c'est sec ? » | `duelCall` : A « Ça goutte » sur `duelA` 58,06 (coupe : `drip` 1, `tartre` 0), B « C'est sec » sur `duelB` 59,30 (coupe : `tartre` 1) ; jamais de réponse tapée | bout du tuyau 45 % |
| 60,05 | « Like : pour celui qui allait le boucher. » | `plug` 0 → 1 : la main au bouchon approche et s'arrête à 3 cm sur « boucher » 61,77, puis repart ; une goutte tombe ; `likeCall` | tuyau + main 50 % |
| 62,25 | « Abonne-toi : prochain dossier, ta machine a fini… et garde ta porte encore deux minutes. » | panoramique lent du ballon vers le hublot du lave-linge (le prochain dossier, 080) ; `nextFile` sur `prochain` 63,22 | lave-linge 50 % |
| 67,13 | « Et pendant qu'elle attend… » | `toloop` : `POSE0`, `FIRST` ; `rewind` 67,88 | = image 0 |

Plus rien du groupe ne revient après l'annonce, sauf l'image 0 de la boucle.

## Les candidates de la première image

Planches sur bouchons : `.cache/planches/079/architecte/planche-1.jpg`, `planche-2.jpg` (l'ampoule du bouchon brûle le blanc : les pourcentages sont trop hauts, à remesurer sur les vrais décors). Quatre, toutes avec la goutte qui grossit dès l'image 1 (`drop` 0,35 → tombe à 0,92) ; à tirer sur les décors finis et à poser à côté de `docs/standard/064-planche.jpg`. Cible : éclairé ≥ 35 %.

| | événement en cours | perspective basse | menace derrière | forme reconnue ≥ 40 % | système là | bouge par le sujet | éclairé (bouchon) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **A · carrelage** | la goutte | oui, au ras des carreaux | la lueur rouge sous la tôle (`skin` 0,8) | entonnoir + tuyau, ballon en surplomb | le groupe en haut du cadre | la goutte | 69 % |
| **B · goutte macro** | la goutte, énorme | à hauteur de goutte | ballon flou au-dessus, lueur | la goutte (pas un objet : point faible) | non | la goutte | 84 % |
| **C · ballon 3/4 bas** | goutte petite | légèrement basse | résistance rouge dans la cuve | **le chauffe-eau entier**, 50 % | groupe sous lui | la goutte, petite (point faible) | 97 % |
| **D · sous le ballon** | la goutte qui tombe vers l'objectif | contre-plongée franche | le ballon sombre au-dessus | groupe + tuyau, ballon en disque | oui, au centre | la goutte | 33 % |

Ma préférée : **A** (cinq points sur six, sujet plein sur le halo de l'ampoule) ; **C** est la seconde où le sujet est plein et entier. Poses à coller dans un `essais.json` (`"at": 0.04`, `"state": { "drop": 0.5 }` pour voir la goutte) :

```json
[
 {"at":0.04,"label":"A carrelage","pose":{"tx":94,"ty":40,"tz":34,"d":62,"az":-24,"el":-30,"fov":58,"shift":0,"side":0,"roll":0,"drift":0,"dof":0}},
 {"at":0.04,"label":"B goutte macro","pose":{"tx":96,"ty":25,"tz":35,"d":30,"az":-28,"el":6,"fov":30,"shift":40,"side":0,"roll":0,"drift":0,"dof":8},"state":{"drop":0.5}},
 {"at":0.04,"label":"C ballon 3/4 bas","pose":{"tx":84,"ty":100,"tz":31,"d":250,"az":-30,"el":-10,"fov":46,"shift":-60,"side":0,"roll":0,"drift":0,"dof":0}},
 {"at":0.04,"label":"D sous le ballon","pose":{"tx":92,"ty":70,"tz":31,"d":56,"az":-15,"el":-62,"fov":60,"shift":0,"side":0,"roll":0,"drift":0,"dof":0}}
]
```

À essayer aussi pour A et C : az +10 à +25 (l'ampoule en contre-jour derrière le ballon, et le tuyau de vidange du lave-linge du 069 hors champ).
