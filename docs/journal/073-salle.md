# 073 · salle.js — journal du décor

2026-12-12. Le lieu : une salle de bain d'étage, pleine et peinte, un matin d'hiver. Section `salle.js` de `docs/073-decors.md`. API du bouchon gardée (`buildSalle()` → `{ group, A, update(p, time, px) }`), `npm run check -- 073` passe.

## Lu
recette-agents, regles-image, standard-064 (+ planche 064), 073-decors (haut + ma section), plan.js, world.js, main.js, bouchons salle/siphon, idiome 069/buanderie (soleil `sunOnly`, `roomMat`, textures semées), tête de 071/cuisine, build3d, atmo (`makeMotes`).

## Construit
- **Sol** : grès cérame 60 × 60 gris chaud mat (texture semée, joints 0,3), qui file au-delà de la pièce et s'éteint dans le noir ; la chape et la dalle en coupe pleine (vues de dehors, côté fenêtre) ; **dessous l'étage du dessous** (plafond et murs sombres). `under` : le carrelage s'amincit en voile (1 → 0,2 ; à 0,7 il reste un sol, joints et soleil compris), la coupe pleine part dès 0,25, la dalle passe en verre (`glass` + `asShell` ordre 40), ses trois niveaux tracés en traits d'encre sur le pourtour, les joints en traits fins. À la toute fin d'`under` (0,82 → 1) le receveur passe en verre aussi (on voit le coude dessous en plan large).
- **Mur du fond** : faïence blanche 60 × 30 à l'horizontale jusqu'à 120, **jusqu'à 210 dans l'angle douche** (et sur le mur de droite côté douche), cornière alu sur les arêtes, peinture au-dessus qui s'assombrit vers le plafond. `wall` : faïence et peinture s'amincissent, contour du mur, ligne de faïence, **la gaine** (verre `asShell` 41 + ses arêtes) autour de la colonne ; de 0,82 à 1 le lavabo passe en verre.
- **Fenêtre** (mur de gauche) : dormant blanc, deux vantaux, petits bois, appui, embrasure de 20, vitre dépolie qui émet (≤ 1,9, texture chaude plus claire vers le soleil). **Le soleil n'entre que par elle** (spot lointain + écrans `sunOnly`) : la tache tombe devant et à droite de la cuvette avec l'ombre des petits bois et l'ombre portée de la cuvette (vérifié vue de haut) ; poussière dans le faisceau ; **un faisceau** (l'ouverture balayée le long du soleil, additif, ≤ 0,16, ne vit qu'en contre-jour) ; une lampe de débord juste dans l'embrasure, un rebond chaud au ras de la tache.
- **Douche** : receveur extra-plat blanc satiné (bord arrondi, pente de 5 mm vers la bonde, **trou Ø 11,2** au centre), mitigeur thermostatique en barre (deux manettes, raccords excentrés, rosaces), colonne chromée jusqu'à un bras et **une pomme ronde Ø 20** (plaque de buses sombre, picots), tournée vers le receveur. `rain` : **la pluie** = 300 filets (traînées en espace écran, ≥ 2 px, lâchés depuis la plaque, avec la gravité), 130 gouttes qui rebondissent là où ils tombent, **une nappe** d'anneaux doux qui courent vers la bonde.
- **Lavabo** suspendu en céramique (vasque ovale, bonde chromée, mitigeur à levier). Le siphon bouteille est à siphon.js.
- **Porte** (mur de droite) : bois peint, chambranle, deux rainures, béquille et rosace ; s'ouvre de 80° vers l'intérieur ; derrière, **un palier éclairé** (visible seulement porte ouverte).
- **Valise** cabine coque rigide anthracite (nervures, fermeture éclair, quatre roulettes, poignée télescopique sortie, poignée de portage), apparaît en fondu, sans glisser.
- `room` : 1 la salle au soleil ; 0,3 la salle reculée (surfaces × 0,43, appareils × 0,55, le soleil avec) ; le receveur garde son blanc **en halo autour de la bonde** (il grise vers le bord : à 0,3 le coin du fond n'allume plus l'en-tête).

## Décisions
- **Le soleil** : direction propre au décor (`SUN_DIR` = (112, −160, 42) normalisé), du centre de la fenêtre vers le carrelage devant et à droite de la cuvette. Avec `SUN.dir` de plan.js la tache tombait au pied du mur du fond derrière la chasse : une seule fenêtre ne donne pas à la fois `floorPatch` et `wallPatch`. La faïence prend le rebond, pas une tache directe.
- **La pièce dans sa pénombre** (planche p4 → p5) : murs et sol à la lumière de studio réduite (`uKey` 0,12–0,22), environnement à 0,2, albedos assombris : à côté du 064, la première version était beige et plate partout (« éclairé 100 % » sur toutes les vignettes) ; maintenant la cuvette blanche, la tache, la fenêtre et la pluie sont les seuls endroits clairs.
- Contraste de l'en-tête (check, t 20,1 et 36,2 : la pose `bonde` des bouchons d'acte, le receveur sous la marque) : receveur satiné (rugosité 0,72, environnement 0,5) et halo autour de la bonde → 70/70.

## Poses qui cadrent (essais `.cache/planches/073/salle/e*.json`)
- Première image, candidate E (fenêtre lumineuse en haut à gauche, faïence, sol en rayons X ; éclairé 32 % sur bouchon) : `{ tx: -10, ty: 40, tz: -25, d: 270, az: 48, el: -3, fov: 40, shift: -140 }`. À vérifier avec l'en-tête : la vitre tombe près de la zone 236–410.
- `VIEW.wc` tel quel : la pièce sombre, la cuvette blanche, la tache à son pied.
- Porte ouverte vers le palier, valise au premier plan : `{ tx: 190, ty: 90, tz: 120, d: 200, az: -80, el: 4, fov: 44, shift: 40 }` (`door` 1, `bag` 1).
- Pluie en entier (pomme hors cadre, colonne de filets, mitigeur) : `{ tx: 160, ty: 100, tz: -30, d: 260, az: -30, el: 4, fov: 40 }` ; l'image 7 de la section (`T(150, 40, -10)`, d 150) montre la pluie et la nappe sur le receveur.
- La fenêtre : `{ tx: -90, ty: 160, tz: -10, d: 230, az: 60, el: -15, fov: 40 }` ; la tache vue de haut : `{ tx: 10, ty: 0, tz: 10, d: 320, az: -20, el: 60, fov: 40 }`.

## Pas encore au niveau
- `VIEW.door` (architecte) ne montre que l'angle douche et la tranche du battant : pas de pose trouvée qui tienne porte + valise + douche dans un cadre vertical ; la pose « porte ouverte » ci-dessus tient porte + valise.
- Le faisceau et la poussière se devinent à peine à 270 px (volontairement faibles : pas de voile).
- Le palier est un mur uni (au décorateur).
- Images lues : 51, au-delà des 30 (une planche de 8 relue trois fois pendant le réglage de la lumière, et la planche du 064).

## À changer ailleurs
- `episodes/073-siphon/src/plan.js`, ligne `SUN` : `export const SUN = { dir: [0.561, -0.801, 0.21], floorPatch: [22, 0, 30], wallPatch: [60, 80, -68] /* no direct sun there (salle.js SUN_DIR): the warm bounce only */ };`
- `siphon.js` (son agent) : le trou du receveur fait Ø 11,2 (r 5,6) ; le dessus du receveur est à 4,5 au bord et ≈ 4,07 au bord du trou : asseoir collerette et grille à y ≈ 4,05, collerette Ø ≥ 11,6 pour couvrir le bord du trou.
- `.cache/planches/073/image0.json` : ajouter la candidate E ci-dessus.
- `docs/catalogue.md` : « 073/salle.js — salle de bain d'étage pleine au soleil du matin (carrelage 60×60, faïence 30×60, fenêtre dépolie `sunOnly`, receveur extra-plat + colonne de douche et pluie, lavabo, porte vers palier, valise) ; options `room`, `sun`, `under` (sol et dalle aux rayons X), `wall` (mur du fond et gaine aux rayons X), `door`, `bag`, `rain` ».

## Retouche du 12/12 (retoucheur)
- **La dalle de verre voile le U coupé** (caméra dans la chape, poses `section`, `sectionLow`, `dip`) : c'était sa face haute (y −7) vue en rasant, `rim` + `edge` au maximum. → La face haute est séparée du caisson (même verre, même coque `asShell` 40) et s'éteint de `under` 0,85 à 0,95 ; le reste de la dalle et les traits ne changent pas. **Vérifié** `.cache/planches/073/retouche/avant.jpg` (2–4, voile gris) → `apres1.jpg` (3–4) et `apres2.jpg` (8) : le U et son eau sur fond noir, plus de voile.

## Reprise lourde du 13/12 (standard 064 ; Merwan : « c'est quoi cette qualité de merde »)
Constat (k2, 270 px) : pièce grise et vide, aucune source visible, plan 52 s (house) en verre et fil de fer. Sauvegarde v2 : `.cache/planches/073/v3/salle/salle-v2-backup.js`.
Plan :
- **Lumière** : le soleil bas (34°) traverse la pièce de la fenêtre au receveur (`SUN_DIR` ≈ (1, −0,69, −0,05)) : la tache tombe sur le receveur et la bonde (climax), le faisceau traverse la pièce (contre-jour vu de la douche), la pluie s'allume dans le faisceau. Fenêtre plus lumineuse, embrasure et mur de gauche chauffés par la lumière qui entre.
- **Reflets** : un environnement HDR peint de la salle de bain (`ENV`, equirect flottant, exporté) sur les matières du décor ; reflet analytique de la fenêtre (avec sa croix) sur le carrelage, la faïence et le receveur.
- **Matière** : grès 60×60 (variation carreau à carreau, joints en relief et mats, satiné), faïence brillante à joints, miroir au-dessus du lavabo, plafonnier.
- **Écorchés pleins** (fini le verre) : `CUT` exporté. `under` ouvre le sol par des rectangles (union) découpés dans carrelage/chape/dalle, tranches texturées (grès, chape, béton à granulats, aciers en coupe) ; le receveur écorché d'un coin. `wall` ouvre la gaine (faïence + colle + BA13 en tranche) autour du lavabo, la colonne dedans, le bloc béton du fond.

### Fait (13/12), planches `.cache/planches/073/v3/salle/a…h.jpg` (9 images lues avec k2 et la planche du 064)
- `salle.js` réécrit (API inchangée + `env` dans le retour, `CUT` exporté). Plus aucun verre ni fil de fer : `glass`, `asShell`, `fatLine` ne sont plus importés.
- **Lumière** : `SUN_DIR` = (1, −0,69, −0,05) normalisé (≈ 35°) ; la tache va de x ≈ 76 au mur de droite, la bonde au milieu, l'ombre du lavabo et de la croix dedans. `SUN_K` 2,2 (à 4,2 le receveur brûlait, planche a). Fenêtre `glow` 2,2, embrasure claire, spill + fill + rebond (rebond monté à (150, 60, 30) : à 16 cm du receveur il le brûlait). Faisceau visible de côté (0,05) et en contre-jour (+0,24), 460 poussières. Pluie et nappe plus claires dans le faisceau (`sdInBeam`).
- **Reflets** : panorama HDR peint (`bathEnv`, demi-flottants, equirect) sur toutes les matières du décor ; reflet analytique de la vitre (avec sa croix) sur carrelage (0,9), faïence (1,4), receveur (0,45), miroir (3).
- **Matière** : grès 60×60 (teinte par carreau ±10 %, nuage, veines, rugosité 0,44 / joints 0,96, joints en creux, chaque carreau légèrement de biais) ; faïence brillante (0,1), joints en creux ; miroir 40×66 à droite de l'ouverture de la gaine (avec le front du panorama éclairé : à fond noir il se lisait comme un trou, planche c) ; plafonnier éteint.
- **Écorchés** : union de rectangles découpés au shader (discard) + faces de coupe placées à chaque image (aucune allocation). Sol : tranche texturée (lèvre d'émail, grès, colle, chape sablée, béton à granulats et pores, deux lits d'aciers en coupe, enduit du plafond du dessous). Mur : faïence/colle/BA13 en tranche, bloc béton au fond de la gaine, plaque de plâtre sur les côtés, deux colliers galva sur la colonne. Le lavabo garde sa bande de mur (x 41…98, y 64…92). Receveur écorché de son coin avant gauche (résine en coupe). `halfWC` ouvre le sol côté fenêtre en x 0, dans le plan de la cuvette coupée (POSE0 : la descente en coupe dans la dalle).
- Pose « climax » hors de la pièce, au-delà du mur de droite : ce qui dépasse du mur de droite (baguettes, plinthes, porte) se cache quand la caméra est au-delà de x 200.

### Poses (planche g, avec l'en-tête)
- `climax` : `{ tx: 56, ty: 25.6, tz: -16.5, d: 250, az: 95.4, el: 1, fov: 70, shift: 0 }` (`room` 1, `sun` 1, `rain` 1) : le receveur au soleil devant, la bonde et la colonne d'air, la pluie, la cuvette, la fenêtre et sa croix en contre-jour juste sous l'en-tête (`shift` −40 si le haut de la vitre touche 410).
- `stack` : `{ tx: 50, ty: 0, tz: -75, d: 260, az: -16, el: 20, fov: 42, shift: -40 }` (`under` 1, `wall` 1) — 45 % éclairé.
- `house` : `{ tx: 75, ty: 30, tz: -40, d: 520, az: -10, el: 26, fov: 40, shift: -60 }` (`room` 0,4) — 34 %.
- `door` : `{ tx: 170, ty: 70, tz: 90, d: 240, az: -75, el: 6, fov: 44, shift: 40 }` (`bag` 1, `door` 0,8) : la valise devant la porte ouverte.
- `wc`, `grille`, `bonde` de world.js tiennent tels quels.

### Pas encore au niveau
- `house` reste petit à 270 px (trois appareils, la colonne, un trou noir) : mieux que le verre, pas encore un « waouh » ; un acte qui s'en approche (stack) le lira mieux.
- La porte : cadre encore chargé et sombre.
- `scene.environment = salle.env` non jugé (mon interrupteur de test n'a rien changé à l'image : il n'a sans doute pas été transmis) : à essayer avant/après sur planche.
- Sous le receveur, dans la pose climax, la tranche du sol au bord du bâtiment se voit en bas de cadre (lisible comme une coupe ; à cadrer).

### À changer ailleurs
- `episodes/073-siphon/src/world.js`, la ligne `const RP = …` : `const RP = { room: 1, sun: 1, under: 0, wall: 0, door: 0, bag: 0, rain: 0, mood: 0, halfWC: 0 };` et dans `apply`, après `RP.mood = S.mood;` : `RP.halfWC = S.halfWC;` (en attendant, salle.js lit `SD.S.halfWC`).
- `episodes/073-siphon/src/plan.js`, ligne `SUN` : `export const SUN = { dir: [0.822, -0.567, -0.041], floorPatch: [140, 4.5, -20] /* on the tray: the drain in the sun */, wallPatch: [200, 8, -15] /* the foot of the right wall */ };`
- `world.js`, `VIEW` : `climax: { ...P, tx: 56, ty: 25.6, tz: -16.5, d: 250, az: 95.4, el: 1, fov: 70, shift: 0 },` ; `stack: { ...P, tx: 50, ty: 0, tz: -75, d: 260, az: -16, el: 20, fov: 42, shift: -40 },` ; `house: { ...P, tx: 75, ty: 30, tz: -40, d: 520, az: -10, el: 26, fov: 40, shift: -60 },` ; `door: { ...P, tx: 170, ty: 70, tz: 90, d: 240, az: -75, el: 6, fov: 44, shift: 40 },`
- `world.js`, option à juger sur planche avant/après (non testé) : dans `buildWorld`, après `scene.add(salle.group, siphon.group);` : `scene.environment = salle.env; scene.environmentIntensity = 0.6;`
- `habillage.js` : le rouleau ne s'efface plus avec `wall` (le mur n'est ouvert qu'en x 30…74) : lignes 206 et 208 : `fadeRoll(1);` et `roll.visible = true;` ; le porte-serviettes et l'étagère du mur de droite se cachent quand la caméra est au-delà de x 200 (pose climax), dans `update` : `const cam = globalThis.SD?.stage?.camera; rail.visible = shelf.visible = !(cam && cam.position.x > 201);` (`matG` garde `under < 0.85` : le tapis est sur la découpe).
- Les poses d'acte dont la caméra tombe dans l'épaisseur du sol (`plunge`, l'ancienne `stack`) : la dalle est maintenant pleine hors des découpes (`CUT.floor`).
- `docs/catalogue.md` : « 073/salle.js — salle de bain d'étage pleine au soleil bas (grès 60×60, faïence 30×60 à reflets, fenêtre dépolie `sunOnly` et faisceau, receveur extra-plat + pluie, lavabo, miroir, porte vers palier, valise) ; écorchés pleins `under` (sol, dalle, receveur) et `wall` (gaine), `CUT` exporté ; `env` (panorama HDR de la pièce) ; options `room`, `sun`, `under`, `wall`, `door`, `bag`, `rain`, `halfWC` ».

## Retouche du 13/12 (passe 2 au standard 064 ; avec la lumière de world.js)
Mesure (luminance sur la vignette nue 270 px ; 064 : médiane 10–30, 50–88 % sous 30, haut du cadre ≈ 20, neutre) : « WC salle » avant médiane 89, 17 % sous 30, haut 80, R−B +23. Cause, par extinction une à une : la clé du studio (2,5, chaude) et le panorama de la pièce sur chaque mur, puis les trois ponctuelles ; le soleil seul donnait déjà le 064 (médiane 20, 60 % sous 30).
- Voile beige → `ROOM_KEY` 0,2 (× `key` de chaque surface), `ROOM_ENV` 0,35 (× `env`, le reflet de la vitre `GLINT_GLSL` reste), spill/fill/bounce 0,16/0,18/0,12 e4 → 0,056/0,036/0,036 e4, faisceau en contre-jour 0,24 → 0,12 ; world.js : clé neutre `0xf6f7fa` (2,5), fill du studio 0, hémisphère 0,06. Vérifié `.cache/planches/073/v3/retouche/cles-v3c.jpg` : « WC salle » médiane 47, 42 % sous 30, haut 60, R−B +13 ; images 0 éclairées 73 % et 70 %.
- Pas encore : le haut de « WC salle » (réservoir, mur) reste à ≈ 60 (064 ≈ 20) ; l'astre du soleil sur la lunette (côté droit) brille encore fort.

## Retouche du 13/12 (retoucheur, après la reprise v4 ; sauvegarde `scratchpad/salle-avant-retouche.js`)
- **La bonde (16,25–17,10) : receveur gris flou** → le receveur devient une douche carrelée : mosaïque de pierre 5 × 5 (`mosaicTex`, `MOSAIC`), joints clairs, carte de rugosité et relief (`mosRough`, `mosBump`), UV monde centrés sur la bonde ; `trayMat` garde son halo et sa découpe. Vérifié à 16,3, 16,8 et 18,0 (`retouche/r2.jpg`, `r4.jpg`) : joints, matière, lumière chaude du soleil sur la mosaïque.
- **Le U plein sur fond noir** → la face +z de la découpe `CUT.floor.shower` (z −42) a son propre matériau (`strataWarm`, `warm: true` → `WARM_GLSL`) : la lumière chaude de la salle qui tombe dans l'ouverture, plus forte au bord haut, `uWarm` = 0,85 × `room`. Vérifié à 26,5, 29,6, 29,9, 32,5, 44,0 : les granulats éclairés derrière le U.
- **Porte et valise sombres** → coque `shellMat` gris moyen satiné (0x858b91, rough 0,36) ; lampe du palier `landLamp` (chaude, portée 260, à hauteur de valise, x LX + 70), allumée avec la porte (`1,2e4 × smooth(0, 0,3, door)`). Vérifié à 10,4 et 63,4 (`r1.jpg`) : valise grise lisible, palier éclairé derrière.
- Première image inchangée : 0,04 éclairé 72 % (73 % avant), même pose ; `room`/`sun` jamais au-delà de FIRST.
