# 067 · Freinage d'urgence — les décors

Trois décors, en parallèle, un agent chacun : `rue.js` (le lieu, le piéton), `voiture.js` (le héros peint et les voitures garées), `systeme.js` (le freinage d'urgence, plein). Le contrat : `episodes/067-freinage-urgence/src/plan.js` (sans import, un seul repère : la RUE) et `world.js` (`FIRST`, `VIEW`, `apply`). Les bouchons gris en place ont l'API définitive : on remplace l'intérieur, jamais la signature ni les nombres lus. Habillage (`habillage.js`, le décorateur) après vous, sur `rue.js` seulement.

## Pour les trois

- **La barre est le 064** (`docs/standard-064.md`, `docs/standard/064-planche*.jpg`) : **le héros est TA voiture, pleine et peinte** (un blanc chaud mat, `ink` cassé, comme l'hélicoptère du 064 : le volume se lit par le dégradé, pas par un contour) ; **une vraie lumière** : le soleil bas au bout de la rue, juste après une averse, en contre-jour sur l'asphalte mouillé ; **un vrai lieu** : une rue de ville, façades des deux côtés, trottoirs, voitures garées. Le néon (veille / signal) ne marque que ce qui change d'état ; les rayons X seulement pour voir dedans (l'habitacle, à travers les voitures garées), puis on revient au plein.
- **Conventions** (vérifiées sur planche, `plan.js`) : centimètres, y en haut ; ta voiture roule vers −z, +x est sa droite (bordure, voitures garées, trottoir d'où sort le piéton) ; `drive` = mètres entre ton nez et la ligne de conflit (z = 0). **az 0 = derrière ta voiture (+z), −90 = son flanc gauche (−x), ±180 = devant elle, face au soleil.** Le soleil : `SUN` (az −22, el 6).
- **À l'écran l'étiquette dit « PIÉTON », jamais « ENFANT »** : la caméra de la voiture ne connaît pas l'âge (`docs/faits/067-contre-verification.md`). Aucun texte, aucun chiffre peint dans un décor. Aucune marque (ni logo, ni « Bosch »).
- **Les capteurs ne voient pas à travers les voitures garées** : rien de vert (faisceau, cadre, trait) ne touche le piéton tant qu'il est caché dans l'intervalle (`kidX` > 160).
- Trois couleurs, et leur sens : signal = le ciré du piéton (une peinture éclairée, pas un néon), les feux stop, la pédale que tu n'enfonces pas, la bande « trop court », le voyant, « coupée » ; veille = le système vivant ; ink = le reste. Personne n'est touché.

## rue.js

**Ce qu'il faut construire — le lieu, plein, à l'échelle vraie.** Une rue de centre-ville à deux voies, une file garée de chaque côté, juste après la pluie, en fin d'après-midi :
- **L'asphalte mouillé**, le sujet de la lumière : il se lit par ses reflets (le halo du soleil qui file vers la caméra en une longue traînée, les feux stop et les phares qui s'y mirent, des flaques plus miroirs que le reste, l'ombre portée de chaque voiture) et par un grain qui s'efface avant quatre pixels. Marquage blanc usé (axe en tirets, ligne de rive), bordures de pierre, caniveau. Idiome : le shader de route mouillée de `014-abs/src/street.js` (« lue par ses reflets ») — on recopie l'idée, pas le fichier (la rue ici est FIXE, c'est la voiture qui avance).
- **Le ciel et le soleil** : un dôme à l'infini, sombre en haut (l'en-tête reste lisible), une bande d'air chaude à l'horizon, le soleil bas au bout de la rue (`SUN`) : **un halo (un cœur et une large couronne douce), jamais une lampe** — sur bouchon, un disque trop fort blanchit tout le cadre de la candidate (a) : à 270 px, la voiture doit se découper SUR le halo, pas dedans. Idiome : `066-pneus-hiver/src/lieu.js` (dôme, halo, `LIGHT`), `064-autorotation/src/col.js`. Le soleil est une `DirectionalLight` qui porte les ombres longues (exportée `sun`).
- **Les façades** des deux côtés : des immeubles de quatre à six étages, vraie profondeur (fenêtres en creux, rez-de-chaussée de boutiques sombres, corniches), ceux de gauche (−x) pris de face par le soleil rasant, ceux de droite dans l'ombre, une rue transversale de temps en temps ; tout se fond dans l'air chaud vers le soleil. Pleins, éclairés : jamais de verre ni de grille.
- **La pluie** (`rain`) : des stries fines éclairées à contre-jour (argent sur l'ombre), des ronds sur les flaques ; rien de fin qui défile vite ; elle s'éteint d'elle-même sous la caméra (pas de goutte sur l'objectif).
- **Le piéton** : une silhouette d'enfant de 1,15 m (`KID.h`) en ciré à capuche **signal**, pantalon sombre, bottes ; capuche relevée, **pas de visage** ; plein, éclairé par le soleil (le ciré prend la lumière, une arête claire sur l'épaule). Il court : `kidX`, `kidZ`, `kidYaw` (0 vers −x, 90 face à ta voiture), `kidStep` (0 debout → 1 foulée) ; la phase des jambes et des bras suit la distance courue (`KID.stride`), aucun pied ne glisse. Construit à part, pas avec `makeFigure` (verre) : il doit être plein.
- **Le ballon** (`ballX`, rayon 11, ink et un fuseau sombre pour qu'on le voie tourner) et **le sac de courses** (`bag`, papier kraft, une anse) posé sur la chaussée.
- **L'œil de la caméra** (`seen`) : la rue tombe à un gris plat et bas (asphalte, façades, ciel), sans reflet ; le piéton devient une silhouette pleine et plate, sans relief ni couleur (ink assourdi) — ce que « voit » un calculateur. Le cadre vert est dans `systeme.js`.

**Réutilise** : l'idée du shader mouillé de 014, le dôme et le halo de 066/064. Pas de copie de 025/route (nuit, campagne). **Réglages qui changent son allure** : `LIGHT` (sun, key, hemi, sky, ground, fill, fog), la hauteur du soleil, la force du halo.

**API** (en tête du bouchon) : `buildRue() → { group, sun, A, update(S, time, px) }`, `export const LIGHT` ; ancres `kid`, `kidHead`, `ball`, `bag`, `gap`, `sun`. **Lit seulement** : `rain kid kidX kidZ kidYaw kidStep ball ballX bag seen fx fz fs`.

**Les images à réussir** (poses de `VIEW`, provisoires, réglées sur bouchons) :
1. `POSE0` / `gapLow` — candidate (a) : à hauteur d'enfant dans l'intervalle, ta voiture qui plonge, le halo derrière elle, la traînée du soleil sur l'asphalte jusqu'à nous, le ballon au premier plan. **Éclairé ≥ 35 %** (la barre est 25 %).
2. `kidBack` (état `kidX` 30, `kidZ` −60, `kidYaw` 90) — le ciré signal de dos, au bord gauche du cadre, face à la voiture qui arrive.
3. `fleet` — au-dessus de la rue sous la pluie, vers le soleil : la rue entière, ses façades, ses voitures garées.
4. `shapes` — l'intervalle, bas : la silhouette dans l'ombre et le sac sur la chaussée, face à face.
5. `bonnet` — depuis le capot, la rue qui file vers le soleil, l'intervalle et le ballon au loin (télé, fov 24).
6. `top` — la rue vue de haut : la voie, le piéton au bout, assez de matière (marquage, flaques) pour qu'on sache où l'on est.
7. `camView` avec `seen` 1 — l'œil de la caméra : gris plat, la silhouette lisible.
8. `wideLow` — le climax : bas et large, le nez plonge, la gerbe, le soleil derrière.

**Propre au dossier** : pas de passage piéton (le piéton sort d'entre deux voitures, au milieu de la rue : c'est le scénario Euro NCAP CPNCO) ; le ciré est la seule grande tache signal du cadre ; la pluie est légère (« giboulée » sous le soleil), la chaussée brille.

## voiture.js

**Ce qu'il faut construire — le héros, plein et peint.** Une berline compacte moderne sans marque, aux cotes du 011 (`CAR`, `HUBS` : 4,70 × 1,84 m, roues de 34 cm) :
- **La carrosserie** peinte d'un blanc chaud mat (vernis léger : `solid` avec `coat`), lisse, aux arêtes douces ; le volume se lit au dégradé du soleil rasant (le haut du capot et le toit clairs, les flancs qui tournent au gris). Calandre noire à lamelles avec un emblème lisse au centre (le radar est derrière), bouclier, projecteurs à LED (`headlamps`), vitres teintées qui reflètent le ciel. Idiome de la peau : la peau lissée par sections du `011-fusible-pyro/src/car.js` (recopier la fonction de loft, pas le fichier ; le 011 est en verre, ici elle est peinte). Un décor neuf qui recule devant le 064 se reprend (jusqu'à trois passes).
- **La plongée** (`dive`) : le corps pivote autour de l'essieu avant (`DIVE`), le nez descend, l'arrière se lève ; un peu sous 0, le rebond à l'arrêt. Les roues tournent de la distance roulée (`drive`) ; jantes pleines à cinq branches sans traits fins (rien de fin qui tourne).
- **Les freins** : quatre disques pleins derrière les branches et leurs étriers (métal ≤ 0,5) ; `clamp` les serre (les plaquettes avancent, le disque prend un reflet ; rien ne s'allume). Feux stop (`lamps`, signal, + troisième feu).
- **La gerbe** (`spray`) : l'eau soulevée par les pneus avant, éclairée à contre-jour ; s'éteint à l'arrêt.
- **Les rayons X** (`xray` 0 → 1) : la carrosserie passe au verre (`glass` + `asShell`, arêtes fines) et l'habitacle se lit : sièges, volant, planche de bord, **toi au volant** (`driver`, `makeFigure` de `kit/lib/figure.js`, en verre, le regard sur la planche de bord), **ton pied droit posé loin de la pédale** (`DRIVER.foot` : il ne bouge JAMAIS), les deux pédales pleines ; `pedalMark` liseré signal sur la pédale de frein. Modèle d'un passager posé : `019-pretensionneur/src/cabine.js`. Jamais de gros plan sur la figure (mannequin) : le pied et la pédale se cadrent avec le plancher.
- **La planche de bord** : l'écran central (`screen`) qui montre le menu « freinage d'urgence » — un interrupteur à glissière lisible à 270 px : `toggle` 1 « activée » (veille), 0 « coupée » (signal) ; le voyant d'alerte (`warn`, signal). Aucun mot peint : les mots sont des étiquettes HTML.
- **L'éclaté** (`explode`, lu aussi par `systeme.js`) : le bouclier et la calandre glissent en avant (`EXPLODE.cover`), le capot se lève (`EXPLODE.bonnet`), le pare-brise reste ; la voiture reste pleine.
- **Les voitures garées** (`role: "parked"`, `scale` 0,82 à 1) : la même peau, peintures sombres et variées en gris (anthracite, gris acier, noir), rien de l'habitacle ; `parkedXray` les passe au verre (on voit le piéton derrière elles) ; `fleet` allume deux points veille sur chacune (radar dans la calandre, caméra en haut du pare-brise : « toute voiture neuve »).

**API** : `buildVoiture({ role = "hero" | "parked", scale = 1 }) → { root, body, A, update(S, time, px) }` ; `root` dans le repère de la rue (héros : `update` pose `root.position.z = carZ(S.drive)` ; garées : placées une fois par `world.js`), `body` = repère de la voiture, qui plonge (`world.js` y accroche `systeme.root`). Ancres : `nose grille bonnet screenTop cabin roof head foot pedal dash warn hubFL hubFR caliperFL stopL`. **Lit seulement** — héros : `drive dive lamps clamp spray xray driver pedalMark warn screen toggle headlamps explode` ; garées : `parked parkedXray fleet`.

**Les images à réussir** :
1. `POSE0` (a), `profile` (c) — la face avant pleine qui plonge, sur le halo de l'asphalte ; à 270 px on reconnaît une voiture en un tiers de seconde, elle tient 60 % de la largeur.
2. `front` (état `HOME`) — la face avant de trois quarts, pleine, sur son halo (« Trouve ce qui l'a vu », « Alors… »).
3. `exploded` — bouclier et capot écartés, la voiture toujours pleine, l'ordre visible de l'avant vers l'habitacle.
4. `cabin` (`xray` 1) — toi au volant, le pied loin de la pédale.
5. `pedal` (`xray` 1, `pedalMark` 1) — le plancher, le pied, la pédale liserée.
6. `brakes` — la roue avant gauche, l'étrier qui serre le disque (`clamp` 1).
7. `dash` — l'écran du menu et son interrupteur, `toggle` 1 puis 0, le voyant.
8. `wideLow` — l'arrêt : le nez au plus bas, la gerbe, les feux stop dans le contre-jour. Le plan le plus fort du film.

**Propre au dossier** : la voiture est le héros du film entier, pas seulement le système : c'est elle qu'on reconnaît sur la première image. Le pied ne bouge jamais (« Sans ton pied »). Aucune marque, aucun logo sur l'emblème.

## systeme.js

**Ce qu'il faut construire — le système, plein, métallique, posé dans la voiture.** Disposition reconstituée (`sources`) d'un freinage d'urgence radar + caméra :
- **Le radar** (`RADAR`) derrière l'emblème de la calandre : un boîtier plat de 12 × 9 cm, sa face d'antenne (un radôme lisse) qui s'allume veille quand il vit (`radar`), son connecteur, sa patte de fixation.
- **La caméra** (`EYE`) en haut du pare-brise, au pied du rétroviseur : un boîtier à deux étages avec sa lentille, son pare-soleil (`eye`).
- **Le calculateur** (`ECU`) sous la planche de bord : un boîtier d'aluminium à ailettes, deux connecteurs ; `ecu` le liseré veille et le fait lire comme LE cœur (un seul élément lumineux dans son plan).
- **Le bloc hydraulique** (`HYDRO`) dans le compartiment moteur, avant gauche : un bloc usiné, son moteur, ses raccords.
- **Les fils et les conduites** (`wires` les dessine sombres et fins, routés le long de la caisse, pas en ligne droite) : données radar → calculateur ← caméra (`flow` : des impulsions veille qui y courent), commande calculateur → bloc (`cmd`), conduites de frein bloc → quatre étriers (`fluid` : le liquide les remplit, avant puis arrière, signal).
- **Ce qu'il dessine sur la rue** (`ground`, repère de la rue) : l'éventail du radar au ras de la chaussée (`beam`, court, veille, transparent ; un balayage calme au repos), le cône de la caméra (`cone`), la trace du radar qui accroche le piéton (`lock` : un trait veille qui le suit), **le cadre de la caméra autour du piéton** (`box`, veille ; l'étiquette « PIÉTON » est une puce HTML accrochée à `A.box`), un cadre gris sans étiquette autour du sac (`boxBag`), **la bande de freinage** de 19,3 m qui se déroule devant le pare-chocs (`band` ; `tooShort` la passe au signal), le trait de la distance qui reste jusqu'au piéton (`dist`), les formes apprises (`learned` : quatre à six silhouettes plates — piétons, un cycliste — en rang derrière le piéton et le sac, jamais un catalogue).
- **L'éclaté** (`explode`) : chaque pièce sort le long de `EXPLODE` (radar en avant, caméra au-dessus du toit, calculateur à droite, bloc vers le haut), les fils suivent ses pièces.

**API** : `buildSysteme() → { root, ground, A, update(S, time, px) }` ; `root` dans le repère de la voiture (accroché par `world.js` au `body` du héros : il plonge avec lui), `ground` dans celui de la rue. Ancres : `radar eye ecu hydro caliperFL box boxBag bandEnd distEnd`. **Lit seulement** : `sys explode radar eye ecu beam cone wires flow cmd fluid lock box boxBag band dist tooShort learned seen`, et pour placer ce qu'il dessine sur la rue : `drive kidX kidZ`.

**Les images à réussir** :
1. `radar` (`explode` 1, `beam` 1) — le radar plein, sa face qui vit, l'éventail qui part sur la chaussée.
2. `eye` (`explode` 1, `cone` 1) — la caméra, son cône.
3. `ecu` (`explode` 1, `ecu` 1, `wires` 1, `flow` 1) — le calculateur seul sur son halo, les deux fils de données qui y convergent.
4. `brakes` (`cmd` 1, `fluid` 1) — le bloc et la conduite jusqu'à l'étrier avant gauche.
5. `top` (`band` 1, `dist` 1, puis `tooShort` 1) — la bande et la distance, côte à côte sur la voie, lisibles à 270 px.
6. `camView` (`seen` 1, `box` 1, `boxBag` 1, `learned` 1) — le cadre autour de la silhouette, le sac sans étiquette, les formes apprises derrière.
7. Une image de l'acte 3 à `drive` 18,5 : `lock` 1 sur le piéton à la bordure.

**Propre au dossier** : la bande de 19 m est la distance **au minimum exigé** (5 m/s²) : jamais présentée comme la distance réelle d'arrêt, aucun chiffre peint ; « le radar : ça traverse » = l'écho qui se déplace, il ne « reconnaît » rien (c'est la caméra qui classe) ; rien de vert sur le piéton tant qu'il est caché.
