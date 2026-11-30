# 060 · Heures creuses — les décors

Trois fichiers, un agent chacun, en parallèle : `episodes/060-heures-creuses/src/model.js` (le système, plein), `src/couloir.js` (le lieu : le couloir, le placard, le mur et le tableau du 016, la salle de bain, le ballon, la ligne 20 A) et `src/reseau.js` (la France et ses foyers, la courbe du réseau, les rangées de tableaux, la sirène du prochain dossier). Tous trois existent en **bouchon** : le film se construit, on remplace le fichier en entier en gardant exactement ce qu'il rend. Le contrat : `src/plan.js` (sans import) et `src/world.js` (`FIRST`, `VIEW`, `BENCHED` / `STAGED` / `MAPPED` / `ROOFED`, `apply`). Recette : `docs/recette-agents.md`. Plan de mise en scène : `docs/060-actes.md` (son haut et les lignes qui te concernent). Faits : `docs/faits/060-heures-creuses.md` (§ 4 et § 10) et `060-contre-verification.md` (« Reste ouvert »). **La voix est enregistrée** (91,7 s) : `npm run script -- 060`.

**On réutilise, on ne remodélise pas — et on ne touche jamais aux fichiers d'origine** : le mur, le tableau et sa rangée (`016-disjoncteur/src/wall.js`), le disjoncteur modulaire (`016-disjoncteur/src/model.js`, il devient le 2 A), la carte de France (`L02-poste-haute-tension/src/ligne.js` · `buildMap`). On les importe, on les pilote par leurs nombres, on masque ce qui ne sert pas, on ajoute à côté (modèles d'enveloppe : `018/cuisine.js`, `L01/car.js`).

**Le repère (plan.js)** : HOME est la pièce du 016 à sa propre origine — le mur est le plan z = 0, le couloir côté +z, l'épaisseur du mur jusqu'à z = −10, **la salle de bain derrière (z < −10)**. **Azimut vérifié** (`kit/lib/stage.js`, caméra en t + d·(sin az·cos el, sin el, cos az·cos el)) : az 0 dans le couloir face au mur, **az −90 à gauche (−x)**, ±180 dans la salle de bain ; `el` négatif = contre-plongée. La clé vient de −x, +y, +z : on filme entre az −20 et −70. Dans la rangée, de gauche à droite : **le contacteur (emplacement −1, le bout de rangée : rien à sa gauche, on voit son mécanisme depuis −x)**, le différentiel du 016 (0–1), **le 2 A (emplacement 2, la place du disjoncteur du 016)**, les disjoncteurs du 016 (3–8). Le Linky est à gauche du tableau et plus bas ; le ballon est accroché haut dans la salle de bain, ≈ 1 m derrière le mur et 1,9 m à droite du contacteur : depuis la caméra de l'accroche (trois quarts gauche, en contre-plongée), **sa résistance apparaît à gauche du contacteur, derrière le mur de verre** (vérifié sur bouchons, planche 2).

**Couleurs** : signal = la chaleur de la résistance (un code, jamais une incandescence blanche), les foyers qui chauffent à midi, la courbe qui touche la ligne rouge, les heures pleines ; veille = le système vivant (le petit courant de commande, la bobine qui tire, le halo du contacteur, les contacteurs au repos de 2022) ; ink = la structure et le courant de la ligne 20 A. Aucune main dans le cadre, personne. **Aucune coupure** : en 2022 la chauffe se déplace vers la nuit, aucun ballon ne refroidit, aucun tableau ne « coupe ». Aucun texte, aucun logo (ni Enedis, ni Linky écrit) : le « C16 » imprimé du disjoncteur du 016 ne doit pas se voir.

---

## `src/model.js` — le système (plein)

**À lire pour l'idiome** : la tête de `episodes/016-disjoncteur/src/model.js` (un module à taille vraie, son mécanisme dans le plan y–z vu de −x, `xray`, `explode` en deux étages, ancres) — c'est le modèle direct du contacteur ; `kit/lib/build3d.js`.

**Ce qu'il construit** (origine = **la base du contacteur**, `plan.js` · `HOME` à la maison, `BENCHAT` sur l'établi : le milieu de sa base, son dos sur le rail, sa face vers +z) :
- **Le contacteur jour-nuit** (`CJN` : 1 module, 1,8 × 8,5 × 7 cm, 20 A, deux contacts à fermeture). Deux demi-coques pleines (trois gris), que `xray` passe au verre là où elles sont (« capot de verre » de l'accroche : le mécanisme se voit, plein). Dedans, dans le plan y–z, vu de −x : **la bobine** (bobinage clair sur sa carcasse, son noyau et sa culasse), **l'armature mobile**, le ressort de rappel, le porte-contacts et **ses deux ponts mobiles face à leurs contacts fixes** (deux pôles), les quatre bornes de puissance (deux en haut, deux en bas, vis), les bornes de bobine A1/A2. Sur la face : **la manette à trois positions** (arrêt, auto, marche forcée), trois crans, **sans texte** ; à `knob` 1 elle pousse mécaniquement le porte-contacts (contacts fermés, bobine éteinte). Libertés permises pour lire à 270 px : la bobine et les ponts occupent toute la largeur du boîtier, les ponts plus épais que nature.
- **Le 2 A** : `buildSystem` du 016, importé tel quel, posé à `BRK.at` ; piloté par SES nombres (`handle` 1, `load` ≈ 0,3 × `cmd`, `litHandle` ← `litBrk`, `explode` sur l'établi si tu veux l'ouvrir aussi). Son « C16 » imprimé se masque (parcours de `root` à la construction) ; ne modifie pas le fichier du 016.
- **Le Linky** (`LINKY`, ≈ 13,5 × 17,5 × 5,5, illustratif) : boîtier plein clair, capot avant, **son écran** (un cadran de 24 h : 24 cases en anneau, les 8 heures creuses en veille, l'aiguille lit `hour` ; `plage` 0 → 1 fait glisser trois cases de la nuit jusqu'à midi le long de l'anneau — c'est l'image du calendrier, pas l'écran réel, `sources` le dit), son voyant (veille quand `dry`), deux boutons, le cache-bornes en bas ; dedans, **le relais du contact sec** près des bornes C1/C2 (`dry` le ferme : un geste qui se lit sur `VIEW.dry`). **Son câble d'arrivée** descend d'en haut (`SUPPLY`) : `downlink` y fait descendre une impulsion jusqu'au compteur. À la maison il est à `LINKY.home` (à gauche du tableau, plus bas), sur l'établi à `LINKY.bench` (au-dessus).
- **Les fils de commande** (fins, ≥ 1,8 px) : `CMD.A` (2 A → C1) et `CMD.B` (C2 → bobine) à la maison (tracés indicatifs : garde les extrémités) ; plus courts sur l'établi. `cmd` y fait courir une tête de lumière veille (0 → 0,45 sur A, → 1 sur B), puis le tient allumé : un filet.
- **Le halo** du contacteur à la maison : une nappe de lumière veille dégradée sur le fond du tableau, derrière lui (pas un disque à bord net : le bouchon en est un, c'est faux) ; `halo` 0–1. C'est lui qui rend le contacteur « éclairé sur son halo ».
- Le courant de puissance DANS le contacteur : quand `shut` et `power`, ses ponts portent le gros courant (encre). `clack` : une lumière qui a un endroit, entre les ponts et les contacts fixes (deux images de blanc chaud, meurt petite).
- **Sur l'établi** : `explode` ouvre la chaîne de haut en bas dans UN cadre vertical (`VIEW.exploded`) : le Linky capot ôté, son relais sorti ; le 2 A ; le contacteur, ses deux coques écartées en ±x, la manette vers l'avant, les ponts au-dessus, l'armature, **la bobine au centre** ; rien derrière l'en-tête. `heart` : le reste recule et s'éteint vers 0,25, la bobine monte un peu, seule, sur un halo veille.

**API à rendre** : `export function buildSystem()` → `{ root, A, parts, update(P, time, px) }`. `A` : `cjn`, `coil`, `contacts`, `knob`, `brk`, `linky`, `screen`, `dry`, `top`. `parts` : `cjn`, `coil`, `armature`, `contacts`, `knob`, `brk`, `linky`, `linkyCover` (chacune ses matières).

| nombre | ce que tu en fais |
| --- | --- |
| `bench` | 1 sur l'établi (Linky au-dessus, fils courts), 0 à la maison |
| `xray` | les coques du contacteur passent au verre (0 plein → 1 verre) |
| `shut` | l'armature et les deux ponts : 0 ouverts → 1 fermés |
| `coil` | la bobine alimentée : son champ, une lueur veille |
| `clack` | l'éclat au contact (une impulsion écrite par l'acte) |
| `knob` | −1 arrêt · 0 auto · 1 marche forcée (pousse les ponts) |
| `dry`, `cmd` | le relais du Linky ; la tête du petit courant puis le filet tenu |
| `halo` | la nappe veille derrière le contacteur, à la maison |
| `explode`, `heart` | l'éclaté ; la bobine seule |
| `plage`, `hour` | les cases du cadran ; son aiguille |
| `downlink` | l'impulsion qui descend le câble d'arrivée |
| `power`, `mood` | le gros courant dans les ponts ; l'ambiance (lu pour doser, jamais pour teinter le halo) |
| `litDry` `litBrk` `litContacts` `litCoil` `litKnob` `litLinky` | la pièce nommée luit faiblement veille |

**Images à réussir** (liste fermée — poses de départ dans `VIEW`, vérifie AVEC `couloir.js` si son agent a fini, sinon sur son bouchon) :
1. **L'accroche** (`POSE0`, `FIRST` à 0,04 s puis `shut` 1 + `clack` 1 à 0,15 s) : le contacteur plein sur son halo, coques de verre, la bobine qui tire, les ponts qui claquent — lisible à 270 px, **éclairé ≥ 25 %** sur la planche `look`.
2. `VIEW.hookMacro` (même état) : le mécanisme de près, `dof` 8.
3. `VIEW.cjn` à la maison (`STAGED` + `shut` 1, `coil` 1, `halo` 1) : le contacteur dans sa rangée, trois quarts.
4. `VIEW.knob` à `knob` −1, 0, 1 : la position se lit sans texte.
5. L'établi `VIEW.whole` : le Linky au-dessus, le 2 A, le contacteur, sur le halo.
6. **L'éclaté** `VIEW.exploded` (`explode` 1) : toute la chaîne dans un cadre vertical, sous « Système Décodé ».
7. `VIEW.dry` (`dry` 0 puis 1) · `VIEW.contacts` (`shut` 0 puis 1 + `clack`) · `VIEW.coil` (`heart` 1, `coil` 1 : la bobine ≈ 35 % du cadre).
8. `VIEW.dial` : `plage` 0 puis 1, `hour` 12 puis 3 : huit cases, l'aiguille, les cases déplacées.
9. La couverture (`cover` d'`episode.json`, `eclate$`, `el` 30, `shift` −520) : tout le système éclairé, quelque chose luit.

**Propre au dossier** : le contacteur est LE sujet de la première image — c'est la pièce la plus soignée du film (le 016 est la barre). Le halo est veille quel que soit `mood`. Le relais du contact sec est petit dans un grand boîtier : sur l'établi, son geste doit se lire seul.

---

## `src/couloir.js` — le lieu (aux rayons X)

**À lire** : la tête de `episodes/016-disjoncteur/src/wall.js` (son `update` lit `shell you kettle heater hotwire char fault dark others diff load` ; il rend `{ group, update, A, fx, you }`), `episodes/024-*/src/world.js` lignes 160-230 (comment le 024 le pilote), `kit/lib/atmo.js`.

**Ce qu'il construit** (repère HOME, origine du 016) :
- **Le mur et le tableau du 016**, importés tels quels (`buildWall`), pilotés : `you` 0, `kettle` 0, `heater` 0, `others` 1, `diff` 0, `load` 0, `dark` 0, `shell` ← `shell`. **À masquer une fois, à la construction** (parcours de `wall.group`, boîtes englobantes) : tout ce qui est entièrement à droite de x ≈ −100 (prise, multiprise, cordons, bouilloire, buffet, radiateur, toi), et le circuit du 016 (les tubes de phase et de neutre, leurs halos, la gaine : leurs matières sont dans `wall.fx.phase`, `fx.neutral`, `fx.conduit`, `fx.halos`) — notre contacteur n'est pas son disjoncteur. Garder : la dalle et l'ossature du mur, le coffret, le rail, le différentiel, les disjoncteurs 3–8, la barre de neutre, la grille du sol.
- **Le couloir** (+z, `COULOIR`) : la grille du sol, le mur d'en face à peine tracé, la ligne du plafond. **Le placard** (`PLACARD`) : son ouverture autour du tableau et du Linky, **sa porte ouverte** (verre, charnière à gauche, ouverte de 110°) — le décorateur y ajoutera la vie.
- **La salle de bain** (`BATH`) derrière le mur : son mur du fond à peine tracé, le sol, le plafond. **Le ballon** (`TANK`, 75 L, illustratif) : cuve de verre (`asShell`), ses deux fonds bombés, ses pattes de fixation, **son capot** en bas (plein, sombre) ; dedans, plein, **la résistance** (`ELEMENT`, verticale depuis la bride) et la canne du thermostat ; l'eau en volume à peine visible. `hot` : la résistance passe du gris au signal (couleur et un halo serré, jamais un blanc incandescent ni un voile) ; `convect` : de lentes ondulations qui montent autour d'elle (un shader, pas des particules qui scintillent).
- **La ligne 20 A** (`LINE20`) : du contacteur, dans le mur, sous le tableau, montée au plafond, à travers jusqu'au capot du ballon — gaine de verre, deux conducteurs pleins **nettement plus épais que les fils de commande** (« un petit courant en commande un gros » se voit à l'épaisseur). `power` : une tête d'encre épaisse court du contacteur à la résistance, puis la ligne reste allumée (tirets ≤ 1/7 de période par image).
- **`scan`** : une lumière qui a un endroit passe sur les modules de la rangée, un à un, de l'emplacement 8 au contacteur (`SCAN`), en s'éteignant derrière elle.

**API à rendre** : `export function buildCouloir()` → `{ group, A, wall, update(P, time, px) }`. `A` : `board`, `tank`, `element`, `cover`, `line` (le milieu de la ligne), `placard`.

| nombre | ce que tu en fais |
| --- | --- |
| `shell` | les rayons X du lieu (couloir, placard, mur et tableau du 016, salle de bain, cuve) |
| `tank` | le ballon visible (0 : cuve, résistance, capot, bout de ligne partis) |
| `hot`, `convect` | la résistance gris → signal ; l'eau qui ondule |
| `power` | la tête épaisse puis la ligne 20 A allumée |
| `scan` | la lumière qui court sur la rangée vers le contacteur |
| `mood` | lu pour doser la nuit du couloir, jamais pour peindre |

**Images à réussir** (liste fermée) :
1. **L'accroche** (`POSE0`, `FIRST` à 0,04 s et `hot` 1 à 0,9 s) : derrière le mur de verre, à gauche du contacteur, la résistance orange dans une cuve qu'on reconnaît ; **aucun trait aux rayons X qui domine** (le mur, le coffret, la cuve restent fins et sombres), le haut du cadre noir (zone haute au titre-choc).
2. `VIEW.tank` et `VIEW.element` : `hot` 0 → 1, `convect` 1.
3. « On suit le câble » : trois images le long de `LINE20` (sortie du tableau, plafond, capot) à `power` 1 : la ligne se lit, épaisse.
4. `VIEW.chain` (`shell` 0,35, `power` 1, `hot` 1, avec le système) : Linky, tableau, ligne, ballon d'un coup d'œil.
5. `VIEW.board` à `scan` 0,5 : un seul module allumé à la fois.
6. `VIEW.hookPlacard` : le couloir de nuit, la porte du placard ouverte, en contre-plongée.
7. Le recul `VIEW.rows` (avec les rangées de `reseau.js`, `shell` → 0) : le lieu s'efface sans couture.

**Propre au dossier** : sur bouchon, la caméra de l'accroche place la résistance à gauche du contacteur et un peu bas (le bas de la cuve frôle 1 186, le haut des cartes d'accroche) ; si tu dois déplacer le ballon, écris la ligne de `TANK` / `ELEMENT` / `LINE20` sous « À changer ailleurs ». Le ballon n'est jamais froid ni « coupé » à l'image.

---

## `src/reseau.js` — le réseau (la France, la courbe, les rangées, la sirène)

**À lire** : la tête de `episodes/L02-poste-haute-tension/src/ligne.js` et sa fonction `buildMap` (lignes 1077-1240 : contour, points semés, ordre d'allumage, shader en « le plus clair gagne ») ; le « rangs » de téléphones de `022-batterie-telephone/src/chambre.js` pour l'idiome des instances.

**Ce qu'il construit** :
- **La France** (set MAP) : `buildMap` du L02, importé tel quel (son `MAP` : 200 m de large, x à l'est, −z au nord ; Paris ≈ (−208, 0, −4743)). Ses points deviennent **des foyers** : encre faible au repos, **veille** quand `moved` les atteint (des vagues, « peu à peu »), **signal** quand `heat` les atteint (de Paris vers l'extérieur, avec du désordre). Deux voies : trois instances de `buildMap` (même graine : mêmes points), recolorées par leur `uInkC` et pilotées par leur `dots`, contours en double masqués ; ou un shader à toi en recopiant le contour (non exporté : on copie, on adapte). Les liens (`links`) restent éteints. Jamais deux couleurs sur un même point (le mélange MAX donne du blanc).
- **`wave`** : un anneau qui traverse la France depuis Paris (une bande lumineuse veille, ≥ 2 px, qui s'efface derrière elle).
- **La courbe du réseau** (`CURVE`) : un ruban (≥ 3 px) dressé au-dessus de la carte, le temps de 11 h à 14 h en x, la puissance en y ; `curve` la trace depuis la gauche (12 h 30 = 0,5) ; **la ligne rouge** (signal) ; `drop` 0 → 1 abaisse le pic de midi (l'ancien pic reste un instant en fantôme d'encre au-dessus, l'écart à 12 h 30 se voit). Aucun chiffre, aucune graduation : une maquette (la voix et le chiffre géant donnent 2,4 GW).
- **Les rangées de tableaux** (`rows`, groupe en repère HOME, origine = le coffret du film ; `world.js` le pose à `ROWS.origin`) : des coffrets de verre en instances avec leur rangée de modules pleins et, sur chacun, le petit repère du contacteur **au repos** (veille sombre). Sans celui du film (0, 0, 0). Lointains, ils fondent en points : pas de treillis qui grouille.
- **La sirène** (set ROOF, `SIREN`) : un faîtage et des tuiles de verre, le mât, une sirène électromécanique (moteur, carter du rotor et ses fentes ; le rotor plein) ; `cycles` : des anneaux de son qui montent et redescendent — un cycle à 1, trois à 3.

**API à rendre** : `export function buildReseau()` → `{ group, rows, siren, A, update(P, time, px) }` ; `A` : `paris`, `peak` (la courbe à 12 h 30), `limit`, `siren`.

| nombre | ce que tu en fais |
| --- | --- |
| `france` | la carte (0 invisible → 1) |
| `moved`, `heat` | part des foyers veille (heures creuses déplacées) ; part des foyers signal (qui chauffent) |
| `wave` | l'anneau depuis Paris |
| `curve`, `drop` | la courbe tracée et sa ligne rouge ; le pic abaissé |
| `rows` | les rangées de tableaux, tous au repos |
| `siren`, `cycles` | la sirène ; ses cycles |

**Images à réussir** (liste fermée) :
1. `VIEW.france` : `moved` 0,5 (une vague veille à mi-chemin) ; puis `heat` 1 (la France signal à midi).
2. `VIEW.france`, `heat` 1 puis `wave` 0,5 : l'anneau passe, derrière lui les points reviennent à l'encre (rien ne « s'éteint » en noir : la France reste dessinée).
3. `VIEW.curve` : `curve` 0,45 `drop` 0 (le pic touche la ligne rouge) ; `curve` 0,55 `drop` 1 (l'écart à 12 h 30).
4. `VIEW.rows` (`rows` 1, le lieu à `shell` 0,2) : des milliers de tableaux au repos, en profondeur.
5. `VIEW.siren` : `cycles` 0,5 et 2,5.

**Propre au dossier** : sous un chiffre géant (zone haute), la carte doit tenir dans y 800–1160 : vérifie `VIEW.france` avec `shift`. Aucun nombre de ballons n'est sourcé : les points sont « des millions » à l'œil, rien ne les compte.
