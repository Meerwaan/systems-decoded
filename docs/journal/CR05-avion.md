# CR05 · avion.js — journal du décor

Consigne : copie de `023/avion.js` (le 023 ne bouge pas) passée en maquette d'argile noir chaud (`kit/lib/reconstitution.js`) ;
l'avion remplit le cadre ; la pièce en défaut en rouge quand elle devient l'incident, ce qui marche en vert ; une ancre par
élément nommé. Planches : `.cache/planches/CR05/avion/`.

## Ce qui est fait

- Lu : recette-agents, regles-image, CR05-decors (haut + § avion.js), plan.js, world.js, bouchon, reconstitution.js (API),
  build3d.js (API), 023/avion.js (formes, fanMat, windowMat, makeSpray, moteurs, réservoirs, train, update).
- Écrit : `avion.js` complet (première version), voir l'en-tête du fichier pour ce qui est construit.

## Choix

- **pitch** : nez en haut pour `pitch` + (rotation.z = −pitch, ordre « ZYX » comme le 023). Le bouchon tournait dans l'autre
  sens (`rotation.set(bank, 0, pitch, "XZY")` : `pitch` + baissait le nez). `bank` + : aile gauche (+z) basse.
- Les réservoirs : `wingcut` retire de la peau de l'aile les panneaux j 3→8 (dessus) et 20→25 (dessous) entre z 330 et 2650 —
  les murs du réservoir (longerons avant / arrière, nervures) tombent pile sur les bords du trou ; un plancher ; le carburant,
  un volume plein sur ce plancher dont la hauteur suit les tonnes (`aDrop` dans le shader). Vu de dessous, on voit le fond du
  réservoir (rouge quand `culprit` 6), vu de dessus le carburant (vert avec `ok`).
- Les lignes de carburant : un tube « flux » (shader) qui grossit au loin pour ne jamais passer sous 12 px (5 au cœur), corps
  sombre (rouge si sa matière de référence est en défaut, vert une fois guérie) et tirets veille qui courent par `time` (LINES.dash).
- La soufflante : la phase = `time` × 0,12 tour/s + 2,2 × (1 − vie²) : elle tourne plus vite pendant qu'elle ralentit, jamais
  à l'envers, et le flou des pales suit la vie du moteur.
- La silhouette au hublot : dessinée dans la vitre du hublot (shader), pas un personnage 3D — à cette distance, c'est la même
  image, et elle se lit à contre-jour de la lumière ambre.

- La caisse centrale : le dessus du fuselage (x −660 → 60, au-dessus de y 60) est un couvercle que `bodycut` soulève et efface ;
  l'aile commence dans la paroi du fuselage (z 200) et le carénage ventral ne garde que ce qui dépasse du fuselage — sinon ils
  couvraient la vanne (planches 2 et 3 : une dalle claire à la place de la vanne).
- Les corps des lignes suivent la FAUTE de leur matière (sombre → rouge ; guéri → vert), jamais `ok` : le vert, c'est le carburant
  (les tirets). Tirets de 70 cm, 260 cm/s : un huitième de période par image.
- Les deux tuyaux : côte à côte sous le cœur, sur la boîte d'accessoires (rentrée côté fuselage pour ne pas les cacher d'en
  dessous) ; la fissure en L, dentelée, 45° sous le contact, se voit d'en dessous côté extérieur ; l'intérieur du cœur ne projette
  pas d'ombre sur eux (sinon noirs). Rouges en `culprit` 1 : le tube vif (peak 0,8), le flexible tressé sombre (0,45), la fissure
  plus vive encore (rouge mêlé de papier ×2,2).

## Planches (`.cache/planches/CR05/avion/`, essais `mk1…mk8.cjs`)

- p1 : premier jet. Réservoir clair = aile fermée ; vanne et tuyaux mal cadrés (caméra dans le cœur).
- p2–p3 : la « dalle » sur la vanne = la peau de l'aile et le carénage dans le fuselage → corrigés (p4). Fissure invisible d'en
  dessous → déplacée sous le contact. Silhouette du hublot trop grosse → resserrée.
- p4–p6 : vanne lisible (poignée en long = ouverte, en travers = fermée) ; avion entier et virage ; éolienne ; pneus rouges qui
  fument ; cœur et chambre ambre ; capots mi-ouverts. Lignes passées à 12 px minimum (illisibles à 5 px vues de 170 m).
- p7–p8 : tirets verts sur corps noir à la vanne ; fissure dentelée et usure brillante ; ouverture `wingcut` 0,3 et `bodycut` 0,3.
- **Images lues : 57 vignettes** (7 planches de 8 + 1) — **au-delà du budget de 30** : j'ai compté une planche pour une. À ne pas
  refaire.

## Poses qui cadrent (prêtes pour `VIEW`, `around` de world.js ; az 0 = flanc gauche +z)

| image | pose | état à tenir |
| --- | --- | --- |
| (a) hook, sous l'aile | `around([-420, -300, 1000], 2300, -38, -16, { fov: 34 })` — nacelle ≈ 55 %, soufflante, réservoir rouge | FIRST |
| (b) face | `around([-360, -335, 960], 2400, -70, -6)` — la soufflante ≈ 60 % | FIRST |
| (c) tuyère | `around([-150, -340, 960], 1900, 38, -14, { fov: 34 })` — l'anneau ambre ≈ 30 % | FIRST |
| (d) plongée aile | `around([-200, -250, 1200], 4200, 30, 42, { fov: 34 })` — l'aile ouverte rouge, la nacelle dessous ; la mer à juger avec piste.js | FIRST |
| dessus | `around([-100, -150, 0], 17000, -75, 52, { fov: 34 })` (inchangée) | studio, `wingcut` 1, `bodycut` 1, `ok` |
| vanne | `around(XFEED.at, 900, -40, 60, { ...CLOSE })` ; large : `around(XFEED.at, 2500, -60, 50)` | `bodycut` 1 |
| coeur | `around([-300, -335, -960], 1300, -150, 8)` (shift 0) | `cowl` 1, `engR` 1, `wingcut` 0 |
| nacelle | `around([-320, -380, -940], 1500, -140, 5)` | `cowl` 0 → 1 |
| tuyaux | `around([-305, -433, -932], 95, -125, -35, { ...CLOSE })` ; fissure seule : `around([-303, -434, -932], 40, -160, -50, { ...CLOSE })` | `cowl` 1, `rub`, `crack`, `leak` |
| fuite | `around([-200, -200, -300], 9000, -60, 55, { fov: 34 })` | nuit, cuts 1, `xfeed` 1, `pumpsR` 0, `leak` 1, `culprit` 2 |
| avion / virage | inchangées (≈ 85 % de la largeur) | |
| droite | inchangée `around(ENG_R, 2600, -125, -6)` | `engR` 1 → 0 |
| hublot | `around([-420, 25, -268], 320, 160, 8)` (la vitre et la silhouette) ; la traînée à part : `around([500, -450, -960], 5500, 140, 18)` | `look` 1, `leak` 1 |
| ventre | inchangée (le ventre est noir de nuit : essayer el −10) | `rat` 0 → 1 |
| pneus | `around([150, -500, 530], 1700, -15, 3)` | studio sol, `gear` 1, `tires` |

Pas trouvé UNE image « hublot + aile + traînée » : la vitre (26 cm) ne se lit qu'à moins de ≈ 9 m, la traînée est à 7 m de là.
Deux plans enchaînés (la vitre, puis la traînée) ou un panoramique.

## À changer ailleurs

1. `world.js` → `VIEW` : les poses du tableau ci-dessus (lignes `hook`, `face`, `tuyere`, `ventreHook`, `vanne`, `coeur`,
   `nacelle`, `tuyaux`, `fuite`, `hublot`, `pneus`).
2. `world.js` → `AT` : `crack: [-303, -433.6, -931.6]` (la fissure est sous le tube, côté flexible, pas sur son dessus) ;
   `pipes: [-322, -432, -932.2]` (le contact) ; ajouter `chamber: [-311, -335, -960]`.
3. `pitch` : avion.js lève le nez pour `pitch` + (le bouchon le baissait). Rien à changer si personne n'a réglé une pose sur le
   bouchon en comptant sur l'autre sens.
4. (023, hors de ce film) `episodes/023-eolienne-de-secours/src/avion.js`, `fanMat` : `exp(-pow((r - 0.93) / 0.05, 2.0))` élève
   un nombre négatif à une puissance (indéfini en GLSL, risque de pixel NaN) → `float k = (r - 0.93) / 0.05; … exp(-k * k)`.
   Seulement si le 023 est re-rendu.

## Catalogue

`CR05/avion.js` — l'A330-200 du 023 en maquette d'argile noir chaud : soufflantes (flou / moulinet), tuyères ambre, réservoirs
ouvrables dessus et dessous et carburant à la tonne, vanne de crossfeed et lignes à tirets qui coulent selon l'état, nacelle droite
ouvrable sur ses deux tuyaux (frottement, usure, fissure, fuite et traînée), éolienne, train et pneus, silhouette au hublot.

## Retouche du 22/11 (retoucheur, `avion.js` seul)

1. **Ventre noir sous l'éolienne** (acte2b 85,2 → 88,7) → un `SpotLight` chaud (ambre-papier) monté dans `plane`, devant-dessous
   la trappe (`BX − 330, −720, BZ + 260`) et visé VERS LE HAUT sur la baie (aucune lumière sur la mer ni un sol), decay 0, 42°,
   `intensity = 1,8 × smooth(0, 0,15, rat)`, teinté de 22 % de veille quand le voile arrive. Trappe, bras et peau du ventre lisibles.
   Vérifié à 86,3 et 88,3 ; plans `rat` 1 (103,48 · 106,40 · 108,76) : rien d'étrange. À `rat` 0, intensité 0.
2. **Silhouette au hublot = ovale noir** (74,6–75,6) → `lookoutMat` dessine en centimètres sur la vitre une tête et des épaules
   DE PROFIL tournées vers l'arrière (l'aile), qui se penchent avec `look` (plus près, plus haute, la tête inclinée de 13°), la lumière
   de cabine autour du profil ; les deux hublots voisins, posés au pas exact du hublot (± 53,3 cm, ceux de la grille à moins de 95 cm
   retirés), allumés à 0,85. Vérifié à 75,0 et 75,5 : une rangée de trois hublots, un passager de profil.
3. **Carburant invisible de dessus** → il recule du saumon vers l'emplanture (`uLim = lerp(TANKS.from, TANKS.to, remplissage)`,
   discard sur |z|) et ne baisse plus que de moitié en hauteur. Vérifié à 96,60 → 98,06 (« filait ») : la barre verte raccourcit.
- **0,04** : identique au bit près avec et sans la lumière et les hublots neufs (le carburant est caché à `fuelL` 0).
  **0,04 ≠ 156,44** (déjà avant cette retouche, rien de neuf n'y agit) : 43 % des pixels de la soufflante diffèrent — sa phase suit
  `time` (`uPhase = time × 0,12 × rate`, 22 pales : 156,4 s font 412,9 pas de pale, pas un entier) — et 2,3 % ailleurs (mer, nuages).
- Planches : `.cache/planches/CR05/retouche-avion/` (p1, p2, snap). Images lues : 11. `npm run check -- CR05` passe.
