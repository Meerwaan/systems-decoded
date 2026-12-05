# 065 · Portique antivol — les décors

Deux fichiers, un agent chacun, en parallèle : `episodes/065-antivol/src/magasin.js` (le lieu : la sortie d'un supermarché un soir de décembre, toi, ton sac) et `src/portique.js` (le système : les deux bornes, l'étiquette, le diapason). Tous deux existent en **bouchon** (volumes gris, l'API définitive) : le film se construit ; tu remplaces le fichier en entier en gardant exactement ce qu'il rend. Le contrat : `src/plan.js` (sans import : où tout se tient) et `src/world.js` (`FIRST`, `VIEW`, `BENCHED` / `STAGED`, `apply`). Le plan des actes : `docs/065-actes.md` (son haut et les lignes qui te concernent). Faits : `docs/faits/065-antivol.md` et `065-contre-verification.md` — leurs « À ne pas dire » d'abord. **La voix est enregistrée** (94,9 s) : `npm run script -- 065`.

**Rien au catalogue** (ni magasin, ni caisse, ni sac, ni portique) : deux décors neufs. Ce qui se reprend : `makeFigure` (`@kit/figure.js`) pour toi, la file, le vigile, la caissière ; `makeSurface` / `makePool` (`@kit/atmo.js`) ; l'idiome d'un intérieur aux rayons X avec comptoir et caisse : `episodes/063-distributeur/src/station.js` (lis ses fonctions de comptoir par `grep`, ne l'importe pas : ses cotes sont les siennes) ; d'un lieu public et de ses personnages : `006-defibrillateur/src/hall.js`.

**Repère** (`plan.js`, vérifié sur planche) : origine au milieu du passage entre les bornes, au sol ; **−z vers la sortie** (portes vitrées à z −270, la nuit derrière), +z vers les caisses ; **−x à GAUCHE quand on regarde la sortie : la borne qui APPELLE** ; +x : celle qui ÉCOUTE. `az` 0 : caméra dans le magasin, regard vers la porte ; −90 : à côté de la borne gauche, regard à travers le passage ; ±180 : près de la porte, regard vers les caisses. Clé de −x, +y, +z.

**Couleurs** : `signal` = l'alarme (voyants, rives des bornes), l'étiquette accusée (`blame`) ; `veille` = la lamelle, sa vibration, son écho, l'antenne qui écoute ; `ink` = le reste, et l'appel de la borne (l'anneau de la salve). Nuit de décembre, pas de bleu.

---

## magasin.js

**Ce qu'il construit** (cm, échelle vraie, `plan.js` : `STORE`, `DOOR`, `OUTSIDE`, `EXITLIGHT`, `COUNTER`, `TILLS`, `PAD`, `TILLBOX0`, `CASHIER`, `QUEUE`, `SHELVES`, `YOU`, `BAG`, `BOX`, `GUARD`, `PASSER`) :

- **Le magasin aux rayons X** : sol en grille (jamais plein), murs et plafond en coque de verre aux traits fins ; la façade de sortie et ses **deux vantaux vitrés coulissants** (`door`) ; derrière, **la nuit de décembre** : le trottoir, un lampadaire, quelques fenêtres — sombre, elle tient la zone haute derrière le titre-choc. Au plafond, au-dessus de la sortie, **la lumière de sortie** (`EXITLIGHT`) et sa flaque au sol : c'est le halo où passe le sac.
- **Les quatre caisses** (tapis le long de z, terminal, séparateurs), la caisse héros (`TILLS[1]`) et **son plateau de désactivation** (`PAD`, à fleur du comptoir près du scanner) : une plaque sombre aux arêtes claires ; `zap` fait monter de lui des anneaux de champ (ink, larges, lents) à travers ce qui est posé dessus. La caissière (verre) derrière.
- **La file** (`QUEUE`, 8 personnages de verre, `makeFigure`, plus pâles que toi) : face aux caisses ; `crowd` 0 → 1 leur tourne la tête puis les épaules vers le portique, **l'un après l'autre** (décalage ≈ 0,08 de `crowd` entre deux), jamais tous d'un bloc. Les rayons au fond (`SHELVES`), en traits.
- **Le vigile** (verre, un peu plus net que la file : il compte) à `GUARD.from`, près de la porte à droite ; `guard` 0 → 1 : deux pas vers toi jusqu'à `GUARD.to` (une vraie marche : jambes, bras), il te regarde.
- **Toi** (`makeFigure`, verre, `hands: "real"` pour tenir les anses) : tu marches vers la sortie le long de x = `YOU.x` ; **`walk` est ta distance à la ligne des bornes** (cm, + encore dedans) : ta foulée se calcule sur `walk` (une foulée ≈ 70 cm ; `walk` tenu = tu es arrêté, debout, figé). Le ticket (`receipt`) sort de la poche de ton manteau, côté caméra.
- **Le sac — le sujet de la première image** : un sac de courses en papier kraft **plein, clair, éclairé** (une des rares pièces pleines hors du système : la barre des 25 % « éclairé » l'exige), dans ta main gauche (`BAG.hand`), ses anses, son pli, son fond carré ; il balance avec ta foulée (amorti, pas un pendule de jouet). **`peek`** ouvre une **fenêtre aux rayons X** dans le bas de sa face −x et dans son fond : à 0 le sac est plein ; à 1 on voit dedans, en verre, les articles (deux ou trois formes simples), **la boîte** (pleine, sombre, arêtes claires) et, collée sous elle, **l'étiquette** (le système, posé par `world.js` sur `A.tagMount`). Une poche latérale extérieure (`A.pocket`) où `world.js` glisse l'étiquette de l'autre magasin.
- **La boîte** (`BOX`, un coffret cadeau) : dans le sac (`atTill` 0) ou sur le tapis de la caisse héros (`atTill` 1), qu'elle parcourt jusqu'au plateau avec `slide`. **`glassBox`** la passe en verre (l'étiquette vue à travers, d'en haut).
- **Un autre client** (`passer`, verre) qui traverse le portique sans rien déclencher (le like).

**API** (exactement) : `export function buildMagasin()` → `{ group, A, update(p, time, px) }`.
- `A` (Object3D) : `bag` (centre du sac), `box`, `tagMount` (le dessous de la boîte, au centre, retourné : l'étiquette y pend face en bas, long côté le long de la boîte), `pocket`, `receipt`, `you` (ta tête), `guard` (sa tête), `crowd` (le milieu de la file), `till` (la caisse héros), `pad`, `door`, `exit` (le passage à hauteur de sac).
- `update(p, time, px)` — seize fois par image, aucune allocation. `p` :

| nombre | ce que tu en fais |
| --- | --- |
| `shell` | l'opacité des rayons X du magasin (0–1) |
| `walk` | ta place (cm de la ligne des bornes, + dedans) ; ta foulée et le balancement du sac s'en déduisent |
| `peek` | la fenêtre aux rayons X du sac (0 plein → 1 dedans visible) |
| `glassBox` | la boîte en verre (0 pleine → 1) |
| `receipt` | le ticket qui sort de ta poche (0 → 1) |
| `crowd` | la file se retourne vers le portique, l'un après l'autre (0 → 1) |
| `guard` | les deux pas du vigile (0 → 1) |
| `door` | les vantaux s'ouvrent (0 → 1) |
| `atTill` | la boîte dans le sac (0) ou sur le tapis de la caisse héros (1) — basculé sur une coupe |
| `slide` | sur le tapis, la boîte glisse jusqu'au plateau (0 → 1) |
| `zap` | le champ du plateau : anneaux qui montent à travers la boîte (0–1) |
| `passer` | l'autre client traverse (0 → 1 ; invisible à 0 et à 1) |

**Images à réussir** (liste fermée ; poses de départ dans `VIEW`, à recaler et à écrire dans ton journal) :

1. **La première image** (`POSE0`, `FIRST` : `walk` 110, `peek` 0,65) : sous le sac, le sac sur ≈ 40 % de la largeur entre y 800 et 1160, **éclairé à plus de 25 % de sa bande** (`look` l'écrit), les deux bornes de part et d'autre, entre elles les portes, la nuit et le vigile. À tirer aussi à 0,3 et 0,7 s (le sac avance et balance : il reste dans le cadre).
2. Les candidates B, C, D (`.cache/planches/065/candidates.json`, `docs/065-actes.md` → « Les candidates ») : C et D sont à contre-jour sur les bouchons (14 et 10 %) — dis si ton éclairage les sauve.
3. **« Tout le magasin se retourne »** (`VIEW.faceIn`, `walk` −8, `crowd` 0 → 1, `guard` 0 → 1, `alarm` 1) : toi figé entre les bornes au premier plan, la file derrière dont les têtes tournent une à une, le vigile qui entre par la droite. Lisible à 270 px.
4. **Le sac de près** (`VIEW.bagDive`, `peek` 0 → 1) puis **l'étiquette sous la boîte** (`VIEW.tagBag`, d 16, d'en bas) : **jamais noir sur noir** — vu d'en bas, le dessous de la boîte n'est éclairé par rien : la flaque de sortie renvoie une lumière basse, la lamelle a sa lueur. C'est de ce cadre que l'acte 2 coupe vers le banc (raccord sur la forme : l'étiquette blanche au même endroit de l'image).
5. **La caisse** (`VIEW.till`, `atTill` 1, `slide` 0 → 1) et **le plateau** (`VIEW.tillTag`, `glassBox` 1, `zap` 1) : la boîte en verre sur la plaque, l'étiquette dessous visible, les anneaux du champ qui la traversent. Aucun geste de caissière montré comme un mode d'emploi, aucune distance.
6. **La poche** (comment) : `stray` 1, l'étiquette de l'autre magasin dans la poche latérale, lisible de près.

**Propre au dossier** : personne n'est fouillé, personne ne touche personne, le vigile s'avance et c'est tout. Aucune enseigne, aucun logo, aucun prix. Le décembre se dit par la nuit et le froid derrière les portes (le décorateur ajoutera guirlandes et lumières) : pas de père Noël.

---

## portique.js

**Ce qu'il construit** (cm ; `plan.js` : `GATE`, `BORNE`, `EMIT`, `RECV`, `LOOP`, `LED`, `TAG`, `STRIP`, `BIAS`, `LIFT`, `FORK`, `BENCHAT`, `SYSTEM`) — trois constructeurs :

- **`buildPortique()` — les deux bornes** : deux panneaux d'acrylique debout (152 cm, 44 × 6, sur un socle bas sombre), vus **aux rayons X** (coque de verre aux rives nettes) ; dans chacun, **plein, l'antenne** : une boucle rectangulaire de fil (`LOOP`) — c'est ce qui compte ; en haut, **le voyant** (`LED`, un bandeau : veille au repos, signal en alarme, pulsation lente — jamais plusieurs éclats par seconde). La borne gauche (`EMIT`) **appelle** : `emit` lui fait lancer, toutes les ≈ 0,9 s, un anneau ink faible ; `salve` lance **une** salve, un anneau ink franc (un cœur clair, une traîne) qui traverse le passage jusqu'à la borne droite. La borne droite (`RECV`) **écoute** : `listen` allume sa boucle en veille. **L'écho** : `echo` 0 → 1 envoie un anneau **vert** de la lamelle (`p.from`, position du monde que `world.js` calcule) jusqu'à la boucle droite. `alarm` : voyants et rives des deux bornes en signal, la lumière rouge qui tombe sur le passage (une lumière qui a un endroit, jamais un voile).
- **`buildTag({ stray })` — LE système : l'étiquette AM**, 45 × 10 mm, **pleine**, trois pièces qui s'éclatent (chacune ses matières) : **la coque** (PVC blanc cassé, thermoformée, son bombé, **sa cavité** rectangulaire dessinée à l'intérieur) ; **la lamelle** (métal amorphe clair, brillant mais `metal` ≤ 0,5, libre dans la cavité — le cœur, la plus claire) ; **la bande de réglage** (plus sombre, aimantée : ses lignes de champ ink, fines arcs d'un bout à l'autre, se dessinent ∝ `bias` × max(`litBias`, 0,3 sur le banc)). Épaisseurs grossies pour se lire (`STRIP.t` 0,04). Éclaté **en couches, en travers de la caméra** (`LIFT` : bande en bas, lamelle au milieu sortie de sa cavité — le contour de la cavité reste dessiné autour d'elle —, coque en haut). **Dans la scène** (`bench` 0), la coque est assez translucide pour que la lamelle se voie dessous, verte quand elle vibre : c'est ce qu'on voit dans la fenêtre du sac. `stray` : la même, coque plus grise, autre impression (aucun logo).
  La lamelle **vibre** (`vib`) : un tremblement visible (≈ 5 à 8 Hz, exagéré : 58 kHz ne se voient pas), son allongement suit `stretch` (+12 %), et elle émet de petits anneaux **verts** ∝ `vib` (une respiration, pas un clignotement). `field` : des lignes de champ ink qui la traversent dans sa longueur et pulsent lentement. `sweep` 0 → 1 : un anneau ink qui balaie l'étiquette à son échelle (l'appel vu de près). `blame` : la rive de la coque en signal (l'accusée).
- **`buildFork()` — le diapason** (banc seulement, `FORK`) : acier clair, ses deux branches vibrent avec `vib` au même rythme que la lamelle (même fréquence à l'image).

**API** (exactement) :
- `buildPortique()` → `{ group, A, update(p, time, px) }` ; `A` : `emit`, `recv` (centres des boucles), `emitTop`, `recvTop` (voyants), `passage` ; `p` = `{ shell, emit, salve, echo, from, listen, alarm }`.
- `buildTag({ stray = false })` → `{ root, A, parts, update(p, time, px) }` ; l'étiquette **à plat, coque en haut (+y), long côté le long de x, centrée sur son `root`** ; `A` : `centre`, `coque`, `bias`, `strip`, `tip` ; `parts` : `{ coque, strip, bias }` ; `p` = `{ bench, explode, vib, stretch, field, sweep, bias, core, blame, litShell, litBias, litStrip }`.
- `buildFork()` → `{ root, A: { tip }, update(p, time, px) }` ; `p` = `{ fork, vib }` ; `root` posé à `FORK.pos` par toi.

| nombre | ce que tu en fais |
| --- | --- |
| `shell` | l'acrylique des bornes (0–1) ; les boucles restent pleines |
| `emit` | la borne gauche appelle, anneau faible toutes les ≈ 0,9 s (0–1) |
| `salve` | UNE salve franche de la boucle gauche à la droite (0 → 1 ; rien à 0 ni à 1) |
| `echo`, `from` | l'écho vert, de `from` à la boucle droite (0 → 1) |
| `listen` | la boucle droite allumée veille (0–1) |
| `alarm` | voyants et rives en signal, pulsation lente ; à 0, voyants veille |
| `explode` | 0 assemblée → 1 en couches (banc seulement : `world.js` passe 0 dans la scène) |
| `vib` | tremblement, anneaux verts, lueur de la lamelle (0–1) |
| `stretch` | l'allongement de la lamelle (0 → 1 = +12 %) |
| `field` | lignes de champ qui la traversent et pulsent (0–1) |
| `sweep` | un anneau ink qui balaie l'étiquette (0 → 1) |
| `bias` | aimantation de la bande : 1 lignes de champ, 0 neutre (la chute) |
| `core` | la lamelle seule, le reste en fantôme (0–1) |
| `blame` | la rive de la coque en signal (0–1) |
| `litShell`, `litBias`, `litStrip` | la pièce que la voix nomme luit faiblement veille |
| `fork` | le diapason visible (0 → 1, il monte du sol du banc) |

**Images à réussir** (liste fermée) :

1. **Le portique entier** (`VIEW.gateWide`, `emit` 1, `walk` 140) : deux bornes de trois quarts, les deux boucles lisibles à 270 px, un anneau en route.
2. **Chaque antenne** (`VIEW.emitClose` avec `emit` 1 · `VIEW.recvClose` avec `listen` 1) : la boucle pleine dans l'acrylique, ce qu'elle fait se lit sans légende.
3. **La salve** (`salve` 0,5) et **l'écho** (`echo` 0,5) dans le cadre de `POSE0` : l'anneau ink en travers du passage ; l'anneau vert qui part du sac vers la droite.
4. **L'alarme** (`alarm` 1 dans `VIEW.faceIn`) : deux bornes rouges, franches, qui encadrent toi.
5. **L'étiquette sur le banc** (`VIEW.benchTag`) puis **l'éclaté** (`VIEW.exploded`, `explode` 1) sous la ligne « Système Décodé », rien derrière l'en-tête ; **la lamelle seule** (`VIEW.core`, `core` 1, `litStrip` 1) : nette, claire, pas un néon qui bave (la lueur ≤ 3).
6. **La magnétostriction** (`VIEW.principe`, `field` 0,6, `stretch` 0 → 1) : l'allongement se lit d'une image à l'autre ; **le diapason et la lamelle qui chantent** (`fork` 1, `vib` 1) dans un même cadre.
7. **Dans le sac** (`VIEW.tagBag`, `vib` 1 puis 0,3) : la lamelle verte sous la coque translucide, ses anneaux ; `sweep` qui la balaie ; `blame` 1.
8. **La chute** (`VIEW.tillTag`, `bias` 1 → 0) : les lignes de champ de la bande qui s'éteignent, la lamelle qui reste ; `sweep` passe et elle ne bouge pas. Et la couverture : `episode.json` → `cover` (éclaté, `litStrip` 1, `vib` 0,5, el 30).

**Propre au dossier** : l'étiquette du sac est **une** étiquette AM (« certaines étiquettes ») : rien ne doit la donner pour « l'étiquette antivol universelle » (pas d'autre famille dessinée, pas de mot sur elle). Aucun geste pour l'ouvrir, la décoller ou la neutraliser hors caisse. Les anneaux et lignes de champ sont des images du champ : ils restent sobres (trois ou quatre arcs, pas une toile).
