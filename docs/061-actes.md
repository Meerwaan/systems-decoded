# 061 · Sirène — le plan des actes

Voix enregistrée, **92,7 s** (`npm run script -- 061` : tous les repères ci-dessous y sont vérifiés mot à mot). Cinq fichiers : `acte1.js` (0 → 19,66), `acte2.js` (19,66 → 31,01), `acte2b.js` (31,01 → 49,88), `acte3.js` (49,88 → 64,90), `fin.js` (64,90 → 92,7). Lis ce haut, puis **ta section seulement**. Contrat : `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`), `src/main.js` (l'en-tête), `docs/061-decors.md` (ce que fait chaque nombre).

## Ce qui vaut pour tous

- **La grille de rétention** (`docs/recette-actes.md`) : 0 → 0,5 s le sujet bouge (les pigeons, le rotor, les fronts) ; 10 → 25 s, la scène est une deuxième accroche : un changement toutes les 2 à 3 s, aucune plage lente de 2 s ; une coupe ou un changement d'échelle à chaque porte d'acte. **Recette classique** (pas le plan-séquence du 038), mais aucune plage figée : chaque `shot` change d'angle.
- **Le titre-choc** (`hookTitle` « TA SIRÈNE : / PAS UN TEST ») occupe la zone haute de 0 à 4,04 s (fin de l'accroche − 0,24) : **rien d'autre n'y entre avant 4,3 s**. Le sujet est cadré dessous (y 800–1160).
- **Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe, jamais à moins d'1 s d'un autre) : `choc` (brûle, 2,12), `meme` (5,00), `dehors` (16,14), `stator` (28,40), `k380` (37,61), `finit` (49,24), `relance` (57,20), `trois` (61,04), `verdict` (67,30), `k30` (75,10).
- **« Alors… on l'ouvre. »** (19,01 → 20,24) seul dans son plan, sur le banc, la tête pleine sombre sur son halo ; la coupe vers le banc à `tobench` (19,66, entre « Alors… » et « on ») ; **l'éclaté s'ouvre SUR « on » (`explode`, 19,80)**. Le son l'entoure de silence (`hush`), rien ne bouge d'autre.
- **Les chiffres géants** (`keyFigure`, `@kit/blocks.js`) — trois, seuls dans la zone haute, sujet dessous, sortis avant la coupe :

  | repère | valeur | unité, kicker, ton | source | plan dessous |
  | --- | --- | --- | --- | --- |
  | `k141` (12,69) − 0,12 | `prefix: "1:"`, `value: 41`, `count: 0` | unit « », kicker « Un cycle », `signal` | arrêté du 23/03/2007, art. 1 | VIEW.hookWide : la tête sous le panache, fronts au large |
  | `k380` (37,61) − 0,15 | 380, `count: 0.6` | « bouffées par seconde », kicker « Sa note », `veille` | arrêté, annexe I | VIEW.pair : la paire, le rotor flou, l'onde continue |
  | `k30` (75,10) − 0,15 | 30, `count: 0.4` | « secondes », kicker « La fin d'alerte », `veille` | arrêté du 23/03/2007 | la frise sort avant ; la tête de profil, fronts réguliers (`steady` 1) |

  « 8 trous » et « ≈ 3 000 » (35,28 et 36,24, à une seconde d'écart) sont des **étiquettes sur la pièce** (`chip-trous` sur le rotor, `chip-tours` sur le moteur), pas des chiffres géants. « Trois » (61,04) se montre par **la frise** (les trois cycles s'allument) et l'en-tête (« 2 / 3 »), pas par un chiffre géant.
- **L'en-tête** (`main.js`) : l'horloge est `chrono` (secondes restantes du cycle). **Elle descend linéairement de 101 à `k141` jusqu'à 0 sur `zero` (50,00)** : 82 à `tobench`, 51,4 à `topair`, 0,3 à `tozero`, 0 sur « Zéro » (chaque acte tweene sa part en `"none"`, ces valeurs sont les coutures). Second compteur : `cyc` (1, puis 2 après « Cinq »), `ofThree` (1 sur « trois », jamais avant), `quiet` (0 → 5 de `s1` à `s5`, un cran par mot : 1 sur « Une », 2 sur « Deux »…), `cal` (1 de `demain` à `seul`).
- **La frise du signal** (`#frise`, `index.html`) : un schéma dans la zone haute (trois cycles, deux silences `#frise-g1`/`g2`, la fin d'alerte `#frise-end`, un curseur `#frise-now`, des libellés). On l'anime par `tl` (opacity, stroke, `x1/x2` du curseur). Seule dans la zone haute.
- **Les étiquettes XL** (`data-labels="xl"`, `D.chip`) : un ou deux mots ; jamais l'une sur l'autre ni sur la tête ; elles existent toutes dans `index.html` (`chip-toi`, `chip-prefecture`, `chip-armoire`, `chip-moteur`, `chip-rotor`, `chip-stator`, `chip-pavillons`, `chip-trous`, `chip-tours`, `chip-test`, `chip-alerte`, `chip-ecole`), invisibles tant qu'un acte ne les montre pas.
- **Anti-parasites** : rien de clair ne traverse l'en-tête ; ce que la caméra frôle est invisible ; les fronts de pression ne passent jamais devant la tête en gros plan ; un quart de tour en une seconde est une coupe ; `mood` franc (1 en ville, 0 sur le banc, 0 au relâchement : sur « à l'abri », 62,32) ; `dof` seulement dans les poses qui étalent `CLOSE`.
- **La boucle** : la dernière image est la première (`POSE0`, `FIRST`) ; « Et pendant qu'il cherche… » remonte vers la contre-plongée du mât, le rotor qui reprend.
- **Ce qui ne se montre pas** (faits, « À ne pas dire ») : aucune heure exacte à Rouen, aucun nom d'usine, pas « toutes les sirènes » (une seule sirène à l'image, deux au plus), rien qui dise que la sirène a « sauvé » Rouen, aucun téléphone géolocalisé, pas de « 5 000 sirènes ».
- **Ce que l'image ne peut pas tenir** (dit à celui qui orchestre) : le `voir` de la promesse demande **un écran coupé en deux** (aube à gauche, midi à droite). Un seul plateau ne dessine qu'un ciel : on le joue en **raccord sur le même cadre** (VIEW.hookWide) — aube → coupe sur « même » → midi (`day` 1, `plume` 0, `crowd` 1) → coupe sur « Quand elle se tait » → aube, la sirène qui s'arrête.

## acte1.js

**De 0 à `tobench` (19,66).** Part de `POSE0` et `FIRST` sans coupe. Deux coupes au plus. Sort sur VIEW.mast, état `STAGED` + `chrono` 82, `cyc` 1, `spin` 1.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| 0 → 0,76 | (image 0) | POSE0 : la tête de dessous, pavillons, rotor flou, fronts qui partent, **les pigeons qui s'arrachent** (`pigeons` 0,12 → 0,9 en 1,2 s), le panache derrière, le titre-choc en haut | tête ≈ 45 % de la largeur, y 800–1160 |
| `hurle` 0,76 | « Ta sirène hurle. » | les fronts s'élargissent (`range` 0,35 → 0,6), un frémissement des pavillons | tête 45 % |
| `usine` 1,80 → `choc` 2,12 | « Une usine brûle. » | la caméra glisse pour dégager le pied du panache, la lueur rouge à l'horizon (`fire` 1) ; punch sur « brûle » | tête 35 %, la lueur visible |
| 2,92 → `avance` 3,84 | « Le feu a cinq heures d'avance. » | recul vers VIEW.hookWide : le panache s'étire jusqu'au bord du cadre, le jour sous lui (`plume` 0,75 → 1) | tête 25 %, panache 60 % du ciel |
| `meme` 5,00 | « Et c'est le même son que le test du mercredi. » | **coupe sur « même »** au même cadre, `day` 1, `plume` 0, `crowd` 1 : midi, les fronts identiques à la même cadence | même cadre |
| `tait` 7,07 → `quoi` 8,44 | « Quand elle se tait… tu fais quoi ? » | coupe retour à l'aube (`day` 0, `plume` 1) ; sur « tait », `spin` → 0,2, `waves` → 0 : silence ; « quoi » : rien ne bouge que le panache | tête 25 % |
| `panache` 9,46 → `rouen` 10,34 | « Le panache passe sur Rouen. » | glissement vers VIEW.roofs : les toits sous le panache vers le nord-est ; la sirène repart (`spin` 1, `waves` 1, `range` 1) | toits 70 %, la sirène petite au premier plan gauche |
| `lance` 11,58 → `k141` 12,69 | « Ta sirène lance son cycle : une minute quarante et une. » | chiffre géant « 1:41 » ; le chrono de l'en-tête part (101 → 82) | tête dessous, 30 % |
| `test1` 15,18 → `dehors` 16,14 | « Si tu la prends pour un test… tu restes dehors. » | plongée dans la rue (VIEW.street) : toi sur le trottoir, la tête levée (`look` 1), la fumée qui descend (`murk` 0 → 0,7) ; punch « dehors » | toi ≥ 150 px, la rue 60 % |
| `tache` 16,98 → `compter` 17,78 | « Ta tâche : la compter. » | remontée le long du mât (VIEW.under → VIEW.mast) jusqu'à la tête, rotor flou : « c'est elle qu'on ouvre » | tête 40 % à `tobench` |

Couture de sortie : VIEW.mast à `tobench`, `murk` ≤ 0,7, `chrono` 82. `chip-toi` sur toi (16,1 → 18,0).

## acte2.js

**De `tobench` (19,66) à `topair` (31,01).** Entre par `benchCut(D, { at: t.tobench, set: SET.BENCH, view: VIEW.mast, origin: HOME, state: BENCHED })`. Sort à `topair` (acte2b coupe sur VIEW.pair), état : sur le banc, `explode` 1, `chrono` 51,4.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| `tobench` 19,66 → `explode` 19,80 | « Alors… on l'ouvre. » | la tête seule sur son halo, l'armoire à côté ; éclaté SUR « on » ; recul lent vers VIEW.exploded | tête 55 % |
| `prefecture` 21,76 → `armoire` 22,67 | « L'ordre de la préfecture arrive dans l'armoire. » | l'ordre (`order` 0 → 1) tombe dans l'antenne, la caméra suit jusqu'à l'armoire porte ouverte ; `chip-prefecture` (en zone haute, fixe) puis `chip-armoire` ; `litCab` | armoire 35 % |
| `bContact` 23,16 → `moteur` 23,92 | « Elle lance le moteur. » | le contacteur claque (`power` 0,1), le courant monte au moteur (`power` 1), `litMotor` ; `chip-moteur` | moteur 30 % |
| `rotor` 25,40 → 26,88 | « Il fait tourner le rotor : un disque percé. » | le rotor tourne lentement (`turns` 0 → 0,5), `litRotor`, `chip-rotor` ; la caméra passe de trois quarts haut sur ses huit trous | rotor 50 % |
| `face` 27,48 → `fixe` 30,08 | « Et face à lui… le stator : percé, mais fixe. » | `litStator`, `chip-stator` sur « stator » (punch) ; « fixe » : le rotor tourne, le stator ne bouge pas ; on isole la paire (`pair` 0 → 1 à partir de 29,4), les pavillons écartés autour (`chip-pavillons` 29,4 → 30,8) | paire 55 % |

## acte2b.js

**De `topair` (31,01) à `tozero` (49,88).** Entre par une coupe : `cut(t.topair, SET.BENCH, VIEW.pair, { ...BENCHED, explode: 1, pair: 1 })` ; `chrono` 51,4 → 0,3 en `"none"`. Sort à `tozero` (acte3 coupe en ville).

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| `pourquoi` 31,48 | « Pourquoi elle hurle ? » | VIEW.pair, le rotor arrêté, les huit trous face aux huit | paire 60 % |
| `croise` 33,12 → `bouffee` 34,36 | « À chaque trou qui croise un trou fixe, une bouffée d'air. » | le rotor tourne lentement (`turns` 0 → 1/8 sur « croise »), `puffs` 1 : une bouffée jaillit à chaque croisement, sur « bouffée » | paire 60 %, dof (CLOSE) |
| `huit` 35,28 | « Huit trous, » | `chip-trous` sur le rotor | |
| `k3000` 36,24 | « près de trois mille tours par minute : » | le rotor accélère (`spin` 0 → 1) ; `chip-tours` sur le moteur (il redescend dans le cadre : la caméra recule d'un rien) | paire 45 % |
| `k380` 37,61 → 39,24 | « trois cent quatre-vingts bouffées par seconde. » | **chiffre géant 380** ; les bouffées se serrent en onde continue (`waves` 1) | paire dessous, 40 % |
| `note` 40,04 | « C'est sa note. » | l'onde quitte les pavillons ; l'éclaté se referme (`explode` 1 → 0, `pair` → 0) | tête 50 % |
| `attend` 40,92 → `semaines` 41,56 | « Elle attend, des semaines. » | coupe en ville : la sirène au repos sur son toit (`spin` 0, `waves` 0), le voyant vert (`watch` 1) | tête 35 % |
| `demain` 42,36 → `seul` 46,52 | « Demain, premier mercredi du mois : à midi ou autour, elle fait son test. Un seul cycle. » | `cal` 1 dans l'en-tête ; coupe au même cadre à midi (`day` 1, `crowd` 1) : un seul train de fronts passe (`waves` 1 → 0) ; `chip-test` « Un cycle » sur « seul » | même cadre |
| `jour` 47,64 → `finit` 49,24 | « Mais le jour de l'alerte… son cycle finit. » | retour à l'aube sous le panache (`day` 0, `plume` 1), le chrono dans ses dernières secondes, le rotor ralentit (`spin` 1 → 0,4) ; punch « finit » | tête 40 % |

Couture de sortie : `cal` 0 avant `tozero`, `chrono` 0,3.

## acte3.js

**De `tozero` (49,88) à `toverdict` (64,90).** En coupes, un plan par souffle. Entre par `cut(t.tozero, SET.TOWN, <pose>, { ...STAGED, spin: 0.4 })`.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| `zero` 50,00 | « Zéro. » | `chrono` 0 ; en grand, le rotor ralentit jusqu'à ce que ses trous redeviennent lisibles (`spin` → 0), les fronts s'espacent et cessent | tête 50 % |
| `tait2` 51,08 | « Elle se tait. » | silence : rien ne bouge que la fumée | |
| `fini` 52,20 | « Tu crois que c'est fini. » | coupe dans la rue : toi, tu baisses la tête et te détournes (`leave` 1), sous la fumée (`murk` 1) | toi ≥ 150 px |
| `s1` → `s4` 53,00 → 54,96 | « Une. Deux. Trois. Quatre… » | `quiet` 1, 2, 3, 4 sur chaque mot (en-tête rouge) ; un plan par mot : la tête immobile, l'armoire, la rue, la tête | |
| `s5` 55,99 | « Cinq. » | `quiet` 5 puis 0, `cyc` 2, `chrono` 101 ; le contacteur claque (`power` 0,1 → 1) | |
| `relance` 57,20 → `trigger` 57,95 | « Le rotor se relance. Elle repart. » | en grand, le rotor redevient flou (`spin` 0 → 1 en 1,5 s), les fronts repartent et couvrent toute la ville (`range` 1) ; `chip-alerte` ; **le moment fort sans coupe dessus** | tête 45 %, puis la ville |
| `test2` 58,88 → `trois` 61,04 | « Un test, c'est un cycle. L'alerte, trois. » | **la frise** : cycle 1 seul sur « test », les trois cycles sur « trois » (`ofThree` 1) ; la ville dessous, fronts au large | frise en zone haute, ville dessous |
| `rentres` 61,76 → `abri` 62,32 | « Tu rentres, à l'abri. » | toi, tu rentres, la porte se ferme (`home` 1) ; **`mood` 0 sur « l'abri »** | toi + porte 30 % |
| `enfants` 64,08 | « Et tu ne pars pas chercher tes enfants. » | la rue jusqu'à l'école, ses fenêtres vertes (`school` 1), `chip-ecole` | école 25 % |

## fin.js

**De `toverdict` (64,90) à la fin.** Chute → commentaire → like → abonnement → boucle.

| instant | phrase | ce qu'on voit |
| --- | --- | --- |
| `toverdict` → `bruit` 67,70 | « Voilà son secret : la vraie ne se reconnaît pas à son bruit. » | coupe au cadre de l'accroche (VIEW.hookWide), figé ; `retitle` (« Son bruit », barré sur `verdict` 67,30) ; sur « bruit » les fronts s'éteignent (`waves` 0) |
| `silence` 69,34 | « Mais à ce qui suit son silence. » | swap « Son silence » ; `D.verdict(t.pas)` (le nom du compte s'allume) |
| `tocta` 70,64 → `k30` 75,10 | « Et quand elle se tait pour de bon… la fin, c'est trente secondes d'un son continu. » | la frise entière (trois cycles, `#frise-g1`/`g2` s'allument veille, puis `#frise-end`) ; elle sort ; **chiffre géant 30** ; la tête de profil, `steady` 1, fronts réguliers |
| `commentaire` 77,26 → `rien` 80,14 | « En commentaire : demain, chez toi, tu l'entends… ou rien ? » | `duelCall` (A « Je l'entends » sur `entends`, B « Rien » sur `rien`) ; une orbite lente sur la sirène |
| `like` 81,16 → `ecole` 83,93 | « Like : pour le parent qui, ce jour-là, foncerait à l'école. » | la rue, l'école aux fenêtres vertes ; le parent court puis s'arrête (`parent` 0 → 1) ; `likeCall` |
| `abo` 84,73 → 90,52 | « Abonne-toi : prochain dossier, l'appel au cent douze… » | `nextFile` (062, « Le 112 : ta position part seule. ») ; la caméra remonte vers les toits |
| `toloop` 91,06 → `rewind` 91,88 | « Et pendant qu'il cherche… » | `D.loop` : retour à POSE0, `FIRST` (le rotor qui reprend, les pigeons) |

## Les candidates de la première image

Quatre, toutes à `at` 0,04, état `FIRST` (court : au moins deux où le sujet est plein sur son halo — A et C). Poses à coller dans un `essais.json` ; **réglées sur bouchons**, à recaler sur les vrais décors. La barre : le sujet éclairé ≥ 25 % de sa bande (y 440–1160) — sur bouchons le chiffre ne veut rien dire (fond gris), il se mesure sur les décors.

| | pose | 1 en cours | 2 basse | 3 menace derrière | 4 forme, 40 % | 5 système là | 6 bouge par le sujet | éclairé (attendu) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A · pied du mât** | `{ "tx": -320, "ty": 2140, "tz": 320, "d": 330, "az": -28, "el": -24, "fov": 46, "shift": -120, "side": 40 }` | ● fronts, pigeons | ● | ● panache derrière | ● 45 % | ● (c'est lui) | ● pigeons, rotor | ≥ 35 % si le contour d'aube tient |
| **B · les pigeons** | `{ "tx": -320, "ty": 2140, "tz": 320, "d": 700, "az": -20, "el": -14, "fov": 48, "shift": -120, "side": 0 }`, `"state": { "pigeons": 0.2 }` | ● | ◐ | ● | ◐ 25 % | ● | ● pigeons vers l'objectif | 20–30 % (tête petite) |
| **C · sous les pavillons** | `{ "tx": -320, "ty": 2190, "tz": 320, "d": 190, "az": -40, "el": -30, "fov": 50, "shift": -120, "side": 0 }` | ● | ● | ◐ | ● 65 % | ● | ● rotor flou, pavillons qui vibrent | ≥ 40 % |
| **D · profil sur la ville** | `{ "tx": -320, "ty": 2150, "tz": 320, "d": 420, "az": -100, "el": -4, "fov": 44, "shift": -120, "side": 0 }` | ● | ◐ | ● ville et fumée dessous | ● 40 % | ● | ◐ fronts | 25–35 % |

Préférence de l'architecte : **A**, puis C. B si les pigeons, vrais, font le mouvement de l'image 1 et que la tête tient ses 25 %.
