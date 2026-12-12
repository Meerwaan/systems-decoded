# 073 · siphon.js — journal du décor (le système)

## Fait
- **Écrit en une fois** (`src/siphon.js`, API du bouchon gardée : `buildSiphon() → { group, parts, A, update(p, time, px) }`).
- **La cuvette** : loft de super-ellipses (pied, cuvette, rebord roulé, intérieur jusqu'au fond), plateau arrière, réservoir attenant + couvercle, plaque de double chasse chromée (deux touches), lunette posée, abattant relevé contre le réservoir (`WC.seat.open` ignoré : relevé en permanence, sinon on ne voit jamais l'eau ni l'intérieur), caches de fixation. Porcelaine `solid` + `coat` 0,6, rugosité 0,24.
- **Le S** dans le plan x 0 (`WC.trap`, alésage 2,75) : tube d'eau, paroi en verre (rayons X), alésage gris pour la coupe.
- **`see`** : la porcelaine disparaît sous une ligne de coupe inclinée (plus haute à l'arrière, où est le S), avec une lèvre claire ; le verre (rim) ne se dessine que sous la ligne. À 0,45 : avant blanc jusqu'à ≈ 13 cm, arrière verre jusqu'à ≈ 36.
- **`halfWC`** : la moitié −x glisse de 24 cm et s'efface ; la face coupée (deux pièces : le S passe entre elles), l'eau a sa propre face coupée. Réservoir et abattant entiers.
- **`flush`** : phases dans `flushState` (rinçage du rebord, plan d'eau qui monte puis se vide en vortex, S plein avec traînées, bande claire qui file dans le tuyau noir, glouglou = niveau 19,5 sous le haut du passage 22, remplissage) ; 0 et 1 identiques.
- **La bonde** : grille inox (16 fentes), collerette chromée + corps PVC, écrou cranté, **le U** (axe : branche 155, coude centre (149, −7) R 6 → haut du passage −11 = `dip`, branche 143, bosse → plancher de sortie −6 = `crest`), tuyau de 40. Coupe `section` (moitié +z glisse de 9 et s'efface ; faces PVC claires, alésage sombre, eau pleine), `explode` en cascade verticale.
- **Lavabo** (siphon bouteille chromé, tube plongeur, eau en veille avec `litBasin`), **colonne** (Ø 11, culottes, colliers), **lueur de l'égout** (cœur + traîne, respire), **volutes** (150 instances le long d'un chemin colonne → tuyau → U → grille → pièce ; s'amassent et meurent contre l'eau ; fantôme à travers sol/mur avec `under`/`wall`), **évaporation** (6 filets), **filet de douche** (`rain`), **réglette** (barre + deux traits : haut du coude, crête).

## Planche p1 (8 images)
- WC plein (pose `wc`) : **une vraie cuvette**, blanche, dégradée, lisible. Le meilleur plan.
- `heart` (U éclaté en coupe, garde allumée) : fort, grand, vert seul.
- Coupe de la cuvette : le S se lit (alésage gris, eau verte), mais la pose `wcHalf` est trop près (réservoir coupé par le haut).
- Éclaté : lisible mais petit (16 % éclairé) — la colonne fait ≈ 40 cm, la bande du sujet 34 cm à d 150.
- Défauts : eau non allumée trop proche du gris des faces PVC ; traînées du S trop franches (sucre d'orge) ; volutes = boules ; collerette chromée qui bave.

## Planches p2 → p5 (corrections)
- Eau non allumée : plus froide et plus sombre (0x6f939c) + ligne claire à la surface (ménisque) ; traînées du S plus longues et plus douces ; collerette chromée satinée (plus de halo).
- Tuyau noir de la chasse : plus de « sucre d'orge » ni de néon — un **bouchon d'eau** de ≈ 55 cm, clair à sa tête, qui file du WC à la colonne (`flush` 0,1 → 0,72).
- Volutes : traînées orientées le long du chemin (colonne 0 de la matrice = tangente, 1.x = largeur), par rafales dans les tuyaux (jamais un tube néon), bruit plus fort, cœur moins rond. **Montée par la grille dans la pièce : se lit comme une vraie fumée** (p5, pose `rise` ci-dessous, 41 % éclairé). Bloquées : elles s'arrêtent net à la surface côté sortie, la poussée creuse cette surface (p5 « blocked », 78 %).
- Évaporation : filets fins, dans les branches ; eau basse → aux bouts de la corde, jamais par le trou du U.
- Filet de douche : fin et pâle (c'était une barre de néon).

## Poses qui cadrent (prêtes à coller dans `world.js`)
- première image, deux candidates : **A′** `{ tx: 0, ty: 28, tz: -25, d: 215, az: 34, el: -2, fov: 40, shift: -150 }` (basse, 47 % éclairé, le S dans le pied) · **B′** `{ tx: 0, ty: 28, tz: -22, d: 200, az: 30, el: 14, fov: 40, shift: -150 }` (53 %, on voit le tourbillon dans la cuvette ; à el < 10 le plan d'eau est sous le rebord, invisible). `POSE0` actuel : 30 %, cuvette petite.
- `wcHalf` : `{ tx: 0, ty: 24, tz: -28, d: 165, az: -72, el: 4, fov: 34, shift: 40 }` (82 %) · `wcTrap` : d 60 au lieu de 52.
- `exploded` : `{ tx: 152, ty: 25, tz: -23, d: 185, az: -36, el: 14, fov: 34, shift: 150 }` (colonne dans 440–1160, 34 %).
- `heart` (avec les levées de `LIFT`) : `{ tx: 149, ty: 11, tz: -23, d: 58, az: -16, el: 8, fov: 32, shift: 60 }` (55 %).
- l'air bloqué + `push` : `{ tx: 146, ty: -8, tz: -23, d: 70, az: -10, el: 20, fov: 32, shift: 60 }` ; la pluie qui refait la garde (`rain` 1, `level` 0,75, `litShower` 1) : même pose, el 16 → le plus beau plan vert.
- `rise` (climax) : `{ tx: 150, ty: 10, tz: -20, d: 120, az: -30, el: 6, fov: 40, shift: 60 }`. **Pas az +30** : la caméra sort par le mur de droite.
- `house` : `{ tx: 75, ty: 10, tz: -45, d: 430, az: -14, el: 10, fov: 40, shift: 0 }` avec `see` 0,8, `under` 1, `wall` 1, `section` 1 : les trois gardes vertes dans le cadre (20 %).

## Pas encore au niveau (franchement)
- **La coupe du U sous le sol est voilée** dès que `under` > 0 et que la caméra est dans la chape (poses `section`, `sectionLow`, `dip` : y caméra ≈ −3,5) : tout ce qui est sous y −7 passe derrière un voile gris clair (la face haute de la dalle en verre, `salle.js`). Avec `under` 0, la dalle cache le U. Lisible quand la garde est allumée ; l'eau non allumée y perd son contraste.
- Le plan de la colonne (`stack`) reste sombre (4–6 % éclairé) : l'air dans la colonne n'est qu'un fil rouge vu à travers le PVC ; la lueur de l'égout est hors cadre à ces poses.
- Le pied de la cuvette n'épouse pas le S (super-ellipse lisse) : le S ne se lit que par `see`.
- L'éclaté est petit dans le cadre (15–25 % de la largeur) : une cascade verticale d'une bonde de 11 cm ne peut pas faire 60 %.
- Images lues : 38 (au-dessus des 30).

## À changer ailleurs
- `plan.js` `EXPLODE` : les levées réelles sont dans `siphon.js` (`LIFT`) — grille 39,5, écrou 33,5, corps 25,5, coude 20 (le coude ressort au-dessus du receveur, 4 cm, sinon il reste caché dans la boîte du receveur), tuyau −6. Ligne : `grille: { lift: [0, 39.5, 0], delay: 0 }, nut: { lift: [0, 33.5, 0], delay: 0.08 }, body: { lift: [0, 25.5, 0], delay: 0.16 }, u: { lift: [0, 20, 0], delay: 0.24 },`
- `world.js` `VIEW` (lignes exactes) :
  - `exploded: { ...P, ...T(152, 25, -23), d: 185, az: -36, el: 14, fov: 34, shift: 150 },`
  - `heart: { ...P, ...CLOSE, ...T(149, 11, -23), d: 58, az: -16, el: 8, fov: 32, shift: 60 },`
  - `wcHalf: { ...P, ...T(0, 24, -28), d: 165, az: -72, el: 4, fov: 34, shift: 40 },`
  - `wcTrap: { ...P, ...CLOSE, ...T(0, 22, -28), d: 60, az: -72, el: 6, fov: 34, shift: 60 },`
  - `rise: { ...P, ...T(150, 10, -20), d: 120, az: -30, el: 6, fov: 40, shift: 60 },`
  - `house: { ...P, ...T(75, 10, -45), d: 430, az: -14, el: 10, fov: 40, shift: 0 },` (état : `see` 0,8, `under` 1, `wall` 1, `section` 1, `lit*` 1)
  - à la planche des quatre premières images : A′ et B′ ci-dessus à côté de `POSE0`.
- `salle.js` : la dalle et la chape aux rayons X (`under` ≥ 0,8) ne doivent pas voiler ce qui est dessous quand la caméra est dans l'épaisseur du sol : faces de verre sans `base` (asShell, `through` 0) ou faces hautes de la chape/dalle masquées à `under` ≥ 0,9. Sinon, poses de coupe avec la caméra au-dessus du carrelage.
- `docs/catalogue.md` : « **La cuvette de WC et ses siphons** `073/siphon.js` — cuvette posée en porcelaine pleine (réservoir, abattant relevé, plaque de chasse), coude en S moulé et son eau ; rayons X par le pied (`see`), coupe en deux (`halfWC`), chasse phase par phase (`flush`) ; bonde de douche (grille inox, écrou, corps, U) éclatée (`explode`) et coupée (`section`, `level`, `push`) ; siphon bouteille (`litBasin`) ; colonne et lueur d'égout (`sewer`) ; volutes d'air d'égout (`gas`, `through`) ; évaporation (`vapor`), filet (`rain`), réglette (`ruler`). »

## Retouche du 12/12 (retoucheur)
- **La menace manque à la première image** → `gasWC` (nouveau nombre, 0–1) : 90 volutes signal (même shader que `gas`) le long du tuyau noir depuis la colonne, puis du S en remontant sa branche de sortie, juste derrière le plan de coupe (x +0,5 : la face coupée les rogne à l'alésage) ; elles s'arrêtent net (empilées sur 3 cm) contre la première eau rencontrée côté égout : le front de la chasse s'il est passé le déversoir, sinon la surface avant le déversoir. Rafales (jamais un tube néon), fantôme à travers le tuyau sous le sol × `under`. **Vérifié** `.cache/planches/073/retouche/apres1.jpg` (1–2) et `apres2.jpg` (1–2, à 0,04 et 0,073 s : continues) : avec `flush` 0,2 le S est plein jusqu'au cornet, l'air ne se voit que sous le sol (y > 1360, sous les cartes d'accroche) ; avec `flush` 0, colonne rouge dans la branche de sortie contre l'eau verte, 71 % éclairé.
- **Plan de la colonne sombre** → la colonne a un liseré de lumière (× `under`/`wall`) et la lueur de l'égout qui remonte son PVC (× `sewer`) ; volutes de la colonne plus grosses (10,5) et plus franches (× 0,55, rafales ≥ 0,45, fantôme × 1,1). **Vérifié** `apres2.jpg` (3) : pose C 50 % éclairé, le tuyau du WC rouge qui rejoint la colonne rouge.
- **Éclaté qui sort par l'en-tête** → `LIFT.grille` 39,5 → 36,5 (même écart de 4,4 cm que les autres) ; pose d 175, shift 150 : grille → coude de y 452 à 1160. **Vérifié** `eclate.jpg` (1).

### À changer ailleurs
- `world.js` FIRST, après `gas: 0,` : `gasWC: 1, //    the sewer air on the WC side: up the black drain and the S's outlet leg, stopped dead against the S's water (0 none … 1 thick)`
- `world.js` FIRST : `flush: 0,` au lieu de `flush: 0.2,` (sinon l'air reste sous le sol).
- `world.js` `SP` : ajouter `gasWC: 0,` ; `apply` : `SP.gasWC = S.gasWC;` ; `BENCHED` : ajouter `gasWC: 0,`.
- `world.js` VIEW : `exploded: { ...P, ...T(152, 24, -23), d: 175, az: -30, el: 10, fov: 34, shift: 150 },` · `stack: { ...P, ...T(45, -50, -70), d: 230, az: -30, el: 8, fov: 40, shift: 40 },` (état : `under` 1, `wall` 1, `gas` 0,8, `gasWC` 0,8, `sewer` 0,8).
- `plan.js` EXPLODE : `grille: { lift: [0, 36.5, 0], delay: 0 },`

## Retouche du 13/12 (retoucheur, film entier)
- **L'air rouge de POSE0+FIRST jusqu'à y ≈ 1900, sous les cartes** → les volutes de `gasWC` ont leurs propres matières (`wVolMat`, `wGhostMat`, uniforme `uClip` = `halfWC`) : quand la cuvette est coupée et que la caméra est au-dessus du carrelage (y caméra > 5 → 20 cm), elles partent du sol (fondu sur 6 cm sous y 0). La caméra qui plonge sous le carrelage (DRAIN 2 s, colonne 25 s) les voit entières ; la chute (`halfWC` 0) n'est pas touchée. **Vérifié** `.cache/planches/073/retouche/a1.jpg` (0,04 = 72,33, 2,0 intact), `a2.jpg` (25,0 intact), `a8.jpg` (70,3 et 0,04).
- **Rayures moirées sur la face coupée de la porcelaine en gros plan (6,0)** → `capMat.userData.finish = false` et `boreMat.userData.finish = false`. **Vérifié** `a2.jpg` / `a6.jpg` (6,0 : face et alésage lisses).
- Volutes du climax : **pas tournées**. Elles sont déjà orientées à l'écran (le shader projette la tangente) ; ce qui les perdait en contre-jour, c'est le mélange additif (rouge + fenêtre claire = blanc). Le climax est recadré dans acte3.js sur le mur de faïence sombre.

## Reprise lourde v3 (13/12, standard 064)
Merwan sur le rendu : « c'est quoi cette qualité de merde ». À 270 px (`.cache/planches/073/v2/k2.jpg`) : cuvette = boîte crème sommaire, siphon en coupe abstraite ou en verre presque tout le film. Sauvegarde du fichier d'avant : `.cache/planches/073/v3/siphon/siphon-avant-v3.js`.
Plan : cuvette refaite en volumes tournés (bol en œuf sous un rebord à bandeau, pied à taille fine, **coude en S en tube elliptique qui ressort sur les flancs**, plateau arrière, réservoir loft arrondi + couvercle + plaque chromée, lunette épaisse, abattant relevé avec sa jupe, charnières chromées, cache-vis) ; tous les tuyaux pleins en PVC (trois gris : U blanc cassé, tuyaux gris moyen, colonne gris foncé), manchons et colliers, cale sous le U ; plus aucun fantôme lié à `under`/`wall` ; nouveau `xray` (PVC en verre, eau pleine + ses surfaces) ; plus d'émission hors eau allumée et air d'égout ; panache du climax en fumée éclairée (mélange normal, ombrée côté fenêtre).

### Fait (v3)
- **Cuvette** : bol en œuf (`EGG_OUT`) sous un rebord à bandeau roulé (`BAND`), pied à taille fine et base évasée (`PED`), **S moulé = tube elliptique** le long de `WC.trap` (`ellTube`, demi-largeur 8,6, rayon dans le plan 4,4) : sa branche de sortie ressort au dos du pied, **le S se lit sur le flanc** (p3 « wc flanc »). Plateau arrière, réservoir en loft arrondi (`CIST`, sq 5) + couvercle + plaque double chasse chromée, lunette épaisse (2,4, bord roulé), abattant relevé avec sa jupe, charnières chromées, cache-vis. Émail `0xe7e6e1`, clearcoat 0,7, rugosité 0,22 (à `0xf4f1ea` il brûlait en crème dans le soleil : p1/p2). Coupes `capA`/`capB` recalculées sur le nouveau profil (le dos du S jusqu'au plateau).
- **Plan d'eau** : disque éclairé (MeshStandard patché, eau sombre `0x4b7782`, quatre bras d'écume blancs, gorge plus sombre, entonnoir) — se lit en vue coupée (p3/p4 « hook C »), encore faible en vue haute entière.
- **Bonde** : grille chrome rugosité 0,10 (reflet net, vis centrale), écrou PVC clair cranté, corps PVC + collerette chrome, **U PVC blanc cassé satiné** `0xdcdcd6`, écrou de raccord cranté, **cale** sous le U (reste en place à l'éclaté), tuyau de 40 gris moyen avec **deux colliers** (bride au béton) et un manchon ; WC : tuyau Ø 11 gris PVC (plus noir), manchon, joint caoutchouc au sol ; colonne gris foncé `0x6a7075`, manchons, colliers. Trois gris : U clair, tuyaux moyens, colonne foncée.
- **Plus aucun fantôme** : passes `depthTest:false` des volutes supprimées, liseré émissif de la colonne × `under`/`wall` supprimé ; `under`, `wall` ne font plus rien ici.
- **`xray`** (nouveau) : U, corps, tuyau de 40, tuyau du WC, colonne passent en verre (bord fin encre, face proche seule), le solide s'efface (`op`) ; l'eau du U reste pleine avec **ses deux surfaces** (disques horizontaux découpés à l'alésage, dans les branches ou en corde dans le coude, ± `push`) ; l'eau de la chasse dans le tuyau du WC n'existe qu'à travers le verre. Repli de test : `globalThis.SD.force.xray` tant que `world.js` ne passe pas `xray`.
- **Néon** : seulement eau allumée (`lit*`) et air d'égout ; ruban de chasse, ménisques, liseré de colonne ne sont plus émissifs (couleur diffuse). Lèvre de `see` 0,85 → 0,45. Lueur `sewer` 1,5 → 1,2 au cœur, traîne 0,35.
- **Panache du climax** : 150 bouffées en mélange normal (plus additif : il ne blanchit plus devant la fenêtre), ombrées côté fenêtre (fausse normale bosselée), cœur chaud près de la grille, montée 96 cm + 7 cm/s, s'élargit (taille 2,6 → ≈ 40), tourne, penche vers la pièce. `through` règle la hauteur atteinte (150 cm à 1) ; seal refait (`level` ≥ 0,5) : **coupé net au ras de la grille**, le reste monte et s'éteint avec `gas` (p2 « climax coupe net »).

### Planches v3 (30 images lues)
- p1 (8) : premier jet, cuvette reconnue mais crème, tourbillon illisible, volutes de 40 trop larges.
- p2 (8) : corps de bonde en verre OK, chasse dans le tuyau en verre OK, panache coupé net OK ; porcelaine qui brûle, silhouette « verre à pied ».
- p3 (8) : `.cache/planches/073/v3/siphon/p3.jpg` — la planche de référence (cuvette entière, flanc, hooks C et A, U en X allumé, cœur en coupe, climax, bonde au soleil).
- p4 (4) : `see` 0,45 OK (S bleu dans le pied), `halfWC` 0,5 (fantôme en transition, comme avant), hook C allumé 90 %, colonne en `xray` (air rouge dans les tuyaux de verre).

### Poses v3 (prêtes à coller)
- `wc: { ...P, ...T(0, 40, -28), d: 215, az: -34, el: 10, fov: 34, shift: 0 },` (cuvette entière ≈ 80 % de la largeur, réservoir compris)
- `exploded: { ...P, ...T(153, 22, -23), d: 150, az: -30, el: 12, fov: 34, shift: 120 },`
- `climax: { ...P, ...T(148, 42, -20), d: 125, az: 8, el: -4, fov: 44, shift: 120 },` (grille en bas, panache jusqu'en haut ; variante contre-jour `T(145, 45, -20), d 150, az 20, el 4, fov 40, shift 60`)
- `xray` sur le coude : `VIEW.section` tel quel avec `under` 1, `xray` 1, `litShower` 0,8 (p3) ; ou `VIEW.heart` avec `explode` 1, `xray` 1.
- **Première image, deux candidates** :
  - **C (coupe)** `{ tx: 0, ty: 24, tz: -28, d: 175, az: -68, el: 22, fov: 40, shift: -150, side: 0, roll: 0, drift: 0, dof: 0 }` + `halfWC` 1, `flush` 0,1, `gasWC` 1, `under` 1, `sewer` 1, `litWC` 0 (tourbillon lisible, 89 %) ou 0,8 (S vert, 90 %) : la cuvette coupée blanche, le tourbillon, le S, l'air rouge arrêté contre l'eau.
  - **A (entière, haute)** `{ tx: 0, ty: 22, tz: -22, d: 165, az: -30, el: 32, fov: 40, shift: -150, … dof: 0 }` + `flush` 0,2, `xray` 1, `under` 1, `gasWC` 1, `sewer` 1 (97 %) : la cuvette pleine, l'air rouge dans le tuyau de verre sous le sol ; tourbillon encore faible à 270 px.

### Pas encore au niveau (franchement)
- Dans le soleil de la salle, la porcelaine garde une dominante chaude (crème clair) sur les vues 3/4 ; la lumière est à salle.js/world.js.
- Tourbillon peu lisible en vue entière haute (hook A) ; net en vue coupée (hook C).
- `halfWC` en transition : la moitié qui glisse est un fantôme translucide sur l'autre (comme v2).
- Éclaté : ≈ 30 % de la largeur au plus (colonne de 36 cm dans la bande 440–1160).
- Volutes du tuyau de 40 un peu plus larges que l'alésage vues en coupe.
- `npm run check` passe ; contraste de l'en-tête signalé à 4,02 s (fond clair derrière le HUD dans le cadrage actuel des actes).

## À changer ailleurs (v3)
- `world.js` FIRST, après `ruler: 0,` : `xray: 0, //     the PVC (U, drain body, pipes, stack) turns to glass: the water inside seen solid, its surfaces (0 solid … 1 glass)`
- `world.js` : `SP` ajouter `xray: 0,` ; `apply` : `SP.xray = S.xray;` ; `BENCHED` et `STAGED` : ajouter `xray: 0,`.
- `world.js` FIRST : `flush: 0.1,` (bras d'écume dès l'image 1, l'air encore arrêté au déversoir ; à 0,2 le S coule plein et l'air est repoussé sous le sol).
- `world.js` VIEW : `wc`, `exploded`, `climax` ci-dessus ; POSE0 : candidate C ou A sur la planche des quatre.
- Climax (acte 3) : depuis `VIEW.section` (`level` 1 → 0,45, `vapor` 1, puis `through` 0 → 1 : les volutes passent le coude), `shot` de ≈ 2,5 s en `power2.inOut` vers `VIEW.climax` qui suit le panache qui monte (il atteint ≈ 1 m en 3 s) ; puis `rain` 1 + `level` → 1 + `litShower` 1 : la base coupée net à la grille, `gas` → 0 en 0,8 s.
- Actes : plus de fantôme à travers sol et mur — tout plan qui doit voir l'air ou l'eau DANS un tuyau (colonne `VIEW.stack`, `plunge`, l'air dans le tuyau du WC) monte `xray` (ou compte sur la découpe de salle.js).
- `docs/catalogue.md` : « **La cuvette de WC et ses siphons** `073/siphon.js` — cuvette posée en porcelaine émaillée pleine (bol en œuf, rebord à bandeau, pied à taille fine, S moulé visible sur le flanc, réservoir arrondi, plaque double chasse chromée, lunette, abattant relevé, charnières) ; X par le pied (`see`), coupe (`halfWC`), chasse phase par phase (`flush`) ; bonde de douche chromée, U PVC satiné sur sa cale, tuyaux et colonne PVC pleins avec manchons et colliers ; éclaté (`explode`), coupe (`section`), PVC en verre (`xray`) ; gardes allumées (`lit*`), air d'égout dans les tuyaux et panache de fumée éclairée (`gas`, `gasWC`, `through`). »

## Retouche du 13/12 (passe 2 au standard 064)
- Porcelaine crème → la clé du studio neutre (world.js) et le vernis `coatRough` 0,1 → 0,14 (l'étoile brûlée sur la lunette au soleil) ; vérifié cles-v3c, vignettes 2-3 (blanc qui grisaille dans l'ombre).
- U en X « dalle néon » → l'eau du U émet 0,38 au cœur + 1,15 × Fresnel au bord + 0,95 sur la bande de surface (≤ 2,48), plus 1,2 partout ; vérifié cles-v3c, « 6 xray NEW » (pose xB).
- Tourbillon illisible → trois bras qui spiralent (`sdR` × 15) et l'écume garde son blanc sous `litWC` (émission × 1 − 0,85 écume, diffus non assombri) ; vérifié cles-v3c, vignette 1.
- Panache → éclairé depuis la fenêtre quel que soit l'axe (`uLw` = −SUN.dir, passé en vue dans le shader), liseré de soleil côté fenêtre, plus clair dans le faisceau (`vB`, distance à l'axe fenêtre → SUN.dir), diffusion en contre-jour ; vérifié cles-v3c, « 7 climax NEW ».

## Retouche du 13/12 (passe 3 au standard 064 ; siphon.js + world.js VIEW.bonde ; salle.js inchangé)
Planches `.cache/planches/073/v3/retouche3/p1…p4.jpg`, finale `planche-073.jpg` (+ `.json`, même 6 vignettes, bonde à sa nouvelle pose).
- « b bonde chrome » (grille ≈ 35 %, gris terne) → `VIEW.bonde` `T(155, 5, -23), d 52, az 60, el 14, fov 36, shift -40` (grille ≈ 60 % de la largeur, son bord dans le soleil, le receveur et la pièce floue derrière) ; grille en vrai chrome `solid(0xe6eaed, { metal: 0.75, rough: 0.08, env: 2.2 })` (était chrome() 0,5 métal : satiné gris). Vérifié planche-073 vignette 3, p4 (éclaté de contrôle : la grille reste lisible). Écarté : az 90 el 30 (dans le faisceau, voilé), d 40–42 (grille 85 %, plus de fond).
- « b U PVC plein » (brun dans l'ombre) → une lumière rasante par la découpe du sol (`uKey`, SpotLight 0xfff6ec, 2 600, portée 70 cm, cône 0,62, ombre 1024) en (170, −1,5, −2) vers le creux du U, × `under` × (1 − `xray`) × (1 − `explode`) : le U gris clair satiné, son dégradé et son reflet, la cale éclairée, la tranche du sol autour. Vérifié p1, p3, planche-073 vignette 4 ; « U rayons X » et image 0 (73 %) inchangées.
- « c climax » (panache mince, pâle, brun) → shader du panache : rouge signal gardé sur la face à l'ombre (0,1 → 0,32 + 0,7 × lumière), diffusion en contre-jour modulée par le bruit, faisceau élargi (26–52 → 30–85 cm), cœur 0,8 → 0,6, alpha × 1,3 ; montée 96 + 7/s → 118 + 9/s (≈ 1,5 m), `reach` 150 → 175, rayon 0,15 → 0,17 × h, taille 2,6 + 0,34 h → 3 + 0,33 h, plus de balancement. Vérifié p2 (pose large, pose proche, `through` 0,5, `rain` 1 + `level` 1 : coupé net au ras de la grille), planche-073 vignette 6.
- Pas encore : le dessus de la grille ne renvoie pas la fenêtre (elle n'est pas dans l'angle de réflexion à el 14 ; à el 30 la caméra entre dans le faisceau) ; `VIEW.section` (coupe + règle) reçoit aussi `uKey`, non vu sur planche.
- À changer ailleurs : `acte2.js` l. 17-18 (le plan de l'acte force d 78 / 72 : grille ≈ 43 %) : `const BONDE_IN = { ...VIEW.bonde, ...P, d: 58 };` et `const BONDE = { ...VIEW.bonde, ...P, d: 52 };`.

## Retouche du 13/12 (retoucheur, après la reprise v4 ; sauvegarde `scratchpad/siphon-avant-retouche.js`)
- **Reflet brûlé de la lunette (12,1–13,07)** → `porc` accepte `coatRough` ; la lunette (`seatP`, `seatM`) à 0,2 (le reste de la porcelaine à 0,14). Vu à 12,6 (`retouche/r1.jpg`) : l'étoile s'est adoucie, une tache claire reste sur l'avant de la lunette au soleil.
- **Le panache du climax trop étroit (27–53 % pendant qu'il naît)** → panache élargi : `rr` 0,17 → 0,27 × hh, `size` 0,33 → 0,5 × hh. Vérifié avec les nouvelles poses de l'acte 3 à 46,3 · 46,6 · 47,6 · 48,2 · 48,3 (`r3.jpg`, `r4.jpg`) : ≈ 70–85 % de la largeur dès 46,3 ; à 13,5 (acte 1) il passe de ≈ 20 à ≈ 40 %.

## Retouche du 13/12 (v5, après le brouillon ; sauvegarde `.cache/planches/073/v5/retouche/avant/siphon.js`)
- **Panache du climax, « masse orange floue »** → chaque bouffée a un bord (contour en chou-fleur : `smoothstep(0,56, 0,76)` au lieu de 0,3 → 1,0), une face d'ombre plus profonde (`shade` 0,2 + 0,9 × lit, bord côté ombre assombri), une valeur propre (± 18 % par bouffée) ; un **cœur** : `rf` (0 sur l'axe … 1 au bord) — bouffées du cœur plus grosses, plus opaques, plus chaudes (`g`), celles du bord plus fines et plus transparentes ; bouffées plus petites (0,5 → 0,4 × hh), panache plus large (`rr` 0,27 → 0,36 × hh), alpha × 1,6. **Vérifié** `.cache/planches/073/v5/retouche/c1.jpg`, `c2.jpg`, `c3.jpg` (46,5 · 47,5 · 48,2 : volutes distinctes, sommets éclairés, dessous sombres). Touche aussi les plans où le panache sort de la grille (acte 1, 8–14 s ; fin 54,6–56) : non relus.
- 0,04 et 72,33 : identiques pixel pour pixel à avant la retouche (rendu nu, `loop-bare-avant.jpg` / `loop-bare.jpg`).
