# 054 · Démolition — le plan des actes

Voix réelle, 90,8 s (instants lus dans `gen/episode.data.js` le 20/11). Contrat : `world.js` (`FIRST`, `POSE0`, `VIEW`, `BENCHED`, `STAGED`), `main.js` (l'en-tête), `index.html` (30 étiquettes, toutes à monter : une étiquette non montée reste cachée). Décors : `docs/054-decors.md`. Cinq fichiers en parallèle : `acte1.js` (0 → 21,64), `acte2.js` (21,64 → 38,76, l'établi), `acte2b.js` (38,76 → 48,72, la tour), `acte3.js` (48,72 → 61,61), `fin.js` (61,61 → 90,8). Les squelettes construisent ; chaque agent réécrit le sien en entier.

## Ce qui vaut pour tous

- **Repères** (`episode.json` → `cues`) : choc 1,60 · tostand 4,23 · toscene 11,26 · toopen 21,64 · tobench 22,38 · explode 22,52 · totower 38,76 · tozero 48,72 · count0 51,28 (« Zéro ») · launch 52,60 · trigger 54,43 · toverdict 61,61 · verdict 63,74 · mois 65,46 · tocta 68,73 · duelA 77,58 · duelB 78,66 · toloop 88,51 · rewind 89,56. Tout autre instant s'écrit `beat:mot` dans `D.times` (vérifié sur la table : aucun mot de ce plan n'a d'homonyme dans son beat).
- **La grille de rétention** : image 0 sans texte, le sujet bouge dès l'image 1 (la tour qui descend, les flashs qui montent : c'est le sujet, pas la caméra) ; de 10 à 25 s, un changement toutes les 2 à 3 s (la scène de l'acte 1 est la cible n° 1 : barrage → cercle → habitants → horloge → la façade → les voisins), aucune plage lente de 2 s ; portes d'acte en coupe franche ; la fin, `duelCall` — le film ne répond jamais à la place du spectateur.
- **Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe ni sur l'image 0) : « plie » 1,60 · « basculer » 10,20 · « voisins » 20,62 · « poteau » 30,85 · « poids » 38,20 · « tôt » 48,32 · « Zéro » 51,28 · « cèdent » 54,48 · « voisins » 60,76 · « pas » 63,74 · « pars » 78,66. `D.captionStyle({ hit: 0.25 })` une fois (acte 1).
- **« Alors… on l'ouvre. »** seul dans son plan : coupe à `toopen` (21,64) sur le pied de la tour, plongée vers le poteau-héros pendant « Alors… » (21,74–22,08, quasi-silence : `hush`), `benchCut` à `tobench` (22,38) sur le même cadre, l'éclaté **sur « on »** (22,52). Rien d'autre ne se dit ni ne s'affiche dans ce plan.
- **La boucle** : la dernière image est `POSE0` + `FIRST` (`D.loop` à `toloop`, `rewindAt` = `rewind`), la queue « En attendant, regarde bien… » retombe sur « Devant toi ». Tirer la première et la dernière image côte à côte.
- **L'en-tête** (main.js, ne pas le doubler par une étiquette) : l'heure à Loos (11:30:01 → sur l'accroche ; 11:29:20 → au retour « debout » ; tenue sur l'établi ; 11:29:57,4 à `tozero` ; 11:30:00 sur « Zéro » ; puis la chute) ; sur la chute, le calendrier qui remonte les mois ; « Niveaux tirés n/10 » suit `fire`.
- **Couleurs** : `mood` 1 (signal) à l'acte 1 et à l'acte 3 jusqu'à « voisins » (60,76) ; 0 sur l'établi, la tour aux rayons X (acte 2b) et la fin. Tenu franc : 0 ou 1, la bascule se fait sur une coupe ou sur le mot.
- **Ce qui ne s'affiche jamais** : un délai en millisecondes (« quelques millièmes de seconde » s'écrit sans chiffre), un numéro de niveau ou d'ordre, un nombre de charges, une masse par charge, une sirène ou un haut-parleur, un nombre d'évacués. Unités en toutes lettres dans les étiquettes (« 95 MÈTRES », « 800 KILOS », « 19 000 TONNES »).
- **Anti-parasites** : la tête de la ligne (`run`, `climb`) en traînée quand elle file ; le cercle de 200 m (un trait sur 1 250 m) ne se traverse pas vite en rasant ; la caméra ne traverse ni la tour pleine (les poteaux) ni une figure de verre ; la poussière n'est jamais un voile sur tout le cadre ; ce que frôle la caméra est invisible, pas éteint ; un mouvement de plus d'un quart de tour en une seconde est une coupe ; le moment fort (la tour qui descend, 56,4–59,4) se voit en entier, sans coupe dessus (la caméra encaisse : `jolt` 0,9 quand le haut touche le tas).
- **Étiquettes** (`index.html`) : montées par `D.chip`, une seule à la fois en zone haute (436–790) pendant un mouvement (`chip(id, null, 96, 470, …)`) ; chaque élément du cadre que la voix nomme porte la sienne (exigence de Merwan, 15/11) ; elles ont fini de sortir avant la coupe suivante.
- **Ce que l'image ne tient pas** (`voir` du scénariste) : le haut-parleur et « l'onde sonore » de `zero` (retirés par la contre-vérification : aucun signal à Loos) ; la roulette de dentiste en 3D de `abo` (le panneau `#next` seul) ; les étages « numérotés 1, 2, 3 » et l'écart « affiché en millièmes » de `comment` (le compteur de l'en-tête et l'étiquette sans chiffre les remplacent) ; le câble de 200 m suivi sur `eclate` (l'établi le montre en court ; le vrai câble court à l'acte 3, sur « lance la séquence »).

## acte1.js

01 MENACE, de 0 à `toopen` (21,64). Part de `POSE0` et `FIRST` sans coupe. Deux coupes au plus avant la scène. Mood 1.

| Instants | Ce que dit la voix | Ce qui se passe à l'image | Part du cadre |
| --- | --- | --- | --- |
| 0 → 1,60 | « Devant toi, la tour… » | `POSE0` : la tour descend déjà — `fire` 0,3 → 0,6, la base plie (`fall` 0,06 → 0,15), la poussière sort ; la caméra encaisse à peine | tour ≈ 40-45 % de la largeur, la base vers y 1 000-1 100 |
| 1,60 → 2,31 | « plie » | punch ; les trois niveaux bas plient vers l'intérieur, `fire` → 1 (la rangée du haut) | idem |
| 2,31 → 3,88 | « Elle tombe… sur elle-même » | `fall` → 0,6 : le haut s'enfonce droit dans sa base sur « elle-même » (3,48), la poussière gonfle, les voisins debout de chaque côté | idem |
| 3,88 → 4,35 | (souffle) | `tostand` 4,23 : le temps remonte (`fall`, `fire`, `dust` → 0 en 0,3 s, ou coupe sèche) vers `VIEW.stand`, `STAGED` + `charges` 1 | la tour entière ≈ 30 % |
| 4,35 → 5,24 | « 95 mètres » | `cote` 0 → 1 (le trait monte avec le mot), `chip-95` sur `A.cote` | |
| 5,43 → 6,68 | « 800 kilos d'explosif… » | `crate` 1 au pied, `chip-800` (signal) ; les charges en points signal battent une fois | la caisse ≥ 30 px |
| 7,04 → 8,68 | « et ce n'est pas l'explosif qui la fait tomber » | la caméra monte le long de la tour (le poids, pas la caisse) ; `chip-800` sort | |
| 9,30 → 10,60 | « Mais qu'est-ce qui l'empêche de basculer ? » | sur « basculer » (10,20) : `ghost` 0 → 1, la tour fantôme se couche vers le voisin de droite ; `chip-bascule` ; le fantôme s'efface avant 11,2 | tour + voisin de droite dans le cadre |
| 11,26 | — | coupe `VIEW.barrier` (`STAGED`) | |
| 11,38 → 12,66 | « Toi, derrière le barrage » | `chip-toi` (11,38), `chip-barrage` (11,86) ; les barrières au premier plan, les policiers | barrière + toi ≈ 50 % du bas |
| 13,03 → 13,62 | « 200 mètres » | la caméra monte (`D.path`) vers `VIEW.circle`, `perimeter` 0 → 1 depuis ta ligne de regard, `chip-200` | le cercle entier |
| 14,06 → 15,46 | « Des centaines d'habitants sont partis » | les habitants à la limite du cercle (`chip-habitants`) | |
| 15,90 → 16,66 | « Le chrono défile » | l'horloge de l'en-tête (elle court depuis 4,5 s) : `D.blip("#hud-clock", …)` ou rien d'autre — pas d'étiquette | |
| 17,22 → 18,66 | « En face, 28 étages » | `VIEW.front` : on longe la façade vers le haut, `chip-tour` (28 étages) | façade ≈ 70 % de la hauteur |
| 18,70 → 19,62 | « doivent descendre droit… » | la caméra redescend le long de la façade, droite | |
| 20,10 → 20,90 | « sans toucher les voisins » | punch « voisins » (20,62) ; le cadre s'ouvre sur l'écart avec le voisin de droite, `chip-voisins` | tour + voisin ≈ 60 % |
| 20,90 → 21,64 | (souffle) | on finit serré sur le pied de la tour (`VIEW.base`) ; l'acte rend la main à 21,64, toutes les étiquettes sorties | |

Couture de sortie : site, `STAGED`, mood 1, pose ≈ `VIEW.base`.

## acte2.js

02 AUTOPSIE, l'établi, de `toopen` (21,64) à `totower` (38,76). Mood 0 dès « Alors ». `setAct(tl, 2, t.toopen)`.

| Instants | Ce que dit la voix | Ce qui se passe à l'image | Part du cadre |
| --- | --- | --- | --- |
| 21,64 | — | coupe `VIEW.base` (site, `STAGED`, `mood` 0, `litColumn` 0,5) | le pied de la tour |
| 21,74 → 22,38 | « Alors… » | plongée vers le poteau-héros (même cadre que `VIEW.column` vu dans le site) | le poteau ≈ 25 % de la largeur |
| 22,38 | — | `benchCut(D, { at: t.tobench, set: SET.BENCH, view: VIEW.base, origin: HERO.at, state: BENCHED })` : le même cadre, seul ce qui entoure change | |
| 22,52 → 23,90 | « on l'ouvre » | `explode` 0 → 1 SUR « on » ; recul vers `VIEW.exploded` (`fromD`) | une colonne verticale ≈ 60 % de la hauteur |
| 23,98 → 24,72 | « Depuis l'exploseur » | `VIEW.boxClose` (CLOSE), `litBox`, `chip-exploseur` | l'exploseur ≈ 35 % |
| 24,96 → 26,08 | « des lignes de tir courent » | `run` 0 → 0,8 : la tête court sur la ligne au sol, la caméra la suit (`D.path`) ; `chip-ligne` | |
| 26,08 → 26,72 | « jusqu'aux charges » | `run` → 1 : les trois fils veille jusqu'aux détonateurs ; `litCharge`, `chip-charge` | |
| 27,16 → 28,96 | « Chacune est logée au fond d'un trou de mine » | `VIEW.holeClose` (CLOSE) : la charge au fond de son trou (le tiers avant du poteau en verre), `litHole`, `chip-trou` sur « trou » 28,48 | la bouche ≈ 25 % |
| 29,28 → 31,52 | « Et ce trou… est percé dans un poteau porteur » | recul sans lâcher le trou (`shift`), `explode` → 0 ; sur « poteau » (30,85) punch + `chip-poteau` ; sur « porteur » `load` 0 → 1 (le fantôme des étages, les flèches) ; arrivée `VIEW.carry` | le poteau ≈ 15 % de la largeur, toute la hauteur |
| 32,25 → 33,40 | « Alors, qui la fait tomber ? » | tenue sur `carry`, orbite lente | |
| 33,88 → 35,40 | « L'explosif ne pousse pas la tour » | gros plan sur la tranche (pose `slice`, CLOSE) | la tranche ≈ 40 % |
| 35,69 → 36,84 | « il lui retire ses appuis » | `shear` 0 → 1 : le cœur blanc à trois bouches (35,9), la tranche part en fragments ; `chip-appuis` (signal) | |
| 37,28 → 38,36 | « Le reste, c'est son poids » | recul `carry`, `sag` 0 → 1 en `power2.in` (le haut tombe dans le vide), les flèches ; punch « poids », `chip-poids` | |

Couture de sortie : établi, `explode` 0, `load` 1, `shear` 1, `sag` 1 ; à 38,76 l'acte 2b coupe. Proposer la couverture (repère, pose `el` ≥ 28, état où tout le système est éclairé et quelque chose luit).

## acte2b.js

02 AUTOPSIE, la tour, de `totower` (38,76) à `tozero` (48,72). Mood 0 (veille : le système), sauf `early`.

| Instants | Ce que dit la voix | Ce qui se passe à l'image | Part du cadre |
| --- | --- | --- | --- |
| 38,76 | — | coupe `VIEW.crate` (`STAGED`, `mood` 0, `crate` 1, sans barrière ni foule) | |
| 38,88 → 40,12 | « 800 kilos d'explosif… » | la caisse au premier plan, `chip-crate` | la caisse ≥ 40 px, la tour derrière |
| 40,44 → 41,56 | « pour 19 000 tonnes » | la caméra monte le long de toute la tour au-dessus de la caisse, `chip-tonnes` sur `A.top` | la tour ≈ 35 % |
| 41,96 → 42,84 | « 10 niveaux sont minés » | `VIEW.xray` : `mined` 0 → 1 niveau après niveau, `charges` 1 (veille), `chip-niveaux` | la tour ≈ 35 %, sa hauteur entière |
| 43,20 → 44,36 | « Les détonateurs à retard » | coupe brève sur l'établi : le détonateur et son anneau (`BENCHED`, `delays` 1, `litDet`), `chip-detonateur` | le détonateur ≈ 30 % |
| 44,40 → 45,08 | « règlent l'ordre » | retour à la tour (`xray`), les dix anneaux s'allument (`delays` 0 → 1), `chip-retard` | |
| 45,43 → 46,76 | « chaque charge attend son tour » | la caméra glisse le long des anneaux vers le haut | |
| 47,16 → 48,44 | « Et si un seul part trop tôt ? » | `VIEW.early` ; sur « tôt » (48,32) `early` 1 (un battement lent, signal), punch, `chip-tot` ; tout se fige (`drift` 0) | le niveau du haut et son anneau ≈ 50 % |

Couture de sortie : site, `mined` 1, `delays` 1, `early` 1 ; tout sorti à 48,72.

## acte3.js

03 RÉPONSE, de `tozero` (48,72) à `toverdict` (61,61). En coupes jusqu'à « Plus rien ne la porte », puis le moment fort sans coupe. Mood 1 jusqu'à « voisins » (60,76).

| Instants | Ce que dit la voix | Ce qui se passe à l'image | Part du cadre |
| --- | --- | --- | --- |
| 48,72 | — | coupe sur le trottoir d'en face (pose de la première image, la tour debout, `STAGED`) | tour ≈ 40 % |
| 48,84 → 50,04 | « Onze heures trente, à Loos » | l'heure de l'en-tête : 11:29:57 → | |
| 50,31 → 50,92 | « Tout est bouclé » | `perimeter` se referme, le barrage, la police ; personne dans le cercle | |
| 51,28 | « Zéro » | 11:30:00, punch ; coupe à ≈ 51,9 sur `VIEW.post` | |
| 51,99 → 52,52 | « L'exploseur » | l'exploseur sur la table, `litBox`, `chip-boitier` | l'exploseur ≈ 30 % |
| 52,60 → 53,40 | « lance la séquence » | `run` 0 → 1 : la tête quitte l'exploseur et court sur le câble ; `VIEW.cableRun` la suit (une coupe ou un `path`) jusqu'au pied de la tour ; `climb` 0 → 1 (53,4 → 54,2) | |
| 54,05 → 54,72 | « Les appuis cèdent » | `VIEW.fall` ; `fire` part à `trigger` (54,43) : la rangée du bas flashe ; punch « cèdent », `chip-cedent` | tour ≈ 40 % |
| 54,96 → 55,92 | « niveau après niveau » | `fire` → 1 en montant (54,43 → 56,3) | |
| 56,36 → 57,28 | « Plus rien ne la porte » | `fall` 0 → 0,2 : la base cède | |
| 57,52 → 58,48 | « elle descend sur place » | `fall` → 0,85, droite dans son emprise, la poussière gonfle ; aucune coupe ; `jolt` 0,9 quand le haut touche | |
| 58,84 → 59,44 | « Quelques secondes » | `fall` → 1, le tas ; `chip-surplace` | |
| 59,80 → 61,04 | « Et pas un mur chez les voisins » | recul `VIEW.wide` ; sur « voisins » (60,76) `safe` 1, `mood` 0, punch, `chip-intacts` | tas + deux voisins ≈ 70 % de la largeur |

Couture de sortie : site, `fall` 1, `fire` 1, `dust` ≈ 0,8, `safe` 1, mood 0.

## fin.js

Chute → ce qui est dû et le commentaire → like → prochain dossier → boucle (de 61,61 à 90,8).

| Instants | Ce que dit la voix | Ce qui se passe à l'image | Part du cadre |
| --- | --- | --- | --- |
| 61,61 → 62,46 | « Voilà son secret » | coupe : le tas ; `retitle` (« Quelques secondes ») ; le temps remonte : `fall` 1 → 0, `dust` → 0 (62,0 → 63,3) | la tour ≈ 35 % |
| 62,75 → 64,54 | « la démolition ne dure pas quelques secondes » | sur « pas » (63,74) le titre est barré, `D.verdict` | |
| 64,82 → 65,66 | « Elle dure des mois » | sur « mois » le titre devient « Des mois » ; l'en-tête feuillette les mois à rebours | |
| 66,06 → 66,78 | « on vide la tour » | `gut` 0 → 1, `chip-videe` ; caméra sur les niveaux bas | façade basse ≈ 60 % |
| 67,02 → 67,98 | « on affaiblit ses murs » | `weaken` 0 → 1 (pans de voile signal qui sortent), `chip-murs` | |
| 68,73 → 69,90 | « Et ce qui l'empêche de basculer ? » | coupe `VIEW.fall`, tour debout ; le fantôme rebascule à moitié et s'efface | |
| 70,30 → 71,02 | « Le plan de tir » | `mined` 1, `delays` 1, `chip-plan` (veille) | |
| 71,42 → 73,10 | « Des appuis retirés niveau par niveau » | `fire` 0 → 1 au ralenti, `fall` → 0,3 ; le compteur de l'en-tête monte | |
| 73,42 → 75,18 | « à quelques millièmes de seconde d'écart » | `chip-ms` (sans chiffre) | |
| 75,30 → 78,78 | « En commentaire : le jour du tir, tu regardes… ou tu pars ? » | coupe `VIEW.barrier` (toi, les habitants, la tour au fond) ; `duelCall` de 75,5 à 79,55, A sur `duelA`, B sur `duelB`, aucun des deux en veille | |
| 79,85 → 82,04 | « Like : pour ton pote qui croit que l'explosif fait tout » | `VIEW.pile` : le tas, la poussière qui retombe sur le barrage ; `likeCall` (« n potes ») | |
| 82,44 → 88,04 | « Abonne-toi : prochain dossier… 400 000 tours par minute » | orbite lente continue autour du tas et des voisins ; `nextFile` (titre caviardé, le fait sur « prochain » + 0,7), chevrons | |
| 88,51 → 90,8 | « En attendant, regarde bien… » | coupe sur `POSE0`, `STAGED` ; `D.loop` : l'état glisse vers `FIRST` à `rewind` (89,56) | = image 0 |

## Les candidates de la première image

Planche sur bouchons : `.cache/planches/054/architecte/p2.jpg` (à refaire sur les vrais décors, état `FIRST`, à 0,02 et 0,5 s). Notes sur les six points (événement en cours · perspective basse · menace derrière le sujet · forme reconnue à 40 %, vue d'où on ne la voit jamais · système déjà là · bouge par son sujet).

**A · Le barrage** (le `voir` du scénariste) — derrière la barrière, à hauteur d'œil, la tour qui descend plein cadre, sa base vers y 1 000. ✓ événement · ½ basse (hauteur d'œil) · ½ menace (la tour est la menace, rien derrière elle) · ½ forme (40 %, mais vue comme d'habitude) · ½ système (les flashs ; le câble à 200 m ne se lit pas) · ✓ bouge. **≈ 4**.
`{ "at": 0.02, "label": "A barrage", "pose": { "tx": 0, "ty": 4200, "tz": 0, "d": 21000, "az": -4, "el": -11, "fov": 34, "shift": 480, "side": 0, "roll": 0, "drift": 0, "dof": 0 } }`

**B · Au pied** — à 40 m de la façade, au ras du sol, grand angle vers le haut : le câble de tir au premier plan file vers la base qui plie, toute la masse au-dessus descend vers l'objectif. ✓ événement · ✓ basse · ✓ menace (le haut qui vient) · ✓ forme vue d'où on ne la voit jamais · ✓ système (le câble veille, les flashs à portée) · ✓ bouge (flashs, pli, poussière qui roule vers nous). **≈ 6** — mais « Devant toi » se dit sans toi à l'image, et la boucle doit revenir ici.
`{ "at": 0.02, "label": "B au pied", "pose": { "tx": -700, "ty": 3000, "tz": 800, "d": 5600, "az": -16, "el": -30, "fov": 54, "shift": 330, "side": 0, "roll": 0, "drift": 0, "dof": 0 } }`

**C · Entre la tour et le voisin** — dans l'écart de 25 m, en contre-plongée, l'angle de la tour qui descend et le mur du voisin de droite au premier plan : la menace (le toucher) est dans le cadre. ✓ événement · ✓ basse · ✓ menace · ✓ forme (un angle de tour, vu d'où personne ne se tient) · ½ système (flashs ; pas de câble) · ✓ bouge. **≈ 5,5** ; il prépare « sans toucher les voisins ».
`{ "at": 0.02, "label": "C entre voisins", "pose": { "tx": 1300, "ty": 3200, "tz": 800, "d": 6200, "az": 24, "el": -24, "fov": 50, "shift": 300, "side": 60, "roll": 0, "drift": 0, "dof": 0 } }`

**D · Ton épaule** — derrière toi au barrage, ta tête de verre en bas à gauche, la tour qui descend devant : « Devant toi » au pied de la lettre. ✓ événement · ½ basse · ✓ menace derrière le sujet (toi au premier plan, la tour derrière) · ½ forme (une silhouette et une tour) · ½ système · ✓ bouge. **≈ 4,5** — toi est un mannequin de près : jamais plus gros que sur la planche.
`{ "at": 0.02, "label": "D ton epaule", "pose": { "tx": 0, "ty": 4200, "tz": 0, "d": 21050, "az": 1.4, "el": -10.9, "fov": 34, "shift": 420, "side": -40, "roll": 0, "drift": 0, "dof": 0 } }`

Les quatre partent de l'état `FIRST` (`fall` 0,06, `fire` 0,3, `dust` 0,15, `climb` 1, `run` 1, `mood` 1). Celle qui est choisie va dans `POSE0` (et, si besoin, son état dans `FIRST`) avant le montage ; l'acte 3 (48,72) et la boucle (88,51) reviennent à elle.
