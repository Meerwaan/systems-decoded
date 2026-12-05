# 065 · Portique antivol — le plan des actes

Voix enregistrée, **94,9 s** (`npm run script -- 065` ; chaque repère ci-dessous est vérifié mot à mot sur la table). Cinq fichiers : `acte1.js` (0 → 18,73), `acte2.js` (18,73 → 30,93), `acte2b.js` (30,93 → 49,68), `acte3.js` (49,68 → 64,81), `fin.js` (64,81 → 94,9). Lis ce haut, puis **ta section seulement**. Contrat : `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`), `src/main.js` (l'en-tête), `docs/065-decors.md` (ce que fait chaque nombre). Les squelettes posés par l'architecte construisent et tiennent les coutures : réécris-les en entier. Tout instant vient d'un repère (`D.times`), jamais d'un nombre en dur.

## Ce qui vaut pour tous

- **La grille de rétention** (`docs/recette-actes.md`), recette classique (pas le plan-séquence du 038), mais aucune plage figée : 0 → 0,5 s, **le sujet bouge** (tu marches, le sac avance et balance, la lamelle frémit) ; 10 → 25 s, la scène est une deuxième accroche : un changement toutes les 2 à 3 s, aucune plage lente de 2 s ; une coupe ou un changement d'échelle à chaque porte d'acte.
- **Le titre-choc** (`hookTitle` « TU AS PAYÉ, / L'ANTIVOL *SONNE* ») tient la zone haute dès l'image 0 et part quand l'accroche est dite : **rien d'autre n'y entre avant 4,2 s** ; le sac est cadré dessous (y 800–1160), la nuit sombre derrière le titre.
- **Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe ni à moins d'1 s d'un autre, jamais sur l'image 0) : `choc` (sonne, 2,12) · `why` (pourquoi, 8,92) · `turn` (retourne, 11,06) · `scene:Trouve` (15,06) · `coeur` (28,64) · `chante` (40,76) · `entre` (48,96) · `vibre` (55,12) · `encore` (58,72) · `trigger` (sonne, 63,95 — pas de coupe dessus) · `verdict` (pas, 67,58) · `sourde` (70,58).
- **« Alors… on l'ouvre. »** (18,85 → 20,08) seul dans son plan : la coupe vers le banc à `tobench` (18,73, AVANT « Alors… »), l'étiquette seule, de trois quarts sur son halo (`VIEW.benchTag`), **rien ne bouge** jusqu'à « on » ; **l'éclaté s'ouvre SUR « on »** (`explode`, 19,64). Le son l'entoure de blanc (`hush`).
- **Le chiffre géant** (`keyFigure`, `@kit/blocks.js`) — **un seul : le script ne dit qu'un chiffre du sujet** (« cinquante-huit mille » ; « pas de pile » n'est pas un chiffre, on ne tape pas « 0 » ; 50 km/h et « une vingtaine de mètres » sont au panneau du prochain dossier). Seul dans la zone haute, sujet dessous, sorti avant la coupe :

  | repère | valeur | unité, kicker, ton | source | plan dessous |
  | --- | --- | --- | --- | --- |
  | `k58` (38,04) − 0,15 | `value: 58000`, `count: 0.5` | unit « fois par seconde », kicker « Sa note », `veille` | brevet US7626502 [P] (résonance ≈ 58 kHz) | `VIEW.principe` : la lamelle et le diapason sous lui (y 800–1160) ; sort à `joue` − 0,15 (39,65) |

- **L'en-tête** (`main.js`, tu ne l'écris jamais) : l'horloge est le temps de l'histoire — temps réel de l'image 0 au banc (T−2,1 → T+16,6 s, T+0 = « sonne »), arrêtée sur le banc, ramenée à T−2,0 sur `tozero` puis ralentie jusqu'à T+0,0 sur `trigger`, tenue ensuite ; signal tant que `alarm` > 0,5. Le second compteur « Lamelle » lit `vib` et `bias` : « 58 000/s » (veille) dès `vib` ≥ 0,1, « muette » en dessous, « sourde » dès `bias` < 0,5. **Donc** : `vib` < 0,1 sur le banc jusqu'à `joue` (le chiffre n'est jamais affiché deux fois en même temps) ; « libre dans sa cavité » se joue avec `vib` 0,08 au plus.
- **Les étiquettes XL** (`data-labels="xl"`, `D.chip`), toutes dans `index.html`, invisibles tant qu'un acte ne les montre pas — un ou deux mots, jamais l'une sur l'autre ni sur le sujet, une seule en zone haute : `chip-appel`, `chip-repond`, `chip-vigile`, `chip-boite`, `chip-etiquette` · `chip-coque`, `chip-reglage`, `chip-coeur`, `chip-magneto`, `chip-diapason`, `chip-pile`, `chip-emet`, `chip-ecoute` · `chip-salve`, `chip-echo`, `chip-note`, `chip-rythme` · `chip-ratee`, `chip-autre`. Le titre barré (`retitle`) : « À la caisse, ta lamelle » / « Elle part » → « Sourde ». Le duel : « Je m'arrête » ou « Je continue ». Le prochain dossier : 066, un fait.
- **Couleurs** : `mood` 1 dans le magasin (la menace), 0 sur le banc, 0 à la caisse de la chute et au like ; jamais à mi-chemin plus d'une demi-seconde. `alarm` franc (0 ou 1).
- **Anti-parasites** : rien de clair ne traverse l'en-tête (les voyants des bornes sont à 147 cm : dans un plan bas ils montent vers lui — les garder sous y ≈ 420 ou hors champ) ; un anneau d'onde qui frôle l'objectif est invisible avant ; un quart de tour en une seconde est une coupe (les poses du dehors sont écrites en `az` 150 → 220 pour tourner court) ; `dof` seulement dans les poses qui étalent `CLOSE` ; la caméra traverse le verre (bornes, toi, sac en `peek`), jamais l'étiquette ni la boîte pleine.
- **La boucle** : la dernière image est la première (`POSE0`, `FIRST`) ; « Et en sortant du magasin… » redescend sous le sac qui arrive vers les bornes, jusqu'au cadre exact de l'image 0 (`D.loop`).
- **Ce qui ne se montre pas** (faits, « À ne pas dire ») : aucune fouille, aucun contact, aucun droit, aucun geste pour tromper, ouvrir ou neutraliser une étiquette hors caisse ; aucune part de marché (l'étiquette du sac est « une » étiquette AM, jamais « la » seule) ; aucun taux de détection, aucun chiffre de vol ; aucune enseigne, aucun logo, aucun prix ; à la caisse, aucune distance ni geste-mode d'emploi.
- **Ce que l'image ne peut pas tenir** (dit à celui qui orchestre) : le `voir` de la promesse veut l'étiquette « liserée de rouge » — c'est `blame` (la rive de la coque en signal), ajouté pour ça. Le `voir` de la réponse met « deux cases dans la borne » : ce sont `chip-note` et `chip-rythme`, accrochées à la borne droite, l'une au-dessus de l'autre (pas en zone haute). Le `voir` du commentaire montre « un pied qui s'arrête, un pied qui continue » : ce sont les deux réponses du `duelCall`, pas deux plans 3D. La chute « quelques minutes plus tôt » : l'horloge reste à T+0,0 (rien n'est dit en minutes).

## acte1.js

**De 0 à `tobench` (18,73).** Part de `POSE0` et `FIRST` sans coupe ; un mouvement par phrase, coupes à `toscene` et pour la plongée dans le sac au plus. Sort sur `VIEW.tagBag`, état `STAGED` + `walk` −8, `alarm` 1, `crowd` 1, `guard` 1, `peek` 1, `litShell` 1, `mood` 1.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| 0 → 1,16 | « Ton sac passe. » | `POSE0` : tu marches (`walk` 110 → 0 à 1,16, `"none"`), la caméra te suit basse (même vitesse, par rapport) ; le sac balance, sa fenêtre montre la boîte et la lamelle qui frémit (`vib` 0,25) ; les bornes glissent vers les bords | le sac ≈ 40 % de la largeur, y 800–1160 ; bornes aux bords |
| 1,16 → 2,44 | « Le portique sonne. » | `walk` 0 → −8 (tu t'arrêtes entre les bornes, `power2.out` jusqu'à 2,4) ; **sur `choc`** : `alarm` 0 → 1 (0,15 s), les voyants rouges, `D.punch` | sac 35 %, bornes rouges de part et d'autre |
| 2,84 → 3,72 | « Et tu as tout payé. » | la caméra remonte le long de toi (el −10 → 4) ; sur `pay` − 0,2 : `receipt` 0 → 1, le ticket sort de ta poche | toi et le ticket ≈ 50 % de la hauteur sous le titre |
| 4,20 → 5,72 | « Le portique ne cherche pas un voleur. » | recul vers le portique entier de trois quarts depuis l'intérieur (vers `VIEW.gateWide`, plus près : d ≈ 300), `emit` 0 → 0,6 : la borne gauche respire | les deux bornes et toi : 70 % de la largeur |
| 6,12 → 6,68 | « Il a appelé… » | sur `call` − 0,3 : `salve` 0 → 1 (0,9 s), l'anneau traverse le passage et ton sac ; `chip-appel` (ancre `emitTop`) de `call` à `answer` − 0,3 | anneau en travers, plein cadre |
| 7,04 → 8,04 | « …et ton sac a répondu. » | sur `answer` − 0,2 : `echo` 0 → 1 (0,8 s), l'anneau vert part du sac vers la borne droite ; `listen` 1 ; `chip-repond` (ancre `A.bag`) jusqu'à `why` − 0,3 | même cadre |
| 8,66 → 9,56 | « Mais pourquoi *toi* ? » | coupe (raccord : on suit l'écho vers sa source) sur le sac de près (`VIEW.bagDive`), `peek` → 1 ; sur `why` : `blame` 0 → 1, l'étiquette sous la boîte liserée de rouge ; `D.punch` | le sac ≈ 60 % de la largeur |
| 10,21 → 11,46 | « Tout le magasin se *retourne*. » | **coupe à `toscene`** sur `VIEW.faceIn` (depuis la porte, haut, regard vers les caisses : toi figé entre les bornes rouges au premier plan) ; sur `turn` − 0,3 : `crowd` 0 → 1 en 1,1 s ; `blame` → 0 | toi + bornes 30 % ; la file au fond |
| 11,82 → 12,82 | « Le vigile s'avance. » | sur `guardAt` : `guard` 0 → 1 (1 s) : il entre par la droite, deux pas ; la caméra descend vers toi (el 12 → 6) | vigile 25 % de la hauteur, à droite |
| 13,26 → 14,74 | « Ce qui a répondu est dans ton sac. » | plongée par rapport de `faceIn` vers `VIEW.bagDive` (13,1 → 14,6 : az 166 → 210, 44°) | arrivée : le sac 60 % |
| 15,06 → 15,86 | « *Trouve-le* avant lui. » | `peek` 0 → 1 : la fenêtre s'ouvre, les articles en verre ; le vigile flou derrière ; `D.punch` | sac plein cadre bas |
| 16,30 → 16,98 | « Sous une boîte… » | la boîte nommée (`chip-boite`, ancre `A.box`), la caméra glisse dessous vers `VIEW.tagBag` | boîte 45 % |
| 17,34 → 18,02 | « …une +étiquette+. » | sur `tagword` : `litShell` 1, l'étiquette sous la boîte, la lamelle verte dessous ; `chip-etiquette` jusqu'à `tobench` − 0,15 | l'étiquette ≈ 70 % de la largeur |

## acte2.js

**De `tobench` (18,73) à `toprincipe` (30,93).** Commence par une coupe vers le banc (`SET.BENCH`, `VIEW.benchTag`, `{ ...BENCHED }`), raccord sur la forme : l'étiquette blanche au même endroit de l'image que dans `VIEW.tagBag`. `setAct(tl, 2, t.tobench)`. Sort sur `VIEW.core`, état `BENCHED` + `explode` 1, `core` 1, `litStrip` 1.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| 18,73 → 20,08 | « Alors… on l'ouvre. » | `VIEW.benchTag`, rien ne bouge ; **sur `explode` (19,64)** : `explode` 0 → 1 (1,6 s, `"none"`), recul par rapport vers `VIEW.exploded` | l'étiquette 75 % ; l'éclaté sous « Système Décodé » |
| 21,11 → 23,36 | « Dans certaines étiquettes, sous une coque de plastique : » | sur `coque` : `litShell` 1, la caméra glisse vers la coque (couche du haut) ; `chip-coque` (ancre `A.coque`) jusqu'à `bande` − 0,2 | coque 60 % |
| 23,87 → 25,52 | « une bande aimantée, le réglage. » | sur `bande` : `litShell` → 0, `litBias` 1 : ses lignes de champ se dessinent ; `chip-reglage` sur `reglage` jusqu'à `cavite` − 0,3 | bande 60 % |
| 25,92 → 28,08 | « Et juste à côté, libre dans sa cavité… » | la caméra remonte à la lamelle dans le contour de sa cavité ; `vib` 0,08 (elle bouge librement, sans allumer l'en-tête) | lamelle et cavité 70 % |
| 28,52 → 30,32 | « …le cœur : une +lamelle+ de métal. » | sur `coeur` : `core` 0 → 1, `litStrip` 1, `D.punch` ; `VIEW.core` (dof) ; `chip-coeur` sur `lamelle` − 0,1 jusqu'à `toprincipe` − 0,15 | la lamelle 80 % de la largeur |

## acte2b.js

**De `toprincipe` (30,93) à `tozero` (49,68).** Commence par une coupe sur le banc (`VIEW.core` plus près, `{ ...BENCHED, explode: 1, core: 1, litStrip: 1 }`) ; le repos coupe vers le magasin à `torepos` (41,43). Sort sur `VIEW.gateWide` poussé, état `STAGED` + `walk` ≈ 10, `emit` 1, `listen` 0,5.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| 31,05 → 31,64 | « Pourquoi elle répond ? » | la lamelle seule, de près, immobile | 80 % |
| 32,11 → 35,32 | « Aimanté, ce métal change de longueur : la magnétostriction. » | sur `aimante` : `field` 0 → 0,6, les lignes la traversent ; sur `longueur` − 0,1 : `stretch` 0 → 1 (0,5 s) puis 1 → 0,3 ; `chip-magneto` sur `magneto` jusqu'à `diapason` − 0,3 | lamelle 75 % |
| 35,84 → 37,64 | « Comme un diapason, la lamelle a sa note : » | sur `diapason` : `fork` 0 → 1, recul vers `VIEW.principe` (les deux dans un cadre) ; `chip-diapason` jusqu'à `k58` − 0,4 | lamelle + diapason 70 % de la largeur |
| 38,04 → 39,40 | « 58 000 fois par seconde. » | **`keyFigure`** (tableau du haut) ; sujet sous lui, `vib` reste 0 | chiffre en zone haute, sujet y 800–1160 |
| 39,80 → 41,08 | « Joue-la… elle +chante+. » | sur `joue` : `field` 0,6 → 1 (il pulse) ; sur `chante` − 0,3 : `vib` 0 → 1, le diapason vibre aussi, les anneaux verts ; `D.punch(chante)` | les deux, 70 % |
| 41,43 → 43,48 | « Ton étiquette n'a pas de pile : elle attend. » | **coupe à `torepos`** dans le magasin : l'étiquette dans le sac, au repos (`VIEW.tagBag` à `walk` 150 : `tz` 150, `vib` 0, `peek` 1, `mood` 1) ; `chip-pile` sur `pile` jusqu'à `antenne` − 0,4 | l'étiquette 70 % |
| 44,04 → 46,28 | « Dans les bornes, une antenne appelle sur sa note. » | long recul par rapport (43,4 → 45,2) jusqu'à `VIEW.gateWide` ; sur `antenne` : `emit` 0 → 1, la boucle gauche respire ; `chip-emet` (ancre `emit`) jusqu'à `ecoute` − 0,3 | les deux bornes 75 % |
| 46,56 → 47,40 | « L'autre écoute. » | sur `ecoute` : `listen` 0 → 0,5 ; `chip-ecoute` (ancre `recv`) jusqu'à `entre` − 0,3 | même cadre |
| 47,72 → 49,40 | « Et ton sac passe… *entre* les deux. » | `walk` 150 → 10 (de `ecoute` à `tozero`), le sac entre dans le passage sur `entre` ; poussée lente ; `D.punch(entre)` | sac 20 %, bornes 70 % |

## acte3.js

**De `tozero` (49,68) à `toverdict` (64,81).** En coupes, un plan par souffle. Commence par une coupe dans le magasin (`{ ...STAGED, … }`, pose complète). `setAct(tl, 3, t.tozero)`. Sort sur `VIEW.faceIn`, état `STAGED` + `walk` −8, `alarm` 1, `crowd` 1, `guard` 1, `mood` 1.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| 49,68 → 50,28 | « Tu passes. » | coupe sur la vue basse de l'accroche (`POSE0`, `walk` 60 → 0 jusqu'à `salveword`, au ralenti), `emit` 1, `peek` 0,65, `vib` 0 | sac 40 % |
| 50,64 → 51,32 | « La borne appelle. » | coupe `VIEW.emitClose` : la boucle gauche s'allume, un anneau part | boucle 60 % de la hauteur |
| 51,72 → 53,40 | « Une salve brève, sur sa note. » | `salve` 0 → 1 (`salveword` → +1,1 s), la caméra suit l'anneau vers le sac ; `chip-salve` jusqu'à `zero:Dans` − 0,3 | anneau et sac |
| 53,80 → 55,40 | « Dans ton sac, la lamelle *vibre*. » | coupe `VIEW.tagBag` (`walk` −8, `peek` 1) : `sweep` 0 → 1 (53,9 → 54,6), `vib` 0 → 1 de plus en plus fort jusqu'à `vibre` ; `D.punch(vibre)` | l'étiquette 75 % |
| 56,07 → 56,88 | « La borne se tait. » | coupe `VIEW.emitClose` : `emit` → 0 sur `tait`, la boucle s'éteint net | boucle 60 % |
| 57,32 → 59,12 | « Mais la lamelle, elle, vibre +encore+. » | **le climax** : coupe sur la lamelle seule, énorme (`VIEW.tagBag` à d 8, `core` 1 dans le sac), `vib` 1 tenu puis 1 → 0,4 jusqu'à `trigger` ; ses anneaux verts décroissent ; `D.punch(encore)` | la lamelle 85 % de la largeur |
| 59,48 → 60,96 | « L'autre antenne entend cet écho. » | coupe sur un cadre qui tient le sac et la borne droite (bas, de trois quarts, entre `POSE0` et `VIEW.recvClose`) ; sur `entend` − 0,2 : `echo` 0 → 1 (0,8 s), `listen` 1 sur `echoword` ; `chip-echo` (ancre `A.bag`) jusqu'à `bonne` − 0,2 | borne droite 50 %, sac 20 % |
| 61,41 → 62,56 | « Bonne note. Bon rythme. » | `VIEW.recvClose` : `chip-note` sur `bonne`, `chip-rythme` sur `rythme`, accrochées à la borne, l'une au-dessus de l'autre ; elles sortent à 62,8 | borne 60 % |
| 62,92 → 64,24 | « Et le portique… *sonne*. » | coupe à 62,85 sur `VIEW.faceIn` (toutes les têtes déjà tournées : `crowd` 1, `guard` 1) ; **sur `trigger`** : `alarm` 0 → 1 dans le plan (pas de coupe dessus), `jolt` | toi + bornes 30 %, la file |

## fin.js

**De `toverdict` (64,81) à la fin (94,9).** Chute → ce qui est dû et le commentaire → like → prochain dossier → boucle (`kit/template/src/fin.js`). Commence par une coupe à la caisse (`{ ...STAGED, atTill: 1, glassBox: 1, mood: 0 }`). Finit sur `POSE0` et `FIRST` (`D.loop`).

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| 64,93 → 65,58 | « Voilà le secret : » | coupe `VIEW.till` : la caisse héros, la boîte sur le tapis (`slide` 0), `mood` 0 | caisse 60 % |
| 65,95 → 67,66 | « à la caisse, ta lamelle ne part *pas*. » | sur `caisse` : `slide` 0 → 1 (1 s) ; `retitle` montre « Elle part » sur `caisse`, barre sur `verdict` ; `D.verdict(t.pas)` ; `D.punch(verdict)` | boîte 40 %, titre en zone haute |
| 68,06 → 69,10 | « Un champ la désaccorde. » | glisse vers `VIEW.tillTag` ; sur `champ` : `zap` 0 → 1 ; sur `desaccorde` − 0,2 : `bias` 1 → 0 (0,6 s), `litBias` 1 : les lignes de champ s'éteignent | l'étiquette 70 % |
| 69,42 → 70,86 | « Elle reste là… mais +sourde+. » | `zap` → 0 ; la lamelle reste (`core` 0,5) ; sur `sourde` − 0,1 : `sweep` 0 → 1, elle ne bouge pas (`vib` 0) ; swap du titre « Sourde » ; il sort à `tocta` − 0,42 | 70 % |
| 71,73 → 72,46 | « Alors pourquoi *toi* ? » | **coupe à `tocta`** dans le sac (`VIEW.bagDive`, `walk` −8, `alarm` 1, `peek` 1, `glassBox` 1, `mood` 1) | sac 60 % |
| 72,86 → 75,10 | « Le plus souvent, la caisse ne l'a pas rendue sourde. » | glisse vers l'étiquette, `litBias` 1 : sa bande encore aimantée ; `chip-ratee` sur `souvent` jusqu'à `parfois` − 0,3 | 70 % |
| 75,62 → 77,58 | « Parfois, l'étiquette vient d'un autre magasin. » | sur `parfois` : `stray` 0 → 1, la caméra glisse vers la poche latérale ; `chip-autre` sur `autre` jusqu'à `commentaire` − 0,5 | l'autre étiquette 60 % |
| 78,12 → 81,58 | « En commentaire : le portique sonne… tu t'arrêtes, ou tu continues ? » | recul sur toi entre les bornes rouges (bas, `alarm` 1) ; `duelCall` de `commentaire` − 0,4, `aAt` `arretes`, `bAt` `continues`, `to` `tolike` − 0,3 | toi + bornes sous le duel |
| 82,36 → 85,32 | « +Like+ : pour ton ami qui a déjà rougi entre deux bornes. » | coupe à `tolike` : `VIEW.gateWide`, `alarm` 0, voyants verts, `passer` 0 → 1 (il traverse, rien ne sonne), `mood` 0 ; `likeCall` | bornes 70 % |
| 85,77 → 92,44 | « Abonne-toi : prochain dossier… » | orbite lente autour du portique (≈ 30°) ; `nextFile` (066 ; `showAt` `prochain` − 0,15) | bornes sous le panneau |
| 93,03 → 94,08 | « Et en sortant du magasin… » | coupe à `toloop` sur `POSE0` reculé (d × 1,3), `walk` `FIRST.walk` + 60 → `FIRST.walk`, tout l'état revient à `FIRST` ; `D.loop({ at: t.toloop, rewindAt: t.rewind, fromD })` | = image 0 |

## Les candidates de la première image

Quatre poses, prêtes à coller : `.cache/planches/065/candidates.json` (`npm run look -- 065 --file .cache/planches/065/candidates.json --out .cache/planches/065/candidates.jpg --cols 4`). État commun : `FIRST` (`walk` 110, `peek` 0,65, `vib` 0,25). « Éclairé » mesuré **sur les bouchons** (un sac gris clair) : à reprendre sur les vrais décors, habillage posé.

| | pose | 1 en cours | 2 basse | 3 menace derrière | 4 forme, 40 % | 5 système là | 6 bouge par le sujet | éclairé (bouchon) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A · sous le sac** (`POSE0`) | `{ tx: -8, ty: 58, tz: 80, d: 150, az: -22, el: -10, fov: 54, shift: -160 }` | ✓ tu marches, le sac balance | ✓ | ✓ le vigile et la nuit entre les bornes (voyants encore verts) | ✓ le sac ≈ 40 % | ✓ la lamelle verte dans la fenêtre, les deux bornes | ✓ | **28 %** |
| **B · la fenêtre du sac** (`VIEW.hookB`) | `{ tx: -8, ty: 40, tz: 110, d: 70, az: -40, el: -18, fov: 40, shift: -150 }` | ✓ | ✓ contre-plongée | ~ la borne gauche floue derrière, le vigile hors champ | ✓ le sac ≈ 70 %, mais si près qu'il se lit moins vite | ✓✓ la lamelle grande | ✓ | **44 %** |
| **C · de face, côté émetteur** (`VIEW.hookC`) | `{ tx: -8, ty: 55, tz: 60, d: 190, az: -140, el: -8, fov: 48, shift: -140 }` | ✓ tu avances vers l'objectif | ✓ | ✓ la file derrière toi | ✓ toi et ton sac | ✓ la borne gauche et sa boucle au premier plan | ✓ | 14 % ✗ (contre-jour) |
| **D · depuis la porte** (`VIEW.hookD`) | `{ tx: -8, ty: 58, tz: 40, d: 200, az: 162, el: -6, fov: 48, shift: -140 }` | ✓ | ✓ | ~ les caisses et la file au fond | ✓ | ~ les bornes de dos | ✓ | 10 % ✗ (contre-jour) |

A et B ont le sujet plein sur son halo (la flaque de la sortie). C et D passent la barre seulement si la lumière de sortie éclaire ta face avant (à vérifier sur le vrai décor) ; sinon ils sortent. Choix provisoire collé dans `world.js` : **A** (la plus proche du `voir` de l'accroche) ; **B** si A reste sous 25 % une fois le décor fait.
