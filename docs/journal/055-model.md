# 055 · Roulette du dentiste — journal du décor `model.js` (le système plein)

2026-11-20. Agent `decor`, fichier `episodes/055-roulette-dentiste/src/model.js`, contre le bouchon et `docs/055-decors.md` § model.js.

## Fait (premier jet, écrit en une fois)
- Trois gris : boîtier, col et manche satinés sombres (`0x4b535a`, metal 0,42) ; bagues, bouton, collier, buses moyens (`0x8a9298`) ; **la turbine** claire (`0xd2d6d9`), billes chromées (`0xe9ebec`). Arêtes fines (opacité 0,5 à 0,9).
- Tête : boîtier tourné (gorge, chanfreins, sortie de fraise noire) ; bouton-poussoir bombé ; **turbine** = moyeu-broche + disque + 10 augets en cuillère (demi-sphères ouvertes face au mouvement) ; **deux roulements** (bague ext., bague int., 10 billes, joint torique sombre) ; **mandrin** = pince fendue (3 fentes) ; **fraise** = tige polie + bout diamanté mat à facettes (grain) ; **3 buses** orientées sur le bout de la fraise, bouche noire + anneau `veille` (`litNozzles`).
- Col tourné (évasé à la tête, gorge), collier à la cassure, manche (4 gorges de prise, bague d'accouplement claire), manchon + cordon gainé qui se fond dans le noir (couleurs de sommets).
- `skin` 0 : col et manche en verre (`glass`+`asShell`) ; dedans **air** (tube encre-gris r 1,25, en haut) et **eau** (tube sombre r 0,85 + lumière veille, en bas), côte à côte ; air du spray et échappement pâles derrière (verre). Dans la tête, lumière seule : l'air jusqu'à l'arrivée et aux augets, l'eau jusqu'à l'anneau au-dessus des buses — **ils ne se rejoignent jamais**. Le boîtier passe aussi en verre à `skin` 0 (sinon on ne voit pas qu'ils ne se rejoignent pas dans la tête).
- `air` : tête de lumière qui court (AIR_SPLIT → 1), tirets à 24 cm/s pour 6,5 cm (≈ 1/8 de période par image), éclat aux augets, tourbillon autour de la roue et échappement qui respire (verre seulement) ; queue 1 + AIR_SPLIT → 2. Ancre de plus : `A.airHead` (suit la tête de l'air).
- `spin` > 0,08 : augets et billes fondus dans un volume balayé clair et translucide, bout diamanté lisse + voile ; `turn` tourne roue, bague intérieure, cage des billes (× −0,58), fraise.
- Jets : trois filets coniques (shader, ≥ 3 px), portée `spray`, gouttes qui courent à 11 cm/s ; éclat au bout de la fraise à `spray` 1. Brume : 320 gouttes en traînées (instanciées, écran), cône qui s'ouvre avec `mist`, encre → veille par `cool`. `carry` : 40 gouttes signal qui partent de la pointe.
- Éclaté (établi) : bouton +9,5 et −4,5 en x ; roulement haut +8,5 ; **turbine en place** dans le boîtier de verre devant l'arrivée ; roulement bas −8 ; buses −2,5 et ouvertes de 4 cm en couronne ; mandrin **et fraise ensemble** −17 (la fraise reste dans sa pince : « elle tient la fraise ») ; toute la pièce monte de 4 cm pour que la fraise ne touche pas l'établi.
- Bloc d'émail : boîte arrondie ivoire mate, monte de 7 cm et apparaît, dessus à −0,18 sous la pointe.

## Écarts au plan (assumés)
- Rayons des conduits : air 1,25 (plan 0,9), eau 0,85 (plan 0,55), échappement 0,9 (plan 1,2 : la consigne le veut « plus fin et pâle »). À 300 cm de distance (profil), 0,9 faisait 3 px sur la vignette.
- Mandrin : une pince de 13,4 à 19,4 (dans la broche de la turbine, 11,4 → 20,6), pas le tube 10,2 → 21,4 : sinon l'éclaté ne tient pas au-dessus de l'établi.
- Le cordon reste plein à `skin` 0 (seuls col et manche passent en verre, comme dit la section).

## Planches
- `p1` (8, établi + profil) : la tête lisait comme une boîte de conserve sombre (profil droit, vernis qui fait un point chaud), verre beaucoup trop clair, jets en faisceaux surexposés, éclaté trop haut, grain d'usinage = filetage sur le moyeu et le bloc, pose de profil hors cadre. Turbine, billes, liseré vert de la fraise sur le bloc : bons.
- `p2` (8) : boîtier effilé vers la fraise, bord bas arrondi, bague chromée sous le bouton, gris plus clairs → « roulette » sans légende (accroche : tête pleine sur son halo, les trois liserés des buses visibles en premier). Jets devenus des filets fins. Restait : tirets d'air trop clairs, un nuage vert (voile) en gros plan, pas de gouttes.
- `p3` (8) : air lisible (tirets dans le col en verre), turbine floue + liserés, profil : **air au-dessus, eau en dessous, côte à côte** ; l'éclaté vertical ne tient pas dans la bande 440–1160 (≈ 1 650 px de haut).
- `p4` (4) : éclaté en éventail ; gouttes toujours invisibles. Débogage **sans lire d'image** (différence de pixels avec `sharp`, mist 0 / mist 1) : différence nulle ; quads fixes → visibles ; position projetée → visible ; quad construit en espace écran → invisible : **le quad tournait dans le sens horaire (perp × le long de la traînée) et était éliminé comme face arrière**. `side: DoubleSide` → 7 % de l'image change (vert et rouge).
- `p5` (2, avec en-tête) : éclaté en éventail dans la bande sujet ; gros plan de la morsure : la brume explose en cône vert, les gouttes signal partent. Traînées un peu longues (étincelles plus que brume) → raccourcies (0,11 → 0,06 s) et baissées (gain 0,85 → 0,62 ; carry 1,7 → 1,3) **sans planche de contrôle** (30 images lues).

## Poses qui cadrent (établi : `BY` = 16 ; éclaté : `explode` 1, rien ne monte plus)
- `whole` : `{ tx: 4, ty: BY + 15, d: 92, az: -40, el: 14, fov: 28, shift: 150 }` (inchangée, bonne).
- `exploded` : `{ tx: -2, ty: 27, tz: 0, d: 185, az: -40, el: 12, fov: 28, shift: 90 }` — bouton en haut, roulements à gauche de la turbine, couronne et fraise dessous.
- `inlet` : `{ tx: 8, ty: 35, d: 70, az: -36, el: 20, shift: 140 }` avec `explode` 1, `skin` 0,3.
- `rotor` : `{ tx: -4, ty: 32, d: 60, az: -34, el: 22, shift: 140 }` (la turbine et ses deux roulements, à gauche à `explode` 1) — non vérifiée après l'éventail ; la turbine seule : `{ tx: 0, ty: 32, d: 48 }`.
- `nozzles` : celle de `world.js` (`ty: BY + 8, d: 52, el: -14`) : trois buses liserées, trois filets.
- `profile` : `{ tx: 13, ty: 36, d: 170, az: -10, el: 6, shift: 150 }` (tête au bord gauche, col, début du manche) ; la caméra glisse vers +x pour suivre les conduits.
- `block` : celle de `world.js` ; `hook` et `bur` : celles de `world.js`.

## Ancres
`A.air` et `A.water` sur leur conduit au milieu du manche (profil) ; `A.cups`, `A.bearingTop/Low`, `A.chuck` côté caméra (az ≈ −35) ; `A.nozzle0–2` suivent la couronne ; **`A.airHead`** (ajoutée) suit la tête de l'air pendant qu'elle court.

## Pas encore au niveau
- Le point chaud vert sur le dessus du bouton et de la broche : c'est la lumière de contour `veille` du plateau (`setMood`, ambiance 0) sur une face plate ; bouton bombé et plus mat, mais il reste visible sur `whole`.
- Le flou de la turbine (`spin` 1) lit comme un anneau blanc translucide : juste, pas spectaculaire.
- Traînées de brume réglées à l'aveugle après `p5` (plus courtes, plus douces) : à revoir sur la relecture des actes.

## À changer ailleurs
- `episodes/055-roulette-dentiste/src/world.js`, `VIEW.exploded` : `exploded: { ...P, tx: -2, ty: 27, tz: 0, d: 185, az: -40, el: 12, fov: 28, shift: 90 },`
- `episodes/055-roulette-dentiste/src/world.js`, `VIEW.profile` : `profile: { ...P, tx: 13, ty: BY + 20, tz: 0, d: 170, az: -10, el: 6, fov: 28, shift: 150 },`
- `docs/055-actes.md` (ligne « Elle tient la fraise ») : à l'éclaté, **la fraise reste dans la pince du mandrin** (ils descendent ensemble, −10) ; les deux roulements sont **à gauche** de la turbine (−x), pas sur l'axe.
- `docs/memoire/kit-et-plateau.md` : un quad construit en espace écran dans un `ShaderMaterial` (traînées) doit être `side: DoubleSide` — son sens de rotation suit la traînée, la moitié des gouttes (ici toutes) sont éliminées comme faces arrière, sans aucune erreur.
