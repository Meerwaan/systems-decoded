# 079 · ballon.js — journal (décor)

Consigne : le chauffe-eau 200 L blanc, plein et peint, son cuivre, l'ampoule nue ; rayons X seulement pour la cuve ; piston, bouteille 3 L, croix « robinets fermés », deux mains peintes. Barre 064. Première image A éclairée ≥ 35 %. Poses VIEW/POSE0 à rendre corrigées.
Dossier temporaire : `.cache/planches/079/ballon/`.

## Fait
- 15/12 · lu recette, règles, standard, section ballon, candidates, world/plan/bouchon. Planche p0 (bouchon) : la lumière ponctuelle 3e4 brûle le haut du ballon ; vu du carrelage le dessous du ballon est un disque sombre ; le panier de linge et la colonne grise du 069 encombrent la gauche de A.
- Choix d'éclairage : la clé du studio vient presque de la même direction que l'ampoule (−x +y +z) → sur l'émail la clé est baissée (`uKey` 0,5, la recette du 069) et c'est l'ampoule (SpotLight, ombre douce, décroissance en 1/d²) qui fait le dégradé haut clair → bas gris.
- Hypothèse sur la manette (model.js encore bouchon) : elle tourne de 0,5 rad × `lever` autour de sa charnière (bout + ≈ 3,1 cm). La main suit ce nombre.

## Construit (ballon.js, ≈ 30 Ko)
- Ballon : profil tourné (dômes, jaquette, bague du chapeau), émail blanc cassé vernis (`coat`), capot plastique (ouïes, voyant éteint), plaque signalétique sans texte, deux pattes murales, bagues froid / chaud (teintes sourdes, pas des néons), raccord diélectrique (deux écrous laiton, bague isolante noire), cuivre 16/18 coudé r 2,5 avec bagues de brasure et colliers au mur, rosace au sol, PVC Ø 32 + rosace murale.
- Émail : la clé du studio baissée à 0,5 (`uKey`), l'ampoule (SpotLight 1,5e4 cd, ombre 1024, pénombre 1) fait le dégradé ; un peu de lumière partout (PointLight 0,18) ; un rebond du carrelage (Spot vers le haut, 0,35, sans ombre) éclaire le dessous du ballon et le groupe en contre-plongée.
- `skin` : 1 → 0,84 rien ; 0,84 → 0,74 la chaleur perce le bas de la tôle (émail assombri + lueur signal, bande gaussienne centrée y 88, σ 15) ; sous 0,74 la peinture se coupe du bas vers le haut (bord doux 18 cm), coque de verre (jaquette) + cuve intérieure en verre plus pâle (l'isolant entre les deux) ; dedans, pleins : bride, résistance stéatite (rouge avec `heat`, cinq volutes qui montent), thermostat, anode, plongeur froid + déflecteur bas, puisage chaud haut.
- Eau (volume X additif) : `warm` fait descendre la couche chaude (signal) depuis le haut, un trait de thermocline ; `swell` la gonfle (×1,04) et renforce son contour ; `push` huit flèches signal qui battent lentement (amplitude × `bar` 4 → 7) ; `press` piston gris clair, il descend en accélérant et s'arrête net sur l'eau (à 0,8), la surface s'allume au contact.
- `shut` : croix signal sur une pastille sombre, sur la colonne chaude (pop d'échelle). `bulb` : verre chaud k 2,4, halo (texture générée), cordon, douille, rosace. `room` : lumières × (0,3 + 0,7 room).
- Bouteille 3 L sur le lave-linge : PET (solide 16 % + coque de verre), bouchon, eau découpée à son niveau (table litres → cm intégrée sur le profil), surface + liseré clair.
- Mains peintes (peau `sheen`, manche sombre) : `hand` paume en l'air, index et majeur sous la manette (suit `lever` : 0,5 rad autour de la charnière, comme model.js), arrive de l'avant-droite ; `plug` pince un bouchon, arrive le long de (0,5, −0,5, 0,71) et s'arrête bouchon à 3 cm de l'embout.

## Planches (30 images lues)
p0 bouchon · p1 premier jet (le bas du ballon tout rouge : brûlure trop large) · p2 diagnostic + A2 · p3 A', mains, croix · p4 planche de fin. Mesure hors image (sharp) : A' éclairé ≈ 69 % sur la 3D seule (84 % sous `look` avec en-tête).

## Poses qui cadrent (vérifiées sur planche)
- POSE0 / VIEW.hook, A' contre-plongée depuis le carrelage, côté droit (le tuyau du lave-linge à droite, le panier à gauche dans l'ombre) : `{ ...P, tx: 90, ty: 75, tz: 34, d: 95, az: 18, el: -42, fov: 64, shift: 0, drift: 0 }` — éclairé 84 %, ballon peint qui rougeoie par en dessous, groupe laiton au milieu, tuyau et goutte dessous.
- C (seconde) : `{ tx: 84, ty: 100, tz: 31, d: 250, az: -30, el: -10, fov: 46, shift: -60 }` — 89 %.
- VIEW.tank tel quel (planche p4 « tank ») : bon ; le haut du dôme frôle l'en-tête → `shift: 20` (non revu).
- VIEW.xray tel quel : lisible, cadré bas (28 %, voulu : chiffre géant au-dessus).
- bouteille + ballon : `{ ...P, tx: 50, ty: 125, tz: 36, d: 250, az: -20, el: 2, fov: 40, shift: 0 }`.
- croix : `{ ...P, tx: 50, ty: 175, tz: 10, d: 120, az: -25, el: -8, fov: 36, shift: 0 }`.
- main / manette : `{ ...P, ...CLOSE, tx: 96, ty: 66, tz: 36, d: 80, az: -35, el: 12, fov: 32, shift: 40 }`.
- main / bouchon : `{ ...P, ...CLOSE, tx: 98, ty: 28, tz: 40, d: 70, az: -25, el: 8, fov: 32, shift: 40 }`.

## Pas encore au niveau
- Les mains lisent « main » mais restent un peu mannequin (doigts lisses) ; la main de la manette ressemble à une paume tendue plus qu'à un geste qui soulève : à reprendre par le retoucheur si le plan de fin la garde en gros plan.
- Le piston (épaissi après la dernière planche) n'a pas été revu à l'image.
- La lueur de A' remplit tout le dessous du ballon (baissée de 0,6 à 0,5 après la dernière planche, non revue).

## À changer ailleurs
- `world.js` : `export const POSE0 = { ...P, tx: 90, ty: 75, tz: 34, d: 95, az: 18, el: -42, fov: 64, shift: 0, drift: 0 };`
- `world.js` VIEW : `tank: { ...P, tx: 76, ty: 118, tz: 31, d: 360, az: -30, el: 4, fov: 40, shift: 20 },`
- `world.js` VIEW (ajouts) : `bottle: { ...P, tx: 50, ty: 125, tz: 36, d: 250, az: -20, el: 2, fov: 40, shift: 0 },` · `shut: { ...P, tx: 50, ty: 175, tz: 10, d: 120, az: -25, el: -8, fov: 36, shift: 0 },` · `hand: { ...P, ...CLOSE, tx: 96, ty: 66, tz: 36, d: 80, az: -35, el: 12, fov: 32, shift: 40 },` · `plug: { ...P, ...CLOSE, tx: 98, ty: 28, tz: 40, d: 70, az: -25, el: 8, fov: 32, shift: 40 },`
- `model.js` : garder la manette tournant de `0.5 * lever` autour de sa charnière (la main de ballon.js suit ce nombre, `LEVER_MAX`).
- `FIRST.skin` 0,8 reste bon (peint, la chaleur perce) ; pour voir dedans, les actes descendent sous 0,74.

---
## Passe 2 (15/12) — planche du chef image0b : dôme rouge, voile ambre, tuyau noir
Planches : q1 (premier correctif, zones) · q2 (room .5) · q3, q4 (`--bare --no-zones` : la 3D seule, sans le teint des zones de `look`) · **passe2.jpg** (gate). 7 images lues en passe 2.

### Fait dans ballon.js
- (1) La chaleur n'est plus le dôme : bande gaussienne sur le **cylindre seul** (porte radiale `r > R − 2` : ni dôme ni capot), centrée y 99 (juste au-dessus du dôme bas), σ 5, pic 0,75 (`BURN`) ; la peinture ne s'assombrit plus que de 30 % sous la bande. ≈ 10–15 % du ballon vu.
- Émail plus blanc (0xebe7de, env 0,55 : il ne lit plus « acier argent »).
- (2) Le voile : l'ampoule passe en blanc chaud 0xffe6c8 (l'orange brunissait tout), cône 1,28 → 0,62 rad, `spill` 0,18 → 0,025 (le plafond à 26 cm brûlait en ambre). Le rebond du carrelage ne passe plus par une lumière : `FILL` 0,24 dans le shader de l'émail seul (le dessous du ballon gris clair, les murs n'en reçoivent rien) ; le spot de rebond (0,3, cône 0,3) ne vise plus que le groupe.
- Les lumières suivent `room` à 0,7 + 0,3 room (au lieu de 0,3 + 0,7) : `room` assombrit les murs (uDim de 069) sans éteindre le héros.
- `mood` 0 / 0,6 : aucune différence visible (essai q2) — pas la cause.

### Gate (passe2.jpg, zones et titre-choc)
A' skin .8 room .4 : 56 % · D' skin .9 : 59 % · D' skin 1 : 59 % · C' skin .86 : 47 %. Ballon blanc émaillé, dégradé blanc → gris, bande chaude en accent, murs sombres. Le tuyau a été retiré pour la planche par la ligne ci-dessous, injectée à titre d'essai puis enlevée de ballon.js.

### Pas encore au niveau
- Les noirs : murs à ≈ #201d1a avec room 0,4, pas le noir du 064 (un vrai lieu éclairé par une ampoule : le mur derrière le ballon reçoit sa lumière). Plus noir = room 0,3, au prix du lave-linge et du panier.
- Sur A', le titre-choc couvre la bande chaude (elle est au-dessus du capot) : la menace se lit par le jet et la goutte.

### À changer ailleurs (passe 2)
- `world.js`, `FIRST` : `room: 0.4, //      the room's light: its walls (069's uDim) — 0.4 at night, the heater stays lit by its bulb; 0.3 the principle's backdrop` ; et `STAGED` : `room: 0.4` au lieu de `room: 1` ; dans les actes, tout `room: 1` sur le décor → `0.4`.
- `world.js`, juste après `const room = buildBuanderie();` (le tuyau de vidange du 069 et sa colonne PVC à x 98 passent derrière notre groupe et son entonnoir ; 069 n'est pas touché) :
  `room.group.traverse((o) => { if (!o.isMesh) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; if ((g.type === "TubeGeometry" && g.parameters.radius === 1.1) || (b.min.x > 94 && b.max.x < 106 && b.max.y < 72 && b.max.z < 8)) o.visible = false; }); // 069's drain hose and PVC standpipe: ours is model.js's funnel`
- Poses : A', D', C' de image0b.json gardées telles quelles.

## Passe 3 (15/12) — le voyant de chauffe (première image D')
Planche : `.cache/planches/079/ballon/voyant-p3.jpg` (D' G2 et A', heat 1 / heat 0, at 0.04). 3 images lues.

### Fait dans ballon.js
- L'ancien voyant sombre (Ø 1,8, sous le capot à gauche, caché sous le titre-choc en D') est remplacé par le **voyant de chauffe** : lentille Ø 0,8 (demi-sphère) dans une bague de plastique sombre Ø 1,56, dans le dessous plat du capot, r 15, az 80° (x 94,8 · y 74 · z 33,6). Projeté : D' ≈ (600, 820) px, sous le titre, au-dessus de la soupape ; A' ≈ (617, 960), juste au-dessus du groupe.
- `heat` > 0,5 (fondu 0,45 → 0,55) : lentille `glow(signal, 3)` + halo additif signal Ø 6 posé sur le capot (opacité 0,9, bord nul) ; sinon lentille plastique sombre 0x3a1d17, pas de halo. Caché dès que la coupe X atteint le capot (`open` ≥ 0,04) et avec `painted`.
- Gate : D' heat 1, le point rouge cerclé avec sa lueur chaude sur le capot se lit à 270 px ; heat 0, une pastille sombre. Le ballon reste blanc (éclairé 59 % / 55 %).

### Pas encore au niveau
- Il reste petit à 270 px (≈ 6 px avec son halo) : il signe « ça chauffe », il ne remplace pas la bande chaude comme menace. Plus gros = un voyant qui n'existe pas sur un vrai capot.

### À changer ailleurs (passe 3)
- Rien : `FIRST.heat` vaut déjà 1 (world.js l. 62), le voyant est allumé sur la première image.
