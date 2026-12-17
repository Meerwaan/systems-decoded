# 077 · chambre.js — journal du décor

## Décisions (avant la première planche)

- Lieu plein, idiome du 075 (`salon.js`) recopié et adapté : parquet de chêne dessiné dans le shader (lames de 14 le long de x), murs en `roomMat` (peinture lin, grain au rouleau en relief, `uKey` bas : la nuit, `uTop` qui assombrit vers le plafond), trous des boîtes d'encastrement de la prise (rayon `SOCKET.box.r` du 075) dans le mur du fond.
- La lampe de chevet : trois sources. `down` (cône vers le dessus de la table, ombre portée : le téléphone, le pied), `spill` (cône du bulbe vers la prise, le mur et le parquet autour : **avec ombre**, le chargeur, son câble et la main jettent la leur ; la table, la lampe et le téléphone n'y portent pas d'ombre — sinon le plateau de la table couvrirait la prise, physiquement à l'ombre de la lampe), `up` (la coquille sur le mur au-dessus, sans ombre). L'abat-jour émet ≤ 2 (dehors 1,1, dedans 1,8 au plus).
- Le lampadaire : un spot lointain le long de `STREET.dir`, qui n'entre que par la fenêtre (écrans invisibles `lightOnly`, idiome `sunOnly` du 075) ; les lames du volet roulant baissé mais pas fermé découpent ses bandes sur le mur et le parquet. Flou des bandes : le spot suit le décalage de la boîte à lumière du studio (comme le soleil du 075).
- Téléphone en mode veille-recharge, **paysage** (le texte se lit depuis la pièce, `VIEW.phone` az −30) : atlas de trois écrans (98, 99, 100 %), pile en `veille`.
- Main : articulée (paume en contour extrudé, phalanges en capsules sur des articulations, ongles, jointures), idiome `makeHand` du 063 mais pliable dans `update` sans rien allouer. Trois poses mélangées par `touch` (0 survole, 1 dos des doigts sur le dessus de la coque, 2 la saisie par le dessus, les doigts repliés sur le flanc −x), suit `chargerAt(pull)`.
- Dormeuse : tête ellipsoïde couchée sur le côté (visage vers −x), cheveux, oreille, nez, cou ; la couette est une surface qui épouse le corps (épaule, hanche, genoux) et retombe aux bords ; oreiller enfoncé sous la tête ; `wake` soulève la tête autour de l'épaule et la tourne vers la prise.

## Planches (`.cache/planches/077/chambre/p1…p5.jpg`, 28 images lues)

- **p1** : téléphone net (« 98 % » lisible), chambre large lisible (lit, tête de lit à canaux, lampe allumée, dormeuse, bandes du lampadaire sur le parquet). Ratés : POSE0 et B sombres (le lit et la tête sans lumière : aucune source ne portait l'abat-jour vers le côté), main en « gant » (bosse du pouce sur la paume, peau orange), nuque nue vue de l'oreiller.
- **p2** : ajout de `glowL` (le lin de l'abat-jour qui éclaire de côté, sans ombre) : la tête, l'oreiller, le bord du lit se lisent (« tête plinthe » 38 %). Fenêtre : le volet et ses fentes lumineuses lisibles. La main encore en saucisses.
- **p3** : main refaite (paume en superellipsoïde creusée, phalanges effilées raccordées, ongles, avant-bras aplati) : elle se lit comme une main à 270 px ; la saisie (`touch` 2, `pull` 8) est crédible. Visage adouci (plus d'arcade : elle faisait un trou noir), couette remontée (z 42).
- **p4** (avec l'en-tête) : POSE0 30 %, sous le titre-choc ; pose de contrôle `room` 0,3 avec l'éclaté : la chambre recule en brun chaud, ni noire ni grise. La prise : **aucune fiche, aucun cordon visibles** (poste B vide, parquet nu) sur toutes les planches.
- **p5** : `wake` 1, la tête relevée tournée vers la prise ; vue de l'oreiller encore ambiguë (voir ci-dessous).

## Poses qui cadrent bien

- La dormeuse vue de la plinthe, la table et la lampe : `{ tx: 60, ty: 50, tz: 25, d: 110, az: -62, el: -4, fov: 34, dof: 0 }` (34–38 % éclairé).
- La main, dos des doigts sur la coque (`touch` 1) : `{ tx: 2, ty: 22, tz: 3, d: 30, az: -70, el: 14, fov: 34 }` — mieux que `VIEW.hand` (az −46), où l'on voit surtout la paume.
- La saisie (`touch` 2, `pull` 8) : `{ tx: 2, ty: 22, tz: 8, d: 32, az: -46, el: 10, fov: 34 }`.
- `VIEW.phone`, `VIEW.wide` tels quels.

## Ce qui n'est pas au niveau

- La main se lit, mais reste lisse (pas de plis, peau uniforme) : à ne pas cadrer plus serré que `d` 30.
- `VIEW.pillow` (az 71, d 124) : la tête relevée en amorce est trop près de l'objectif (cheveux, oreiller pâle autour : ambigu). Reculer : d ≈ 160, el ≈ 36, ou viser plus bas sur la table.
- Candidate B (az −80, au ras du sol) : 12–13 % éclairé, l'abat-jour au-dessus du cadre, le caisson du tiroir fait un bloc sombre. La lumière de la lampe se lit sur le mur autour de la prise (`spill`), pas au-dessus de la table.
- POSE0 : le pied de la table occupe le bord droit ; le lit et la tête ne se voient pas à cette hauteur (le caisson du tiroir les cache).
- `hot`, `mood` ne font rien dans ce fichier (la chaleur est dans `chargeur.js`).

## À changer ailleurs

- `world.js` `VIEW.pillow` : `pillow: { ...P, ...T(10, 30, 10), d: 160, az: 71, el: 36, fov: 34, shift: 0, side: 0 },` (la tête en amorce moins envahissante ; à vérifier sur la planche des actes).
- `world.js` `VIEW.hand` pour « effleure-le du dos » (`touch` 1) : `az: -70, el: 14` au lieu de `az: -46, el: 10` (le dos des doigts sur la coque se voit de profil ; à az −46 on voit la paume).
- Catalogue (`docs/catalogue.md`) : « 077 `chambre.js` — chambre pleine de nuit : parquet chêne, mur lin, lampe de chevet (trois cônes + lueur), volet roulant et bandes du lampadaire, table de nuit chêne, téléphone en veille-recharge (atlas 98/99/100 %), lit bas, dormeuse peinte (`wake`), main peinte articulée (`reach`, `touch` 0/1/2, suit `pull`) ; prise du 075 importée. API `buildChambre()` → `{ group, prise, A, update, env }`. »

- `episodes/075-etincelle-prise/src/prise.js` (le 075 n'est pas à moi) : une option `buildPrise({ plug: "none" })` qui ne construit ni la fiche ni le cordon (aujourd'hui `plugKind` est ignoré, l. 228). Le 077 cache la fiche par `A.plug.parent.visible = false` et le cordon par sa couleur 0x2b2d30 — à remplacer par `buildPrise({ plug: "none" })` dans `chambre.js` dès que l'option existe.

---

## PASSE 2 — la première image (15/12) · planches `.cache/planches/077/chambre/q1…q14.jpg`, 15 images lues

**Le constat, mesuré.** La prise est contre le mur (z 0–3,8) : derrière le chargeur, tout rayon finit dans le mur, sauf en rasant le mur depuis −x (az −88 à −91). Ce que voit ce plan rasant, à la hauteur du chargeur (y 20) : la table (x 14–56) puis le coin tête du lit (x 62). La lampe (abat-jour y 70–86) et la tête de la dormeuse (y 63) sont 40 à 55 cm plus haut, à 60–100 cm : avec un chargeur à ≥ 40 % de la largeur, elles tombent dans la zone du titre ou hors cadre, et la ligne vers la tête traverse le plateau de la table (il faudrait une caméra à y ≤ 6, ou une tête à x ≥ 95, ou un lit plus bas). Monter la prise (y 65, au-dessus de la table) aurait tout réglé, mais le câble de `chargeur.js` est écrit en dur pour y 20 : pas touché.

**Ce que j'ai fait dans `chambre.js` (la chambre se lit au ras du sol, à la hauteur du chargeur) :**
- **Table de nuit ouverte** : plus de caisson de tiroir. Plateau chêne, piètement et tablette en **laque noire** (`M.lacquer` 0x2a2725), ceintures sur trois côtés (avant, arrière, gauche ; le côté +x reste ouvert). Depuis la plinthe, elle se lit comme de fines lignes sombres, et le lit clair passe entre elles. Sur la tablette, **deux livres** à plat (toile gris-bleu et brique, tranches crème).
- **Cache-sommier** en lin pâle (`M.bedSkirt`), à plis creux souples, du matelas au sol, côté prise et côté pied. Au ras du sol, c'est lui qui dit « un lit ».
- **Le bras de la dormeuse** (`buildSleeperArm`, `ARM`) : la manche du t-shirt sort de la couette, le bras passe le long du bord de l'oreiller, l'avant-bras retombe le long du drap et **la main pend, inerte**, les doigts juste au-dessus du cache-sommier (poignet [58.8, 38.6, 22.8], jointures [58.3, 31.3, 22.2]). Il est statique, et `wake` ne bouge que la tête. C'est la dormeuse vue À TRAVERS la table ouverte, derrière le chargeur, peau sur drap éclairé par la lampe.

**Les deux poses d'accroche (chargeur entier, zone haute libre) :**
- **A1, la meilleure** : `{ tx: 1, ty: 21, tz: 2.4, d: 15, az: -91, el: -21, fov: 56, shift: -130, side: 250, roll: 0, drift: 0, dof: 0 }`, éclairée **49 %** à 0,04 s (46 % à 0,6 s). Le chargeur, de profil contre-plongée, occupe ≈ 37 % de la largeur (≈ 42 % avec la plaque de la prise). Derrière lui, à droite, le câble file vers la main qui pend (x ≈ 720–860 sur 1080, hors de la colonne TikTok), sur le flanc clair du matelas. Le sous-titre « TON CHARGEUR » ne la couvre pas.
- **A2** : `{ tx: 1, ty: 21, tz: 2.4, d: 17, az: -91, el: -20, fov: 50, shift: -130, side: 240, roll: 0, drift: 0, dof: 0 }`, éclairée **48 %**, chargeur ≈ 34 %. La main est plus petite, et son bord droit frôle x 905.
- Pourquoi le chargeur est de profil : à az −60 (trois quarts), le fond est le mur ou la tête de lit vue en fuite, et le bras sort à droite. Le profil est le prix du « lit derrière ». Le câble qui sort vers +z (vers le lit) garde la lecture « chargeur branché ».

**Vérifications demandées :**
- `VIEW.hand` az −70 el 14, `reach` 1 `touch` 1 (q8) : 61 %. Le dos des doigts posés sur la coque se lit. Les doigts restent lisses (« saucisses » propres), au niveau de la passe 1.
- `VIEW.pillow` d 160 el 36 (q9) : 47 %. Tête au premier plan, lampe et téléphone « 98 % » lisibles, le bras n'y gêne pas. Bon.
- `VIEW.wide` (q12) : 35 %. La table ouverte à pieds noirs et le cache-sommier plissé se lisent, le lieu y gagne.
- `VIEW.cableTop` (q12) : **18 %**. Sans le caisson du tiroir, le coin de la table est sombre. Ce n'est pas un plan de la première seconde, mais l'acte qui le prend doit le savoir (élever `el` ou viser le plateau).
- « tête plinthe » `{ tx: 60, ty: 50, tz: 25, d: 110, az: -62, el: -4, fov: 34 }` : 41 %. Le bras qui pend est grand et franc ; la tête est derrière le titre.

**Pas encore au niveau, franchement :**
- Le bras et la main sont des fuseaux lisses (pas de plis, ni de veines) : à 270 px ils se lisent comme une main qui pend, mais de près ils font un peu mannequin. Ne pas les cadrer plus près que A1.
- **Les anneaux du sifflement** (`chargeur.js`, `RING.reach` 16 cm) passent à côté de l'objectif dès que `d` ≤ 17 : une bande orange verticale au bord droit de la zone du titre (A1, A2, et une large tache à d 12). Ce défaut n'est pas dans mon fichier (voir ci-dessous).
- Ni la lampe ni le visage ne sont dans l'accroche : la géométrie ne le permet pas sans déplacer la prise (voir plus haut). La lueur chaude n'est là que par la lumière sur le drap et sur le bras.

## À changer ailleurs (passe 2)

- `world.js` : `export const POSE0 = { ...T(1, 21, 2.4), d: 15, az: -91, el: -21, fov: 56, shift: -130, side: 250, roll: 0, drift: 0, dof: 0 };` (A1 ; si `T` n'accepte pas 2.4, écrire `tx: 1, ty: 21, tz: 2.4`).
- `world.js` VIEW, une seconde accroche : `hook2: { ...P, tx: 1, ty: 21, tz: 2.4, d: 17, az: -91, el: -20, fov: 50, shift: -130, side: 240, dof: 0 },`
- `plan.js` TABLE, le commentaire et la donnée : `/** THE BEDSIDE TABLE, right of the socket: an OPEN nightstand (oak top, black lacquered legs, aprons, a low shelf with two books; no drawer box: from the skirting the bed shows through). Top at 50. */` et `drawer: null` (plus rien ne le lit dans `chambre.js` ; à vérifier qu'aucun acte ne le lit).
- `plan.js` SLEEPER, ajouter : `hand: [58.3, 31.3, 22.2], // her top arm hangs over the mattress's edge, the hand limp just above the bed skirt (seen through the open nightstand in the hook)`.
- `chargeur.js` (pas à moi) : estomper un anneau du sifflement quand la caméra est à moins de `RING.reach` du chargeur (ou plafonner `reach` à 12 à `d` ≤ 17). Sinon, à A1, une bande orange tient le bord droit de la zone du titre.
- Catalogue, ajout à la ligne du 077 : « … table de nuit ouverte (plateau chêne, pieds laqués noirs, livres), cache-sommier plissé, bras de la dormeuse qui pend (`ARM`) ».

---

## PASSE 3 — peau, cheveux, saisie (15/12) · planches `.cache/planches/077/chambre/s0…`

Avant (s0 : 8,0 · 9,5 · 14 · 58 · 62 · 66,5) : la main et le bras en plastique brun uni ; à 14 la tête est une coupole de peau avec une frange (un œuf) ; à 62 la paume posée par-dessus et le pouce devant couvrent toute la face du chargeur.

Fait (chambre.js seul, API et ancres intactes, `reach`/`touch`/`wake` dans le temps inchangés) :
- `skinMat()` : peau 0xe2a898 (au lieu de 0xa98a80), marbrures rougeâtres et rugosité cassée (bruit en espace monde), diffusion chaude qui rougit vers la silhouette (`SKIN_U` : x bord, y lueur de la lampe à travers les bords — suit `lamp` —, z chaleur générale), sheen rosé, vernis léger. Variantes `SK_PALM` (lignes de la main, du poignet, en espace objet de `palmGeo`) et `SK_FINGER` (plis de flexion côté paume, rides des jointures côté dos, à chaque articulation).
- Main : tendons en éventail sur le dos, tête du cubitus au poignet, ongles plus clairs et vernis ; **manche de pyjama en maille** (`M.knit`, poignet côtelé à 7,5 cm du poignet, plis serrés près du poignet) : on voit un poignet nu puis un vêtement.
- Dormeuse : cheveux presque noirs (texture 30/21/16, sheen brun), masse `crown` qui couvre le crâne jusqu'à une ligne frontale au-dessus des sourcils, sept mèches peignées vers l'arrière ; visage : sourcils, paupières closes, lèvres.
- Saisie `touch` 2 : paume reculée vers le mur (z −1,5 au lieu de −0,5), côté pouce relevé (`back` [0, 1, −0,35]), pouce peu replié (0,4) : il se pose sur l'arête arrière du dessus.
- Itérations : s1 (peau 0xe2a898 trop saumon, cheveux et visage réglés), s2 (peau 0xd8ab9c, diffusion réduite x 0,55 z 0, plus de vernis, bosses aux articulations ; saisie qui recule de 2,2 cm vers le mur avec `pull` 1 → 4 : à 62 la face et le port USB-C se voient sous la main), s3 (peau 0xd4aa9f, lignes de la main et plis élargis : lisibles à 58). 16 images lues en tout (s0 6, s1 4, s2 4, s3 2).
- La saisie suit `pull` (`gz`, seulement vers `touch` 2) : à `pull` 0 la paume reste à z −1,5, sinon le côté auriculaire entrerait dans le mur. Le temps de `reach`/`touch`/`wake` n'a pas bougé.

**Pas encore au niveau, franchement :** la peau se lit comme une peau à 270 px (rose pêche, plis de la paume, ongles, manche), mais les doigts restent des fuseaux réguliers, un peu « pâte à modeler » dès que la main dépasse un tiers du cadre (8,0, 58, 62). Le visage de profil (14, 66,5) se lit comme une dormeuse (sourcils, paupières, cheveux sombres qui couvrent le crâne), traité simple, presque illustré. La maille de la manche n'entre dans aucun des six cadres (hors champ à droite).

**À changer ailleurs (passe 3) :** rien d'obligatoire. `npm run check -- 077` passe ; il signale `#retitle-k` / `#retitle-b` sous 3:1 à 54,889 s (index.html) : à vérifier si le fond derrière est la main plus claire.

## Retouche du 15/12
- 66,5 et 14 : le profil rose se lisait comme un masque à 270 px → la tête roule de ≈ 117° sur son axe crâne-menton (`head.rotation.z` −0,06 → 2,04, relevée de 1,6) : le visage part dans l'oreiller, vers +x ; on voit l'arrière de la tête et les cheveux sombres. Vérifié 14,0 (`.cache/planches/077/retouche/fin1.jpg`, `ver3.jpg`) et 66,5 (`fin1.jpg`) : plus de visage. Reste : une petite tache de peau (l'oreille, désormais côté caméra) sous les cheveux à 14 ; les mèches posées sur l'oreiller sont maintenant en l'air côté +x (hors champ dans les plans vérifiés).

---

## Passe 4 — 17/12 (« on perd en qualité… on devient paresseux ») · planches dans le scratchpad de session (`p4a…p4-final.jpg`), 13 images lues

Avant (MP4 rendu, 0,04 · 1,5 · 3 · 8,5 · 9,5 · 14,5 · 58 · 62) : tout baigne dans un voile beige ; le mur lin derrière la prise aussi clair que le chargeur ; la dormeuse un œuf brun ; les mains roses, lisses, énormes.

Fait (`chambre.js` seul, API, ancres, signature d'`update` intactes, rien alloué dans `update`) :
- **`keyed(m, k, rim, kp)`** : tout matériau de la pièce prend la clé du studio (directionnelles) à `k`, les lampes (spots, points) à `kp` ; `rim` ajoute un liseré chaud venu d'un point derrière (contre-jour, Fresnel × orientation, `viewMatrix`). Murs `key` 0,26 → 0,07 (côtés 0,05), haut assombri dès 60 (`top` [60, 215, 0,12]), plinthe 0,55 → 0,2, parquet 0,3 → 0,13 ; lit, draps, tête de lit 0,1 ; chêne, laque, livres, céramique 0,16 ; **la plaque de la prise du 075 à 0,4** (patch à l'exécution sur cette instance, 075 intact) : le chargeur blanc, à pleine clé, est la chose la plus claire du cadre.
- Lampe : `spill` plus serré (0,62 → 0,5 rad, pénombre 1), visé à droite de la prise (6, 20) ; `spill` 0,8 ×, `up` 0,7 ×, `glowL` 0,55 ×. **Les bandes du lampadaire ramenées sur le mur de la prise** (`STREET_DIR` local (0,78, −0,5, −0,37) au lieu de `STREET.dir`, `STREET_K` 1,5 → 2,1) : on les voit en 1,5 derrière la lampe et en contre-champ (az −70).
- **Dormeuse** : matières à part (`skinS`, cheveux, t-shirt : clé 0,05, lampes 0,22–0,45, liseré venu du mur éclairé au-dessus de la tête de lit, `RIM_BED`) ; tête roulée à 1,85 (le visage dans l'oreiller) ; **une vraie oreille** (plaque en forme d'oreille + hélix en tube : un C qui prend la lumière ; l'essai avec une conque sombre se lisait comme un œil) ; nez, arcade, menton ajoutés (cachés dans l'oreiller à ce roulis) ; cheveux dégagés de l'oreille ; tête de lit plus claire (0xb3a690) pour que la tête s'y découpe. **Le bras pendant est retiré** (de la plinthe il se lisait comme un pouce géant devant la tête ; `buildSleeperArm` gardé).
- **Main** : doigts affinés (r 0,9 → 0,78…0,66, pouce 1,18 → 1,06), clé 0,48 + liseré chaud de la lampe (`RIM_LAMP`), diffusion rouge réduite (`SKIN_U.x` 0,55 → 0,3), peau 0xc9a89e.
- Essais de pose à 0,04 (non appliqués, `world.js`) : B (d 44, az −70) 13 % éclairé, D 3 %, E 14 %, **E2 `{ tx: 3, ty: 22, tz: 3, d: 24, az: -66, el: 0, fov: 48, shift: -150 }` 28 %** : le pied de table laqué et les bandes derrière, mais le lit ne se lit pas.

**Encore un cran dessous, franchement :**
- 0,04 et 3 s : le mur est maintenant sombre derrière un chargeur blanc, avec la flaque chaude à sa droite — mais POSE0 et le plan de 3 s sont si serrés que **la chambre n'entre pas dans le cadre** : le lieu ne s'y lit pas encore. C'est le cadrage des actes (voir ci-dessous).
- 14,5 : une tête sombre, cheveux et oreille découpés — on lit « une tête », pas encore tout de suite « quelqu'un qui dort » ; le cadre `PILLOW` (acte 1) la coupe en haut à gauche, sans oreiller clair dessous. Le visage reste une boule de sphères : la tête doit rester petite (≤ 1/5 du cadre) et en contre-jour.
- 58, 62 : la main se lit mieux (contre-jour, liseré, doigts plus fins) mais reste lisse de près : **à cadrer à un quart du cadre au plus** ; à 62 l'extrémité de l'avant-bras (boule de peau) touche le bord droit.

**À changer ailleurs (passe 4) :**
- `acte1.js` (ou `world.js` `POSE0`, au choix de l'acte) : l'accroche a besoin d'un plan où la chambre entre derrière le chargeur ; candidat mesuré : `{ ...P, tx: 3, ty: 22, tz: 3, d: 24, az: -66, el: 0, fov: 48, shift: -150, dof: 0 }` (28 % éclairé, bandes et pied de table derrière), ou garder POSE0 et faire de 1,5 s (`BED`) le plan du lieu dès 0,6 s.
- `acte1.js` `PILLOW` : reculer et baisser la tête dans le cadre (`d: 130, shift: -150`) pour que la tête, l'oreille et l'oreiller clair tiennent entiers, à ≤ 1/5 du cadre.
- Actes 1 et 3 (« débrancher » 8–9,5 s, « effleure-le » 58 s, « pareil » 62 s) : la main à un quart du cadre au plus (`d` ≥ 60 sur `VIEW.hand`, ou `fov` plus large) ; à 62, l'avant-bras ne doit pas toucher le bord.
