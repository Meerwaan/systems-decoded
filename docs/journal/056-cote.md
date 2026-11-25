# 056 · cote.js — journal (agent décor)

## Ce qui est construit (22/11)

- **La colline** : un sol opaque très sombre sur `hillY` (maillage resserré autour du feu : 20 m en x, 15 m en z ; prolongé de 1,2 km derrière la crête), brouillard de la scène, et dans le même shader la grille aux rayons X (courbes de niveau 2 / 10 / 50 m, lignes de pente 5 / 25 m, fondues sous 4 px), le trait net du rivage, le flanc brûlé sous le front (plus sombre, bord bas déchiqueté), la lueur du feu au sol, la bande mouillée (`douse`). Tout trait clair se fond avant l'en-tête (écran y < 450, `vClip` dans le shader).
- **Le maquis** : surtout des buissons bas, quelques pins d'Alep (tronc plein penché, houppier de 4 à 6 petits lobes de verre) ; verre maison (`maquisMat`) qui s'éteint avec la distance (à 1,2 km : 16 %). Sous le front : troncs noirs calcinés.
- **Le feu** (recette 040 recopiée, posée sur `hillY` dans le shader) : un cœur haut à `DROP.x` (σ 32 m, langues jusqu'à ≈ 20 m), ses épaules (σ 120 m), le reste du front = une ligne basse et trouée (2 à 5 m). Même profil que `flameAt` de `mer.js`. Une colonne de fumée unique au-dessus du cœur (260 bouffées), presque noire, éclairée par dessous (jamais au-dessus de y 450 écran), qui monte à ≈ 300 m et se couche vers la colline (+z) ; braises qui montent (110, surtout au cœur) ; braises au sol sur le flanc brûlé ; `PointLight` signal sur le cœur (ventre de l'avion au-dessus de la colline).
- **L'eau sur le feu** : traînées balistiques (vers l'avant et les côtés), nuage blanc bas qui court hors de la trace, puis vapeur en volutes ; les flammes à ± 32–46 m de `DROP.x` meurent (`douse` 0,08 → 0,5), le sol y devient noir mouillé, ses braises s'éteignent, la fumée du cœur disparaît (la vapeur la remplace). Empreinte : z de `DROP.z` − 25 m à + 45 m (là où tombe le rideau de `canadair.js`, l'eau garde la vitesse de l'avion).
- **Ton bateau** (6,5 m, verre) : coque en V loftée (bouchains, tonture qui monte à la proue, tableau), plancher, console, pare-brise, siège, **balcon avant de verre** (un U bas autour de la plage avant, son chandelier d'étrave), taquet, hors-bord (capot plein), barre ; **liston** = un trait encre continu autour de la tonture ; feu de mouillage blanc sur un mât au tableau (halo borné en pixels). Il tangue au temps de la mer (`run / 34,2`), il se fige avec elle.
- **Toi** : `makeFigure` (verre, tête et mains pleines encre), debout derrière la console, mains sur la barre.
- **Ton ami** : même bateau (5,6 m), liston **signal** (il reste dans l'axe), debout face à +z (l'avion), téléphone levé à deux mains, écran encre tourné vers lui (la caméra de `MAPVIEW.pal`, derrière lui, le voit).
- **Le plongeur** : `makeFigure` couché face au fond, tête vers +z (cap 12° : de flanc pour `MAPVIEW.diver`), bouteille pleine, robinet, masque, palmes de verre ; il ondule lentement.
- **La machine du 057** : caisse de verre, cuve (verre pâle), hublot (bol de verre) et son anneau plein clair, poignée, bouton, afficheur ; tambour plein qui tourne (`drum`) : paroi, fond embouti (trois nervures, moyeu, trois couronnes de trous), trois aubes, lèvre ; **deux blocs de béton pleins** (au-dessus et au-dessous de la cuve, à l'avant) et leurs boulons ; deux ressorts, deux amortisseurs, pieds.

## L'état, chez moi

`hill` (sol, grille, maquis, feu entier) · `fire` (hauteur et éclat des langues, lumière, braises ; × `hill`) · `smoke` (la colonne) · `douse` (0 → 0,3 gerbe ; 0,08 → 0,5 les flammes du cœur meurent ; 0,15 → 0,6 la vapeur monte ; le nuage blanc vit de 0 à 0,55) · `boat`, `boatX` (m), `boatYaw` (−90 : proue vers +x, il quitte l'axe ; +90 vers −x) · `you` · `pal` · `diver` · `teaser` (verres de la machine ; `world.js` règle sa visibilité) · `drum` (tours, sens horaire vu de face) · `run` (horloge de la houle des bateaux). Feu, fumée, vapeur suivent `time` (jamais figés).

## Planches (36 vignettes lues : budget de 30 dépassé)

- p1 (8) : la proue de `POSE0` = la caméra est DANS ton bateau (55 cm au-dessus du plancher, sous la rambarde d'étrave : barre rose en travers) ; ma variante derrière toi avait ton bras dans l'objectif. Le cœur du feu au bord gauche de `POSE0`. Pins = méduses ; la gerbe = un voile blanc. Ton ami lisible ; le plongeur lisible (tête encre, bouteille).
- p2 (8) : nouvelle pose d'accroche (à genoux sur la plage avant) : ligne de feu y ≈ 600 ✓, cœur en haut à gauche ✓, avion au centre ✓. `dropWide` (`el` 4) = la caméra est à 46 m au-dessus du front : flammes dans l'objectif. Machine ✓ ; tambour à `d` 110 : il déborde du cadre.
- p3 (2, zoom) : la rambarde d'acier = une barre sombre lourde → verre. Fumée : bouffées isolées, pas de colonne.
- p4 (8) : rambarde de verre = un trait fin en travers du bas (y ≈ 1 500), chandelier d'étrave en bas à gauche ✓. Ton bateau vu de derrière trop blanc → verre baissé. `dropWide` à `el` 26 : avion + flammes lisibles. Vapeur et nuage = boules de coton, voile sur la montée.
- p5 (8) : ton ami ✓ (liston signal), machine ✓, `overBoat` ✓ (toi à la barre lisible). Gerbe hors du point où tombe le rideau (elle était devant l'avion).
- p6 (2, fumée magenta pour la trouver) : la colonne existe, mais elle ne commençait qu'à 60 m au-dessus du feu et les petites bouffées secondaires faisaient des points.
- **Corrigé après la dernière planche, pas revu** : la fumée naît sur les flammes (base éclairée), colonne unique ; vapeur et nuage en volutes douces ; empreinte de l'eau recalée sous le rideau.

## Poses qui cadrent bien

- **Accroche (proposée pour `MAPVIEW.prow`)**, en cm de carte, à passer par `onMap(…, run, 0, alt)` : `{ ...P, tx: 777, ty: 674, tz: TOUCH.z, d: 20441, az: 177.42, el: -1.4, fov: 24, shift: 0, side: 0, drift: 0 }`. La caméra est à genoux sur ta plage avant (repère du bateau (−5, 175, 90)) : le balcon de verre en trait fin vers y 1 500, son chandelier d'étrave en bas à gauche (x ≈ 260), le cœur du feu en haut à gauche (x ≈ 216, y ≈ 560), sa colonne sombre au-dessus de la crête, la ligne basse du front derrière l'avion, l'avion au centre (≈ 50 % de la largeur à `run` −40). Pour `image0.json` (run −90, alt 3) : `{ "tx": 777, "ty": 374, "tz": -9000, "d": 20441, "az": 177.42, "el": -1.4, "fov": 24, "shift": 0, "side": 0, "roll": 0, "drift": 0, "dof": 0 }`.
- **Le largage** : `{ ...P, tx: 0, ty: -1500, tz: -800, d: 13000, az: -88, el: 26, fov: 34, shift: 0 }` (l'avion au centre, le front sous lui, la gerbe sous le rideau).
- **Le tambour** : `d` 150, `shift` 60 (le cercle de la lèvre tient dans la largeur, centré).
- `MAPVIEW.overBoat`, `MAPVIEW.pal`, `MAPVIEW.diver`, `VIEW.next` : tels quels.

## Ce qui n'est pas au niveau

- `VIEW.tail` (`run` 40) : ton bateau est à 187 m = 28 px de haut en pleine image ; à 270 px, un point et sa lumière. « Toi debout, lisible » demande un plan à lui (focale ≈ 14° sur le bateau, ou `overBoat`).
- `VIEW.climb` à `run` 400 : la bande noire est 400 m derrière l'avion, hors champ. Pour « la bande noire fumante dessous » : `run` ≤ 150 et une caméra derrière, en hauteur ; mon essai de flanc en hauteur (az −90, el 35) cachait l'avion — pose non trouvée.
- Les flammes de près (largage) se lisent comme du feu, mais restent un peu « peintes ».
- La coque de ton bateau ne se voit pas dans la longue focale de l'accroche : c'est le balcon qui dit « bateau ».

## À changer ailleurs

1. `world.js`, `MAPVIEW.prow` : `prow: { ...P, tx: 777, ty: 674, tz: TOUCH.z, d: 20441, az: 177.42, el: -1.4, fov: 24, shift: 0, side: 0, drift: 0 },`
2. `world.js`, `VIEW.dropWide` : `dropWide: { ...P, tx: 0, ty: -1500, tz: -800, d: 13000, az: -88, el: 26, fov: 34, shift: 0 },`
3. `world.js`, `VIEW.drum` : `drum: { ...P, ...CLOSE, tx: NEXT.drum[0], ty: NEXT.drum[1], tz: NEXT.drum[2], d: 150, az: -4, el: 2, fov: 30, shift: 60 },`
4. `.cache/planches/056/image0.json`, candidate (a) : la pose ci-dessus (run −90, alt 3).
5. Pour les actes (`docs/056-actes.md`, « La colline » / largage) : l'eau touche le sol entre `DROP.z` − 25 m et + 45 m ; `douse` 0,3 doit tomber quand le rideau de `canadair.js` atteint le sol.
