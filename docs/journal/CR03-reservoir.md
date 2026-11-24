# CR03 · reservoir.js — journal

Agent décor, 13/11. Le réservoir n° 5 en coupe (1:2) : le choc, le front dans le kérosène, le panneau qui cède ailleurs, le Kevlar. `npm run check -- CR03` passe. 10 images lues (7 planches), ≈ 28 appels.

## Lu
recette-agents, regles-image (haut), CR03-decors (haut + ma section), reconstitution.md, plan.js, world.js (VIEW, BENCHED, apply), bouchon, CR02 bop.js (tête, gasMaterial), CR01 coeur.js (makePuffs, glowTexture), CR03-actes (lignes réservoir), faits § 4 et § 12.

## Ce qui est construit
- **La baie** couchée en l'air, ouverte par x = 0 : extrados (statique, rivets dessus), intrados (grille déformable, rivets dessous, le trou du demi-panneau découpé), lisses en T inversé vues en bout dans la coupe (celles du bas suivent la cuvette), deux nervures en I (sombres) à z ± 60, longeron arrière. Trois gris : peaux claires (0,5), lisses moyennes (0,05), nervures sombres (−0,45).
- **Le kérosène** : un plan opaque à x = 0,4 derrière la face coupée (ShaderMaterial non éclairé) — ambre profond, plus sombre au fond et contre les parois, densité lente, ménisque clair qui ondule à peine sous 2 cm d'air. Son fond suit la cuvette, le bombé, le trou ouvert.
- **Le front** (`wave`) : un trait rouge (cœur 2 cm, ≤ 2,2) en demi-cercle centré sur la cuvette, traîne rouge derrière, bande sombre devant (contraste sur l'ambre), plus fort vers le panneau (+z) que vers l'arrière ; le liquide traversé plus clair. À l'arrivée (wave 0,8 → 0,96) une tache rouge discrète au-dessus du panneau ; `bulge` y garde une pression légère.
- **Le morceau de pneu** (`hit`) : un arc de bande de roulement déchiré (secteur d'anneau extrudé, trois nervures de gomme, six fils d'acier qui sortent d'un bout), ×1,35 pour qu'il se lise. Il vient d'en bas à gauche en tournant, arrive à plat (le milieu bombé d'abord) sur la cuvette ; quand le front part, il retombe et reste au sol (`wave` 0,04 → 0,8). Ne reçoit pas d'ombre (sous l'aile il était noir sur noir).
- **Le panneau** (culprit 2) : demi-panneau dans le trou + les trois lèvres du trou, même matière `alarm` (rouge par `fault`, vert par `heal(depuis)`). `bulge` le bombe vers le bas (4,5 cm) ; `tear` × (1 − kevlar) : ses 13 rivets sautent et disparaissent, il tombe vers la caméra (−x) en se retournant, se pose bombé vers le haut au sol (tear 1).
- **Le jaillissement** (`gush` × trou ouvert) : jet ambre (cône + gerbe plus large, stries qui descendent), 120 gouttes qui tombent jusqu'au sol (au ralenti).
- **Le Kevlar** (`kevlar`) : doublure d'argile claire tissée (texture de vannerie) au fond (déformable, suit cuvette et bombé), en haut et contre les nervures ; se pose de 4 cm vers les parois ; vert veille × `depuis`. Avec elle, `tear` ne fait rien : la paroi tient.
- Aucune allocation dans `update` ; grilles réécrites seulement quand `dent` / `bulge` / `kevlar` / `tear` changent, normales analytiques.

## Décisions
- **La coupe passe par le point d'impact et par le centre du panneau** (x = 0) : plan.js les mettait à x = 22 et 26, 22 cm DERRIÈRE la face coupée — à el > 0 on ne voyait ni la cuvette ni le bombé, et le front n'apparaissait dans la coupe qu'au-delà de r = 22. Ici la ligne de peau de la coupe se creuse au choc, bombe au panneau, le front est un vrai demi-cercle : tout se lit dans la section à 270 px. Le panneau est coupé en deux, comme le tube du CR02.
- Le débris part de (−26, 9, −118) local, AU-DESSUS du sol (DEBRIS.from y −40 était sous le sol de la reconstitution).
- `kero` (le kérosène « s'éclaire » sur « plein », `docs/CR03-actes.md`) : lu s'il existe, 1 sinon. 0,5 = plus sourd ; la différence est douce (pas un flash).

## Poses qui cadrent (planche p7, `.cache/planches/CR03/reservoir/`)
Coordonnées locales du réservoir, à passer dans `W("reservoir", …)`. Lumière : `STAGED.reservoir` tel quel.
- `bay` : `[18, 76, -4]`, d 470, az −62, el 5, fov 30, shift 40 — la baie entière (bord droit de la nervure +z rogné), le débris entre par le bas à gauche, le front lisible d'un bout à l'autre. d 430 possible si on accepte de rogner les deux nervures.
- `impact` : `[-2, 70, -36]`, d 120, az −48, el 2, shift 40, CLOSE — la cuvette dans la ligne de peau, le morceau de pneu dessous, les lisses en T.
- `panneau` : `[-2, 66, 30]`, d 130, az −64, el −6, shift 40, CLOSE — le dôme rouge dans la coupe, puis le panneau qui tombe devant le jet.
- `cede` (le moment « cède » → « ailleurs », sans couper) : `[10, 66, 8]`, d 380, az −58, el 4, shift 40.
- `couverture` (à `defaut$`, état `hit dent wave bulge` 1, `tear` 0,5, `gush` 1, culprit 2, fault 1) : `[10, 60, 6]`, d 350, az −56, el 5, shift 60.
- Le front se suit avec `A.wave` (sur le fond, du choc au panneau). Le cercle rouge : `A.panel` (le trou, fixe). Le halo : `A.fault` (le panneau lui-même, il bouge).

## Pour les actes et le son
- Le morceau de pneu doit arriver à `hit` 1 avec `dent` ≥ 0,4 au même instant (sinon il flotte sous la peau). Pour la séquence « Derrière la paroi… plein », `dent` 1 tenu.
- `wave` 0 → 1 de `trigger` à `cede` ; à wave 1 le front s'éteint (fondu de 0,9 à 1) : `bulge` doit monter sur « cède », pas avant.
- `depuis` : avec `BENCHED` (tear 1) le panneau est au sol, rouge puis vert ; remettre `tear` à 0 le fait remonter dans son trou à l'envers (mieux vaut le faire sous une coupe ou pendant le blanchiment).
- Sons qui appellent l'image : le choc (hit 1), les rivets qui sautent (tear 0 → 0,2), le jet (gush).

## Ce qui n'est pas au niveau
- Le plan large (`bay`) est fidèle mais petit dans le 9:16 (la baie fait 120 × 35) : à 270 px on lit tout, mais la baie n'occupe que ≈ 15 % de la hauteur.
- En plan large, le morceau de pneu en vol se lit comme trois bandes claires plutôt qu'un bloc ; de près (`impact`) il se lit bien.

## À changer ailleurs
1. `src/plan.js` (la coupe passe par le choc et le panneau ; `world.js` vise ces points pour `VIEW.impact` / `VIEW.panneau`) :
   - `export const IMPACT = { at: [0, 70, -34] }; // where the debris strikes the intrados (local) — ON the cut: the dent is drawn in the section`
   - `export const PANEL = { at: [0, 70, 30], size: 15 }; // THE panel that gives way (30 cm), centre on the cut (half of it is built)`
   - `export const DEBRIS = { size: [17, 12, 2.3], from: [-26, 9, -118] }; // the tyre piece (4.45 kg) and where it comes from (low left, above the floor)`
2. `src/world.js`, `VIEW` (remplacer les trois poses du réservoir, en ajouter deux) :
   - `bay: pose(W("reservoir", [18, 76, -4]), { d: 470, az: -62, el: 5, fov: 30, shift: 40 }),`
   - `impact: pose(W("reservoir", [-2, 70, -36]), { d: 120, az: -48, el: 2, fov: 30, shift: 40, ...CLOSE }),`
   - `panneau: pose(W("reservoir", [-2, 66, 30]), { d: 130, az: -64, el: -6, fov: 30, shift: 40, ...CLOSE }),`
   - `cede: pose(W("reservoir", [10, 66, 8]), { d: 380, az: -58, el: 4, fov: 30, shift: 40 }),`
   - `couverture: pose(W("reservoir", [10, 60, 6]), { d: 350, az: -56, el: 5, fov: 30, shift: 60 }),`
3. `src/world.js`, `FIRST` (ligne `hit: 0, dent: 0, …`) : ajouter `kero: 0.5` avec le commentaire `// `kero` the kerosene in the cut lights up (0.5 dull → 1 on « plein »)` ; et `kero: 1` dans `BENCHED`.

## Reprise du 15/11

Consigne : 99–105 s, la coupe du réservoir 5 est une dalle ambre vide, illisible en large. Refaire en vraie matière, lisible en grand (niveau locomotive du CR04) : peau d'intrados, longerons, nervures, cloisons, le kérosène plein, le choc hydrodynamique qui pousse le panneau de l'intérieur, la lamelle et le pneu. API et clés de S gardées. Sauvegarde de l'ancien fichier : `.cache/planches/CR03/reprise/reservoir/reservoir.avant-reprise.js`.

Diagnostic (planche p7 du 13/11 contre CR04 locomotive p4) : une boîte nue (peaux de 1,5, lisses minces) posée dans le vide, le kérosène un aplat opaque, rien autour (ni l'aile qui continue, ni la roue d'où vient le morceau) ; en large la baie fait un tiers de la hauteur et le reste est noir.

Parti pris :
- La coupe est une SECTION D'AILE : à z ±60 et ±140 les LONGERONS coupés (poutres en I, faces de coupe claires), les lisses vues en bout (T), au fond (x = 60) la NERVURE-cloison percée de trous de passage, raidie ; la tranche de l'aile continue à gauche et à droite (baies voisines pleines, plus sombres) et en profondeur (x jusqu'à 132) : le cadre rogne de la matière, jamais un bord de boîte.
- Trois valeurs : faces de coupe claires (0,85), peaux moyennes-claires avec leurs lignes de tôles et rangées de rivets (texture), structure intérieure sombre.
- Le kérosène en VOLUME (ombrage par lancer de rayon dans la baie) : ambre dense, on voit la cloison du fond et ses trous à travers ; les baies voisines plus sourdes.
- Le front : une coquille (sphère analytique) qui part de la cuvette, son anneau net sur la face de coupe et son dôme lumineux dans la profondeur, plus fort vers le panneau.
- Sous l'aile : LA ROUE (pneu n° 2, 1,19 m à 1:2, déchirée : le morceau EST le secteur manquant de sa bande de roulement, qui s'en arrache sur `hit`), et la LAMELLE au sol devant elle (jamais près du réservoir ; rouge seulement si culprit 1 ; s'efface avec `depuis`).

### Fait (15/11, ≈ 36 appels, 7 images lues : p1 à p5 + 2 de référence)
- `src/reservoir.js` réécrit, API et clés de S inchangées (`buildReservoir()` → `{ group, A, haloR, update }` ; lit `hit dent wave bulge tear gush kevlar kero ok culprit fault depuis`). Option `buildReservoir({ strip: false })` retire la lamelle d'une ligne si le chef la juge contraire à « jamais de lamelle dans ce plan » (elle est au sol devant la roue, à 70 sous l'intrados, grise ; rouge seulement à culprit 1 ; s'efface avec `depuis`).
- Section d'aile : extrados (fondu vers le noir en profondeur : il monte derrière l'en-tête dans les plans hauts) et intrados épais (2), lignes de tôles et rangées de rivets (texture), longerons en I coupés à z ±60 / ±140 (faces de coupe claires), lisses en T (sombres dedans, claires à la coupe), nervure-cloison au fond (x 60) percée de trous bordés et raidie, nervure de fermeture à 130.
- Kérosène en volume (lancer de rayon dans la baie, σ 0,017) : la cloison et ses trous se voient à travers ; baies voisines plus sourdes ; ménisque clair ; `kero` 0,5 → 1.
- Front : sphère analytique depuis la cuvette — anneau net sur la coupe + dôme dans la profondeur (bord seul brillant), liquide traversé plus clair, bande sombre devant, rouge qui s'amasse sur le panneau à l'arrivée.
- Roue (pneu n° 2 éclaté, rayon 30, centre local (−38, 29, −44)) : le MORCEAU est le secteur manquant de sa bande de roulement (0,5 rad) ; à `hit` 0 il est dans sa plaie (visible), → 1 il s'arrache, tournoie et se plaque bande en haut sous la cuvette ; avec `wave` il retombe au sol à (≈ 7, 3, −40). Lanières qui battent à la plaie (temps), fils de carcasse.
- Gerbe : jet, gouttes, et une flaque qui s'étale au sol (`gush`).

### Poses validées (planches p4, p5 ; coordonnées locales, `W("reservoir", …)`, fov 30, lumière `STAGED.reservoir`)
- `haut` (todefaut, la baie en entier, l'extrados au-dessus) : `[8, 76, -8]`, d 330, az −58, el 20, shift 0.
- `pile` (« Le morceau de pneu » : la roue en bas, le morceau qui monte, la coupe en haut) : `[-16, 50, -30]`, d 260, az −54, el 6, shift 0 — la chaîne cause → effet dans un seul cadre vertical.
- `roue` (la roue, sa plaie, la lamelle devant) : `[-40, 22, -26]`, d 210, az −48, el 22, shift 0.
- `impact` (frappe, dent 0,4 → 1) : `[-6, 64, -36]`, d 150, az −50, el 6, shift 0, CLOSE.
- `plein` (kero 1, la cuvette à gauche) : `[4, 82, -6]`, d 240, az −56, el 10, shift 0.
- `repousse` (wave 0,3 → 0,9) : `[5, 74, 4]`, d 250, az −60, el 18, shift 0.
- `cede` (bulge 1, wave 0,95) : `[4, 72, 14]`, d 230, az −60, el 14, shift 0.
- `panneau` (l'intérieur : tear, jet, panneau qui tombe) : `[-2, 64, 30]`, d 155, az −68, el −4, shift 40, CLOSE.
- `couverture` (hit dent wave bulge 1, tear 0,55, gush 1, culprit 2, fault 1) : `[8, 66, 0]`, d 360, az −58, el 22, shift 0.
- `depuis` (kevlar 1, même choc) : `[4, 72, -4]`, d 320, az −60, el 16, shift 0.
- À éviter : el < −2 en large (l'intrados vu d'en dessous est dans l'ombre de la clé : un plafond noir).

### Pour les actes
- `hit` 0 = le morceau DANS le pneu (il n'est plus invisible) ; son vol fait ≈ 38 : `hit` 0 → 1 en 0,3 à 0,5 s avant « frappe », `dent` ≥ 0,4 au contact. `fin.js` (WHOLE, hit 0) le montre donc dans la roue, ce qui est juste (« ses pneus changent », puis le même choc revient).
- Le reste du contrat est celui du 13/11 (front, bulge sur « cède », tear sur « ailleurs », gush, kevlar).

### Ce qui n'est pas encore au niveau
- Le dôme du front dans la profondeur est discret : c'est l'anneau net sur la coupe qui porte l'image.
- Le morceau en vol se lit gris plutôt que noir (sa face lisse prend la clé) ; la roue, sombre, tient par ses arêtes.
- Vu d'en haut (el ≥ 18), les lisses du fond rayent le kérosène : choisir el 6–14 quand le liquide est le sujet (« plein »).
- La lamelle n'est dans le cadre que vers le bas (pose `roue`).

### Regarder malgré la casse de fin.js
`node .cache/planches/CR03/reprise/reservoir/run.mjs <planche> [bare]` : copie l'épisode dans un bac à sable, y neutralise le repère `locomotive`, tire la planche de `<planche>.json` (généré par `gen.mjs`).

### À changer ailleurs
1. `src/fin.js` l. 67 : le repère `locomotive` n'existe plus dans `episode.json` (fin réécrite : `airbus`) — TOUT `look`/`check` de CR03 casse (« Repère "locomotive" : beat "locomotive" inconnu », la timeline ne bouge plus). Remplacer `locomotive: "locomotive"` par le repère que la fin reprise choisit (au plus simple `locomotive: "airbus"`).
2. `src/world.js`, `VIEW` (remplacer les cinq poses du réservoir, ajouter quatre) :
   - `bay: pose(W("reservoir", [8, 76, -8]), { d: 330, az: -58, el: 20, fov: 30, shift: 0 }),`
   - `pile: pose(W("reservoir", [-16, 50, -30]), { d: 260, az: -54, el: 6, fov: 30, shift: 0 }),`
   - `roue: pose(W("reservoir", [-40, 22, -26]), { d: 210, az: -48, el: 22, fov: 30, shift: 0 }),`
   - `impact: pose(W("reservoir", [-6, 64, -36]), { d: 150, az: -50, el: 6, fov: 30, shift: 0, ...CLOSE }),`
   - `plein: pose(W("reservoir", [4, 82, -6]), { d: 240, az: -56, el: 10, fov: 30, shift: 0 }),`
   - `cede: pose(W("reservoir", [4, 72, 14]), { d: 230, az: -60, el: 14, fov: 30, shift: 0 }),`
   - `panneau: pose(W("reservoir", [-2, 64, 30]), { d: 155, az: -68, el: -4, fov: 30, shift: 40, ...CLOSE }),`
   - `couverture: pose(W("reservoir", [8, 66, 0]), { d: 360, az: -58, el: 22, fov: 30, shift: 0 }),`
   - `depuisR: pose(W("reservoir", [4, 72, -4]), { d: 320, az: -60, el: 16, fov: 30, shift: 0 }),`
3. `src/plan.js` : `DEBRIS` n'est plus lu par `reservoir.js` (le morceau est le secteur manquant du pneu) — sans effet, à garder ou retirer.

### Catalogue (ligne proposée)
`episodes/CR03-concorde/src/reservoir.js` — section d'aile à réservoir intégral en coupe (DA noir chaud, 1:2) : longerons en I, lisses, nervure-cloison percée, peaux rivetées ; kérosène en volume (lancer de rayon), front de pression sphérique, panneau qui bombe et s'arrache, jet, flaque ; roue éclatée dont le morceau s'arrache ; doublure Kevlar. Options : `buildReservoir({ strip })`.
