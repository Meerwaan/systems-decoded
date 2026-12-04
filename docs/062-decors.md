# 062 · Appel au 112 — les décors

Contrat posé par l'architecte le 01/12 (journal : `docs/journal/062-architecte.md`). Trois fichiers, trois agents en parallèle : **`fosse.js`** (le fossé de nuit : la route du 025 importée, la voiture de verre sur le toit, toi dans ta ceinture), **`telephone.js`** (le système, plein, et le banc), **`campagne.js`** (la campagne en maquette, l'antenne et sa zone, les satellites, le vol du message ; et la salle des secours). Chacun a son bouchon dans `episodes/062-appel-112/src/` avec son **API définitive** (exports, signature d'`update`, nombres lus) : on remplace les volumes gris, on ne change pas l'API (un besoin d'API s'écrit sous « À changer ailleurs »).

**Pour tous.** `plan.js` est la seule source des positions (centimètres, y vers le haut). **Trois repères** : la SCÈNE (fosse + campagne : l'origine sur l'axe du fossé, sous la voiture, au niveau de la route ; **la route à +x, le champ à −x**, le fossé court le long de z) ; le BANC (le téléphone debout à `BENCH.phone`) ; la SALLE (`ROOM`, son origine propre). **Azimut vérifié** (`kit/lib/stage.js` l. 381 : caméra = cible + d·(sin az·cos el, sin el, cos az·cos el)) : az 0 se tient en +z ; **az −90 se tient côté champ (−x)** et regarde la voiture, le talus et la route ; la lumière clé vient de −x, +y, +z : elle éclaire le côté champ, celui d'où l'on filme l'accroche (az −40 à −110). **La ligne fossé → antenne court à az −47** : vue dans cet axe, l'antenne se tient au-dessus du fossé dans le cadre vertical (VIEW.wide). Couleurs : signal = la zone floue de l'antenne, les icônes coupées, le mauvais bouton, la nuit (`mood` 1) ; veille = le téléphone vivant (ses récepteurs, le processeur, le message, le cercle, le point vert) ; ink = le reste. Personne n'est blessé à l'image. Planches dans `.cache/planches/062/<ton fichier>/`.

**« À ne pas dire » qui valent pour l'image** (faits, contre-vérification) : pas de SMS visible dans une appli Messages ; le cercle sur la carte **ne se resserre pas jusqu'à un point** (il s'affiche d'un coup, petit, autour du fossé) ; aucun appel WhatsApp qui aboutit aux secours ; aucun logo (ni Android, ni Apple, ni WhatsApp : une bulle verte sans marque) ; **aucune distance ni aucun rayon affiché** sur la maquette ; deux « récepteurs », pas forcément deux puces (deux pièces lisibles, sans référence).

Bouchons vus sur trois planches (`.cache/planches/062/architecte/p1–p3.jpg`) : la voiture du 025 se retourne bien dans le fossé (roues en l'air, toi tête en bas côté champ), le banc s'allume, l'en-tête lit `search` et `pos`, la ligne fossé → antenne tient à az −47. **Sur bouchons, l'accroche est à 4–17 % « éclairé »** (la voiture de verre seule) : la barre des 25 % se gagne dans `fosse.js` (la brume éclairée par les phares) et `telephone.js` (l'écran). Les poses de `VIEW` sont **provisoires**.

## fosse.js

**Ce qu'on construit.** Le fossé d'une route de campagne, la nuit, dans la brume, **et rien d'autre de neuf que ce qui manque au 025**.
- **La route du 025, importée telle quelle** (`buildRoute` de `episodes/025-esp/src/route.js` ; on ne touche jamais au 025, il est en ligne) : son groupe **tourné de 180° autour de y et glissé de `ROAD_X`** (365), pour que **son fossé droit** coure le long de z en x 0, la route à +x (le bouchon le fait déjà). Pluie à 0, sanglier, élan, fusée, flèches à 0 ; son habillage (balises J6, panneau, hameaux) vient avec.
- **La voiture du 025, sortie de son repère et retournée** : `road.A.nose.parent` est son groupe (le bouchon la déplace déjà) ; sur le toit dans le fossé (`CRASH` : nez vers +z — elle a tourné avant de rouler —, roulis 180°, un peu de dévers sur la pente). **Elle reste de verre** (un grand objet d'accompagnement se fait aux rayons X) ; ses traits ne doivent pas se battre avec l'herbe. Ses **phares restent allumés** : deux faisceaux qui partent dans la brume, au ras du fossé, vers +z. ⚠ Les faisceaux du 025 sont calculés dans le shader de sa route pour une voiture droite dans sa voie : à éteindre (`kmh` 0 ne suffit peut-être pas) et à refaire ici, dans la brume.
- **La brume éclairée par les phares** (`beams`, `mist`) : c'est le **halo** de l'accroche. Un volume clair, doux, qui a un endroit (devant les phares, et un peu de lumière renvoyée derrière la voiture), jamais un voile sur toute l'image ; il porte la silhouette de verre de la voiture. Plus des nappes basses qui dérivent lentement au-dessus de l'herbe (elles bougent dès l'image 1). Sans elle, l'accroche ne passe pas la barre des 25 %.
- **L'herbe du fossé** : mouillée, sombre, des touffes au premier plan côté champ (là où la caméra se pose), qui frémissent un peu. Le talus monte vers la route.
- **La roue arrière qui tourne dans le vide** (`wheel`, un compteur de tours) : une seule (celle du côté champ, `SPIN_WHEEL`) ; les trois autres immobiles. Un repère peint sur le pneu pour lire le tour, jamais des rayons qui scintillent.
- **Toi**, de verre (la silhouette du 025, ou `makeFigure` de `kit/lib/figure.js` si la sienne ne se pose pas), **la tête en bas, retenu par ta ceinture** (la sangle pleine, ink), qui bouge à peine ; **ton bras gauche sort par ta vitre** et pend dans l'herbe, la main près du téléphone (`YOU.hand`). `reach` 1 : la main sur le téléphone, le pouce au-dessus de l'écran ; à chaque entier de `taps`, le pouce descend et touche (1, 1, 2). Personne de blessé : pas de sang, pas de verre brisé partout (une vitre fissurée au plus).
- **Le téléphone dans l'herbe** : `A.grass` est sa maison (écran vers le ciel, un peu tourné vers le champ : `GRASS`) ; `world.js` y pose l'objet de `telephone.js`. Rien ne le cache côté caméra.
- **Les secours au loin** (`rescue`) : des gyrophares qui viennent sur la route vide depuis +z (`RESCUE`), lumière qui a un endroit, une rotation lente — jamais un clignotement sec.
- **Le like** (`flip` 0) : la même voiture **droite dans sa voie**, qui roule seule dans la brume (`drive` fait défiler la route, ses phares devant), le téléphone posé sur le siège passager (`A.seat`).
- **Vu d'en haut** (`high` → 1) : tout ce fichier s'efface (le monde passe à la maquette de `campagne.js`) ; au-dessus de 5 m, l'habillage du 025 s'efface déjà de lui-même.

**API à rendre** : `export function buildFosse()` → `{ group, road, A, update(p, time, px) }` ; `A` : `grass`, `seat`, `car`, `you`, `hand`, `wheel`, `beams`, `rescue`. `p` = `{ shell, flip, drive, you, reach, taps, wheel, beams, mist, rescue, high }` (voir `FIRST` dans `world.js`). `world.js` passe `shell·(1 − high)` et `mist·(1 − high)`.

**Images à réussir** (liste fermée) :
1. **L'accroche** (POSE0 et les candidates A–D de `docs/062-actes.md`) : la voiture de verre sur le toit, roues en l'air, sur sa brume éclairée ; la roue qui tourne ; le téléphone dans l'herbe sous ta main ; la zone haute (436–790) sombre. **≥ 25 % « éclairé »** sur `look`.
2. Toi tête en bas dans ta ceinture (VIEW.inside) : on comprend « sonné, la tête en bas » à 270 px.
3. La route vide dans la brume (VIEW.road) : personne, aucun phare, elle file dans le noir.
4. Ta main sur le téléphone, le pouce qui tape (VIEW.phoneGrass, `reach` 1, `taps` 1 → 3).
5. Les gyrophares au loin sur la route vide (VIEW.roadBack, `rescue` 0,6).
6. Le like (VIEW.like, `flip` 0, `drive` 0 → 40) : la voiture seule dans la brume, le téléphone sur le siège.

**À savoir.** Le 025 et le 049 ont déjà fait cette route de nuit : leurs journaux (`docs/journal/025-route.md`, `049-route.md`) disent ce qui a marché. Ton fichier n'ajoute aucune lumière au téléphone : c'est `telephone.js`.

## telephone.js

**Ce qu'on construit.** Le système, **plein** (trois gris, arêtes claires, `metal` ≤ 0,5) : un smartphone **sans marque**, sans encoche ni logo, **l'écran fissuré** (une fêlure en étoile dans un coin, pas sur les chiffres). Repère propre (`PHONE` : centre à l'origine, portrait, écran +z, haut +y). **Pars d'une copie** de `episodes/049-gps/src/model.js` (le téléphone du 049 : ses couches, son éclaté en rangée en travers de la caméra, sa puce et son antenne) — on copie, on ne touche pas au 049.
- **Les couches** (`parts`, chacune ses matières) : vitre, écran, cadre, carte mère, batterie, dos. **L'éclaté** (`explode`, sur le banc) : en rangée en travers de la caméra (chaque pas +x, +y et +z, vu d'az ≈ −42 elles se tiennent côte à côte), la carte mère au milieu, la plus claire.
- **Sur la carte mère** : **le récepteur satellites** (`PHONE.gnss`) et **le récepteur Wi-Fi** (`PHONE.wifi`), deux pièces claires bien lisibles (la contre-vérification : « deux récepteurs », pas deux puces au nom de marque) ; **le processeur** (`PHONE.cpu`) entre eux ; **l'antenne** le long du bord haut (`PHONE.ant`). `gnss` / `wifi` : chacun s'allume veille (une lueur qui a un endroit) ; sur le banc, `gnss` tire **un trait fin qui monte** vers les deux petits satellites du banc, `wifi` envoie **des cercles** vers les trois bornes au sol. `fuse` : les deux traits courent jusqu'au processeur et s'y fondent, il s'allume. `packet` : **le message**, le cœur du film — un petit paquet de lumière veille, net (une tête brillante, une traîne), né dans le processeur (0,2), qui glisse jusqu'à l'antenne (0,6) et part (1 : vers le haut, hors du cadre sur le banc). Jamais une enveloppe ni une bulle de SMS.
- **Les icônes coupées** (`locOff`, `wifiOff`) : au-dessus de chaque récepteur, l'icône (une goutte de localisation, l'éventail Wi-Fi) barrée signal ; à 0 la barre tombe.
- **L'écran** (un canevas dessiné une fois par état, redessiné seulement quand sa chaîne change ; 049 en a l'idiome) : `screen` sa lumière ; `dial` le clavier ; `taps` les chiffres tapés, **grands** (« 1 », « 11 », « 112 », lisibles à 270 px sur VIEW.phoneGrass) ; `calling` l'appel en cours (« 112 » en grand, un liseré veille qui respire) ; `buttons` **deux boutons verts côte à côte** : le combiné (l'appli Téléphone) et une bulle de messagerie verte **sans logo** ; `wrong` le liseré de la bulle passe signal. Aucune icône d'appli nulle part quand `sleep` > 0.
- **`xray`** : la coque, la vitre et l'écran passent en verre (des jumeaux de verre montent, les pleins s'effacent), la carte mère et ses pièces restent pleines (049 : `peek`). **`sleep`** : une lueur veille qui respire lentement dans la carte (jamais un clignotement).
- **Le banc** (`bench`, dans le repère du banc, posé par `world.js`) : **deux petits satellites** de verre en haut (`BENCH.sats` ; la forme du 049 : un corps, deux ailes), **trois bornes Wi-Fi** de verre au sol (`BENCH.bornes` : un petit boîtier, deux antennes), et **deux téléphones jumeaux** de verre (`twins`, `BENCH.twins`), la même lueur `sleep` dedans : « Android comme iPhone », sans marque.

**API à rendre** : `export function buildPhone()` → `{ root, bench, parts, A, update(p, time, px) }` ; `A` : `gnss`, `wifi`, `cpu`, `ant`, `screen`, `call`, `chat`, `packet`. `p` = `{ bench, explode, xray, screen, dial, taps, calling, buttons, wrong, gnss, wifi, locOff, wifiOff, fuse, packet, sleep, twins }`.

**Images à réussir** (liste fermée) :
1. Le téléphone entier sur son halo, l'écran « 112 » (VIEW.bench).
2. **L'éclaté** (VIEW.exploded, `explode` 1) : tout dans un cadre vertical, la carte mère la plus claire.
3. Les deux récepteurs et le processeur (VIEW.receivers, `gnss` 1, `wifi` 1, `fuse` 0,5) : on lit « deux pièces, et une au milieu ».
4. Le trait vers les satellites et les cercles vers les bornes (VIEW.benchSky).
5. **Le message** (`packet` 0,2 → 0,6) : on le voit naître et glisser jusqu'à l'antenne, net à 270 px.
6. Les icônes barrées (`locOff` 1, `wifiOff` 1), puis tout qui se rallume (`gnss` 1, `wifi` 1).
7. Le téléphone refermé en rayons X, sa lueur qui respire, les deux jumeaux (VIEW.twins, `xray` 1, `sleep` 1, `twins` 1).
8. L'écran en grand (VIEW.screen) : les deux boutons verts, puis la bulle liserée signal (`wrong` 1) ; dans l'herbe (VIEW.phoneGrass) : « 112 » tapé, lisible.
9. La couverture : `cover` (`eclate$`, `explode` 1, `gnss` 1, `wifi` 1, `fuse` 1, `packet` 0,4), `el` 30, sous « Système Décodé ».

**À savoir.** Le bleu du point du 049 n'existe pas ici : tout ce qui vit est veille. L'écran est éclairé de lui-même : c'est lui qui fait l'essentiel de la lumière de VIEW.phoneGrass.

## campagne.js

**Ce qu'on construit.** Deux choses, dans le même fichier : **la campagne en maquette** autour du fossé (repère de la scène) et **la salle des secours** (son repère propre, `room`). Aucune distance, aucun rayon affiché : `plan.js` le dit en tête.
- **Le sol de la maquette** (`LAND`) : la nuit, des champs (sillons), des bois (`WOODS`), des routes, trois villages (`VILLAGES`, quelques fenêtres), trois fermes avec chacune **une borne Wi-Fi** lisible (`BORNES` : une petite lueur ink à une fenêtre). Près du fossé (`LAND.near`, 150 m), le sol est celui du 025 : le tien commence au-delà, et **comble le trou quand `high` → 1**. La route du 025 se prolonge sur ta carte dans le même axe (x ≈ 365, le long de z).
- **Vu d'en haut** (`high` 1, VIEW.top) : un plan d'ensemble lisible comme une carte de nuit, en perspective presque verticale ; **le fossé n'est qu'un point noir sans repère** ; puis `dot` : **le point vert** du téléphone (une lumière qui a un endroit, taille garantie en pixels, jamais plus grosse qu'un grain).
- **L'antenne-relais** sur sa colline (`ANTENNA`) : un mât en treillis de verre, ses trois panneaux pleins, **une lumière rouge lente à son sommet** (`cell`, une respiration, jamais un clignotement) ; lisible depuis le fossé, à 0,8 km (le brouillard de `world.js` est réglé pour ; à vérifier).
- **Sa zone** (`zone`) : un immense disque flou **signal**, doux, qui avale villages, bois, routes et le fossé ; `shrink` 1 : il s'effondre jusqu'au **petit cercle** veille autour du fossé (`FIX` : un cercle, jamais un point).
- **Le ciel** : **deux satellites** qui passent haut (`SKY`), `sky` ; **réutilise le satellite du 049** si son API le permet (`buildSky` de `episodes/049-gps/src/satellite.js`, importé tel quel : `sats` 2, `satGlass` 1, tout le reste à 0, son groupe placé au-dessus du fossé) ; sinon deux satellites de verre simples, la forme du 049 (corps, deux ailes). Ils sont de verre : le seul plein du film est le téléphone.
- **Les liens** : `beamSat` un trait veille fin qui **monte** du téléphone (`GRASS.at`) vers les deux satellites (une tête de lumière, pas un fil qui s'allume d'un coup) ; `beamWifi` des cercles veille qui partent du téléphone vers les trois fermes.
- **Le vol du message** (`send`) : une tête de lumière veille et sa traîne, du téléphone (0) au sommet de l'antenne (0,45), puis vers la ville au loin (`TOWN`), hors du cadre (1). Vu de VIEW.wide (az −47), il monte en diagonale jusqu'à l'antenne puis file vers le fond.
- **La salle des secours** (`room`, `ROOM`) : la pénombre d'un centre d'appels — un bureau, **un grand écran de carte**, un opérateur de verre de dos avec son casque, rien d'autre (aucun logo, aucun nom d'institution). **L'écran** montre la même campagne en carte de nuit (un canevas dessiné une fois : les routes, les villages, les bois, l'antenne) : `mapLit` l'allume (vide) ; `zone` y pose le disque flou signal ; **`ring` : le cercle veille apparaît d'un coup autour du fossé** et le disque s'efface (contre-vérification : il ne se resserre pas).

**API à rendre** : `export function buildCampagne()` → `{ group, room, A, update(p, time, px) }` ; `A` : `antenna`, `sats` [2], `bornes` [3], `fix`, `screen`. `p` = `{ room, high, zone, shrink, dot, sky, beamSat, beamWifi, send, cell, mapLit, ring }`.

**Images à réussir** (liste fermée) :
1. **VIEW.wide** (az −47) : le fossé bas dans le cadre (la lueur des phares), les fermes, l'antenne sur sa colline au-dessus, les deux satellites en haut ; `beamSat` 1, `beamWifi` 1 ; puis `send` 0,3 et 0,7.
2. VIEW.top (`high` 1) : la campagne de nuit, le fossé introuvable ; puis `zone` 1 (le disque avale tout) ; `dot` 1 ; `shrink` 1 (le petit cercle autour du point).
3. VIEW.antenna : l'antenne, ses panneaux, sa lumière rouge ; `cell` 0 (éteinte).
4. VIEW.room puis VIEW.map : l'écran vide (`mapLit` 1), le disque (`zone` 1), **le cercle** (`ring` 1) — lisible à 270 px.
5. Depuis le fossé (POSE0) : l'antenne au loin ne gêne pas la zone haute, la campagne reste sombre.

**À savoir.** C'est le fichier le plus large du dossier : garde la salle sobre (un bureau, un écran, un dos). Le disque et le cercle se lisent en couleur, pas en chiffres.
