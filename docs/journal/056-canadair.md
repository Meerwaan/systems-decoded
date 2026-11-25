# 056 · canadair.js — journal du décor (le système : l'avion)

Agent `decor`, 2026-11-21. Contrat : `docs/056-decors.md` § canadair.js, `src/plan.js`, `src/world.js` (`apply` → `plane.update`).
Planches : `.cache/planches/056/canadair/`.

## Le parti pris

- **Plein** (trois gris, `metal` 0,18) : la coque de bateau en bandes — fond en V (gris foncé moyen), bouchains en bande claire
  (le « spray rail »), flancs gris moyen, redan clair —, les flotteurs et leurs mâts, le plancher, les deux écopes (carter +
  sonde qui coulisse, embouchure sombre vers −z, lèvre veille), leurs conduits (dans la pièce du réservoir), les quatre trappes
  (charnière extérieure, deux raidisseurs, trois nœuds de charnière), quatre amortisseurs télescopiques, quatre verrous.
- **Verre** (une seule coque `asShell`, ordre 20) : fuselage haut (vitrage du poste dessiné en traits, carénage d'aile sur le
  toit, cône de queue), aile droite à bouts carrés + winglets, nacelles, dérive en T + finlets. Traits : bords d'attaque et de
  fuite, gouvernes, cadres, vitrages, porte.
- **Réservoirs** : verre épais (ordre 12) + arêtes, l'eau dedans = un volume coupé au niveau dans le shader (clapot), veille,
  signal quand `brim`.
- **L'eau qui bouge** (shaders, tout de `time` et de l'état) : têtes de lumière sur la sonde et le conduit (`intake`), panache
  dans le réservoir, débordement (`brim`), rideau (`release`), lignes de courant de l'établi (`stream`).

## Écarts au plan (dessinés, rien ne s'affiche en chiffre)

- Les réservoirs s'arrêtent au redan (z −300 → −10, au lieu de 120) : derrière, la coque n'a que 5 cm entre son fond et le
  plancher des réservoirs, et c'est là que vivent les écopes. Le conduit sort du haut du carter et entre par la paroi arrière.
- La sonde sortie descend à 32 cm sous la QUILLE à l'écope (`afterY(SCOOP.z) − drop`, ≈ −7) : l'embouchure passe sous la
  ligne de quille, on la voit dans l'eau de profil.
- Amortisseurs : d'une poutre de quille SOUS les réservoirs (x ±10, y 22) au milieu de la face intérieure de la trappe (45 cm
  fermée → 87 cm ouverte, corps et tige de 45 cm) : ils ne traversent jamais l'eau, et de dessous on les voit s'étirer en travers
  de l'ouverture. (Un point fixe haut, 70 cm au-dessus comme au plan, les faisait passer dans les réservoirs.)

## Journal

### 2026-11-21 — construit, 9 planches (30 images, le budget est épuisé)

- p1 (8 images, toutes les poses de la liste) : le build passe. Ratés : lueurs `lit…` en aplats verts (émissif trop fort sur
  du gris clair), eau = brique verte plate, rideau = boules de coton, lignes de courant = bande blanche, en coupe un « champignon »
  gris en haut (la nacelle de verre, de près).
- p3/p4/p6 : la coque ne se lisait pas → ce n'était pas l'acné d'ombre (corrigée quand même : la coque ne reçoit plus d'ombre, pas
  de grain `finish` sur 20 m) mais sa minceur : 1,30 m de bateau sous 1,70 m de verre, gris trop sombre. Corrigé : flancs 0xa7b0b7,
  fond 0x7f8890, bouchains et **liston clair** (bande claire le long du haut de la coque = la ligne de bateau), verre du fuselage plus
  discret (`rim` 0,22, `through` 0,14). Mâts de flotteurs à l'envers (faces intérieures) → matière double face.
- `section` : la fenêtre gauche glisse et s'efface, les deux flotteurs s'effacent, l'aile gauche disparaît à 0,97, tout le verre de
  la cellule descend à 10 %. Lignes de courant : 9 voies par côté (2 avalées, 4 dans le plan de coupe, 3 discrètes), 5 têtes, les
  deux côtés en phase (confondus de profil), 3,6 cm de large.
- Balises des embouchures : 12 px de rayon au moins, **seulement de loin** (elles s'effacent quand la vraie taille prend le relais).
- Rideau (p9) : rubans longs qui se recouvrent en colonne dense sous les trappes, gouttes plus bas, il s'élargit avec la chute
  (≈ ±10 m le long, ±6 m en travers pour 40 m), traîne vers +z, une seule couleur en fondu normal (jamais au-dessus d'encre × 1,6).
- `npm run check -- 056` passe (les 2 avertissements sont les notes D3D X3577 connues).

## Poses qui cadrent (scène, l'avion à l'origine ; établi : BY = 300)

- **Le principe** (vérifiée à `el` 0) : `section: { ...P, tx: -SCOOP.x, ty: BY + 30, tz: -117, d: 1500, az: -90, el: 2, fov: 30, shift: 100 }`
  — réservoir entier, sonde et conduit à droite, la mer qui file dessous. État : `section 1, stream 1, intake 1, water 0.3`.
- **Le rideau** : `dropWide: { ...P, tx: 0, ty: -2000, tz: 1400, d: 13000, az: -88, el: 4, fov: 36, shift: 60 }` (l'avion en haut à
  gauche, le rideau descend vers la droite ; avec `tz -1200` il sort du cadre à droite).
- **Les réservoirs** : `VIEW.tanks` avec `el: 44` (à 34 l'eau à 0,3 ne se voit que dans le réservoir droit) ; **le plancher
  s'efface avec `litTanks` ou `brim`** : sans l'un des deux, il cache les réservoirs.
- `VIEW.whole`, `VIEW.exploded`, `VIEW.under`, `VIEW.doorsUnder` tels quels : lisibles. L'éclaté se resserre à `d ≈ 8 800`.
- Couverture (non vérifiée) : `{ tx: 0, ty: 640, tz: -60, d: 9800, az: -36, el: 30, fov: 30, shift: 120 }`, `explode 1, litScoops 1`.

## Pas encore au niveau (dit franchement)

- L'accroche à 290 m : l'avion fait ≈ 45 % de la largeur, les deux écopes se fondent en UN point veille, le fond de coque est
  sombre de face sous la clé du soir. Plus près (≈ 150 m) les deux points se séparent.
- Le rideau est dense et le plus lumineux du plan, mais son milieu reste un peu « ouaté » ; de très près (`doorsUnder`, caméra
  sous l'avion) ses rubans du haut sont de grosses taches douces.
- Jamais regardés : `brim` (eau signal + débordement), `prop` 0 (pales pleines), le tic des verrous, la couverture.

## À changer ailleurs

- `src/plan.js` (facultatif, le dessin ne change pas : `canadair.js` borne déjà) :
  `export const TANKS = { x0: 8, x1: 105, y0: 30, y1: 105, z0: -300, z1: -10 };` — recentre `VIEW.tanks` / `tanksSea` sur les réservoirs.
- `src/world.js` → `VIEW.section` : `section: { ...P, tx: -SCOOP.x, ty: BY + 30, tz: -117, d: 1500, az: -90, el: 2, fov: 30, shift: 100 },`
- `src/world.js` → `VIEW.dropWide` : `dropWide: { ...P, tx: 0, ty: -2000, tz: 1400, d: 13000, az: -88, el: 4, fov: 36, shift: 60 },`
- `src/world.js` → `VIEW.tanks` et `VIEW.tanksSea` : `el: 34` → `el: 44`.
- `docs/056-actes.md` (pour les actes) : le plan des réservoirs demande `litTanks ≥ 0,6` (ou `brim`) ; le principe se joue avec la
  pose ci-dessus, `shell` peut rester à 1 (`section` éteint lui-même le verre).

## Pour `docs/catalogue.md`

`canadair.js` (056) — hydravion CL-415 à l'échelle : coque de bateau pleine en bandes (fond en V, bouchains, liston, redan, trous des
trappes), fuselage / aile droite à winglets / nacelles / empennage en T en verre, hélices (disque + pales fantômes, pales pleines à
l'arrêt), flotteurs ; le système : 2 écopes coulissantes + conduits, 2 réservoirs (eau coupée au niveau dans le shader, clapot,
signal au débordement), 4 trappes à charnière extérieure + amortisseurs + verrous, rideau de largage (`release`, `floor`), lignes de
courant ; options `section` (fenêtre du flanc gauche), `explode`, `lit…`. Recopiables seuls : `makeDrops`, `makeBeacon`, `makeFlow`,
`makeWater`, `propDiscMat`.
