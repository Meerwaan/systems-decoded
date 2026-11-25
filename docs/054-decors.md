# 054 · Démolition — les décors

Contrat posé par l'architecte le 20/11 (journal : `docs/journal/054-architecte.md`). Voix réelle : 90,8 s. Le contrat : `episodes/054-demolition/src/plan.js` (sans import, centimètres, y en haut, **az 0 = depuis la barrière, sur la façade principale (+z) ; az −90 = depuis −x ; el < 0 regarde vers le haut**, vérifié sur planche) et `world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`, `apply`). Trois fichiers de décor, dont **deux neufs** (`model.js`, `tour.js`) et **une enveloppe** (`site.js` : le quartier du L06 importé tel quel + des pièces simples). Chaque bouchon construit déjà, en volumes gris, avec son API définitive : on remplace l'intérieur, jamais ce qu'il rend.

Pourquoi pas `020/tour.js` : c'est Taipei 101 (base évasée, huit modules qui s'élargissent, flèche) sans option de forme, et il plie sans jamais tomber. Une tour d'habitation de 1968 (une barre droite de 28 niveaux) qui descend dans son emprise est un autre objet : `tour.js` est neuf. Le quartier du L06 (`buildQuartier`) est repris pour la ville derrière ; les deux voisins que la tour ne doit pas toucher sont à nous (il faut pouvoir les nommer et les allumer veille).

À l'échelle vraie : 95 m vus de 200 m tiennent dans un cadre vertical (la tour ≈ 40 % de la largeur), aucune maquette. Rien d'un plan de tir n'est publié : la grille de poteaux, les dix niveaux minés (`MINED`), trois trous par poteau, l'ordre bas → haut (celui d'Amiens 2010), la place de l'exploseur sont une reconstitution — `sources` le dit. **Aucune étiquette ni texture ne porte un délai en millisecondes, un nombre de charges ou une masse par charge.**

Habillage (décorateur, après les décors) : `tour.js` et `site.js` (la tour vidée, les balcons, les barrières et la rubalise, un fourgon de police, des arbres du quartier, la poussière qui retombe) — jamais sur `model.js`, jamais devant la tour ni sur la ligne de tir.

## model.js

**Le système, plein, à hauteur d'homme** — sur l'établi, et le même objet remonté dans le site (`world.js` le re-parente) : le poteau dans son emplacement de la tour (`HERO.at`, rez-de-chaussée, rangée de façade), l'exploseur sur la table du boutefeu (`POST.box`). La coupe vers l'établi raccorde sur le poteau.

**À construire** (cotes : `plan.js` → `COLUMN`, `HOLES`, `CHARGE`, `DETONATOR`, `BUS`, `BOX`) :
- **Le poteau porteur** en béton armé, 60 × 60 × 305 cm, entre deux amorces de dalle (25 cm) et leurs amorces de poutres : béton gris moyen, arêtes vives, un grain de banche ; les aciers visibles seulement là où la tranche part (`shear`). Trois valeurs : le béton, les faces de coupe plus claires, la pièce-héros (la charge) nettement plus claire.
- **Trois trous de mine** percés dans la face +z, à 80, 150 et 220 cm, jusqu'aux deux tiers du poteau ; **la charge** au fond de chacun (cartouche, une bande signal), le **bourrage** devant elle, le **détonateur à retard** enfoncé dans la charge, son **fil** qui sort de la bouche ; la **boîte de raccordement** (`bus`) sur la face du poteau ; la **ligne de tir** (câble bifilaire posé au sol) jusqu'à **l'exploseur séquentiel** (boîtier renforcé, clé, bouton de tir sous capot, petit écran, deux bornes).
- Pour qu'on voie « au fond d'un trou » : à l'éclaté, **la demi-tranche côté caméra (−x)** glisse de 25 cm et s'efface : coupe par l'axe des trous — les trous se lisent en coupe, la charge au fond ; puis les charges sortent de leur trou dans l'axe, les détonateurs sortent des charges, les fils se soulèvent, l'exploseur monte. UNE colonne verticale : rien ne passe devant rien (`VIEW.exploded`).
- Les retards : un petit anneau veille sur la tête de chaque détonateur, un arc de longueur différente (son tour) ; jamais un chiffre.
- `load` : au-dessus de la dalle haute, un fantôme de verre des étages portés qui sort du cadre, et trois flèches ink vers le bas.
- `shear` : un cœur blanc à chaque bouche (deux images), la tranche entre les trous part en fragments (cisaillement), les aciers tordus restent ; `sag` : le haut (dalle, haut du poteau, fantôme) descend dans le vide.

**Réutilise** : `@kit/build3d.js` (`solid`, `glow`, `makePart` / `addMesh` / `explode`, `fatLine`) ; une tête de lumière qui court (`008/src/model.js`, `climb`) ; le cœur blanc d'un éclair (`softGlow` de `003/shaft.js`). Les réglages qui changent son allure : `metal` ≤ 0,3 (béton), `finish` sur les faces de coupe.

**API** (définitive, dans le bouchon) : `buildSystem()` → `{ root, box, parts, A, update(p, time, px) }` ; `parts` : column, top, slice, holes, charges, dets, wires, bus, line, exploder, load (chacune ses matières) ; `A` : box, line, bus, hole, charge, det, column, slice, top, load.
**Nombres lus** : `bench`, `explode`, `load`, `shear`, `sag`, `delays`, `run`, `litBox`, `litLine`, `litCharge`, `litHole`, `litColumn`, `litDet`, `mood`.

**Images à réussir** (poses : `world.js` → `VIEW`, provisoires) :
1. `whole` — tout le système sur son halo, le poteau le plus lisible du cadre, l'exploseur au sol, la ligne qui les relie.
2. `exploded` (`explode` 1) — une colonne verticale : poteau ouvert, trous en coupe, charges et détonateurs sortis, fils, exploseur levé.
3. `boxClose` (`litBox` 1) — l'exploseur se reconnaît sans légende (clé, bouton de tir).
4. `run` 0,4 puis 0,9 — la tête de lumière sur la ligne au sol, puis les fils veille jusqu'aux trois détonateurs.
5. `holeClose` (`explode` 0,4, `litHole` 1) — **la charge au fond de son trou**, lisible à 270 px.
6. Le détonateur, gros plan, son anneau de retard allumé (`delays` 1, `litDet` 1).
7. `carry` (`load` 1) — le poteau porte : la dalle, le fantôme des étages au-dessus, les flèches.
8. `shear` 0,12 (le cœur blanc à trois bouches), `shear` 1 (la tranche partie, les aciers), `sag` 1 (le haut posé plus bas).
9. Dans le site, `VIEW.base` : le poteau vu à travers le verre de la tour, à sa place (le raccord de « on l'ouvre »).
10. Dans le site, `VIEW.post` : l'exploseur sur la table, plein, lisible.

**Propre au dossier** : la charge et le détonateur sont dessinés ≈ 1,5 × nature (lisibles), jamais rien d'écrit dessus. Personne sur l'établi (pas de main). `mood` 1 (acte 1) : la bande des charges signal ; 0 : veille.

## tour.js

**La tour Kennedy à l'échelle vraie, aux rayons X, et sa chute.** Une barre de 30 × 16 m, 28 niveaux de 3,30 m (RDC + 27), toit à 92,4 m, édicule et acrotère jusqu'à 95 m (`TOWER`). Origine au sol sous son axe, façade principale vers +z.

**À construire** :
- **La coque de verre** (`glass` + `asShell`, ordre 40), les étages dessinés dans le verre (dalles en traits fins qui se fondent en gris avant de devenir trop serrés), les fenêtres (un rythme de baies par travée, menuiseries en traits), les balcons si le décorateur ne les fait pas. Pas de sol plein : une grille.
- **Plein dedans, seulement ce qui compte** : les poteaux (`COLUMNS`) des **dix niveaux minés** (`MINED`), gris béton ; leurs charges en points (trois par poteau, `HOLE_Y`) ; les **colonnes montantes de la ligne de tir** du pied du poteau-héros jusqu'à chaque niveau miné (fins tubes sombres, tête veille `climb`) ; à droite de la façade, les **anneaux de retard** (`RINGS`), un par niveau miné, arc de longueur = son rang.
- **La chute (`fall`)** — le seul nombre de l'effondrement, piloté sur les mots : les niveaux bas cèdent et plient légèrement vers l'intérieur (« la tour plie »), puis la masse au-dessus **descend droit dans son emprise**, étage sur étage, le haut en dernier, sans jamais pencher ; à 1, le **tas** (`PILE` : ≈ 10 m, quelques mètres au-delà de l'emprise) et plus rien au-dessus. Les flashs (`fire`) : à chaque niveau miné, une rangée de cœurs blancs le long des poteaux, traîne signal, deux images, puis petits. **La poussière (`dust`)** : une masse qui a un endroit (sort des niveaux tirés, gonfle au pied, monte), gris clair, jamais un voile sur le cadre.
- **Le fantôme (`ghost`)** : la tour en traits signal qui bascule autour de son pied droit (`GHOST`) vers le voisin de droite, jusqu'à 24°.
- **La cote (`cote`)** « 95 m » (`COTE`, un trait ink à talons qui se dessine vers le haut), la **caisse** (`CRATE`, pleine, petite au pied de la tour : sa petitesse EST l'image).
- **`gut`** : la tour vidée (menuiseries et cloisons partent, la grille de béton reste) ; **`weaken`** : aux niveaux minés bas, des pans de voile découpés (contour signal) qui s'extraient puis disparaissent.
- `hero` 1 : l'emplacement du poteau-héros reste vide (le poteau de `model.js` y est).

**Réutilise** : la coque et les étages dans le verre de `020/tour.js` (lignes 220-400 : le shader des étages qui se fondent) ; les braises / flashs de `008/bolt.js` (capsule cœur-gaine-halo) ; `makeMotes` (atmo) en traînées pour les gravats. Réglages d'allure : `rim` et `edge` du verre (une tour à 200 m doit rester une silhouette nette), l'épaisseur des traits d'étage (≥ 1,8 px), l'opacité de la poussière.

**API** (définitive) : `buildTour()` → `{ group, A, update(p, time, px) }` ; `A` : base, hero, top, crate, cote, ghost, levels[10], rings[10], early, pile.
**Nombres lus** : `shell`, `fall`, `fire`, `dust`, `ghost`, `mined`, `charges`, `delays`, `early`, `climb`, `crate`, `cote`, `gut`, `weaken`, `hero`, `mood`.

**Images à réussir** :
1. Les quatre candidates de la première image (`docs/054-actes.md`, fin), état `FIRST` (`fall` 0,06, `fire` 0,3, `dust` 0,15) : la base qui plie, trois rangées de flashs, la poussière qui sort — **et à 0,5 s la tour a visiblement bougé**.
2. `stand` : la tour entière debout, la cote, la caisse au pied, les charges en points signal (`charges` 1, `mood` 1).
3. `stand` + `ghost` 1 : le fantôme couché sur le voisin de droite, lisible à 270 px.
4. `front` (ty de 8 000 à 2 000) : on monte et on descend le long des 28 niveaux, les étages comptables.
5. `base` : le pied de la tour, le poteau-héros derrière le verre (raccord avec l'établi).
6. `xray` (`mined` 1, `charges` 1, `mood` 0, `delays` 1) : dix niveaux veille, dix anneaux dont l'arc grandit vers le haut.
7. `early` (`early` 1) : l'anneau du haut seul signal.
8. `fall` : `fire` 0,1 / 0,5 / 1 puis `fall` 0,2 / 0,5 / 0,85 / 1 — la tour descend dans son emprise, verticale, le haut en dernier, la poussière ; puis le tas.
9. `front` bas, `gut` 1 puis `weaken` 1 : vidée, puis les pans de voile qui sortent.
10. `crate` : la caisse au premier plan, la tour entière derrière.

**Propre au dossier** : la tour ne bascule jamais dans `fall` (c'est tout le film) ; ce qui monte derrière l'en-tête (le haut de la tour, la poussière) se fond dans le noir avant d'y entrer ; `fire` est montré du bas vers le haut, c'est une reconstitution (Amiens) — aucun numéro d'étage à l'image.

## site.js

**Le site autour de la tour, à l'échelle vraie — une enveloppe.** `buildQuartier()` du L06 importé tel quel (fenêtres éteintes : quartier évacué ; son poste source, ses câbles, sa pièce et son ascenseur coupés par leurs nombres) et placé **derrière** la tour (`QUARTER`) ; `@kit/figure.js` pour les gens ; le reste est simple.

**À construire** :
- **Le périmètre** : le cercle de 200 m au sol (`PERIMETER`), trait ink qui se dessine depuis ta ligne de regard (`perimeter`).
- **Le barrage** sur le cercle, en travers de ta ligne de regard (`BARRIER`) : barrières de police en acier (pleines, gris clair : elles sont au premier plan), la rubalise, trois policiers de verre devant, côté tour.
- **Toi** (`YOU`) derrière la barrière, de dos, tourné vers la tour ; **les habitants** (`CROWD`) : une foule de verre, plus pâle que toi, derrière et autour de toi — jamais devant la tour ni devant ce que promet la première image.
- **Le poste du boutefeu** (`POST`) : une table pliante au bord du périmètre, l'exploseur de `model.js` posé dessus (`A.box` : world.js l'y monte).
- **Le câble de tir** au sol (`CABLE`), de l'exploseur au pied du poteau-héros : un câble sombre au liseré ink, et la tête veille qui court (`run`), en traînée (elle parcourt 190 m en ≈ 1,3 s de film).
- **Les deux voisins** (`NEIGHBOURS`, 9 et 11 niveaux, à 30 et 25 m de la tour) : verre, étages dessinés comme la tour, et leur contour veille (`safe`) — « pas un mur chez les voisins ».

**Réutilise** : `../../L06-blackout/src/terrain.js` → `buildQuartier` (nombres passés : town, lights 0, shed 0, relit 0, tv 0, lift 0, feed 0, poste 0, room 0, you 0, socket 0, prio 0 ; ne jamais toucher le fichier du L06) ; `makeFigure` (`ghost` pour les habitants pâles) ; le traceur `climb` de `008/model.js` pour la tête du câble. Si le quartier du L06 ne se lit pas (dalle blanche de près, lumières de nuit), le dire dans le journal et le remplacer par trois ou quatre barres de verre comme les voisins.

**API** (définitive) : `buildSite()` → `{ group, A, update(p, time, px) }` ; `A` : you, barrier, police, crowd, circle, post, box (Object3D de montage), cable, cableEnd, left, right.
**Nombres lus** : `shell`, `town`, `barrier`, `you`, `crowd`, `perimeter`, `safe`, `cable`, `run`.

**Images à réussir** :
1. `barrier` : les barrières au premier plan, les policiers, toi, la ligne du cercle au sol qui file des deux côtés, la tour au fond.
2. `circle` (`perimeter` 1) : tout le cercle autour de la tour, les habitants à sa limite, les deux voisins, le quartier derrière.
3. `post` : la table, l'exploseur, le câble qui part ; la tour à 200 m derrière.
4. `cableRun` (`run` 0,3 → 0,9) : la tête qui court vers le pied de la tour.
5. `wide` (`safe` 1, `fall` 1) : le tas dans l'emprise, les deux voisins debout en veille, le barrage et toi en bas.
6. Les candidates A et D de la première image : le barrage et toi au premier plan sans masquer la base de la tour.

**Propre au dossier** : il est 11 h 30, mais la DA reste le studio sombre (aucun ciel de jour) ; aucun haut-parleur, aucune sirène (rien de sourcé à Loos) ; personne n'est à l'intérieur du cercle sauf la police au barrage et le boutefeu à son poste.
