# 064 · Hélicoptère sans moteur — le plan de mise en scène

**La voix est enregistrée** (une prise, 90,97 s) : le minutage est RÉEL. Tout instant se lit dans le script — un repère d'`episode.json` (`cues`, vérifiés sur la table) ou `D.times({ nom: "beat:mot" })` — **jamais un nombre de secondes en dur**. Les secondes ci-dessous servent à se repérer (`npm run script -- 064`). Cinq fichiers : `acte1.js`, `acte2.js`, `acte2b.js`, `acte3.js`, `fin.js` (squelettes qui construisent, à réécrire en entier). Forme : `episodes/017-irm/src/acte*.js` ; fin : `kit/template/src/fin.js` ; outillage `kit/lib/direct.js`, blocs `kit/lib/blocks.js`. Les poses qui cadrent seront dans les journaux des décors (`docs/journal/064-model.md`, `064-helico.md`, `064-col.md`) : **`VIEW` a été réglé sur des bouchons**, pars des journaux.

## Ce que tout acte respecte (haut commun)

- **La grille** : la première seconde arrête le pouce sans texte ; de 10 à 25 s, un changement toutes les 2 à 3 s, aucune plage lente de 2 s ; une porte d'acte = une coupe franche. `D.punch` sur un mot par phrase au plus (les `*mot*`, `+mot+`), jamais sur une coupe, jamais deux à moins d'une seconde, jamais sur l'image 0.
- **Les mots qui frappent** : *lâche* (0,68 et 45,65), +pas+ (2,52), +baisser+ (4,96), *quoi* (8,60), *ralentit* (14,50), +levier+ (17,38), +roue libre+ (28,09), +tourner+ (36,29), *détonation* (47,25), +seul+ (50,81), +tourne+ (55,53), +blessé+ (60,89), *cale* (65,39), +descendre+ (68,35), *jamais* (77,27).
- **Le titre-choc** (`hookTitle`, posé par le kit) tient la zone haute dès l'image 0 jusqu'à sa sortie, après l'accroche : **rien d'autre n'y entre avant** (ni chiffre géant, ni étiquette). Le sujet est cadré dessous (y ≈ 800–1160).
- **« Alors… on l'ouvre. »** est seul dans son plan : le système dans l'hélico, le temps arrêté (acte 1 le pose à `tosystem`), la coupe vers l'établi EN PLACE à `tobench` (`benchCut`, `origin: BENCHCUT_ORIGIN`), **l'éclaté s'ouvre SUR « on »** (`explode`, 19,43).
- **Le rotor tourne toujours en l'air** : `rotor` (tours) croît dans le même tween que `nr`, `ease: "none"`, de `turnsOver(nr0, nr1, durée)` (`world.js`). Une coupe peut le poser à n'importe quelle valeur (trois pales : modulo 1/3). Au sol, après « Tu glisses », il ralentit (`nr` → 0,3 puis moins) mais tourne encore jusqu'à la fin.
- **L'en-tête** (`main.js`) : le chrono lit `clock` (secondes de l'histoire depuis l'arrêt du moteur, AU RALENTI : les « une à deux secondes » durent une phrase) — encre tant que `n2` ≥ 0,9, **signal** moteur arrêté et levier haut, **veille** dès `lever` < 0,3. Le second compteur, « Descente », lit `vz` (m/s) : 0 à 2 en croisière, **7 à 10** en autorotation (≈ 8–9), ≈ 1 au toucher, 0 posé. Tu n'écris jamais de texte : tu bouges `clock` et `vz`.
- **Un acte commence par une coupe** à pose complète et état complet (`{ ...STAGED, … }`, `{ ...BENCHED, … }`), sauf l'acte 1 (`POSE0`, `FIRST`). Il rend la main à l'instant où le suivant coupe. **Chaque coupe est un raccord** (la pièce que la phrase nomme, ou le sens du mouvement) ; une coupe se pose 0,10–0,14 s avant sa phrase.
- **Couleurs** : `mood` 1 dans la scène tant que le danger court ; 0 sur l'établi, et dans la scène à partir de « Quatre à bord ». Franc (0 ou 1), jamais à mi-chemin plus d'une demi-seconde. `nr` sous `NR_LOW` (0,88) = disque et aiguille signal : franchis le seuil d'un coup.
- **`skin`** : 1 dehors (l'hélico plein, éclairé : c'est lui qui fait la lumière du cadre) ; 0 quand on montre le système dedans (`VIEW.system`, `VIEW.lever` si la poignée se perd). La bulle est toujours de verre.
- **Mouvements** `sine.inOut`, longs ; un quart de tour en une seconde est une coupe ; la caméra traverse le verre, jamais le système, les pales ou un occupant. Les occupants : jamais en très gros plan, jamais la main seule (la main SUR le levier, avec le levier). Personne n'est blessé. **Jamais** : le disque qui touche la queue, l'hélico qui chute, le rotor arrêté en l'air, le pilote jugé.
- **La lumière** suit ce qu'on filme : `fx, fy, fz` sur le sujet, `fs` sa taille (≈ 60 la roue libre, ≈ 150 le levier, ≈ 400 la tête rotor, ≈ 900 l'hélico, ≈ 3 000 le large ; `SIZE` sur l'établi).
- **Zones** : en-tête 236–410 · zone haute 436–790 (une chose à la fois : chiffre géant, étiquette ou panneau) · sujet 440–1160, à gauche du centre s'il descend sous 880 · sous-titres 1248–1488 · rien sous 1600, rien sous les boutons (x > 905, y 880–1760). Planches AVEC l'en-tête.
- **Étiquettes XL** (`data-labels="xl"`) : `co.add` pour les pièces, un ou deux mots : « Levier », « Pas collectif », « Pales », « Transmission », « Moteur », « Roue libre ». Dans `index.html` : `chip-embraye` (Roue libre / Embrayée, veille), `chip-moteur` (Moteur / Arrêté, signal), `chip-debraye` (Roue libre / Débrayée, veille), `chip-aiguilles` (Les aiguilles / Se séparent), `#retitle` (Sans moteur : « Tirer pour tenir » barré → « Descendre pour voler »), `#duel` (« J'y remonte » / « Plus jamais »), `#next` (065, portique antivol, la lamelle à 58 000 fois par seconde).
- **Le chiffre géant** (`keyFigure`) : seul en zone haute, posé 0,1–0,2 s avant son mot, sorti avant la coupe suivante, le sujet cadré dessous. Quatre, pas plus :

| # | acte | repère (vérifié) | valeur | unité en toutes lettres | kicker | ton | source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | acte1 | `scene:mètres` − 0,45 (12,45) | 2000 | mètres | Sous toi, la montagne | ink | BEA2019-0585 (col de Véry, ≈ 2 000 m : l'altitude du sol) |
| 2 | acte1 | `scene:secondes` − 0,95 (15,27) | `prefix: "1 à "` 2 | secondes | Pour baisser le levier | signal | AIN/NLR [S], formulation du dossier (jamais « tu as deux secondes ») |
| 3 | acte2b | `principe:mètres` − 0,75 (33,38) | `prefix: "7 à "` 10 | mètres par seconde | Levier baissé, tu descends | ink | SKYbrary/AOPA [S], AS350 B3 ≈ 9 m/s |
| 4 | acte3 | `reponse:quatre` − 0,12 (59,62) | 4 | à bord | Au col | veille | BEA2019-0585 (pilote + 3 passagers, aucun blessé) |

Plan cadré sous chacun : (1) `VIEW.above`, l'hélico bas dans le cadre, la montagne dessous ; (2) `VIEW.lever` (la poignée vers y ≈ 950) ; (3) `VIEW.profile`, le disque vers y ≈ 950 ; (4) `VIEW.rear`, les quatre vers y ≈ 1000.

- **Anti-parasites** : rien de fin qui défile vite (l'herbe qui passe sous la caméra, les traits des pales de près) ; le disque n'est jamais un stroboscope ; un `blast` dure 0,3 s et a un endroit ; pas de `#flash` plein cadre au-delà de 0,08.
- **La boucle** : la dernière image est la première. À `toloop`, coupe vers `POSE0` (un peu plus loin) avec `FIRST`, **sauf `rotor`** : pose-le à `FIRST.rotor − turnsOver(1, 1, fin − toloop)` puis fais-le croître linéairement : il arrive à `FIRST.rotor` sur la dernière image, en tournant (sinon `D.loop` le ramène en arrière et le rotor tourne à l'envers). Même chose pour `alt` et `travel` (ils arrivent sur `FIRST`).
- Journal : `docs/journal/064-<ton fichier>.md`. **26 images lues au plus.** Planches et `essais.json` dans le dossier temporaire de la consigne, jamais dans le dépôt ni `renders/`.

## La première image — quatre candidates (à tirer sur les vrais décors)

Fichier prêt : `.cache/planches/064/architecte/premiere-image.json` (`npm run look -- 064 --file … --out .cache/planches/064/image0.jpg --cols 4`). Poses réglées sur bouchons (l'hélico gris de 16 à 19 % « éclairé ») : à recaler sur le vrai décor, `d` et `shift` d'abord. État commun : `{ skin: 1, smoke: 1, lever: 0.55, rotor: 0, nr: 1, n2: 0.7 }` + `alt` propre à chacune.

| | candidate | pose | `alt` | 1 en cours | 2 basse | 3 menace derrière | 4 forme 40 % | 5 système là | 6 bouge par le sujet | plein sur halo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A** | **Le col, en contre-plongée** (`POSE0`) : dans l'herbe, avant-gauche, l'Écureuil plein qui descend vers nous, fumée au capot, quatre silhouettes dans la bulle, la paroi dans l'ombre derrière | `{ tx: -40, ty: 170, tz: 0, d: 2300, az: -40, el: -14, fov: 50, shift: 60 }` | 9 | ✓ fumée, descente | ✓ | ✓ paroi + fumée | ✓ ≈ 55 % | ✓ moyeu, disque | ✓ disque, herbe couchée, glisse | plein, éclairé de côté (~) |
| B | **Sous le ventre** : les patins vus de dessous, le disque au-dessus, la fumée qui file, le ciel | `{ tx: -20, ty: 120, tz: 0, d: 1100, az: -25, el: -62, fov: 50, shift: 60 }` | 25 | ✓ | ✓✓ | ~ (ciel, pas de paroi) | ✓ forme jamais vue, mais moins reconnue | ✓ disque, patins | ✓ disque | ventre plein, peu de lumière (risque < 25 %) |
| C | **Trois-quarts face, au ras** : le nez qui arrive sur nous, l'herbe qui se couche devant, le col qui monte derrière | `{ tx: -60, ty: 150, tz: 0, d: 1800, az: -68, el: -6, fov: 44, shift: 60 }` | 5 | ✓ | ✓ | ✓ col + fumée | ✓ ≈ 50 % | ✓ moyeu | ✓✓ herbe, nez qui approche | plein, clé de face (~) |
| **D** | **Contre-jour sur le halo du soleil bas** : l'Écureuil plein, liseré clair, découpé sur le halo à l'horizon, la fumée noire en travers du halo | `{ tx: 0, ty: 200, tz: 0, d: 2400, az: -20, el: -5, fov: 46, shift: 60 }` | 12 | ✓ | ✓ | ✓ fumée sur le halo | ✓ ≈ 50 % | ✓ disque sur le halo | ✓ disque, fumée | **plein sur son halo** |

Recommandation : **A** (elle tient les six points et elle est déjà `POSE0`), **D** en concurrente directe si A reste sous 25 % (le halo du ciel compte dans la bande). B et C passent la barre seulement si la cellule pleine est bien éclairée. Celui qui orchestre choisit sur planche, colle `POSE0` (et l'`alt` de `FIRST`) dans `world.js`, AVANT les actes.

## acte1.js — 01 · MENACE (0 → `tobench` 19,29)

Part de `POSE0` et `FIRST`, sans coupe ; trois coupes au plus (la scène est une deuxième accroche). `rotor` tourne partout (`turnsOver(1, 1, …)`), `nr` 1 jusqu'à « ralentit ».

| instants | la voix | l'image (part du cadre du sujet) |
| --- | --- | --- |
| 0 → 1,28 | « Ton moteur *lâche*. » (0,68) | `POSE0` : l'hélico (≈ 55 % de la largeur) descend vers nous, `alt` 9 → 7, `travel` avance (≈ 3 m/s, il glisse le long du col) ; sur « lâche », `smoke` gonfle. Le sujet bouge dès l'image 1 (disque, herbe, glisse) |
| 1,28 → 3,24 | « Et ton hélico ne tombe +pas+ comme une pierre. » (2,52) | même plan : la caméra accompagne la glissade (travelling latéral lent) ; sur « pas », `D.punch` ; le disque tourne, régulier. Le titre-choc sort après « pierre » (kit) |
| 3,71 → 5,90 | « Pour ça, ta main gauche doit +baisser+ un levier. » (4,96 ; 5,40) | **coupe 1** (raccord : on entre par la bulle) `VIEW.lever` (≈ 35 %, la poignée et la main) : `ghost` 1 à `ghostAt` 0,55 → 0 sur « baisser », flèche veille vers le bas ; `litLever` 1 ; `co.add` « Levier » sur « levier » |
| 6,18 → 8,68 | « Mais sans moteur… le sol, tu le freines avec *quoi* ? » (7,48 ; 8,60) | la caméra plonge sous le ventre en suivant la tringle (par rapport) jusqu'à `VIEW.belly` (≈ 50 %) : les patins de dessous, le sol qui monte (`alt` 7 → 3) ; sur « quoi », tout se fige (`travel`, `alt` tenus) |
| 9,45 → 11,0 | « Avec toi, trois passagers. » (10,18) | **coupe 2** `VIEW.cabin` (≈ 45 %) : les quatre ; `alt` passe à la croisière (`FLIGHT.cruise` 450) sur la coupe, `vz` 0→2, `clock` 0 ; `n2` reste 0,7 |
| 11,19 → 13,3 | « Sous toi, la montagne, à deux mille mètres. » (11,98 ; 12,58) | la caméra sort par le haut et bascule au-dessus (`VIEW.above`, l'hélico ≈ 25 % bas dans le cadre, la montagne dessous) ; **chiffre géant 1** |
| 13,51 → 15,2 | « Au-dessus, ton rotor *ralentit*. » (14,50) | la caméra monte au rotor (`VIEW.head`, ≈ 60 %) : `nr` 1 → 0,86 (le disque passe signal sur « ralentit »), `D.punch` |
| 15,38 → 18,02 | « Une à deux secondes… pour baisser le +levier+. » (17,38) | **chiffre géant 2** ; on redescend le long du mât et de la tringle jusqu'au levier (`VIEW.lever`) : la main n'a pas bougé (`lever` 0,55) ; `clock` 0 → 1,2 (signal) |
| `tosystem` 18,12 → `tobench` 19,29 | *(silence)* « Alors… » | le temps s'arrête ; recul par rapport vers `VIEW.system` : `skin` 0, `shell` 0,35, `fs` 300 — la chaîne levier → pales → boîte, pleine dans le verre. L'acte 2 coupe d'ici |

Couture de sortie : `VIEW.system`, état `{ skin: 0, shell: 0.35, lever: 0.55, nr: 0.86, n2: 0.7, clock: 1.2, alt: 450 }`.

## acte2.js — 02 · AUTOPSIE (`tobench` 19,29 → `toprincipe` 29,02)

L'établi. `mood` 0. `explode` 1 tout l'acte (les gros plans se font sur l'éclaté).

| instants | la voix | l'image |
| --- | --- | --- |
| `tobench` 19,29 → 20,8 | « …on l'ouvre. » (19,43) | `benchCut` depuis `VIEW.system` (`origin: BENCHCUT_ORIGIN`, `state: { ...BENCHED, lever: 0.55, nr: 1, n2: 1, clutch: 1, clock: 1.2 }`) ; **sur « on »** `explode` 0 → 1 (0,9 s, `power2.out`), recul vers `VIEW.exploded` (la chaîne ≈ 80 % de la hauteur utile) |
| 20,88 → 22,3 | « Ton levier, le pas collectif, » (20,97 ; 21,69) | `VIEW.leverBench` (≈ 40 %) ; `litLever` 1 ; `co.add` « Pas collectif » ; `lever` 0,55 → 0,85 → 0,55 (il monte et descend) |
| 22,41 → 24,3 | « change l'angle de toutes les pales d'un coup. » (23,57 ; 24,01) | on suit la tringle jusqu'à `VIEW.headBench` (≈ 50 %) : sur « pales » `litBlades` 1, `co.add` « Pales » ; sur « coup », `lever` 0,55 → 0 : les trois pales pivotent ensemble |
| 24,57 → 26,3 | « Sous elles, la boîte de transmission. » (25,21) | descente le long du mât, `VIEW.boxBench` (≈ 45 %) ; `litBox` 1 ; `co.add` « Transmission » |
| 26,46 → 29,02 | « Et entre elle et ton moteur… la +roue libre+. » (27,29 ; 28,09) | glissement vers l'arrière le long de l'arbre jusqu'au moteur (`litEngine` sur « moteur », `co.add` « Moteur ») puis retour à la roue libre, `VIEW.wheelBench` (≈ 35 %) : `litWheel` 1, la plus claire, `co.add` « Roue libre ». Couverture : `eclate$` (28,41) |

Couture de sortie : l'établi, `VIEW.wheelBench`, éclaté.

## acte2b.js — 02 · AUTOPSIE, suite (`toprincipe` 29,02 → `tozero` 46,24)

| instants | la voix | l'image |
| --- | --- | --- |
| `toprincipe` 29,02 → 30,7 | « Pourquoi ton rotor tourne encore ? » (29,89) | **coupe** dans la scène, `VIEW.profile` (l'hélico ≈ 70 %, le disque de chant), `{ ...STAGED, alt: 300, lever: 0.55, nr: 0.9, n2: 0, smoke: 0.4, mood: 0 }` : le rotor tourne |
| 30,85 → 32,8 | « Levier baissé, tes pales s'aplatissent : » (31,13 ; 32,09) | `lever` 0,55 → 0 sur « baissé » ; les pales à plat sur « s'aplatissent » (lisible de profil) |
| 32,96 → 35,0 | « tu descends de sept à dix mètres par seconde. » (33,09) | `vz` 2 → 9, `alt` décroît (≈ 9 m/s : le sol défile vers le haut du cadre) ; **chiffre géant 3** |
| 35,29 → 38,0 | « Et l'air qui monte fait +tourner+ ton rotor, comme un moulin à vent. » (35,85 ; 36,29 ; 37,44) | sur « monte », `flow` 0 → 1 (les flèches traversent le disque de bas en haut) ; sur « tourner », `nr` 0,9 → 1 (veille), `rotor` accélère, `D.punch` ; la caméra glisse un peu sous le disque |
| `torepos` 38,23 → 41,6 | « En vol, ta roue libre embraye : ton moteur entraîne le rotor. » (39,37 ; 40,57) | **coupe** `VIEW.wheelBench` sur l'établi assemblé (`{ ...BENCHED, section: 1, gauge: 1, clutch: 1, n2: 1, nr: 1, slip: 0, lever: 0.55 }`, roue libre ≈ 35 %, le cadran à côté) : `chip-embraye` ; les deux bagues tournent ensemble, aiguilles superposées |
| 41,73 → 44,3 | « Elle n'attend qu'une chose : un moteur plus lent que lui. » (43,49 ; 43,61) | sur « plus lent » : `n2` 1 → 0,8, `slip` 0 → 0,25, `clutch` 1 → 0,3 (les rouleaux se desserrent), puis tout revient (c'est une démonstration) |
| 44,49 → `tozero` 46,24 | « Et là… ton moteur *lâche*. » (44,65 ; 45,65) | **coupe** sur « là » vers `VIEW.wide` (scène, `alt` 450, `skin` 1, `n2` 1, `smoke` 0) ; sur « lâche », `smoke` 0 → 1 au capot |

## acte3.js — 03 · RÉPONSE (`tozero` 46,24 → `toverdict` 61,79)

En coupes, un plan par souffle. `mood` 1 jusqu'à « Quatre à bord ».

| instants | la voix | l'image |
| --- | --- | --- |
| `tozero` 46,24 → 48,0 | « Un bruit. Une *détonation*. » (46,45 ; 47,25) | **coupe** plus près du capot (`VIEW.wide` resserré, ≈ 60 %) : `clock` 0 et court (signal) ; sur « détonation », `blast` 0 → 1 → 0, `smoke` 1, `jolt`, `n2` 1 → 0,3 |
| 48,17 → 49,8 | « La roue libre débraie ton moteur… » (48,77) | **coupe** sur la roue libre DANS l'hélico (`skin` 0, `section` 1, `VIEW.wheelIn`) : sur « débraie », `clutch` 1 → 0, `slip` grandit, `chip-debraye` |
| 49,92 → 51,4 | « et ton rotor tourne +seul+. » (50,81) | `VIEW.panel` (cadran ≈ 30 %) : les deux aiguilles se séparent (`n2` → 0), NR reste au vert ; `chip-aiguilles` ; ou recul jusqu'au rotor qui tourne |
| 51,60 → 52,7 | « Ta main baisse le levier. » (51,89) | **coupe** `VIEW.lever` : `lever` 0,55 → 0 sur « baisse » ; `clock` s'arrête (≈ 1,0, veille) |
| 52,85 → 53,6 | « Tu descends. » | `VIEW.wide` : `vz` → 9, `alt` décroît, `travel` avance |
| 53,73 → 56,0 | « L'air remonte dans ton rotor… il +tourne+. » (54,01 ; 55,53) | `VIEW.profile` : `flow` 1 ; `nr` 0,86 → 1 sur « tourne » (`trigger` 55,48), disque veille |
| 56,13 → 57,0 | « Le sol arrive. » (56,49) | **coupe** `VIEW.ground` (≈ 45 %) : `alt` 40 → 4, `threat` 1 |
| 57,13 → 58,7 | « Juste avant le sol, tu tires. » (58,25) | même plan : sur « tires », `lever` 0 → 0,8, `nose` 0 → 6 → 0, `vz` → 1, `nr` 1 → 0,9 |
| 58,85 → 59,6 | « Tu glisses. » (58,97) | `alt` 0, `skid` 0 → 1, `travel` + 9, `jolt` 0,4, `threat` 0, `vz` 0 |
| 59,74 → 61,6 | « Quatre à bord. Pas un +blessé+. » (60,05 ; 60,89) | **coupe** `VIEW.rear` (≈ 50 %) : `mood` 0 ; **chiffre géant 4** ; `nr` → 0,6 |

## fin.js — chute, comment, like, abo, boucle (`toverdict` 61,79 → 90,97)

| instants | la voix | l'image |
| --- | --- | --- |
| `toverdict` 61,79 → 65,3 | « Voilà le piège : tirer le levier trop tôt, pour rester en l'air… » (62,95) | **coupe** au cadre de l'accroche, figé (`POSE0`, l'état de `FIRST`, `smoke` 0,6) puis vers `VIEW.head` : sur « tirer », `ghost` 1, `ghostAt` 0 → 1, les pales se cabrent (`lever` → 1) ; `retitle` montré |
| 65,39 → 66,4 | « *cale* ton rotor. » | `nr` 1 → 0,7 (disque signal), `D.verdict` sur « cale » (`verdict`), barre du titre |
| 66,55 → 68,71 | « Sans moteur, pour voler, il faut +descendre+. » (68,35) | `lever` → 0, `nr` → 1 (veille), l'hélico descend ; « Descendre pour voler » sur « descendre » |
| `tocta` 69,38 → 74,1 | « Et le sol, tu le freines avec quoi ? Avec l'élan de tes pales : la seule énergie qui reste. » (71,67) | `VIEW.profile` au dernier mètre, au ralenti : `ring` 1 sur « l'élan », `energy` 1 → 0,1 pendant que `lever` monte et que les patins se posent |
| 74,22 → 77,43 | « En commentaire : toi, tu remontes en hélico… ou plus *jamais* ? » (75,83 ; 77,27) | `duelCall` (`aAt` `comment:remontes`, `bAt` `comment:jamais`) ; la porte avant gauche (`VIEW.door`) : `door` 0 → 1 sur « remontes », → 0 sur « jamais » |
| 78,21 → 81,25 | « Like : pour ton ami qui croit qu'un hélico tombe comme une pierre. » | `likeCall` ; orbite lente (`VIEW.ground` → avant-gauche) : `out` 0 → 1, `nr` → 0,3 |
| 81,70 → 88,6 | « Abonne-toi : prochain dossier, le portique antivol. Dans certaines étiquettes… » | `nextFile` (panneau 065) ; l'orbite continue |
| `toloop` 88,75 → fin | « Et quelque part, là-haut… » | coupe vers `POSE0` un peu plus loin, `FIRST` (voir « La boucle » : `rotor`, `alt`, `travel`) ; `D.loop` à `rewind` |
