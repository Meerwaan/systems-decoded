# 057 · Machine à laver — le plan des actes

Voix réelle : 88,7 s (turbo). Les instants ci-dessous sont ceux de la voix, mot à mot (`npm run script -- 057` pour les repères) ; un acte lit ses instants par repère (`D.times`, `cues` d'`episode.json` ou `beat:mot`), jamais en dur. Contrat : `src/world.js` (`FIRST`, `POSE0`, `VIEW`, `BENCHED`, `STAGED`, `BENCH_FROM`, `kgOf`) et `src/plan.js`. **Les poses de `VIEW` sont provisoires** (réglées sur bouchons) : partir de celles des journaux des décors (`docs/journal/057-model.md`, `057-cuisine.md`) et de `docs/057-actes-maj.md` s'il existe.

## Ce qui vaut pour tous

- **Deux lieux, un objet.** `SET.SCENE` (la cuisine du 047 au soir, les cartons, toi ; la machine sous le plan de travail : carrosserie de verre, l'ensemble suspendu plein) et `SET.BENCH` (l'ensemble suspendu seul sur son halo, sans carrosserie). Une coupe étale son état : `{ ...STAGED, … }` (scène : `walk`, `knock`, `sway`, `bolt`, `rpm`, `drum`, `clump` sont à toi), `benchCut(D, { …, origin: BENCH_FROM, state: { ...BENCHED, … } })` (établi). La coupe vers l'établi raccorde **en place** depuis `VIEW.inside`.
- **L'histoire, et ce que l'image ne dit jamais** : les boulons de transport sont restés ; la cuve, bloquée, ne peut pas bouger, chaque coup passe dans la carrosserie qui tape et avance. **Ce n'est pas le béton qui fait marcher la machine** (contre-vérif) : à l'image, `through` (le coup dans la carrosserie) ne s'allume que boulons en place ; boulons sortis, `soak` (le coup dans les ressorts). La machine avance de quelques centimètres (`walk` ≤ 18), jamais à travers la pièce ; aucun chiffre sur le béton (« environ vingt-cinq kilos » est dans l'étiquette, en lettres) ; personne n'est blessé.
- **Le temps de la machine** : `knock` et `sway` battent seuls (`KNOCK.hz` 3, `SWAY.hz` 1,6) ; l'acte n'en règle que l'amplitude, sur les mots. `walk` avance **par à-coups sur « avance »** (deux crans de 1 à 1,5 cm en 0,3 s), jamais en glissade continue. `drum` : le linge et sa flèche tournent en stroboscope, **≤ 0,5 tour par seconde** ; le flou du tambour vient de `rpm`.
- **L'en-tête** : l'horloge est la **vitesse du tambour** (`rpm`, « 1 100 tr/min » dans la première image) ; le compteur, **ce que tire un kilo de linge** à cette vitesse (`kgOf` : 1 400 tr/min → 500 kg). `rpm` monte de 1 100 à ≈ 1 300 dans la scène (« Le tambour accélère »), tombe à 0 sur l'établi à « on l'ouvre » (l'en-tête lit 0), remonte à **1 400 sur « À vingt-trois tours par seconde »** (l'en-tête lit 500 kg quand la voix dit « 500 kilos »), 0 au repos, **1 400 sur « 1400 tours »** (`tozero`), et le reste jusqu'au like (≈ 1 000 au like). Jamais un saut de l'en-tête sur une coupe : un `st` de 0,4 s au moins.
- **La grille de rétention** (`docs/recette-actes.md`) : l'image 0 bouge par son sujet (la carrosserie qui tape, le linge qui tourne derrière le hublot, les pieds qui glissent) ; de 10 à 25 s un changement toutes les 2 à 3 s, aucune plage lente de 2 s ; une coupe ou un changement d'échelle franc à chaque porte d'acte (22,38 · 48,07 · 61,93).
- **Les mots qui frappent** (`D.punch(t, 0.06)`, un par phrase au plus, jamais sur une coupe, jamais deux à moins d'1 s) : « avance » 0,76 · « béton » 3,88 · « pas » 8,28 · « derrière » 10,24 · « tape » 15,14 · « essorage » 18,34 · « dedans » 20,66 · « béton » 32,24 · « 500 » 37,72 · « bouge » 40,52 · « plus » 47,64 · « tire » 51,12 · « bloquée » 53,48 · « carrosserie » 55,28 · « place » 61,20 · « grâce » 66,46.
- **« Alors… on l'ouvre »** (21,74 → 22,96) : seul dans son plan, sans étiquette ; la caméra est déjà sur la cuve et ses deux blocs à travers le verre (`VIEW.inside`) ; `benchCut` à `tobench` (22,38) ; **l'éclaté s'ouvre sur « on »** (`explode`, 22,52) ; silence autour (`hush` posé).
- **Le principe se montre sur la pièce même** : la cuve de verre sur l'établi, la boule rouge et sa flèche, l'en-tête qui monte à 1 400 / 500 kg, le poids qui tombe, puis les deux cuves sous le même coup.
- **La boucle** : « Et pendant le match… » (87,11) retombe sur « Ta machine avance » : la dernière image est `POSE0` et `FIRST` (`D.loop`, `rewind` 87,20).
- **Tout ce que dit la voix est à l'image, chaque élément du cadre porte une étiquette simple** (Merwan, 15/11) : béton, contrepoids, toi, cartons, tambour, carrelage, carrosserie, linge, cuve, ressorts, amortisseurs, boulons de transport, caches — les `chip-*` d'`index.html`, posées sur leur ancre (`world.hero.A`, `world.cuisine.A`), entrée sur son mot, sortie avant la coupe. **Jamais dans la première image.** « Une pièce oubliée » n'est pas nommée avant le commentaire (c'est la réponse au C).
- **Anti-parasites** : le tambour en flou, jamais ses trous qui scintillent ; le linge en stroboscope lent ; les têtes de lumière ≤ 1/7 de période par image ; la caméra traverse le verre (mur, carrosserie), jamais le béton ni la cuve pleine ; derrière la machine, on passe par un mouvement de moins d'un quart de tour par seconde ou par une coupe ; un panneau à la fois en zone haute (436–790 : le titre barré, `#net`, `#next`, `#duel`), sorti avant la coupe ; le sujet entre y 440 et 1160 ; rien d'important sous 1600 ni sous les boutons (x > 905 de 880 à 1760).
- `mood` : 1 (signal) dans l'acte 1 ; 0 sur l'établi et au repos ; 1 de « plus » (47,64) à « place » (61,20), où il passe à 0 — le système a gagné là ; 0 jusqu'à la boucle.
- **Les `voir` que le décor ne tient pas** (et ce qui les remplace) : « un poids de 500 kilos posé sur une balance » (principe) → le poids tombe sur l'établi, sans balance (`weight`, `chip-500`) ; « deux cases face à face : un trou fermé par son cache, une tête de boulon encore en place » (comment) → `duelCall` (« Retirés » / « Encore là ») sur le panneau arrière ; « un écran de télévision et sa ligne de hors-jeu » (abo) → le panneau `#next` seul, sans 3D ; « les points rouges la clouent » (repos) → les boulons **rentrent** (`bolt` 1 → 0) sur « plus ».
- Plan-séquence : la recette courante (`shot` en `sine.inOut` qui s'enchaînent, coupes à l'acte 3) ; `D.path` est permis pour un trajet qui traverse plusieurs sujets sans s'arrêter (l'acte 1, du hublot jusque derrière la machine).
- Sons : la grille de base est posée dans `episode.json → sfx` (dans les souffles) ; le `monteur-son` la refait après les actes. Ne pose aucun son.

## acte1.js

0 → 22,38 (`tobench`). `setAct 1` à 0. Part de `POSE0` et `FIRST` sans coupe ; une coupe (11,30, dans le souffle après « derrière »). `D.captionStyle({ hit: 0.25 })`.

| Instant | Phrase | Plan, et ce que tient le sujet |
| --- | --- | --- |
| 0 → 1,16 | « Ta machine avance. » | `POSE0` : la carrosserie tape (`knock` 0,8), le linge tourne derrière le hublot (`drum` 0 → 0,5), sur « avance » (0,76) les pieds avant glissent d'un cran vers l'objectif (`walk` 4 → 5,5 en 0,3 s), les traces s'allongent ; la caméra recule d'un rien en suivant la machine. Punch « avance ». Machine ≈ 55 % de la largeur. |
| 1,64 → 4,20 | « Pourtant elle cache environ 25 kilos de béton. » | La caméra monte le long de la face vers `VIEW.rise` ; `litWeights` 0,35 → 1 sur « béton » (3,88) — la dalle puis l'anneau ; `chip-beton` (3,88 → 4,6) sur `A.weightTop`. Punch « béton ». Machine ≈ 45 %. |
| 4,67 → 6,44 | « Posés exprès pour la garder en place. » | `VIEW.rise` : les deux blocs veille vissés sur la cuve ; `chip-cp-haut` (4,9) et `chip-cp-avant` (5,3), sortis à 6,7 ; sur « place » (6,12) un coup plus fort (`knock` → 1 en 0,15 s) : les blocs tremblent avec la carrosserie. |
| 6,98 → 8,36 | « Ce soir, ils ne suffisent pas. » | `knock` 1 tenu ; `walk` +1,5 sur « suffisent » (7,80) ; punch « pas » (8,28). |
| 8,87 → 10,68 | « une pièce a été oubliée… derrière. » | La caméra passe derrière la machine (vers `VIEW.back`, ≤ 90°/s : partir dès 8,6) ; sur « derrière » (10,24) `litBolts` 0,6 → 1 et `chip-oubli` (10,24 → 11,1), **sans nom**. Panneau arrière ≈ 50 %. |
| 11,30 (coupe) → 13,22 | « Premier soir chez toi, entre les cartons. » | `VIEW.wide` (`{ ...STAGED, you: 1, knock: 0,9 }`, `walk` tenu) : toi debout entre les cartons, la machine sous le plan ; `chip-toi` (11,9), `chip-cartons` (12,94) ; la caméra glisse vers la machine. Toi ≈ 30 % de la hauteur, machine ≈ 15 % de la largeur. |
| 13,66 → 14,58 | « Le tambour accélère. » | On s'approche ; `rpm` 1 100 → 1 250 de « tambour » à « accélère » ; `chip-tambour-a` (13,78) sur `A.door`. |
| 14,94 → 15,38 | « Elle tape. » | `knock` → 1 en 0,1 s, le plan de travail tremble ; punch « tape » (15,14). |
| 15,82 → 17,00 | « Elle avance sur le carrelage… » | `walk` +1,5 sur « avance » (15,94) puis +1 à 16,5 ; la caméra descend vers le sol ; `chip-carrelage` (16,50) sur `cuisine.A.mark`. |
| 17,26 → 18,90 | « et s'abîme à chaque essorage. » | Gros plan `VIEW.foot` (en glissant, sans coupe) : le pied qui racle, le coin qui se cabosse sur « essorage » (`dent` 0 → 1, 18,34), éclats signal ; `chip-coin` (18,34 → 19,2). Punch « essorage ». Pied + coin ≈ 40 %. |
| 19,34 → 20,90 | « Ce qui devait la tenir est dedans. » | On remonte vers `VIEW.inside` ; sur « dedans » (20,66) `cab` 1 → 0,45, `litWeights` → 1, `litTub` 0,4 ; `chip-dedans` (20,66 → 21,5). Punch « dedans ». |
| 21,74 → 22,38 | « Alors… » | La caméra s'approche lentement de la cuve (`VIEW.inside`, d × 0,9) ; `knock` → 0,5 ; `rpm` ≈ 1 300. |

Couture de sortie : scène, `VIEW.inside` (d ≈ 430), état `walk` ≈ 10, `knock` 0,5, `rpm` ≈ 1 300, `cab` 0,45, `litWeights` 1, `dent` 1, `bolt` 0, `you` 1, `mood` 1.

## acte2.js

22,38 (`tobench`) → 33,01 (`toprincipe`). `setAct 2` à « Alors » (21,74). Établi seulement, aucune coupe après `benchCut`.

| Instant | Phrase | Plan, et ce que tient le sujet |
| --- | --- | --- |
| 21,74 → 22,96 | « Alors… on l'ouvre. » | `benchCut` à 22,38 de `VIEW.inside` (`origin: BENCH_FROM`, `{ ...BENCHED, litWeights: 1 }`) ; `rpm` → 0 en 0,5 s ; `explode` 0 → 1 sur « on » (22,52, 1,2 s) ; on recule vers `VIEW.exploded`. Aucune étiquette. Ensemble éclaté ≈ 60 % de la hauteur utile. |
| 23,98 → 25,52 | « Ton linge tourne dans un tambour. » | On s'approche du tambour au centre ; le linge (`clump` 0,3) tourne lentement (`drum` +0,5) ; `litDrum` 1 ; `chip-linge` (24,12) sur `A.laundry`, `chip-tambour` (25,12) sur `A.drum`. Tambour ≈ 40 %. |
| 25,88 → 27,28 | « Le tambour, dans une cuve. » | Les deux moitiés de la cuve se rapprochent d'un cran autour du tambour et se rouvrent (le geste de l'emboîtement) ; `litTub` 1 sur « cuve » (26,96), `chip-cuve`. |
| 27,68 → 30,88 | « Et vissés sur la cuve, dessus et devant… ses contrepoids, » | Les longs boulons glissent dans leurs trous sur « vissés » (27,80) ; la dalle s'allume sur « dessus » (29,08), l'anneau sur « devant » (29,68) ; `chip-contrepoids` sur « contrepoids » (30,40). La caméra monte vers la dalle. |
| 31,28 → 32,48 | « souvent deux blocs de béton. » | `solo` 0 → 1 (31,5 → 32,1), `VIEW.heart` : le béton seul, gris, massif ; `chip-coeur` sur « béton » (32,24 → 32,9). Punch « béton ». Dalle ≈ 50 % de la largeur. |

Couture de sortie : établi, `VIEW.heart`, état `explode` 1, `solo` 1, `litWeights` 1, `rpm` 0, `mood` 0. Couverture (`episode.json → cover`, provisoire : `eclate$`, `el` 28) : l'éclaté vu de haut, le béton en veille — à reprendre sur le vrai décor.

## acte2b.js

33,01 (`toprincipe`) → 48,07 (`tozero`). Deux coupes : l'établi (33,01), la scène (41,10) ; une troisième au souffle après « bouger » (45,9).

| Instant | Phrase | Plan, et ce que tient le sujet |
| --- | --- | --- |
| 33,01 (coupe) → 33,72 | « Pourquoi du béton ? » | Établi, `VIEW.face` (`{ ...BENCHED, skin: 0, clump: 1, drum: 0, litWeights: 1 }`) : la cuve de verre, ses deux blocs, la boule rouge au fond du tambour. Cuve ≈ 50 %. |
| 34,12 → 35,40 | « À 23 tours par seconde, » | `rpm` 0 → 1 400 de « À » (34,12) à « seconde » (35,0) : l'en-tête monte, l'inox devient flou ; la boule tourne en stroboscope ; `chip-23` (34,24 → 35,6). |
| 35,68 → 38,28 | « un kilo de linge mal placé tire comme 500 kilos. » | `chip-1kg` sur « kilo » (35,88) ; `pull` 0 → 1 sur « tire » (37,16) ; on glisse vers `VIEW.weight` ; le poids tombe et se pose sur « 500 » (37,72, `weight` 0 → 1 en 0,35 s) ; `chip-500` (37,72 → 38,6) — l'en-tête lit 500 kg. Punch « 500 ». Cuve + poids ≈ 70 %. |
| 38,76 → 40,76 | « Plus la cuve est lourde… moins ce coup la bouge. » | `VIEW.compare` : `weight` → 0 (il sort par le haut), `twin` 0 → 1 (38,6 → 39,0) ; `chip-sans` sur la jumelle, `chip-avec` sur la nôtre ; `shove` 0 → 1 sur « coup » (40,24, 0,8 s) : la jumelle part de travers, la nôtre bouge à peine. Punch « bouge » (40,52). Deux cuves ≈ 80 % de la largeur. |
| 41,10 (coupe `torepos`) → 42,04 | « Ta cuve n'est pas fixée : » | Scène, `VIEW.rest` (`{ ...STAGED, walk: <couture de l'acte 1>, knock: 0, sway: 0.5, rpm: 0, bolt: 1, litBolts: 0, cab: 0.6, mood: 0 }`) : la cuve pend, un vide tout autour ; **les boulons ne sont pas là** (c'est la machine telle qu'elle devrait être). Machine ≈ 40 %. |
| 42,52 → 44,96 | « elle pend à des ressorts, freinée par des amortisseurs. » | `litSprings` 1 ; `chip-ressorts` (43,16) sur `A.springR`, `chip-amortisseurs` (44,24) sur `A.damperR` ; la caméra s'approche d'un côté (orbite 10°). |
| 45,13 → 45,72 | « Elle peut bouger. » | `sway` 0,5 → 1 ; `chip-libre` (45,13 → 45,9). |
| 45,95 (coupe) → 47,72 | « Mais ce soir… elle ne peut plus. » | `VIEW.rear` (derrière, `bolt` 1 → 0,5 : les tiges reviennent, hors des trous) ; sur « plus » (47,64) les boulons rentrent (`bolt` → 0 en 0,2 s), `sway` → 0 net, `litBolts` 1, `mood` → 1 ; `chip-bloquee` (47,64 → 48,0). Punch « plus ». Panneau arrière ≈ 50 %. |

Couture de sortie : scène, `VIEW.rear`, état `bolt` 0, `sway` 0, `litBolts` 1, `rpm` 0, `mood` 1.

## acte3.js

48,07 (`tozero`) → 61,93 (`toverdict`). `setAct 3` à 48,19. `mood` 1, 0 sur « place » (61,20). Trois coupes (48,07, ≈ 55,9, `trigger` 57,71) ; **la libération se voit en entier** : aucune coupe entre « Libère » et « place ».

| Instant | Phrase | Plan, et ce que tient le sujet |
| --- | --- | --- |
| 48,07 (coupe) → 49,00 | « 1400 tours. » | Scène, `VIEW.drum` (`{ ...STAGED, walk: <couture>, knock: 0.6, sway: 0, bolt: 0, skin: 0.4, cab: 0.5, rpm: 0, clump: 0.2, litBolts: 1, mood: 1 }`) : `rpm` 0 → 1 400 en 0,8 s, l'inox flou derrière le hublot. Tambour ≈ 50 %. |
| 49,43 → 50,40 | « Ton linge s'est collé d'un côté. » | `clump` 0,2 → 1 sur « collé » (49,96) : la boule rouge ; `chip-colle`. |
| 50,92 → 51,40 | « Il tire. » | `pull` 0 → 1 sur « tire » (51,12) ; punch. |
| 51,83 → 52,70 | « Ta cuve devrait bouger. » | On recule pour voir la cuve dans la carrosserie ; les ressorts s'allument à peine (`litSprings` 0,3) : la place où elle devrait aller, vide. |
| 53,21 → 54,04 | « Elle est bloquée. » | Les têtes des boulons s'avivent, `chip-bloquee` ; `through` 0 → 0,4 (le coup part dans les tiges). Punch « bloquée ». |
| 54,31 → 55,80 | « Tout le coup passe dans la carrosserie. » | `through` → 1 sur « carrosserie » (55,28) : le signal court dans les panneaux et les pieds ; `chip-carrosserie`. Punch « carrosserie ». |
| ≈ 55,9 (coupe) → 57,30 | « Elle tape. Elle avance. » | `VIEW.climax` (le cadre de l'accroche, plus fort) : `knock` 1, `jolt` sur « tape » (56,52), `walk` +2 sur « avance » (56,96) — la machine marche vers l'objectif. Machine ≈ 60 %. |
| 57,71 (coupe `trigger`) → 58,56 | « Libère la cuve : » | `VIEW.free` (derrière-gauche, haut) : les boulons sortent et tombent (`bolt` 0 → 1, 57,76 → 58,4), `litBolts` → 0. |
| 58,91 → 59,90 | « le même coup la secoue… » | `sway` 0 → 1, `soak` 0 → 1, `through` → 0, `knock` → 0 en 0,5 s : la cuve oscille, le coup meurt dans les ressorts ; `chip-liberee`. |
| 60,21 → 61,36 | « et ta machine reste en place. » | On recule sur toute la machine ; `litCab` 0 → 1 et `mood` → 0 sur « place » (61,20) ; `chip-place`. Punch « place ». |

Couture de sortie : scène, `VIEW.free` (d ≈ 560), état `sway` 1, `bolt` 1, `knock` 0, `soak` ≈ 0,3, `litCab` 1, `rpm` 1 400, `mood` 0.

## fin.js

61,93 (`toverdict`) → 88,7. `kit/template/src/fin.js` pour l'ordre et les blocs (`retitle`, `likeCall`, `nextFile`, `duelCall`, `D.loop`). Une orbite lente et continue de 67,7 à 87.

| Instant | Phrase | Plan, et ce que tient le sujet |
| --- | --- | --- |
| 61,93 (coupe) → 67,10 | « Voilà son secret : ta machine reste en place, non pas malgré sa cuve qui bouge… mais grâce à elle. » | Le cadre de l'accroche (`POSE0`, `{ ...STAGED, walk: <couture>, knock: 0, sway: 1, bolt: 1, cab: 0.7, rpm: 1400, mood: 0 }`) : la machine immobile, la cuve qui oscille seule dedans ; `retitle` (montre 62,30, barre sur « pas » 64,54, échange 65,2, cache à 67,27) ; sur « pas » la carrosserie s'éteint (`cab` → 0,3) ; sur « grâce » (66,46) cuve, ressorts, béton en veille (`litTub`, `litSprings`, `litWeights` 1) ; `D.verdict(t.verdict)`. |
| 67,69 (coupe `tocta`) → 72,22 | « Et la pièce oubliée derrière ? Les boulons de transport : ils bloquent la cuve pour le camion. » | `VIEW.rear` (`bolt` 0, `sway` 0,6, `litBolts` 1) : sur « boulons » (69,71) les tiges sortent à moitié (`bolt` 0,5), `chip-boulons` ; sur « camion » (71,90) elles rentrent (`bolt` → 0), `sway` → 0 : la cuve se fige. |
| 72,53 → 76,46 | « En commentaire : derrière ta machine, ils sont retirés… ou encore là ? » | Sur « commentaire » (72,62) les boulons sortent et tombent, les caches ferment les trous (`bolt` 1, `caps` 1, `chip-caches`) — le geste, pas la réponse ; `duelCall` (from 73,4, `aAt` « retirés » 74,90 `toneA: "veille"`, `bAt` « encore » 75,78 `toneB: "signal"`, to 77,0). |
| 77,16 → 80,28 | « Like pour ton ami qui emménage avant sa première machine. » | Coupe (77,0) vers `VIEW.calm` : `you` 1, `open` 0 → 1 (les cartons s'ouvrent), la machine tourne sur place (`rpm` 1 000, `sway` 0,6, `knock` 0) ; `likeCall` (77,16 → 80,40). |
| 80,73 → 86,60 | « Abonne-toi : prochain dossier, la ligne de hors-jeu sur ton écran. À l'Euro, cinq centimètres de marge ont disparu. » | L'orbite continue ; `nextFile` (montre 81,4, fait 84,32, cache 86,61), rails 80,83 → 86,75. Plus rien du sujet ne revient. |
| 86,99 (coupe `toloop`) → 88,7 | « Et pendant le match… » | `VIEW.climax` puis `D.loop({ at: toloop, rewindAt: rewind, fromD })` : tout revient à `FIRST` et `POSE0` (`walk` 4, `knock` 0,8, `bolt` 0, `caps` 0, `open` 0, `rpm` 1 100, `mood` 1). Dernière image = première. |

## Les candidates de la première image

Fichier prêt pour `look` : `.cache/planches/057/image0.json` (les quatre, état compris). Notées sur bouchons (six points de `docs/recette-agents.md` : 1 événement en cours · 2 perspective basse · 3 menace derrière · 4 forme reconnue, 40 % · 5 système petit mais lisible · 6 bouge par son sujet) ; à rejuger sur les vrais décors. Toutes : `FIRST` (la carrosserie tape, le linge tourne, `walk` 4).

- **A · Au ras du carrelage** (`POSE0` provisoire) — la caméra au sol, avant-gauche, en contre-plongée ; la machine de trois quarts, hublot et bandeau lisibles, ses pieds avant qui glissent vers l'objectif, les cartons dans la pénombre derrière à droite ; à travers le verre les deux blocs veille, et tout au fond les points rouges. 1 ✓ · 2 ✓ · 3 ½ (les boulons petits, derrière la cuve) · 4 ✓ (≈ 55 %) · 5 ✓ · 6 ✓. **5,5/6.**
  `{ "at": 0.02, "pose": { "tx": 2, "ty": 40, "tz": 12, "d": 290, "az": -34, "el": -7, "fov": 50, "shift": 80, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": {} }`
- **B · Face au hublot** — bas, presque de face : le hublot énorme, le linge qui tourbillonne, l'anneau de béton qui l'entoure ; la forme la plus reconnaissable, mais de face (un mécanisme ne se montre pas de face) et les boulons cachés. 1 ✓ · 2 ✓ · 3 ✗ · 4 ✓ · 5 ½ · 6 ✓. **4,5/6.**
  `{ "at": 0.02, "pose": { "tx": 0, "ty": 42, "tz": 30, "d": 250, "az": -16, "el": -6, "fov": 54, "shift": 100, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": {} }`
- **C · Derrière, les points rouges** — au ras du sol derrière la machine, à travers le mur de verre : les trois têtes signal au premier plan, la machine qui tape et s'éloigne, la cuisine au fond ; la menace est là, mais elle donne la réponse du C avant la 10ᵉ seconde, et une machine de dos se reconnaît moins vite. 1 ✓ · 2 ✓ · 3 ✓ · 4 ½ · 5 ✓ · 6 ✓. **5/6.**
  `{ "at": 0.02, "pose": { "tx": 4, "ty": 44, "tz": -27, "d": 260, "az": -148, "el": -4, "fov": 46, "shift": 215, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": { "litBolts": 1 } }`
- **D · Le pied qui glisse** — l'objectif au ras du pied avant droit, très grand angle : le pied qui racle vers nous, sa trace, la machine qui monte au-dessus comme un immeuble. 1 ✓ · 2 ✓ · 3 ½ · 4 ½ (la machine coupée, le hublot en fuite) · 5 ½ · 6 ✓. **4,5/6.**
  `{ "at": 0.02, "pose": { "tx": 18, "ty": 26, "tz": 30, "d": 220, "az": -58, "el": -16, "fov": 56, "shift": -30, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": { "walk": 6 } }`

Pour le point 3 de A, sur le vrai décor : un `mood` 1 franc réchauffe le fond derrière la machine ; les trois têtes des boulons, vives (`litBolts` 0,6), doivent se lire à 270 px à travers la carrosserie et la cuve de verre.
