# B01 · reprise qualité du décor (10/12)

Merwan, sur le rendu final : « la qualité est beaucoup beaucoup trop basse pour notre niveau ». Le booster tenait ; le reste reculait sur le 064 (lieu, peinture, lumière, baie). Fichiers touchés : `src/voiture.js`, `src/habillage.js` (constantes de rangée seulement). Ni model.js, ni actes, ni world.js (la lumière et l'étalonnage passent par `voiture.light()`, déjà appelée par world.js). API, ancres, états, paramètres d'`update()` inchangés.

Copies d'avant : `.cache/planches/B01/qualite/voiture.avant.js`, `habillage.avant.js`.

## Planches (`.cache/planches/B01/qualite/`)
- `passe0.jpg` : l'état rendu (référence), 0,04 éclairé 40 %.
- `passe1.jpg` : peinture bleu acier vernie, givre en plaques, ciel, pelouses, haie, durites. 0,04 → 49 %.
- `passe2.jpg` + `passe2-gros.jpg` (520 px) : ciel plus bleu en haut, ambre plus franc, traces de pneus, maisons rapprochées.
- `passe3.jpg` : bande ambre plus large.
- `passe4.jpg` (la dernière) : moquette du coffre anthracite. 0,04 éclairé 49 %.

## Ce qui a changé
1. **Le lieu.** Dôme d'aube réécrit (`sdAir`) : bleu nuit au zénith, bleu froid plus pâle vers le bas, bande ambre à l'horizon (plus chaude sous le soleil, rose poussiéreux à l'opposé). Jardins givrés derrière le muret (`kind 2` : herbe sombre blanchie de givre, en touffes). Haie taillée derrière le muret (`kind 3`, 84 ± 6 cm de haut, son sommet sous l'œil de toutes les poses), givre sur le dessus. Muret plus clair (pierre 0,15). Route : givre en plaques plus contrastées, quatre traces de pneus sombres dans la voie, reflet du soleil rasant cassé par les plaques. Maisons (habillage.js) rapprochées : rangée à 30 m au lieu de 49 m (`ROW = kerb − 3000`, trouée du soleil `GAP` [1500, 3900], deuxième rangée à 56 m, l'arbre de x 2500 passé à x 4700, hors de la trouée). Deux voitures garées toujours là, plus loin le long du trottoir (x −1520 argent, x 2060 anthracite), et les voitures `street` en vraies couleurs (argent, anthracite, blanc nacré).
2. **La peinture.** Bleu acier profond (linéaire 0,05 / 0,078 / 0,122), sobre, ni vert ni rouge. Vernis (`clearcoat` 0,65, rugosité 0,16), coupé sous le givre ; reflet du ciel d'aube plus fort (Fresnel 0,05 + 0,6·(1−n·v)⁴, `sky` 1,5) : la ligne d'horizon sur les portes, le ciel sombre sur le toit. Givre : un voile fin partout où ça regarde en haut (la peinture se voit dessous) et des plaques épaisses, veinées (deux échelles de « fougère »), plus jamais une nappe uniforme. Les phares du nôtre seulement (le `uLamp` allumait aussi ceux des voitures garées).
3. **La lumière.** Étalonnage du décor voiture dans `light()` : contraste 1,30 (au lieu de 1,16), pivot 0,34, vignette 0,30 ; retour au studio du kit sur la cuisine du 071. Soleil 2,9 (au lieu de 2,5), hémisphère 0,26, clé 0,7, fill 0,04 : des noirs plus profonds, des liserés chauds plus francs.
4. **La baie.** Plastiques 0,06 avec un satin, tôles 0,17, réservoir pâle 0,46, bac de batterie 0,085, culasse et cache 0,2, plastiques moteur 0,05 : trois gris sous la lumière. Durites ajoutées (radiateur → culasse, la paire de chauffage → tablier, caoutchouc 0,05 rugosité 0,4 : un liseré sur le dos) et un bocal de liquide de frein près du tablier. Ils partent avec `skin` (groupe `bay`, `fadeSkin`).
5. **Le coffre.** Moquette anthracite (au lieu du beige 0,11) : le pointillé vert du booster s'y lit.

## Ce qui peut faire une image parasite au rendu
- **Les cristaux de givre** (`spark`, peinture et route) : des facettes qui renvoient le soleil, dépendantes du point de vue. Cellules de 3 mm sur la peinture, ~9 mm sur la route ; fondues dès qu'une cellule fait moins de ≈ 3 px ; ≤ 1,4 × `uSky` (≈ 2,1) sur la peinture, 1,6 sur la route, sous le seuil où ça bave. Pendant un mouvement de caméra rapide en gros plan sur l'aile, ils peuvent scintiller : les 16 échantillons de l'obturateur les lissent, mais c'est le premier suspect si `qa` signale une rafale sur un gros plan de l'aile. Pour les couper : `* 0.0` sur les deux lignes `spark`.
- **Le vernis** (`clearcoat`) : un reflet net du soleil sur la carrosserie en contre-jour ; pas vu brûler sur les 9 instants.
- **La haie** : géométrie extrudée de 12 000 cm (≈ 550 points) ; texture au shader fondue par `fwidth`.
- Le reflet de la route est plus faible qu'avant ; les traces de pneus sont lissées (`fwidth`).

## `npm run check -- B01`
Passe. Une alerte de contraste à t = 5,289 s : `header > nav > span:nth-of-type(2)` 3,85:1 (le libellé « 02 AUTOPSIE », éteint à dessein). Un seul instant, donc pas une erreur ; peut-être nouvelle (le dessous du capot derrière l'en-tête). À regarder par celui qui retouche l'en-tête, pas par le décor.

## Pas encore au niveau (franchement)
- Le soleil ne se voit dans aucun des 9 instants : les poses ne le cadrent pas (le plan large 63,9 le laisse ≈ 40° à droite). Il se devine (liserés chauds, ciel ambre, contre-jour sur la caisse). Le montrer, c'est changer une pose d'acte.
- Les gros plans du booster sur l'aile (4,2, 21, 68) : fond bleu nuit uni, le lieu ne s'y lit pas (le capot levé masque le ciel). Le 064 fait pareil sur ses gros plans ; pas un recul.
- 0,04 : le bas-gauche de la baie reste sombre (ombre du capot sur l'aile intérieure).

## À changer ailleurs
Rien d'obligatoire. Optionnel : une pose large basse qui cadre le soleil au-dessus de la caisse (acte 3, 63,9 : `az` ≈ −10 au lieu de −46) ; à essayer sur planche avant.

## Catalogue
« B01 `voiture.js` : compacte cinq portes pleine, peinture bleu acier vernie, givre en plaques cristallines au shader, rue d'aube givrée (dôme bleu nuit → ambre, soleil bas et son ombre, jardins givrés, haie, muret, traces de pneus, voitures garées). Options : `skin bonnet boot slot frost breath you lift dash warn key crank pinion idle street` ; `light(stage, on, fs)` porte l'étalonnage du lieu. »

Images lues : 064 ×2, final-10, passe0, passe1, passe2, passe2-gros, passe3, passe4 = 9 (+ ce journal).
