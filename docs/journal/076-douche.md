# 076 · douche.js — journal du décor

2026-12-13. Agent décor, fichier `episodes/076-mitigeur-thermostatique/src/douche.js` (contrat : `docs/076-decors.md` § douche.js).

## Lu
recette-agents, regles-image, standard-064 + `.cache/planches/073/v6/rendu-064.jpg`, 076-decors (haut + ma section), journal architecte, bouchon, plan.js, world.js ; du 073 : tête de salle.js, `makeRain` / `makeFilm` / `makeShaft` (idiome), `update` de salle, tête d'habillage.js ; build3d (solid, glow, glass, asShell, lineMat).

## Décisions
- **Rayons X à travers le mur : pas `depthTest:false`** (il dessinerait les tuyaux PAR-DESSUS la barre du mitigeur, le lavabo, la main). Méthode : un **décalage de profondeur vers l'œil** dans le vertex shader (`pierce`) — le point garde sa place à l'écran, sa profondeur avance de `b` cm le long du rayon : b = 8,5 / |dir.z| pour les tuyaux (traverse la faïence à 6 cm, pas la barre à 10–13 cm devant), 28 cm fixes pour l'intérieur du réservoir. (Le `glow` du kit ignore `o.depthTest` : c'est pour ça que les tuyaux du bouchon ne sortaient pas.)
- Lisibilité sur la faïence claire : chaque tuyau a une **rainure sombre** douce derrière lui, le réservoir un **fond sombre** (la porcelaine devient du verre sombre) : clair sur sombre.

## Construit (une écriture + des Edit)
- **La salle du 073** importée telle quelle ; ancienne colonne cachée par `OLD_COLUMN` — vérifié de face (az 0, x 165) : plus rien de la barre, de la rampe ni de la pomme du 073, la faïence intacte.
- **La paroi** : peau réfléchissante (standard noir en additif : seuls le panorama, la fenêtre et la clé s'y reflètent — la fenêtre se voit dans le verre en contre-plongée), buée qui monte avec `steam` (bord irrégulier, plaques, grain), gouttelettes (lentilles avec reflet, fondues en moyenne sous le pixel), coulures qui ont essuyé la buée, éclairée par le rayon de soleil (qui traverse le pied de la paroi) et par la fenêtre derrière (contre-jour) ; chants 8 mm vert pâle, profilé chromé au mur, joint au sol, barre de stabilisation en haut vers le mur du fond, pince.
- **Le mur aux rayons X** (`xwall`) : colonne chaude (`signal`, gonfle et s'éclaire avec `hot`), colonne froide sous le té (froide pour le mitigeur + ce que boit le WC), froide au-dessus du té (`cold` : s'amincit, ralentit, moins de traits), branche vers le WC (passe derrière la colonne chaude à z −78, puis ressort au robinet d'arrêt), té ; chacun = eau pleine à traits qui courent + rainure sombre + coque de verre (deux traits). Robinet d'arrêt chromé et flexible tressé : pleins, toujours là ; l'eau du flexible aux rayons X.
- **Le réservoir** : la porcelaine devient du verre sombre (fond sombre + arêtes en traits), dedans l'eau (niveau `cisternLevel`, surface claire, rides quand il boit), robinet flotteur et son flotteur qui suit l'eau, clapet de chasse (cloche qui se lève pendant la vidange, tige), et le jet du robinet flotteur qui entre pendant le remplissage.
- **Le jet** : 380 filets du plateau de la pomme (plan.js HEAD, incliné 8°) au receveur, chauds là où le soleil traverse leur pied, plus vifs vus contre la fenêtre ; 140 éclaboussures au receveur, 70 sur les doigts (les filets s'arrêtent sur la main) ; film d'eau à anneaux autour du pied ; `flow` ↓ : moins de filets, plus courts, qui se cassent en gouttes, puis seules des gouttes tombent du plateau (×3, larges ×2,6).
- **La vapeur** : 84 volutes procédurales (fbm déformé, pas de texture), montent et dérivent vers la fenêtre, prennent le soleil et le contre-jour, s'effacent près des murs, du receveur, du plafond et de l'objectif ; plafonnées (jamais un voile qui bave).
- **La main** : avant-bras gauche d'enfant (Ø ≈ 4,3 × 3,4 au poignet), paume charnue, éminences, 4 doigts × 3 phalanges + pouce, jointures, ongles, peau mouillée (vernis + sheen), manche de pyjama en maille remontée au coude qui s'efface avant l'épaule ; entre par la droite de la douche (axe vers +x −z, de profil dans les poses à az 45–70) ; `reach` 0 : recule de 15 cm le long du bras et 4 cm plus bas, les doigts se replient, le poignet se cabre.

## Nombres lus
`room` (tout ce qui est à moi suit la lumière de la salle : chromes, peau, jet, buée, vapeur) · `sun` (rayon sur jet, film, vapeur, buée) · `flush` (WC du 073, niveau du réservoir, clapet, flotteur, branche « qui boit » de 0,05 à 0,95) · `xwall` (mur et réservoir aux rayons X) · `cold`, `hot` · `heat` (teinte du jet vers `signal`, 0,45 au plus, au carré : jamais un chiffre) · `flow` · `steam` (vapeur + hauteur de la buée) · `kid` (opacité du bras) · `reach` · `safe` (jet, film et main en `veille`) · `mood` (passé au 073).

## Planches (12 images lues sur 30)
e1 état des lieux ; e2 vapeur, branche ; e3 candidates, main de près ; e4/e5 voile en contre-jour → buée et vapeur reprises ; e6 chaîne aux rayons X, gouttes ; e7 les quatre candidates de l'architecte + H1, H5 ; e8 ancienne colonne ; e9 diagnostic des gouttes ; **planche finale** `.cache/planches/076/douche/planche-finale.jpg` (avec en-tête, 270 px).
- Ce qui a raté et pourquoi : volutes en boules de coton (bruit trop contrasté, puffs petits) ; voile blanc plat en contre-jour large (buée et volutes basses prises dans le rayon × la fenêtre) ; branche invisible (z −78 : 10 cm derrière la faïence, au-delà du décalage) ; jet éteint à `flow` 0,15 (deux seuils multipliés) ; gouttes trop pâles (étalées sur l'obturateur).

## Éclairé (FIRST, vraie image, mitigeur du collègue dedans)
A 27–28 % (passe de justesse) · B 71 % · C 32 % · D 37 % · **H5 72 %** · H1 68 %.

## Poses qui cadrent sur le vrai décor
- **Accroche, je propose H5** (main + paroi embuée + WC + fenêtre, contre-jour) : `{ tx: 112, ty: 96, tz: -30, d: 175, az: 66, el: -6, fov: 46, shift: -180, side: 0, roll: 0, drift: 0, dof: 0 }`. A tient (27 %) mais la fenêtre n'y est pas ; le WC n'y est pas non plus.
- **wallAll** (toute la chaîne en un cadre : réservoir, flexible, robinet d'arrêt, branche, té, deux colonnes jusqu'au mitigeur) : `{ ...P, ...T(72, 62, -66), d: 330, az: 8, el: 5, fov: 40, shift: -40 }`.
- **wallMix** : celui de `VIEW` (az 14, x 135) a la caméra à x 193, devant la serviette du 073 sur le mur de droite (gros tube gris au premier plan) → `{ ...P, ...T(125, 65, -66), d: 230, az: -10, el: 6, fov: 40, shift: -60 }` (propre, e6).
- `wallWC`, `kid`, `kidLow`, `climaxWide`, `calm`, `path` de `VIEW` : bons tels quels.

## Pas encore au niveau (franchement)
- **La main de près fait mannequin** (d < 60 : doigts en capsules lisses). À d ≥ 95 (`kid`, `kidLow`, accroche) elle se lit comme une main d'enfant. En plan large (B, `climaxWide`), la manche qui s'efface se devine.
- Les gouttes de la fin (`flow` 0) se voient en plein écran, à peine à 270 px.
- Pied de la paroi : la buée prise dans le soleil fait une plaque chaude à bord net (le bord du rayon) — vrai, mais à surveiller en contre-jour très bas (az ≥ 75, el ≥ −4 : voile, H3 91 %).

## À changer ailleurs
- `episodes/076-mitigeur-thermostatique/src/plan.js` : le bras entre par la droite de la douche, axe vers +x −z ; la position « retirée » réelle →
  `export const HAND = { under: [146, 112, -26], back: [159, 103.5, -32.5] };` (douche.js ne lit plus `back` : il recule le long du bras ; la ligne garde le contrat vrai pour les actes).
- `episodes/076-mitigeur-thermostatique/src/world.js`, dans `VIEW` :
  `wallMix: { ...P, ...T(125, 65, -66), d: 230, az: -10, el: 6, fov: 40, shift: -60 },`
  `wallAll: { ...P, ...T(72, 62, -66), d: 330, az: 8, el: 5, fov: 40, shift: -40 },`
- `docs/076-actes.md`, candidates : ajouter **E** `{"at":0.04,"label":"E main, paroi, WC, fenêtre","pose":{"tx":112,"ty":96,"tz":-30,"d":175,"az":66,"el":-6,"fov":46,"shift":-180,"side":0,"roll":0,"drift":0,"dof":0}}` (72 %).
- `docs/catalogue.md` : `076/douche.js` — l'enveloppe de douche sur la salle du 073 : paroi de verre embuée (buée, gouttes, coulures, reflets), plomberie dans le mur et intérieur de réservoir aux rayons X « à travers » (méthode `pierce`), jet de pomme pluie qui s'arrête en gouttes, vapeur en contre-jour, avant-bras d'enfant ; nombres `room sun flush xwall cold hot heat flow steam kid reach safe mood`.

---

## PASSE 2 (13/12, retouche du chef : la planche reculait sur le 064)

Liste fermée : bras poupée · pénombre brune · parasites au sol · jet sur le WC · première image. Planche finale relue : `.cache/planches/076/douche/passe2.jpg` (spec `passe2.json`). 14 images lues sur 30 (image0, planche-finale, 064, p1–p7, d1, d2, passe2 ×2).

### Fait
1. **Le bras** : plus de manche (un tube de pyjama sous une douche qui coule = mannequin). Avant-bras nu qui se fond avant le coude (alpha 9 → 19 cm du poignet), peau plus claire et moins orange (`0xe4d0c6`), teinte peinte par sommet (paume et bouts des doigts plus rosés, pli du poignet, dessous de l'avant-bras plus pâle), et la lumière À TRAVERS la peau au contour (rouge chaud au bord, `uSss` suit le soleil, 0 en `safe`). Émissif presque nul. `update(reach, kid, safe, room, lit, A, B)`.
2. **La lumière** : la vitre dépolie devient une **RectAreaLight** de sa taille (jour froid `0xd2def2`, 15 × room), un **HemisphereLight** froid (0,3 × room), le rebond chaud de la tache de soleil sur le receveur (point, 0,05e4 × sun·room). La faïence se lit, en dégradé depuis la fenêtre.
3. **Parasites** :
   - les **anneaux au sol** = MON film d'eau (`ring` en contours) → supprimés : un reflet mouillé qui frémit + l'impact, sans contour ;
   - les **traits néon au sol** = MA branche vers le WC (y 20, le long du mur) en tirets vifs → un tuyau plein d'eau : noyau doux continu (`uK` 0,16 → 0,52, `uBase` 0,55, période 16), coque visible ; idem colonne froide basse et flexible ;
   - **le disque blanc sur la main** (dans TOUTES les poses à contre-jour, déjà sur `image0` B, C, E) = le **miroir du 073** (métal, rugosité 0,1) qui renvoyait la clé du studio et le spot du soleil comme une ampoule, vu à travers la paroi. Corrigé de chez moi, sur l'uniforme et le shader de SON matériau (salle.js non édité) : plus de spéculaire direct dans le miroir (`customProgramCacheKey` propre), reflet de fenêtre 3 → 1,8 ; reflet de fenêtre de la faïence 1,4 → 0,7 ; et plus de lumière directe dans la peau de la paroi non plus.
4. **Jet sur le WC** : `climaxWide` et `calm` refaites (lignes ci-dessous) : la douche et le WC sont deux lieux (calm : WC à gauche, lavabo, paroi, douche à droite).
5. **Première image** : deux candidates (ci-dessous).

### Poses (lues sur `passe2.jpg`)
- **POSE0 cand. 1 (P1c), éclairé 66 %** : la fenêtre en source à gauche (lumière qui a un endroit), la main sous le jet, la barre chromée et sa manette à droite (≈ 45 % de la largeur), vapeur en contre-jour, lavabo derrière la paroi.
  `{ tx: 122, ty: 98, tz: -33, d: 175, az: 62, el: -9, fov: 56, shift: -175, side: 0, roll: 0, drift: 0, dof: 0 }`
- **POSE0 cand. 2 (P2), éclairé 45 %** : contre-plongée sous la pomme, le jet tombe vers l'objectif, la main dedans, la barre en bas à droite, la colonne chaude rouge.
  `{ tx: 138, ty: 125, tz: -45, d: 117, az: 41, el: -37, fov: 58, shift: -100, side: 0, roll: 0, drift: 0, dof: 0 }`
- **Franchement** : le WC ne se lit dans AUCUNE des deux. Il est bas (y 0–82) et à 1,4 m à gauche ; le mettre dans le cadre avec la barre à ≥ 40 % de la largeur ne tient pas en 9:16. Le WC qui chasse se lit dans H5 / E (le mitigeur y est petit) et dans `calm`.
- **climaxWide** (mitigeur grand en coupe, main qui recule, jet) : `climaxWide: { ...P, ...T(142, 114, -42), d: 110, az: 38, el: -8, fov: 46, shift: -30 },`
- **calm** (deux lieux) : `calm: { ...P, ...T(92, 90, -40), d: 290, az: 30, el: 7, fov: 52, shift: 0 },`

### Pas de moi, vu en passant
- **climaxWide 46,5 s : un halo chaud rond au-dessus de la barre** (en haut à gauche du cadre). Il reste à `steam` 0, `sun` 0, `flow` 0 + `kid` 0, `room` 0,5 : il ne vient pas de douche.js. À chercher dans mitigeur.js ou l'acte 3 à cet instant (une lueur de `heat` / `litWax` ?).

## À changer ailleurs (passe 2)
- `episodes/076-mitigeur-thermostatique/src/world.js`, POSE0 (candidate 1 conseillée) :
  `export const POSE0 = { tx: 122, ty: 98, tz: -33, d: 175, az: 62, el: -9, fov: 56, shift: -175, side: 0, roll: 0, drift: 0, dof: 0 };`
  (candidate 2 : `{ tx: 138, ty: 125, tz: -45, d: 117, az: 41, el: -37, fov: 58, shift: -100, side: 0, roll: 0, drift: 0, dof: 0 }`)
- `episodes/076-mitigeur-thermostatique/src/world.js`, dans `VIEW` :
  `climaxWide: { ...P, ...T(142, 114, -42), d: 110, az: 38, el: -8, fov: 46, shift: -30 },`
  `calm: { ...P, ...T(92, 90, -40), d: 290, az: 30, el: 7, fov: 52, shift: 0 },`
- (inchangé de la passe 1) `wallMix`, `wallAll` et `plan.js` `HAND` : voir plus haut.
- mitigeur.js / acte 3 : le halo chaud de climaxWide (voir ci-dessus).

---

## PASSE 3 (13/12, la dernière avant les actes : climaxWide le plus fort, image 0)

Liste fermée : climaxWide faible (halo, main en capsules, barre au loin) · image 0 (main petite). Planche finale relue : `.cache/planches/076/douche/passe3.jpg` (avant / après, 8 instants) et `passe3b.jpg` (la pose retenue, main ≥ 95). 8 images lues sur 20 (porte-v2, q1–q5, passe3, passe3b).

### Fait
1. **Les doigts** (douche.js) : une phalange n'est plus une capsule d'un seul rayon mais un fût tour­né (`LatheGeometry`) qui s'effile, aplati (0,84 dos-paume), gonflé à la jointure, la dernière finit sur une pulpe ; ongles recalés. Le repli est gradué (index 0,68 … auriculaire 1,0 du poing) au lieu d'un poing fermé : une main qui recule, pas une griffe. Lisible comme une main à 270 px (q3, q5).
2. **Le halo de l'ancien climaxWide n'est pas de douche.js** : éteint un à un (reflet de faïence, lumière de la fenêtre, miroir, peau de verre, paroi entière, vapeur, jet, la salle 073 entière), il reste. Il suit la vue : présent à az 30–38, absent à az ≤ 24 et ≥ 56 → un éclat de lumière sur le chrome du mitigeur (colonne), avec bloom. La nouvelle pose ne le voit pas.
3. **climaxWide refait en contre-jour** (q4, q5, passe3b) : depuis la porte (au-delà du mur de droite) vers la fenêtre, bas. La barre chromée en diagonale, ≈ 64 % de la largeur, la manette de température (anneau veille) grande à droite ; la fenêtre dépolie derrière, la vapeur et le jet qui se casse en gouttes dans le contre-jour ; la main entre en partie hors champ à gauche, recule vers l'objectif en repliant les doigts. Caméra–main ≈ 97 cm.
4. **Image 0** : I5 (75 % éclairé) — la main deux fois plus grande que cand1, dans le jet, devant la fenêtre-source ; la barre et la colonne chaude rouge à droite (la manette sort du cadre). Alternative I7 (61 %) : barre presque entière, main moyenne.

### État conseillé du climax (acte3.js)
cut à `t.arrete - 0.15` : `reach: 0.5`, `steam: 0.8` (la main encore au bord du jet) ; puis `st(t.arrete, 0.6, { flow: 0 }, "power2.out")`, `st(t.arrete, 0.7, { reach: 0.1 }, "power3.out")` (le recul), `st(t.arrete, 1.2, { steam: 0.45 })` (la vapeur reste dans le contre-jour : à 0,2 elle disparaît du plan).

## À changer ailleurs (passe 3)
- `episodes/076-mitigeur-thermostatique/src/world.js`, dans `VIEW` :
  `climaxWide: { ...P, ...T(144, 116, -52), d: 116, az: 66, el: -15, fov: 42, shift: 40 },`
- `episodes/076-mitigeur-thermostatique/src/world.js`, POSE0 (I5) :
  `export const POSE0 = { tx: 140, ty: 106, tz: -36, d: 96, az: 70, el: -12, fov: 56, shift: -100, side: 0, roll: 0, drift: 0, dof: 0 };`
  (alternative I7 : `{ tx: 142, ty: 106, tz: -40, d: 110, az: 66, el: -11, fov: 54, shift: -110, side: 0, roll: 0, drift: 0, dof: 0 }`)
- `episodes/076-mitigeur-thermostatique/src/acte3.js`, la ligne du cut `climaxWide` : `reach: 0.6` → `reach: 0.5, steam: 0.8`, et remplacer `st(t.arrete, 0.6, { flow: 0, steam: 0.2 }, "power2.out");` par
  `st(t.arrete, 0.6, { flow: 0 }, "power2.out"); st(t.arrete, 0.7, { reach: 0.1 }, "power3.out"); st(t.arrete, 1.2, { steam: 0.45 });`
- mitigeur.js : le halo de l'ancien climaxWide (éclat sur la colonne chromée vu à az 30–38) — inutile de le chasser pour ce plan, à surveiller si une autre pose regarde la colonne sous cet angle.

## Retouche du 13/12 (4ᵉ passe avant les actes : la première image)
- **Voile laiteux** (I5 : la moitié gauche blanche) → vapeur : son gris propre `uInk × (0,32 + 0,36 room)` → `(0,10 + 0,12 room)` ; elle se lit par le soleil et le contre-jour (les lobes `back` et `beam` intacts). Vaut pour tout le film : sur les plans d'histoire, la vapeur est plus fine.
- **Pose 0** : I5 → M3 `{ tx: 146, ty: 120, tz: -36, d: 85, az: 46, el: -32, fov: 64, shift: 11 }` (world.js) : sous la pomme, la pomme et son jet en haut, l'avant-bras entre par la droite sous le titre (main à y ≈ 1010, avant-bras ≈ 1,5 × plus long à l'écran qu'en I5 ; la main elle-même ≈ même taille), la barre chromée, sa manette veille et la colonne chaude rouge dessous, la faïence nette. Éclairé 37 % (≥ 25). Plus de reflet blanc au centre du chrome (l'éclat est au bout gauche de la barre). az 46, hors 30–38.
- Écartées (r2.jpg) : N1 az 78 / N2 az 72 (main ≈ 1,3 × plus grande mais l'avant-bras finit en moignon creux dans le cadre), K1–K3 (r1.jpg : main trop basse, vitre en diagonale).
- Vignettes lues pour la passe (les deux fichiers) : 30.
