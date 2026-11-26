# L08 · c4-goutte.js — journal (agent chapitre, 25/11)

`HAND.c34` (273,6) → `HAND.c45` (368,97). Chapitres « Étape 2 : une goutte, sous vide » et « Étape 3 : la lumière, à l'abri de l'air ». La pièce maîtresse du film. `npm run check -- L08` passe (le seul ✗ de contraste est à 164 s, chez c2).

## Lu

recette-agents, regles-image, recette-long (exigences, ce qui a raté, transitions), recette-long-retention (grille, dispositifs), recette-long-image § 2, L08-actes (haut commun, c4, coutures c3/c5), L08-actes-maj, world.js, main.js, direct.js (match, path, punch, carry), long.js (fact), blocks.js (threadCall : pas utilisé, aucune carte après une pub chez moi), journaux lentille / oeil / machines, tête de lentille.js (moule : close, dose, bubble, cure, quartz, mask, rinse), tête de machines.js, filet d'oeil.js (chain, trig, block, netHole), c2-lancement du L04 (tête).

## La grammaire

- **L'échelle** : on PLONGE dans le liquide pour atteindre les molécules (282,25, 311,55, 318,9, 330,15 : poussée portée à travers un fondu `mix` 0,2), on en RESSORT par un recul (288,1). La coupe 328,3 (filet → moule) garde la poussée.
- **Chaque coupe** : le chemin qui part finit sur a → b (ses 0,6 dernières s, `to: "go"`), le suivant ouvre sur c puis `carry(a, b, c)` à +0,6 s. Un seul `D.path` entre deux coupes, aucun `shot` dedans.
- **Chaque tween finit avant la coupe de lieu suivante** (les `AT.*` portent REST : ils remettraient un nombre emmené).

## Les plans (instant · part du cadre · raccord d'entrée)

| | plan | sujet | raccord |
| --- | --- | --- | --- |
| 273,6 | couture `c34` in, `doseWide` d 1500 → ≈ 1220, la palette arrive (along −450 → buse), les aiguilles descendent (274,9 → 275,9) | la station 70 % | mouvement (HAND) |
| 275,6 | `dose` SHARP (fin de carte), bas (el 2), d 190 → 150 ; la goutte enfle (276,0 → 276,9) | aiguille + coupelle ≈ 15 % de large | poussée dans l'axe |
| 277,1 | `hook5` grue vers le bas avec la goutte qui tombe (atterrit 278,26 = le son `goutte-dose`), puis monte au-dessus du bord et plonge | la goutte ≈ 25 % de la hauteur, puis la coupelle 80 % | la goutte à la même place (tiers haut) |
| 282,25 | `filet` (mix 0,2) chain 0, soak 0 | le bloc ≈ 57 % | la plongée continue |
| 288,1 | `mouldCut` (mix 0,2) cut 1, BC descend 291,1 → 292,8 | les coques en coupe 75 % | le recul continue |
| 294,6 | gros plan de l'entrefer (`mood` 1) ; bulle 296,35 ; punch « bulle » 296,53 ; le front atteint la bulle sur « trouée » (298,69) ; « wow » posé à `bulle$` | la lentille 90 % | même objet, même place |
| 300,15 | `vac` d 280 → 222 : cloches 300,2 → 301,05, vide 301,15 → 302,55, BC à 0,4 ; « < 1 % » à 302,21 | la cloche ≈ 50 % de la hauteur | la voix (« Alors ») ; le moule au centre bas |
| 303,4 | `mouldCut` : l'étalement (close 0,4 → 1, 303,5 → 305,85, posé sur le clic 305,86), lente orbite, poussée dans le liquide sur « figer » | 75 % | poussée continue |
| 311,55 | `filetClose` (mix 0,2) block 0,3 → 0,65, `mood` 1 | les perles plein cadre, paires signal au centre | plongée |
| 313,87 | carte « Étape 3 » (dip 0,25) → `uvWide` SHARP, la ligne entre au tunnel (along +2100 à ≈ 4 m/s, caméra fixe, ride 0), tubes à 317,74 | le tunnel ≈ 75 % | sous la carte |
| 318,9 | `filetClose` (mix 0,2) : déclencheurs 319,0 → 320,6, chaînes 0,3 / 1 / 2 ; recul vers `filet` pour voir les chaînes ; punch « filet » 327,01 | 50 à 80 % | poussée |
| 328,3 | `uvHero` (mix 0,2) cure 0 → 1 (328,4 → 329,9) | les coques 90 %, la lentille veille | poussée |
| 330,15 | `filetClose` (mix 0,2) chain 1,2, block 0 → 1 vers le trou ; « ÷ 300 » à 335,83 | 70 % | poussée |
| 337,0 | `hook4` + CLOSE (mix 0,2), cure 0,45 → 0,7 | le sourire veille 65 % de large | recul |
| 338,4 | OEIL `sectionCornea` **roulé de −90°** (mix 0,25) : le même arc en ∪, l'oxygène qui monte de l'air ; en-tête « 100 % » | la lentille ≈ 75 % | **forme : le même sourire à la même place** (b3, vérifié) |
| 341,85 | `hook4` (mix 0,2) cure 0,75 → 0,95, ÷ 300, court recul + orbite (d 15 → 37) | 60 % | forme |
| 345,25 | `quartzRig` → `quartz` (mix 0,2), au-dessus des rouleaux (el 20 à 23) ; masque 349,63 ; rinçage 354,35 | la paire 45 % puis le bord | l'orbite continue dans le même sens |
| 356,0 | le bord, de l'autre côté (az −28, el 26, d 34 → 30) | — | même objet au centre, angle changé |
| 361,15 | `uvHero`, ride 1 : la palette sort du tunnel (along +1200 → +2300, ≤ 2,5 m/s), uv → 0 à 365,8, recul jusqu'à `HAND.c45.from[0]` (367,57, `to: "rest"`), couture `c45` out | la lentille 70 % puis 25 % | recul continu |

Étiquettes (une à la fois, ≥ 1,5 s sauf mention, parties avant la coupe) : la goutte (277,3), petites molécules, le déclencheur, le liquide, le surplus, la cloche à vide, le liquide / encore liquide, le tunnel ultraviolet, les déclencheurs, les chaînes, l'oxygène (signal), un trou, ta lentille (œil), sous azote, quartz et verre, le masque, dans l'ombre, le bord, ta lentille née. Panneau « 60 microlitres » (278,96 → 282,1 ; « 60 µl » s'affichait « 60 ML » en capitales : écrit en toutes lettres). « abonne-toi » : le nom du compte veille à `kAbonne`, rendu à `seuil$` + 0,1 (comme le L04). Rien sous les cartes.

## Ce qui a raté (planches b1 à b4) et la correction

- b1 : l'étiquette de la coupelle pointait hors champ (la coupelle sous le cadre pendant la chute) → « La goutte » sur `dropTip`. « 60 µl » lu « 60 ML ». Étiquettes posées SUR le bloc du filet → x 1540.
- b2 : l'œil roulé de +90 donnait un ∩ ; −90 donne le ∪ du moule (b3 ✓). L'ancre `oeil.A.seat` est à 3,6 dans l'œil → `lentille.A.lensApex`.
- b3 : « azote » en recul à d 100 = un petit moule seul sur une grande palette sombre, aucune traînée d'azote visible → recul court (d 37), étiquette sur le moule. La paire de quartz vue à el 7 : la caméra est AU MILIEU des rouleaux de verre (blancs, rayonnants) → el 20 à 23. Le bord à d 13 puis 19 : un voile blanc illisible → d 30–34, autre côté. La sortie à d 105 : petit objet → reste à d 30–52 jusqu'à 366,0.
- `npm run camera` : la sortie en `ride` compte comme > 400 °/s (la translation divisée par `d`) ; vitesse de la palette baissée à ≤ 2,5 m/s.

## Pas au niveau (dit franchement)

- **275,6 → 277,1** (`dose`) : la palette fait une grande dalle claire, la coupelle ≈ 15 % de large en bas du cadre.
- **356,0 → 361,15** (le bord, az −28 el 26) : **pas vu sur planche** (budget d'images épuisé) — à juger sur la planche du chef.
- **361,15 → 368,97** : la caméra suit la palette (ride) ; fond qui défile non vu en mouvement.
- **345 → 361** : les rouleaux de la ligne de quartz restent clairs et grands sous la paire (décor).
- 325,9 : le filet à chain 2 se lit comme un nuage de perles plus que comme des chaînes (décor) ; 312,9 : les paires d'oxygène petites au milieu des perles.

## Ce que `qa` risque de signaler

362 → 368,5 (le fond qui défile sous la caméra qui suit la palette) ; 346 → 348 (poussée au-dessus des rouleaux de quartz) ; les fondus `mix` sur des poussées (282,25, 311,55, 318,9, 328,3, 330,15) ; 345,25 (mix pendant l'orbite).

## À changer ailleurs

- `machines.js` (ligne de quartz) : `const qline = makeConveyor({ from: QUARTZ.x - 520, to: QUARTZ.x + 520, half: 150, y: QUARTZ.y, pitch: 32, radius: 4, rails: false, legs: 5000, mark: 0, lines: 0.3 });` → `half: 60, … lines: 0.12` : les rouleaux s'avancent de 1,5 m vers la caméra et font de grandes barres blanches autour de la paire (b3, b4).
- Rien dans `world.js`, `episode.json` ni `index.html`. Aucun son ajouté (ceux du chapitre sont déjà posés : `goutte-dose` 278,26 = l'atterrissage, `tunnel-uv` 318,67, `clic-mecanisme` 305,86 = BC posé, `drop` + `boom` à `bulle$`).

Images lues : 30 (b1 8, b2 8, b3 8, b4 6). Planches : `.cache/planches/L08/c4-goutte/`.

## Retouche du 26/11 (agent `retoucheur`)

Liste fermée du chef (brouillon `qa` + relecture). Coutures `c34` et `c45` intactes (pose et état). Planches : `.cache/planches/L08/c4-goutte-retouche/` (b1 état d'avant + essais, b2 vérification).

- **285 · « Petites molécules », sous-titre coupé par le bord droit** → x 1540, y 330 → **x 1320, y 254** (le sous-titre fait ≈ 540 px : il finit à ≈ 1860). Vérifié à 285,5 : entier ; le titre frôle le coin haut droit du bloc (lisible à 400 px). Il n'y a pas plus de place à droite du bloc ni au-dessus (filet de l'en-tête à y ≈ 216).
- **275,6 → 277,1 · la coupelle à 15 % sur une grande dalle claire** → `DOSE` = `VIEW.dose` + `ty DY+20, d 92, el 6` (la coupelle ≈ 25 %, en bas, sous la queue de la carte) puis poussée jusqu'à `ty DY+11, d 58, az −30` à T2 (la coupelle ≈ 47 %, centrée, sombre sur son halo). Vérifié à 275,75 et 277,03. Contrepartie : la pointe de la buse est 68 cm au-dessus de la coupelle, elle ne tient plus dans ce cadre — la buse et la goutte se voient au plan suivant (`hook5`, 277,1), qui n'a pas changé ; le raccord de T2 devient l'axe de l'aiguille (au centre des deux plans) au lieu de « la goutte à la même place ». `camera` : 34 °/s à 276 (poussée).
- **356,5 → 361,0 · plage sans mouvement (le bord, jamais vu)** → vu (b1 : un grand voile blanc, la lentille verte, quasi identique à 357 et 360,6). La coupe 356,0 éteint la lampe (`mask` 0 : la lentille encore liquide) et `st(kDessine − 0,05, 1,5, { mask: 1 })` la rallume sur « dessiné par la lumière » : le front court jusqu'à l'anneau du masque et s'y arrête ; l'orbite passe de 7° à 17° (az −32 → −15) avec une poussée sur « cheveu » (d 34 → 29). Vérifié à 357,2 et 359,0 ; `camera` : 6 à 11 °/s de 356 à 360, plus de plage fixe. À juger par le chef : c'est une reprise (la lentille durcie à 349,6 redevient liquide le temps de la montrer durcir jusqu'au bord), et à 357,2 le cadre reste pâle (verre de quartz).

`npm run check -- L08` passe. Images lues : 12 (b1 7, b2 5).
