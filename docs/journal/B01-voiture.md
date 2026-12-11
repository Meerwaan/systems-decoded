# B01 · voiture.js — journal du décor

2026-12-09. Agent décor, fichier `episodes/B01-booster/src/voiture.js` (le lieu et la voiture), contre le bouchon et l'API de `docs/B01-decors.md`.

## Lu
recette-agents, regles-image, standard-064 (+ planche 064), B01-decors (haut + section voiture.js), plan.js, world.js, bouchon, journal de l'architecte (+ sa planche p2), build3d / atmo / figure (API), 011 car.js (la peau lissée par sections : `curve`, `half`, `stations`), 068 ciel.js (`makeDome`).

## Décisions
- **Une seule peau lissée par sections** (copie de l'idée du 011, retournée : la voiture court le long de x, nez −x), découpée **par bandes de rangées et par stations** : capot = rangées du dessus entre x −84 et 66 ; pare-brise = rangées du dessus 69 → 152 ; toit peint ; hayon = rangées du dessus après x 300 (lunette 301 → 325) ; vitres latérales = bande vitrée 76 → 158 et 166 → 282. Chaque coupe tombe sur une ligne de la grille : bords propres, pas d'escalier.
- **Les détails de carrosserie au shader** (phares, calandre, bas de caisse sombre, feux arrière sombres, lignes de portes, poignées) : nets de près, sans géométrie, rien qui scintille (fwidth).
- **Le givre** : sur les faces hautes (normale objet, donc il reste sur le capot ouvert), en plaques douces ; sur le pare-brise, des fougères qui partent des bords (distance au bord par sommet) ; jamais de paillettes.
- **Le démarreur** : son axe posé à 15,2 cm de l'axe du vilebrequin (rayon de la couronne 14 + pignon 1,2) à −40° ; corps côté boîte (+z), pignon qui coulisse de z 29,6 (repos) à 26 (dans la couronne). Le point du plan (18, 38) n'engrène pas : voir « À changer ailleurs ».
- **Ombre du soleil** : la clé du studio porte l'ombre vers l'arrière-droit ; le soleil bas est derrière : une longue ombre douce peinte au sol vers l'avant-gauche (vers l'objectif), pour le contre-jour.

## Fait (4 planches, 28 vignettes + 064 + p2 de l'architecte = 30 images)
- p1 : la voiture se lit ; trop blanche pour montrer le givre, dessous du capot en dalle noire, coffre et habitacle sans lumière, toit « break », `held` mangé par ton torse de verre. → peinture ink × 0,50 (au lieu de 0,62 : sous la clé à 2,5, 0,62 sortait blanc), toit qui descend vers l'arrière, ceinture qui monte, dessous du capot gris 0,2, carpette plus claire.
- p2 : **l'horloge était enterrée dans la planche de bord** (le dessus de la planche passait devant le combiné) → planche abaissée sous le combiné. Gant = palet noir → manchette sur l'avant-bras, gant un peu plus clair. Coffre noir → **plafonnier du coffre** (une vraie lampe, s'allume avec `boot`).
- p3 : démarreur et couronne très lisibles (pignon dans la couronne, dents au shader) ; anneau de levage net ; l'haleine en mode « bord du cadre » faisait une boule lumineuse → bouffées texturées (fbm), éclairage de face relevé, gain baissé. Vapeur d'échappement invisible en lumière de face (`vLit` 0,3) → 0,85. Le volant cachait l'horloge → horloge en haut du combiné, voyant dessous.
- p4 : **« 7:52 », le voyant, les deux cadrans : nets** (pose ci-dessous). `exhaust` az −40 : la caméra passe dans la carrosserie (raté). `held` : toujours faible.
- Grain d'usinage (`finish`) coupé sur peinture, verre, planche, garnitures, sol (des anneaux sur une carrosserie, c'est faux) ; gardé sur le moteur.
- `npm run check -- B01` construit ; ses ✗ sont les étiquettes des actes (`#chip-*` qui se chevauchent) et le contraste à 89,9 s (cuisine du 071).

## L'état, chez moi
`skin` peinture → verre + traits (la baie, l'habitacle, le coffre disparaissent ; carter et boîte en verre, pistons visibles sous 0,98) · `bonnet` 72° + béquille (visible > 0,97) · `boot` 84° + plafonnier · `slot` pointillés ink · `frost` faces hautes, fougères du pare-brise, vitres, route, bordure, trottoir, muret, voitures garées · `breath` âge d'une bouffée (devant ton visage si `you` > 0,5, sinon entre par le bord gauche du cadre, à 52 cm de l'objectif) · `you` figurine (verre `uAmount`, gants opacité) · `lift` poignet droit vers `BOOSTER.held` (paume en haut, coude bas) · `dash` cadrans, horloge, voyant · `warn` voyant × `dash` · `key` −70° (sens horaire vu du conducteur) · `crank` volant moteur, couronne, vilebrequin, bielles, pistons, poulie, alternateur × 7/3, pignon × 12 ; la vitesse est estimée sur les échantillons : dents, pales et repère fondent quand ça tourne vite · `pinion` z 29,6 → 26 · `idle` roulis lent du moteur (≈ 0,28 cm à l'anneau, 1,9 et 3,1 Hz) + vapeur · `street` voitures garées (fondu de leurs matières) · `mood` : rien.

## Poses vérifiées (à coller dans `VIEW`)
- `dash` : `{ ...P, ...CLOSE, tx: 108, ty: 104, tz: 36, d: 64, az: 82, el: 8, fov: 40, shift: -150 }` — 7:52, voyant, cadrans dans le haut du volant.
- `starter` (`skin` 0, `pinion` 1) : `{ ...P, ...CLOSE, tx: 9.6, ty: 40, tz: 28, d: 70, az: 50, el: 10, fov: 34, shift: 0 }` — la couronne en grand, le pignon dedans, le démarreur et son solénoïde.
- `car` : `{ ...P, tx: 110, ty: 70, tz: 0, d: 1150, az: -46, el: 2, fov: 36, shift: 60 }` avec `fx: 110, fs: 260` (sinon l'ombre de la clé ne couvre pas l'arrière : son cadre fait ±2,6 `fs`). Variante flanc, rue : `{ tx: 130, ty: 70, tz: 0, d: 900, az: -20, el: 3, fov: 36, shift: 60 }`.
- `boot` (`boot` 1, `slot` 1) : `{ ...P, tx: 306, ty: 70, tz: 20, d: 230, az: 62, el: 24, fov: 34, shift: 60 }` avec `fx: 306, fz: 20, fs: 120`.
- `held` : az −20 (au lieu de −72 : la baie derrière plutôt que ton torse) `{ ...P, tx: -96, ty: 118, tz: 140, d: 62, az: -20, el: 4, fov: 40, shift: 60 }` — encore faible (voir plus bas).
- `earth`, `wing`, `hook`, `street` de l'architecte : se lisent tels quels.
- `exhaust` : garder az 128 (de l'arrière droit) ; az −40 traverse la caisse. Non revérifié après le relèvement de la vapeur.

## Pas encore au niveau (franchement)
- `held` : le gant sombre sur la baie sombre fait un palet ; l'avant-bras de verre se perd. À essayer (non vu) : le booster et le gant contre le ciel d'aube, caméra basse `{ tx: -96, ty: 116, tz: 140, d: 60, az: -30, el: -10, fov: 40, shift: 20 }`.
- Les fougères du pare-brise se lisent comme des nuages de givre, pas encore comme des fougères ; de l'intérieur, le givre ne fait qu'un gris sombre au-dessus du combiné.
- La silhouette tient de la compacte « break » (vitres hautes, toit long) ; vitres latérales sombres avec les reflets du studio.
- Deux ombres : celle de la clé (vers l'arrière-droit) et la longue ombre peinte vers l'objectif (le soleil est derrière).
- La rue : bordure, trottoir, muret bas, bordure d'en face — nus : au décorateur.
- L'haleine et la vapeur après leur dernière retouche : pas revues.

## À changer ailleurs
- `episodes/B01-booster/src/plan.js`, `ENGINE.starter` : `starter: { at: [9.6, 40.2, 39], length: 16.4, r: 4.4, pinionR: 1.2, teeth: 10 }, // axis 15.2 cm from the crank's at −40° (ring 14 + pinion 1.2); body z 31 → 48; pinion slides z 29.6 → 26` — le point (18, 38) n'engrène pas avec une couronne de rayon 14.
- `episodes/B01-booster/src/plan.js`, `WIRES.starter` : dernier point `[14.1, 45.5, 45]` (la borne du solénoïde, `A.solenoid`) au lieu de `[12, 40, 33]` (dans le corps du démarreur).
- `episodes/B01-booster/src/world.js`, `VIEW` : les poses `dash`, `starter`, `car`, `boot`, `held` ci-dessus ; et dans les actes, tout plan de la voiture entière avec `fs` ≥ 250.
- `episodes/B01-booster/src/model.js` : la batterie en verre est en `asShell` ordre 20, comme ma carrosserie : la passer à 16–18 pour qu'elle se voie à travers la caisse quand `skin` est à 0. La pince noire peut suivre `voiture.A.earth` (l'anneau bouge avec le moteur quand `idle` > 0, ≈ 0,3 cm).
- `docs/catalogue.md` : « B01 `voiture.js` — compacte cinq portes générique pleine et peinte (peau lissée par sections le long de x, capot et hayon ouvrants, givre au shader, `skin` → rayons X), baie moteur (démarreur, pignon, couronne 120 dents, pistons, courroie, anneau de levage), combiné 7:52 et voyant batterie, clé, coffre et plafonnier, rue givrée, dôme d'aube et soleil bas ; nombres : `skin bonnet boot slot frost breath you lift dash warn key crank pinion idle street`. »

---

# Reprise du 09/12 : la lumière du lieu et la première image

## Diagnostic (planche de l'architecte face au 064)
Délavé pour trois raisons, toutes mesurées sur planche : (1) la clé du studio (2,5, de l'avant-gauche haut, donc DANS l'axe des poses de contre-jour) et ses softboxes (env 0,55) éclairaient de face une peinture à 0,5 givrée à 0,74 → crème brûlée ; (2) le givre de la route à 0,13 linéaire sous cette clé + un reflet de givre large (pow 18) → sol gris brouillard ; (3) l'haleine en vue à 52 cm de l'objectif, échelle 0,55 → un voile sur la moitié gauche du cadre. Et la « brûlure blanche » n'était PAS le booster mais le dessus du moteur (cache-culbuteurs vernis `coat 0.3`, culasse `rough 0.5`) qui miroite le soleil passé à côté du capot ; le booster, lui, ne brûle qu'en géométrie miroir (caméra az −36 à −40, el ≈ 10 : son panneau vernis).

## Fait (dans voiture.js)
- **Le soleil bas a sa propre lumière** (`sunLight`, directionnelle chaude `SUN.warm`, 2,5, ombre 2048 sur la voiture, `SUN_AIM` (110, 50, 0)) : sa position parcourt un disque de 1,6° sur les seize échantillons (ombres douces). Le capot levé de NOTRE voiture ne porte pas d'ombre (sinon le soleil de l'arrière-droite ne touchait ni la baie, ni l'aile, ni le booster).
- **`light(stage, on)`** (nouvelle méthode de l'objet rendu) : `on` 1 = l'aube (clé 0,75, hémisphère 0,34 — le ciel d'en haut, le dégradé le long des flancs —, fill 0,05, env 0,2, rim réduit à 0,25 chaud : le soleil, c'est `sunLight`) ; 0 = le studio du kit (2,5 / 0,22 / 0,2 / 0,55) pour la cuisine du 071. **Ne marche que si world.js l'appelle** (ligne ci-dessous).
- Peinture : `PAINT` ink × 0,42 (au lieu de 0,5), `env` 0,45 ; **reflet du ciel d'aube sur la peinture** (Fresnel sur `sdAir`/`sdVeil`, plafonné à 0,5 sous le seuil du bloom) : ciel sombre sur le toit, liseré chaud sur les arêtes rasantes ; **reflet avant du givre** vers le soleil (pow 6, × 0,3).
- Route : givre 0,05–0,068 (au lieu de 0,13), reflet vers le soleil resserré (pow 40, 0,03 + 0,16 × givre) : une traînée vers le soleil, plus un sol gris. Ombre peinte 0,28 (la vraie ombre fait le reste).
- Moteur : `castMid` rough 0,64 metal 0,3, `plastic` sans vernis rough 0,62, `castDark` 0,62, `steel` 0,46, `pale` 0,42 / 0,5, anneau de levage 0,4 : le soleil y laisse des liserés, plus une plaque blanche.
- Haleine hors personnage : origine vue (−34, −30, −150), échelle 0,9, vent (1, 0,22, 0) : une volute basse qui traverse, plus un voile.

## Première image : quatre candidates (`.cache/planches/B01/voiture/candidates.jpg`, `candidates.json`, titre-choc et zones dessinés)
| | pose | éclairé 0,04 / 0,7 | verdict |
| --- | --- | --- | --- |
| **A batterie au centre** (choisie) | `{ tx: -30, ty: 78, tz: 44, d: 115, az: -46, el: 17, fov: 46, shift: -60 }` | 41 / 41 % | batterie aux rayons X au centre ≈ 40 % de la largeur, pince rouge sur +, câble, moteur sombre derrière le titre (contraste), aile givrée claire en premier plan, ciel chaud deviné en haut à gauche |
| B batterie, plus bas | `{ tx: -30, ty: 79, tz: 46, d: 125, az: -42, el: 13, fov: 46, shift: -80 }` | 43 / 41 % | plus bas, la batterie un peu plus petite ; le booster à droite sur l'aile |
| C aile et booster | `{ tx: -26, ty: 84, tz: 52, d: 150, az: -46, el: 12, fov: 46, shift: -80 }` | 41 / 40 % | l'aile, le booster et la baie ; batterie à gauche, < 40 % |
| D voiture entière | `{ tx: 110, ty: 70, tz: 0, d: 1150, az: -46, el: 2, fov: 36, shift: 60 }` + `fx 110, fs 260` | 37 / 32 % | la forme reconnue, mais la batterie invisible : hors du `voir` |
La 0,7 s des quatre = même pose, `d` × 0,94, `az` + 2,5.

## Pas encore au niveau (franchement, après la reprise)
- **Le soleil ne se voit pas dans A** : il se devine (liserés chauds sur le moteur et l'aile, ciel chaud en haut à gauche, haleine). Le montrer exige el ≤ 5, et à el ≤ 12 l'aile cache la batterie. Il se voit dans D (disque au-dessus du capot, derrière l'en-tête).
- **La pince noire posée sur l'aile** (model.js) fait un palet noir devant la batterie dans A et B.
- **Le booster brûle encore en géométrie miroir** (az −36 à −40, el ≈ 10, ex. `VIEW.wing` à az −52 ne brûle pas) : panneau vernis et satin de model.js (ligne ci-dessous, non vérifiée chez moi).
- D : sol proche encore brun-gris (l'haleine à 0,4 y ajoute une tache) ; la peinture tient mieux mais reste claire à plat sur le flanc.
- `held` (toi, le gant, le booster contre le ciel) : la figurine de verre et le gant noir se lisent mal (vu une fois à el −10 : 13 % éclairé).

## À changer ailleurs (reprise 09/12)
- `episodes/B01-booster/src/world.js`, dans `apply`, remplacer la ligne `if (!onNext) { stage.lights.rim.color.setRGB(...SUN.warm); stage.lights.rim.intensity = 1.0; } // the low sun's side` par :
  `voiture.light(stage, onNext ? 0 : 1); // the frost dawn on the car set (key and softboxes down, the rim a trace: voiture.js owns the low sun and its shadow); the studio back for the next file`
- `episodes/B01-booster/src/world.js`, `POSE0` :
  `export const POSE0 = { tx: -30, ty: 78, tz: 44, d: 115, az: -46, el: 17, fov: 46, shift: -60, side: 0, roll: 0, drift: 0, dof: 0 };`
- `episodes/B01-booster/src/world.js`, `FIRST` : `frost: 0.8,` (au lieu de 0.6 : le givre lisible dès l'image 0) et `fx: -30, fy: 78, fz: 44, fs: 90, mood: 1, gel: 0,` (la clé et son ombre autour de la batterie).
- `episodes/B01-booster/src/model.js`, le dessus du booster :
  `const paint = solid(new THREE.Color(0.46, 0.445, 0.415), { rough: 0.6, env: 0.3 }); // satin: the low sun mirrored in it burned white (B01-voiture, 09/12)`
  `const panel = solid(new THREE.Color(0.3, 0.297, 0.29), { rough: 0.45 }); // no varnish: it mirrored the sun`
- `episodes/B01-booster/src/model.js` : la pince noire au repos (`black` 0) hors de l'axe objectif → batterie de `POSE0` (plus loin sur l'aile, vers l'arrière), sinon elle fait un palet noir devant la batterie.

Images lues dans la reprise : 14 (r1–r8b, candidates, 064, planche de l'architecte).

## Retouche du 09/12 (retoucheur ; planches `.cache/planches/B01/retouche/` k2, k3, id, id2, v3, `avant-apres-*.jpg`)
- (11) le boîtier noir à deux plots près de l'anneau (44 s) était le cache-culbuteurs (plastique 0,028) et ses quatre bobines à chapeau pâle → cache en fonte (`castMid`), une rampe de bobines en fonte (3,4 × 2,2 × 62) et quatre fiches sombres sur le flanc, plus de chapeaux pâles → vérifié à 44,0, 45,0, 46,5. (Une première version, rampe noire et nervures, faisait tomber la première image de 40 à 37 % éclairé : abandonnée.)
- (11) la dalle noire au bas-centre de POSE0 : identifiée en coloriant les matières (planches id, id2) — c'est le haut de l'**aile intérieure** côté objectif (`bayDark`), pas une pièce de carrosserie → les deux ailes intérieures prennent la peinture de la caisse × 0,7 (`innerWing`, dans `fadeSkin`) : elle se lit comme le rebord de l'aile → vérifié à 0,04 (40 % éclairé, 40,2 % mesuré à l'image 0 contre 40,3 sur le brouillon).
- L'haleine hors personnage (pour la retouche de l'acte 1) : à 150 cm l'aile du premier plan la cachait → origine vue (−16, −3, −70), échelle 0,45, gain 0,3 (0,11 rétabli quand `you` > 0,5) → vérifié à 0,3 et 0,6.
- À voir sur le brouillon : les ailes intérieures plus claires dans les plans de baie d'en haut (17,8, 42,8, 46,5).
