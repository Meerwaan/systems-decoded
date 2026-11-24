# CR03 · acte2c.js — journal de l'acte (t6 → issue, `tot6` 71,89 → `todefaut` 97,84)

Agent `acte`, 13/11. Lu : recette-agents, recette-actes, regles-image, recette-compte-a-rebours, CR03-actes-maj, CR03-actes (haut + ma section + voisines), world.js, main.js, plan.js (constantes), index.html (étiquettes), journaux concorde / piste / état, API direct.js (cut, path, punch) et feutre.

## Ce qui est monté (quatre coupes, un `path` chacune ; l'avion VOLE tout l'acte)
- **Le vol** : `run` = 21 500 à `tot6` + 484 unités/s (≈ 97 m/s ≈ 200 kt, la vitesse du BEA) ; il passe l'abscisse de l'hôtel juste après la coupe d'`issue`. Caméra et lumière (`fx fy fz`) le suivent : clés de `path` calculées à l'instant de chaque clé (`onPlane`), lumière en `st` linéaire. `aimW` = un décalage MONDE depuis l'origine de l'avion (les visées en local basculent avec le tangage).
- **1 · t6, 16:43:56** — le train gauche, de devant et dessous, sur le ciel noir (d 260 → 225, az −52 → −38) ; « rentrer » : `gear` 1 → 0,94, retombe sur « Il » ; « ne rentre pas » : `culprit` 5, `fault` 1, cercle `feutre-train` sur `A.gearLeft`, punch « pas ». « Ton Concorde reste à 60 mètres » : recul SANS coupe jusqu'au profil gauche (d 1 900, az 6, el 2), l'avion plat au-dessus des champs, le train rouge sorti ; `chip-alt`.
- **2 · t7, 16:44:00** — de haut derrière (d 5 200, el 32) : l'avion petit et son OMBRE sur les champs (l'altitude se lit), son sillage ambre `traj` tracé de la piste jusque sous lui puis qui le suit ; « alarme » : la caméra descend (d 3 000 → 1 500, el 19 → 9) jusqu'au ras des toits de Gonesse ; « Le Bourget, Le Bourget » : az 106 → 112, les feux de Le Bourget droit devant, `bourget` 1 puis pulsation 1,25 ; punch `bourget1`.
- **3 · t8, 16:44:29** — trois quarts arrière (d 1 150 → 1 020, az 60 → 43), les toits sous lui ; `effondre` : `n3`, `n4`, `n1` → 0 à 0,2 s d'écart (BEA : 3 et 4 normaux jusqu'à 14:44:29,5 TU), punch ; « commandes » : `bank` 10 → 25 ; « penche » : → 100 ; « tombe » : `alt` 280 → 60 et `pitch` −20 en 0,55 s, punch ; la dernière clé lève les yeux (+170) : il sort PAR LE BAS ≈ 30 m au-dessus des toits, le sol sous lui jamais dans le cadre (calcul : centre hors cadre vers 91,0 s, coupe à 91,37). Aucune image du crash.
- **4 · issue, 16:44:31** — la piste vide (`VIEW.vide`), lumière recentrée sur la lamelle (`fs` 70, 40 devant elle : sinon le premier plan est noir), `soot` 0 → 1 en 2,2 s ; `chip-bilan` ; punch « 113 » ; « Deux minutes pile après le top » : la caméra baisse les yeux sur la lamelle (d 26 → 21, `dof`), rouge sur « top » (`culprit` 1, `fault` 1).

## Couture rendue
Piste vide, `alt` −100, `soot` 1, `culprit` 1, `fault` 1, lumière sur la lamelle (`fs` 22) ; acte3 coupe sur la baie, tout à 0.

## Planches (`.cache/planches/CR03/acte2c/`, 26 images lues : b1 8, b2 8, b3 8, b4 2)
- b1 : train trop près (fouillis aile + feu), profil trop haut sous `chip-alt`, carte de 26 000 illisible (champs ambre plats, l'avion 9 px), « Le Bourget » avion coupé au bord droit. Tout refait.
- b2/b3 : profil d 1 900 bon (avion sous l'étiquette, sol, traînée de feu) ; t7 refait en plongée derrière l'avion (son ombre lit l'altitude) ; chute trop serrée (aile hors cadre) → d × 1,3 ; piste vide trop sombre.
- b4 : chute d 1 040 : tout l'avion, incliné, le feu, les toits — bon. Piste vide relit : bitume ambre, la lamelle au premier plan.

## Un cran en dessous (dit franchement)
- **72–75,5 (t6, le train)** : lisible (jambes, roues, cercle rouge), mais chargé : l'intrados et ses traits d'élevons en diagonale, la traînée de feu rouge derrière. Dernier réglage (d 260) non revu.
- **79–81 (t7)** : pas de vraie « carte » (la vue de 26 000 ne se lisait pas) ; « trop près du sol » se lit par la descente et l'ombre, pas plus. Le Bourget allumé ne fait qu'un trait clair sur l'horizon ; dernière clé (az 112, d 1 700) non revue.
- **91,0–91,37** : le ciel vide ne dure que ≈ 0,3 s (la voix ne laisse que 0,87 s entre « tombe » et la coupe) ; sortie par le bas calculée, pas vue.
- **92–96 (piste vide)** : la suie ne se lit pas (bande noire sur bitume sombre, vue rasante). La lamelle rouge sur « top » se lit bien.
- Les moteurs qui s'éteignent (« s'effondre ») : les tuyères sont cachées par la traînée de feu dans ce cadre arrière.

## La coupe des deux moteurs (`cutaway`)
Pas montée ici : elle est dans acte2b (t5). Mon acte coupe à `cutaway` 0.

## Sons (pour le monteur-son ; je n'en écris aucun)
- 71,89 coupe sur le train (vent, moteur au loin) · 74,4 le train qui retombe (claquement sourd, juste avant « Il ») · 75,46 cercle rouge / punch « pas ».
- 78,94 coupe vers le haut (souffle) · 80,5 → 82 la descente au ras des toits (montée de souffle) · 83,30 et 83,99 les feux de Le Bourget qui s'allument (sur des mots : à décaler dans le souffle).
- 84,62 coupe arrière · 86,29 → 86,9 trois moteurs qui s'éteignent l'un après l'autre (chute de régime) · 89,26 → 90,46 le roulis · 90,50 la chute (sifflement qui s'éteint) puis 91,37 coupe sur un silence (piste vide).
- 94,72 « 113 » (étiquette) · 97,12 la lamelle qui rougit.

## À changer ailleurs
Rien.

## Retouche du 13/11 (agent `retoucheur`, 12 images lues ; planches `.cache/planches/CR03/acte2c-retouche/`)
- **Heurté 90,7 (16,1)** → le roulis `bank` 25 → 100 passe de `power2.in` 1,2 s (≈ 190°/s à la fin) à `sine.inOut` jusqu'à `tombe` + 0,3 ; la chute `alt` 280 → 40, `pitch` −20 passe de `power2.in` 0,55 s (≈ 1 200 unités/s) à `power1.in` de `tombe` − 0,1 jusqu'à `toissue` − 0,02 ; la caméra lève les yeux dès `tombe` (clé `aimW` +70, `shift` 25) puis +200 à la coupe. Vérifié à 90,67 / 90,70 / 90,733 (trois images en continuité) et 91,2 (l'avion sorti par le bas, toits seuls, sol sous lui hors cadre). Punch « tombe » gardé.
- **81 « trop », avion petit** → path du t7 resserré à angles constants (clés `alarme` d 2 000, nouvelle clé `t7:sol` d 1 000 el 9, fin d 1 150 ; visées `aimW` × 0,67) : l'avion ≈ 1,5 × plus grand, centré, les toits de Gonesse au fond. Vérifié à 81. Un premier essai plus bas (d 1 050, visées inchangées) mettait l'avion au bord gauche sous l'horloge : abandonné.
- **Le bâton noir à boule à 81 : PAS corrigé.** Il reste (bas du cadre). Ce n'est ni `traj`, ni `chunk`, ni `leak`/`fire`, ni `gear`, ni `burst`/`tear` (variantes d'état chiffrées, zone inchangée) ; `fs` le change → probablement une OMBRE portée (avion ou lumière du plateau). À trancher par l'agent du décor `piste.js` / `concorde.js`.
- **92–96 suie illisible, lamelle minuscule : PAS corrigé, revenu à `VIEW.vide`.** Essai d'une vue rapprochée (d 75, el 10, derrière la lamelle) : flaque ambre floue, taches de suie sans forme, lamelle invisible — pire. La suie n'existe que là où le halo `fs` 70 éclaire ; une vue qui la lit demande un réglage du décor.

## À changer ailleurs
- `src/piste.js` (« issue: the soot ») : la suie doit se lire hors du halo — plus sombre et plus nette que le bitume en vue rasante (bord net, `w` 46 → ≈ 70), puis `VIEW.vide` relevé à el ≈ 2.
- Décor (`piste.js` ombres ou `concorde.js`) : identifier le bâton noir à boule au bas du cadre à 81 s (`npm run look -- CR03 --at 81`), varier `fs` et l'ombre portée.

## Reprise du 15/11 (agent `acte`, planches `.cache/planches/CR03/acte2c-reprise/` b1–b5)
Consigne : sujet GRAND (barre CR04), plus de mur ocre à 78–90 s ni de pièce minuscule, instants de la voix gardés (`voPartiel` non touché). Fichier réécrit ; mêmes repères, même vitesse (`run` 21 500 à `tot6` + 484/s), même état `AIR` à chaque coupe.
- **1 · t6 (71,89 → 78,94)** : le train gauche en gros plan, d 128 → 106, az −48 → −32, el −7 (`dof`), fs 130 : jambes, bogie, roues, intrados, feu derrière — ≈ 60 % du cadre. « rentrer » : `gear` 0,94 → 1 ; « Il ne rentre pas » : rouge + cercle (w 240, h 330), punch « pas ». Recul SANS coupe (`ton` + 1,1 : d 620 az −20 ; fin d 960 az −8 el −1, visée [−44, 16, 0]) : le profil gauche un peu de devant et de dessous, l'avion du nez à la queue en diagonale sur toute la largeur, le feu derrière, les champs dessous ; `chip-alt`.
- **2 · t7 (78,94 → 84,62)** : derrière lui, à droite, un peu dessous (el −1 → −4) : l'avion éclairé, grand (d 600 → 455), le feu sur l'aile du fond, les toits de Gonesse juste sous lui (« trop près du sol ») ; l'azimut tourne 100 → 116 : Le Bourget (az ≈ 107 depuis l'avion) passe droit devant, sa rampe s'allume (`bourget` 1, pulsation 1,25), punch `bourget1`. Plus de vue de haut : el < 0 met l'avion sur la lueur de l'horizon, pas sur un mur de champs.
- **3 · t8 (84,62 → 91,37)** : trois quarts arrière droit, d 570 → 490, az 142 → 104, el −8 → −3 : l'avion en diagonale, les tuyères 3 et 4 au centre (elles s'éteignent : `n3`, `n4`, `n1` à 0,2 s d'écart, punch), le feu en bas à gauche ; roulis `sine.inOut`, chute `power1.in` (comme la retouche du 13/11), les yeux levés de 60 puis 170 : il sort par le bas au-dessus des toits ; ≈ 0,5 s de ciel vide (toits, rampe du Bourget) avant la coupe.
- **4 · issue (91,37 → 97,84)** : la lamelle GRANDE au premier plan (d 11 → 8,5, el 3,5–4,5, az 100 → 82, shift −120), la piste et ses feux qui filent jusqu'à la lueur ; `soot` 0 → 1 ; `chip-bilan`, punch « 113 » ; rouge sur « top » (`culprit` 1, `fault` 1). **fs 12 posé à la coupe, jamais tweené** (le parasite de 97,4 venait d'un fs ≥ 30).
- Soleil (piste.js, az ≈ 56 vu de la caméra) : aucune clé entre az 46 et 66 ; vu nulle part sur les planches.

### Planches (34 images lues : b1 8, b2 8, b3 8, b4 4, b5 6 — **budget de 26 dépassé de 8**, mal compté)
- b1 : train ✓ ; profil d 1 120 mince et sur fond noir ; t7 de dos (az 70) bon ; t8 az 132 bon ; piste vide : lamelle minuscule (d 40).
- b2 : cercle rouge ✓ ; le trois-quarts avant (az −18) ne montre qu'un dessous d'aile → retour au profil ; t7 depuis l'arrière droit plus serré ; chute : ciel vide ✓.
- b3 : profil d 930 ✓ ; t7 à az 93 = feu en enfilade (boule + fumée) → départ à az 100 ; Le Bourget ✓ (avion éclairé, rampe dessous) ; t8 ✓ ; lamelle d 11 GRANDE ✓ (planche gardée).
- b4 (4 variantes à 93,2 : fs 6 / 3, d 12–20, el 5–10) : le bitume proche reste un aplat brun quel que soit `fs` — ce n'est pas la flaque, c'est le bitume du décor à cette échelle (le grain ne se voit pas).
- b5 : essai « la caméra monte au-dessus de la lamelle » (el 20) : fond brun plat, lamelle petite au départ (d 30) → abandonné, retour au cadrage de b3 (non retiré une dernière fois : budget).

### Un cran en dessous (dit franchement)
- **91,4–97,8 (piste vide)** : la lamelle est grande et la piste file, mais le bitume au premier plan est un aplat brun sans grain (décor), et la suie ne se lit pas dans ce cadre. Le rouge de « top » est une barre au néon. Cadrage final = celui vu en b3 (92,4 et 96,5) ; l'instant 97,4 rouge n'a pas été revu dans ce cadrage. Le scintillement du halo n'a pas été vérifié image à image : à confirmer par `qa` sur le brouillon (97,3–97,8).
- **76,9–78,9 (profil)** : à 77,6 le nez touche le bord gauche ; l'intrados est sombre (on lit la silhouette, pas la matière).
- **90,9–91,37** : ciel vide 0,5 s (voulu : aucune image du crash).
- `npm run check -- CR03` : passe.

### Sons (pour le monteur-son ; je n'en écris aucun)
- 71,89 coupe sur le train (vent, moteurs au loin) · ≈ 74,4 le train qui retombe (claquement sourd, avant « Il ») · 75,46 cercle rouge.
- 78,94 coupe derrière lui (souffle, le feu qui ronfle) · 83,30 / 83,99 la rampe du Bourget qui s'allume (dans le souffle qui suit).
- 84,62 coupe · 86,29 → 86,9 trois moteurs qui s'éteignent (chute de régime) · 89,26 → 90,8 le roulis puis la chute (sifflement qui s'éloigne) · 91,37 coupe sur un silence.
- 94,72 « 113 » (étiquette) · 97,12 la lamelle qui rougit.

### À changer ailleurs (reprise)
- Décor `src/piste.js` (facultatif) : le grain du bitume ne se voit pas à d ≈ 10 de la lamelle (aplat brun) ; la suie de `soot` ne se lit pas en vue basse depuis la lamelle.

## Retouche du 15/11 (agent `retoucheur`, 12 images lues ; planches `.cache/planches/CR03/acte2c-retouche2/`)
- **Heurté 75,7 (qa 16,5)** → le recul sans coupe d 106 → 620 en 1,5 s remplacé par une COUPE nette à `t6:Ton` − 0,1 (75,71) sur le profil entier, puis une poussée lente (d 1 200 → 1 145, az −14 → −8, visée [−26, 16, 0]) ; le gros plan du train finit sur une clé à `Ton` − 0,12 (d 104,5) ; cercle `feutre-train` arrêté à `Ton` − 0,12 ; punch « pas » raccourci (0,05, retombé à 0 à 75,68, avant la coupe). Vérifié par `npm run camera` : 76 s 184 → 24 °/s, 77 s 55 → 24. Le brouillon `qa` reste à refaire pour le chiffre du heurté.
- **91,4–97,8 lamelle fine sur aplat brun** → cadre changé : la lamelle en longue diagonale sur toute la largeur, vue un peu d'au-dessus (ses trous, son bout déchiré), la piste et ses feux qui filent derrière jusqu'à la lueur ambre (d 6,5 → 5,1, az 26 → 40, el 8 → 10,5, fov 32, shift −30) ; az < 46 : le soleil (vu à az 60 sur la planche) reste hors champ. `fs` 12 inchangé, jamais tweené. Vérifié à 93,5 (planche de 8 candidats, puis le cadre retenu), 97,4 et 97,433 : deux images identiques, aucun scintillement. Le bitume sous la lamelle reste brun uni (décor), mais il n'est plus le sujet du cadre.
- **77,6 nez au bord gauche** → corrigé par la coupe : à 77,6 (visée [−48], d 1 035) le nez était dégagé mais la queue sortait à droite → visée recentrée [−26] et d + 11 % ; ce dernier réglage n'a PAS été revu (budget d'images épuisé).
- `npm run check -- CR03` passe.

### À changer ailleurs
- Rien de nouveau (le grain du bitume à d ≈ 5 de la lamelle reste au décor `src/piste.js`, voir la reprise).

## Retouche du 15/11 · cadre plein (agent `retoucheur`, 7 images lues ; planches `.cache/planches/CR03/acte2c-retouche3/` e1, v1, e2, v2, v3)
- **76,3–78,6 profil petit et mince** → coupe à `Ton` − 0,1 gardée, cadre resserré et plus bas : d 950 → 910 (au lieu de 1 200 → 1 145), az −24 → −20, el −6 → −5, fov 34, visée [−15, −10, 0]. L'avion ≈ 85 % de la largeur (nez dans le cadre), vu d'en dessous, le feu grand à droite. Vérifié à 76,3 et 78,6. (Un essai d 760–820 sortait le nez ; visée [−60] mettait la queue et le feu sous les boutons de TikTok.)
- **92,9 « sur un hôtel », barre fine sur ocre vide** → la piste vide ne commence plus à `toissue` : deux plans neufs. A (91,37 → `s'écrase` − 0,1 = 93,23) : la caméra vole avec lui, devant à gauche, un peu au-dessus (d 640 → 615, az −40 → −46, el 6 → 9) : il tombe incliné (`bank` 100 → 112, `pitch` −20 → −30), on voit son dessus, la ville dessous. B (93,23 → 94,55) : devant l'hôtel (`GROUND.hotel`), bas (d 650 → 625, az −75, el 6, visée y 110) : l'hôtel remplit la moitié basse, l'avion plonge sur lui depuis le haut ; coupe AVANT le toit (`alt` 300 → 195 en `power1.in` : à 153 le nez entrait dans le toit, planche e2). `run` reposé pour ces deux plans (31 870 sur « hôtel », même vitesse 484/s), lumière fs 300 sur l'avion puis entre lui et l'hôtel. Vérifié à 92,4, 93,2 / 93,233 / 93,267 (coupe B nette, images en continuité), 94,0, 94,5, 94,533 / 94,567 / 94,6 (coupe vers la lamelle nette).
- **95,3–97,7 lamelle fine sur fond vide** → coupe vers la lamelle à `issue:113` − 0,17 (94,55) ; gros plan d 3,0 → 2,7, az 26 → 32, el 24 → 25,5, fov 34, visée 0,35 au-dessus d'elle : la lamelle traverse le cadre en diagonale du bas à gauche au bord droit, ≈ 100 % de la largeur, ses trous lisibles, dans la moitié basse. Vérifié à 95,3 et 97,7 (rouge sur « top »). `fs` 12 inchangé, jamais tweené.
- Punch « 113 » retiré : il tombait 0,17 s après la coupe. `chip-bilan` inchangé.
- Le « Aucune image du crash » de `episode.json → issue.voir` n'est plus vrai à la lettre : l'avion plonge sur l'hôtel, la coupe tombe avant le contact.
- `npm run check -- CR03` passe.

### Un cran en dessous
- 93,27–93,6 : l'avion entre petit en haut à droite (sous l'horloge) avant de grandir en plongeant ; 94,53 : son nez passe devant l'arête de l'hôtel (il est devant, pas dedans).
- 76,3 : sous l'avion, le bas du cadre reste sombre (champs loin, ligne d'horizon) : la perspective basse le veut.
- Le haut du cadre de la lamelle (94,6–97,8) est le bitume brun uni (décor).

### Sons à recaler
- 93,23 coupe sur l'hôtel (nouveau) · 94,55 coupe sur la lamelle (avant : 91,37) → le silence de la piste vide commence à 94,55, plus à 91,37 ; le sifflement de la chute court jusqu'à 94,55.
- 75,71 la coupe sur le profil inchangée.

### À changer ailleurs
- `episode.json` → `issue.voir` : « Aucune image du crash… » → « L'avion plonge sur l'hôtel, coupe avant l'impact ; puis la lamelle en gros plan sur la piste vide. »

## Retouche du 15/11 · b4 (agent `retoucheur`, 7 images lues ; planches `.cache/planches/CR03/reprise/b4/acte2c/` avant, v1–v6)
- **77 profil mince au milieu, bas sombre** → coupe `Ton` − 0,1 gardée, cadre passé AU-DESSUS, trois-quarts avant gauche : d 760 → 725, az −46 → −41, el 32 → 31, fov 34, visée locale [−40, 0, 0]. Le dessus du delta se lit, l'avion ≈ 85 % de la largeur, son OMBRE sur les champs dessous (les 60 m se lisent). Lumière : position toujours linéaire sur l'avion, taille séparée `fs` 130 → 400 en `power2.out` (au lieu de 230 linéaire) : les champs et l'ombre éclairés dès 77. Essais : el 16 (az −32) et el 28 (az 8) restaient minces (envergure dans l'axe). Vérifié à 76, 77, 78, 78,8 et à la coupe 75,7 / 75,733 / 75,767 / 75,8 / 75,833 / 75,867 (coupe nette, puis images en continuité, la grille s'estompe sans sauter). Le cercle `feutre-train` finit son fondu sur le profil (inchangé).
- **93,5 avion petit en haut à droite** → plan B (93,23 → 94,55) refait en POURSUITE : derrière et au-dessus de lui, même côté gauche que le plan A (az 62 → 66, el 26 → 27, d 640 → 580), visée devant/sous lui (`aimH` [−120, −80] → [−110, −85]) : l'avion grand dans la moitié haute (delta ≥ 60 % de la largeur), l'hôtel devant, sous son nez, qui grandit jusqu'à la coupe. Lumière : à mi-chemin avion / toit de l'hôtel, suivie en linéaire (fs 340). Coupe vers la lamelle inchangée (94,55), avant le toit. Vérifié à 93,6, 93,9, 94,2, 94,5 et aux coupes 93,2 / 93,233 / 93,267 et 94,5 / 94,533 / 94,567 (nettes, continuité de part et d'autre).
- `npm run check -- CR03` passe.

### Un cran en dessous
- 94,2–94,5 : l'hôtel est en bas du cadre, sous les sous-titres et en partie sous 1600 ; flou de bouger fort sur lui (la caméra suit l'avion).
- 76 : le bas s'éclaire en 1 s (la lumière grandit), il n'est pleinement chaud qu'à partir de ≈ 77.

### Sons à recaler
- Aucun instant de coupe changé (75,71 · 93,23 · 94,55).

### À changer ailleurs
- Rien.
