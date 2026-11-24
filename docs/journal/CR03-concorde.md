# CR03 · concorde.js — journal du décor

Agent `decor`, 13/11. Le système : le Concorde entier, plein, ≈ 1:20, en argile satinée (le noir chaud).

## Lu
recette-agents, regles-image, reconstitution.md, CR03-decors (haut + ma section), plan.js, world.js, le bouchon, CR03-actes § première image, kit reconstitution.js (clay, alarm, safe, heal), build3d (box, plate, lathe), plateforme.js du CR02 (makePuffs, glowTexture, le feu).

## Choix de forme (avant la première planche)
- **L'aile** : générée (pas un extrudé plat) — ogive en S par une Catmull-Rom (x, z) : bande d'attaque très flèchée au pied (≈ 80°), ≈ 58° au milieu, la courbe qui se referme sur la pointe ; bord de fuite droit (116 → 113). Profil biconvexe mince (3 % de la corde), intrados presque plat, **anhédre** (pointes 2,6 plus bas). Contour tracé en `fatLine` (bord d'attaque, pointe, bord de fuite) + lignes des élevons (trois par côté) dessus et dessous.
  - La surface (≈ 1,4× le vrai 358 m²) vient de la corde d'emplanture du plan (168) : gardée pour les ancres (`TANK5`, `ENGINES.inlet` 20 juste derrière le bord d'attaque à z 22–38).
- **Fuselage** : tour elliptique (7,2 × 8,3), nez effilé ; **la pointe avant (32 de long) basculée de 5°** autour d'une charnière basse à x −140 ; pare-brise sombre ; dérive en flèche, gouverne tracée.
- **Nacelles** : deux par côté, chacune faite de parois (intérieure, cloison, extérieure, deux portes de fond) → `cutaway` : la paroi extérieure gauche s'ouvre vers le haut, les deux portes de fond basculent ; dedans, deux corps de moteur (tour à paliers) et les faces de compresseur (16 aubes vrillées + disque de flou).
- **Rotation des aubes** sans état : θ = 14·(1 − n²) + 9·t·lisse(0,45 ; 0,75 ; n) — à n fixe elles tournent (floues), quand n descend elles ralentissent et s'arrêtent sans jamais repartir en arrière tant que la chute de n est franche.
- **Le feu, le kérosène** : des « traînées » (tube additif ou non, bruit qui défile, trous, ondulation qui avance) **mises à niveau** dans le monde (pivot qui annule tangage et roulis : la traînée reste horizontale derrière l'avion), plus des bouffées (fumée brun-noir, flammes) et une lumière rouge qui éclaire l'intrados et le sol.

## Planches (dossier `.cache/planches/CR03/concorde/`, script `poses.mjs` = la loi d'`onPlane` + l'état de base ; specsN.json → essaisN.json)
- p1 (8) : les poses de `VIEW` telles quelles. La silhouette tient (nez basculé, dérive, delta bas, train long) ; le feu n'était qu'une boule rose à la racine → refait. `dessous` et `moteurs` mal cadrés.
- p2 (4) : vues de contrôle. Dessous : l'ogive en cloche, les réservoirs verts (`ok` 1), les nacelles ; dessus : l'aile claire en « verre à pied ». L'aile est juste.
- p3 (3), p4 (6), p5 (5), p6 (4) : réglage du feu (racine rouge et non blanche : `C_HOT` retiré du cœur, lueur et lumière baissées — la `PointLight` à 1 900 brûlait l'intrados en blanc ; à 420, posée 30 derrière la racine), lanières du pneu (rubans verticaux au-dessus du pneu, ils battent), le morceau (d'abord noir sur l'intrados noir, invisible → il porte la matière du pneu 2 : rouge avec lui), plus d'ombre reçue sous l'aile (seuls fuselage, aile et dérive reçoivent : le train et les moteurs se lisent).
- 30 images lues : budget épuisé.

## Ce qui marche (vu)
- **Arrière 3/4 large, la traînée qui s'étire** (la meilleure image du feu) : `{ "tx": -10239.2, "ty": 22.9, "tz": 0, "d": 1300, "az": 48, "el": 5, "fov": 30, "shift": 20 }`, état `FIRST` — l'avion entier, le feu rouge long derrière l'aile gauche. Candidate de première image à tirer (silhouette reconnue + menace derrière + mouvement du sujet).
- **Le pneu 2** (`burst` 1, `chunk` 0,5, culprit 3) : `{ "tx": -8927, "ty": 8, "tz": 17.5, "d": 80, "az": -118, "el": -2, "fov": 30, "shift": 40 }` — le pneu rouge, ses lanières, le morceau rouge en vol sous l'intrados.
- **Le train gauche** (culprit 5) : `VIEW.train` lit la jambe rouge, mais le feu (`fire` 1) la noie à moitié : y baisser `fire` ou s'éloigner.
- **Dessous** (`ok` 1) : les réservoirs verts se lisent ; `VIEW.dessous` coupe l'avion au bord droit (pose de bouchon) ; viser plus près du milieu de l'aile (point local ≈ [20, 18, 0]) — non vérifié.

## Ce qui n'est pas au niveau (dit franchement)
- **`VIEW.moteurs` / la coupe des nacelles** : la paroi extérieure monte, les portes de fond tombent, les deux corps de moteur sont là, mais aucune des trois poses essayées (`az` −32 `el` −12 `d` 180 ; −55 / −32 / 120 ; −20 / −55 / 210) ne montre « deux moteurs côte à côte » à 270 px : le cadre est trop serré et la nacelle traverse l'image en biais. Piste : de profil gauche et un peu dessous (`az` ≈ 0 à 15, `el` ≈ −20, `d` ≈ 140, visée locale [70, 12, 30]) pour voir le corps du moteur 1 sur toute sa longueur et sa face ; ou une retouche (faire glisser la paroi au lieu de la basculer).
- **Le feu vu de face** (candidate b) : la traînée part derrière l'avion et se cache derrière le fuselage ; de face, on lit une lueur rouge sous l'aile plus qu'une traînée. Le feu se lit de profil et de trois quarts arrière.
- **La goutte de 1979** (`leak` 0,08) : un fil pâle de 40 de long sous le trou ; à `VIEW.dessous` (d 800) il fait ≈ 2 px : invisible. Pour la voir : un plan serré sous le réservoir 5 (d ≈ 120).

## À changer ailleurs
- `world.js` → `VIEW` : ajouter la pose vue `arriere: pose(onPlane(AT.first, [60, 25, 0]), { d: 1300, az: 48, el: 5, fov: 30, shift: 20 }),` (le feu dans toute sa longueur) et la proposer sur la planche de la première image.
- `world.js` → `VIEW.pneu` : viser `[STRIP.at[0] - 3, 8, STRIP.at[2]]` au lieu de `[STRIP.at[0], 4, STRIP.at[2]]` et `d: 80` (le morceau en vol entre dans le cadre).

## Reprise du 15/11

Merwan : l'avion est « pâte à modeler », « les détails à chier ». Barre : la locomotive 5017 du CR04. Fichier reconstruit en entier (l'ancien est sauvé dans `.cache/planches/CR03/reprise/concorde.avant.js`) ; API et clés de `S` inchangées (mêmes ancres `A`, mêmes nombres ; `pitch` et `alt` lus en plus, ils sont dans `FIRST`). Planches : `.cache/planches/CR03/reprise/concorde/` (`s*.json` → `poses.mjs` → `e*.json` → `p*.jpg`).

### Ce qui est construit (premier jet)
- **Fuselage** en sections elliptiques (72 par anneau), nez en aiguille basculé de 5° autour d'une charnière basse (x −140) ; pare-brise et verrière de la visière en verre sombre ; une rangée de petits hublots (non éclairés) des deux côtés ; trappes de train avant ouvertes.
- **Peau dessinée dans le shader** (`skinMat`) : joints de panneaux (cadres tous les 11, lisses selon la normale) et rangées de rivets (2,75 × 0,62), dans le repère de la maquette ; effacés par `fwidth` avant de passer sous quelques pixels (lisibles de près, jamais de moiré de loin).
- **Aile** : la même ogive (planform de la première version, juste), profil NACA à bord d'attaque rond, cambrure conique (bord d'attaque extérieur abaissé), dièdre négatif ; **trois élevons par côté** découpés dans le bord de fuite (pièces séparées, ton plus sombre) ; **dérive** et gouverne en deux pièces.
- **Nacelles** : parois, plancher à lèvre basse avancée (entrée d'air rectangulaire en biseau), conduits noirs, faces de compresseur (18 aubes + cône) qui tournent avec `n`, tuyères à paupières + tuyère primaire, dard de post-combustion ambre (deux cônes additifs à trois « diamants » + halo). Moteur 2 : sa moitié de nacelle et sa tuyère en `alarm` (culprit 4). `cutaway` : la paroi extérieure gauche bascule, les deux corps apparaissent.
- **Train** : jambe à amortisseur (fût, bague, tige chromée), compas, amortisseur de tangage, contrefiche avant à genouillère, contrefiche latérale, trappe de jambe, bogie, essieux, 4 roues (pneu à rainures, jante creuse, 6 boulons, carter de frein fixe) ; train avant à deux roues, compas, contrefiche. Puits et trappes ouvertes.
- **Réservoirs** : six baies cisaillées (parallèles au bord d'attaque) par aile, cadres d'accès en relief sous l'intrados (visibles même fermés), dedans longerons, nervures tous les ≈ 5 et le kérosène ; `ok` découpe l'intrados au-dessus d'elles dans le shader (du centre vers les bords) et le kérosène s'allume vert. Le réservoir 5 (cadre, kérosène, panneau) est la pièce `alarm` de culprit 2.
- **Le feu** : une nappe tournée vers la caméra (`makeRibbon`), bruit qui file vers l'arrière et se déchire en langues (seuil qui monte le long de la traînée), chaleur cœur jaune-orangé → orange → rouge → suie ; fumée sombre épaisse autour et au-delà (×1,55), éclairée orange de l'intérieur près du feu ; bouffées de flamme et de fumée pour le volume ; deux lumières (sous l'aile, et 120 plus loin) qui respirent lentement ; une lueur portée posée à plat sur le sol (repère du monde recalculé à chaque image), qui s'efface quand l'avion monte. La traînée suit la trajectoire, pas le nez (75 % du tangage repris). Palette du feu : le rouge et l'ambre de la maison sans leur bleu (fini le rose).
- **Kérosène** : goutte (1979) = un filet vertical ; jet = nappe pâle déchirée + bouffées, depuis le trou du panneau.

### Planches (p1 → p7, 9 images lues avec les deux de référence)
- **Build** : `fin.js` (pas à moi) lit un repère `locomotive` qui n'existe plus dans le nouvel `episode.json` → la page lève une erreur et `look` refuse. Pour regarder sans toucher aux autres fichiers : copie privée de l'épisode dans `.cache/planches/CR03/reprise/concorde/ep/` (son `concorde.js` réexporte le vrai, son `fin.js` patché), lancée par `look.mjs` du même dossier.
- p1 : silhouette juste (ogive, nez, dérive, train long) ; **intrados noir** (sombre sur sombre, vu de dessous) → lumière de rebond chaude depuis le dessous, dans le repère de l'avion (`DirectionalLight` 0,6). Feu = boules oranges, trop court (déchirure trop forte).
- p2 : feu blanc-jaune délavé (couleurs > 2 + bloom) ; verrière invisible (faces culées) ; trappes de puits = « caisses ». → palette du feu baissée (cœur 1,3, orange 1,02, rouge 0,78), verre double face, réservoirs en cellules entre nervures.
- p3 : **le feu se lit** (orange, trous de suie) ; fumée trop claire (paraissait blanche) ; conduits pas noirs. → fumée plus sombre, conduits en noir non éclairé.
- p4–p5 : traînée plus épaisse, fumée qui monte dans l'horizon ambre (colonne sombre), jet de kérosène atténué quand le feu le mange, grandes trappes de puits retirées, lanières du pneu qui battent au-dessus du pneu (visibles de face).
- p6–p7 : nappe qui gonfle et se resserre en reculant (plus de bande à la règle), cœur jaune au centre ; rampes d'entrée d'air claires + lèvres : les deux bouches rectangulaires et le séparateur se lisent ; goutte élargie (0,8 → 1,3).

### Poses qui cadrent (vues sur le vrai décor)
- Première image, **plus forte que POSE0** : `pose(onPlane(AT.first, [90, 22, 0]), { d: 650, az: 58, el: 2, fov: 30, shift: 40 })` (état `FIRST`) — l'avion entier à gauche, la traînée épaisse et la fumée qui monte devant l'horizon ambre. POSE0 (`arriere`, d 900) reste bon.
- Pneu 2 : `VIEW.pneu` tel quel ; le morceau en vol : visée `[-8, 10, 17.5]` (AT run 8920), `d 70, az −130, el −6, shift 20`, `chunk` 0,5.
- Dessous, toute l'aile : visée `[-10, 14, 10]` (AT.dessous), `d 420, az 30, el −45, fov 32` ; serré sur le 5 : `[-14, 16, 14]`, `d 150, az 30, el −55`.
- Entrées d'air : `[22, 13, 30]` (AT.roll), `d 60, az −80, el −4`.
- Feu de près : `[150, 18, 20]` (AT.first), `d 300, az 62, el 4`.

### Pas encore au niveau (franchement)
- Le plan des tuyères de `acte2b` (az −14, d 135) : le feu, tout près de l'objectif, remplit le haut droit d'une lueur orange (plus rose, mais grand) ; reculer à d ≈ 160 ou az ≈ −25 si le relecteur le trouve lourd.
- La goutte de 1979 vue à d 420 reste un fil de 3–4 px ; pour la voir, un plan serré sous le 5.
- Le basculement du nez (5°) est fidèle donc discret ; il se lit de profil, pas de trois quarts.
- `cutaway` non revérifié (aucun acte ne l'emploie).
- Vu de dessous à 420 d'altitude, le fond reste noir : l'avion se lit par le rebond, pas par un halo.

### À changer ailleurs
- `src/fin.js` l. 67 : le repère `locomotive: "locomotive"` n'existe plus (annonce refaite : `"airbus": "abo:Airbus"` dans `episode.json`) — la page lève « Repère "locomotive" inconnu » ; l'agent de la fin doit le remplacer.
- `src/world.js` → `VIEW` : ajouter `bas: pose(onPlane(AT.first, [90, 22, 0]), { d: 650, az: 58, el: 2, fov: 30, shift: 40 }),` et la mettre sur la planche de la première image.
- (Kit, plus tard) `skinMat` (joints et rivets dans le shader, effacés par `fwidth`) et `makeRibbon` (nappe de feu / fumée / vapeur tournée vers la caméra) servent à tout avion ou tout feu : à monter dans `kit/lib/` au deuxième usage.

## Retouche du 15/11 (le feu)

- **Défaut** : `fire` 0,85 lu à 270 px comme une lueur crème-blanche floue sans forme (image0/p2 e, f ; p3 k, l).
- **Cause** : les couleurs du feu étaient des triplets linéaires (cœur 1,3 / 1,01 / 0,52) ; la passe de sortie (Neutral + sRGB) les rendait crème, et le cœur > 1 passait dans le bloom. Fumée trop claire (`SMOKE_LIT` partout près du feu), bouffées très douces (`soft` 1,5–1,7), le jet de kérosène pâle restait visible dans le feu.
- **Correction** (concorde.js seul) : palette du feu et de la fumée écrite en hex sRGB (`0xffb02a`×1,15, `0xff7414`, `0xd8300c`, suie `0x1a0a06`, fumée `0x17100c`, lueur interne `0x6a2408`), luminance sous le seuil du bloom ; shader FEU : second bruit fin `n2`, bord propre au feu (`ef`, transition 0,42→0,78), langues à seuil dur (largeur 0,05), frange de suie sombre (alpha 0,88) entre les langues ; shader FUMÉE : brun-noir opaque (0,97), bord déchiré, volutes par `n2`, orange interne limité au premier quart ; bouffées de flamme plus petites, plus dures (`soft` 0,35, 0,2), mourant en suie ; bouffées de fumée plus opaques (0,85, `soft` 0,5, `rise` 22) ; colonne qui monte plus (`uRise` 130) ; lumières sous l'aile et de queue en orange saturé (`0xff8a2a`×1,35, `0xff5a1a`×1,3 : lueur de l'intrados gardée) ; le feu mange le jet à 88 % (au lieu de 65).
- **Vérifié** sur les quatre poses de `image0/s2.json` (+ l de s3) : `.cache/planches/CR03/reprise/feu/p3.jpg`, `p4.jpg` — cœur jaune-orangé, langues orange-rouge séparées de suie, fumée noire au-dessus du fuselage, plus rien de crème. `npm run check -- CR03` passe.
- **Reste faible** : vu de près en enfilade (l, d 200 az 80), le feu reste un amas rouge-brun un peu flou (le ruban s'efface de profil, les bouffées dominent, flou de bouge) ; à éviter comme plan, ou reculer.
