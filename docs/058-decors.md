# 058 · Hors-jeu — les décors

**Voix enregistrée (96,4 s).** Deux fichiers, deux agents en parallèle, **pas de décorateur séparé** : `stade.js` porte lui-même ses touches de vie. Le contrat : `episodes/058-hors-jeu/src/plan.js` (positions, en cm, sans import), `world.js` (`FIRST`, `VIEW`, `apply`) — lis les deux en entier, ils sont courts. Les bouchons sont en place : ton fichier existe déjà avec son **API définitive** (exports, signatures, nombres lus) ; tu remplaces chaque volume, tu gardes chaque export et chaque nom. Rien n'est réutilisé d'un autre dossier (aucun stade ni ballon au catalogue) sauf `kit/lib/figure.js` (les joueurs, le tireur, l'arbitre vidéo).

**Ce qui vaut pour les deux.** Échelle vraie (terrain 105 × 68 m, joueurs 1,76 m, ballon 22 cm, marge 5 cm). Le système est **plein** (le ballon et son capteur, les caméras de suivi, les semelles) ; tout le reste **aux rayons X** (stade, joueurs, filet). Trois couleurs : `signal` = l'orteil de trop et « refusé » ; `veille` = le capteur, les objectifs et les cônes des caméras, les squelettes, la ligne ; `ink` = le reste. **Aucun logo, aucun maillot, aucun numéro, aucune interface de diffusion, aucun motif d'un ballon de marque** (Euro 2024 est dit à la voix, jamais montré). Le capteur ne « regarde » jamais un joueur : aucun trait du ballon vers un pied. Rien n'affiche une distance de ce cas (l'orteil dépasse de `TOE.over` = 3 cm : reconstitué, jamais écrit).

**Qui dépend de qui.** `stade.js` importe `makeBoot` et `makeTrackCam` de `model.js` (le même soulier et la même caméra partout). Leurs signatures sont figées par le bouchon : l'agent de `model.js` ne les change pas, l'agent de `stade.js` code contre elles et récupère les vrais objets quand l'autre a fini.

---

## model.js

**Le système, plein : le ballon connecté, son capteur, et ce que l'acte 2 montre autour de lui sur l'établi.** ≈ ce que fait `episodes/007-siege-ejectable/src/model.js` pour l'idiome (pièces, `makePart`, `explode`).

**À construire.**
- **L'enveloppe** : 32 panneaux bombés (12 pentagones sombres, 20 hexagones clairs — le motif que tout le monde reconnaît en un tiers de seconde, générique, jamais celui d'un ballon de marque), coutures dessinées (traits fins), rayon 11. Trois gris : pentagones sombres, hexagones clairs, le capteur nettement plus clair encore (la pièce-héros). Chaque panneau (ou groupe de panneaux) a **ses propres matières** (il s'efface et il se soulève).
- **La vessie** (la chambre sous l'enveloppe) : une coque de verre (`glass` + `asShell`), ouverte en éclaté.
- **La suspension** : six à huit filins tendus de la paroi de la vessie au capteur (traits pleins ink, ≥ 1,8 px), qui tiennent le module au centre.
- **Le capteur inertiel** : un petit module plein (≈ 4 × 2,5 × 1,5 cm, générique, sans détail de fabrication), sa lumière veille (`heart` ≤ 3 : au-dessus, ça bave). Au repos : une respiration lente, jamais un clignotement.
- **La trace** (`trace`, `spike`, `stream`) : l'accélération contre le temps, un ruban veille d'≈ 40 cm suspendu au-dessus du ballon (le monde le place : `hero.trace`, il ne tourne pas avec le ballon), des points d'échantillon dessus (lisibles, pas un grain), qui défilent quand `stream` = 1 ; au contact, le pic monte (`spike`) et une marque verticale « date » le pic (ancre `A.peak` : l'étiquette « Contact daté » s'y accroche).
- **L'onde** (`wave`) : le front d'accélération, une lumière qui traverse les panneaux depuis le côté frappé (−x local) jusqu'au centre (0,7 : le capteur s'embrase), puis s'éteint (1). Une lumière qui a un endroit, pas un voile.
- **`squash`** : le côté frappé s'écrase contre le soulier (la déformation se voit à 270 px).
- **`xray`** : l'enveloppe passe en verre (ses coutures restent), on voit le capteur allumé à l'intérieur du ballon entier — c'est l'image 0 du film.
- **`makeBoot()`** : un soulier de foot, tige de verre, semelle et crampons pleins (gris foncé), bout (`A.toe`) avec sa lumière (`glow`, `hot` 0 ink → 1 signal, `fade`). Origine à la cheville, semelle à y = −8, pointe vers +z, **comme le pied de `kit/lib/figure.js`** (`stade.js` le fixe au pied de chaque joueur). Il se voit de près : c'est lui que l'acte 3 filme au ras de l'herbe.
- **`makeTrackCam()`** : une caméra de suivi (boîtier plein ≈ 70 cm, objectif veille, origine à l'objectif, regarde +z local), son **cône de vue en traits fins** (quatre arêtes et un contour, jamais un volume plein ni un voile vert), `flash` = une image prise (le cône s'allume un instant).
- **`buildLab()`** sur l'établi (places : `plan.js` → `LAB`, **provisoires**, à régler) : **le tireur** (une figure de verre, son soulier `makeBoot`, `kick` 0 armé → 1 le soulier sur l'enveloppe → 1,3 accompagné ; on ne voit que sa jambe dans les cadres serrés) ; **une caméra de suivi sur son mât** (`lab`) ; **le stroboscope** : un coureur lancé (figure de verre) sur deux images de caméra (`frames` 0,5 : image 1, pointe de pied derrière la ligne ; 1 : image 2, la même course **16 cm plus loin**, au-delà), la bande de ligne veille au sol, la flèche signal entre les deux pointes, et (`ticks`) **dix traits veille** qui datent la pointe de pied entre les deux images ; **la cabine de l'arbitre vidéo** (`booth`, sur le sol de l'établi, `SET.BOOTH`) : un bureau, un écran où un dessin simple (une bande de pelouse, la ligne, un point d'orteil — de la géométrie, pas de rendu de texture) montre l'image figée, l'arbitre vidéo assis (figure de verre, casque), `slide` sa ligne glisse sur l'écran et passe en veille.

**API (bouchon en place, à garder).** `buildModel()` → `{ root, parts, A, trace, pose(p, time) }` ; `buildLab()` → `{ group, A, kicker, cam, strobe, booth, update(p, time) }` ; `makeBoot()` → `{ group, A: { toe, heel }, set({ glow, hot, fade }) }` ; `makeTrackCam()` → `{ group, A: { lens }, set({ lit, cone, flash, reach }) }` ; `MODEL = { radius, sensor, bladder }`.
**Nombres lus.** `pose` : `explode xray squash wave heart trace spike stream`. `update` (lab) : `kicker kick lab frames ticks booth slide`. Ancres : `centre contact panel bladder suspension sensor peak` (ballon) ; `kickToe cam toeA toeB line screen operator` (lab).

**Les images à réussir (liste fermée).**
1. Le ballon entier sur l'établi, plein, de trois quarts, sur son halo (`VIEW.ball`, `az` −100) : le motif se lit en un tiers de seconde.
2. L'image 0 (`POSE0`, dans le stade) : `xray` 0,55, `squash` 0,6 contre le soulier du passeur, le capteur allumé au centre, petit mais lisible.
3. L'éclaté (`VIEW.exploded`, `explode` 1) : les panneaux soulevés en couronne (la moitié tournée vers la caméra d'abord), la vessie ouverte, la suspension et le capteur dégagés — chaque pièce se lit à 270 px.
4. Le capteur de près (`VIEW.sensor`, flou d'optique) sur sa suspension.
5. L'onde : trois instants (`wave` 0,2 · 0,5 · 0,7), du côté frappé au centre.
6. La trace : qui défile (`stream` 1), puis le pic daté (`spike` 1).
7. Le soulier sur le ballon (`VIEW.kick`, `kick` 1) : la pointe sur l'enveloppe, le ballon écrasé.
8. Le stroboscope (`VIEW.strobe`) à `frames` 0,5, 1, puis `ticks` 1 : la flèche de 16 cm, les dix traits, la ligne.
9. La caméra du laboratoire et son cône (on lit « une caméra »).
10. La cabine (`VIEW.booth`) : l'arbitre vidéo, son écran, la ligne qui glisse.

**Propre au dossier.** Le contact peut ne pas être un pied dans le vrai match (non sourcé) : ton soulier est générique, aucun nom. « 500 fois par seconde » ne se montre pas par un clignotement (une lueur qui clignote se lit comme un défaut) : par la trace qui défile, ses points, et le compteur de l'en-tête. Le ballon tourne dans le stade (`world.js` : `hero.root.rotation.z`) : son motif ne doit pas scintiller (des coutures ≥ 1,8 px, pas de détail fin qui file).

---

## stade.js

**Le lieu, aux rayons X : le terrain, le but attaqué et son filet, la cuvette des tribunes et son toit, les dix caméras sous le bord du toit (pleines : le système), les 22 joueurs en figures de verre et leurs squelettes de 29 points, l'arbitre, la ligne de hors-jeu et l'ancienne marge.** L'idiome d'un décor aux rayons X : `episodes/006-defibrillateur/src/hall.js` (et ses figures qui courent).

**À construire.**
- **La pelouse** : pas de sol plein clair. Un terrain presque noir dont les bandes de tonte (`PITCH.stripe`, 20 sur la longueur) alternent deux valeurs très sombres (pas de vert : il est au système), qui s'effacent au loin ; les **lignes peintes en ink** (12 cm, fondues par `fwidth` avant de passer sous 1,8 px), surfaces, rond central, point de penalty. Près des plans au ras de l'herbe, des brins de verre ink (instanciés, autour du ballon et des pieds seulement) : « au ras de l'herbe » doit se lire.
- **Le but attaqué** (`GOAL`) : poteaux et barre pleins clairs, **le filet en traits fins** qui se gonfle quand le ballon y entre (lu depuis `ballAt(clock)`, pas de nombre en plus), sans scintiller.
- **La cuvette** (`STADIUM`) : panneaux publicitaires sans texte, gradins aux rayons X (gradins en traits qui s'effacent avec la profondeur, coque de verre), **le toit** et son bord intérieur à 37 m (une coque et ses arêtes).
- **Les dix caméras** (`CAMS`, `makeTrackCam` de `model.js`) accrochées sous le bord du toit, visées sur `CAM_AIM` ; `cams` allume leurs objectifs et leurs **cônes en traits fins** qui descendent jusqu'aux joueurs (au bouchon, un cône plein noie l'image en vert : à proscrire).
- **Les 22 joueurs** (`ROSTER`) et **l'arbitre** (`REF`) : `makeFigure({ shell: true })` (de près, verre de la tête aux mains ; personne de blessé), chaque pied chaussé de `makeBoot()`. Les deux équipes se distinguent sans couleur : la tienne en verre clair, l'autre plus sombre (`glassK`) et semelles plus foncées. **La course** : une foulée tirée de la vitesse (`v`), phasée pour que **la pointe du pied de devant tombe exactement sur `toe` à `clock` 0** (pour `mate` et `second`, c'est tout le film) ; avant et après, chacun court le long de `v` (`toeAt`). `clock` figé = stade figé ; `clock` qui recule = la course rembobinée. Le passeur frappe autour de 0 (armé à −0,25, le soulier sur le côté −x local du ballon à 0, accompagné ensuite) ; toi, tu frappes à `T.strike` (0,9) au point où arrive le ballon ; le gardien bouge à peine.
- **Les squelettes** (`skel`) : 29 points veille par joueur, posés sur les articulations de la figure posée, et les os en traits. Les 29 (dans cet ordre) : sommet du crâne, nez, oreille G, oreille D, menton, base du cou, épaules G/D, coudes G/D, poignets G/D, bouts des mains G/D, sternum, nombril, centre du bassin, hanches G/D, genoux G/D, chevilles G/D, talons G/D, **pointes de pied G/D**, bords extérieurs du pied G/D. Les points gardent **au moins 5 px à l'écran** dans le plan large (taille liée à la distance) ; jamais un grain qui scintille. Pas de squelette pour l'arbitre (les caméras suivent les 22 joueurs).
- **`toe`** : la pointe de pied de ton coéquipier (`A.mateToe`) s'allume en signal — un point à elle, **visible quels que soient `bodies` et `skel`** (la chute éteint les joueurs et garde l'orteil). **`second`** : l'avant-dernier défenseur se détache (son verre plus clair, son squelette plus vif).
- **La ligne** (`line`, `sweep`) : à `lineX(clock)` (elle suit le défenseur avant la passe, elle reste à x = 0 après). `line` 0 → 0,7 : un rideau de lumière veille qui **tombe du ciel** sur l'avant-dernier défenseur ; 1 : la ligne couchée sur l'herbe, **plus un rideau bas (≈ 30 cm, qui s'efface vers le haut) qui la rend lisible au ras de l'herbe** — au bouchon, une ligne de 4 cm à 7 m ne se voit pas. `sweep` : d'un trait court au défenseur jusqu'aux deux lignes de touche. Ce qui émet reste ≤ 3.
- **L'ancienne marge** (`band`) : une bande ink semi-opaque de **5 cm** côté but, collée à la ligne, qui recouvre la pointe de pied (on ne la voit plus en signal dessous).
- **L'arbitre** : `refEar` lève sa main droite à son oreillette (le geste se lit de trois quarts).
- **Les touches de vie** (pas de décorateur séparé, trois à cinq, jamais devant le système ni sur la ligne) : la couronne de projecteurs sous le bord du toit (des lumières qui ont un endroit, cœur et traîne, fixes), la foule en points fins dans les gradins (immobile ou respirant lentement, **jamais un clignotement** : pas de flashs de téléphones), les drapeaux de coin, les bancs de touche en verre.

**API (bouchon en place, à garder).** `buildStade()` → `{ group, A, players, cams, ref, update(p, time) }`. **Nombres lus** : `clock shell cams bodies skel toe second line sweep band refEar`. Ancres : `passer mate mateToe you second secondToe keeper ref refEar goal net line roof cams[10]` (les étiquettes s'y accrochent : elles suivent les joueurs).

**Les images à réussir (liste fermée).**
1. `POSE0` (l'accroche, avec le ballon de `model.js`) : au ras de la pelouse derrière le ballon, la ligne lisible en travers derrière lui (son rideau bas), la défense et ton coéquipier qui courent, toi plus loin, le but au fond, la couronne de projecteurs. Le sujet bouge dès l'image 1.
2. `VIEW.toeGoal` : derrière le soulier de ton coéquipier, la pointe sur la ligne au premier plan, le but et son filet 22 m derrière (le filet se gonfle à `clock` 1,6), l'arbitre devant à droite ; en levant la caméra, les caméras du toit au-dessus du but.
3. `VIEW.defence` : les quatre défenseurs alignés, ton coéquipier à leur hauteur, la ligne sous eux (`clock` −1,3).
4. `VIEW.toe` (flou d'optique) : le long de la ligne, la pointe de pied de ton coéquipier 3 cm au-delà (point signal), le soulier de l'avant-dernier défenseur 2,6 m derrière, flou ; puis `band` 1 : la bande de 5 cm la recouvre.
5. `VIEW.roof` : le bord du toit, une caméra grande dans le cadre, ses voisines, les cônes en traits qui descendent.
6. `VIEW.skeletons` : des joueurs qui courent en squelettes (corps de verre à 0,3).
7. `VIEW.wide` : **le plan le plus faible au bouchon** (joueurs à 10 px) — trouve la pose qui lit au moins vingt squelettes figés et la ligne d'une touche à l'autre (une plongée de trois quarts basse, en perspective, plutôt qu'une vue de dessus), et écris-la dans ton journal.
8. `VIEW.fall` : le rideau qui tombe sur l'avant-dernier défenseur et devient la ligne.
9. `VIEW.ref` : l'arbitre, la main à l'oreillette.
10. `VIEW.stadium` : la cuvette entière, le match qui repart (`clock` 2 → 4,5), la vie du lieu.

**Propre au dossier.** Le stade est générique (Dortmund n'est pas dessiné) ; dix caméras comme l'UEFA, mais la voix ne les compte pas. Les placements sont reconstitués (`sources`) : `gka` est remonté jusqu'à la ligne médiane pour tenir les 22 dans un cadre. Performance : `update` est appelé seize fois par image avec 23 figures — aucune allocation, la pose des figures cachées (`bodies` 0) se saute.
