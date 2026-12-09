# 068 · `src/model.js` — journal du décor (nacelle 905E, tuyau, panier)

2026-12-07. Agent décor, fichier `episodes/068-ravitaillement/src/model.js`. Planches : `.cache/planches/068/model/`.

## Fait
- Lu : recette-agents, regles-image, standard-064, `068-decors.md` (haut + section model), `plan.js`, `world.js` (apply, FIRST, VIEW), le bouchon, `build3d.js`, `finish.js` (chaînage de `onBeforeCompile`), l'en-tête du `model.js` du 064, les lignes de `068-actes.md` qui touchent au système.
- Écrit en une fois (API du bouchon gardée : `buildSystem()` → `{ root, A, parts, update }`, mêmes ancres, mêmes parts).
  - **Nacelle** (repère nacelle, POD.at) : fuseau tourné (nez arrondi −182 → −120, baie −120 → 95, queue 95 → 182 et son tunnel ouvert Ø 73 jusqu'à x 95,5). Peinte gris clair mat comme le Phénix (`finish` coupé). **Turbine** : cône + quatre pales sombres vrillées, `rotation.x = flown × 1,86` (≈ 1,4 tour par image à la vitesse vraie : flou continu sous l'obturateur, figé quand le ciel est figé). **Capot** : deux panneaux latéraux (bandes de tour), charnières le long de la bande haute (où se pose le pylône), qui pivotent de 112° vers le haut et le dehors (gauche puis droite, 0,15 de décalage), trois verrous sur le bord bas. **Dedans** (cachés tant que `cowl` = 0) : deux cloisons, deux longerons, la pompe (carter + deux brides boulonnées), l'arrivée de carburant du pylône, le tube pompe → joint tournant du moyeu droit ; **l'enrouleur** en travers (flasques à cinq rayons : les spires se voient entre les rayons, les rayons disent qu'il tourne de `reel` tours), deux couches de spires (l'extérieure rentre dans l'intérieure quand `trail` → 1), le tuyau du tambour jusqu'au fond du tunnel ; **le frein** : étrier sur la jante du flasque gauche (140°, devant-haut), bras jusqu'au palier ; serré à 1, relevé de 2,4 cm et plaquettes écartées de 1,2 cm à 0 ; plaquettes veille quand `brake × litReel`.
  - **Tuyau** : un seul tube (120 anneaux × 12 côtés) recalculé à chaque appel, sans allocation : droit dans le tunnel, puis une courbe de Bézier (sortie à 24° vers le bas, arrivée dans l'axe du panier) : raide à la nacelle, plat au panier, ≈ 26 m. Ondulation lente (`turb`, phase sur `flown`), boucle de mou en S près du panier (`slack`), fouet : un S qui remonte du panier à la nacelle (`whip` 0 → 1) + l'onde signal dans le shader, le panier qui part de côté et revient (whip 0 → 0,5). Shader : fines bagues tous les 55 cm (effacées dès qu'elles passeraient sous le pixel), tirets veille de 45 cm sur 90 qui DESCENDENT vers le raccord à 3 m/s (1/9 de période par image), lueur veille faible `litHose`.
  - **Panier** (repère : origine où la pointe de la perche se verrouille, +x vers l'arrière) : raccord usiné (embout, corps, trois verrous, lèvre, gorge sombre), **clapet** (champignon clair au fond de la gorge, recule de 5,8 cm à `valve` 1), collier, 24 baleines, **couronne de toile** claire (la pièce la plus claire), festonnée entre les baleines, ourlet net. Anneau (veille / signal franc selon `alarm`). Danse ± 15 / ± 12 cm, respiration ≈ 1,5 s (phase `flown × 0,0302`), léger lacet / tangage ; `dodge` vers `APPROACH.dodge` ; `contact` : sur `tip`, dans l'axe ; `trail` : du logement (x +136 dans la queue) au repos.
  - **Principe** : 16 filets d'air (tubes Ø 1,3 cm, têtes de comète ink qui courent vers l'arrière à 1,9 m/s), flèche de traînée ink derrière la corolle, la corolle qui gonfle de 7 % ; **parachute fantôme** : dôme derrière la corolle (8 méridiens, deux cercles) et ses suspentes jusqu'au raccord, traits ink.
  - **Nacelle jumelle** (aile droite, z −4900) : extérieur, turbine qui tourne, panier rangé dans la queue.

## Planches
- `m1.jpg` (8 images, poses de VIEW) : le panier de dos (couronne festonnée, baleines) se lit ; la nacelle fermée se lit sous l'aile, pylône dessus. **Ratés** : tout verdissait (émission `lit…` trop forte : 0,06–0,07 — corrigé à 0,012–0,03, l'anneau 2,2 → 1,3) ; l'intérieur bleu-noir (métal 0,42 qui reflète le ciel) → gris plus clairs, `metal` 0,25 ; le palier gauche (un poteau sombre devant le moyeu) cachait le tambour → deux biellettes fines en V ; l'étrier trop petit → agrandi ; filets d'air trop blancs (ils mangeaient le panier) → base 0,06 ; parachute illisible (2 px) → 3,2 px.
- Poses du bouchon à revoir (pas mon fichier, voir « À changer ailleurs ») : `VIEW.pod` coupe le nez (la turbine hors champ) ; `VIEW.principle` coupe la couronne à droite ; `VIEW.hose` ne montre presque rien (5 % éclairé).

- `m2.jpg` : turbine invisible (pales sombres sur ciel sombre) → pales claires, cône plus sombre ; baie ouverte : on voyait le ciel à travers les deux ouvertures → quille élargie (la baie est une auge, les panneaux sont les flancs hauts) et paroi intérieure droite ; l'étrier serré illisible (ses plaquettes sont cachées entre les mâchoires) → tout l'étrier luit veille quand `brake × litReel` ; couronne vue de l'arrière sombre sur fond sombre → **lumière transmise** : ses faces arrière reçoivent un ink chaud 0,16 (le soleil bas à travers la toile) ; tuyau invisible en plan large → caoutchouc 0x3c4248, plus satiné, liseré chaud au bord (rim 0,16).
- `m3.jpg`, `m4.jpg` : la nacelle se reconnaît (fuseau peint, turbine, pylône) ; ouverte, l'enrouleur se lit ; serré et nommé, l'étrier vert ; panier de dos : couronne festonnée, baleines, raccord, anneau signal / veille francs, le clapet au fond de la gorge ; la danse se voit entre `flown` 0 et 70 (± 10 cm), `dodge` 1 l'envoie franchement à droite ; le panier rangé dans la queue de la jumelle ; le pli du tuyau à la lèvre du tunnel → la courbe commence 50 cm dans le tunnel, sortie à 14°.

## Poses qui cadrent (essayées)
- nacelle, turbine dans le champ : `{ ...P, tx: PX - 25, ty: PY, tz: PZ, d: 760, az: -50, el: -7, fov: 34, shift: 40 }`
- nacelle ouverte, l'enrouleur dedans : `{ ...P, tx: PX - 5, ty: PY + 5, tz: PZ, d: 620, az: -40, el: 4, fov: 34, shift: 40 }`
- `VIEW.reel` tel quel (étrier en haut à gauche, rayons, spires).
- le raccord de dos (anneau, clapet, couronne ≈ 80 %) : `{ ...P, ...CLOSE, tx: 30, ty: 0, tz: 0, d: 300, az: 100, el: 6, fov: 30, shift: 40 }`
- `VIEW.basket` (az 75) et `VIEW.probe` tels quels : très bons (le panier de dos sur l'horizon, le soleil en haut à gauche).
- le principe : `VIEW.principle` avec `tx: 45` (à `tx` 10 la couronne sort à droite).

## Pas encore au niveau (franchement)
- Le tuyau **sans carburant**, en plan large (d ≥ 2 500), reste un trait de 2 px à 270 px : on le voit par son liseré et par l'onde du fouet, pas par lui-même. Le fouet se lit par l'onde signal et le S, pas par le tuyau entier.
- Le clapet qui recule (`valve`) se voit à peine de dos (la gorge est dans l'ombre) : c'est l'anneau qui dit « ouvert / fermé ».
- Le dedans du panneau gauche ouvert est une grande surface sombre au-dessus de la nacelle.
- Le trajet du panier pendant `trail` est une ligne droite de la queue au repos (pas la chaînette).
- Budget d'images dépassé : 32 vignettes lues (quatre planches de 8) pour 30.

## À changer ailleurs
- `world.js`, `VIEW.pod` : `pod: { ...P, tx: PX - 25, ty: PY, tz: PZ, d: 760, az: -50, el: -7, fov: 34, shift: 40 },` (à az −35 / d 900, le nez et sa turbine sortent à gauche).
- `world.js`, `VIEW.principle` : `principle: { ...P, tx: 45, ty: 0, tz: 0, d: 440, az: 15, el: 4, fov: 32, shift: 40 },`
- `VIEW.chase` (tx 600, az 6) laisse le panier hors champ à gauche : l'acte 1 doit le recadrer pour le fouet (non essayé ici).
- Pour info : `A.exit` est à la lèvre du tunnel, dans l'axe de la nacelle (POD.at + 182, 770), pas à `HOSE.exit` (750) ; rien à changer.

## Retouche du 07/12 (retoucheur unique, `.cache/planches/068/retouche/r1.jpg`, `r2.jpg`)
- Filets `air` en rubans (33 s) → tubes Ø 0,64 cm, base 0,035 / tête 0,6, fondus près de l'objectif (`vNear` 180 → 420 cm) et finis plus tôt derrière la corolle (x 150 → 230). Vérifié à 33 (r1) : traits fins, plus de rubans.
- Tuyau sec 2 px en plan large → caoutchouc 0x5a6168, liseré chaud 0,36 / 0,31 / 0,24, et **rayon plancher de 5 px à l'écran** (`HOSE_MIN_PX`, dans le vertex shader via `uFocal` = `px`) : de près il garde Ø 9 cm. Vérifié à 1,0 · 18,3 · 26,1 (r1, r2).
- Raccord vert brûlé (58,8) : l'anneau veille passe de 1,3 à 0,8 (le signal garde 1,3). **Pas suffisant** : le disque vert plein au fond de la gorge est la tête de la perche (`rafale.js`). Vérifié à 58,8 et 59,9 (r1, r4).
- À changer ailleurs : `rafale.js`, `HEAD.emissive.copy(VEILLE).multiplyScalar(0.9 * v * clamp01(P.contact));` → `0.3 * v * …`.
