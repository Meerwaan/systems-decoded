# 061 · Sirène — les décors

Contrat posé par l'architecte le 01/12 (journal : `docs/journal/061-architecte.md`). Trois fichiers, trois agents en parallèle : **`sirene.js`** (le système, plein), **`ville.js`** (Rouen aux rayons X), **`panache.js`** (le ciel, l'usine en feu, la fumée). Chacun a son bouchon dans `episodes/061-sirene/src/` avec son **API définitive** (exports, signature d'`update`, nombres lus) : on remplace les volumes gris, on ne change pas l'API (un besoin d'API s'écrit sous « À changer ailleurs »).

**Pour tous.** `plan.js` est la seule source des positions (centimètres, y vers le haut, la rue à y = 0). **Azimut vérifié dans `kit/lib/stage.js`** : caméra = cible + d·(sin az, …, cos az) — **az 0 regarde vers −z (l'usine, le sud-ouest), az −90 regarde vers +x (le long de la rue, vers l'école)**. La lumière clé vient de −x, +y, +z : on filme entre az −20 et −70. Rien de ce qui suit n'est « la » sirène de Rouen ni une reconstitution d'un enregistrement : une sirène type du réseau national (« À ne pas dire » des faits : ni heure exacte, ni « toutes les sirènes de Rouen », **deux sirènes au plus à l'image** — ici une seule). Aucune longueur, aucune distance ne s'affiche. Planches dans `.cache/planches/061/<ton fichier>/`.

Bouchons vus sur deux planches (`.cache/planches/061/architecte/p1.jpg`, `p2.jpg`) : les conventions tiennent (la paire rotor-stator se lit de trois quarts haut, le banc s'allume, l'en-tête lit `chrono` et `cyc`). Les poses de `VIEW` sont **provisoires** : vos journaux en donnent de meilleures.

## sirene.js

**Ce qu'on construit.** Le système, **plein** (trois gris, arêtes claires, `metal` ≤ 0,5), une sirène électromécanique **à axe vertical** sur son mât, et l'armoire de commande à son pied. Repère propre : origine au **pied du mât**, sur le toit (`MAST`, `MOTOR`, `HOUSING`, `ROTOR`, `STATOR`, `HORNS`, `CAP`, `CABINET` dans `plan.js`).
- **Le mât** : tube d'acier Ø 12, 300 cm, une platine boulonnée au toit, le câble qui y grimpe (collé au mât, colliers).
- **La tête** (≈ 82 cm de haut, ≈ 130 cm d'envergure), du bas vers le haut : **le moteur** triphasé (carter à ailettes, boîte à bornes, le câble qui y entre) ; **le tambour de la turbine** (l'air entre par une grille dessous) ; **le rotor**, disque de Ø 50 percé de **huit trous** (de vrais trous, on voit au travers), sous **le stator**, disque fixe de Ø 54 percé des huit mêmes trous, boulonné au tambour ; **la couronne de huit pavillons**, un par trou du stator, qui s'évasent vers l'extérieur et un peu vers le bas ; **le chapeau** conique contre la pluie. Le rotor est la pièce-héros : la plus claire.
- **L'armoire** (60 × 100 × 30) : porte côté rue (+z), qui s'ouvre (on voit le **contacteur** et ses trois pôles, un bornier), un **voyant vert** en façade, l'**antenne** radio sur le toit de l'armoire.
- **Les fronts de pression** : ce que la sirène émet, en veille. Des fronts qui partent des pavillons (rubans en espace écran, jamais une sphère pleine ni un voile), espacés selon `spin`, qui portent jusqu'à toute la ville sous le panache quand `range` = 1. `steady` 1 : des fronts réguliers, sans le « hululement » (fin d'alerte). Ils ne passent jamais devant la tête en gros plan (ils naissent au bord des pavillons).
- **L'ordre de la préfecture** (`order`) : une tête de lumière veille qui court de `PREFECTURE` (monde, ramené dans le repère du mât) jusqu'à l'antenne, en arc haut au-dessus des toits, une traîne derrière elle. Sur le banc, elle tombe du haut du cadre dans l'antenne (pas de préfecture sur le banc).
- **Le courant** (`power`) : à 0,1 le contacteur claque (ses pôles se ferment, un éclat bref), puis une tête de lumière veille monte le câble jusqu'au moteur (1 : arrivée, le moteur s'allume faiblement veille).
- **Le principe** (`pair`, `puffs`, `turns`) : `pair` 1 n'éteint pas les autres pièces, il les passe en fantôme (verre, contours) — la paire reste pleine, seule. `puffs` : à chaque trou du rotor qui croise un trou du stator, une **bouffée** jaillit du trou fixe (un petit front veille qui monte et s'ouvre), réglée sur l'angle réel du rotor (`turns`) — c'est la démonstration du film, elle doit se lire à 270 px.
- **Le rotor qui tourne** : `turns` (tours, tweené par les actes) quand il est lent ; au-dessus de `spin` 0,3, un disque flou (trous fantômes en anneau, traînée), jamais des rayons qui scintillent. Le moteur et les pavillons frémissent avec `spin` (une vibration de 1 à 2 mm, lisible en gros plan).
- **Le banc** (`bench` 1) : mât caché, l'armoire debout **à côté** de la tête (son sol = la base de la tête), câble court entre les deux. Le monde abaisse la racine de la hauteur du mât (`BENCHAT`).
- **L'éclaté** (`explode`, sur le banc) : surtout **pas une colonne maigre** — le chapeau monte, la couronne de pavillons **s'ouvre vers l'extérieur** (chaque pavillon recule sur son rayon), le stator se soulève d'un rien au-dessus du rotor (la paire reste au centre, lisible), le tambour s'efface en fantôme, le moteur descend ; l'armoire ouvre sa porte. Le tout tient dans UN cadre vertical (VIEW.exploded).
- **Sur son halo** : dans la ville, la tête est sombre sur le ciel de l'aube et le panache — à ce cadre-là, prévois une lumière de contour (le jour qui se lève derrière, la lueur rouge de l'incendie sur le flanc côté usine, `day` 0) pour que la barre des 25 % « éclairé » tienne à l'image 0 : c'est le premier critère de la première image.

**Ce qu'il réutilise.** Rien de modélisé ailleurs (aucune sirène au catalogue). L'idiome : `episodes/007-siege-ejectable/src/model.js` (un système plein, `makePart`, `explode`) ; les têtes de lumière qui courent : `climb` / `flow` de `episodes/008-paratonnerre/src/model.js` ; une lumière qui a un endroit : `halo()` de `006/hall.js`.

**API (le bouchon la porte, ne la change pas).** `buildSiren() → { root, parts, A, update(p, time, px) }` ; `parts` : `mast, cabinet, motor, housing, rotor, stator, horns, cap` (chacune ses matières) ; `A` : `head, crown, horn, cap, motor, rotor, stator, pair, cabinet, contactor, watch, antenna`. Nombres lus : `bench spin turns waves range steady puffs pair explode order power watch litCab litMotor litRotor litStator day`.

**Les images à réussir (liste fermée).**
1. **La première image** (POSE0 et les candidates A, B, D de `docs/061-actes.md`) : la tête de dessous, de trois quarts, sur 40 % de la largeur, les pavillons qui débordent vers l'objectif, le rotor flou derrière la grille, les fronts qui partent ; éclairée ≥ 25 % de sa bande.
2. Le mât et l'armoire, de la rue et du toit (VIEW.mast, VIEW.cabinet) : l'armoire porte ouverte, le contacteur qui claque, le courant qui monte le câble.
3. L'ordre de la préfecture, vu de haut sur toute sa course (VIEW.order) : une tête lisible à 160 px.
4. Le banc, tête entière puis éclatée (VIEW.whole, VIEW.exploded), l'armoire à côté.
5. **La paire** (VIEW.pair) : les huit trous du rotor sous les huit du stator, le rotor lent, une bouffée à chaque croisement ; puis le rotor qui accélère jusqu'au flou, les bouffées qui se serrent en onde.
6. La relance (`spin` 0 → 1 en 1,5 s) en grand : les trous lisibles qui redeviennent un flou, les fronts qui repartent.
7. La fin d'alerte (`steady` 1) : des fronts réguliers, différents à l'œil du hululement.

**Propre au dossier.** « Diffuseur » n'est pas un mot vérifié : l'étiquette dit « Pavillons ». Huit trous est « le cas général », pas un modèle de constructeur : aucune marque, aucune plaque. Le moteur n'affiche aucun chiffre (les « ≈ 3 000 tours par minute » sont une étiquette d'acte).

## ville.js

**Ce qu'on construit.** Une rue de Rouen **aux rayons X** (verre, traits fins ; pas de sol plein : une grille), à l'aube, vraie échelle (`BLDG`, `STREET`, `ACROSS`, `DOOR`, `YOU`, `SCHOOL`, `PARENT`, `PIGEONS`, `PREFECTURE`).
- **L'immeuble de la sirène** (six étages, toit-terrasse, son acrotère côté rue) ; autour, des **toits de Rouen** : ardoise et zinc en pente, lucarnes, souches de cheminée, le tout en verre et traits, des fenêtres éclairées çà et là (aube : peu ; midi `day` 1 : aucune).
- **La rue** (le long de x) : trottoirs, chaussée, quelques voitures garées en verre, réverbères ; l'**immeuble d'en face** (où tu habites) et **ta porte** (`DOOR`), qui s'ouvre et se referme (`home`).
- **Toi** (`makeFigure`, verre) sur le trottoir d'en face : tu lèves la tête (`look`), tu te détournes pour repartir (`leave`), tu rentres et la porte claque (`home` → 1). **Le parent** (like) qui court vers l'école, ralentit, s'arrête (`parent`). **La foule de midi** (`crowd`, avec `day` 1) : cinq à huit passants qui marchent sans lever la tête.
- **L'école** qui ferme la rue en +x : sa façade, ses fenêtres qui s'allument veille (`school`). **La préfecture**, loin à l'ouest (`PREFECTURE`) : un grand bâtiment de verre reconnaissable à sa cour et son fronton, que l'ordre quitte (le trait est à `sirene.js`, l'ancre `A.prefecture` est ici).
- **Les pigeons** de l'acrotère (`pigeons`) : neuf, qui s'arrachent d'un coup à l'image 0 (ailes ouvertes, en traînées : ils traversent le cadre et donnent le mouvement « par son sujet »). Pleins, gris clair : ce sont les seules choses vivantes et pleines du décor.
- **La fumée dans la rue** (`murk`) : elle assombrit la rue d'en haut (le panache descend), lumière signal par en dessous — elle n'entre jamais dans le cadre de la tête de sirène.

**Ce qu'il réutilise.** **Le quartier du L06** (`buildQuartier`, `episodes/L06-blackout/src/terrain.js`, importé tel quel par le 054 : `054-demolition/src/site.js` l. 41, 337, 763 montre comment l'envelopper, avec son habillage) **pour la ville au-delà de la rue** : ses immeubles de verre et leurs fenêtres font l'horizon de Rouen ; on cache ce qui ne sert pas (pièce, ascenseur, poste source : ses nombres à 0). Si son échelle ou son style jure avec les toits de Rouen à 270 px, garde seulement ses immeubles lointains ou rends ton propre horizon : dis-le dans ton journal. `makeFigure` (`@kit/figure.js`) pour toi, le parent, la foule.

**API.** `buildVille() → { group, A, update(p, time, px) }` ; `A` : `roof, parapet, you, door, school, parent, prefecture, street`. Nombres lus : `shell day pigeons you look leave home crowd school parent murk`.

**Les images à réussir.**
1. La première image : l'acrotère et ses pigeons qui s'envolent dans le cadre de la tête (candidates A et B), sans rien devant la tête.
2. Les toits de Rouen depuis l'acrotère, le panache au-dessus (VIEW.roofs) — à l'aube (`day` 0) et le même toit à midi (`day` 1, sans panache, passants) : **le même cadre**, raccord sur la sirène.
3. La plongée dans la rue (VIEW.street) : toi lisible à 270 px, la tête levée, ta porte, la rue qui file vers l'école.
4. Toi qui te détournes sous la fumée (`leave`, `murk` 1) ; toi qui rentres, la porte qui se ferme (`home`).
5. La rue jusqu'à l'école aux fenêtres vertes (VIEW.school) ; le parent qui court puis s'arrête.
6. L'ordre vu de haut (VIEW.order) : la préfecture lisible comme un lieu officiel, la ville entre elle et la sirène.

**Propre au dossier.** `day` 1 (midi, un mercredi) reste sombre comme tout le compte : le jour se lit aux ombres franches, aux fenêtres éteintes, à un ciel plus froid — jamais un fond clair. Personne n'est blessé, pas d'enfant à l'image (l'école dit les enfants par ses fenêtres).

## panache.js

**Ce qu'on construit.** Le ciel et la menace, **en maquette à l'échelle du sujet** (`FACTORY` ≈ 2,5 km, `PLUME` : 100 à 150 m de haut ; aucune distance affichée). **Rien ne prend le brouillard** (`fog: false`) ; tout est loin, derrière, et le monde ne le recouvre jamais.
- **Le ciel** en dôme : l'aube (`day` 0) — noir en haut, une bande de jour qui se lève basse à l'horizon nord-est et une lueur rouge-orangé côté sud-ouest qui vient de l'incendie ; midi (`day` 1) — gris-bleu froid, sans soleil visible, toujours sombre.
- **L'usine en feu** sur l'horizon sud-ouest (−z) : silhouettes d'entrepôts et de cuves aux rayons X, **un cœur de feu** à leur pied (signal, une lumière qui a un endroit, cœur blanc, ≤ 3 de luminance), des braises.
- **Le panache** : une colonne noire qui monte de l'usine, se couche avec le vent et file **vers le nord-est (+z), au-dessus de la ville**, son ventre éclairé rouge par en dessous près de l'usine, bleu-noir plus loin ; il roule lentement (le temps, pas d'horloge). `plume` : 0 rien, 0,5 la colonne qui se couche, 1 étiré jusqu'au bord du cadre au-dessus de la sirène. C'est **la menace derrière le sujet** de la première image : un volume sombre et lisible sur le ciel de l'aube, pas un voile gris.
- **La fumée qui descend** (`murk`) : le bas du panache qui s'affaisse sur la ville (le pendant, dans le ciel, de ce que `ville.js` fait dans la rue).

**Ce qu'il réutilise.** Pour l'idiome d'un volume marché, bordé de turbulence, éclairé par en dessous : `episodes/042-toit-du-char/src/feu.js` (la colonne) et la fumée de `040-abri-anti-feu/src/feu.js` (`smoke`) — à lire en tête et sur la fonction utile, pas à importer (ils portent leur feu et leur histoire). Le dôme : l'idée de `026/sky.js` (noir en haut, limbe), en bien plus simple.

**API.** `buildPanache() → { group, A, update(p, time, px) }` ; `A` : `factory, column, belly, edge`. Nombres lus : `day plume fire murk`.

**Les images à réussir.**
1. La première image (A, B, D) : derrière la tête, le panache noir qui barre le ciel de l'aube, rouge à son pied à l'horizon ; il porte le titre-choc dans la zone haute (436–790) sans le rendre illisible (le titre est clair : derrière lui, du sombre).
2. Le recul de l'accroche (VIEW.hookWide, « avance ») : le panache s'étire jusqu'au bord du cadre, le jour se lève sous lui.
3. Les toits de Rouen sous le panache (VIEW.roofs) et la même vue à midi, ciel vide.
4. La plongée dans la rue sous la fumée (`murk` 1) : la rue s'assombrit, le dessous du nuage signal.
5. L'ordre vu de haut (VIEW.order) : le panache ne le cache pas.

**Propre au dossier.** Rien n'est « Lubrizol » à l'image : ni nom, ni logo, ni enseigne. Pas de flammes géantes au premier plan : le feu est loin, c'est sa fumée qui menace.
