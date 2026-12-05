# 064 · Hélicoptère sans moteur — les décors

Trois fichiers, un agent chacun, en parallèle : `episodes/064-autorotation/src/model.js` (le système, plein), `src/helico.js` (l'AS350 autour du système, ses quatre occupants, la fumée, l'air qui monte) et `src/col.js` (le col à ≈ 2 000 m, le ciel). Tous trois existent en **bouchon** (volumes gris, API définitive) : le film se construit, on remplace le fichier en entier en gardant exactement ce qu'il rend. Le contrat : `src/plan.js` (où tout se tient, sans import) et `src/world.js` (`FIRST`, `VIEW`, `BENCHED` / `STAGED`, `ROTOR_SPIN`, `turnsOver`, `NR_LOW`, `apply`). Recette : `docs/recette-agents.md`, `docs/memoire/regles-image.md`. Plan de mise en scène : `docs/064-actes.md` (son haut, et les lignes qui te concernent). Faits : `docs/faits/064-autorotation.md` et `064-contre-verification.md` — leurs « À ne pas dire » d'abord. **La voix est enregistrée** (90,97 s) : `npm run script -- 064`.

**Rien ne se réutilise tel quel** (vérifié au catalogue) : l'hélicoptère de `L04/bord.js` est un disque flou de pont, sans pales ni chaîne ; `027/col.js` est une route de nuit, `029/pente.js` une pente à 38° sous la neige, `037/ciel.js` une campagne en carrés. On **recopie des idiomes**, on n'importe rien de publié : le dôme de ciel (`037/ciel.js`, `domeMat`, lui-même pris au 026/007), le sol-masque et les courbes de niveau (`027/col.js`, en-tête « THE GROUND IS A MASK »), les pilotes assis de verre aux vraies mains (`031/cockpit.js`), `makeRotorDisc` (`L04/bord.js`, l. 1214) pour l'idée du flou, le `rotor` en tours et `turnsOver` du 036 (`036-eolienne/src/world.js`).

**Le repère** (`plan.js`, vérifié sur bouchon) : origine au sol des patins, sous le mât ; **nez vers −x**, y en haut ; la GAUCHE de l'hélico est **+z** (le pilote est à DROITE, −z ; le levier est à sa main gauche, entre les deux sièges avant). `az` 0 voit le flanc gauche, −90 le nez, 90 la queue. La clé vient de −x, +y, +z (avant-gauche, haut). **L'hélico reste à l'origine, le sol bouge** (`alt`, `travel`) ; `world.js` tourne l'hélico de `nose` (l'arrondi) autour du pied du mât. Sur l'établi, la racine du système est à `BENCH.at` = (0, −55, 0).

**Couleurs** : signal = la fumée et la détonation, le rotor qui cale (`nr` < `NR_LOW` 0,88 : le disque et l'aiguille NR), le sol qui arrive (`threat`). Veille = la roue libre embrayée, l'air qui monte et fait tourner le rotor, la zone verte et l'aiguille NR au vert, l'anneau d'énergie des pales, le levier fantôme. Ink = le reste. **Jamais montré** : le disque qui touche la poutre de queue (BEA § 3), l'hélico qui tombe comme une pierre, le rotor arrêté en vol, un blessé ; pas d'atterrissage « vitrine » (ça glisse, l'herbe et les cailloux volent). Aucun logo, aucune immatriculation, aucune grandeur affichée.

---

## `src/model.js` — le système (plein)

**À lire pour l'idiome** : `episodes/036-eolienne/src/model.js` (pales qui pivotent au pas, moyeu, `explode`, `lit…`), `episodes/017-irm/src/model.js` (pièces, ancres), `kit/lib/build3d.js`.

**Ce qu'il construit**, en cm, à ses places dans l'hélico (`plan.js` : `ROTOR`, `MAST`, `SWASH`, `BTP`, `SHAFT`, `FREEWHEEL`, `ENGINE`, `LEVER`, `LINKAGE`, `GAUGE`, `BENCH`, `SYSTEM`). **Une maquette à l'échelle du sujet** : places à peu près justes, tailles choisies pour se lire (la roue libre ≈ 26 cm de diamètre). Trois valeurs de gris, arêtes fines, `metal` ≤ 0,5.
- **Le levier de pas collectif** : pivot au plancher, bras vers l'avant, poignée tournante au bout ; il tourne de `LEVER.down` à `LEVER.up` avec `lever`. Le **fantôme** (`ghost`, `ghostAt`) : le même levier en veille translucide à `ghostAt`, et une flèche veille le long de sa course (vers le bas si `ghostAt` < `lever`, vers le haut sinon). Pas de main ici (helico.js la pose).
- **La tringlerie** (`LINKAGE`) jusqu'au **plateau cyclique** (`SWASH`), qui coulisse le long du mât avec `lever`, et les trois biellettes de pas jusqu'aux cornes des pales.
- **La tête rotor** (moyeu étoilé, trois manchons) et **les trois pales** (corde 35, rayon `ROTOR.r` dans l'hélico ; sur l'établi coupées à `BENCH.span` = 30 %, le bout qui s'efface en fondu). Les trois pivotent ensemble sur leur axe : pas = `ROTOR.pitchDown` → `pitchUp` avec `lever` (exagéré pour se lire, jamais dit). Elles tournent de `rotor` tours. **Le flou** : les seize instants par image (le plateau) étalent les pales à `ROTOR_SPIN` = 1,5 tr/s apparent — elles se lisent tourner, jamais un stroboscope ; ajoute un disque très léger (ink) qui prend du corps avec `nr`, **signal sous `NR_LOW`** (franc, pas de demi-teinte).
- **Le mât**, **la boîte de transmission principale** (`BTP`, carter sombre à nervures), **l'arbre** court vers l'arrière, **la roue libre** (`FREEWHEEL`) : deux bagues concentriques (côté moteur dedans, côté rotor dehors), des rouleaux coincés entre elles. `section` 1 : le carter de la roue libre (et un quart de la BTP) en coupe, les bagues et les rouleaux visibles. `clutch` 1 : rouleaux calés, lueur veille qui a un endroit (entre les bagues) ; 0 : rouleaux libres, la lueur s'éteint. Bague côté rotor : tourne avec `rotor` × un rapport visuel (≈ 3) ; bague côté moteur : la même chose **moins `slip` tours**. **C'est le cœur** : la pièce la plus claire de l'établi.
- **Le moteur** (turbine couchée sur le pont, à l'arrière, `ENGINE`), plein, sombre, une tuyère.
- **L'indicateur à double aiguille** (`GAUGE`) : cadran sombre, arc vert (veille), deux aiguilles épaisses (≥ 6 px à 270 px sur `VIEW.wheelBench` et `VIEW.panel`) : **NR** (rotor, la plus longue) et **N2** (moteur). Superposées quand `nr` = `n2` ; elles se séparent quand `n2` tombe. NR signal sous `NR_LOW`. Aucune graduation chiffrée. Sur le tableau de bord dans l'hélico (`GAUGE.panel`), en grand à côté de la roue libre sur l'établi (`GAUGE.bench`, visible avec `gauge`).
- **L'anneau d'énergie** (`ring`, `energy`) : un anneau veille autour du disque, plein à `energy` 1, qui se vide (un arc qui recule) quand `energy` baisse.
- **L'éclaté** (`explode`, établi seulement) : dans UN cadre vertical vu de `VIEW.exploded` — la tête et les pales montent le plus haut, le plateau sous elles, le mât, la BTP, la roue libre sort vers la caméra (+z) et un peu vers le haut, le moteur recule (+x), le levier et la tringlerie descendent vers l'avant. Rien derrière l'en-tête.

**API à rendre** (exactement) : `export function buildSystem()` → `{ root, A, parts, update(P, time, px) }`.
- `root` : re-parenté par `world.js` entre l'hélico (`craft`) et l'établi.
- `A` : `grip`, `lever`, `swash`, `head`, `tip` (bout d'une pale, qui tourne), `box`, `wheel`, `engine`, `gauge`, `centre`.
- `parts` : `{ lever, linkage, swash, head, blades, mast, box, shaft, wheel, engine, gauge, ghost, ring }`, chacune avec SES matières.
- `update(P)`, seize fois par image, aucune allocation. `P` : `bench` (1 établi), `shell` (dans l'hélico, inutile au système plein : lu pour rien), `lever`, `ghost`, `ghostAt`, `rotor`, `nr`, `n2`, `slip`, `clutch`, `section`, `gauge`, `explode`, `litLever`, `litBlades`, `litBox`, `litWheel`, `litEngine` (la pièce nommée luit faiblement veille), `ring`, `energy`, `mood`.

**Images à réussir** (liste fermée — poses de départ `VIEW`, réglées sur bouchons) :
1. `VIEW.whole` sur l'établi : la chaîne se lit sans légende — levier devant en bas, tringles qui montent, tête et trois moignons de pales en haut, boîte, roue libre, moteur derrière.
2. **L'éclaté** `VIEW.exploded` (`explode` 1), et la couverture (`episode.json` → `cover` : `eclate$`, el 30, shift −430, `litWheel` 1) : tout éclairé, la roue libre luit.
3. `VIEW.leverBench`, `lever` 0,55 puis 0 : le levier descend, le plateau coulisse ; `VIEW.headBench`, `lever` 1 puis 0 : les trois pales changent d'angle ensemble, lisible à 270 px.
4. `VIEW.wheelBench`, `section` 1, `gauge` 1 : (a) `clutch` 1, `n2` = `nr` = 1 (rouleaux calés veille, aiguilles l'une sur l'autre) ; (b) `clutch` 0, `slip` 0,4, `n2` 0,3 (rouleaux libres, bagues décalées, aiguilles séparées). **Les deux se distinguent à 270 px.**
5. `VIEW.boxBench` et `VIEW.engineBench` (`litBox`, `litEngine`) : chaque pièce se reconnaît seule.
6. Dans l'hélico, `VIEW.system` (`skin` 0, `shell` 0,35) : le système, l'élément le plus lisible sous le verre.
7. `VIEW.head` dans la scène : `nr` 1 (les pales se lisent tourner, deux images à 0,1 s d'écart) et `nr` 0,8 (disque signal).
8. `VIEW.profile` avec `ring` 1, `energy` 1 puis 0,3 ; `VIEW.panel` : le cadran du tableau de bord se lit.

**Propre au dossier** : AS350 = trois pales (moyeu Starflex) ; le levier est à la main GAUCHE du pilote assis à DROITE (contre-vérif, point 2). La roue libre est dans le module de sortie du moteur (EASA) : entre la boîte et le moteur, côté moteur. `rotor` est écrit par les actes (`turnsOver`) : ne l'anime jamais avec `time`.

---

## `src/helico.js` — l'AS350 autour du système

**À lire pour l'idiome** : `episodes/031-tcas/src/cockpit.js` (pilotes assis, mains réelles sur une commande, verre), `episodes/015-brin-arret/src/rafale.js` (un aéronef de verre aux pièces pleines), `kit/lib/figure.js`, `L04/bord.js` l. 1214–1331 (l'hélico de pont : à recopier en idée, pas en forme).

**Ce qu'il construit** (`AIRFRAME`, `SKIDS`, `TAIL_ROTOR`, `SEATS`, `DOOR`, `COWL`, `LEVER`, `ROTOR`) : une silhouette d'**Écureuil** qu'on reconnaît en un tiers de seconde — grande bulle vitrée bombée à l'avant, cabine courte, capots moteur et boîte en bosse sur le toit, poutre de queue fine qui monte vers la dérive, stabilisateur horizontal, rotor de queue à GAUCHE (+z) de la dérive (deux pales, il tourne avec `rotor` × ≈ 5), deux patins sur leurs deux traverses.
- **`skin`** : 1 = la cellule **pleine** (gris clair, peinture mate, arêtes claires, éclairée de côté par le soleil bas : la première image doit passer la barre des 25 % « éclairé ») ; la **bulle reste toujours de verre** (on voit dedans). 0 = tout de verre (`glass` + `asShell`, traits fins), pour montrer le système dedans. `shell` dose ce verre (0 : plus rien de la cellule).
- **Les quatre occupants** (`crew`) : silhouettes **pleines** (gris moyen, mates, lisibles derrière la bulle), assises à `SEATS` ; le pilote à droite, **sa main gauche sur la poignée du levier**, qui suit `lever` (même géométrie que `model.js` : `LEVER`). Jamais en gros plan, jamais la main seule. `out` : les quatre sortent et se tiennent debout dans l'herbe côté gauche (+z), à 1–3 m de l'hélico, sous le disque qui ralentit.
- **La porte avant gauche** (`door`, charnière `DOOR.hinge`, s'ouvre vers l'avant).
- **La fumée** (`smoke`) : panache noir qui sort du capot moteur (`COWL.exhaust`) et file vers l'arrière et le haut, racine éclairée signal ; **`blast`** : un éclair signal bref et une bouffée au capot (une lumière qui a un endroit, jamais un voile).
- **L'air qui monte** (`flow`) : des flèches veille qui montent du dessous et traversent le disque de bas en haut (une colonne, cinq à huit têtes et leur traîne, ≥ 1,8 px), lisibles de profil (`VIEW.profile`) et de loin (`VIEW.wide`). Elles vont plus vite quand `nr` est haut. Jamais vers le bas.

**API à rendre** : `export function buildHelico()` → `{ group, A, update(P, time, px) }`. `A` : `nose`, `cabin`, `pilot`, `hand`, `door`, `skids`, `exhaust`, `tail`. `P` : `shell`, `skin`, `crew`, `door`, `out`, `smoke`, `blast`, `flow`, `lever`, `nr`, `rotor`, `alt`, `mood`.

**Images à réussir** (liste fermée) :
1. **La première image** : les quatre candidates de `docs/064-actes.md` (fichier `.cache/planches/064/architecte/premiere-image.json`), sur le vrai décor, **éclairé ≥ 25 %** sur au moins deux.
2. `VIEW.cabin` : quatre silhouettes, la main du pilote sur le levier.
3. `VIEW.lever`, `lever` 0,55 puis 0 : la main suit la poignée.
4. `VIEW.belly` : les patins vus de dessous — aucune roue, aucun frein, ça se lit.
5. `VIEW.profile`, `flow` 1 : les flèches traversent le disque de bas en haut, lisibles à 270 px.
6. `VIEW.wide`, `smoke` 1, puis `blast` 1.
7. `VIEW.system`, `skin` 0, `shell` 0,35 : le système plein reste le plus lisible.
8. `VIEW.rear` avec `out` 1 ; `door` 1 vu de l'avant-gauche.

**Propre au dossier** : le BEA dit pilote + trois passagers ; personne n'est blessé à l'image. La queue n'est jamais touchée par le disque. Le rotor principal est à `model.js` : ne dessine pas de pales ici.

---

## `src/col.js` — le col, le ciel

**À lire pour l'idiome** : `episodes/027-voie-de-detresse/src/col.js` (en-tête : le sol-masque, la montagne en courbes de niveau, les falaises), `episodes/037-parachute/src/ciel.js` (le dôme et le sol qui monte avec `alt`), `episodes/029-airbag-avalanche/src/habillage.js` (crêtes lointaines).

**Ce qu'il construit** (`COL`, `FLIGHT`) dans le repère du sol (origine = le point de toucher), que `update` place à y = −`alt`·100 et glisse de +`travel`·100 en x. Fin de journée de septembre, à ≈ 2 000 m :
- **Le col** : un replat d'herbe (`COL.flat`), les deux arêtes qui montent de part et d'autre (`COL.ridge`), **la paroi rocheuse dans l'ombre** côté droit (`COL.wall`, −z : derrière l'hélico dans la première image), les vallées qui tombent aux deux bouts du col, des cailloux. Sol-masque noir (rien de plein éclairé en grand), la lumière vient des lignes : courbes de niveau, arêtes, herbe.
- **L'herbe** : des touffes en traits fins (≥ 1,8 px), qui se couchent en cercle sous le souffle du rotor quand l'hélico est bas (`alt` < ≈ 25, à pleine force sous 8, avec `nr`) — c'est ce qui bouge dès l'image 1 au premier plan.
- **Le ciel** : dôme à l'infini, noir en haut, une bande plus claire à l'horizon, **le halo du soleil bas** (`COL.sun`, ink, un cœur et une large couronne douce : jamais une lampe) — il donne le contre-jour de la candidate D ; crêtes lointaines en traits encre (`COL.crests`).
- **`threat`** : les lignes du sol autour du point de toucher passent au signal (franc), le sol qui arrive. **`skid`** : deux sillons dans l'herbe le long de `COL.slide`, de l'herbe et des cailloux projetés, qui retombent.

**API à rendre** : `export function buildCol()` → `{ group, A, update(P, time, px) }`. `A` : `spot` (le point de toucher, avec le sol), `wall`. `P` : `shell`, `alt`, `travel`, `threat`, `skid`, `nr`, `rotor`, `mood`. `world.js` ne bouge jamais `group`.

**Images à réussir** (liste fermée) :
1. La première image (avec helico.js) : herbe couchée au premier plan, paroi sombre derrière, halo (D).
2. `VIEW.above` à `alt` 450 : crêtes et pentes loin dessous, le col se lit comme un col.
3. `VIEW.profile` à `alt` 200 : le sol défile vers le haut du cadre (deux images à 0,5 s d'écart, `alt` 200 → 195).
4. `VIEW.ground` : `alt` 0 puis `skid` 1 et `threat` 1.
5. `VIEW.wide` à `alt` 300 : les montagnes derrière l'hélico, pas un fond vide.

**Propre au dossier** : col de Véry (Savoie) reconstitué, aucune image réelle ; ni route, ni balise, ni village (rien qui dise un autre lieu) ; l'altitude dite (2 000 m) est celle du sol.
