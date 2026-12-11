# 072 · carrefour.js — journal du décor

2026-12-10. Le carrefour de ville la nuit : chaussée, marquage, trottoirs, façades, mâts et têtes de feux, lampadaires LED.

## Lu
recette-agents, regles-image, standard-064, 072-decors (haut + ma section), plan.js, world.js, bouchon carrefour.js, journal de l'architecte, 067/rue.js (idiome du sol et des façades : `shade`, fenêtres en creux), têtes du kit (build3d, atmo, stage : lumières physiques, NeutralToneMapping, ombres PCF douces).

## Choix
- **Lumière** : chaque lampadaire de `LAMPS` est un vrai `SpotLight` vers le bas (optique de rue : cône ≈ 66°, pénombre large), blanc chaud (pas d'orange) ; `LAMPS[0]` et `LAMPS[1]` portent l'ombre (la voiture posée sur sa flaque). La tête héros a son `SpotLight` rouge → vert vers l'avant et le bas (flaque sur le bitume et le capot). Les lampadaires de décor plus loin (la rue qui file) ne sont pas de vraies lumières : leur flaque est calculée dans les shaders (sol, façades), ce qui coûte peu.
- **`LIGHT` est vivant** : `update` le règle selon `place` (world.js le lit juste après) : la nuit, la clé du plateau est une lune faible ; `place` → 0, elle remonte pour poser la plaque sur son halo.
- **`dig`** : mes couloirs (`DIG`) passent aux rayons X de 0,7 à 1 seulement — `FIRST.dig` vaut 0,6 pour la plaque de detection.js à l'image 0, et un trottoir de verre sous le mât dans la première image serait faux.
- Sol : un seul plan de chaussée troué de `BLOCK` (le marquage, les traces de roues, les reprises, le caniveau, les plaques d'égout dessinés dans son shader, en coordonnées du monde, donc continus sur la plaque) ; trottoirs extrudés aux angles arrondis (`JUNCTION.corner`), bordures en granit.

## Fait
- `carrefour.js` écrit en entier (≈ 720 l.) : chaussée trouée de `BLOCK` (shader : granulats, traces de roues plus sombres et lisses, reprises longitudinale et transversale, tranchée rebouchée en travers de la rue transversale, caniveau de pavés de granit, avaloir, deux plaques d'égout fonte, marquage des quatre approches — ligne d'arrêt 50, passage piéton 50/50, axe continu près de la ligne puis tirets 3 m —, usure), parois et fond du trou (couche de roulement / couche de base / grave) ; quatre trottoirs extrudés aux angles arrondis (dalles béton clair, bordure granit avec joints) ; huit rangées d'immeubles (pierre en assises, fenêtres en creux à la parallaxe du 067, ≈ 20 % allumées blanc chaud, rideaux de fer aux rez-de-chaussée, portes cochères, balcons et garde-corps, combles zinc, cheminées) ; ciel de nuit (lueur de ville basse) ; 8 lampadaires `LAMPS` (mât 8 m, crosse, lanterne LED, `SpotLight` vers la chaussée, ombres sur `LAMPS[0]` et `[1]`) + 21 lampadaires de décor plus loin (flaques calculées) ; quatre mâts avec tête (caisson, plaque de contraste noire à liseré clair, lentilles LED à anneaux de Fresnel, casquettes effilées, colliers) et répétiteur ; `SpotLight` de la tête héros (rouge → vert) ; couloirs `DIG` en verre + arêtes.
- Planches (30 images lues) : p1 (8) premier jet — hook 24 %, tyre 22 %, `junction` du bouchon dans un immeuble ; p2 (8) lampes 1,5e6, tête 4,5e5 — hook 28 %, tyre 25 % ; p3 (2) gros plan tête : vert éteint trop clair, encoche des casquettes ; p4 (8) lentilles et casquettes corrigées, ciel plus clair à l'horizon, pierre plus claire — **hook 32 %, tyre 27 %** ; p5 (4) **hook 0,5 s 33 %, tyre 0,5 s 33 %**, `junction2`, `waiting`.
- `npm run check -- 072` : passe (0 erreur ; l'avertissement de contraste est dans index.html, pas à moi).

## Poses qui cadrent
- `hook` et `tyre` du bouchon tiennent tels quels (≥ 25 % à 0,04 et 0,5 s).
- `junction` : celle du bouchon met la caméra DANS l'immeuble de droite (x 1100). Remplacer par `aim([-175, 0, -850], [350, 1700, 1500], { fov: 34, shift: 40 })` (au-dessus de ton trottoir, dans la rue : le carrefour entier, passages piétons, angles arrondis).
- `waiting` du bouchon : bon (la voiture en bas à gauche, l'angle d'immeuble éclairé, le carrefour). Variante plus serrée : `aim([60, 120, 150], [380, 160, 1150], { fov: 32, shift: 50 })`.
- `bikeBack`, `sky`, `route`, `rect` du bouchon : bons sur ce décor.

## Pas encore au niveau
- Vue de derrière toi (`junction`), les trois autres têtes tournent le dos ou sont de profil : on ne voit franchement que la tienne en rouge (c'est physique ; une pose de trois quarts sur le côté en montrerait deux).
- Le ciel est une lueur grise uniforme (pas de nuages) ; la rue au loin s'éteint par le brouillard du plateau.
- Toute l'image tire au saumon quand `mood` = 1 : c'est la lumière de contour du plateau (voir ci-dessous), pas le décor.
- Pas de bateaux (bordures abaissées) aux passages piétons ; pas de feux piétons (ils ajouteraient du rouge/vert qui ne change pas d'état).

## À changer ailleurs
- `episodes/072-feu-rouge/src/world.js`, dans `apply` : `L.rim.intensity = Math.min(L.rim.intensity, 0.4);` → `L.rim.intensity = Math.min(L.rim.intensity, 0.12 + 0.3 * (1 - S.place));` (la nuit, le contour du plateau à 0,4 lave le bitume et les façades en saumon / menthe ; les lampadaires font le modelé).
- `episodes/072-feu-rouge/src/world.js`, `VIEW.junction` : `aim([-175, 0, -850], [350, 1700, 1500], { fov: 34, shift: 40 })`.
- detection.js (à son agent) : à `dig` 0,6 (FIRST), la couche de roulement de la plaque disparaît : dans `hook`/`tyre`, un trou sombre devant la roue — à vérifier sur sa planche ; mes couloirs, eux, ne s'ouvrent qu'à partir de 0,7.
