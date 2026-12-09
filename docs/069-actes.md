# 069 · Coup de bélier — le plan des actes

Cinq fichiers, cinq agents en parallèle, chacun lit ce haut commun et **sa** section (`grep -n "^## " docs/069-actes.md`). Instants : la voix réelle (91,5 s), mot à mot (`npm run script -- 069`). Contrat : `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`), `src/plan.js`. Les poses de `VIEW` sont réglées sur bouchons : partir de celles des journaux des décors (`docs/journal/069-*.md`) et de `docs/069-actes-maj.md` s'il existe.

## Haut commun

**La barre : le 064** (`docs/standard-064.md`). Le héros plein et peint (le lave-linge, le cuivre, le laiton) sur **60 à 90 % de la largeur** dans les plans qui le montrent ; le soleil bas par la fenêtre, le même dans tous les plans de la scène ; le néon pour ce qui change d'état seulement (le front signal, l'air veille) ; les rayons X le temps de voir dedans, puis retour au plein (`xray`, `see`, `inside` redescendent). **Point 7 : le climax (acte3.js, « Le piston recule ») est le plan le plus fort du film.**

**Exactitude.** Le coup, c'est l'eau arrêtée net dont la vitesse devient pression ; **le bang, c'est le tube qui vibre dans ses colliers** (`jolt`). Jamais d'anneau ou de trait de choc qui sorte de l'eau ; jamais un son posé « dans » l'eau. La vanne ferme « en une fraction de seconde » : aucun chiffre de temps. L'anti-bélier absorbe « plus de 60 % », il ne supprime pas.

**Le chrono** (main.js, rien à faire dans les actes) : T+0,01 → +0,03 s jusqu'à « À chaque remplissage » (le coup d'un remplissage sans anti-bélier, figé), puis le décompte du remplissage suivant en temps réel (T−36,5 s → 0 sur « Zéro »), puis le coup au ralenti (T+0,00 → +0,05 s). Le second compteur, « Coup au raccord », lit `jolt` × 100 % : **100 % dans l'accroche, 38 % au climax** (tenir `jolt` à 0,38 quand le front pâle passe C1, acte3.js).

**L'histoire des nombres.** Accroche et scène : pas d'anti-bélier (`fitted` 0) ; il se visse sur « robinet » (acte1.js, repère `fitted`, 18,52) et reste jusqu'à l'annonce ; la boucle le retire (`FIRST`). Le voisin n'en a pas.

**La grille de rétention (0 → 25 s).** Image 1 : le sujet bouge (le tube saute, le front file) — mouvement de la première demi-seconde visé ≥ 4. **Le titre-choc tient la zone haute jusqu'à 3,72 s** : le tube est cadré **sous lui** (y 900–1160). De 10 à 25 s, un changement toutes les 2 à 3 s (relevés dans acte1.js et acte2.js), aucune plage lente de 2 s. `D.punch` : un par phrase au plus, sur son mot-clé, jamais sur une coupe ni l'image 0 : `cogne` 0,68 · `saute` 11,62 · `bélier` 36,55 (principe) · `entier` 48,56 · `recule` 59,32 · (fin) `pas` 67,30.

**« Alors… on l'ouvre. »** seul dans son plan (acte2.js) : la coupe vers le banc à `tobench` 19,93 (avant « Alors » 20,05), l'anti-bélier entier sur son halo, immobile ; **l'éclaté s'ouvre sur le mot « ouvre »** (`explode` = `ouvre:ouvre` 20,96 ; exigence de Merwan du 08/12 : c'est LE plan le plus soigné du film, le gimmick du compte). Rien d'autre ne bouge pendant « Alors… on l' ». Chorégraphie : caméra posée à `tobench` (quelques images avant « Alors »), immobile ; sur « ouvre », les pièces s'écartent dans un ordre lisible, de haut en bas, décalées de ≈ 0,08 s : écrou du haut, puis ressort, puis piston et ses joints, le corps reste en place ; la caméra recule en même temps, sans tourner de plus de 15°. L'ouverture se lit à 270 px dès ouvre+0,4. Planche de contrôle à côté des « on l'ouvre » du 064 et du 059 : ouvre-0,3, ouvre, ouvre+0,4, ouvre+1, eclate.

**Les chiffres géants** (`keyFigure`, `@kit/blocks.js`) — quatre, seuls dans la zone haute, le sujet cadré dessous (y 800–1160), sortis avant la coupe :

| Fichier | Repère | Valeur | Unité (en lettres) | Kicker | Ton | Source |
| --- | --- | --- | --- | --- | --- | --- |
| acte1.js | `promesse:trois` 6,36 → `at` 6,21, sorti ≤ 7,8 | `> ` 3 000 | kilomètres-heure | L'onde file | signal | Caleffi 01020 : 885 m/s PE-X, 1 400 m/s cuivre |
| acte2b.js | `principe:dix` 37,96 → `at` 37,81, sorti ≤ 40,85 | `+ ` 10 | bars | Par mètre par seconde | signal | Joukowsky, c ≈ 1 000 m/s (lmnoeng, Wikipédia EN) |
| acte3.js | `zero` 49,28 → `at` 49,20 (de 3 à 0, `count` 0,3), sorti ≤ 51,45 | 0 | seconde | Fin du remplissage | signal | le chrono du récit |
| acte3.js | `reponse:soixante` 61,52 → `at` 61,37, sorti ≤ 63,55 | `> ` 60 | pour cent absorbés | Le coup | veille | Caleffi 01020 / essai KIWA |

**Les étiquettes XL** (`index.html`, cachées à 0 par main.js, chacune montrée par son acte avec `D.chip`) : `chip-raccord` (Dans le mur / Raccord), `chip-vanne` (Ta machine / Électrovanne), `chip-fuite` (En silence / Fuite), `chip-robinet` (Derrière la machine / Ton robinet), `chip-coeur` (Le cœur / Air + ressort), `chip-clapet` (Électrovanne / Fermée), `chip-attend` (L'air / Attend), `chip-recule` (Le piston / Recule), `chip-tient` (Ton raccord / Tient), `chip-dur` (Tube rigide / Rebondit), `chip-voisin` (Chez ton voisin / Rien). Les pièces de l'éclaté : callouts `co.add({ title })` (Corps, Piston, Joints, Ressort). Jamais une étiquette dans la zone haute pendant un chiffre géant ; jamais l'une sur l'autre.

**Anti-parasites.** Une coupe se pose 0,1 à 0,15 s **avant** sa phrase, dans le souffle ; plus d'un quart de tour en une seconde est une coupe ; `dof` aux seules poses `CLOSE` ; ce que la caméra frôle est invisible ; un plan rend les nombres qu'il a montés (`xray`, `see`, `inside`, `leak`, `gauge`, `cut`, `trace`) avant sa coupe ou la coupe les remet (`STAGED`, `BENCHED`). Le front ne saute pas d'un tronçon à l'autre : `front` est continu (`PATH`) ; à chaque coupe, `front` est posé par la coupe.

**Sons** : la grille `sfx` est dans `episode.json` (dans les souffles) ; le `monteur-son` pose ensuite les sons du sujet (`069-electrovanne`, `069-belier-mur`, `069-raccord-colliers`, `069-remplissage`). Les actes ne touchent pas à `sfx`.

**La boucle** : fin.js revient sur `POSE0` et `FIRST` (`D.loop`, `rewind` 90,88) ; la dernière image est la première.

## acte1.js

**01 MENACE — 0 → 19,93** (accroche, promesse, scène). Un seul mouvement par phrase, deux coupes au plus dans l'accroche + promesse.

| Instant | Voix | Plan (pose) | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 0 → 3,95 | Ton mur *cogne* (0,68). Personne n'y touche (1,24–2,5) : c'est l'eau qui frappe (2,81–3,72). | `hook` = POSE0, poussée lente (d 230 → 200, `sine.inOut`, `glide` à vérifier à 0,3 et 0,7 s) | la machine ≈ 45–50 % à droite, la fenêtre X et la course de cuivre sous le titre (y 900–1160) | `FIRST` ; `front` 150 → 186 (C1) sur 0 → 0,68, **C1 blanchit, `jolt` 1** sur « cogne », puis `front` → 291 (le sol) à 1,6 ; « Personne » : la pièce vide, rien ne passe ; **le front revient** (réflexion) par la montée : `front` 291 → 186 sur 2,6 → 3,35, second coup `jolt` 1 sur « frappe » 3,40. `punch` sur `cogne`. |
| 3,95 → 5,20 | Ta machine l'a coupée (4,11–5,2) | coupe 3,95 → `valve` (CLOSE) | l'électrovanne dans le coin de verre ≥ 50 % | `see` 1, `valve` 1 → 0 sur « coupée » 4,65 (0,1 s), `flow` 1,2 → 0 ; `chip-vanne` 4,2 → 5,1 |
| 5,20 → 7,85 | une onde file à plus de **3 000** kilomètres-heure (5,35–7,3) | coupe 5,20 → `run` : on plonge dans la course, le front arrive de face | le cuivre de la course, le front, sous le chiffre géant | `front` 86 → 175 (`none`), `surge` 1 ; **keyFigure** 6,21 → 7,8 |
| 7,85 → 10,30 | Qu'est-ce qui l'arrête… avant ton raccord ? (7,94–9,56) | travelling : `run` → `raccord` (la caméra rattrape le front), arrivé à ≈ 10,2 | C1 et ses colliers ≥ 60 % | `front` → 186 à « raccord » 9,20, `jolt` 1, C1 blanchit |
| 10,30 → 12,82 | Dans le mur, ton raccord *saute* dans ses colliers (10,34–12,5) | `raccord`, léger mouvement | C1 | `jolt` 1 relancé sur « saute » 11,62 (`punch`) ; `chip-raccord` 10,6 → 12,7 |
| 12,82 → 14,2 | À chaque remplissage (12,82–13,8) | `raccord` (le chrono saute au décompte : `refill`) | C1 | trois coups rapprochés : `jolt` 0,8 à 12,95, 13,5, 14,0 (des remplissages en accéléré) ; `filling` 1, `flow` 1,2, `valve` 1 dans la machine hors champ |
| 14,26 → 16,8 | À force, il peut fuir… (14,26–15,6) en silence (15,89–16,6) | poussée sur C1 (d 95 → 65, CLOSE) | la goutte, la tache | `leak` 0 → 1 (14,9 → 16,4) ; **sur « silence », `xray` 1 → 0** (16,0 → 16,6) : le plâtre se referme, la tache disparaît côté pièce ; `chip-fuite` 15,3 → 16,5 |
| 16,8 → 18,6 | Ce qui le protège (16,94–17,6), cherche-le (18,18) | coupe 16,8 → `along` (contre-jour) puis travelling vers `tap` | le mur ensoleillé, puis le robinet nu ≥ 50 % | `xray` 0, `leak` 0, `jolt` 0 |
| 18,52 → 19,93 | sur ton +robinet+ (18,58–19,14) | `tap` → `system` (d ≈ 28 : le cylindre ≥ 60 %) | l'anti-bélier sur son plâtre ensoleillé | `fitted` 0 → 1 sur `fitted` 18,52 (0,5 s, `power2.out`), `litBody` 0,6 ; `chip-robinet` 18,7 → 19,8 |

**Couture de sortie** : à 19,93, pose `VIEW.system` (CLOSE), état `fitted` 1, `xray` 0, `see` 0, `jolt` 0, `front` −1, `leak` 0, `litBody` 0,6, `mood` 0,3. acte2.js coupe au banc de là (`benchCut`, `BENCHCUT_ORIGIN`).
**Grille 10 → 25 s** : 10,3 arrivée sur C1 · 11,6 saute · 12,9–14,0 trois coups · 14,9 goutte · 16,0 le plâtre se referme · 16,8 coupe · 18,5 l'anti-bélier se visse · 19,9 banc.

## acte2.js

**02 AUTOPSIE (1/2) — 19,93 → 30,93** (ouvre, éclaté). `setAct(tl, 2, t.ouvre)`.

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 19,93 → 20,96 | Alors… on l' (20,05–20,96) | `benchCut` à `tobench` 19,93 depuis `VIEW.system` → `whole` | l'anti-bélier entier, plein, sur son halo, ≥ 60 % de la hauteur du sujet ; **immobile** | `BENCHED`, `piston` 0, `air` 0 |
| 20,96 → 22,2 | ouvre (20,96–21,28) | recul vers `exploded` (`sine.inOut`), départ à 20,96 | l'éclaté vertical dans la bande 440–1160 | **`explode` 0 → 1 sur « ouvre »** (t.explode, 1,2 s, `power2.out`, pièces décalées de haut en bas) |
| 22,23 → 24,6 | L'anti-bélier : un cylindre de laiton (22,23–24,3) | `exploded`, lent | le corps | `litBody` 1 sur « laiton » 23,96 ; callout « Corps » 23,9 → 24,6 |
| 24,6 → 26,9 | L'eau y entre (24,68–25,3), et bute sur un piston (25,52–26,5) | `explode` 1 → **0** et `inside` 0 → 1 ensemble (24,6 → 25,7, ≈ 1 s : le tween d'`inside` EST l'eau qui entre ; à 0,35 le chapeau resterait levé et l'air ne se montrerait pas) ; vers `pistonBench` (CLOSE) | la chambre ouverte, le piston et ses deux joints ≥ 60 % | l'eau monte du té jusqu'au piston (24,7 → 25,7, filets ink) ; `litPiston` 1 sur « piston » 26,16 ; callouts « Piston », « Joints » |
| 26,96 → 30,93 | Derrière lui… le cœur (28,00) : de l'+air+ enfermé, et un ressort (28,69–30,4) | la caméra passe derrière le piston : `airBench` (CLOSE) | la chambre d'air et le ressort | `air` 0 → 1 sur « cœur » 28,0 ; `litSpring` 1 sur « ressort » 29,92 ; `chip-coeur` 28,0 → 30,8 |

**Couture d'entrée** : `VIEW.system`, `fitted` 1 (voir acte1.js). **Sortie** : à 30,93 acte2b.js coupe en scène (`section`) : rien à rendre, la coupe pose tout. Tenir `explode` 0 et `inside` 1 jusqu'à la coupe.

## acte2b.js

**02 AUTOPSIE (2/2) — 30,93 → 49,16** (principe, repos). Le principe se montre **sur la pièce même** : le tube et l'électrovanne en coupe.

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 30,93 → 34,0 | Pourquoi ça cogne ? (31,05–31,8) L'eau ne se comprime presque pas (32,27–34,0) | coupe 30,93 → `section` | la coupe du tube et de la vanne ≥ 60 %, la pièce en fond assombri | `STAGED` + `room` 0,25, `sun` 0,3, `machine` 0, `cut` 1, `gauge` 1, `bar` 0, `flow` 1, `valve` 1, `front` −1, `fitted` 1 ; les filets filent, régulièrement espacés (rien ne se tasse) |
| 34,07 → 36,2 | Arrêtée net (34,07–34,7), sa vitesse devient pression (34,8–36,2) | `section`, poussée vers le clapet | le clapet, la colonne | `valve` 1 → 0 sur « net » 34,48 (0,1 s), `flow` → 0 ; les filets s'écrasent sans se tasser et virent au signal : `front` 0 → 10 sur « pression » 35,80 ; `chip-clapet` 34,5 → 36,2 |
| 36,44 → 37,4 | le *coup de bélier* (36,44–37,2) | `section` | la bande rouge | callout « Coup de bélier » (signal) posé sur la bande ; `punch` sur « coup » 36,55 |
| 37,56 → 40,85 | Environ **10** bars de plus, pour chaque mètre par seconde d'eau arrêtée (37,56–40,76) | `section`, sujet sous le chiffre géant (y 800–1160) | la jauge et la coupe | `bar` 0 → 10 sur « dix » 37,96 ; **keyFigure** 37,81 → 40,85 ; second cran : `valve` 1, `flow` 2, `front` −1 à 38,7 → `valve` 0, `flow` 0 à 39,7 → `bar` 20 à 40,2 |
| 41,03 → 44,76 | Ton réseau appuie déjà sur le piston (41,15–43,0). Derrière, l'air attend (43,27–44,6) | coupe 41,03 → `system` en scène (CLOSE) | l'anti-bélier sur le robinet, en transparence, ≥ 60 % | `STAGED`, `fitted` 1, `inside` 1, `piston` 0,1, `litPiston` 0,8 sur « piston » 42,52 ; `air` 0,6 sur « attend » ; `chip-attend` 43,9 → 44,7 |
| 44,76 → 49,16 | Mais si la vanne ferme plus vite que l'aller-retour de l'onde… (44,88–47,4) le coup part en *entier* (47,68–48,84) | coupe 44,76 → `wide` (la ligne entière) | la machine, le flexible, la course, C1 | `xray` 1, `see` 1, `filling` 1, `flow` 1,2 ; `trace` 0 → 1 (45,5 → 47,5, `none`) ; `valve` 1 → 0 à 46,0 (avant le retour du trait) ; `front` 0 → 40, `surge` 1, `mood` → 1 (47,7 → 48,8) ; `punch` sur « entier » 48,56 |

**Couture d'entrée** : coupe à 30,93, tout est posé par la coupe. **Sortie** : à 49,16 acte3.js coupe à `machine` : rien à rendre.

## acte3.js

**Note du décor (model.js)** : le front atteint le piston à `front` = 72 (`PATH.tee`), y reste collé et suit le piston qui recule, puis s'éteint sur 14 cm (`front` 86). Tenir `front` ≥ 72 avant `trigger` 59,27. Le tube saute par `jolt` sans mémoire : chaque coup = `jolt` monté à 1 puis redescendu par l'acte (l'amorti est dans l'acte).

**03 RÉPONSE — 49,16 → 65,06** (zéro, réponse). En coupes, un plan par souffle. Le climax (« Le piston recule ») est le plan le plus fort du film : le plus grand, le plus mobile, le plus éclairé.

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 49,16 → 51,48 | *Zéro* (49,28). La machine a fini de remplir (49,92–51,1) | coupe 49,16 → `machine` (afficheur + coin de verre) | le haut de la machine, sous le chiffre géant | `STAGED`, `fitted` 1, `see` 1, `filling` 1, `flow` 1,2, `valve` 1, `front` −1, `mood` 1 ; **keyFigure 0** 49,20 → 51,45 ; `filling` 1 → 0 sur « remplir » 50,76 |
| 51,48 → 55,72 | Sa vanne claque (51,48–52,3). En une fraction de seconde (52,56–53,7). L'eau est arrêtée net (54,08–55,32) | coupe 51,48 → `valve` (CLOSE) | l'électrovanne, le clapet ≥ 50 % | `valve` 1 → 0 sur « claque » 51,92 (0,08 s) ; `chip-clapet` 52,0 → 53,6 ; `flow` → 0 sur « net » 55,00, `front` 0 → 4 (le front naît au clapet) |
| 55,72 → 58,6 | L'onde part (55,84–56,5). Mais en route, l'eau trouve où aller (56,92–58,6) | coupe 55,72 → du flexible à l'anti-bélier : départ à d ≈ 60 sur le flexible, poussée jusqu'à `system` (d ≈ 26, `inside` 1) à 57,6 | le front qui remonte le flexible, puis l'anti-bélier ≥ 70 % | `front` 20 → 67 (55,84 → 57,6), `surge` 1, le flexible tressaute ; `front` 67 → 72 et monte dans la chambre ouverte (57,6 → 58,6) |
| 58,76 → 61,1 | Le piston *recule* (58,76–59,7). L'+air+ se comprime (59,96–60,8) | `system`, le plus près et le plus vivant du film (léger tour, 15° au plus) | piston, air, ressort | **`piston` 0 → 1 sur `trigger` 59,27** (0,9 s, `power2.out`), `air` 0,6 → 1, `litPiston` 1 ; `punch` sur « recule » ; `chip-recule` 59,3 → 60,9 |
| 61,1 → 63,68 | Plus de **60** pour cent du coup… absorbé (61,2–63,3) | `system`, recul lent sous le chiffre géant | l'anti-bélier, le front pâle qui ressort vers le robinet | `surge` 1 → 0,35, `front` 72 → 86 ; **keyFigure** 61,37 → 63,55 |
| 63,68 → 65,06 | Ton raccord tient (63,80–64,56) | coupe 63,68 → `raccord` (CLOSE), `xray` 1 | C1 immobile ≥ 60 % | `front` 150 → 200 (passe C1 à 64,0, mince et pâle), `jolt` 0,38 (HUD 38 %) → 0 ; `mood` 1 → 0 sur « tient » (le relâchement) ; `chip-tient` 64,3 → 64,95 |

**Couture d'entrée** : coupe à 49,16, tout posé par la coupe. **Sortie** : à 65,06 fin.js coupe au banc : rien à rendre.

## fin.js

**Chute → commentaire → like → abonnement → boucle — 65,06 → 91,5.**

| Instant | Voix | Plan | Sujet / part du cadre | État / habillage |
| --- | --- | --- | --- | --- |
| 65,06 → 70,89 | Voilà le secret (65,18–65,9) : un coup de bélier ne s'arrête *pas* avec du dur (66,17–68,1). Pour calmer l'eau… on lui donne de l'+air+ (68,38–70,22) | coupe 65,06 → banc `compare` | à gauche le tube rigide où le front rebondit, à droite l'anti-bélier qui l'avale (`inside` 1) : les deux ≥ 70 % ensemble | `BENCHED`, `compare` 1, `inside` 1 ; `retitle` (Un coup de bélier · ~~Du dur~~ → De l'air) : `showAt` 66,2, `strikeAt` 67,30, `swapAt` 69,85, `hideAt` 70,45 ; `air` → 1 et **`D.verdict` sur `verdict` 69,94** ; `chip-dur` 67,9 → 69,6 (hors zone haute) ; `punch` sur « pas » |
| 70,89 → 74,7 | Qu'est-ce qui l'arrête avant ton raccord ? (71,02–72,3) Un piston… (72,78) et un peu d'air (73,78–74,4) | coupe 70,89 (`tocta`) → `system` en scène | l'anti-bélier en transparence ≥ 60 % | `STAGED`, `fitted` 1, `inside` 1, `litPiston` 1 sur « piston » 72,86, `air` 1 sur « air » 74,14 |
| 74,7 → 79,44 | En +commentaire+ (74,85) : chez toi, quand la machine finit de remplir (75,93–77,5), ça cogne… (77,90) ou *pas* ? (78,58) | coupe 74,7 → `room` | la buanderie entière dans son soleil, la machine qui remplit | `xray` 0, `filling` 1 ; **`duelCall`** : `from` 74,85, `aAt` 77,95 (« ça cogne », signal), `bAt` 78,62 (« pas », veille), `to` 79,26. **Le film ne répond pas.** |
| 79,44 → 82,94 | +Like+ : pour ton voisin (79,56–80,9), dont le mur cogne à chaque *lessive* (81,12–82,68) | coupe 79,44 → `neighbour` | le tube du voisin qui saute, son robinet nu | `voisin` 1, `twin` 1 relancé sur « cogne » 81,64 ; `likeCall` 79,56 → 82,80 ; `chip-voisin` 80,6 → 82,6 |
| 82,94 → 89,95 | +Abonne-toi+ : prochain dossier (83,06–84,4), un obus de 14-18 qu'une charrue déterre, cent ans plus tard… et il peut encore *partir* (84,76–89,48) | coupe 82,94 → `room` large et calme, la caméra recule (shift −110 : place au panneau) | la pièce, rien du sujet ne s'allume | `fitted` 1, `jolt` 0, `front` −1, `xray` 0 ; `nextFile` : `showAt` 84,01, `factAt` 84,86, `hideAt` 89,57, rail 83,16 → 89,63 |
| 89,95 → 91,5 | En attendant, chez toi… (90,07–91,28) | coupe 89,95 → près de `POSE0` (d 270), puis `D.loop({ at: toloop, rewindAt: rewind 90,88, fromD })` | le mur et la machine, le tube **encore immobile** | `STAGED` + `fitted` 0, `xray` 1, `jolt` 0, `front` −1 jusqu'au `rewind` ; puis `FIRST` : la dernière image est la première |

**Couture d'entrée** : coupe à 65,06, tout posé par la coupe. La boucle : tirer 0,04 s et 91,4 s côte à côte.

## Les candidates de la première image

Cinq, tirées sur bouchons avec l'en-tête et le titre-choc (`.cache/planches/069/architecte/p4.jpg`). « Éclairé » mesuré sur bouchons (plâtre gris, parpaing sombre, pas de soleil peint) : **la vraie valeur se lit après les décors et l'habillage** ; on vise ≥ 37 %. Toutes à l'état `FIRST` (`jolt` 1, `front` 150, `xray` 1, `fitted` 0). Notes : 1 événement en cours · 2 perspective basse · 3 menace derrière · 4 forme reconnue sur 40 % · 5 système déjà là · 6 bouge par le sujet.

| | Candidate | 1 | 2 | 3 | 4 | 5 | 6 | Éclairé (bouchon) | Pour / contre |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | **Le mur qui cogne** (POSE0) | ✓ | ✓ | ✓ front | ✓ machine ≈ 50 % | ~ robinet nu, hors champ | ✓ tube + front | 25 % | le plus lisible : machine + mur + tube ; à monter par le plâtre ensoleillé et l'émail |
| B | **Contre-jour** le long du mur | ✓ | ✓ | ✓ | ~ la machine vue de dessus, le flexible au premier plan | ✓ robinet et flexible | ✓ | **40 %** | la lumière du 064 (la fenêtre au fond) ; la machine se reconnaît moins |
| C | **Ras du sol** de trois quarts | ✓ | ✓✓ | ✓ | ✓ coin de machine ≈ 40 % | ✗ | ✓ | 34 % | la plus basse ; le robinet sort du cadre |
| D | **Le raccord** (C1 et ses colliers) | ✓ | ✓ | ✓ | ✗ un coude ne se reconnaît pas en 1/3 s | ✗ | ✓✓ | 14 % | sort si le parpaing éclairé ne la monte pas à 25 % |
| E | **Au robinet** (le robinet nu, le flexible qui fouette, le mur derrière) | ✓ | ✓ | ~ | ~ | ✓✓ (là où il va se visser) | ✓ flexible | 20 % | promet le système ; la forme reconnue est faible |

Poses prêtes à coller dans un `essais.json` (`{ "at": 0.04, "label": …, "pose": … }`, état `FIRST`) :

```json
[
 {"at": 0.04, "label": "A mur qui cogne", "pose": {"tx": -15, "ty": 112, "tz": 0, "d": 230, "az": -20, "el": -12, "fov": 46, "shift": -20, "side": 0, "roll": 0, "drift": 0, "dof": 0}},
 {"at": 0.04, "label": "B contre-jour", "pose": {"tx": -40, "ty": 112, "tz": -3, "d": 150, "az": 75, "el": -6, "fov": 46, "shift": -40, "side": 0, "roll": 0, "drift": 0, "dof": 0}},
 {"at": 0.04, "label": "C ras du sol", "pose": {"tx": -25, "ty": 112, "tz": 0, "d": 200, "az": -45, "el": -20, "fov": 50, "shift": -60, "side": 0, "roll": 0, "drift": 0, "dof": 0}},
 {"at": 0.04, "label": "D raccord", "pose": {"tx": -45, "ty": 112, "tz": -3, "d": 110, "az": -30, "el": -12, "fov": 42, "shift": -40, "side": 0, "roll": 0, "drift": 0, "dof": 0}},
 {"at": 0.04, "label": "E au robinet", "pose": {"tx": 36, "ty": 108, "tz": 4, "d": 85, "az": -40, "el": -10, "fov": 42, "shift": -30, "side": 0, "roll": 0, "drift": 0, "dof": 0}}
]
```

Au moins deux où le sujet est plein sur son halo de lumière : A (la machine émaillée dans la tache de soleil) et B (le contre-jour). Choix provisoire : **A** (`POSE0`) ; B si A reste sous 37 % après l'habillage. Toujours tirer aussi 0,3 et 0,7 s (le sujet ne sort pas du cadre ; le titre ne couvre pas le tube).
