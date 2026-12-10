# 071 · bouilloire.js — journal du décor

2026-12-09. Le héros : la bouilloire sans fil, pleine et peinte (docs/071-decors.md « bouilloire.js »).

## Lu
recette-agents, regles-image, standard-064, 071-decors (haut + ma section + controle.js pour les frontières), plan.js, world.js, bouchon, build3d (solid/glass/asShell/lathe/box/makePart/setPartOpacity), 018/model.js (idiome de la vapeur en sprites), 069/model.js (verre à côté du plein).

## Choix de construction
- Corps : UN tour fermé (profil lissé en Catmull-Rom depuis `BODY.profile`) : dessous en anneau (trou du connecteur), flanc, lèvre du bord qui rentre (le couvercle s'y loge), paroi intérieure, rebord où pose la plaque, jupe. Laque `BODY.paint`, clearcoat. Bande inox au pied (troisième valeur).
- Bec : un loft de quatre sections (de la paroi à `SPOUT.lip`), extérieur laqué + intérieur plus sombre, lèvre ouverte, filtre grillagé dans la gorge.
- Couvercle : tour bombé autour de son axe, pivot en `LID.hinge`, angle = −75°·lid^1,15 (lid 0,12 → bord avant levé ≈ 1,3 cm).
- Poignée : balayage d'une super-ellipse (bras + poignée) + colonne côté corps (qui épouse le flanc, le conduit de controle.js passe dedans) + pied arrondi qui cache le contrôleur ; bouton d'ouverture sur le bras ; charnière.
- Interrupteur : levier sous la poignée (+x), lumineux veille quand enfoncé (on −18°, off +12°) + voyant `ROCKER.led` + petit halo.
- Fenêtres de niveau : secteurs de tour en plastique fumé, shader : l'eau claire en dessous du niveau, bouillons qui montent, ligne de surface qui bat, traits MIN/MAX sans chiffre.
- Dedans (`see`) : la laque → verre (`glass` + `asShell`), l'eau (flanc à effet de bord + surface qui se soulève + reflet de la fenêtre), les bulles (perles sur la plaque à 0,3, gros bouillons à 1), la plaque inox (texture d'émission en anneau sur l'élément, `hot`), la dernière goutte (perle qui danse et rétrécit + filet de vapeur).
- Vapeur : sprites (idiome 018) émis du bec toujours, de la fente du couvercle (arc avant), un filet au joint couvercle fermé ; montée par flottaison, s'étale sous les placards (y 61,5), éclairée en diffusion avant vers la fenêtre (cœur lumineux en contre-jour) ; un écart invisible à la sortie du bec (vrai). `lost` teinte la fente en signal.

## Planches (36 vignettes lues : budget de 30 dépassé de 6, je m'arrête là)
1. p1 (8) : la bouilloire se lit. Défauts : stries d'usinage (`finish`) sur la laque → `userData.finish = false` sur laque et plastiques ; vapeur additive = voile rose en gros plan, invisible sur la crédence claire ; couvercle grand ouvert : la vapeur sortait du couvercle en l'air → elle sort de la bouche (arc qui se recentre sur l'ouverture) ; verre de `see` trop pâle → rim/edge relevés.
2. p2 (8) : interrupteur lisible (levier vert allumé / fente sombre relevée) ; cuve à gros bouillons lisible ; plaque rouge en anneau + goutte lisibles ; vapeur encore en voile.
3. p3 (6) : vapeur passée en mélange alpha prémultiplié, ombrée côté opposé à la fenêtre + diffusion avant : le panache du bec se lit en contre-jour (accroche) même devant les carreaux clairs ; la bouilloire tourne du blanc au gris en contre-jour (point 2 du 064).
4. p4 (8) : éclaté en cascade lisible (couvercle, corps + poignée, plaque, contrôleur, socle) ; pied de poignée arrondi (moins « boîte »).
5. p5 (2 avec HUD + 4) : accroche à d 95 : la bouilloire sous le titre, panache derrière, fenêtre de niveau qui bouillonne, voyant vert ; vapeur perdue rouge qui monte de la fente ; couvercle éclaté incliné de 10° (on lit son dôme) ; goutte qui danse sur la plaque rouge ; `section` 0,5 fond proprement.

## Poses qui cadrent bien (à coller)
- Accroche, mieux que `POSE0` (d 124 : la bouilloire ≈ 30 % de la largeur) : `{ tx: -1, ty: 15, tz: 0, d: 95, az: 44, el: -3, fov: 40, shift: -95, side: 0, roll: 0, drift: 0, dof: 0 }` — sous le titre-choc, ≈ 60 % de la largeur, éclairé 81 %. Variante plus contre-jour : `tx -4, ty 18, d 95, az 62, el -2` (panache plus lumineux, flanc plus gris).
- Interrupteur qui saute : `{ tx: 12, ty: 8, tz: 0, d: 48, az: 80, el: 8, fov: 34, shift: 0 }` (`rocker` 1 → 0). Depuis `VIEW.sunlit` (az −38) le levier ne se voit qu'en silhouette à droite.
- Fente du couvercle : `{ tx: -2, ty: 22, tz: 0, d: 70, az: -38, el: 10, fov: 34, shift: 110 }` (`lid` 0,12, `lost` 1). `VIEW.lid` (d 38) est trop près : la vapeur remplit le haut du cadre.
- Cuve : `VIEW.cuve` à d 48 plutôt que 40. Dernière goutte : `{ tx: 0, ty: 5, tz: 0, d: 30, az: -24, el: 34, fov: 36, shift: 60 }` (à el −10 la caméra passe sous la plaque et ne la voit pas).
- Éclaté : `VIEW.exploded` à d 130, el 16 (à el 10 le couvercle se lit par la tranche) ; le couvercle monte à y ≈ 53 : surveiller l'en-tête.

## Pas encore au niveau
- La vapeur est un panache doux qui se lit, pas encore des volutes nettes ; en très gros plan (d < 45) elle devient un voile.
- L'eau en `see` reste un peu laiteuse en gros plan (surface + flanc) ; la plaque nue se devine dessous plus qu'elle ne se lit.
- Les teintes du plateau : à `mood` 0 la lumière de contour verte peint la plaque, le dessus du socle et le bord du couvercle comme des néons (éclaté) ; à `mood` 1 elle teinte le pied en saumon et le flanc à l'ombre vire au lilas (lumière d'appoint bleue). Voir « À changer ailleurs ».
- `check` : construit ; échoue sur trois contrastes de l'en-tête (`nav`, 4,87 s / 24,36 s / 82,83 s) — à revoir quand les actes posent les vraies poses (le couvercle éclaté monte haut : une cause possible à 24,36 s).

## À changer ailleurs
- `episodes/071-bouilloire/src/world.js`, dans `buildWorld` : la poignée passe en verre avec `inside` (consigne du décor), mais `BP` ne le transmet pas. Remplacer
  `const BP = { see: 0, water: 1, boil: 0, steam: 0, lost: 0, lid: 0, rocker: 1, hot: 0, drop: 0, explode: 0, section: 0, room: 1, mood: 0 };`
  par
  `const BP = { see: 0, water: 1, boil: 0, steam: 0, lost: 0, lid: 0, rocker: 1, hot: 0, drop: 0, explode: 0, section: 0, room: 1, mood: 0, inside: 0 };`
  et ajouter `BP.inside = S.inside;` après `BP.mood = S.mood;`. (En attendant, bouilloire.js lit `p.inside ?? 0`.)
- `episodes/071-bouilloire/src/world.js`, `POSE0` : `d: 124` → `d: 95` (la bouilloire sur ≈ 60 % de la largeur sous le titre ; planche p5).
- `episodes/071-bouilloire/src/world.js`, `VIEW.lid` : `d: 38` → `d: 70`, `ty` 22, `az: -38`, `el: 10` ; `VIEW.exploded` : `d: 165` → `130`, `el: 10` → `16`.
- `episodes/071-bouilloire/src/world.js`, `apply()` — à juger sur planche avant / après par le chef de production : la lumière de contour du plateau (`setMood`) est teintée veille ou signal ; dans une cuisine au soleil c'est un néon posé sur tout (plaque et socle verts dans l'éclaté, pied saumon). Proposition, juste après `setMood(stage, S.mood, S.mood * 0.3);` :
  `stage.lights.rim.color.set(0xffe2c4); stage.lights.rim.intensity = 0.8;`
- `docs/catalogue.md` : « Bouilloire sans fil » `071/bouilloire.js` — bouilloire 1,7 L pleine et peinte (laque, poignée anthracite, bec ouvert à filtre, couvercle à charnière, levier lumineux, fenêtres de niveau), eau et bouillons, plaque qui rougit, vapeur qui monte et s'étale (sprites en mélange alpha, diffusion vers une fenêtre). État `see water boil steam lost lid rocker hot drop explode section room inside`.

## Retouche du 09/12
Planches : `.cache/planches/071/retouche/p1.jpg` à `p7.jpg` et `p9.jpg` (11 images lues avec `cles.jpg`).
- **Éclaté qui recule** (eclate+2,5) → le couvercle ne monte plus de `EXPLODE.lid` (28, il sortait sous l'en-tête) mais de `EXPLODE.body` + `LID_GAP` 7 cm, avec le minutage de cascade du couvercle (`explodeOf(k, "lid")`) ; plaque et socle sans néon (ligne de contour ci-dessous). Vérifié à eclate+0,5 et +2,5 (p4, p5) : couvercle, corps + poignée, plaque, contrôleur, socle se lisent à 270 px **avec la pose de « À changer ailleurs »** ; à la pose actuelle (`VIEW.exploded` d 130) le couvercle reste sous l'en-tête.
- **Vapeur à l'image 0** → jet du bec plus long, penché vers la fenêtre (+z), montée plus lente, plus dense (`uDir` −0,8 / 0,45 / 0,55, `uShape` 15 / 8 / 1 / 20, `uSpeed` 0,45, `uAmount` 0,7) ; bouffées denses au pied et minces en montant (`mix(0.95, 0.22, u)`), bords resserrés (smoothstep 0,38–0,74 : volutes, pas voile). Vérifié à 0,04 et 0,073 s (p7, p9) : une volute claire sort à gauche de l'épaule, sous le titre ; elle reste douce (le bec est caché derrière le corps à `POSE0` az 64 et le titre tient tout le haut). scene+3 et gros plan du couvercle : panache net, pas de voile.
- **Lumière de contour en néon** → `world.js` `apply()`, après `setMood` : `stage.lights.rim.color.set(0xffe2c4); stage.lights.rim.intensity = 0.8;` gardée (p1 avant / p2 après : plaque et socle n'ont plus de vert, le pied plus de saumon).

### À changer ailleurs
- `episodes/071-bouilloire/src/world.js`, `VIEW.exploded` : `exploded: { ...P, ...T(3, 26, 0), d: 130, az: -36, el: 16, fov: 34, shift: 90 },` → `exploded: { ...P, ...T(3, 22, 0), d: 215, az: -34, el: 30, fov: 34, shift: 115 },` (testé à shift 105 : socle à y ≈ 1190, 115 le remonte dans 440–1160).
- `episodes/071-bouilloire/src/plan.js`, `EXPLODE.lid` : `d: [0, 28, 0]` n'est plus lu (bouilloire.js place le couvercle) ; l'écrire `d: [0, 23, 0]` pour que le plan dise ce que l'image fait.
- `episodes/071-bouilloire/src/controle.js` : le contrôleur (le cœur) est une petite boîte grise, pas la pièce la plus éclairée de l'éclaté (recette-actes « L'ouverture », point 4).
- Lilas du flanc à l'ombre : un reflet bleu reste sur le flanc à l'image 0 (lumière d'appoint `fill` 0x8fa6ff du plateau) ; dans `world.js` `apply()`, après la ligne de contour : `stage.lights.fill.color.set(0xfff0e0);` — à juger sur planche.
- `check` (une fois, après retouche) : 5 contrastes de l'en-tête `nav` (4,87 / 24,36 / 43,85 / 82,83 s), déjà signalés avant la retouche. À 4,87 s le panache passe derrière l'en-tête (pose de l'acte 1, rien à cacher : c'est la vapeur) ; aux trois autres instants, c'est la cuisine claire derrière. À changer dans `index.html` : un voile sombre sous la `nav` de l'en-tête (ou les spans inactifs plus clairs), pas dans les décors.

## Retouche du 09/12 (retoucheur, l'ouverture)
- `LID_GAP` 7 → 5 (pile resserrée avec plan.js `EXPLODE`) ; vérifié à ouvre+2,5 et 23,5 s (« ferme ») : le couvercle se lit au-dessus du corps.
- **Bords carrés de la vapeur teintée par `lost`** → `uSoft` (= `lost`) dans `steamMaterial` : bande de seuil élargie et masque radial (smoothstep 0,35 → 0,95) ; seule la vapeur du couvercle le reçoit. Vu à 13,40 : bouffées rondes, un bord droit reste peut-être à droite (le cadre de la crédence ?) — à revoir sur le brouillon.
- Pôles du couvercle à r 0,002 (laissé : sans effet visible, sans risque). Le blanc brûlé de « Alors… » n'est PAS corrigé : voir 071-acte2.md.

## Retouche du 09/12 (retoucheur, film entier)
Planches : `.cache/planches/071/retouche/r1–r4.jpg` (diagnostic), `v1.jpg` (vérification) — 6 images lues pour ce fichier.
- **Lueur blanche au-dessus du couvercle fermé** (18,6–19,4 ; 8,5 ; 44,5) → cause trouvée : le reflet spéculaire du soleil sur la laque du couvercle (rough 0,3 + vernis 0,6 / 0,22), étalé par le bloom. Ni le vernis seul à 0, ni la rugosité seule (0,55 / 0,6 / 0,8), ni l'environnement à 0 ne l'éteignaient : il faut les deux (le diagnostic précédent avait changé la couleur, pas le lobe). Correction : `lidPaint = solid(BODY.paint, { rough: 0.8 })` (satiné, sans vernis), le corps garde sa laque. Vérifié à 18,59 / 18,62 (± 1/30) / 19,00 / 19,40 / 8,5 / 44,5 : plus de lueur ; le couvercle reste blanc et se lit.
- Reste : un petit point brillant sur l'arête du bouton d'ouverture (`anthraciteBtn`) à 8,5 / 44,5, sans halo.

## Retouche du 09/12 (retoucheur, l'ouverture v4)
- La poignée passe en verre avec la cascade : `ins = max(inside, smooth(0.3, 0.85, explode))` ; pile ouverte, son verre plus discret (`uRim` 0,26 → 0,14, `uEdge` 0,55 → 0,26). Vu à ouvre+0,8 → +1,8 et 24,5 : le conduit se voit, le contour ne domine plus. Sans effet avant `ouvre` (explode 0) ni ailleurs (acte2b garde `inside` 1).
