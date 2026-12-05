# 063 · Distributeur de billets — le plan des actes

Voix enregistrée, **93,9 s** (`npm run script -- 063` : tous les repères ci-dessous y sont vérifiés mot à mot). Cinq fichiers : `acte1.js` (0 → 19,34), `acte2.js` (19,34 → 30,29), `acte2b.js` (30,29 → 48,55), `acte3.js` (48,55 → 63,45), `fin.js` (63,45 → 93,9). Lis ce haut, puis **ta section seulement**. Contrat : `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`), `src/main.js` (l'en-tête), `docs/063-decors.md` (ce que fait chaque nombre). Les squelettes d'actes posés par l'architecte construisent et tiennent les coutures : réécris-les.

## Ce qui vaut pour tous

- **La grille de rétention** (`docs/recette-actes.md`) : 0 → 0,5 s le sujet bouge (les fragments de façade qui volent, la fumée) ; 10 → 25 s, la scène est une deuxième accroche : un changement toutes les 2 à 3 s, aucune plage lente de 2 s ; une coupe ou un changement d'échelle à chaque porte d'acte. **Recette classique** (pas le plan-séquence du 038), mais aucune plage figée.
- **Le titre-choc** (`hookTitle` « BILLETS *TACHÉS* / DANS TA MONNAIE ») tient la zone haute de 0 à ≈ 4,1 s : **rien d'autre n'y entre avant 4,4 s** ; la façade est cadrée dessous, sa capuche peut passer derrière la deuxième ligne (sombre sous texte clair).
- **Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe, jamais à moins d'1 s d'un autre) : `choc` (explose, 1,08), `promesse:combien` (8,20), `scene:éclats` (10,18), `eclate:seul` (27,08), `k20` (36,60), `repos:explose` (47,84 — seulement si la coupe n'est pas dessus), `zero:l'attaque` (54,28), `trigger` (jaillit, 55,76), `reponse:marqué` (62,56), `verdict` (pas, 65,82).
- **« Alors… on l'ouvre. »** (18,62 → 19,92) seul dans son plan : la cassette tirée de son logement (VIEW.slot), **rien ne bouge** de 18,62 à `tobench` ; la coupe vers le banc à `tobench` (19,34, entre « Alors… » et « on ») ; **l'éclaté s'ouvre SUR « on » (`explode`, 19,48)**. Le son l'entoure de silence (`hush`).
- **Les chiffres géants** (`keyFigure`, `@kit/blocks.js`) — **deux seulement : le script ne dit que deux chiffres** (« cent mille », « vingt pour cent ») ; « rien » n'est pas un chiffre, on ne tape pas « 0 € ». Seuls dans la zone haute, sujet dessous (y 800–1160), sortis avant la coupe :

  | repère | valeur | unité, kicker, ton | source | plan dessous |
  | --- | --- | --- | --- | --- |
  | `k100k` (12,70) − 0,12 | `value: 100`, `count: 0.5` | unit « mille euros », kicker « Dans le coffre » (la voix dit « jusqu'à » : `prefix: "≤ "` interdit, le kicker suffit), `signal` | franceinfo, 13 h France 2, 02/07/2026 | VIEW.vault : les quatre cassettes dans le coffre ; sort à `scene:Personne` − 0,3 (13,48) |
  | `k20` (36,60) − 0,15 | `value: 20`, `count: 0.5` | unit « pour cent de chaque billet », kicker « Au moins », `veille` | Enderi 16/07/2014, relais d'OCP (« chez un fabricant ») | VIEW.note : le billet debout, la tache qui gagne ; sort à `principe:Indélébile` − 0,3 (38,02) |

- **L'en-tête** (`main.js`) : l'horloge **ne compte aucune seconde** (aucun délai n'est sourcé) : « FUMÉE ■■■■■■ » tant que `smoke` > 0, six cases = 1 − `settle` ; « VEILLE » quand il n'y a pas de fumée. Le second compteur est `marked` (« Marqués 0 → 100 % », veille dès 1 %) : il suit l'encre **de l'histoire** (l'accroche, puis le climax), jamais celle du principe. Coutures : `marked` 1 à la fin de l'accroche, 0 au retour de la scène (`toscene`), 1 sur « dernier » (59,84) jusqu'à la boucle.
- **Les étiquettes XL** (`data-labels="xl"`, `D.chip`) : un ou deux mots, jamais l'une sur l'autre ni sur le sujet ; elles existent toutes dans `index.html`, invisibles tant qu'un acte ne les montre pas : `chip-coffre`, `chip-cassette`, `chip-liasse`, `chip-boitier`, `chip-encre`, `chip-butin`, `chip-indelebile`, `chip-accident`, `chip-houssen` (le carton « Houssen · Nuit du 13 au 14/11/2025 », place fixe en zone haute), `chip-preuve`, `chip-toi`, `chip-victime`.
- **Anti-parasites** : rien de clair ne traverse l'en-tête (la fumée reste sous y ≈ 330 dans le cadre) ; un fragment de façade qui frôle l'objectif est invisible avant de le toucher ; un quart de tour en une seconde est une coupe ; `mood` franc (1 en station de nuit, 0 sur le banc, 0 au like de jour) ; `dof` seulement dans les poses qui étalent `CLOSE` ; `flash` est une lumière à un endroit, `#flash` ≤ 0,08.
- **La boucle** : la dernière image est la première (`POSE0`, `FIRST`) ; « Et pendant qu'il tourne… » redescend sur le trottoir de nuit jusqu'au cadre exact de l'image 0 (`D.loop`).
- **Ce qui ne se montre pas** (faits, « À ne pas dire ») : aucun geste d'attaque, aucun outil, aucun gaz, aucune silhouette à la façade ; aucune marque ni enseigne ; aucune durée de marquage, aucun « 3 h 30 » ; rien qui écrive que les billets de Houssen ont été marqués (le carton ne dit que le lieu et la nuit) ; jamais « nettoie-le », jamais « colle » ; la cassette n'est pas un modèle de fabricant.
- **Ce que l'image ne peut pas tenir** (dit à celui qui orchestre) : le `voir` de la promesse fait « tomber » un billet de la liasse jusqu'à un comptoir — deux lieux sans trajet possible : on le joue en **raccord sur la même forme** (le billet taché qui quitte le haut du cadre dans le coffre, coupe, un billet taché qui entre par le haut du cadre au comptoir). Le `voir` du repos dit « sur « panne » » : le mot dit est « accident » (45,24). Le `voir` du commentaire montre « une main qui recompte, une main qui fourre » : ce sont les deux réponses du `duelCall`, pas deux plans 3D.

## acte1.js

**De 0 à `tobench` (19,34).** Part de `POSE0` et `FIRST` sans coupe. Sort sur VIEW.slot, état `STAGED` + `burst` 1, `smoke` 1, `settle` 0,25, `pull` 1, `marked` 0. Repères : `choc` 1,08 · `kEncre` 3,12 · `bMonnaie` 6,54 · `toscene` 8,47 · `k100k` 12,70.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| 0 → 1,08 | (image 0) | POSE0 : la façade éclate (`burst` 0,12 → 0,4 en 1,2 s, `power2.out`), le flash meurt (`flash` 0,8 → 0,2), la fumée monte sur les côtés (`smoke` 0,35 → 0,7) ; à gauche à travers le mur, les cassettes, la première liserée vert ; titre-choc en haut | façade ≈ 40 % de la largeur, y 760–1160 |
| `choc` 1,08 | « Ton distributeur explose. » | punch ; les fragments passent la caméra (invisibles avant de la toucher) | idem |
| 2,12 → `kEncre` 3,12 | « Et ses billets se tachent d'encre. » | glissement vers la gauche (az −35 → −50, d 340 → 260) : la façade passe au bord droit, **les cassettes grandissent** à travers le mur ; sur « encre », la tranche de la liasse passe au veille de l'arrière vers l'avant (`ink` 0 → 1 en 0,9 s, `"none"`), `marked` suit | cassettes 30 %, façade au bord |
| 3,80 → 4,36 | « Tout seuls. » | le dernier billet bascule ; rien d'autre ne bouge (le boîtier respire) | idem |
| 4,63 (coupe) → `bMonnaie` 6,54 | « Un de ces billets peut finir dans ta monnaie. » | **coupe sur la forme** : VIEW.counter, la monnaie étalée, le billet taché qui tombe du haut du cadre en tournoyant et se pose entre deux billets propres (`drop` 0 → 1, 4,75 → 6,28) | billets 50 % |
| 6,89 (coupe) → `combien` 8,20 | « Et dans ta main… il vaut combien ? » | VIEW.palm : ta paume ouverte, le billet dedans (`palm` 1) ; léger resserrement ; punch « combien » | billet 45 % |
| `toscene` 8,47 | « La façade vole en éclats. » | **coupe** : VIEW.hookWide, « retour au même instant » : `burst` 0,05 → 1 en 2 s, `flash` 0,9 → 0, `smoke` 0,3 → 1, `marked` 0 ; punch « éclats » 10,18 (fragments posés) ; l'en-tête : FUMÉE pleine | façade 30 %, trottoir 40 % |
| 10,93 → `k100k` 12,70 | « Derrière, le coffre : jusqu'à cent mille euros. » | glissement à travers le mur jusqu'à VIEW.vault (les quatre cassettes) ; `chip-coffre` (10,9 → 12,4) puis **chiffre géant 100 « mille euros »** | coffre 45 % de la hauteur, y 820–1160 |
| 13,78 → 14,82 | « Personne n'est là pour appuyer. » | **coupe** : VIEW.empty, la station vide et basse, l'auvent allumé, personne ; la fumée en suspens | station 70 % |
| 15,26 → 16,30 | « Avant que la fumée retombe… » | la fumée commence à descendre (`settle` 0 → 0,25 en 2,5 s) : l'en-tête perd une case | idem |
| 16,63 → 17,78 | « …la cassette doit tout marquer. » | glissement jusqu'à VIEW.slot ; la cassette du haut sort de son logement (`pull` 0 → 1, 16,5 → 17,6), `litCase` 0,6 | cassette 50 % |
| 18,62 → `tobench` 19,34 | « Alors… » | **rien ne bouge** (seulement la respiration du boîtier) | cassette 50 % |

Couture de sortie : VIEW.slot à `tobench`, `pull` 1, `settle` 0,25.

## acte2.js

**De `tobench` (19,34) à `toprincipe` (30,29).** Entre par `benchCut(D, { at: t.tobench, set: SET.BENCH, view: VIEW.slot, origin: HOME, state: BENCHED })` ; `setAct(tl, 2, t.ouvre)`. Sort à `toprincipe` sur le banc, `explode` 1, `core` 1, `litInk` 1.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| 19,34 → `explode` 19,48 | « …on l'ouvre. » | la cassette seule sur son halo ; éclaté SUR « on » (`explode` 0 → 1 en 1,2 s) ; recul lent vers VIEW.exploded | cassette 55 % |
| 20,80 → 20,92 | « La cassette : » | `litCase`, `chip-cassette` (20,8 → 21,8) | éclaté 60 % |
| 21,81 → 22,72 | « des billets serrés en liasse. » | VIEW.bundle : le long de la tranche, la liasse qui s'évente un peu ; `litBills`, `chip-liasse` (21,9 → 23,4) ; clic de l'éclaté `bClick` 23,14 | liasse 50 % |
| 23,60 → 24,60 | « Dans certains distributeurs seulement, » | la caméra remonte la liasse vers l'arrière (rien de nouveau ne s'allume : « certains » n'a pas d'image, ne pas en inventer) | liasse 40 % |
| 25,16 → 27,08 | « un boîtier veille avec eux, et décide seul. » | VIEW.ctrl : le boîtier, son liseré qui respire (`watch` 1), `litCtrl` ; `chip-boitier` « Décide seul » sur « décide » (26,6 → 27,7) ; punch « seul » | boîtier 40 % |
| 27,80 → 29,76 | « Et au cœur… un réservoir d'encre. » | « cœur » : le reste passe en fantôme (`core` 0 → 1, 28,0 → 28,8), glissement jusqu'à VIEW.core ; `litInk` sur « encre » (29,40), `chip-encre` (29,3 → 30,2) | réservoir 45 % |

## acte2b.js

**De `toprincipe` (30,29) à `tozero` (48,55).** Entre par une coupe. Sort à `tozero` en station, la façade qui se fend (`burst` ≤ 0,08), `marked` 0 (acte3 coupe sur VIEW.wide).

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| 30,29 (coupe) → 30,41 | « Pourquoi ? » | VIEW.slot, la station calme (`STAGED`, `smoke` 0, `burst` 0), la cassette dans son logement | cassette 50 % |
| 31,00 → 33,56 | « Le butin devient inutilisable, avant même d'être emporté. » | `chip-butin` « Inutilisable » sur « butin » (31,0) ; l'encre gagne la liasse (`ink` 0 → 1, 31,5 → 33,4), l'étiquette **s'éteint** à 33,4 (le `voir` : la valeur qui s'éteint) ; `marked` ne bouge pas | cassette 50 % |
| 34,32 (coupe) → `k20` 36,60 → 37,52 | « Chez un fabricant, l'encre couvre au moins vingt pour cent de chaque billet. » | **banc** : VIEW.note (`note` 1), le billet debout de trois quarts ; la tache part du coin sur « l'encre » (`stain` 0 → 1, 35,48 → 37,40) ; **chiffre géant 20** ; punch `k20` | billet 40 %, y 820–1160 |
| 38,32 → 40,76 | « Indélébile : elle ne part pas sans abîmer le papier. » | glissement vers VIEW.section, la coupe s'ouvre (`section` 0 → 1, 38,4 → 39,6) : les fibres, l'encre entre elles ; `chip-indelebile` (38,3 → 40,4) | coupe 50 % |
| 41,04 (coupe) → 43,40 | « Le reste du temps, il veille, sans personne. » | station de nuit au repos (VIEW.vault → VIEW.slot, lent), la rue calme au-delà du mur, `watch` qui respire | cassette 40 % |
| 43,88 → 45,56 | « Il arrive même qu'il se déclenche par accident. » | le boîtier grésille (`glitch` 0 → 1 → 0, 44,7 → 45,3), une goutte perle sur la tranche (`drip` 0 → 1 sur « accident » 45,24) ; `chip-accident` (45,1 → 46,0) | boîtier + goutte 40 % |
| 46,08 → 48,28 | « Et un jour… ton distributeur explose. » | **coupe** à 46,0 sur le cadre de l'accroche (POSE0, façade entière, `burst` 0) ; sur « explose » (47,84), la façade **se fend** (`burst` 0 → 0,08, `flash` 0 → 0,6) — elle part dans l'acte 3 | façade 40 % |

## acte3.js

**De `tozero` (48,55) à `toverdict` (63,45).** Entre par une coupe sur VIEW.wide ; `setAct(tl, 3, t.tozero)`. Sort avec `ink` 1, `marked` 1, `settle` 1.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| `tozero` 48,55 → 50,36 | « Comme à Houssen, en Alsace, l'an dernier. » | VIEW.wide : la station de nuit de l'autre côté de la route, la façade petite mais éclairée, entière ; `chip-houssen` en zone haute (place fixe, `chip(id, null, 96, 470, …)`, 48,8 → 50,3) | station 60 % |
| `bFacade` 50,38 → 51,64 | « La façade part. » | `burst` 0 → 1 (2 s), `flash` 1 → 0, `smoke` 0 → 1 : le résultat seul ; l'en-tête : FUMÉE pleine | idem |
| 52,51 (coupe) → 53,08 | « Et ici, dans le noir, » | VIEW.climax : le coffre dans le noir (le mur de station à `shell` 0,4), le boîtier presque éteint (`watch` 0,3) | cassette 55 % |
| 53,36 → 54,68 | « le boîtier détecte l'*attaque*. » | `sense` 0 → 1 en 0,3 s sur « détecte » (53,84) : le vert saute ; `chip-boitier` ; punch « attaque » | boîtier 35 % |
| `trigger` 55,71 → 56,64 | « L'encre *jaillit* dans la cassette. » | `jet` 0 → 1 : la capsule se pince, l'encre jaillit ; punch « jaillit » | cassette 60 % |
| 56,92 → 59,84 | « Elle traverse la liasse. Billet après billet. Jusqu'au dernier. » | `ink` 0 → 1 (`"none"`, 56,9 → 59,84) ; la caméra longe la tranche de l'arrière vers l'avant **avec le front** ; `marked` 0 → 1 au même rythme | liasse 55 % |
| 60,64 → 62,88 | « Avant que la fumée retombe… le butin est marqué. » | recul : à travers le verre du mur, la fumée qui retombe sur le trottoir (`settle` 0,25 → 1) ; punch « marqué » | cassette 35 %, fumée au-delà |

## fin.js

**De `toverdict` (63,45) à la fin (93,9).** Finit sur l'image 0 (`D.loop`).

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| 63,45 (coupe) → 66,70 | « Voilà son secret : ce billet taché n'est *pas* un billet abîmé. » | VIEW.counter, `pair` 1 : le billet déchiré à gauche, le billet taché à droite ; `retitle` « Abîmé » (63,67), barré sur « pas » (65,82) ; `D.verdict` | deux billets 55 % |
| 67,07 → 68,46 | « C'est un billet présumé +volé+. » | `retitle` passe à « Présumé volé » (68,17) | idem |
| 68,81 → 69,90 | « Et il peut servir de preuve. » | `seal` 0 → 1 autour du billet taché ; `chip-preuve` sous lui | billet taché 40 % |
| 70,72 (coupe) → 73,98 | « Et dans ta main, il vaut combien ? Pour toi : peut-être *rien*. » | VIEW.palm (`palm` 1), le billet dans ta paume ; `chip-toi` « Rien » sur « rien » (73,74) | billet 45 % |
| 74,34 → 77,26 | « Le remboursement est prévu pour le premier détenteur, la victime. » | `trace` 0 → 1 (74,4 → 76,8) : la ligne veille part de la paume vers le coffre ; la caméra recule pour la suivre (VIEW.till élargi) ; `chip-victime` sur « victime » | ligne et coffre 60 % |
| 77,65 → 80,94 | « En commentaire : ta monnaie, tu la vérifies… ou jamais ? » | `duelCall` from 77,64, `aAt` vérifies 79,66 (« Je vérifie », veille), `bAt` jamais 80,70 (« Jamais », signal), `to` 81,53 ; la paume en fond | paume 35 % |
| 81,81 (coupe) → 84,20 | « Like : pour ton ami qui rend la monnaie toute la journée. » | VIEW.till de jour (`day` 1, `mood` 0) : la main du caissier glisse la monnaie (`give` 0 → 1) ; `likeCall` (« n caissiers ») | mains 40 % |
| 84,65 → 91,88 | « Abonne-toi : prochain dossier… son rotor tourne. » | `nextFile` (showAt 85,39, factAt 86,09, hideAt 92,04) ; la caméra s'élève lentement au-dessus du comptoir | panneau en zone haute |
| `toloop` 92,42 → 93,9 | « Et pendant qu'il tourne… » | coupe sur le trottoir de nuit, `FIRST` ; `D.loop({ at: toloop, rewindAt: rewind, fromD })` jusqu'à POSE0 | façade 40 % |

## Les candidates de la première image

Quatre, toutes à `at` 0,04, état `FIRST`. Poses à coller dans un `essais.json` ; **réglées sur bouchons**, à recaler sur les vrais décors (le chef de production les tire sur une planche après le décorateur). **La barre : le sujet éclairé ≥ 25 % de sa bande (y 440–1160) — sous 25 %, elle ne passe pas.** Sur bouchons (gris, flash en boule) : A 22 % (46 % façade entière), B 22 %, C 59 %, D 46 % — ces chiffres ne valent pas ceux des décors. Deux où le sujet est plein sur son halo : **A** (la façade éclairée par le flash) et **C** (les cassettes pleines dans le coffre, le flash derrière).

| | pose | 1 en cours | 2 basse | 3 menace derrière | 4 forme, 40 % | 5 système là | 6 bouge par le sujet | éclairé (attendu) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A · trottoir, trois quarts** | `{ "tx": -6, "ty": 100, "tz": 0, "d": 340, "az": -35, "el": -12, "fov": 42, "shift": -190, "side": 0 }` | ● fragments en vol | ● | ● flash et fumée derrière les fragments | ● façade ≈ 40 % | ◐ cassettes à gauche, à travers le mur | ● fragments vers l'objectif | ≥ 30 % si le flash éclaire la tranche des plaques |
| **B · ras du sol, grand angle** | `{ "tx": 0, "ty": 100, "tz": 20, "d": 220, "az": -22, "el": -22, "fov": 54, "shift": -150, "side": 0 }`, `"state": { "burst": 0.18 }` | ● | ● (la bordure file) | ● | ● 50 % | ◐ cassettes petites | ● fragments qui passent la caméra | 20–30 % (façade sombre de dessous : risque) |
| **C · coffre et façade** | `{ "tx": -20, "ty": 90, "tz": -30, "d": 230, "az": -58, "el": -8, "fov": 40, "shift": -140, "side": 0 }` | ● | ◐ | ● la façade qui part au bord droit, le flash | ◐ façade coupée par le bord | ● cassettes pleines, 30 % | ● | ≥ 40 % (cassettes claires + flash) |
| **D · depuis le coffre** | `{ "tx": 0, "ty": 95, "tz": -40, "d": 170, "az": 155, "el": -10, "fov": 46, "shift": -150, "side": 0 }` | ● | ◐ | ● la façade qui part au fond, contre-jour signal | ✗ un distributeur de dos ne se reconnaît pas | ● cassettes au premier plan | ● | ≥ 40 % (contre-jour) |

Préférence de l'architecte : **A** (c'est le `voir` de l'accroche), puis **C** si A reste sous 25 % ; D sort la première (point 4).
