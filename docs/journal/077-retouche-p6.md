# 077 — Retouche, passe 6 (17/12)

Consigne de l'orchestrateur : une vraie nuit au lieu du brun-beige, une image par phrase (8,8 · 58 · 61), le lit à 1,3, l'oreiller à 14,5. Planches dans le scratchpad de session (`077p6/a`, `b`, `cuts`, `final`, `p6-final-vs-064.jpg`), 10 images lues.

## Retouche du 17/12

**1. La nuit (tout le film)**
- `world.js` : l'étalonnage perd ses hautes lumières chaudes (`highlights` ≈ 0, ombres froides, contraste 1,26, saturation 0,95, vignette 0,26) ; key blanc net `0xf6f8ff` 2,1 (était `0xfff0e2` 2,2), rim froid `0xc4d4ff` 1,1 (était l'ambre de la lampe).
- `chambre.js` : mur gris froid (`paintTex` 170,176,186, était un lin 214,201,180), murs latéraux, plafond, plinthe et appui dans les mêmes gris ; parquet chêne fumé (`0.30, 0.255, 0.215`, était orange) ; lampadaire et fentes du volet blanc bleuté (`0xc2d4ff`, `STREET_K` 2,5) ; panorama des reflets froid. La lampe reste la seule source chaude ; son `spill` est plus serré et plus pâle (`0xffdcb8`, 0,42 rad) : le halo autour de la prise, le noir au-delà.
- `chargeur.js` : coque blanc franc `0xf7f7f6` (était crème `0xefece6`), câble et manchons assortis.
- Vérifié à 0,04 · 2,8 · 20,5 (planche finale) : les blancs claquent, le mur est gris, le noir est franc ; éclairé 52 % à 0,04.

**2. Une image par phrase**
- 8,8 « débrancher » (`acte1.js` HAND) : de profil au ras du mur depuis la fenêtre (`d 35, az −84, el 3, shift 110`), `pull` 3,6 sur le mot : les broches **laiton** (`M.brass`, nouvelles, qui s'allument avec `pull` ≥ 2,2) sortent entièrement entre la plaque et la coque ; `whine` s'éteint (débranché, il ne siffle plus) et la coupe du téléphone le remet à 1. Vérifié à 8,8 · 8,887 · 8,92.
- 58 « Tiède / Normal » (`fin.js`) : une coupe à `tiède − 0,12` vers TOP_A, une plongée sur le dessus du boîtier (`el 50 → 54`), le mur derrière ; nouvel état **`shimmer`** (`world.js` FIRST, STAGED, BENCHED ; `chargeur.js` : une nappe tournée vers la caméra, en schlieren encre clair / sombre qui ondulent et montent, jamais une lueur) : 0,5 sur « tiède », 1 sur « chaud », 0,4 après « débranche-le ». Vérifié à 57,22 · 57,25 · 58 · 59,2.
- 61 « Odeur, crépitement » : SPARK serré sur la fiche, de profil (`d 12,5 → 11, az −86 → −80`), `dread` 0,7 sur « odeur » (la braise à la fiche) avec le crépitement existant ; la coupe GRIP remet `dread` 0. Vérifié à 60,85 · 61 · 61,5.
- 0,04 et 75,96 inchangés (boucle) ; 2,8 reste la poussée vers le chargeur.

**3. 1,3 « À côté de ton lit »** : couette gris-bleu `0xaab4c4` (était brun `0x8e8374`) et oreiller clairs, `keyed` 0,3 / 0,4 avec un liseré froid `RIM_BED` (posé derrière le lit, côté opposé à la fenêtre ; il suit `street`). Vérifié à 1,3.

**4. 14,5 « Tu tends l'oreille »** : la caméra derrière et au-dessus de l'oreiller (≈ (143, 111, 49), `d 175 → 167, az 72, el 31, fov 27`) : l'oreiller net occupe le bas, le chargeur au loin dans sa prise, ses anneaux qui battent. Aucune ligne tirée à hauteur d'oreiller ne passe au-dessus du plateau (calculé) : nouvel état **`table`** (`chambre.js` : la table de chevet, la lampe et le téléphone hors du cadre, leurs lumières restent), 0 à la coupe 13,48, 1 à la coupe 14,6. Vérifié à 13,447 · 13,48 · 14,5 · 14,567 · 14,6 (aucune image parasite).

**5.** `npm run camera -- 077` ✓ : 0 % quasi fixe, aucune plage fixe, 27 coupes. `npm run check -- 077` passe (contraste ⚠ du nav à 21,11 s, déjà là).

**Encore dessous, franchement :**
- 1,3 : le chargeur n'est toujours pas dans le cadre du lit. Calculé : depuis n'importe quel point de la chambre, le chargeur au premier plan et l'épaule ou la hanche dans le même cadre portrait est impossible (le chargeur est au mur, le corps à 50–110 cm du mur, la table entre les deux) ; le seul cadre qui les réunit met le chargeur à 60 px, en bas à gauche. Le lit se lit mieux (couette claire, liseré), « quelqu'un dessous » reste faible à 270 px.
- 2,8 et 8,92 (HAND2) : un reflet du key fleurit sur l'arête haute gauche de la coque (déjà là en passe 5, plus blanc maintenant ; key ramené à 2,1).
- 20,5 (acte2, pas dans ma liste) : une tache blanche brûlée au-dessus du transistor.
- 58 : le `shimmer` est stylisé (des ondes « ~ » sur la plaque), pas une vraie réfraction ; il se lit « chaleur » à 270 px.
- 14,5 : le chargeur est petit (≈ 90 px de haut) ; ce sont ses anneaux qui le font voir.

**À changer ailleurs :**
- `acte2.js` (VIEW.transistor, ≈ 20,5) : la lumière `qKey` / `kLight` brûle le haut du cadre en blanc, à baisser.
- `plan.js` `TABLE` : une table de chevet à droite du lit, ou le chargeur sur la prise B côté lit, permettrait un vrai premier plan chargeur + lit à 1,3.
