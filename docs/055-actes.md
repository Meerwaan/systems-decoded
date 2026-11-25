# 055 · Roulette du dentiste — le plan des actes

Voix réelle : 84,23 s (turbo). Les instants ci-dessous sont ceux de la voix, mot à mot (`npm run script -- 055` pour les repères) ; un acte lit ses instants par repère (`D.times`, `cues` d'`episode.json` ou `beat:mot`), jamais en dur. Contrat : `src/world.js` (`FIRST`, `POSE0`, `VIEW`, `BENCHED`, `STAGED`, `CABINED`, `CONTACT`, `HEAD_AT`) et `src/plan.js`. **Les poses de `VIEW` sont provisoires** (réglées sur bouchons) : partir de celles des journaux des décors (`docs/journal/055-model.md`, `055-bouche.md`, `055-habillage.md`) et de `docs/055-actes-maj.md` s'il existe. Cinq fichiers : `acte1.js`, `acte2.js`, `acte2b.js`, `acte3.js`, `fin.js`.

## Ce qui vaut pour tous

- **Trois lieux, un objet.** `SET.MOUTH` (maquette ×10 : la molaire, la roulette qui la mord — `lift`, `bite`, `lean` la placent), `SET.CABINET` (échelle vraie : le fauteuil, toi, le dentiste, **la pédale**), `SET.BENCH` (la roulette seule, debout, éclatable). Une coupe vers un lieu étale son état : `{ ...STAGED }` (bouche), `{ ...CABINED }` (cabinet), `{ ...BENCHED }` (établi) ; les nombres d'un lieu invisible restent ce qu'ils étaient.
- **Un seul nombre pour l'air, de la pédale aux augets** : `air` 0 → 0,4 (`AIR_SPLIT`) dans le tube et le cordon du cabinet, 0,4 → 1 dans la roulette (cordon, manche, col, augets), 1 il court, 1 → 2 la queue suit (pédale lâchée). Une coupe cabinet → établi raccorde sur la même valeur : « on suit l'air d'un bout à l'autre ».
- **La turbine** : `spin` 0–1 (1 = à vide, 400 000 tr/min ; ≈ 0,5 au travail) fait le flou et l'en-tête (`Tr/min` = `spin` × 400 000) ; `turn` (tours) l'angle visible, que l'acte pilote quand la roue tourne lentement (démarrage, décélération). Jamais de rayons qui scintillent.
- **L'en-tête** : l'horloge est le **temps de contact** raconté (`main.js` : 0,2 → 0,5 s dans l'accroche, tenue, 0,5 → 2,4 s sur « quelques secondes », arrêtée pendant l'autopsie, 2,4 → 3,2 s à « Ta dent chauffe », 5,0 s à « sauf ») ; le second compteur, la vitesse de la turbine. La **jauge** (`#gauge`, nombre `gauge`, ligne rouge à 0,8) n'a **aucun chiffre**.
- **La grille de rétention** (`docs/recette-actes.md`) : l'image 0 bouge par son sujet (la fraise qui mord, la poussière, les premières gouttes, la pulpe qui rougit, le poignet qui bouge : `lean` ± 3° lent) ; de 10 à 25 s un changement toutes les 2 à 3 s, aucune plage lente de 2 s ; une coupe ou un changement d'échelle franc à chaque porte d'acte (20,62 · 43,99 · 57,53).
- **Les mots qui frappent** (`D.punch(t, 0.06)`, un par phrase au plus, jamais sur une coupe, jamais deux à moins d'1 s) : « chauffe » 0,68 · « nerf » 13,34 · « roulette » 18,90 · « eau » 29,64 (d'eau) · « force » 38,44 · « pédale » 43,40 · « chauffe » 48,04 · « sauf » 56,68 · « refroidit » 62,22.
- **« Alors… on l'ouvre »** (20,06 → 21,12) : seul dans son plan, sans étiquette ; la caméra est déjà sur la tête de la roulette pleine sur son halo ; `benchCut` à `tobench` (20,62), **l'éclaté s'ouvre sur « on »** (`explode`, 20,76) ; silence autour (`hush` posé).
- **Le principe se montre sur la turbine elle-même** : l'air qui frappe les augets, la roue légère qui monte au flou sur ses billes, puis la pointe sur le bloc d'émail et la roue qui cale presque.
- **La boucle** : « Toujours de l'eau, parce que… » (82,08) retombe sur « Ton nerf chauffe » : la dernière image est `POSE0` et `FIRST` (`D.loop`, `rewind` 82,96).
- **Tout ce que dit la voix est à l'image, et chaque élément du cadre porte une étiquette simple** (Merwan, 15/11) : émail, dentine, pulpe, roulette, turbine, fraise, buses, air, eau, pédale, billes, toi, dentiste — les `chip-*` d'`index.html`, posées sur leur ancre (`hero.A`, `mouth.A`, `cabinet.A`), une étiquette sur chaque chose nommée, entrée sur son mot, sortie avant la coupe. Jamais dans la première image.
- **Anti-parasites** : la fraise et la turbine en flou, jamais un motif fin qui tourne ; la brume en traînées ; les tirets de l'air ≤ 1/7 de période par image ; la caméra ne traverse ni la tête ni la dent pleine (elle traverse le verre) ; un panneau à la fois en zone haute (436–790 : `#rpm`, `#f1`, `#gauge`, `#net`, `#next`, `#duel`, le titre barré), sorti avant la coupe ; le sujet entre y 440 et 1160 ; rien d'important sous 1600 ni sous les boutons (x > 905 de 880 à 1760). **La tête de la roulette est haute** (la fraise sort de 9,5 cm) : en contre-plongée, son haut peut monter sous l'ombre de l'en-tête (accepté), jamais la couronne de la dent sous les cartes d'accroche (1186–1542).
- **La contre-vérification, à l'image** : aucun point de mélange air-eau dans la tête (au repos, deux conduits côte à côte qui ne se touchent pas — le `voir` du repos parlait d'« un point marqué devant chaque buse » : écarté) ; aucune distance fraise → pulpe ni température ; au commentaire la turbine **ne s'arrête pas net** à deux secondes (décélération longue et floue, l'étiquette sort avant la fin) ; personne n'est blessé.
- `mood` : 1 (signal) dans l'acte 1 et de `tozero` à « sauf » (56,68), où il passe à 0 — le système a gagné là ; 0 sur l'établi et au cabinet hors menace.
- **Les `voir` que le décor ne tient pas** (et ce qui les remplace) : « deux cases face à face : une silhouette crispée, une autre détendue » (commentaire) → `duelCall` (« Me glace » / « Me laisse froid ») ; « un petit chrono compte 0,5… 1… 2 s » (commentaire) → l'étiquette « Elle tourne encore » et le compteur de tours qui décroît, sans chiffre de durée ; « la silhouette d'un avion amphibie » (abo) → le panneau `#next` seul (un fait, pas de 3D) ; « un point marqué devant chaque buse » (repos) → rien (contre-vérification).

## acte1.js

0 → 20,62 (`tobench`). `setAct 1`. Part de `POSE0` et `FIRST` sans coupe ; deux coupes (6,40 vers la pédale, 8,40 retour à la fraise). `D.captionStyle({ hit: 0.25 })`.

| Instant | Phrase | Plan, et ce que tient le sujet |
| --- | --- | --- |
| 0 → 1,08 | « Ton nerf chauffe. » | `POSE0` : la fraise mord (`bite` 0,25 → 0,35), la poussière, les gouttes naissent aux buses (`spray` 0,3, elles n'atteignent pas la pointe), la pulpe rougit dans le verre (`hot` 0,2 → 0,55) ; le poignet bouge (`lean` 24 ± 3). La caméra glisse d'un rien (orbite 4°). Tête + couronne ≈ 45 % de la largeur. Punch « chauffe » 0,68. |
| 1,68 → 3,08 | « Et la roulette ne le touche même pas. » | `chip-roulette` sur « roulette » (1,88) ; sur « pas » (3,00) la caméra glisse dans la coupe (`section` 0 → 1 en 0,6 s) : entre la pointe et la pulpe rouge, toute l'épaisseur d'émail et de dentine. Couronne ≈ 50 %. |
| 3,56 → 6,04 | « À vide, elle tourne jusqu'à quatre cent mille tours par minute. » | La roulette quitte la dent (`lift` 0 → 9, `section` → 0, `dust` 0) et on recule vers `VIEW.free` ; `spin` 0,5 → 1 de « jusqu'à » (4,52) à « minute » (5,88) ; `#rpm` en zone haute (4,4 → 6,3). Tête + fraise ≈ 35 %. |
| 6,40 (coupe `topedal`) → 8,36 | « Et si ton dentiste lâche la pédale… » | Cabinet, `VIEW.pedal` : la chaussure de verre sur la pédale (`press` 1, `air` 1), `chip-pedale` (6,7) ; sur « lâche » (7,36) le pied se lève (`foot` 0, `press` 0 en 0,4 s) — **l'air ne s'éteint pas** (on ne répond pas). Pédale + chaussure ≈ 45 %. |
| 8,40 (coupe `tobur`) → 9,00 | « elle s'arrête quand ? » | Bouche, `VIEW.bur` : la fraise floue dans la cavité (`lift` 0, `spin` 0,5) ; la caméra s'arrête net, la poussière retombe : l'image « se fige ». Fraise ≈ 30 % de la hauteur. |
| 9,77 → 13,54 | « La chaleur traverse l'émail, la dentine, vers ta pulpe : ton nerf. » | Glisse vers `VIEW.section` (`section` 1) : l'onde `heat` 0 → 0,4 sur « traverse l'émail » (10,18–10,98, `chip-email` 10,63), → 0,85 sur « dentine » (11,54, `chip-dentine`), → 1 sur « pulpe » (12,50, `chip-pulpe` « Pulpe · Ton nerf ») ; `hot` → 1 sur « nerf » (13,34, punch). Les trois étiquettes restent jusqu'à 14,0. Molaire en coupe ≈ 55 %. |
| 14,06 → 15,86 | « Quelques degrés de trop, quelques secondes… » | `#gauge` entre (14,0) ; `gauge` 0,2 → 0,6 sur « degrés », → 0,78 à « secondes » ; l'horloge s'emballe (`main.js`) ; la caméra pousse vers `VIEW.pulp`. Pulpe ≈ 40 %. |
| 16,42 → 17,38 | « il peut ne pas s'en remettre. » | La pulpe signal au cœur, la jauge touche sa ligne rouge (0,8) et y reste ; aucun geste de plus (pas de clignotement). `#gauge` sort à 17,5. |
| 17,86 → 19,22 | « Son rempart sort de la roulette. » | La caméra remonte la fraise, de la cavité jusqu'à la tête (`VIEW.head`, recalée sur `lean`) : la tête pleine sur son halo, `litNozzles` 0,35 → 0,8 sur « roulette » (18,90, punch). Tête ≈ 40 %. |
| 19,22 → 20,62 | (souffle) « Alors… » | La caméra s'approche lentement de la tête (d ≈ 90) ; plus rien ne bouge que les gouttes aux buses. |

Couture de sortie : bouche, pose `VIEW.head` (d ≈ 90), état `lift` 0, `bite` 0,35, `spin` 0,5, `spray` 0,3, `heat` 1, `hot` 1, `gauge` 0,8, `section` 0, `mood` 1.

## acte2.js

20,62 (`tobench`) → 30,31 (`toprincipe`). `setAct 2` à « Alors » (20,06). Trois coupes : l'établi (20,62), la pédale (23,06), l'établi (24,62).

| Instant | Phrase | Plan, et ce que tient le sujet |
| --- | --- | --- |
| 20,06 → 21,12 | « Alors… on l'ouvre. » | `benchCut` à 20,62 de `VIEW.head` vers `VIEW.whole` (`{ ...BENCHED, air: 1, spin: 0 }`) ; `explode` 0 → 1 sur « on » (20,76, 1,2 s) ; on recule vers `VIEW.exploded`. Aucune étiquette. Tête éclatée ≈ 60 % de la hauteur du cadre utile. |
| 21,12 → 22,88 | « Pas de moteur électrique. » | Les pièces se posent ; la caméra file le long du col et du manche (`skin` 0,3) : vides, seulement des conduits ; `chip-moteur` « Moteur électrique · Aucun » sur « moteur » (22,21) → 22,95. Manche ≈ 60 % en diagonale. |
| 23,06 (coupe `topedalb`) → 24,40 | « La pédale ouvre de l'air. » | Cabinet, `VIEW.pedal` (`press` 0, `foot` 1, `air` 0) : le pied appuie sur « pédale » (23,36, `press` → 1 en 0,25 s, `chip-pedale`) ; l'air part dans le tube de « ouvre » (23,76) à la coupe (`air` 0 → 0,4, `chip-air` qui suit la tête de lumière). Pédale ≈ 45 %. |
| 24,62 (coupe `tobenchb`) → 26,88 | « Il souffle sur une petite roue : la turbine. » | Établi, `VIEW.inlet` (`explode` 1, `skin` 0,3, `air` 0,4) : la tête de l'air arrive par le col (`air` → 1 à « roue », 25,92) et frappe les augets ; la roue démarre (`turn` 0 → 2), puis `spin` 0 → 1 de « turbine » (26,40) en 0,8 s, `litRotor` 1, `chip-turbine`. Turbine ≈ 35 %. |
| 27,24 → 28,08 | « Elle tient la fraise. » | La caméra descend l'axe jusqu'au mandrin et à la fraise (éclatés plus bas) ; `litBur` 1 sur « fraise » (27,72), `chip-fraise` ; la fraise tourne avec la roue (flou). Fraise ≈ 50 % de la hauteur. |
| 28,36 → 29,76 | « Et autour… trois jets d'eau. » | On continue jusqu'à la couronne des buses vue d'en dessous (`VIEW.nozzles`) : `litNozzles` → 1 sur « trois » (29,28), `water` 1, `spray` 0 → 0,6 sur « jets » (29,52) ; `chip-buses` « Trois buses · Eau » ; punch « d'eau » (29,64). **Le cœur de l'éclaté**. Couronne ≈ 45 %. |

Couture de sortie : établi, pose `VIEW.nozzles`, état `explode` 1, `spin` 1, `air` 1, `water` 1, `spray` 0,6, `litNozzles` 1, `mood` 0. Couverture (`episode.json → cover`, provisoire) : `eclate$`, l'éclaté vu de haut (`el` 30), la turbine allumée, les buses en veille — à reprendre sur le vrai décor.

## acte2b.js

30,31 (`toprincipe`) → 43,99 (`tozero`). Trois coupes : la turbine (30,31), le profil (38,87), la pédale (42,04).

| Instant | Phrase | Plan, et ce que tient le sujet |
| --- | --- | --- |
| 30,31 (coupe) → 31,00 | « Pourquoi si vite ? » | Établi, `VIEW.rotor` (`explode` 1, `spin` 1, `air` 1, `litRotor` 1, `spray` 0) : la turbine en flou, de près, trois quarts haut. Turbine ≈ 50 %. |
| 31,48 → 33,32 | « L'air pousse une roue légère, sur billes : » | On repart du repos pour le montrer : `spin` 0 puis l'air frappe les augets sur « pousse » (31,80), `turn` 0 → 3 puis `spin` 0 → 1 jusqu'à « billes » (33,12) ; `litBearings` 1 et `chip-billes` sur « billes ». Roue + roulements ≈ 50 %. |
| 33,72 → 34,76 | « presque rien ne la freine. » | Les billes roulent sans accroc (orbite lente de 10°), la roue au flou. |
| 35,16 → 36,92 | « Plus de vingt fois le régime d'une Formule un. » | `#f1` en zone haute (35,0 → 37,2) : la barre Formule 1 courte, la barre turbine qui s'allonge sur « vingt » (35,48) ; la caméra continue d'orbiter. |
| 37,36 → 38,60 | « Mais elle n'a presque pas de force. » | Vers `VIEW.block` : le bloc d'émail monte sous la pointe (`block` 0 → 1 de 37,2 à 38,2) ; au contact sur « force » (38,44) `spin` 1 → 0,35 en 0,35 s : la roue cale presque. Punch « force ». Pointe + bloc ≈ 40 %. |
| 38,87 (coupe `repos−0,12`) → 41,16 | « L'eau attend dans son tuyau, l'air dans le sien. » | Établi, `VIEW.profile` (`explode` 0, `skin` 0, `spin` 0, `air` 0, `water` 1, `block` 0) : de profil, peau transparente ; l'eau veille immobile (`chip-eau` sur « L'eau », 38,99), l'air encre dans son conduit (`chip-air` sur « l'air », 40,48) ; la caméra suit les deux conduits du cordon jusqu'aux buses : **ils ne se rejoignent pas**. Roulette ≈ 85 % en diagonale. |
| 41,52 → 41,80 | « Et là… » | La caméra arrive sur la tête, les buses. |
| 42,04 (coupe `topedalc`) → 43,72 | « ton dentiste appuie sur la pédale. » | Cabinet, `VIEW.pedal` (`press` 0, `foot` 1, `air` 0) : le pied appuie sur « appuie » (42,84 → `press` 1 à 43,2), l'air s'élance dans le tube (`air` 0 → 0,35 jusqu'à 43,99) ; punch « pédale » (43,40). Pédale ≈ 45 %. |

Couture de sortie : cabinet, `VIEW.pedal`, état `press` 1, `foot` 1, `air` ≈ 0,35, `mood` 0.

## acte3.js

43,99 (`tozero`) → 57,53 (`toverdict`). `setAct 3` à 44,11. `mood` 1 dès la coupe, 0 sur « sauf ». Deux coupes (43,99, 48,95) ; **aucune coupe sur le contact des jets** : il se voit en entier.

| Instant | Phrase | Plan, et ce que tient le sujet |
| --- | --- | --- |
| 43,99 (coupe) → 45,16 | « La fraise mord l'émail. » | Bouche, le cadre de l'accroche (`POSE0`, `{ ...STAGED, lean: 24, air: 1, spin: 1, lift: 0,6, spray: 0,3, mist: 0, section: 0, heat: 0,1, hot: 0,1, spot: 0 }`) : sur « mord » (44,60) `lift` → 0, `bite` 0,25 → 0,45, la poussière jaillit ; `jolt` léger. Tête + couronne ≈ 45 %. |
| 45,51 → 46,44 | « Elle ralentit de moitié. » | `spin` 1 → 0,5 de « ralentit » (45,64) à « moitié » (46,08) ; `#rpm` (45,3 → 46,6) : 400 000 → 200 000. |
| 46,72 → 47,24 | « Elle frotte. » | La tache brûlante grossit à la pointe (`spot` 0 → 1 sur « frotte », 46,92), `bite` → 0,6 ; la brume n'atteint toujours pas la pointe. |
| 47,64 → 48,36 | « Ta dent chauffe. » | `heat` 0,1 → 0,9 et `hot` → 0,9 : la tache descend vers la pulpe à travers le verre ; `#gauge` (47,5 → 48,9) `gauge` 0,3 → 0,75 ; punch « chauffe » (48,04) ; poussée vers la couronne. |
| 48,95 (coupe `reponse−0,14`) → 50,24 | « Trois jets frappent la fraise. » | Plan bas sur la face basse et la pointe (`VIEW.bur` élargi, d ≈ 60, `el` −10) : les trois buses s'allument sur « Trois » (49,09, `litNozzles` 1), les jets frappent la fraise sur « frappent » (`trigger` 49,51 : `spray` 0,3 → 1 en 0,25 s), la brume explose en cône (`mist` 0 → 1, `cool` 0 → 1) ; `jolt` 0,4. Pointe + brume ≈ 50 %. |
| 50,60 → 51,76 | « L'eau avale la chaleur… » | `carry` 0 → 1 : des gouttes signal partent de la pointe, `spot` 1 → 0,3 (la tache arrachée). |
| 52,04 → 53,20 | « et l'emporte, en brume. » | Les gouttes orange s'envolent avec la brume (la caméra les suit vers le haut d'un rien), `carry` → 0, `spot` → 0, `heat` 0,9 → 0,3. |
| 53,64 → 55,92 | « En labo, la pulpe prend à peine un degré et demi. » | Glisse vers `VIEW.section` (`section` 1) : `heat` → 0, `hot` → 0,15, `#gauge` (53,5 → 56,0) `gauge` → 0,25 loin sous la ligne rouge ; `chip-labo` « Pulpe · en labo / +1,5 degré » (53,8 → 56,0). Molaire en coupe ≈ 55 %. |
| 56,28 → 56,96 | « Ton nerf est sauf. » | Sur « sauf » (56,68) `safe` 0 → 1 : la pulpe verte, puis la dent entière en veille faible ; `mood` 1 → 0 ; punch « sauf » ; la roulette continue de couper dans sa brume. |

Couture de sortie : bouche, `VIEW.section`, état `section` 1, `safe` 1, `mood` 0, `spray` 1, `mist` 1, `cool` 1, `spin` 0,5, `gauge` 0,25.

## fin.js

57,53 (`toverdict`) → 84,23. L'ordre : chute → ce qui est dû et le commentaire → like → prochain dossier → boucle. Modèle : `kit/template/src/fin.js`.

| Instant | Phrase | Plan, et ce que tient le sujet |
| --- | --- | --- |
| 57,53 (coupe) → 58,94 | « Ta dent ne craint pas la vitesse. » | Bouche, le cadre de l'accroche, figé (`section` 0, `spray` 1, `mist` 1, `cool` 0 : brume blanche, `safe` 0,4) ; `retitle` (« Ta dent craint » : « La vitesse » barrée sur « pas », 58,30) ; `D.verdict(58,30)` ; le compteur de tours de l'en-tête s'éteint sur « pas » (opacité 0,25). |
| 59,15 → 60,06 | « Elle craint la chaleur. » | « La chaleur » prend la place (59,66) ; la tache se rallume à la pointe (`spot` 0 → 0,8). |
| 60,42 → 62,94 | « Et l'eau n'est pas là que pour rincer : elle refroidit ta dent. » | Sur « refroidit » (62,22) la brume vire au vert (`cool` → 1), la tache s'éteint (`spot` → 0), `safe` → 1 ; punch « refroidit ». Le titre sort à 63,2. |
| 63,62 (coupe `tocta`) → 65,74 | « Et s'il lâche la pédale ? L'air se coupe. » | Cabinet, `VIEW.pedal` (`press` 1, `foot` 1, `air` 1) : le pied se lève sur « lâche » (64,06) ; sur « coupe » (65,46) la queue de l'air part de la pédale (`air` 1 → 1,4 jusqu'à la coupe), `chip-coupe` « Air coupé ». |
| 65,82 (coupe `torotation`) → 69,10 | « Pas la rotation : elle tourne encore une fraction de seconde, parfois plus. » | Établi, la tête éclatée (`VIEW.exploded` ou `rotor`, `air` 1,4 → 2 : plus d'air aux augets) : la turbine tourne encore et ralentit — `spin` 1 → 0 sur ≈ 2,6 s (`power2.out`, longue traîne floue), `turn` prend la main pour les derniers tours lents ; `chip-encore` « Elle tourne encore » sur « encore » (67,26) → 69,2 ; le compteur de tours décroît (il revient à l'opacité 1). Pas d'arrêt net. |
| 69,28 (`toduel`) → 72,70 | « En commentaire : son sifflement te glace… ou te laisse froid ? » | `duelCall` (A « Me glace » sur « glace » 71,34, ton signal ; B « Me laisse froid » sur « froid » 72,54, veille) jusqu'à `tolike` − 0,3 ; dessous, la tête entière qui tourne lentement sur l'établi (`explode` → 0). |
| 73,36 (coupe `tolike`) → 75,64 | « Like : pour ton ami qui a peur du dentiste. » | Cabinet, `VIEW.chair` : toi détendu (`calm` 1), le dentiste, la roulette dans sa brume verte (`spray` 1, `mist` 1, `cool` 1, `spin` 0,5) ; `likeCall` ; `chip-toi`, `chip-dentiste`. Une orbite lente continue jusqu'à 81,96. Fauteuil ≈ 70 %. |
| 75,97 → 81,48 | « Abonne-toi : prochain dossier, un avion remplit environ six tonnes d'eau en douze secondes… sans jamais s'arrêter. » | `nextFile` (titre caviardé, « Six tonnes d'eau en douze secondes », rails de 76,2 à 81,6) ; l'orbite continue. Plus rien du sujet ne revient. |
| 81,96 (coupe `toloop`) → 84,23 | « Toujours de l'eau, parce que… » | Bouche, la brume en gros plan qui s'ouvre sur la macro ; `D.loop({ at: 81,96, rewindAt: 82,96 })` : `POSE0` et `FIRST`. |

## Les candidates de la première image

Fichier prêt pour `look` : `.cache/planches/055/image0.json` (les quatre, état compris). Notées sur bouchons (six points de `docs/recette-agents.md` : 1 événement en cours · 2 perspective basse · 3 menace derrière · 4 forme reconnue, 40 % · 5 système petit mais lisible · 6 bouge par son sujet) ; à rejuger sur les vrais décors habillés. Toutes : la fraise mord, poussière, gouttes qui naissent aux buses (`spray` 0,3), pulpe qui rougit (`hot` 0,2), `mood` 1. Limite commune : la fraise sort de 9,5 cm, la tête est haute — à cette distance son haut monte sous l'ombre de l'en-tête.

- **A · À la gencive** — contre-plongée côté joue, la couronne de verre en bas, la tête vue par en dessous, ses trois buses vertes au-dessus de la morsure. 1 ✓ · 2 ✓ · 3 ½ (la pulpe rouge au cœur de la dent, sous le sujet) · 4 ½ (tête ≈ 35 %) · 5 ✓ · 6 ✓. **5/6.**
  `{ "at": 0.02, "pose": { "tx": 2.2, "ty": 13, "tz": 1.4, "d": 70, "az": -24, "el": -18, "fov": 46, "shift": 60, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": { "lean": 0 } }`
- **B · Dans la coupe** — la molaire déjà ouverte, l'onde orange entre la pointe et la pulpe rouge : « ton nerf chauffe » à la lettre ; on perd la glissade dans la coupe sur « pas » (et `FIRST.section` passerait à 1). 1 ✓ · 2 ½ · 3 ✓ · 4 ✓ (une dent coupée en deux, vue de l'intérieur) · 5 ✓ · 6 ✓. **5,5/6.**
  `{ "at": 0.02, "pose": { "tx": 1.5, "ty": 10, "tz": 0, "d": 84, "az": -16, "el": -4, "fov": 44, "shift": 80, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": { "lean": 0, "section": 1, "heat": 0.55, "hot": 0.6 } }`
- **C · Le long de l'arcade** — de l'avant de la bouche, bas : la rangée de dents qui file vers le fond (point de fuite), la roulette qui mord la molaire, son col qui vient vers l'objectif. 1 ✓ · 2 ✓ · 3 ½ · 4 ½ (le col masque le haut) · 5 ✓ · 6 ✓. **5/6.**
  `{ "at": 0.02, "pose": { "tx": 2.5, "ty": 13, "tz": 0, "d": 70, "az": -96, "el": -10, "fov": 50, "shift": 60, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": { "lean": 0 } }`
- **D · Penchée** (`POSE0` provisoire) — la roulette inclinée par le poignet (`lean` 24) : diagonale, la tête en haut à droite et la couronne au centre tiennent toutes deux dans la bande du sujet ; la face basse et ses buses face à nous. 1 ✓ · 2 ✓ · 3 ½ · 4 ✓ · 5 ✓ · 6 ✓. **5,5/6.**
  `{ "at": 0.02, "pose": { "tx": 4.5, "ty": 10, "tz": 1.4, "d": 76, "az": -28, "el": -14, "fov": 46, "shift": 150, "side": -40, "roll": 0, "drift": 0, "dof": 0 }, "state": { "lean": 24 } }`

Pour le point 3, sur le vrai décor : un `mood` 1 franc réchauffe le fond derrière la tête ; la pulpe signal doit se lire à 270 px au travers de l'émail.
