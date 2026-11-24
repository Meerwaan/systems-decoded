# CR03 · acte3.js — journal

Agent acte, 13/11 (vague 2). 02 LE DÉFAUT, `todefaut` 97,84 → `todepuis` 121,91. `npm run check -- CR03` passe. ≈ 32 appels. Images lues : 6 planches de 8 = **48 (budget de 26 dépassé** : les deux premières planches du plan « titane » étaient vides ou illisibles, il a fallu le refaire deux fois).

## Lu
recette-agents, recette-actes, regles-image, CR03-actes (haut + ma section + la couture d'acte2c), CR03-actes-maj (vague 2), world.js, journaux reservoir et piste (poses, sizes), acte2c.js (idiome, état rendu), direct.js (cut, path, punch, jolt, follow), reconstitution.js (feutre).

## Ce qui est monté
1. **Le réservoir en coupe, un seul `path`** (12 clés, 6 à 15° d'angle entre deux) depuis la coupe d'entrée (raccord : la lamelle rouge → la pièce qu'elle n'a pas touchée), état complet (`FIRST` + `STAGED.reservoir`, tout le réservoir à 0, `kero` 0,5).
   - « Le morceau de pneu » : la caméra descend vers le bas gauche d'où il arrive ; `hit` 0 → 1 linéaire de `defaut:morceau − 0,3` à `frappe2` ; `dent` 0,4 au contact ; punch + petit `jolt` (0,35) sur « frappe », caméra en gros plan sur la cuvette (`CLOSE`).
   - « Derrière la paroi… plein » : la caméra remonte le long de la coupe dans le kérosène ; `kero` → 1 sur « plein ».
   - « Et un liquide… presque pas » : retour au plan de la baie entière, rien ne bouge que la caméra.
   - « s'enfonce » : `dent` → 1, punch. « repoussé » : `wave` 0 → 1 de `trigger` à `cede` (+0,04), la caméra glisse vers +z avec le front.
   - « cède » : `culprit` 2, `fault` 1, `bulge` 1 en 0,25 s, punch ; « ailleurs » : `tear` 0 → 1 (power1.in, posé juste avant `topreuve`), `gush` ; la caméra descend sur le panneau (`CLOSE`) puis le suit dans sa chute ; cercle `feutre-panneau` sur `reservoir.A.panel` de `ailleurs + 0,3` à `topreuve − 0,5`.
2. **La preuve, coupe à `topreuve`** (raccord : le panneau qui tombe et se pose → le même posé sur le bitume) : `VIEW.preuve`, `lit` fs 40, `found` 1, `soot` 0, `alt` −100. Orbite ; « bombé » : au ras (el 12, caméra ≥ 1,5) — le dôme se lit très bien ; « trace » : au-dessus de la face lisse.
3. **« Le titane… », coupe à `preuve:Le − 0,12`** : téléobjectif (fov 5, d 228, az 84, el 6) derrière la lamelle, dans l'axe de la piste : la lamelle en bas à gauche, le morceau de pneu en haut à droite. `culprit` 1, `fault` 1 sur « titane » ; flèche `feutre-titane` de la lamelle vers le morceau ; punch « jamais ».
4. **« Et ça, personne ne l'avait prévu », coupe à `preuve:Et − 0,12`** (s'écarte du plan : pas de recul en hauteur, voir plus bas) : retour au panneau, au ras, de l'autre côté (az 148 → 166), le dôme contre la piste. Rend la main à `todepuis` sur le panneau : fin.js coupe du panneau au réservoir (son raccord écrit).

## Poses qui cadrent
- Réservoir (local, `W("reservoir", …)`) : arrivée du débris `[-8, 60, -46]` d 230 az −54 el 2 shift 0 ; impact `[-2, 70, -34]` d 135 az −50 el 2 CLOSE ; le liquide `[2, 84, -12]` d 200 az −64 el 9 ; le front `[4, 71, -8]` d 270 az −59 el 4 → `[2, 69, 18]` d 230 az −64 el 2 ; le panneau qui part `[-2, 64, 30]` d 155 az −68 el −4 CLOSE ; il se pose `[-16, 22, 30]` d 180 az −73 el 4.
- Piste : le panneau bombé `{ tx: FOUND.panel[0], ty: 0.2, tz: FOUND.panel[2], d: 7.5, az: -28, el: 12 }` ; lamelle + morceau `{ tx: (STRIP.at[0]+FOUND.chunk[0])/2, ty: 0.3, tz: (STRIP.at[2]+FOUND.chunk[2])/2, d: 228, az: 84, el: 6, fov: 5, shift: 180, side: -40 }` ; panneau au ras de l'autre côté `{ …panneau, ty: 0.25, d: 9.5, az: 148, el: 13 }`.

## Un cran en dessous
- **99,4–100,0** (le débris en vol) : il se lit comme trois bandes claires (défaut connu du décor) ; il bouge et arrive au bon endroit, mais ce n'est pas un « morceau de pneu » à 270 px avant le contact.
- **117,6–119,8** (« Le titane… ») : lisible (lamelle rouge, flèche, morceau), mais les deux pièces sont petites (≈ 15 % de la largeur) sur un grand aplat ambre (la flaque de lumière du kit au téléobjectif). Le panneau n'est pas dans ce cadre : à 156 unités, il serait un point.
- **« Et ça, personne ne l'avait prévu »** : le plan demandait un recul en hauteur sur les trois pièces et la piste ; essayé (121,6 s, p3) : les pièces deviennent des points et les marques blanches de la piste prennent le cadre. Remplacé par le retour au panneau (le raccord de fin.js y gagne).
- Les deux derniers réglages (`side: -40` du plan titane, `d 9,5 / shift 150` sur « trace ») sont posés sans planche de vérification (budget d'images épuisé) : à regarder à la relecture (118,9 et 116,9 s).
- 116,9 : avant le réglage, le panneau vu de dessus débordait sur les sous-titres.

## Sons (pour le monteur-son)
- 98,0 : la coupe sur le réservoir (souffle après « réservoir ? »).
- 100,1 → souffle après « l'aile » (≈ 100,9) : le choc du morceau sur l'intrados (`hit` 1, petit jolt).
- 107,0 → après « s'enfonce » : la paroi qui plie.
- 108,25 → 109,74 : le front qui traverse le kérosène (un grondement sourd qui monte, dans le souffle de « repoussé… »).
- 110,06 → après « ailleurs » : les rivets qui sautent (tear 0 → 0,2), puis le jet (`gush`) jusqu'à 111,6.
- 111,62 : coupe sur la piste (silence relatif, vent).
- 117,9 → après « titane » : la flèche au feutre (frottement de marqueur, 0,45 s).
- 119,78 : coupe sur le panneau.

## À changer ailleurs
Rien.

## Retouche du 13/11
- **99,4–100,0, le choc en plan large** (dalle ambre, coupe illisible, débris en trois bandes) → la baie entière ne garde que « Alors ce réservoir ? » (poussée lente d 400 → 375) ; **coupe à 99,28** (`CHOC` = `morceau − 0,14`, dans le souffle après « réservoir ? ») sur un gros plan de la cuvette (`[-6, 72, -44]` d 170 az −50 el 2, `CLOSE`), puis poussée vers la pose `frappe` (d 135) ; `hit` garde son départ (`morceau − 0,3`) : à < 0,17 le morceau est encore hors du cadre large, à gauche. Vérifié à 99,29 / 99,323 (coupe propre, deux images en continuité). Une planche intermédiaire (cible `[-4, 72, -40]` d 160) montrait le morceau trop tard (un bord à 99,80) : cible élargie à gauche et `hit` remis à son départ d'origine **sans planche après** (budget de 12 images atteint) — à regarder sur le brouillon à 99,6–100,0 : le morceau doit entrer en bas à gauche vers 99,6.
- **103–106, la baie en bande mince** → clés `liquide` et `comprime + 0,6` serrées : `[2, 82, -2]` d 235 az −56 el 7 → `[2, 81, -4]` d 222 az −58 el 6 (au lieu de d 330 / 310) : le réservoir centré, la cuvette à gauche, le kérosène sur toute la hauteur, le panneau à droite. Vérifié à 104,6 (essai) et 105,5.
- Rien de changé à partir de `enfonce` ; la sortie à `todepuis` est intacte. `check` passe. Images lues : 12.

## Reprise du 15/11 (agent `acte`, 26 images lues : a1 8, a2 8, a3 8, a4 2 ; planches `.cache/planches/CR03/acte3r/`)

Lu : CR03-actes-maj (reprise), ma section de CR03-actes, recettes, world.js (VIEW du réservoir neuves), journaux reservoir/piste (reprise), fin.js (tête : coupe sur BAY d 600 el 8, BENCHED). `voPartiel` et les instants de la voix non touchés.

### Ce qui est monté
1. **Réservoir, un seul `path`** (12 clés) sur le nouveau décor (section d'aile, kérosène en volume, roue éclatée) : coupe à `todefaut` sur la baie entière (`[8,76,-8]` d 330 az −58 el 20) → « Le morceau » la roue en bas, l'intrados en haut (`pile`, `[-16,50,-30]` d 260 el 6) → le morceau s'arrache de la bande (`hit` 0 → 1 en 0,45 s, power1.in, arrivé SUR `frappe2`) et la caméra le suit jusqu'au contact (`[-4,66,-34]` d 112 az −48 el 7, CLOSE ; `dent` 0,4, punch, jolt 0,35) → dans le kérosène (`plein` d 240, `kero` → 1) → glissement le long du réservoir plein → `s'enfonce` (dent 1) → le front (`wave` trigger → cède) avec la caméra le long de z → `cède` (culprit 2, fault, bulge, punch) → « ailleurs » tear + gush, la caméra descend sur le panneau (`panneau` CLOSE) puis le suit ; cercle `feutre-panneau`.
2. **La preuve sur la piste**, coupe à `topreuve` : le panneau au ras (d 8–10, el 8–20), `lit` réduit à **fs 6** (au lieu de 40 : plus de dalle ocre), `soot` 0 (avec la suie, tout le fond devient noir : essayé, a3), orbite de az −70 à −106 (on regarde vers le début de piste, le soleil derrière la caméra : pas de disque sous l'en-tête). « bombé » : el 8, le dôme de profil ; « trace » : el 18 au-dessus de la face.
3. **« Le titane… », coupe à `preuve:Le − 0,12` sur la section** (raccord : une pièce posée au sol → une autre) : état `BENCHED` (réservoir déchiré), `culprit` 1, `fault` 1 SUR « titane », lumière `[-36,30,-26]` fs 100 ; pose `[-40,14,-26]` d 340 az −48 el 18 : la lamelle au sol (y ≈ 1 180, rouge sur son halo), la roue (≈ 55 % de la largeur), sa plaie en haut (y ≈ 540) ; flèche `feutre-titane` de la lamelle à la plaie (`w 120 h 590 dx 10 dy −323`, calculée par projection, vue juste sur a4) ; punch « jamais ».
4. **« Et ça, personne ne l'avait prévu »** : la lamelle s'éteint, `culprit` 2, le réservoir s'allume rouge SUR « personne » ; la caméra monte de la roue au trou (`[-20,50,0]` d 260 el 9 → `[-2,60,26]` d 190 az −44 el 10). Rend la main à `todepuis` sur le réservoir déchiré, rouge, `culprit` 2 `fault` 1 = l'état de la coupe de fin.js (BENCHED) : fin.js coupe d'un gros plan du trou (az −44, d 190) à la baie entière (az −58, d 600) — changement d'échelle franc, même état.

### Un cran en dessous
- **111,6–117,7, le panneau sur la piste** : le panneau est grand et net, le dôme se lit, mais le fond reste un dégradé brun presque uni (le bitume flouté par `dof`, l'horizon en fine ligne sous l'en-tête) ; les feux d'axe qui devraient fuir derrière lui ne se lisent pas. Pistes : `dof: 0` sur ces poses, ou un `d` plus grand avec la piste et ses feux en fond — non vérifié (budget d'images atteint).
- **100,1–100,5, le contact en gros plan** (d 112) : posé sans planche après le resserrage (a1 était à d 150 : le morceau ≈ 30 % de la largeur).
- **119,8–121,9, la montée vers le trou** et la dernière image : vues sur poses d'essai (a3 « rise mid », « end hole »), pas dans le film monté.
- La moitié basse des plans du réservoir est le sol sombre (sous-titres) : la matière tient 440–1 160.

### Sons (pour le monteur-son)
- 97,84 coupe sur la baie · 99,65 → 100,1 le morceau qui s'arrache du pneu (lanières) · 100,10 choc sur l'intrados (souffle après « l'aile » ≈ 101,2) · 107,02 la paroi qui plie (après « s'enfonce ») · 108,25 → 109,74 le front dans le kérosène · 110,06 → 111,6 rivets qui sautent puis le jet · 111,62 coupe sur la piste (vent) · 117,66 coupe sur la roue · ≈ 118,05 la flèche au feutre · 120,62 le réservoir qui s'allume rouge (après « personne »).

### À changer ailleurs
- `src/fin.js`, commentaire de tête (raccord) : l'acte 3 ne finit plus sur le panneau posé sur la piste mais sur le trou du réservoir déchiré (même état que BENCHED) — rien à changer dans le code.

## Retouche du 15/11 (agent `retoucheur`, 12 images lues ; planches `.cache/planches/CR03/acte3-retouche/`)
- **111,6–117,7, le panneau sur un fond brun uni** → `dof: 0` (le `CLOSE` de P0 floutait tout le fond), caméra basse et plus près : P0 d 7,2 az −70 el 8 shift 0 ; `panneau` d 7 az −74 el 6 ; `bombe` d 7,2 az −80 el 4 ; `trace` d 7,2 az −86 el 9 (au lieu de 18 : l'horizon reste dans le cadre) ; `le2 − 0,14` d 7 az −88 el 9,5. Le panneau ≈ 80 % de la largeur, y ≈ 940–1 200 ; juste au-dessus du dôme, l'horizon de la piste avec ses feux et le morceau de pneu. `PFS` 6 inchangé, pas de soleil. Essais : téléobjectif (fov 8–12) écarté, le fond reste un aplat ; à d 6 le panneau entre sous les boutons. Vérifié à 115,3 (d 6,6, avant le dernier recul à 7,2, posé sans planche).
- **Heurté 99,1** → clé `réservoir + 0,3` retirée : une seule glissade de la baie (97,84) à la roue (99,42). `camera` : 68 → 60 °/s à la seconde 99 (le reste est la poursuite voulue du morceau). Vérifié à 99,2.
- **Heurté 111,0** → la caméra ne poursuit plus le panneau 42 unités plus bas : `intérieur` `[0,68,24]` d 185 el 4 shift 20, fin `[-8,50,30]` d 175 az −70 el 0 ; le panneau traverse le bas du cadre, la coupe le reprend posé. `camera` : seconde 110 58 → 35 °/s, 111 28 → 15. Vérifié à 111,0 (avant le réglage de `intérieur`, posé sans planche).
- **100,1–100,5** : vu à 100,35 — le morceau plaqué sur l'intrados, la bosse se lit. **119,8–121,9** : vu à 121,0 — le réservoir rouge n'est qu'un trait au bord droit (sous les boutons), le milieu du cadre est le sol sombre ; non retouché (hors liste), à voir sur le brouillon.
- Coupes et état inchangés ; couture d'entrée et de sortie intactes. `check` passe.

## Retouche du 15/11, passe « cadre plein » (agent `retoucheur`, 8 images lues ; planches `.cache/planches/CR03/acte3-retouche2/`)
- **100,1 « frappe », tranche floue + roue coupée** → la clé `frappe + 0,35` (d 112, CLOSE) devient `frappe + 0,2` sur la roue entière : `R([-40,44,-40])` d 280 az −50 el 6, sans flou ; la clé `derrière + 0,1` retirée (une seule montée de 2 s vers `plein`). La roue ≈ 70 % de la largeur, l'intrados et le morceau qui le frappe au-dessus (y ≈ 560). Vérifié à 99,6 / 100,1 / 100,4 / 101,2 / 102,0.
- **112,0–117,7, le panneau seul dans le vide** → plus près et à sa hauteur, poussé à gauche : P0 d 6,3 az −70 el 7 side 40 ; `panneau` el 6 ; `bombe` el 5 ; `trace` el 8 d 6,4 ; `le2 − 0,14` el 8,5 (shift 0 partout) ; `PFS` 6 → 12. Le dôme ≈ 90 % de la largeur à y ≈ 900–1 200, l'horizon de la piste et ses feux juste au-dessus (y ≈ 600), le bitume proche éclairé dessous. À el 10 l'horizon passe sous l'en-tête (essayé). Vérifié à 111,66 / 112,0 / 114,3 / 116,7 / 117,5.
- **121,5, le réservoir réduit à un trait** → section 3 : la clé `et2 − 0,1` devient `et2 − 0,3` (immobile tant que la flèche est tracée), la clé `personne` retirée, fin `R([-2,70,24])` d 210 az −50 el 22 shift −240 (au lieu de `[-2,60,26]` d 190 az −44 el 10). Le réservoir déchiré plein cadre, le kérosène, le trou rouge au milieu (y ≈ 460–1 180). Vérifié à 120,2 / 121,5 / 121,88.
- **Heurté 120,2** : une seule montée de 2 s au lieu d'une jambe de 0,6 s ; `camera` : 119 : 7, 120 : 20, 121 : 24 °/s (rampe régulière). À confirmer par `qa` sur le brouillon.
- Couture d'entrée intacte ; à la sortie, même état (BENCHED, culprit 2, fault 1), gros plan du trou un peu plus haut (az −50 au lieu de −44) : la coupe de fin.js sur la baie entière reste un changement d'échelle franc. `check` passe.

## Retouche du 15/11, passe « cadre plein » b4 (agent `retoucheur`, 7 images lues ; planches `.cache/planches/CR03/reprise/b4/acte3/`)
- **112–117, le panneau seul au milieu, la moitié basse sombre et vide** → le dôme remplit lui-même le bas, comme le CR04 (sujet sous les sous-titres) : P0 d 3,6 az −70 el 4 shift −170 ; `panneau` d 3,6 el 4 ; `bombe` d 3,5 el 3,5 ; `trace` d 3,4 el 7 shift −200 ; `le2 − 0,14` el 7,5. Le panneau ≈ toute la largeur, y ≈ 1 000–1 600 ; sa crête posée sur l'horizon de la piste (feux, morceau de pneu) à y ≈ 800–900. Vérifié à 111,6 / 111,633 (coupe propre) / 112,6 / 113,54 / 115,3 / 116,5 / 117,5 / 117,55.
- Essayés et écartés : fs 22–30 (dalle ocre, et le bas reste sombre : c'est le voile des sous-titres) ; el 12–16 sur « trace » (la moitié haute devient un aplat de bitume) ; « l'aile au-dessus » : à l'échelle vraie (panneau 1,5 u, aile à ≈ 13 u de haut) l'aile ne tient pas dans le même cadre qu'un panneau grand, et la piste est vide quand on le trouve (`alt` −100).
- Reste faible : le haut du cadre (440–800) est le ciel sombre au-dessus de l'horizon. Coupes, états et coutures inchangés ; aucune clé ajoutée.
