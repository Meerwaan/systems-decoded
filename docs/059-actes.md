# 059 · Canon à neige — le plan de mise en scène

**La voix est enregistrée** (92,13 s) : le minutage est RÉEL. Tout instant se lit dans le script — un repère d'`episode.json` (`cues` : 86, vérifiés mot à mot) ou `D.times({ nom: "beat:mot" })` — jamais une seconde en dur ; une durée est un écart entre deux repères. Les secondes ci-dessous servent à te repérer (`npm run script -- 059`). Quatre fichiers : `acte1.js`, `acte2.js`, `acte3.js`, `fin.js` (aujourd'hui des squelettes qui construisent, à réécrire en entier), contre `world.js` (`FIRST`, `POSE0`, `VIEW`, `BENCHED`, `STAGED`, `DRY`, `FOGGY`, `START`). Pars des poses des journaux des décors (`docs/journal/059-model.md`, `059-gerbe.md`, `059-piste.md`, `059-habillage.md`) : celles de `VIEW` ont été réglées sur des bouchons.

## La scène, et ce qu'on a le droit d'affirmer

Une piste encore en herbe, la nuit ; la station ouvre samedi (prévisionnel). **+2 °C par air sec** (30 %) : température humide **−2,8** → il neige. **−2 °C dans le brouillard** (100 %) : **≈ −2,0** → trop chaud : il refuse ; en marche, ses vannes se ferment, l'hélice ralentit, il s'arrête. Démarrage **vers −2,5** (un ordre de grandeur). « Chaque gramme évaporé en gèle environ sept » : un calcul (chaleur latente), dit « environ ». La nuit est un scénario (`sources`).

- **Jamais** : une durée de vol ou de gel affichée (pas de chrono de goutte), un nombre de buses, « une station météo », un ordre imposé à l'arrêt (vannes et hélice se montrent, la voix ne fixe rien), un mot sur l'eau ou le climat.
- Les nucléateurs : plusieurs, petits, SUR la couronne (moitié basse). La goutte, les billes, les tas : des maquettes, aucune taille.

## L'en-tête et la jauge — tu ne les écris jamais

- **`thermo`** (grand, `main.js`) : le thermomètre, « +2 °C » / « −2 °C » (entier, vrai signe moins). **`humid`** (« Humide ») : la température humide, une décimale ; « — » jusqu'au repère `humide` (44,28 s : la voix la nomme), puis veille à −2,5 ou dessous, signal au-dessus. `DRY` = { +2, −2,8 }, `FOGGY` = { −2, −2,0 } : une coupe vers la piste donne l'un des deux.
- **`gauge`** (0–1) : le panneau des deux aiguilles (`#gauge`), dans la zone haute, échelle −4 → +3 °C, la ligne « Démarre · −2,5 ». L'aiguille encre suit `thermo`, l'humide suit `humid` (signal dès qu'elle passe la ligne). En brouillard les deux se rejoignent à −2 : c'est l'image de « l'air se gorge d'eau ».
- Après `toloop`, tout lit `FIRST`.

## Les chiffres géants (`keyFigure`, `@kit/blocks.js`) — quatre, un à la fois, seul dans la zone haute

| acte | repère | valeur affichée | `keyFigure` | source | le plan sous lui |
| --- | --- | --- | --- | --- | --- |
| 1 | `dry` 2,60 (« Moins **deux** » 2,84) | **−2 DEGRÉS** | `at: t.dry + 0.09, hideAt: t.panne - 0.7, value: 2, prefix: "−", unit: "degrés", kicker: "Au thermomètre", tone: "signal", count: 0` | faits § 4 (table) | la gerbe qui se tarit, le canon cadré sous y 800 |
| 2 | `sept` 40,12 | **≈ 7 GRAMMES GELÉS** | `at: t.sept - 0.15, hideAt: t.torepos - 0.02, value: 7, from: 0, count: 1.2, prefix: "≈ ", unit: "grammes gelés", kicker: "Pour 1 gramme évaporé", tone: "veille"` | faits § 4 (chaleur latente, calcul) | la goutte et ses billes, sous y 800 |
| 2 | `seuil` 45,83 | **−2,5 DEGRÉS** | `at: t.seuil - 0.15, hideAt: t.brouillard - 0.05, value: 2.5, decimals: 1, prefix: "−", unit: "degrés", kicker: "Démarrage · en humide", tone: "veille", count: 0` | Wikipédia EN, TechnoAlpin [S] | le canon entier en marche, la sonde |
| fin | `trois` 72,54 | **−2,8 DEGRÉS** | `at: t.trois - 0.15, hideAt: t.commentaire - 0.53, value: 2.8, from: 2.0, count: 0.6, decimals: 1, prefix: "−", unit: "degrés", kicker: "Par air sec · en humide", tone: "veille"` | Wikipédia EN, table [S] | la gerbe qui repart blanche |

La zone haute, dans l'ordre : chiffre −2 (2,7–5,3) · `chip-oui` / `chip-non` (9,0–11,0, l'un après l'autre) · chiffre 7 (38,7–40,7) · chiffre −2,5 (45,7–47,3) · **jauge** (48,4 → ≈ 56,0) · titre barré (64,0–69,1) · chiffre −2,8 (72,2–75,1) · duel (75,1–79,1) · like · prochain dossier. Le reste des étiquettes est **ancré** sur la scène, hors de la zone haute.

## Ce que tout acte respecte

- **Chaque phrase a sa démonstration, sur le mot.** Une image « à peu près » se refait.
- **Un acte commence par une coupe** à pose complète et état complet (`{ ...STAGED, ...DRY, … }`, `{ ...BENCHED, … }`) ; il rend la main à la coupe du suivant ; rien ne déborde (étiquettes sorties avant). L'acte 1 part de `POSE0` / `FIRST`, sans coupe.
- **Chaque coupe est un raccord** (forme, objet, mouvement), posée quelques images avant sa phrase (les `to…` sont 0,05–0,14 s avant). **Une seule pause par souffle** : la voix de l'acte 3 n'a presque aucun souffle (54–63 s) : coupe sur les repères donnés, pas ailleurs.
- **Le moment fort se voit en entier** : les vannes qui claquent et l'hélice qui ralentit, sans coupe dessus.
- **`turns` ne fait que croître** (linéaire, `"none"`, ≈ 0,5 tour/s de film à pleine vitesse : à `fan` 1 les pales sont un disque, l'angle ne se voit pas) ; il décélère (`power2.out`) quand `fan` tombe. **`spray`** : 0 → 1 en ≈ 0,8 s (le front file), 1 → 2 en ≈ 1,2 s (la gerbe se vide) ; une coupe peut le poser à 1.
- **Lumière** : `fx fy fz` autour du sujet, `fs` sa taille (≈ 120 une buse, ≈ 400 la tête, `SIZE` 230 l'établi, ≈ 900 le canon, ≈ 3 000 la gerbe entière). **`mood`** franc : 1 dans l'acte 1 et l'acte 3 (la nuit trop douce, le brouillard), 0 sur l'établi et le principe, 0 sur « il s'arrête » (il a protégé la piste), 0 à la fin, 1 sur la boucle (`FIRST`).
- **Zones** : en-tête 236–410 · zone haute 436–790 (une chose à la fois) · sujet 440–1160 (sous 800 tant qu'un chiffre géant est là) · sous-titres 1248–1488 · rien d'important sous 1600 ni à droite de x 905 entre 880 et 1760. Planches AVEC l'en-tête (sans `--bare`).
- Mouvements `sine.inOut`, longs ; un recul par rapport (`shot(…, fromD)`) ; un quart de tour en une seconde est une coupe. La caméra traverse la gerbe et le brouillard (du verre, des gouttes), jamais le canon.
- **Sons** (`sfx`) : jamais sur un mot ; les sons du sujet sont posés après les actes par le `monteur-son`.
- `FIRST` est fermé : un nombre manquant s'écrit sous « À changer ailleurs ». 26 images lues au plus ; planches dans `.cache/planches/059/<ton fichier>/`.

## Les étiquettes (`index.html`, invisibles tant qu'un acte ne les fait pas entrer)

`chip-refuse` (Pas en panne / Il refuse, veille, sur `world.canon.A.lamp`) · `chip-oui` (À +2 / Oui, veille) · `chip-non` (À −2 / Non, signal) · `chip-samedi` (Ouverture / Samedi, signal, sur `world.piste.A.sign`) · `chip-eau` (Pas gelée / Eau, signal, sur `world.gerbe.A.splash`) · `chip-gorge` (L'air / Gorgé d'eau, signal, sur `world.piste.A.fog` — jamais en zone haute : la jauge y est) · `chip-sec` (L'air / Sec, veille, ancrée sur la gerbe, hors zone haute) · `#gauge` (par `gauge`) · `#retitle` (Ce qui décide : « Le thermomètre » barré → « Froid et sec ») · `#duel` (Ta neige ? Du canon / Du ciel) · `#net`, `.rail` · `#next` (060 ; fait « 9,3 M de foyers : heures creuses déplacées »). Pièces nommées par `co.add`, un ou deux mots, sans chiffre : « Vannes », « Couronne », « Nucléation », « Compresseur », « Hélice », « Sonde ».

## La première image — quatre candidates (planche sur les vrais décors, AVANT les actes)

Notées sur les six points (1 événement en cours · 2 perspective basse · 3 menace derrière · 4 forme reconnue vue d'où on ne la voit jamais, ≥ 40 % de la largeur · 5 système petit mais lisible · 6 bouge par son sujet) et sur la barre **éclairé ≥ 25 %** (bande 440–1160 ; mesuré ici sur bouchons gris, à remesurer). `"at": 0.04`, état `FIRST`. Fichier prêt : `.cache/planches/059/architecte/candidates.json`.

- **(a) De dos, la gerbe dans la nuit** — `POSE0` provisoire. `{ "tx": -250, "ty": 310, "tz": 0, "d": 900, "az": 70, "el": -4, "fov": 40, "shift": 120, "side": 0, "dof": 0 }`. Bas, derrière le canon à droite : capot et grille pleins, énormes, la gerbe blanche qui file vers la vallée, l'horizon signal au bout. 1 ✓ 2 ✓ 3 ✓ (l'horizon chaud, d'où viendra le brouillard) 4 ✓ (de dos, ≈ 55 %) 5 ~ (la sonde, le voyant ; la couronne est cachée) 6 ✓ (gouttes qui filent, hélice). **Éclairé 34 % sur bouchons.** Sujet plein sur son halo (la gerbe). Risque : la gerbe s'en va au lieu de venir.
- **(b) Trois quarts bas, sur le halo** — le `voir` du script. `{ "tx": -40, "ty": 300, "tz": 0, "d": 900, "az": -62, "el": -12, "fov": 32, "shift": 170, "side": 60, "dof": 0 }`. Le canon noir sur le halo du projecteur, la couronne veille face à nous, les premiers mètres de gerbe sombres vers la gauche. 1 ~ 2 ✓ 3 ✗ (le halo n'est pas une menace) 4 ✓ (≈ 45 %) 5 ✓ (la couronne allumée) 6 ~ (la gerbe sort du cadre vite). **19 % sur bouchons.** Sujet plein sur son halo. Risque : la gerbe blanche hors champ.
- **(c) Sous la gerbe** — `{ "tx": -500, "ty": 300, "tz": 0, "d": 1000, "az": -98, "el": -26, "fov": 46, "shift": 100, "side": 0, "dof": 0 }`. Au ras de l'herbe, la gerbe au-dessus qui remplit le haut, la neige qui tombe autour de l'objectif, le canon au fond. 1 ✓ 2 ✓ 3 ~ 4 ✗ (canon ≈ 20 %) 5 ✓ 6 ✓. **2 % sur bouchons** : ne passe que si la gerbe blanche remplit la bande.
- **(d) Contre-jour, long foyer** — `{ "tx": -200, "ty": 330, "tz": 0, "d": 3400, "az": -86, "el": -11, "fov": 12, "shift": 150, "side": 0, "dof": 0 }`. De loin, au-delà de la retombée, au téléobjectif : le canon (≈ 35 %) sur le halo, la gerbe qui arrive en arc vers nous, la neige au premier plan. 1 ✓ 2 ✓ 3 ~ 4 ✓ 5 ✓ 6 ✓. **6 % sur bouchons.** Sujet plein sur son halo.

---

## acte1.js

**01 · MENACE — de `POSE0` à `tobench` 21,94.** Un mouvement, deux coupes au plus (`toscene`, `sinon`). `mood` 1. Il FINIT sur `VIEW.head` (la tête de trois quarts sur le halo), état `STAGED` + `DRY`, gerbe pleine.

| repère | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| 0 → `choc` 1,80 | « Plus deux degrés, ce canon **neige**. » | `POSE0`, `FIRST` : la gerbe file ; orbite lente (6–10°) ; `D.punch` sur `choc` | canon 50 % |
| `dry` 2,60 → `verte` 4,68 | « Moins deux, parfois, ta piste reste *verte*. » | `thermo` 2 → −2 (0,4 s, l'en-tête plonge) ; **chiffre −2** ; `fog` 0 → 0,7 (un voile monte de la vallée) ; `valves` → 0, `spray` 1 → 2, `frozen` → 0,3, `fan` 1 → 0 (2 s) ; la caméra se lève et recule : canon sous y 800, l'herbe nue sous la gerbe qui s'éteint | canon 35 % |
| `panne` 6,12 · `refuse` 6,76 | « Il n'est pas en panne : il +refuse+. » | glisse vers `VIEW.cabinet` : le voyant (`ready` blip à 1,4 sur `panne`) ; `chip-refuse` sur `refuse` | armoire 40 % |
| `plusdeux` 8,36 · `oui` 9,00 · `moinsdeux` 9,72 · `non` 10,28 | « Alors pourquoi plus deux, oui… et moins deux, *non* ? » | recul vers le canon entier : sur « plus deux » `thermo` → +2, `fog` → 0, `valves` 1, `spray` 0 → 1 (la gerbe repart, blanche à « oui », `chip-oui`) ; sur « moins deux » `thermo` → −2, `fog` → 0,7, `spray` 1 → 2 (`chip-non` à « non ») | canon 40 % |
| `toscene` 11,10 (coupe) · `herbe` 12,61 | « Sous la gerbe, encore de l'*herbe*. » | `VIEW.under`, `{ ...STAGED, ...DRY, powder: 0.12 }` : au ras de l'herbe, la neige tombe, l'herbe encore visible | gerbe 60 % |
| `samedi` 14,31 | « Ta station ouvre samedi. » | le panneau passe (`VIEW.sign`), `chip-samedi` | panneau 25 % |
| `goutte` 15,26 · `vol` 16,10 · `geler` 16,69 | « Chaque goutte n'a que son vol pour geler. » | `hero` 1, `flight` 0,15 → 0,55, la caméra la suit (`VIEW.drop` qui avance avec `plumeAt(flight)`), `ice` 0 → 0,6 | goutte 8–12 % |
| `sinon` 17,22 (coupe) · `eau` 18,37 | « Sinon… elle retombe en *eau*. » | `VIEW.splash` : la goutte sombre tombe (`splash` 0 → 0,8 sur `eau`, → 1), `chip-eau` | éclaboussure 30 % |
| `suis` 18,94 → `tete` 19,94 → 21,94 | « Suis-la, depuis la tête du +canon+. » | la caméra remonte la gerbe (par rapport, `fromD`) jusqu'à `VIEW.head`, la tête sur le halo, tenue jusqu'à `tobench` (« Alors… » 21,34 s'y dit) | tête 60 % |

**Couture de sortie** : `VIEW.head`, `STAGED` + `DRY`, `spray` 1, `water` 1, `turns` qui court. Rien en zone haute après 11,0.

## acte2.js

**02 · AUTOPSIE — de `tobench` 21,94 à `tozero` 48,39.** 12 phrases, deux lieux : l'établi (« on l'ouvre », l'éclaté), puis la piste (principe, repos). `mood` 0.

| repère | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| `tobench` 21,94 · `explode` 22,08 | « Alors… on l'ouvre. » | `benchCut(D, { at: t.tobench, set: SET.BENCH, view: VIEW.head, origin: [0, 0, 0], state: { ...BENCHED } })` ; **l'éclaté s'ouvre SUR « l'ouvre »** (`explode` 0 → 1, 1,2 s) ; recul vers `VIEW.exploded` | système 70 % |
| `vannes` 24,12 | « L'eau passe ses vannes, » | `water` 0 → 0,5 (la tête de lumière monte la tour), `litValves`, « Vannes » | vannes 20 % |
| `couronne` 25,12 · `buses` 25,73 | « puis une couronne de buses. » | `water` 0,5 → 1 : la couronne s'allume buse par buse ; « Couronne » ; glisse vers `VIEW.ring` | couronne 50 % |
| `cette` 26,45 · `nucleation` 27,84 | « Et sur cette couronne… des buses de +nucléation+ : » | `VIEW.nucl`, `litNucl`, « Nucléation » | nucléateurs 30 % |
| `comprime` 29,20 · `grains` 30,48 | « leur air comprimé gèle les premiers grains. » | `nucl` 0 → 1 (l'air court du compresseur aux pointes, « Compresseur » si le cadre le tient), les jets blancs naissent sur « grains » | jets 30 % |
| `topiste` 31,11 (coupe) · `reste` 31,56 | « Et le reste ? » | `VIEW.fan` sur la piste, `{ ...STAGED, ...DRY, mood: 0 }` | bouche 50 % |
| `helice` 32,20 · `nuit` 33,64 | « L'hélice lance les gouttes dans la nuit. » | `litFan`, « Hélice » ; la caméra suit la gerbe hors de la bouche | gerbe 50 % |
| `sec` 34,64 · `arrache` 35,00 | « Un air +sec+ leur arrache de l'eau. » | très gros plan sur la goutte héros (`hero` 1, `flight` ≈ 0,3, d ≈ 60, `CLOSE`) : `vapor` 0 → 1 | goutte 35 % |
| `evapore` 36,04 · `refroidit` 37,24 | « En s'évaporant, cette eau refroidit la goutte : » | `ice` 0 → 0,8 (la coque blanche gagne le cœur) | goutte 35 % |
| `gramme` 38,72 · `sept` 40,12 | « chaque gramme parti en gèle environ sept. » | `beads` 0 → 0,5 (huit billes) sur « gramme », → 1 jusqu'à « sept » ; **chiffre ≈ 7** ; recul : billes et goutte sous y 800 | billes 40 % |
| `torepos` 40,72 (coupe) · `sondes` 41,00 · `froid` 41,80 | « Ses sondes mesurent le froid et l'eau dans l'air. » | `VIEW.probe`, `{ ...STAGED, ...DRY, mood: 0 }`, `litProbe`, « Sonde », `sense` | sonde 25 % |
| `humide` 44,28 | « Il en tire la température +humide+. » | une impulsion descend le câble (`sense`), l'en-tête affiche « Humide −2,8 °C » (seul : `main.js`) ; recul vers le canon | canon 45 % |
| `demarre` 45,08 · `seuil` 45,83 | « Il démarre vers moins deux et demi. » | **chiffre −2,5** ; le canon entier en marche sous y 800 | canon 40 % |
| `brouillard` 47,32 · `monte` 47,72 | « Et là… le *brouillard* monte. » | la caméra tourne vers la vallée (vers `VIEW.fogwide`) : `fog` 0 → 0,45, le banc qui monte | brouillard 40 % |

**Couture** : entrée `VIEW.head` (le raccord en place). Sortie à `tozero` : piste, `fog` 0,45, `DRY`, gerbe pleine. Couverture : propose un repère et une pose (`el` ≥ 28) de l'éclaté éclairé où l'eau luit.

## acte3.js

**03 · RÉPONSE — de `tozero` 48,39 à `toverdict` 63,85.** En coupes, un plan par souffle ; `mood` 1 jusqu'à « s'arrête ».

| repère | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| `tozero` 48,39 (coupe) · `descend` 49,20 · `zmoins` 49,80 | « Le thermomètre descend. Moins deux. » | `VIEW.wide`, `{ ...STAGED, ...DRY, fog: 0.45, mood: 1 }` ; `gauge` 0 → 1 ; `thermo` 2 → −2 (aiguille encre) ; `fog` → 0,8 | canon + gerbe 45 % |
| `gorge` 51,08 | « Mais l'air se gorge d'eau. » | le brouillard roule sur la piste, `chip-gorge` sur `A.fog` | brouillard 50 % |
| `remonte` 53,32 | « Et la température humide… *remonte*. » | `humid` −2,8 → −2,0 (franchit la ligne : signal) ; `fog` → 1, le canon avalé ; les deux aiguilles se rejoignent | canon 40 % |
| `toreponse` 54,12 (coupe) · `chaud` 56,28 | « Moins deux, en température humide. Trop *chaud*. » | le canon dans le brouillard ; `gauge` → 0 avant 56,1 ; `D.punch` sur `chaud` | canon 45 % |
| `retombent` 57,36 · `tapiste` 58,44 | « Trop de gouttes retomberaient en eau, sur ta piste. » | `frozen` 1 → 0,25 : des gouttes sombres tombent sur l'herbe, `splash` sur « piste » | gerbe 50 % |
| `tovannes` 58,99 (coupe) · `trigger` 59,87 | « Alors ses vannes se +ferment+. » | `VIEW.valves` : les trois vannes claquent l'une après l'autre (`valves` 1 → 0), la couronne s'éteint rampe par rampe, `spray` 1 → 2 | vannes 40 % |
| `rhelice` 60,44 · `ralentit` 60,88 | « L'hélice ralentit. » | vers `VIEW.fan` : `fan` 1 → 0, `turns` décélère, les pales redeviennent nettes | hélice 50 % |
| `assez` 61,84 · `arrete` 62,91 | « Plus assez froid… et il s'arrête. » | recul : le canon immobile dans le brouillard, l'herbe dessous ; `mood` 1 → 0 sur « s'arrête », le voyant reste veille | canon 40 % |

**Couture** : entrée `{ ...STAGED, ...DRY, fog: 0.45 }`. Sortie à `toverdict` : `fog` 1, `FOGGY`, `valves` 0, `fan` 0, `spray` 2.

## fin.js

**Chute → ce qui est dû → like → prochain dossier → boucle, de `toverdict` 63,85 à la fin.** Ordre du modèle (`kit/template/src/fin.js`). Le `voir` « écran partagé » ne se fait pas (pas de double canon) : la chute se joue dans le temps.

| repère | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| `toverdict` 63,85 (coupe) · `verdict` 65,22 | « Voilà son secret : ce n'est *pas* le thermomètre qui décide. » | le canon arrêté dans le brouillard (`FOGGY`) ; `retitle` (montré 63,95, barré sur `verdict`) ; `D.verdict(t.verdict)` | canon 40 % |
| `cfroid` 67,22 · `secheresse` 67,90 | « C'est le froid, et la +sécheresse+ de l'air. » | « Froid et sec » sur `cfroid` ; le brouillard redescend (`fog` → 0), `thermo` reste −2 | canon 40 % |
| `tocta` 69,52 (coupe) · `airsec` 71,18 · `trois` 72,54 · `neiger` 74,54 | « Et plus deux, alors ? Par air sec, ça fait presque moins trois, en température humide : assez pour neiger. » | la nuit sèche (`STAGED`, `thermo` 2, `humid` −2,0 → −2,8 sur `airsec`→`trois`), **chiffre −2,8**, `chip-sec` (ancrée, hors zone haute), la gerbe repart blanche sur « neiger » (`spray` 0 → 1) | gerbe 50 % |
| `commentaire` 75,58 · `canon` 77,26 · `ciel` 78,38 | « En commentaire : tu préfères la neige du canon… ou celle du *ciel* ? » | `VIEW.piles`, `piles` 0 → 1 ; `duelCall` (`aAt` `canon`, `bAt` `ciel`) — jamais de réponse tapée | tas 45 % |
| `like` 79,40 · `fichu` 81,96 | « Like : pour ton ami qui croit qu'à plus deux, c'est *fichu*. » | `likeCall` ; orbite lente sur la gerbe blanche, l'en-tête à +2 °C | canon 40 % |
| `toabo` 82,63 · `prochain` 83,48 · `enedis` 85,64 | « Abonne-toi : prochain dossier… » | `nextFile` (060, le fait sur `enedis`), `.rail` ; l'orbite continue, rien de neuf du sujet | canon 35 % |
| `toloop` 89,87 (coupe) · `rewind` 90,69 | « Et la nuit, quand il fait… » | `D.loop({ at: t.toloop, rewindAt: t.rewind })`, vers `POSE0` : dernière image = première | = `POSE0` |

**Couture** : entrée `{ ...STAGED, ...FOGGY, fog: 1, valves: 0, fan: 0, spray: 0 }`. Sortie : `FIRST` (tire la première et la dernière image côte à côte).
