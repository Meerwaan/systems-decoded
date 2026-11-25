# 056 · Canadair — le plan de mise en scène

**La voix est enregistrée** (une prise, `eleven_v4_turbo`, **90,9 s**) : le minutage est RÉEL. Tout instant se lit dans le script — un des **73 repères** d'`episode.json` (vérifiés un par un sur la table : `npm run script -- 056 --verbose`) ou `D.times({ nom: "beat:mot" })` — **jamais un nombre de secondes en dur**. Les secondes ci-dessous servent à se repérer. Cinq fichiers, un agent chacun, deux par deux : `acte1.js` (0 → 21,66), `acte2.js` (21,66 → 40,00), `acte2b.js` (40,00 → 48,40), `acte3.js` (48,40 → 63,38), `fin.js` (63,38 → 90,93). Aujourd'hui des bouchons qui construisent : **réécris le tien en entier**. Forme : `episodes/017-irm/src/acte*.js` ; fin : `kit/template/src/fin.js` ; outils : `kit/lib/direct.js`, `kit/lib/blocks.js`. Les poses de `VIEW` / `MAPVIEW` sont **provisoires** (réglées sur bouchons) : pars de celles des journaux `docs/journal/056-canadair.md`, `056-mer.md`, `056-cote.md`, puis de `docs/056-actes-maj.md` s'il existe (ses lignes priment).

## La scène, et ce qu'on a le droit d'affirmer

Un soir (le soleil vient de passer : **jamais la nuit**), un feu de maquis sur une colline au bord de la mer. Un CL-415 descend, touche la mer à ≈ 130 km/h sans s'arrêter ; en 12 s, sur ≈ 410 m, ≈ 6 t d'eau entrent par deux écopes derrière le redan — **pas de pompe** : sa vitesse pousse l'eau. **Ton bateau est au MILIEU des 400 m**, à 17 m de la ligne de quille : l'avion l'atteint à mi-course (≈ 6 s : « Toi, moitié moins »). Plein, les écopes remontent seules, il décolle ; au-dessus de la colline, quatre trappes se déverrouillent et **le poids de l'eau les ouvre** (amortisseurs). Personne n'est blessé ; l'avion ne touche jamais ton bateau.
- **Les `voir` du `zero` (« ton bateau, tout près devant ») et de la `reponse` (« passe au-dessus de ton bateau ») ne tiennent pas** : l'avion dépasse ton bateau à ≈ 6 s (`run` 205, **≈ 42,8 s, sur « flotteurs »**). Au `zero` ton bateau est DERRIÈRE (dans la gerbe, ou hors champ) ; à « Il quitte la mer », l'avion ne passe au-dessus de rien.
- **À ne pas dire ni montrer** : une pompe ; un tube de Venturi ; une écope à côté du plongeur (aucune échelle entre eux) ; un avion qui capote ; un nombre de compartiments ; une hauteur ou une durée de largage. Le plongeur : le film ne tranche pas.

## L'en-tête : les 12 secondes de l'avion — tu ne l'écris jamais

- **L'horloge** (en grand) = ce qui reste des 12 s, lue sur `run` (`plan.js` → `fillLeft` : **12,0 s au toucher (`run` 0) → 0,0 s à 410 m**). Tu bouges `run`, l'en-tête suit. Elle tient sur l'établi (`run` tenu), passe **signal** pendant `brim`, lit 0,0 s de la chute à la boucle.
- **« Eau »** = `water` × 6 137 L (fiche DHC-515 [P]) : veille quand ça entre, signal pendant `brim`, retombe à 0 quand l'eau part sur le feu (baisse `water` avec `release`).

## Les deux repères — à lire avant de poser une caméra

- **L'avion ne bouge jamais** : origine, nez vers −z, aile droite +x, y 0 = la quille au redan. Toutes les poses de `VIEW` sont autour de lui : elles tiennent quels que soient `run`, `alt`, `over`.
- **La carte glisse dessous** (`run`, `over`) et **descend de `alt`** (la mer est à y = −alt·100). Un plan tenu DEPUIS la mer (ton bateau, un point de l'eau) bouge avec elle : écris sa pose en cm de carte (`MAPVIEW`) et passe-la par `onMap(pose, run, over, alt)` (`world.js`) aux deux bouts du plan, même durée et même ease (`"none"`) que `run`.
- `over` (0 la mer, 1 au-dessus de la colline) ne change que sur une coupe. **La caméra ne passe jamais sous la mer** sauf au plan du plongeur (`clear`), ni à travers la coque pleine, les flotteurs, ton bateau ou une personne ; elle traverse le verre.
- **Azimut** : `az` 0 DERRIÈRE l'avion (on regarde vers l'avant : ton bateau) ; −90 son flanc GAUCHE ; ±180 DEVANT (on regarde l'avion, la colline derrière lui). Clé de −x, +y, +z.

## Le ralenti

- **0 → `touch` (2,60)** : l'avion arrive à vitesse vraie, `run` −90 → 0 (`"none"`), `alt` 3 → −0,35 au toucher.
- **Acte 1, après le toucher** : ralenti ≈ 6 (≈ 5,7 m de `run` par seconde de film, `"none"`), puis `run` ralentit et **s'arrête vers 20,4** (« le temps suspendu ») : `HANDOFF.run` 105, `water` 0,26.
- **Établi (acte 2)** : `run` tenu (`HANDOFF`).
- **Acte 2b** : vitesse de l'histoire — `run` 105 → 410 de 40,00 à 48,40 (`"none"`, ≈ 36 m/s) : l'horloge descend en vraies secondes jusqu'à « Zéro ». `water` suit `run / 410`.

## Ce que tout acte respecte

- **Chaque phrase a sa démonstration, sur le mot** ; **tout ce que dit la voix est à l'image et chaque élément du cadre porte une étiquette simple** (Merwan, 15/11) — les étiquettes de ton acte sont dans `index.html` (liste dans ta section), **suffixées** (`-a` acte1, `-b` acte2, `-b2` acte2b, `-c` acte3, `-f` fin) : n'utilise que les tiennes. Une étiquette fixe à la fois en zone haute (436–790) : `chip(id, null, 96, 470, de, à)` pendant un mouvement.
- **Un acte commence par une coupe** à pose complète et état complet (`{ ...STAGED, … }`, `{ ...BENCHED, … }`, `{ ...OVERHILL, … }`, `{ ...NEXTED, … }`) ; l'acte 1 part de `POSE0` / `FIRST`. Il rend la main à l'instant où le suivant coupe ; rien ne déborde.
- **Chaque coupe est un raccord** (forme, objet, mouvement), posée quelques images AVANT sa phrase, dans un souffle. **Le moment fort se voit en entier, sans coupe dessus** (les trappes qui s'ouvrent, 60,56 : la caméra continue, `jolt` 0,9).
- **La caméra glisse** (`D.path`, pilote du 038 recommandé pour les plans calmes : la fin) ; un quart de tour en une seconde est une coupe ; une plongée par rapport (`shot(at, durée, pose, ease, fromD)`).
- **Lumière** : `fx, fy, fz` autour du sujet, `fs` sa taille (≈ 3 000 l'avion entier, ≈ 700 un gros plan, `SIZE` sur l'établi, ≈ 40 000 la colline, ≈ 100 000 la carte). **`mood`** : 1 sur la mer et au-dessus de la colline jusqu'à « sur le *feu* » (62,60) → 0 là, franchement ; 0 sur l'établi et dans la fin. Jamais à mi-chemin plus d'une demi-seconde.
- **`dof`** : `CLOSE` sur les seuls gros plans (`VIEW.belly`, `floatL`, `under`, `tanks`, `doorsUnder`, `drum`) ; ailleurs 0.
- Rien de fin qui défile vite (la mer à vitesse vraie en 2b) ; le rideau d'eau et la vapeur sont clairs : jamais plein cadre ; ce qui monte clair se fond avant l'en-tête. Toi, ton ami : de verre, jamais en très gros plan.
- **Un nombre de l'état ne porte jamais le nom d'une propriété de GSAP** : `FIRST` est fermé. S'il t'en manque un, « À changer ailleurs ».

## La grille de rétention, et les mots qui frappent

- **0 → 0,5 s** : c'est l'avion qui bouge (il fonce à 35 m/s : + 12 % par seconde), les hélices, la fumée ; pas de texte.
- **0,5 → 10 s** : chaque phrase sa démonstration ; **la gerbe éclate sur « l'eau » (2,60)** — le son est dans le souffle qui suit.
- **10 → 25 s** : un changement toutes les 2 à 3 s (un mouvement, une étiquette, une marque qui se dessine sur la mer), aucune plage lente de 2 s. **« Alors… on l'ouvre » seul dans son plan** : le temps s'arrête sous le ventre (gerbe figée), l'éclaté s'ouvre SUR « on » (`explode`, 21,80) — l'aspiration, le silence et les deux coups de la signature sont déjà dans `sfx`.
- **`D.punch`** (un par phrase au plus, jamais sur une coupe, jamais deux à moins d'une seconde) : `choc` 1,52 · `poser` 3,48 · `arreter` 7,36 · `combien1` 9,56 · `brule` 11,94 · `ventre` 18,34 · `ecopes` 30,72 · `principe:seconde` 39,32 · `repos:toujours` 47,61 · `lourd` 53,52 · `feu` 62,60 · `verdict` 64,82 · `vide` 67,98 · `filmer` 82,36 · `sol` 88,28.
- **La boucle** : la dernière image est `POSE0` / `FIRST` (`D.loop`) ; la dernière phrase (« Et pendant qu'elle essore… ») retombe sur « Un avion fonce sur ton bateau ».
- Les sons de structure (signature, souffles, portes d'acte, verdict, boucle) sont posés dans les souffles ; le `monteur-son` fera le reste après toi : ne touche pas à `sfx`.

---

## acte1.js

**01 · MENACE — 0 → `tobench` 21,66.** Part de `POSE0` et `FIRST` (sans coupe) ; **deux coupes au plus**. Rend la main sous le ventre, `run` tenu à `HANDOFF` (105), la gerbe figée. Étiquettes : `chip-canadair-a`, `chip-bateau-a`, `chip-colline-a`, `chip-gerbe-a`, `chip-eau-a`, `chip-mer-a`, `chip-toi-a`, `chip-ventre-a`.

| repère | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| 0 → `touch` 2,60 | « Un avion fonce sur ton *bateau*. » | `POSE0` (sur ton bateau, au ras de l'eau, longue focale) : l'avion de face à 290 m qui fonce, `run` −90 → 0 en vitesse vraie, `alt` 3 → 0,6 ; la caméra suit `run` par `onMap` (elle est SUR ton bateau). `chip-canadair-a` sur « avion » (0,44 → 2,4) ; `punch` sur `choc` (1,52) ; `chip-bateau-a` sur la proue si elle est dans le cadre | l'avion 44 → 60 % de la largeur ; la colline en feu, bande haute (y ≈ 520–700) |
| `touch` 2,60 → `promesse` 4,36 | « Il touche l'eau… sans se +poser+. » | **sur « l'eau »** : `alt` → −0,35, `spray` 0 → 1 en 0,15 s (les deux nappes, les deux panaches), `wake` → 1 ; le ralenti commence ; `chip-gerbe-a` (2,7 → 3,9). Sur « poser » : la coque continue de glisser, rien ne freine. **Coupe 1** dans le souffle 3,80 → 4,36 (raccord sur le mouvement : du bateau qui la voit venir au travelling qui la suit) | gerbes 30 % de la largeur sous l'avion |
| `promesse` 4,36 → 9,80 | « En douze secondes, il avale environ six tonnes d'eau. Sans s'arrêter. Toi, tu t'écartes de *combien* ? » | `VIEW.flank` : travelling latéral rasant à gauche, la mer qui file ; à « avale » (5,48) `intake` → 1, les têtes veille montent ; `chip-eau-a` en zone haute (6,2 → 7,8) ; « Sans s'arrêter » : `punch`, la caméra tient l'allure ; « Toi » (8,43) : `D.path` vers l'avant, par-dessus le poste (≈ 85° en 1,5 s, pas plus vite), jusqu'au **contrechamp** : ton bateau loin devant dans l'axe, qui grossit ; `chip-bateau-a` sur « combien » | l'avion 60 % → ton bateau 8–12 % |
| `scene` 10,72 → `devant` 12,66 | « Derrière lui, la colline *brûle*. » | **Coupe 2** dans le souffle (≈ 10,6) : devant l'avion, en hauteur, regard vers l'arrière (`az` ≈ 175, `el` 12) — l'avion en bas du cadre, la colline en feu derrière lui ; `chip-colline-a` sur « brûle » | l'avion 50 %, la colline le haut du cadre |
| `devant` 12,66 → `secondes` 16,82 | « Devant, quatre cents mètres de mer à raser… ton bateau au milieu. » | **grue par-dessus l'avion** (pas de rotation à plat : 180° à plat en 2 s est une coupe) : `el` 12 → 80 → 14, `az` 175 → 0, jusqu'à `VIEW.tail` ; `strip` 0 → 1 sur « quatre cents mètres » (13,22 → 13,9) ; `chip-mer-a` ; sur « bateau au milieu » (15,26) `chip-bateau-a` sur ton bateau dans la bande | la bande des 400 m du bas au haut du cadre |
| `secondes` 16,82 → 19,02 | « Douze secondes pour lui, pour remplir son +ventre+. » | l'horloge parle (≈ 10 s) ; la caméra plonge par rapport le long du fuselage jusque sous la coque (`VIEW.belly`, `seethru` → 1) ; sur « ventre » `chip-ventre-a`, `punch` | la coque 70 % |
| 19,02 → `tobench` 21,66 | « Toi, moitié moins. » … « Alors… » | sous le ventre, regard vers l'avant : par-delà l'étrave, ton bateau qui approche ; `chip-toi-a` (Toi / Moitié moins) ; puis **le temps s'arrête** : `run` ralentit et se fige vers 20,4 (`power2.out`), la gerbe se fige ; la caméra se pose sur le redan et les écopes. « Alors… » : rien d'autre | redan et écopes 50 % |

**Couture de sortie** : `VIEW.belly` (ou ta pose finale, à écrire dans ton journal pour l'acte 2) ; état `HANDOFF` (`run` 105, `alt` −0,35, `pitch` 4, `water` 0,26, `scoops` 1, `spray` 1), `mood` 1.

## acte2.js

**02 · AUTOPSIE — `tobench` 21,66 → `torepos` 40,00.** S'ouvre par `benchCut(D, { at: t.tobench, set: SET.BENCH, view: <la pose de fin de l'acte 1>, origin: BENCHAT, state: { ...BENCHED, ...HANDOFF, alt: 0, pitch: 0, spray: 0, intake: 0 } })` : raccord en place (un point de l'avion est au même endroit sur l'établi, décalé de `BENCHAT`). `setAct(tl, 2, t.tobench)`. Étiquettes : `chip-coque-b`, `chip-ailes-b`, `chip-reservoirs-b`, `chip-plancher-b`, `chip-redan-b`, `chip-ecopes-b`, `chip-ecope-b`, `chip-reservoir-b`, `chip-eau-b`, `chip-mer-b`, `chip-debit-b`. `co.add` pour rien d'autre.

| repère | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| `tobench` 21,66 → 23,27 | « on l'ouvre. » | **seul dans son plan** : sur « on » (`explode` 21,80) `explode` 0 → 1 (1,2 s, `power2.out`), la caméra recule par rapport jusqu'à `VIEW.exploded` | l'éclaté 80–100 % |
| `eclate` 23,27 → 26,16 | « Un Canadair, c'est une coque de bateau, avec des ailes. » | sur « coque » (24,36) `litHull`, `chip-coque-b` ; sur « ailes » (25,60) `litWings`, `chip-ailes-b` (la coque s'éteint) ; la caméra tourne lentement (`path`, 6–15° par clé) | idem |
| 26,16 → 28,84 | « Dans son ventre, des réservoirs, sous le plancher. » | « réservoirs » (27,04) `litTanks`, `chip-reservoirs-b` (l'eau à 0,26 se voit dedans) ; « plancher » (28,08) `litFloor`, `chip-plancher-b` | réservoirs 30 % |
| 28,84 → `principe` 31,77 | « Et dessous, derrière une marche… deux +écopes+. » | sur « dessous » la caméra descend sous la coque (`VIEW.under`, ≈ 34° en 1 s) ; « marche » (29,88) `litStep`, `chip-redan-b` ; les écopes rentrent (`scoops` → 0 vers 29,9) puis **sortent sur « écopes »** (30,72 : `scoops` 0 → 1, `litScoops` 1, veille), `chip-ecopes-b`, `punch` | redan + écopes 50 % |
| `principe` 31,77 → 32,99 | « Pourquoi ça monte ? » | `explode` → 0 et `section` 0 → 1 (31,8 → 32,6), `path` vers `VIEW.section` (de profil, à gauche) ; sur « monte » (32,16) `intake` 0 → 1 : l'eau grimpe le conduit ; `chip-eau-b` | la coupe 80 % de la largeur |
| 32,99 → 36,08 | « Pour l'écope, c'est la mer qui fonce à cent trente kilomètres-heure. » | « l'écope » (33,04) `chip-ecope-b` sur l'embouchure ; « la mer qui fonce » (33,76 → 34,28) `stream` 0 → 1 : les lignes de courant filent sous la coque, vers l'arrière ; `chip-mer-b` en zone haute sur « 130 » (34,72 → 36,0) | idem |
| 36,08 → `torepos` 40,00 | « Et l'eau qui arrive vite pousse fort : environ cinq cents litres par +seconde+. » | « pousse » (37,08) : les lignes qui frappent l'embouchure passent veille et montent vite ; `water` 0,26 → 0,30 (pas plus : l'horloge est tenue) ; `chip-reservoir-b` sur le réservoir (37,6) ; « litres » (38,84) `chip-debit-b` en zone haute jusqu'à 39,9 ; `punch` sur « seconde » (39,32) | idem |

**Couture de sortie** : l'établi, `section` 1, `stream` 1 — l'acte 2b coupe à 40,00. Propose ici la **couverture** (instant `eclate$`, `el` ≥ 28, éclaté, écopes veille, sous « Système Décodé ») dans ton message final.

## acte2b.js

**02 · AUTOPSIE, le repos — `torepos` 40,00 → `tozero` 48,40.** Coupe à `torepos` (raccord : de la coupe de profil à l'avion entier qui glisse, même côté gauche) : `cut(t.torepos, SET.SEA, VIEW.xray, { ...STAGED, ...HANDOFF, seethru: 0 })`. **`run` 105 → 410 en `"none"` jusqu'à `tozero`**, `water` 0,26 → 1 avec lui. L'horloge descend en vraies secondes. Pas de `setAct` (on reste en 02). Étiquettes : `chip-reservoirs-b2`, `chip-flotteur-b2`, `chip-flotteurs-b2`, `chip-alourdit-b2`, `chip-ecopes-b2`, `chip-bateau-b2`.

| repère | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| `torepos` 40,00 → 42,80 | « L'eau remplit les réservoirs, bas et au centre. » | `VIEW.xray` (trois-quarts avant, aux rayons X, `shell` ≈ 0,6) : le niveau monte à vue ; « remplit » (40,36) `litTanks` ; `chip-reservoirs-b2` sur « centre » (42,12) | l'avion entier 80 % |
| 42,80 → 45,52 | « Au bout des ailes, deux flotteurs gardent l'avion droit. » | `path` le long de l'aile gauche jusqu'au flotteur (`VIEW.floatL`) ; `bank` → −1,5 (aile gauche basse), sur « flotteurs » (43,80) `floatL` 1, `litFloats`, `chip-flotteur-b2` ; sur « droit » (44,92) `bank` → 0 : le flotteur redresse l'avion. **À 42,75 l'avion dépasse ton bateau** (à droite, à 17 m) : si un cadre le montre lisiblement, `chip-bateau-b2` ; sinon on ne le force pas | le flotteur 35 % |
| 45,52 → `tozero` 48,40 | « Il s'alourdit… et les écopes boivent *toujours*. » | « s'alourdit » (45,64) : `alt` −0,35 → −0,55, la coque s'enfonce, `chip-alourdit-b2` ; « et les écopes » : `path` vers le ventre (`seethru` 1) : les écopes boivent, gerbe ; `chip-ecopes-b2` (46,9) ; `punch` sur « toujours » (47,61) ; `water` atteint 1 à 48,40 | écopes 40 % |

**Couture de sortie** : sous le ventre, `run` 410, `water` 1, `alt` −0,55.

## acte3.js

**03 · RÉPONSE — `tozero` 48,40 → `toverdict` 63,38.** En coupes, un plan par souffle. `setAct(tl, 3, t.tozero)`. Étiquettes : `chip-plein-c`, `chip-sorties-c`, `chip-lourd-c`, `chip-remontent-c`, `chip-bateau-c`, `chip-colline-c`, `chip-trappes-c`, `chip-poids-c`, `chip-amortisseur-c`, `chip-feu-c`.

| repère | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| `tozero` 48,40 → 49,96 | « *Zéro*. Plein. » | coupe (raccord : des écopes au réservoir qu’elles remplissent) : `VIEW.tanksSea` (`{ ...STAGED, run: 410, water: 1, alt: -0.55 }`) ; l'horloge à 0,0 ; `chip-plein-c` sur « Plein » (49,28) | réservoirs 50 % |
| 49,96 → 52,64 | « Si les écopes restent sorties, l'eau entre encore. » | coupe au ventre (`VIEW.belly`, `seethru` 1) : les écopes sorties, `intake` 1 ; `chip-sorties-c` (50,3) ; « l'eau entre encore » (51,44) : `brim` 0 → 1 — l'eau signal, l'horloge et « Eau » passent signal | écopes 40 % |
| 52,64 → `reponse` 54,39 | « Et l'avion devient trop *lourd*. » | l'avion entier (`VIEW.xray` ou plus bas) : `alt` → −0,7, `bank` → 2 : l'aile droite penche vers la vague, `floatR` 1 ; `chip-lourd-c` ; `punch` sur « lourd » (53,52). Ton bateau : derrière, jamais « devant » | l'avion 80 % |
| `reponse` 54,39 → 56,00 | « Elles remontent. Seules. » | coupe au ventre dans le souffle (≈ 54,3) : `scoops` 1 → 0 sur « remontent » (54,56, 0,4 s), `intake` → 0, `brim` → 0 (l'en-tête redevient veille) ; `chip-remontent-c` sur « Seules » (55,32) | écopes 40 % |
| 56,00 → 57,00 | « Il quitte la mer. » | coupe (≈ 55,9) à `VIEW.takeoff` : `alt` −0,7 → 8 (`sine.in`), `pitch` → 8, `bank` → 0, `spray` → 0 dès que la coque quitte l'eau, `prop` 1 ; la mer tombe sous lui | l'avion 70 % |
| 57,00 → 57,96 | « La colline. » | coupe (≈ 56,9) au-dessus de la colline : `{ ...OVERHILL }` (`run` −160 → 40 en `"none"` jusqu'à `toverdict`) ; le front sous lui, la fumée ; `chip-colline-c` | la colline 70 %, l'avion 30 % |
| 57,96 → 59,40 | « Quatre trappes se déverrouillent… » | coupe (≈ 57,85) sous l'avion, `VIEW.doorsUnder` : « Quatre » `litDoors`, `chip-trappes-c` ; « déverrouillent » (58,64) `unlatch` 0 → 1 (quatre tics) — les trappes restent fermées | trappes 50 % |
| 59,40 → 61,12 | « …et c'est le poids de l'eau qui les +ouvre+. » | même plan, **sans coupe** : « poids » (59,76) `chip-poids-c` ; **sur « ouvre » (60,56)** `doors` 0 → 1 (0,5 s, `power2.out`), `release` 0 → 0,4, `water` 1 → 0,6, `jolt` 0,9 ; `chip-amortisseur-c` sur un amortisseur | trappes 50 % |
| 61,12 → `toverdict` 63,38 | « Environ six tonnes, sur le *feu*. » | coupe ou `path` vers `VIEW.dropWide` : le rideau tombe sur le front, `release` → 1, `water` → 0 ; l'eau touche vers 61,9 : `douse` 0 → 0,3 (la gerbe) → 1 (la vapeur), les flammes là meurent ; sur « feu » (62,60) `chip-feu-c`, `punch`, **`mood` 1 → 0** | rideau + front 70 % |

## fin.js

**La fin — `toverdict` 63,38 → 90,93.** Chute → ce qui est dû et le commentaire → like → prochain dossier → boucle ; rien du sujet après l'annonce. `kit/template/src/fin.js` pour la forme. Étiquettes : `chip-canadair-f`, `chip-vitesse-f`, `chip-poids-f`, `chip-axe-f`, `chip-500-f`, `chip-toi-f`, `chip-plongeur-f`, `chip-ami-f`, `chip-tambour-f`, `chip-beton-f` ; `#retitle` (« Ce qui le remplit » : « Une pompe » barré → « Sa vitesse ») ; `#duel` (« Vrai » / « Faux ») ; `#net` ; `#next` (Prochain dossier · 057 — « Environ 25 kilos de béton la gardent au sol. » — S'abonner pour l'ouvrir).

| repère | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| `toverdict` 63,38 → 65,62 | « Voilà son secret : il n'a *pas* de pompe. » | coupe : `VIEW.climb` (`{ ...OVERHILL, run: 400, alt: DROP_ALT + 60, water: 0, scoops: 0, douse: 1, fire: 0.4, mood: 0 }`) : l'avion vide qui remonte, la bande noire fumante dessous ; `retitle` (montre 63,6, barre sur `verdict` 64,82) ; `D.verdict(t.verdict)` | l'avion 40 %, la colline |
| 65,62 → 66,91 | « Sa vitesse le remplit. » | coupe (souffle 65,26 → 65,62) à l'établi, `VIEW.section` (`stream` 1, `intake` 1) : l'écope qui boit ; `chip-vitesse-f` ; `retitle` passe à « Sa vitesse » sur `fills` (66,34) | la coupe 80 % |
| 66,91 → `tocta` 68,97 | « Et le poids de l'eau le +vide+. » | même établi, la caméra descend : `doors` 0 → 1 sur « vide » (67,98), l'eau qui tombe (`release`) ; `chip-poids-f` ; entre l'écope et la trappe, **aucune pompe** ; le `retitle` sort avant 68,55 | idem |
| `tocta` 68,97 → 74,54 | « Et toi, tu t'écartes de combien ? Il lui faut plus d'un kilomètre de mer libre : reste à cinq cents mètres, au moins. » | coupe à la carte (`onMap(MAPVIEW.map, run, 0, alt)`, `{ ...STAGED, run: 0, strip: 1 }`) — l'avion sur une nouvelle passe, petit ; « kilomètre » (71,82) `axis` 0 → 1 (il se dessine), `chip-axe-f` ; « reste » (73,18) ton bateau sort de l'axe : `boatX` 17 → 500, `boatYaw` → −90 (73,2 → 74,4), `gap500` le suit ; `chip-toi-f` sur lui, `chip-500-f` sur « moins » (74,38) ; orbite lente | la carte entière |
| 75,08 → `like` 79,96 | « En commentaire : un Canadair peut aspirer un plongeur. Vrai… ou faux ? » | coupe (souffle 74,54 → 75,08) : `onMap(MAPVIEW.diver, …)`, `diver` 1, `clear` 1 — le plongeur sous la surface, l'avion qui passe loin au-dessus (sa coque, sa gerbe), **aucune écope à côté du plongeur** ; `chip-plongeur-f` sur « plongeur » (77,46) ; `duelCall(tl, { from: t.vrai - 0.5, aAt: t.vrai, bAt: t.faux, to: t.like - 0.3, toneA: null, toneB: null })` — **aucune couleur ne souffle la réponse** | le plongeur 30 % |
| `like` 79,96 → 83,08 | « Like : pour ton ami qui reste dans l'axe pour le filmer. » | coupe (souffle 79,10 → 79,96) : `onMap(MAPVIEW.pal, …)`, `pal` 1 : ton ami debout, téléphone levé, dans l'axe ; l'avion qui revient au loin (`run` ≈ −300 → −200) ; `chip-ami-f` sur « ami » (81,00) ; `likeCall` ; `punch` sur « filmer » | ton ami 25 % |
| `abo` 83,08 → `toloop` 89,07 | « Abonne-toi : prochain dossier, ta machine à laver, et environ vingt-cinq kilos de béton qui la gardent au sol. » | coupe à `abo` − 0,12 : `cut(…, SET.NEXT, VIEW.next, NEXTED)` — la machine aux rayons X ; `nextFile` (montre `prochain` − 0,15, fait à `prochain` + 0,7) ; `drum` 0 → 1,5 tour (le tambour démarre) ; `chip-tambour-f` sur « machine » (85,08), `chip-beton-f` sur « béton » (87,40) ; `punch` sur « sol » | la machine 45 % |
| `toloop` 89,07 → 90,93 | « Et pendant qu'elle essore… » | le tambour s'emballe (`VIEW.drum`, `drum` +3 tours) ; à `rewind` (89,28) **raccord sur le cercle** : coupe sur le disque d'une hélice de face (`{ ...STAGED, ...FIRST }`, une pose devant `A.engineL`), puis `D.loop({ at: t.toloop, rewindAt: t.rewind, fromD })` ramène la caméra à `POSE0` — **la dernière image est la première** (tire les deux côte à côte) | — |

---

## Les candidates de la première image

« Un avion fonce sur ton bateau. » Tirées sur bouchons (`.cache/planches/056/architecte/p1.jpg`, `p3.jpg`) ; à retirer sur les vrais décors, **notées sur les six points** de `docs/recette-agents.md` (événement en cours · perspective basse · menace derrière le sujet · forme reconnue, vue d'où on ne la voit jamais, ≥ 40 % de la largeur · le système déjà là, petit mais lisible · ça bouge par son sujet dès l'image 1). Les quatre sont prêtes à coller dans `.cache/planches/056/image0.json`.

**(a) La proue** — `POSE0` provisoire. Sur ton bateau, au ras de l'eau, longue focale (`fov` 24) : le Canadair de face à 290 m qui fonce, la colline en feu derrière lui, la traînée du feu sur la mer. **5,5 / 6** : en cours ✓ · basse ✓ · menace derrière ✓ · forme reconnue, d'où on ne la voit jamais (sur sa trajectoire), 44 % → 60 % ✓ · système : deux points veille sous le redan, ≈ 5 px — ½ · bouge par son sujet (+ 12 %/s, hélices, fumée) ✓. Risque : la proue n'entre pas dans une longue focale (`cote.js` lui donne un balcon clair ; sinon reculer au poste, `fov` 30).
`{ "at": 0.02, "label": "a proue", "pose": { "tx": 0, "ty": 0, "tz": -9000, "d": 20397, "az": 175.2, "el": -0.53, "fov": 24, "shift": -60, "side": -40, "roll": 0, "drift": 0, "dof": 0 }, "state": { "run": -90, "alt": 3, "pitch": 3 } }`

**(b) Le ras de l'eau, trois-quarts avant** — `VIEW.low`. La caméra vole avec l'avion à 1 m de l'eau, 60 m devant à gauche : l'avion énorme, la coque de bateau à 1 m de la mer, les écopes. **5 / 6** : en cours ✓ · basse ✓ · menace derrière ½ (la colline en partie) · reconnue, 90 % ✓ · système lisible ✓ · bouge : la mer file, mais l'avion est fixe dans le cadre ½. Ne montre pas « ton bateau ».
`{ "at": 0.02, "label": "b ras de l'eau", "pose": { "tx": 0, "ty": 200, "tz": -200, "d": 6500, "az": -150, "el": -1, "fov": 30, "shift": 160, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": { "run": -20, "alt": 1.2, "pitch": 3 } }`

**(c) Sous le nez** — `VIEW.nose`. Au ras de l'eau sous l'étrave, regard vers l'arrière le long du ventre : le fond en V, le redan, les écopes, la queue, la colline au-delà. **4 / 6** : en cours ½ (pour voir la gerbe il faudrait partir après le toucher, contre l'ordre de l'accroche) · basse ✓ · menace derrière ✓ · reconnue ✗ (un ventre vu d'en dessous) · système ✓ · bouge ✓.
`{ "at": 0.02, "label": "c sous le nez", "pose": { "tx": 0, "ty": 160, "tz": 300, "d": 2300, "az": 178, "el": -2, "fov": 44, "shift": 260, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": { "run": -10, "alt": 0.6, "pitch": 3 } }`

**(d) Au-dessus de ton bateau** — `MAPVIEW.overBoat`. 25 m derrière toi, 5 m au-dessus : ton bateau et toi debout au premier plan, l'avion qui arrive droit sur vous, la colline derrière. **4 / 6** : en cours ✓ · basse ½ · menace derrière le sujet ✓✓ (l'avion derrière ton bateau, le feu derrière l'avion) · reconnue ½ (l'avion à 33 %) · système ✗ · bouge ✓. Le « tu » le plus direct.
`{ "at": 0.02, "label": "d au-dessus de ton bateau", "pose": { "tx": 0, "ty": 100, "tz": -6000, "d": 23065, "az": 175.8, "el": 0.5, "fov": 30, "shift": 230, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": { "run": -60, "alt": 2, "pitch": 3 } }`

Si (a) est choisie, `POSE0` reste ; sinon `world.js` → `POSE0` et `FIRST` (`run`, `alt`) prennent la pose et l'état de la gagnante, et l'acte 1 se réécrit depuis elle.
