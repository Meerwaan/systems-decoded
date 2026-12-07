# 068 · `src/rafale.js` — journal du décor

Agent décor, 07/12. Le Rafale monoplace plein et peint, sa perche fixe, « toi », le piéton, l'onde de proue, les rayons X du réservoir. Planches : `.cache/planches/068/rafale/p1…p8.jpg` (+ leurs `.json`). 9 images lues.

## Ce qui est construit

- **La forme** : les tables du 015 (`BODY`, `POD`, `WING`, `CANARD`, `FIN`, `NOZZLE`, verrière) recopiées, posées dans un groupe tourné (`airframe` : rotation y −90°, échelle 1527/1535). Radôme à x −110 du bout de perche (contrat). Delta à 48°, plans canard au-dessus des entrées d'air, dérive et son carénage, deux tuyères (anneau métal, fond sombre, cône), deux MICA en bout d'aile sur leurs rails, la bosse sombre de l'OSF devant le pare-brise. Entrées d'air : lèvre qui rentre, conduit sombre.
- **La peinture** : gris-bleu mat `0x66717a` (radôme `0x606b74`), shader de peinture du 064 : `uLift` 0,12 (sa couleur dans l'ombre), `uRim` 0,5 (liseré, ×(0,2 + 0,8·face au soleil²) : le contre-jour), `uBounce` 0,34 (la mer de nuages renvoie une lumière chaude sous le ventre). `metal` ≤ 0,45 partout.
- **La verrière** : verre fumé `MeshPhysicalMaterial`, `specularIntensity` 0,22, `env` 0,1, opacité 0,45 ; deux arceaux ; dessous, plancher, consoles, auvent sombres ; « toi » : siège et combinaison sombres, casque gris clair, visière noire (lisible sous la verrière, B et vue 3/4 avant gauche).
- **La perche** : bout à l'origine ; pied sur l'épaule droite devant le pare-brise (`ROOT15` = [−47, 246, 600] du 015, soit ≈ [139, −9, 15] chez nous) ; ≈ 1,4 m de tube Ø 12 cm clair, carénage en goutte peint ; embout clair, clapet (`poppet`) qui recule de 2,6 cm avec `valve`, émissif veille 0,9 × `valve` × `contact`. **Pointe ≈ 62 cm à droite de l'axe, ≈ 55 cm au-dessus de la pointe du radôme** (le plan disait 90 cm : la perche flottait loin du nez ; à 62 cm, vue de dessus, elle longe le nez presque parallèle, comme sur les photos).
- **Rayons X** (`jetSkin` 0) : mêmes surfaces en verre (`asShell`, nombres du 015), traits fins du 015 (cadres, quille, longerons, contours). Dedans : le réservoir de fuselage (cuve sombre vue de l'intérieur, arêtes ink, z 015 −230 → 330), le carburant veille (glow 0,9) dont la hauteur suit `tank` — la partie vide reste sombre au-dessus : le niveau se lit. `flow` × `contact` × (1 − `jetSkin`) : un fil veille en tirets qui courent (60 cm/s, période 23 cm) du bout de perche à l'avant du réservoir.
- **L'onde de proue** (`bow`) : quatre arcs ink (3,2 px) nés au radôme, qui s'ouvrent devant et sur les côtés l'un après l'autre (phase `time`·0,5) ; leur portée croît avec `bow` (jusqu'à ≈ 1,7 m devant le nez).
- **Le piéton** (`walker`, `walk`) : figure de verre du kit à `WALKER.at`, tournée vers −x ; pas de 1,4 m par cycle lu sur `walk` (jambes, bras opposés, petit rebond) ; un trottoir ink (trait + graduations tous les 50 cm) **fixe dans le monde** (`walkway.x = −group.x`) : quand `gap` diminue, l'avion et le piéton avancent sur les graduations.
- `turb` : quelques cm de secousse (phase `flown` / 139), × (1 − `contact`) : rien ne bouge une fois accroché.
- `mood` : ignoré (l'ambiance vient du plateau).

## Poses qui cadrent bien (monde, `gap` 2,5 sauf mention)

- **C, le Rafale de dos, la perche vers le panier** (meilleure que `VIEW.tail`, où la perche est cachée derrière la verrière) : `{ tx: 600, ty: -20, tz: 0, d: 2600, az: 100, el: 6, fov: 40, shift: 60 }` — ≈ 80 % de la largeur, tuyères, delta, canards, le soleil et le tuyau au-dessus, éclairé 59–74 %. Défaut : le haut de la dérive touche le titre-choc.
- **B, face au nez** : `VIEW.face` tel quel (verrière, pilote, entrées d'air, MICA) — le plan le plus « Rafale ».
- **La perche de 3/4 avant droit** : `{ tx: 300, ty: -25, tz: 10, d: 520, az: 215, el: 12, fov: 34 }`.
- **Le piéton** (avec `walker` 1, `gap` 1,5) : `{ tx: 100, ty: -60, tz: -60, d: 1100, az: 205, el: 6, fov: 38 }` — le piéton, le nez, la perche et le panier dans le même cadre. `VIEW.principle` (az 15, flanc gauche) **ne le voit pas** : il est à droite (−z), caché par le fuselage.
- **Réservoir aux rayons X, 3/4 arrière gauche** (`jetSkin` 0, `shell` 0) : `{ tx: 750, ty: -40, tz: 55, d: 1500, az: 135, el: 18, fov: 34 }` ; avec `gap` 0 et `contact` 1 : `{ tx: 450, ty: -40, tz: 40, d: 1300, az: 160, el: 20, fov: 34 }` montre le fil perche → réservoir.
- **Toi sous la verrière** : `{ tx: 513, ty: 10, tz: 68, d: 600, az: -30, el: 12, fov: 34 }`.
- `VIEW.bow` lit bien l'onde (`bow` 1, `gap` 1,5 ou 2,5).

## Ce qui n'est pas encore au niveau

- Sous la lumière de `mood` 1, le gris-bleu tire vers le gris rosé : le « bleu » de l'Armée de l'Air ne se lit pas (c'est l'ambiance, pas la peinture).
- Le flanc gauche (`VIEW.chase`) reste à ≈ 14–25 % « éclairé » : le soleil devant rase le flanc ; la pose est loin (Rafale ≈ 45 % de la largeur).
- Le piéton de verre est pâle à 270 px (c'est une figure de verre, comme demandé).
- Pas de lignes de panneaux ni de gouvernes dessinées : rien ne se voyait à 270 px.

## À changer ailleurs

- `episodes/068-ravitaillement/src/plan.js`, dans `RAFALE` (pour que le plan dise ce que fait le fichier ; aucun autre fichier ne lit ces deux nombres) :
  `axis: [0, -55, 62], //      the fuselage axis passes 55 cm under and 62 cm LEFT of the probe tip (it runs along x)`
  `probeRoot: [139, -9, 15], // where the probe leaves the fuselage's right shoulder ≈ (rafale.js: ≈ 1.4 m of tube)`
- `episodes/068-ravitaillement/src/world.js`, si la planche des candidates garde C : `tail: { ...P, tx: 600, ty: -20, tz: 0, d: 2600, az: 100, el: 6, fov: 40, shift: 60 },`
