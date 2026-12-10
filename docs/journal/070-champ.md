# 070 · champ.js — journal

Agent décor, `episodes/070-obus/src/champ.js` (le champ au soleil bas, le site des démineurs). Planches : `.cache/planches/070/champ/p1…p9.jpg` (essais `e1…e8.json`). `npm run check -- 070` passe.

## Ce qui est construit

- **Le ciel** : dôme à l'infini (shader), noir chaud en haut, bande d'air à l'horizon plus chaude vers `SUN`, soleil = petit cœur + couronne douce + rayons rasants faibles (ink, blanc chaud). Peints dans le dôme : une ligne d'arbres, un village et **un clocher sans nom** juste à droite du soleil (`A.steeple`). `dusk` 1 : soleil descendu de 6° à 2,2°, un ton plus chaud, champ assombri. Au site : une ligne basse plate, rien d'autre.
- **La lumière du soleil** : une `DirectionalLight` chaude dans `group` (contre-jour : liseré sur l'obus et le tracteur, reflets sur les tranches retournées) ; la clé du plateau éclaire toujours la face vue.
- **Le sol** : plein et éclairé (MeshStandard patché, ombres de la clé) : terre crayeuse gris-beige sous le chaume, terre retournée plus sombre dans la bande labourée (z −804 → −34), brume vers l'horizon. Sillons en vraie géométrie (tranches asymétriques, mottes) pour |x| < 10 m, en bosselage au-delà. Près de l'obus, une dalle en relief fin (miettes) et ≈ 1 000 mottes / miettes, la terre arrachée assombrie autour de l'obus, **la motte** derrière son culot (relief + mottes posées dessus), la traînée du soc vers +x, des cailloux de craie partout.
- **Le chaume** : ≈ 50 k pailles droites en rubans (≥ 1,8 px), rangs le long de z, rétro-éclairées (les pointes s'allument face au soleil) ; courtes autour de l'obus ; **effacées à moins d'un mètre de l'objectif** (sinon des allumettes en premier plan) et au-delà de 30 m (le ton du sol prend le relais).
- **Les haies** à 90 m : volumes feuillus lissés, brumés, liserés à contre-jour, des trouées, **une trouée exactement sur l'azimut du soleil** (il n'est jamais caché par une haie) ; quelques arbres.
- **`engine`** : anneaux qui courent dans la terre fine autour de l'obus (discrets, ≤ 32 cm) et 28 grains qui sautillent.
- **`others`** : douze obus rouillés (orange clair, 1 à 2,2 calibres × 1,35 : des calibres variés), enfoncés à 15 %, chacun dans un bourrelet de terre sombre qui le désigne de haut ; ils sortent de terre en décalé.
- **`fall`** (1916) : trois obus neufs (gris-vert) tombent en oblique (vols à `fall` 0,10–0,22 / 0,30–0,42 / 0,50–0,62), puis **gerbes** de terre (bref feu signal au cœur, panache brun ≈ 6,5 m, mottes) et cratères. L'obus héros : trou à l'origine + petite gerbe de terre sans feu quand `sink` passe −6 → 22, la terre se referme (`sink` 20 → 40).
- **`cut`** (interrupteur à 0,5) : tout le sol, le chaume, les mottes à z > 0 disparaissent ; la tranche montre terre arable sombre, craie, silex, racines pâles, **la poche sombre où dort l'obus** (suit `sink`), et le chaume continue au-dessus.
- **Le site** : plaine grise rase jusqu'à l'horizon, fosse (r 70, 45 cm) et ses déblais, **la charge des démineurs** (bloc sombre bandé de clair, `donor` 0 → 0,35) et **son fil** clair qui se déroule hors du cadre (`donor` 0,25 → 1) ; `blast` (0 → 1 en 2,5 s) : éclair (0 → 0,08), colonne de terre et de feu ≈ 15 m (feu signal au pied, qui meurt vers 0,5), déferlante à la base, 80 mottes balistiques biaisées vers la caméra (az 30) qui retombent et restent, lumière du feu sur le sol ; la charge disparaît dès `blast` > 0.

## Nombres lus

`dusk` ciel, soleil, sol · `cut` la tranche · `others` · `fall` · `site` · `donor` · `blast` · `engine` · `sink` (s'il est passé : voir « À changer ailleurs ») · `mood` lu, sans effet (la lumière est celle du plateau).

## Poses qui cadrent (prêtes à coller dans `VIEW`)

- `hook` / POSE0 (B, az −8) : éclairé 48 % avec l'en-tête et le tracteur du moment (73-82 % en `--bare` avec les bouchons) ; A (az 18) 44 %. Le soleil est à 34° à gauche de l'axe de B (hors cadre) et derrière le tracteur pour A et C : **le soleil n'entre dans le cadre de l'accroche que si le tracteur le laisse voir** (affaire de composition, architecte / tracteur).
- `dusk` (le ciel du soir, le clocher, les gerbes) : `{ ...P, tx: -100, ty: 150, tz: 0, d: 1600, az: 15, el: 2, fov: 44, shift: 0 }` (`fall` 0,75 : deux panaches, le soleil bas, le clocher) — la pose d'origine (az 60) laisse le soleil hors cadre.
- `ground` : `{ ...P, tx: 0, ty: -25, tz: 0, d: 240, az: 0, el: 2, fov: 36, shift: 0 }` : la tranche au milieu, le chaume et les arbres au-dessus, le titre ne la couvre pas.
- `pit` : **`el` 42 au lieu de 18** — à 18°, le bord de la fosse cache l'obus (la visée passe sous le bord) : `{ ...P, ...CLOSE, tx: 0, ty: -32, tz: 0, d: 170, az: 30, el: 42, fov: 36, shift: 40 }`.
- `blast` : la pose de `VIEW` marche ; plus haut et plus large : `{ ...P, tx: 0, ty: 650, tz: 0, d: 2300, az: 30, el: -6, fov: 50, shift: 0 }`. Le soleil est juste à droite de la colonne.
- `above` : à d 2600 seuls un ou deux des douze obus sont dans le cadre (ils sont semés jusqu'à 34 m) et petits ; d 1600-1700 les rend lisibles mais un seul. Plus large : `{ ...P, tx: -300, ty: 0, tz: -200, d: 2400, az: 20, el: 50, fov: 44, shift: 0 }` (vers le soleil, sillons et deux ou trois obus).
- Vue large du champ à contre-jour (le soleil, ses rayons derrière la charrue, le chaume qui s'allume) : `{ ...P, tx: 0, ty: 40, tz: 0, d: 420, az: 22, el: -1, fov: 44, shift: 0 }`.

## Ce qui n'est pas encore au niveau

- **`above`** : les autres obus restent petits à 270 px (taches orange dans un bourrelet sombre). Pour un vrai plan « il en reste partout », `FIELD.others` devrait être plus serré autour de l'origine (± 12 m) — c'est `plan.js`, voir ci-dessous (facultatif).
- **Les gerbes de 1916** se lisent comme des panaches bruns ; le feu signal n'y dure qu'un instant (voulu), il faut une image entre `fall` = impact et impact + 0,05 pour le voir.
- **La colonne du site** est une colonne de terre crédible avec le feu au pied ; elle gagnerait encore à être cadrée plus bas et plus près (le climax est l'affaire de l'acte 3).
- La dalle de terre près de l'obus est fine (miettes) mais reste un peu lisse en très gros plan (`fuse`, d 34) : les mottes portent la matière.
- `cut` est un interrupteur (à 0,5), pas une découpe progressive : à poser sur une coupe.

## À changer ailleurs

- `episodes/070-obus/src/world.js` : `const CP = { dusk: 0, cut: 0, others: 0, fall: 0, site: 0, donor: 0, blast: 0, engine: 0, mood: 0, sink: 0 };` et, dans `apply`, après `CP.mood = S.mood;` : `CP.sink = S.sink;` — le trou de 1916 et la terre qui se referme (`sink` > 20), la poche dans la tranche (`cut`), la motte qui disparaît quand l'obus est enfoui. Sans cette ligne, `champ.js` lit `sink` 0.
- `episodes/070-obus/src/world.js` → `VIEW.pit` : `el: 42, ty: -32, d: 170` (voir Poses).
- Facultatif, `episodes/070-obus/src/plan.js` → `FIELD.others` plus serré pour `above` : `others: [[-420, 210], [380, -260], [-900, -480], [760, 520], [-1300, 300], [1150, -700], [-700, -1100], [1300, 700], [-1600, 900], [1700, -1200], [-300, 1100], [900, 1300]],`.

## Retouche du 08/12 (première image, standard 064)

Planche : `.cache/planches/070/image0-v2.jpg` ; vérif. `.cache/planches/070/retouche/verif.jpg`.

- Aucune source de lumière, brun uniforme → ciel : bande d'horizon plus claire (`k *= 1 + 2,2·band`, bande 0,2), lueur du soleil plus forte (0,7) et teinte dorée sur tout l'horizon (fin de journée), rayons 0,12 sur 18°. Le soleil reste caché par le corps du milieu (géométrie du contrat) : il se devine à gauche, l'horizon s'allume derrière l'obus. → vérifié à 0,04 / 0,3 / 0,7 / 0,733 s.
- Pas de lieu lisible → affaire de pose surtout : l'horizon passe à la hauteur de l'obus (œil ≈ 10 cm, téléobjectif fov 40), sous le titre ; haies et arbres en silhouette sur l'air doré.
- À voir au brouillon : ce ciel plus clair vaut pour tous les plans du champ (`dusk`, `fieldBack`, `squad`, `blast`).
