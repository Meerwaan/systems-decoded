# 079 · model.js — le groupe de sécurité (journal)

## Plan de construction (15/12)

- Laiton plein, trois valeurs : corps poli (clair), chapeau satiné (moyen), six-pans et filetages (plus sombres) ; disque inox plus clair que tout (le cœur), caoutchouc et manettes noirs, clapet et entonnoir en plastique blanc.
- **La coupe** : chaque pièce tournée qui se coupe est faite de trois morceaux — les trois quarts (LatheGeometry φ 0 → 3π/2), deux faces de coupe planes (plus claires), et le quart (φ −π/2 → 0) qui glisse en diagonale et s'efface. Arêtes : celles de la pièce entière tant que la coupe est fermée, celles de la pièce ouverte (avec le contour de coupe) dès qu'elle s'ouvre.
  - `section` ouvre la soupape (corps, cheminée-siège, port, ajutage, chapeau) : quart x < 5, z > 0, vu de az −20 … −45.
  - La ligne (robinet, chambre du clapet, té, colonne) s'ouvre sur `max(section, flow, back)` : sans elle, le filet et le retour seraient dans le laiton. Pas de nombre nouveau.
- Soupape : l'eau du ballon arrive par un port latéral dans une **cheminée** dont la lèvre est le siège ; le disque s'y pose ; l'eau qui passe tombe dans l'anneau autour et descend l'ajutage, droit dessous. Lisible en coupe.
- Éclaté (banc) : robinet −x 6,5 · manette +y 11 · entonnoir **+x 6 sur le sol du banc** (vers −y il passerait sous le plancher : écart à la consigne, voulu) · clapet −x 4,4 · chapeau +y 9,5 · ressort +y 2,6 · disque +y 2,2, juste au-dessus de son siège. 0,08 d'écart, power3.out.
- Banc : un pied d'atelier sombre sous le té (le groupe est posé sur quelque chose, point 5) ; l'entonnoir posé sur le banc.

## Fait / raté

- p1 : laiton juste du premier coup (069 : poli 0xd6b268, rough 0,28, metal 0,5, vernis 0,18). Raté : l'eau du tuyau et de la coupe éclairait comme un néon (k 1,1, plein) → `sparse` (seuls les filets sont dessinés), k 0,55 dans le tuyau ; la couronne restait cachée dans l'entonnoir → eau à −0,7 sous la lèvre, gouttelettes 0,2.
- p2 : la nappe de la soupape faisait des anneaux horizontaux → `lanes` (filets le long du flux, qui descendent). Entonnoir trop blanc (il bavait sous l'ampoule) → gris 0xc4c1b9 mat.
- p3/p4 : cascade juste (ordre, axes, disque en dernier au-dessus du siège) ; d 150 trop loin (53 %) → d 125 (≈ 67 % de la largeur). Manette et poignées vernies : le contre-jour vert y faisait un liseré néon → noir mat.
- Ajouté : robinet et chapeau font un tour en sortant (on voit qu'ils se dévissent) ; la goutte suspendue frémit (2,3 Hz, ±6 %) : elle bouge dès l'image 1 même si l'acte la tient.
- `check` passe.

## Ce que fait chaque nombre ici

- `bench` (world.js) : tuyau long + sortie au mur (pièce) / bout de 5 cm + pied d'atelier + entonnoir posé sur le banc.
- `explode` 0 → 1 (banc seulement) : la cascade ci-dessus, finie à 0,96.
- `section` : ouvre la soupape (corps, cheminée, port, ajutage, chapeau) ; le quart glisse de 2,2 cm et s'efface entre 0,15 et 0,85. La ligne (robinet, chambre du clapet, té, colonne) s'ouvre sur `max(section, flow, back)`.
- `lever` : la manette tourne de 0,5 rad sur sa charnière et lève le disque (×0,8).
- `lift` : le disque monte de 0,55 cm (exagéré), le ressort se comprime, un anneau veille s'allume dans le jeu siège/disque.
- `bar` : flèche signal dans la cheminée sous le disque, de 4 à 7 (visible en coupe) ; au-delà de 6,8, disque fermé, le disque et le ressort frémissent (5 Hz, 0,35 mm).
- `flow` : filet veille de l'entrée à la colonne (sa tête avance avec `flow`), le disque du clapet s'ouvre de 3 mm.
- `back` : flèche signal qui vient du té et s'arrête net sur le disque du clapet (fermé), le bord du disque s'allume veille.
- `jet` : filets d'eau (ink) dans la coupe (si `section` > 0,3), dans le tuyau (filets clairs qui courent, 8 cm/s), et au-delà de 0,6 un filet continu du bout du tuyau à l'entonnoir (plus de goutte alors).
- `drop` : 0 → 0,6 la goutte gonfle et s'étire au bout du tuyau ; 0,6 → 0,85 elle tombe ; 0,85 → 1 couronne (anneau + 7 gouttelettes) sur l'eau de l'entonnoir. `drip` > 0 : la même chose toutes les 1,1 s.
- `tartre` : croûte bosselée et bouchon blancs au bout du tuyau, liseré signal, croûte dans l'ajutage (vue en coupe dès 0,3) ; plus aucune goutte au-delà de 0,5.
- `lit` : les arêtes de tout le groupe passent veille (+ un soupçon de veille dans le laiton) ; `litRobinet`, `litClapet`, `litSoupape` : la seule pièce nommée (soupape = corps de soupape, chapeau, disque, ressort, manette, ajutage).
- `mood` : non lu (le groupe ne change pas de couleur d'ambiance).

## Poses (vérifiées sur p5 à p7, zones TikTok dessinées)

Voir « À changer ailleurs ». `funnel` (de l'architecte) est bon tel quel. Pour `flow` / `back`, une pose neuve `line`.

## Ce qui n'est pas au niveau

- Sur le banc, le héros fait 60 à 67 % de la largeur sur un fond vert sombre : moins fort que le 064 (« éclairé » 26 à 33 %). Les plans dans la pièce, eux, tiennent la comparaison.
- POSE0 (architecte, d 62, fov 58) : la goutte y fait ≈ 5 px à 270 px. À trancher sur la planche des candidates : une contre-plongée plus serrée sur le bout du tuyau (essayée : tx 95, ty 36, tz 35, d 32, az −24, el −22, fov 50) lit la goutte, mais le groupe sort par le haut.
- Le pied d'atelier sous le té, à 270 px, se lit comme un poteau noir. Il porte le groupe (point 5).
- L'éclaté laisse l'entonnoir glisser de 6 cm vers +x sur le banc (vers −y, il passerait sous le plancher).

## À changer ailleurs

`world.js`, `VIEW` (remplacer les lignes) :
```
  drip: { ...P, ...CLOSE, tx: 96, ty: 25, tz: 35, d: 40, az: -28, el: 12, fov: 30, shift: 130 },
  group: { ...P, ...CLOSE, tx: 86, ty: 58, tz: 31, d: 74, az: -30, el: 10, fov: 30, shift: 40 },
  valve: { ...P, ...CLOSE, tx: 93, ty: 62.5, tz: 31, d: 50, az: -26, el: 8, fov: 32, shift: 60 },
  exploded: { ...P, ...B(-3, 7.5, 0), d: 125, az: -32, el: 12, fov: 28, shift: 90 },
  soupape: { ...P, ...CLOSE, ...B(5, 4.8, 0), d: 50, az: -30, el: 10, fov: 28, shift: 110 },
  whole: { ...P, ...B(-3, -0.5, 0), d: 95, az: -36, el: 14, fov: 28, shift: 60 },
  line: { ...P, ...CLOSE, ...B(-3, 1, 0), d: 48, az: -30, el: 16, fov: 28, shift: 120 }, // flow / back: the stream through the cut line
```
`world.js`, `BENCHED` : ajouter `flow: 0, back: 0, lift: 0, jet: 0, tartre: 0` (une coupe vers le banc ne doit pas garder l'eau ni le calcaire de la pièce).
Pour les actes (`docs/079-actes.md`) : la flèche `bar` et les filets de `jet` dans la soupape ne se voient qu'avec `section` ≥ 0,3 ; `drop` se tweene (0,35 → 1 sur « une goutte »), la goutte frémit seule tant qu'elle pend.

## Passe 2 (15/12) — liste fermée du chef : (3) la goutte, (5) le banc et l'ouverture

- **(3) L'eau** : le tuyau ne se remplit plus que pour `jet` ≥ 0,45 (`smooth(0.45, 0.85, jet)`) : climax et manette seulement ; à `jet` 0,35 (FIRST) le tuyau est vide, la goutte est la seule eau. La goutte : ronde (r 0,12 + 0,21·e, Ø 0,5 cm à `drop` 0,35, 0,66 au décrochage), un col seulement entre 0,45 et 0,6, frémit ±4 %, tombe à r 0,3 ; reflet **chaud** de l'ampoule (0xffc98c, un point pow 22 et son lustre pow 4).
- **Ce que la géométrie interdit** : la goutte est 36 cm sous le groupe. Groupe dans la bande ET goutte ≥ 8 px à 270 px : aucune pose (balayage az/el/d/fov par projection). D' ne contient pas le bout du tuyau (goutte projetée à y ≈ 2 636 px). Candidate D'' (voir « À changer ailleurs ») : groupe sous le titre, goutte à y ≈ 1 395, ≈ 4 px, vue d'en dessous dans la bouche du tuyau. Pour une goutte lisible à l'image 0 : un macro (VIEW.drip), le groupe hors cadre.
- **(5) Le banc** : plus de poteau. Un **établi** (quatre planches de chêne, plateau 4,5 cm, dessus à y −3,65 dans le repère du groupe, bout à x 2,6 : l'ajutage et le bout de tuyau pendent au-delà), deux pieds en retrait à gauche, un **chiffon bleu marine** plié en trois sous la ligne, et le **mur d'atelier** gris-bleu derrière (z −9,25) avec le halo de la lampe peint dessus (ombre de sommet 1 → 0,42 autour du groupe éclaté). L'entonnoir n'est plus sur le banc (c'est la vidange de la pièce, pas le groupe ; sur le sol il rendait le groupe éclaté 40 cm de haut). Bout de tuyau du banc à y −7,6 (plan : −9).
- **L'éclaté** : robinet −x 8,5 (un tour) · manette +y 9,5 (0,08) · clapet −x 4,4 (0,16) · chapeau +y 8,9, un tour (0,24) · ressort +y 2,6 (0,32) · disque +y 2,2, en dernier (0,40). SPAN 0,5 : sur `st(explode, 1.2, linéaire)`, 0,096 s d'écart, chaque pièce 0,6 s, `power3.out`, fini à 1,08 s.
- **Planche** `.cache/planches/079/model/ouverture-p2.jpg` (16,45 → 19,3 s, poses interpolées whole → exploded en `sine.inOut` sur 1,6 s dès 16,647) : éclairé 48 / 48 / 53 / 54 / 56 / 55 / 56 / 54 % ; fin : groupe ≈ 62 % de la largeur, y ≈ 450–1130, aucune pièce sur une autre. Mur à 0x737f87 uni : 70–76 % (trop, tout le mur au-dessus du seuil) ; à 0x5b666e : 15 % : d'où le halo peint.
- Planche goutte `.cache/planches/079/model/goutte-p2.jpg` : VIEW.drip à 0,4 / 0,75 / 0,95, D' (tuyau vide, plus de filet), D''.

### Pas au niveau (passe 2)

- L'image 0 : voir ci-dessus, c'est un choix de cadre (groupe ou goutte), pas un défaut du modèle.
- VIEW.drip : à `drop` 0,4 la goutte pend sous la zone du titre (y ≈ 760) et fait ≈ 5 px à 270 ; non retouché (pose de l'architecte, non essayée plus serrée).
- Le halo vert du sol du banc (`pool` 0,3) se voit sous l'établi, dans la zone des sous-titres : une lueur néon sous la table.

### À changer ailleurs (passe 2) — remplace les lignes `whole` / `exploded` de la passe 1

`world.js`, `VIEW` :
```
  whole: { ...P, ...B(-2.5, 0.5, 0.5), d: 155, az: -38, el: 15, fov: 28, shift: 50 },
  exploded: { ...P, ...B(-4.5, 6, 0.5), d: 134, az: -26, el: 11, fov: 28, shift: 100 },
```
`acte2.js`, `benchCut(D, { … view: VIEW.group …, pool: 0.3, grid: 0 })` → `view: VIEW.whole`, `pool: 0` (la caméra pousse de whole à exploded avec le `shot(t.explode - 0.1, 1.6, VIEW.exploded, "sine.inOut")` existant).
`world.js`, `BENCHED` : `pool: 0.3` → `pool: 0` (`grid: 0` y est déjà) : la lampe sur le mur remplace le halo du sol.
`world.js`, `FIRST` : `jet: 0.35` → `jet: 0` (facultatif : model.js ignore déjà `jet` < 0,45 dans le tuyau ; plus clair pour les actes).
`world.js`, `POSE0` si le chef veut la goutte ET le groupe : `{ ...P, tx: 93.8, ty: 54, tz: 32, d: 45, az: 25, el: -65, fov: 60, shift: 273, drift: 0 }` (goutte ≈ 4 px) ; sinon une goutte lisible demande un macro sans le groupe.

## Passe 3 (15/12) — `bead`, la perle dans le tuyau (première image D')

- **`bead`** (0 → 1, lu par `update`, `p.bead || 0`) : UNE perle d'eau qui glisse DANS le tuyau, contre sa paroi avant (côté caméra de D'), de l'ajutage (0) au bout (1), le long de `sceneCurve` (table de 96 points et tangentes précalculée au build : rien d'alloué dans `update`). Allongée dans le sens de la pente (0,68 × 1,36 cm, un peu au-dessus de la demande pour tenir à 270 px), elle « rampe » (±6 % à 1,7 Hz). Matière : `dropMaterial(1.1)` (nouveau paramètre `base`, 0,12 par défaut : la goutte du bout ne change pas), ink lumineux + le point chaud de l'ampoule, uK 1,9. Fond d'entrée 0 → 0,07, de sortie 0,93 → 1 : invisible à 0 et à 1. Cachée sur le banc, éclatée (X ≥ 0,05), avec le tartre (> 0,5) ou quand le tuyau se remplit (`jet` ≥ ≈ 0,6).
- **Ce que la géométrie de D' permet** : le tuyau n'entre dans le cadre qu'à l'ajutage (y ≈ 1 230 px) ; la perle est à y ≈ 1 290 (0,1), 1 375 (0,25), 1 490 (0,4), 1 580 (0,5), et sort du cadre vers 0,6. Les 900 → 1 150 demandés tombent sur le corps de laiton, pas sur le tuyau : dans D', tweener `bead` 0,05 → 0,45 sur la première seconde (y 1 260 → 1 530, sous les cartes d'accroche, qui ne couvrent pas le tuyau à gauche du centre). 0,7 et 0,95 : hors cadre dans D' (planche `bead-p3.jpg`, première version plus terne).
- Planches : `.cache/planches/079/model/bead-p3.jpg` (0,1 / 0,4 / 0,7 / 0,95, perle terne : refaite), `bead-p3b.jpg` (0,1 / 0,25 / 0,4 / 0,5, perle claire : point lumineux net à 0,25–0,5, confondu avec la lèvre de l'ajutage à 0,1). Éclairé 59 % partout.
- `npm run check -- 079` passe (world.js remis à l'identique après l'essai).

### À changer ailleurs (passe 3)

`world.js`, `FIRST` (après `drop`) : `  bead: 0.1, //     ONE pearl of water sliding down INSIDE the hose: 0 at the nozzle → 1 at the end (invisible at 0 and 1)`
`world.js`, objet `SP` : ajouter `bead: 0,` après `drip: 0,` ; dans `apply` : `SP.drip = S.drip;` → `SP.drip = S.drip; SP.bead = S.bead;`
`acte1.js` (première seconde, D') : `tl.to(st, { bead: 0.45, duration: 1, ease: "none" }, 0)` — au-delà de 0,6 la perle sort du cadre de D'.
