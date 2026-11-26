# L08 · c3-wichterle.js — journal (agent chapitre, 25-26/11)

`HAND.c23` (176,1) → `HAND.c34` (273,6). Fin de « Noël 1961 » (bords, ministère, Merkur, courbe, quatre lentilles, brevet, « des milliards ») et « Étape 1 : deux moules en plastique ». `npm run check -- L08` passe ; `npm run camera -- L08` : aucune plage fixe ≥ 1 s entre 176 et 274 s, vitesse max 66 °/s (233 s).

## Lu

recette-agents, regles-image, recette-long (exigences, ce qui a raté, transitions), recette-long-retention (grille, dispositifs), recette-long-image § 2, L08-actes (haut commun, c3, coutures c2/c4), L08-actes-maj, world.js (REST, AT, VIEW, HAND, seam), main.js, chapters.js, direct.js (match, path, carry, punch), long.js (fact), blocks.js (threadCall), journaux machines / lentille / oeil / habillage / c4, tête de c4-goutte.js (idiome), machines.js (Merkur, trio, presse, palettes), lentille.js (TORN, moule).

## La grammaire (celle de c4)

- Un seul `D.path` entre deux coupes ; une coupe en raccord de mouvement : le chemin qui part finit sur a → b (0,6 s), le suivant ouvre sur c puis `carry(a, b, c)`.
- Toute pose écrite à la main part de `P0` (fov, roll…) : sans elle `carry` donne `fov` 0 → NaN (erreur vue au premier `check`, corrigée).
- Chaque tween finit avant la coupe suivante qui donne un état complet.

## Les plans (instant · sujet et part du cadre · raccord d'entrée)

| | plan | part | raccord |
| --- | --- | --- | --- |
| 176,1 | couture `c23` in : le moule de 1957 fermé, la glissade de c2 continue ; 180,1 il s'ouvre (`demold`), on regarde dedans, punch « déchirent » | moule 45–50 % | mouvement (HAND, mix 0,15) |
| 182,43 | gros plan de la grande déchirure (`CLOSE`), « Bord déchiré » ; 186,2 la lumière du banc baisse (`pool` 0,06), recul ; 189,8 elle revient | déchirure 40 % → moule 45 % | objet, dans l'axe |
| 190,8 | `merkurFlat` : le jeu étalé, panneau « NOËL 1961 », « Un jeu Merkur » ; 194,6 la machine se monte (`merkur` → 0,7) | 60 % | mouvement (le recul continue, même az/el) |
| 196,07 | la dynamo qui vole et se pose (196,15 → 196,8), « Dynamo de vélo » ; recul sur la machine entière (`merkur` → 1, `spin` 1 à 199,16), poussée vers le moule de devant | machine 70 % | objet, dans l'axe |
| 200,9 | `merkurMould` : la goutte tombe (`pour`), s'étale (`depth` 0,5) | moule 40 % | dans l'axe |
| 205,9 | `merkurCut` (coupe, au ras du bord) : `spin` 1,6 sur la coupe, `depth` → 1, « La courbe · c'est ta correction » | moule 45 % | objet (même moule même place) |
| 210,93 | le moule de devant de trois quarts, les quatre lentilles sortent et se posent devant la machine, grue au-dessus | lentilles ≈ 20 %, machine derrière | objet |
| 216,9 | le brevet US 3 408 429 (reconstitution) glisse depuis la gauche, sa ligne s'allume ; panneau « 1971 · aux États-Unis » ; poussée vers le dessin du moule | page 45 % | mouvement (la grue continue, mix 0,2) |
| 222,6 | un seul moule qui tourne, « Un seul moule » | 45 % | forme (le dessin → le moule, mix 0,2) |
| 225,7 | USINE `lineWide` : la ligne pleine, les palettes qui roulent (`along` 1500 → 2700), poussée + pivot | ligne 80–100 % | mouvement (la poussée continue, mix 0,25) |
| 230,77 | carte « Étape 1 » (dip) : `trio`, fouet az −46 → −19, `threadCall` ; puis le tour (`diamond`), le moule qui tourne, les deux coques ; s'arrête sur « Première étape » | 80 % puis chaque poste 40 % | carte (dip) |
| 244,1 | le bloc de moules de la presse → recul sur la presse entière (`VIEW.press`), un cycle (`press` 0 → 0,62 → 0,86 → 1), on suit les coques vers la palette ; `fc` 1 à 251,87 | presse 70 % | forme (les coques → le bloc qui les fait, mix 0,25), départ arrêté sur le temps fort |
| 251,93 | la coque du héros en coupe (∪), « Demi-coque », « Creuse » | 60 % | objet, presque dans l'axe |
| 256,67 | recul dans l'axe, BC descend dans le cadre (`close` 0 → 0,3), « Bombée » ; on rase la surface du ∪ | 60 % | objet, dans l'axe |
| 261,43 | OEIL `sectionCornea` tourné de −90° (le même ∪ à la même place, comme c4) ; poussée vers le bord ; `fit` −1 (flotte) puis +1 (serre), punch « serre » | lentille + cornée 80 % puis le bord | forme (mix 0,25) |
| 266,17 | USINE : la palette de coques neuves (`along` 1200), « Moules neufs » ; 268,63 elle part (`glide(0, 1,84)`, arrive à 500 cm/s), la caméra la devance jusqu'à la buse (`HAND.c34.from[0]` à 272,0, repos), « La buse » ; couture `c34` out | palette 50 % → poste 70 % | mouvement (poussée, mix 0,25) |

## Couture rendue (`c34` out)

Caméra : `doseWide` d 1900 au repos à 272,0, puis la poussée de `seam` vers d 1500 (sine.in) jusqu'à 273,6. État à 273,6 : USINE, `queue` 1, `fc` 1, `bc` 0, `close` 0, `dose` 0, `nozzle` 0, `cut` 0, `ride` 0, `press` 0, `mood` 0, `etape` 1 (c4 met 2), lumières `fx` 2580 `fy` 960 `fz` −140 `fs` 2400 (celles de c4). **`along` = ST.dose.x − 450 = 2550 à 273,6, en mouvement à ≈ 500 cm/s** (la vitesse de départ du `power2.out` de c4) : le tween finit pile à 273,6.

## Ce qui a été vu sur planche (30 images)

- b1–b4 : le moule de 1957 fermé / ouvert / la déchirure (visée corrigée : ty 8,6), la Merkur à plat, la dynamo en vol, le moule tournant, la courbe en coupe, les quatre lentilles, le brevet (très lisible), `lineWide`, le trio, le tour, la paire, le bloc de la presse, la coque en coupe avec BC, l'œil tourné (fit ±1, et de près au bord), `doseWide` d 1900.
- **La palette à `along` = LINE.from (600) n'est pas dessinée** : elle est en bas de l'élévateur (machines.js : une palette sous X0 = 1200 descend). Le plan disait `along` = LINE.from ; j'ai pris 1200 (la première place en haut).
- b5 (le film à 257,9, avec l'en-tête) : « ÉTAPE 01 / 05 · LES MOULES », l'étiquette « Bombée » pointe BC, la coque en coupe dessous.

## Pas au niveau (dit franchement)

- **210,9 → 216,9** (les quatre lentilles) : petites (≈ 70 px chacune en 1080p), la machine derrière domine. Lisible, pas fort.
- **249,6 → 251,9** (la presse qui s'ouvre, les huit coques qui volent vers la palette) : à d 3000 les coques font ≈ 1 % du cadre ; le geste se lit par le robot, pas par les coques. Non vu en mouvement.
- **266,2 → 272,0** : la palette vue de d 1250–1650 est une grande dalle claire aux coques minuscules (défaut connu du décor, c4 le signale aussi) ; c'est la buse qui porte la fin.
- **216,9 → 222,6** : la poussée finale vise le dessin du moule sur la page (tx 4,5, tz −3) **à l'estime** — non vérifiée ; si elle le rate, le plan finit sur le texte du brevet.
- 186–190 (le ministère) : la baisse de `pool` est discrète (la lumière clé reste) ; le sens passe par la voix.
- 230,8 → 244,1 : un seul chemin à travers les trois postes (13 s, mais un poste nouveau toutes les ≈ 3 s).

## Ce que `qa` risque de signaler

- 234,6 → 237,2 : le mandrin du tour fait 30 tours en 2,6 s (trois mors) — compté sur le flou des seize instants.
- 268,6 → 273,6 : la caméra glisse le long des rouleaux du tapis (pas 120 cm) à ≈ 30 px/image entre les palettes.
- 199,16 : `spin` 0 → 1 en marche (palier) sur le plan large : la marque des poulies saute une fois (petite).
- Les fondus `mix` sur des poussées lentes : 216,9, 222,6, 225,7, 244,1, 261,43, 266,17.
- 225,7 → 230,7 : les palettes qui montent / descendent aux élévateurs des deux bouts de `lineWide`.

## À changer ailleurs

- `docs/L08-actes.md` § c3 (pour mémoire, rien à appliquer) : `along` = LINE.from cache la palette du héros (élévateur) ; le plan monté utilise 1200.
- Rien dans `world.js`, `episode.json`, `index.html` ni les décors. Aucun son ajouté à `sfx` (ceux du chapitre sont au monteur-son : la dynamo qui se pose 196,8, les engrenages à `noel$`, la presse 247,0 → 251,9, les coques posées 251,8, la dynamo, la goutte de la Merkur 202,5).

Images lues : 30 (b1 8, b2 8, b3 8, b4 5, b5 1). Planches : `.cache/planches/L08/c3-wichterle/`.

## Retouche du 26/11/2026 (retoucheur, d'après qa du brouillon + relecture)

| défaut | correction | vérifié à |
| --- | --- | --- |
| 269,70 → 269,97 : dix images parasites, la caméra longe la palette sur les rouleaux (≈ 30 px/image) | coupe nette `tW2` = `kRemplir` + 0,7 (269,29, avant « une goutte ») : on attend à la buse, `W2` = `from[0]` tx − 50, d 2050, az −27, qui dérive à peine jusqu'à `HAND.c34.from[0]` (272,0, repos) ; les palettes roulent dessous, les rouleaux ne bougent plus à l'image. `W1` finit sur une poussée lente (A16 → B16) | look 270,3 ; 12 images consécutives 269,63 → 270,0 : aucune image isolée (odd ≤ −2) |
| 271,53 : voile clair 271,47 → 271,6 | même coupe : la caméra ne traverse plus le côté de la ligne (x ≈ 1 700, z ≈ 1 500), elle reste à x ≥ 2 040 | look 271,53 net ; 7 images consécutives 271,43 → 271,63 : aucune isolée, jit ≈ 4,4 |
| heurté 270,0 · 271,6 | même coupe (caméra presque fixe) | idem, jit 4 à 11 |
| heurté 251,0 (le pano après les coques, ≈ 1 % du cadre) | le plan large pousse vers la presse sans pano (d 4200 → 3100) pendant que le robot prend les coques et sort à droite ; coupe `tLay` = `kDemiCoques` − 0,12 (250,97) sur sa sortie : la palette du héros de près (`LAY0` d 1000 → B12 d 800, `LB(900, 1000, −100, 1800)`), le robot entre par la gauche et pose les huit coques ; B12 vise le héros (780, 965, −140) pour la coupe dans l'axe de 251,93 | look 251,7 ; 27 images 251,0 → 251,87 : aucune isolée, jit 2,4 à 11,8 (pic 251,6–251,7 : le moyeu qui arrive, mouvement du sujet) |
| heurté 211,9 + les quatre lentilles ≈ 70 px | FR0 garde l'élan de A6 → B6 (FRa, FRb), la lentille sort du moule et tombe hors du cadre ; coupe `tRow` = `kQuatre` + 0,55 (211,84, avant « lentilles ») : `ROW` bas, le long de la rangée (tx 2, ty 8, tz 184, d 265, az −66, el 14, SHARP), les quatre tombent dedans une à une ; A7 → B7 = grue +3° (el 14 → 17) vers le brevet | look 213,6 (première pose) puis mesure de la pose finale : lentilles à 184, 112, 92, 72 px, la rangée ≈ 48 % de la largeur, la plus loin juste sous l'étiquette, dégagée ; 211,87 : le banc vide, la lentille arrive d'en haut |
| heurté 273,4 (la poussée de `c34`) | **non corrigé** : pose et état de 273,6 gardés, et la vitesse d'arrivée est celle que `c4` reprend (`match`, sine.in sur 1,6 s, raccord de vitesse en log d) ; ce qui bouge à 273,4, c'est la palette à ≈ 480 cm/s (état de couture) et la poussée de la couture, toutes deux fixées. Seul gain : la caméra arrive au repos à 272,0 depuis un plan presque fixe, plus après un freinage | à revoir sur le prochain `qa` |

À voir sur le prochain brouillon : 251,6–251,7 (le moyeu du robot qui entre vite et se pose), 273,4, et la rangée des quatre à l'œil (les deux plus loin sont plus sombres en rasant).
Images lues : 12 (p1 8 essais de poses, p2 4 contrôles) ; 63 images consécutives mesurées sans être lues (`an.mjs`, `blob*.mjs`). Planches : `.cache/planches/L08/c3-wichterle-retouche/`. `npm run check -- L08` passe.
