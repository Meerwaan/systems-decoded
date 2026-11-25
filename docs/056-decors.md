# 056 · Canadair — les décors

Trois fichiers, un agent chacun : `episodes/056-canadair/src/canadair.js` (le système : l'avion), `src/mer.js` (la mer, le ciel, les gerbes, les marques sur l'eau) et `src/cote.js` (la colline qui brûle, l'eau sur le feu, les bateaux et les gens, la machine à laver du 057). **Ordre (jauge : deux décors à la fois)** : `canadair.js` et `mer.js` d'abord ; `cote.js` dès que l'un des deux rend la main (il est le plus court s'il reprend le feu du 040). Les trois existent en **bouchon** (volumes gris) : le film se construit, tu remplaces ton fichier en entier en gardant **exactement** ce qu'il rend. Le contrat : `src/plan.js` (où tout se tient, sans import) et `src/world.js` (`FIRST`, `VIEW`, `MAPVIEW`, `BENCHED` / `STAGED` / `OVERHILL` / `NEXTED`, `HANDOFF`, `apply`). Recette : `docs/recette-agents.md`. Mise en scène : `docs/056-actes.md` (au moins son haut). Faits : `docs/faits/056-canadair.md` (§ 4 et § 10) et `056-contre-verification.md`. **La voix est enregistrée** (90,9 s) : `npm run script -- 056`.

**L'échelle est la vraie** : le CL-415 à peu près à ses cotes (envergure 28,6 m [S]), la mer et la côte en vrais mètres (la course de 410 m, l'axe de 1 340 m, les 500 m). Ce qu'aucune source ne donne (forme des réservoirs, place exacte des trappes et côté de leurs charnières, taille des écopes — dessinées ≈ deux fois leurs ≈ 10 cm pour se lire, hauteur de largage) est **dessiné** : rien de tout cela ne s'affiche en chiffre, `sources` le dit.

**Les deux repères** (`plan.js`, tête) — à lire avant tout :
- **L'avion ne bouge jamais** : il est à l'origine, **nez vers −z, aile droite vers +x, y 0 = la quille au redan**. `world.js` l'incline seulement (`pitch` nez haut +, `bank` aile droite basse +, autour de `PIVOT`).
- **La carte glisse dessous** : la mer, la côte, les bateaux sont dessinés dans le repère de la CARTE (cm, y 0 = la mer, l'axe d'écopage vers −z depuis `TOUCH`, la colline à +z). `world.js` la déplace : `over` 0 → l'avion est en (0, alt, −run·100) de la carte, cap −z ; `over` 1 → au-dessus de la colline, carte retournée d'un demi-tour. **`alt` abaisse la carte** : la mer est à y = −alt·100 dans la scène. Tu n'as rien à faire pour ça : dessine dans ton repère.
- **Azimut** (`kit/lib/stage.js`, vérifié : caméra en t + d·(sin az·cos el, sin el, cos az·cos el)) : `az` 0 se tient en +z, DERRIÈRE l'avion (on regarde vers l'avant, ton bateau) ; −90 son flanc GAUCHE ; ±180 DEVANT (on regarde l'avion et la colline derrière lui). Clé de −x, +y, +z.

**Couleurs** : signal = la menace (le feu, la surcharge — réservoirs pleins, écopes encore sorties —, ton ami planté dans l'axe) ; veille = le système vivant (les écopes qui boivent, l'eau dans les réservoirs, les flotteurs qui tiennent l'avion droit, les trappes qui s'ouvrent, l'eau sur le feu) ; encre = le reste (la cellule de verre, la mer, les gerbes, le ciel). **Un soir, jamais la nuit noire** : le soleil vient de passer l'horizon (on ne montre pas un écopage de nuit) ; **pas de bleu** (le bouchon de la mer renvoie une tache bleue : la vraie n'en a pas).

**À ne pas montrer** (faits § 10, contre-vérification) : aucune pompe nulle part dans la coque (la chute la nie) ; aucun tube de Venturi ; aucune échelle entre une écope et le plongeur (jamais côte à côte) ; un avion qui capote ; l'avion qui touche ton bateau (il passe à côté, le flotteur droit le frôle) ; un nombre de compartiments affiché ; une hauteur ou une durée de largage. Personne n'est blessé.

---

## canadair.js

**L'avion, le système** : un CL-415 (Canadair, aujourd'hui DHC-515) reconnaissable en un tiers de seconde de face comme de trois quarts — aile haute droite à bouts carrés, deux turbopropulseurs posés dessus et leurs grandes hélices quadripales, empennage en T à grande dérive, **une coque de bateau** (fond en V, bouchains, le redan), deux flotteurs pendus sous les bouts d'aile.

**Rien à reprendre tel quel** (aucun hydravion au catalogue). L'idiome : `episodes/023-eolienne-de-secours/src/avion.js` (un avion de verre aux systèmes pleins) et `015-brin-arret/src/rafale.js` ; la peau par sections : recopie `skin` de `L05-hudson/src/avion.js` (la plus récente, catalogue « Effets recopiés ») ; pièces, `lit…`, `explode` : `017-irm/src/model.js` ; `kit/lib/build3d.js`. Attention : `addMesh` lit `material.color` pour ses arêtes — une matière `glass()` s'y passe avec `{ edges: false }` (et ses traits via `edgesOf`).

**Ce qu'il construit** (cotes : `plan.js` → `PLANE`, `HULL`, `STEP`, `afterY`, `bottomY`, `FLOOR`, `TANKS`, `SCOOP`, `DOORS`, `WING`, `ENGINE`, `TAIL`, `FLOAT`, `EXPLODE`, `PIVOT`) :
- **Aux rayons X** (verre `asShell`, traits fins) : le fuselage haut (cabine, vitrage du poste, cône de queue), l'aile, les nacelles, l'empennage. Les hélices : un disque à dégradé doux et quatre pales fantômes qui tournent lentement à l'œil (`prop`), jamais un stroboscope.
- **Plein** (trois gris, `metal` ≤ 0,5) : **la coque de bateau** jusqu'à `HULL.split` (avant-corps en V depuis la quille jusqu'aux bouchains, le redan, l'arrière-corps qui remonte vers la queue) — **gris moyen, bouchains et redan clairs** : sur une mer sombre, jamais sombre sur sombre ; les **deux flotteurs** et leurs mâts (plus clairs) ; le **plancher** (une plaque) ; les **deux réservoirs** sous le plancher (parois de verre épais, l'eau dedans pleine) ; les **deux écopes** (le carter et la sonde qui coulisse, embouchure vers −z : la mer arrive dessus) et leurs **conduits** jusqu'au fond des réservoirs ; les **quatre trappes** sur charnière extérieure, leurs **amortisseurs** télescopiques (corps + tige) et leurs **verrous**.
- **L'eau** : dans chaque réservoir un volume veille dont la surface monte avec `water` (vivante : un léger clapot, jamais un clignotement) ; `brim` la fait déborder en haut (signal) pendant que les conduits continuent d'apporter. `intake` : des têtes de lumière veille entrent par l'embouchure et montent le conduit (une lumière qui avance). `release` : **le rideau** — l'eau sort par les quatre trappes ouvertes en un rideau blanc dense qui se déchire en gouttes en tombant et traîne vers l'arrière (+z), jusqu'au sol, `floor` cm sous la quille (world.js le calcule : la mer, ou la colline sous l'avion) ; le plus lumineux du plan de largage, jamais un voile.
- `section` : la coque ouverte sur son flanc GAUCHE du redan aux réservoirs (on retire la moitié proche : coque, paroi de réservoir) — l'écope, son conduit, son réservoir **de profil**. `stream` (sur l'établi) : la mer sous la coque en lignes de courant encre qui filent vers l'arrière à « 130 km/h » (vite, lisibles : des traits larges, jamais fins qui défilent) ; celles qui frappent l'embouchure s'y engouffrent, passent veille et montent dans le réservoir.
- `explode` (sur l'établi, `EXPLODE`) : la coque reste — on voit **un bateau** ; le fuselage s'envole au-dessus ; l'aile plus haut, ses deux moitiés écartées ; le plancher se soulève au-dessus des réservoirs, les réservoirs sortent un peu de la coque ; les trappes descendent un peu ; les écopes descendent sous la coque. UN cadre vertical vu de trois quarts bas (`VIEW.exploded`) ; les bouts d'aile peuvent sortir du cadre.

**API à rendre** (exactement) : `export function buildCanadair()` → `{ root, A, parts, update(P, time, px) }`.
- `root` : un `THREE.Group` (re-parenté par `world.js` entre la mer et l'établi ; caché sur `SET.NEXT`).
- `A` (ancres) : `nose`, `cockpit`, `hull`, `step`, `wingL`, `wingR`, `engineL`, `engineR` (le moyeu de l'hélice), `floatL`, `floatR`, `floor`, `tanks`, `scoopL`, `scoopR`, `scoops`, `doors`, `curtain`, `tail`, `centre`.
- `parts` : `{ hull, fuselage, wingL, wingR, floor, tankL, tankR, scoopL, scoopR, doors }` — chacune avec SES matières.

| nombre | ce que tu en fais |
| --- | --- |
| `bench` | 1 sur l'établi, 0 sur la mer |
| `shell` | le verre de la cellule (0–1) ; les pleins restent |
| `prop` | hélices : 0 arrêtées → 1 plein régime (disque) |
| `scoops` | 0 rentrées dans le ventre → 1 sorties (≈ 32 cm sous l'arrière-corps) |
| `intake` | l'eau qui entre par les embouchures et monte les conduits (têtes veille, 0–1) |
| `water` | niveau des réservoirs (0–1 ; 1 = 6 137 L) |
| `brim` | plein et ça boit encore : l'eau passe signal, déborde en haut des réservoirs (0–1) |
| `unlatch` | les quatre verrous lâchent (un tic veille chacun) |
| `doors` | 0 fermées → 1 ouvertes à 72°, amortisseurs tendus |
| `release` | le rideau d'eau, de l'avion au sol (`floor`) |
| `floor` | cm de la quille au sol sous l'avion (calculé par world.js) |
| `explode` | l'éclaté (établi seulement) |
| `section` | la coque ouverte à gauche (le principe) |
| `stream` | les lignes de courant sous la coque (établi) |
| `litHull`, `litWings`, `litFloor`, `litTanks`, `litStep`, `litScoops`, `litFloats`, `litDoors` | la pièce que la voix nomme luit faiblement veille |

**Images à réussir** (liste fermée ; poses de départ dans `world.js`, réglées sur bouchons) :
1. **De face, au ras de l'eau, à 290 m** (`POSE0`, état `FIRST`) : on reconnaît un Canadair en un tiers de seconde ; sous le redan, les deux écopes = deux points veille lisibles.
2. Trois-quarts avant bas (`VIEW.low`, `run` −20, `alt` 1,2) : la coque pleine de bateau, le verre au-dessus, les disques d'hélice.
3. Le ventre (`VIEW.belly`, `alt` −0,35, `intake` 1, avec `seethru` 1 de `mer.js`) : le redan, les deux écopes dans l'eau, les têtes veille dans les conduits.
4. L'avion entier sur l'établi (`VIEW.whole`) puis **l'éclaté** (`VIEW.exploded`, `explode` 1) : un bateau, des ailes, un plancher, deux réservoirs, des trappes, deux écopes — sous « Système Décodé », rien derrière l'en-tête.
5. Le redan et les écopes vus de dessous (`VIEW.under`, `scoops` 0 → 1, `litStep`, `litScoops`).
6. **Le principe** (`VIEW.section`, `section` 1, `stream` 1, `intake` 1, `water` 0,3) : de profil, la mer qui fonce sous la coque, l'eau qui entre et monte toute seule — lisible à 270 px.
7. Les réservoirs (`VIEW.tanks`) à `water` 0,3, 0,9, puis 1 + `brim` 1 (signal).
8. **Les trappes** vues de dessous au-dessus de la colline (`VIEW.doorsUnder`, `OVERHILL`, `unlatch` 1, `doors` 0 → 1, `release` 0,3) : quatre trappes, charnières, amortisseurs qui s'étirent, l'eau qui pousse.
9. **Le rideau** de côté (`VIEW.dropWide`, `release` 0,7) : du ventre jusqu'au feu, blanc, tombant en arrière.
10. La couverture (`cover` d'`episode.json`, instant `eclate$` : éclaté, écopes veille, `el` 30, sous « Système Décodé ») — propose ta pose dans ton journal.

**Propre au dossier** : la coque pleine est ce qui fait dire « un bateau avec des ailes » — elle doit se lire SOUS le verre, claire sur la mer sombre. Les écopes réelles font ≈ 10 cm : les tiennes sont dessinées plus grandes, jamais dans le même cadre qu'un plongeur. Aucune pompe dessinée : entre l'écope et le réservoir, un conduit, rien d'autre.

---

## mer.js

**La mer, le ciel du soir, les gerbes, le sillage, les marques sur l'eau.**

**À reprendre** (on recopie la méthode, chaque fichier est lié à son repère ; ne touche à aucun fichier publié) : la mer et le ciel « à l'infini qui défilent » de `015-brin-arret/src/carrier.js` (l'ordre de rendu : la mer et le ciel en dernier) ; l'eau de `L05-hudson/src/hudson.js` (ondes qui fondent avant 10 px, ciel et soleil reflétés, rive nette, `uToGeo` : l'œil dans le repère de la carte) ; le crépuscule de `L04-porte-avions/src/navire.js` ; le dôme de `037-parachute/src/ciel.js` ou `026-soyouz-ms10/src/sky.js` ; les gerbes : `makeSpray` (`025-esp/src/route.js`, `023-eolienne-de-secours/src/avion.js`) et `makeStreaks`.

**Ce qu'il construit** (`plan.js` → `STEP`, `SCOOP`, `FLOAT`, `STRIP`, `AXIS`, `SAFE`, `BOAT`, `DIVER`, `HILL`) :
- **Le ciel** : un dôme à l'infini centré sur l'œil — noir en haut, une bande basse chaude côté colline (+z de la carte : la lueur du feu, qui suit `fire`), une bande encre pâle de l'autre côté (le soleil vient de passer) ; pas de bleu, rien qui monte clair derrière l'en-tête.
- **La mer** : une surface opaque infinie dessinée dans le repère de la CARTE (son motif glisse avec `run`) — un clapot et une houle longue lisibles près de l'avion, fondus en gris moyen avant de passer sous quelques pixels ; le ciel et **le feu reflétés** (une longue traînée signal vers la colline) ; un horizon net. `seethru` : sous la coque (≈ 15 m autour du redan), la surface devient verre — on voit les embouchures des écopes et les racines des gerbes sous l'eau. `clear` : la même vitre autour du plongeur (on voit sous la surface, y compris d'en dessous).
- **`wash`** (repère de l'AVION, au niveau de la mer, sans son attitude ; `world.js` le place) : **les gerbes** — deux nappes en V qui jaillissent des bouchains au redan, deux panaches derrière les écopes, la petite gerbe d'un flotteur (`floatL` / `floatR`) ; **le sillage** (`wake`) : une longue cicatrice pâle sur la mer derrière. Elles sont le plus lumineux du cadre après le feu (la trace d'énergie de la première image) : des nappes avec un cœur, des gouttes en traînées, jamais un voile. **Leur mouvement suit `run`** (pas `time`) : quand `run` s'arrête (« on l'ouvre »), la gerbe se fige. Pas de contact (`alt` > 0,05) : pas de gerbe ; `alt` monte, elles retombent et meurent. Les sources se lisent dans `plan.js` (redan, écopes, flotteurs), tenues compte de `alt`, `pitch`, `bank` (un flotteur touche quand `bank` dépasse ≈ 1°).
- **Les marques sur l'eau** (dessinées par l'image, pas des bouées) : `strip` — la bande des 400 m (deux traits encre de `TOUCH` à −410 m, leurs extrémités) ; `axis` — tout l'axe (> 1 km : de `AXIS.from` à `AXIS.to`), un trait encre qui se dessine ; `gap500` — une cote veille de l'axe à ton bateau (elle suit `boatX` : il part de 17 m et s'arrête à 500 m).

**API à rendre** : `export function buildMer()` → `{ group, wash, A, update(P, time, px, camera) }`. `group` (carte) est mis sous la carte par `world.js` ; `wash` dans la scène à l'origine, abaissé de `alt` par `world.js`. `A` : `stripMid`, `axisEnd`, `safe` (suit `boatX`), dans la carte.

| nombre | ce que tu en fais |
| --- | --- |
| `sea` | la mer et le ciel (0–1) |
| `run`, `over` | le glissement de la carte (le motif, la phase des gerbes) ; `over` 1 : on est au-dessus de la colline, la mer loin derrière |
| `alt`, `pitch`, `bank` | le contact de la coque et des flotteurs |
| `spray` | les nappes du redan et les panaches des écopes (0–1) |
| `floatL`, `floatR` | la gerbe d'un flotteur dans l'eau |
| `wake` | le sillage |
| `strip`, `axis`, `gap500` | les marques sur l'eau (`gap500` lit `boatX`) |
| `clear`, `seethru` | la vitre autour du plongeur / sous la coque |
| `fire` | la lueur du feu dans le ciel et son reflet |
| `boatX` | où est ton bateau (m de l'axe) |
| `camera` | (4ᵉ argument) la caméra du plateau : l'œil, pour le dôme et la mer infinie |

**Images à réussir** (liste fermée) :
1. **La première image** (`POSE0`, `FIRST`) : la mer depuis la proue, l'horizon, la traînée du feu sur l'eau jusque sous l'avion ; ça bouge dès l'image 1.
2. **Les gerbes** (`VIEW.low`, `VIEW.flank` ; `alt` −0,35, `spray` 1) : deux nappes blanches nettes sous le ventre et deux panaches, vivants.
3. La gerbe figée (`VIEW.belly`, `run` tenu, `seethru` 1) : les embouchures sous l'eau.
4. La bande des 400 m devant l'avion (`VIEW.tail`, `strip` 1, `run` 40) : on lit une bande sur la mer et ton bateau au milieu (`cote.js`).
5. Un flotteur qui touche (`VIEW.floatL`, `bank` −1,5, `floatL` 1).
6. **La carte** (`MAPVIEW.map` passé par `onMap`, `axis` 1, `strip` 1, `gap500` 1, `boatX` 500) : l'axe de plus d'un kilomètre et la cote de 500 m lisibles à 270 px.
7. Le plongeur sous la surface (`MAPVIEW.diver`, `clear` 1, avec `cote.js`).
8. Au-dessus de la colline (`over` 1, `VIEW.dropWide`) : la mer au loin, sans défaut quand la carte est retournée.

**Propre au dossier** : la mer défile à vitesse vraie pendant l'acte 2b (≈ 36 m/s) : rien de fin qui défile — fonds-le. Le soir est un fond sombre : c'est la mer qui doit porter la lumière du feu, pas un voile.

---

## cote.js

**La côte et les gens** : la colline de maquis qui brûle, l'eau qui tombe sur le feu, ton bateau et toi, ton ami qui filme, le plongeur ; et, seule sur l'établi, la machine à laver du 057.

**À reprendre** : le feu de `040-abri-anti-feu/src/feu.js` (langues en rubans « le plus clair gagne », fumée en colonne éclairée par en dessous, braises en traînées — sa tête dit la recette) : **recopie sa méthode** en posant le front sur `hillY` (`plan.js`) — l'importer tel quel le poserait sur la crête du 040 (`ridgeY`), pas sur ta colline ; la colline aux rayons X et ses arbres de verre : `040-abri-anti-feu/src/crete.js` ; toi et ton ami : `makeFigure` (`@kit/figure.js`) ; le plongeur : `makeFigure` couché (palmes, bouteille, simples). Aucun petit bateau au catalogue (`L05` n'a qu'un ferry) : un bateau à moteur ouvert de verre (≈ 6,5 m : coque, console, pare-brise, filière). Si la machine du 057 est construite avant toi, importe-la ; sinon une machine simple.

**Ce qu'il construit** (`plan.js` → `HILL`, `hillY`, `FRONT`, `DROP`, `BOAT`, `PAL`, `DIVER`, `NEXT`) :
- **La côte et la colline** (aux rayons X) : le sol en grille sur `hillY` (pas de sol plein), le trait net du rivage, le maquis en verre épars (pins, buissons). Ce qui monte clair se fond dans le noir avant l'en-tête (écran y < 450).
- **Le feu** (`fire`, `smoke`) : le front au pied `FRONT.z`, de `FRONT.x0` à `FRONT.x1`, sur le flanc face à la mer ; la fumée en colonne éclairée par dessous, dérivant ; des braises ; une lumière signal qui le suit (elle éclaire le flanc et le ventre de l'avion au-dessus).
- **L'eau sur le feu** (`douse`) : à `DROP`, une gerbe blanche qui s'écrase en éventail, puis une colonne de vapeur blanc-gris qui monte à la place de la fumée ; les flammes à ± 40 m de `DROP.x` meurent (il reste des braises) — le reste du front brûle encore (`fire` le règle).
- **Ton bateau** (`boat`) en (`boatX`·100, 0, `BOAT.z`), tourné de `boatYaw`, proue vers +z (il fait face à l'avion), qui tangue doucement ; **toi** (`you`), de verre, debout au poste. **La proue doit pouvoir entrer en bas à gauche de la première image** (un balcon avant, un taquet, un liston clair).
- **Ton ami** (`pal`) : son bateau à `PAL`, dans l'axe, lui debout, **téléphone levé** (un petit écran encre).
- **Le plongeur** (`diver`) à `DIVER`, 3 m sous la surface, de verre ; jamais dans le même cadre qu'une écope.
- **`teaser`** (le groupe rendu à part, posé par `world.js` sur l'établi en `SET.NEXT`) : la machine à laver aux rayons X (`NEXT` : ≈ 60 × 85 × 60 cm, sur le sol de l'établi), hublot et tambour face à +z, **ses deux blocs de béton pleins** ; `drum` = tours de tambour (il démarre doucement sur l'annonce, s'emballe dans la boucle — un cercle net, centré, qui raccorde sur le disque d'une hélice).

**API à rendre** : `export function buildCote()` → `{ group, teaser, A, update(P, time, px) }`. `A` : `hill`, `fire`, `drop`, `boat`, `prow`, `you`, `pal`, `phone`, `diver` (dans la carte), `teaser`, `drum`, `blocks` (dans la machine).

| nombre | ce que tu en fais |
| --- | --- |
| `hill` | la côte et la colline (0–1) |
| `fire`, `smoke` | la force du front, sa fumée |
| `douse` | l'eau arrive à `DROP` (0 → 0,3 la gerbe, → 1 la vapeur ; les flammes là meurent) |
| `boat`, `boatX`, `boatYaw`, `you` | ton bateau, où il est (m de l'axe), son cap, toi dessus |
| `pal`, `diver` | ton ami et son bateau ; le plongeur |
| `teaser`, `drum` | la machine (établi) ; les tours de son tambour |
| `run`, `over` | (lus pour info : le groupe est déjà placé par world.js) |

**Images à réussir** (liste fermée) :
1. **Derrière l'avion dans la première image** (`POSE0`) : la ligne de feu vers y ≈ 600 px, la fumée qui se fond avant l'en-tête ; la proue de ton bateau en bas à gauche si la pose le permet (règle-la avec le dossier : `MAPVIEW.prow`).
2. Ton bateau au milieu de la bande (`VIEW.tail`, `run` 40) : toi debout, lisible à 270 px.
3. **Le largage** (`VIEW.dropWide`, `OVERHILL`, `douse` 0,3 puis 1) : le front sous l'avion, la gerbe, la vapeur.
4. La colline après (`VIEW.climb`, `fire` 0,4, `douse` 1) : une bande noire fumante là où l'eau est tombée.
5. Ton ami debout, téléphone levé, dans l'axe (`MAPVIEW.pal` par `onMap`).
6. Le plongeur (`MAPVIEW.diver`, avec `clear` de `mer.js`).
7. La machine (`VIEW.next`, `NEXTED`) : verre, deux blocs de béton pleins, le tambour qui tourne.
8. Le tambour de face (`VIEW.drum`, `drum` qui s'emballe) : un cercle centré, prêt à raccorder sur une hélice.

**Propre au dossier** : ton bateau est au milieu des 400 m, à 17 m de la ligne de quille (l'aile droite passe à ≈ 1,5 m de son bord) : rien de lui ne doit dépasser vers l'axe. La colline est un scénario : maquis méditerranéen, pas de village identifiable.

---

## Pour l'habillage (le décorateur, après)

Sur `mer.js` et `cote.js` seulement, rien sur l'avion ni devant lui : la noria (un second Canadair de verre au loin qui remonte vers le feu), un hélicoptère au bord de la fumée, quelques lumières de maisons sur la côte, des braises portées par le vent au-dessus de l'eau, une bouée ou deux hors de l'axe.
