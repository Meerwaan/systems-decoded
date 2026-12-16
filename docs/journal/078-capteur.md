# 078 · capteur.js — journal (agent décor, 15/12)

## Lu
recette-agents (entier), regles-image, standard-064, 078-decors (haut + § capteur.js), recette-actes § L'ouverture, 078-actes (lignes capteur), plan.js (N corrigé), world.js, bouchon, journaux voiture / lavage, build3d (API), stage.js (lumières, near).

## Parti pris (v1)
- **Repère** : `sensor` posé à `SENSOR.at − 0,29·N` (la peau réelle du verre, relevée par voiture.js) : la colle touche le vrai verre ; tourné de `RAKE` (+y = N, dehors ; +z = U). L'éclaté part vers **−y** (l'habitacle) : c'est « hors du verre ».
- **Pile** (de l'habitacle vers le verre) : capot (plastique moulé, nervures, connecteur, clips), carte (vernis vert très sombre ; côté verre deux diodes et LA photodiode en céramique claire + puce veille ; côté habitacle microcontrôleur, connecteur, passifs), bloc optique (polycarbonate clair, lentilles, écran opaque central), colle optique ; un cadre-support reste collé au verre ; sérigraphie noire du pare-brise (frit) autour, effacée à l'autopsie (`bay` < 0,6) pour que le capteur se détache sur la baie.
- **La carte se retourne** pendant sa montée (demi-tour autour de son grand axe) : sans ça, l'éclaté vu de l'habitacle montre le dos de la carte et la photodiode est cachée.
- **Coupe** : chaque pièce existe entière et en deux moitiés (x < 0, x > 0) ; avec `coupe` la moitié côté caméra s'efface, on voit la tranche de chaque pièce ; la fenêtre de verre (plis + intercalaire solides en tranche, le reste aux rayons X).
- **Faisceau** : 13 points (le prisme du bloc optique coude le trait à 45° avant le verre), cinq tronçons révélés par la tête qui avance ; le retour s'amincit avec `seen` (sur le rebond de la goutte, ou étalé sur les quatre rebonds avec `flood`).
- Lumière de l'autopsie : deux projecteurs à moi (capteur) et un sous la planche (calculateur), allumés par `bay` (0 à `bay` 1, plein à 0,45).

## Passes
- p1 (8, bouchon des poses) : tout construit ; capteur trop gros à d 26 ; éclaté vu à 45° de la normale = pièces empilées comme des cartes (illisible) → caméra de côté, ≈ 70° de la normale (az ≈ −75, el ≈ −20) ; plis de la coupe trop pâles (le faisceau ne ressortait pas) ; joint lumineux du calculateur trop fort (contour néon).
- p2 : levées × 1,35 (`LIFT`, voir « À changer ailleurs ») → les quatre pièces séparées, ≈ 65 % de la largeur à d 40 ; capot entier refait en bloc moulé arrondi (les moitiés de la coupe gardent le U) ; goutte moins opaque ; éventails de fuite plus longs ; arc 45° plus grand. Le rétroviseur reflétait un aplat blanc → glace plus sombre (il reflète le rideau du fond : c'est juste).
- ouverture (8 instants) : la caméra trop près au départ → le capot sort du cadre à +0,14 s ; refait (p3) avec départ d 33 visée déjà vers le milieu de la pile, `sine.out` 1,2 s : tout reste dans le cadre.
- p3–p5 : jauge refaite verticale (repère voiture, tournée vers l'azimut de `sensor`), à gauche du capteur ; impulsions du fil plus courtes (plus de tube néon) ; halo « vivant » : un sprite est coupé par la sérigraphie et, depuis ton siège, le capteur est derrière la tête du rétroviseur → une lueur posée sur la sérigraphie autour du capteur, qui se lit autour de la tête (POV, chute).
- dbg3 : piège — un état non donné est celui des actes à cet instant (à 20 s `explode` ≈ 1) : toujours donner `explode` 0 dans les essais de coupe.
- p6 (8, états complets) : tout tient — « Alors… » (capteur plein, trois quarts par-dessous), fin de cascade ≈ 65 % de la largeur (photodiode la plus claire), carte (diodes qui tirent), colle (le faisceau entre dans le verre à `coupe` 0,6), zigzag, goutte + fuite signal, « noient » (fuite aux quatre rebonds, retour aminci), POV (lueur veille autour de la tête du rétroviseur). `npm run check -- 078` passe (contraste à 62,46 s : en-tête, connu ; avertissements X3577 : bruit).
- Images lues : 12 (p1, p2, ouverture, 064, p3, p4, p5, dbg, dbg2, dbg3, p6 + la planche 064).

## Ce que lit l'état
`explode` (linéaire attendu : chaque pièce a son power3.out ; la carte se retourne) · `coupe` (moitiés côté caméra qui s'effacent, fenêtre de verre en tranche + rayons X, cadre-support et sérigraphie effacés) · `beam` (tête qui avance, 13 points ; à 1 une impulsion lente circule) · `seen` (largeur et éclat du retour, puce de la photodiode, niveau de la jauge ; plancher 0,3) · `angle` (normale en tirets + arc 45° qui se dessine) · `drop` (la goutte se pose, coupée en deux dans la coupe) · `leak` (éventails signal : au rebond de la goutte ; avec `flood` aux quatre rebonds + 26 éclats le long de la face) · `gauge` (jauge verticale, cran à 0,68) · `ecu` (joint et fenêtre d'état ; 1,6 = éclair) · `wire` (front du signal capteur → calculateur → moteur, puis impulsions) · `alive` (halo dehors + lueur sur la sérigraphie ; seulement si `bay` > 0,6) · `mirror` (fondu) · `wet` / `flood` (perles et nappe sur la fenêtre de la coupe) · `bay` (sérigraphie, halos, et MES projecteurs d'autopsie : 0 à `bay` 1, pleins à 0,45).

## Poses qui cadrent (essayées, à coller dans `VIEW`)
- `sensor` : `{ ...P, ...CLOSE, ...T(-0.6, 130.6, -53.6), d: 33, az: -38.7, el: -30.1, fov: 34 }` — avec `gauge` 1 la jauge est à gauche du capteur, verticale (elle est tournée vers az −38,7 : ne pas changer l'azimut de plus de 15°).
- `exploded` (« Alors… », `explode` 0) : `{ ...P, ...T(0, 128.2, -52.4), d: 33, az: -60, el: -27, fov: 34, drift: 0 }`
- `explodedClose` (fin de cascade) : `{ ...P, ...T(0, 126.1, -51.1), d: 39, az: -74, el: -20, fov: 34, drift: 0 }` — la caméra de `exploded` à `explodedClose` en `sine.out` sur 1,2 s depuis `ouvre:ouvre` : c'est un RECUL avec un quart de tour ; aucune pièce ne sort (planche « ouverture »).
- `board` (`explode` 1) : `{ ...P, ...CLOSE, ...T(0, 124.5, -50.2), d: 15, az: -62, el: -33, fov: 34 }`
- `coupe` : `{ ...P, ...T(0, 131.97, -54.38), d: 13, az: -88, el: -7.6, fov: 34 }` (d 9,1 de l'architecte : le zigzag déborde du cadre) ; la colle : `T(0, 131.6, -54.6), d: 13, az: -84, el: -10`.
- `coupeLow` : `{ ...P, ...T(0, 131.45, -55.81), d: 6, az: -86, el: -6, fov: 34, shift: 0 }`
- promesse (`xray` 0,8, `coupe` 1) : `{ ...P, ...T(0, 131.9, -54.4), d: 28, az: -82, el: -5, fov: 36 }` — à d 60 le capteur est un timbre sur une caisse blanche.
- `ecu` : celle de l'architecte tient ; un peu plus large : `{ ...P, ...CLOSE, ...T(28, 77, -90), d: 52, az: 31.4, el: 15.9, fov: 40 }`.

## Pas encore au niveau (franchement)
- **Le fond de l'autopsie est chargé** : le pare-brise mouillé de voiture.js (perles nettes), la brosse grise floue, les tubes ; les pièces sombres s'y lisent (sombre sur halo) mais l'image est moins calme que le 064. Les actes doivent tenir `wet` ≤ 0,25 et `flood` 0 pendant l'autopsie (sauf « noient »).
- Bloc optique et colle sont clairs sur fond clair : ils se lisent par leurs arêtes ; en fin de cascade la colle se confond un peu avec le cadre-support resté sur le verre.
- La coupe : la face intérieure du vrai verre (voiture.js) passe en biais au-dessus de la tranche (bande pâle) ; lisible, pas parfaitement propre.
- `skim` : le capteur n'est pas dans le cadre de la pose de l'architecte (vu dehors seulement de face : pose essayée `T(0, 132, -55), d: 55, az: 178, el: 35, fov: 40` → la sérigraphie noire et la veille au milieu).

## À changer ailleurs
- `docs/078-actes.md` l. 11 et 53 : « `explode` 0 → 1, 1,1 s, `power3.out` » → « `explode` 0 → 1 en 1,1 s, ease `"none"` (chaque pièce a déjà son power3.out et son retard de 0,1 s dans capteur.js) ; la fermeture 1 → 0 en 0,6 s, `"none"` aussi ».
- `src/world.js` → `VIEW` : remplacer `sensor`, `exploded`, `explodedClose`, `board`, `coupe`, `coupeLow` par les lignes ci-dessus (section « Poses qui cadrent »), et ajouter `promesse: { ...P, ...T(0, 131.9, -54.4), d: 28, az: -82, el: -5, fov: 36 },`.
- `src/plan.js` → `EXPLODE` : rien d'obligatoire — capteur.js multiplie les levées par `LIFT` 1,35 (capot 10,8, carte 7,3, optique 4,05, colle 1,75 cm). Si le plan prend ces valeurs, mettre `LIFT = 1` dans capteur.js.

## Pour docs/catalogue.md
- « Capteur de pluie collé au pare-brise, rétroviseur intérieur, calculateur et fil » `078/capteur.js` — pile éclatable (capot, carte retournée, optique, colle), coupe du verre feuilleté, faisceau à tête qui avance (45°, rebonds, fuite dans la goutte), jauge, calculateur et fil à impulsions ; états `explode coupe beam seen angle drop leak gauge ecu wire alive mirror wet flood bay`. Ressert pour tout capteur optique collé à une vitre (lumière/pluie, caméra de pare-brise) ou toute démonstration de réflexion totale.

## Retouche 2 du 15/12 (retoucheur)
- Coupe du verre 20–32 pâle → plis en verre bleu-vert profond brillant (0x2f4c4d, clearcoat) aux faces claires (arêtes 0xd6e2dc), intercalaire gris chaud mat (0x6e665a), colle optique plus opaque (0,92) ; fond chaud et sombre par world.js (halo qui se réchauffe avec `coupe`). → vérifié 26,5 · 32,27 : épaisseur et tranche lisibles, faisceau vert le plus lisible.
