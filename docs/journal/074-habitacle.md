# 074 · habitacle.js — journal du décor

Agent `decor`, 13/12. Contrat : `docs/074-decors.md` › habitacle.js. Planches : `.cache/planches/074/habitacle/`.

## Ce qui est décidé avant d'écrire

- **Le soleil, une vraie lumière qui a un endroit** (idiome 073 `salle.js`) : un `SpotLight` loin dehors le long de `SUN.dir`, ombre 2048, qui n'entre que par les vitres — carrosserie, pavillon, montants, planche de bord et caches sous la ceinture de caisse des deux ouvertures de droite portent son ombre. Les taches de soleil tombent d'elles-mêmes sur les dossiers, la banquette, les garnitures de gauche.
- **La clé du studio** n'est pas arrêtée par le pavillon (elle éclaire la garniture héros, voulu par l'architecte) ; un écran invisible au-dessus de la moitié gauche du pavillon ne porte d'ombre que pour la clé : la banquette et la moquette restent dans la pénombre chaude, la garniture de droite dans la clé. Constante `KEY_BLOCK`, à juger sur planche.
- **Dehors cuit une fois** : sol, trottoir, façades, arbres, ciel en couleurs de sommets (soleil, ombre, brume calculés à la construction, `MeshBasicMaterial`) — rien ne dépend de la clé du studio, le contre-jour est juste. Le ciel et le panorama `env` sortent de la même fonction.
- **La géométrie de la rue** : le soleil est bas (11,5°) devant à droite ; des façades à 5 m l'auraient caché. Devant à droite, une place ouverte (arbres en contre-jour, immeubles loin) ; les façades de droite ne commencent qu'à l'arrière de la voiture ; celles de gauche, en face, prennent le soleil (chaudes, vues par les vitres de gauche).
- **Les gens** : os en cylindres + boules aux articulations (jamais une capsule étirée), mat gris chaud ; la menace en **liseré** signal (rim de Fresnel dans le shader), jamais un néon plein.
- **Deux portières simples** (avant sans découpe, arrière avec la découpe de l'arche de roue), on montre celle de l'ouverture libre.

## Avancement

- p1 (8) : tout construit en un jet (≈ 950 lignes). Main en blocs (jouet), poignées de maintien énormes au premier plan, ciel rose, `VIEW.kid` encore dans le dossier avant, `VIEW.wrist` dans la tête de l'enfant. → main en os + paume ellipsoïde, poignées retirées, ciel or / ardoise, façades plus basses (le ciel reste dans les vitres).
- p2–p3 : la main se lit ; l'enfant de dos depuis la banquette ; avant-bras de l'enfant tendu tout droit (épaule trop loin de la vitre) → épaule relevée et rapprochée, pôle du coude vers le haut : l'avant-bras passe presque à plat par l'entrebâillement, la main pend dehors ; cheveux en calotte (un enfant, pas un mannequin).
- p4–p6 (diagnostic) : **le soleil `SpotLight` n'éclairait rien à 3,2** (même image soleil 0 / 1, avec ou sans ombre) ; à 60 il éclaire. L'échelle de ce projecteur n'est pas celle de la clé : réglé à l'œil, `SUN_K` 5,5 (22 brûlait la carrosserie : D « éclairé 100 % »). `BOUNCE` 5 (point chaud sans ombre, coupé à 2,6 m).
- p7–p8 : taches de soleil vraies (visage et épaule de l'enfant, dossiers) ; feuillage facetté et vert → normales lisses, feuilles gris chaud ; voile de gloire trop large → gloire 800 / 0,32, cœur 2,4, halo du ciel resserré.
- Alignement sur `portiere.js` (lu au fichier) : peinture `0xd9d3c6`, garniture claire `0x857f75`, tissu `0x45423e`, accoudoir ≈ `hide` : la portière simple a **la même allure** que le héros (« pair »).
- fin.jpg : A 75 %, D 81 % éclairé ; « pair » se lit (deux portières côte à côte, lit2) ; BENCHED jamais noir.

## Poses qui cadrent (à coller dans `VIEW`)

- `kid` (≈ 13,4 s) : `{ ...P, ...T(60, 112, 52), d: 70, az: -60, el: 2, fov: 60, shift: 0 }` — depuis la banquette gauche, l'enfant à genoux de trois quarts dos, le bras levé par la vitre, le soleil derrière la glace (contre-jour).
- `wrist` : `{ ...P, ...CLOSE, ...T(76, 127, 54), d: 70, az: 150, el: -8, fov: 40, shift: 40 }` — du trottoir, devant la porte, regard vers l'arrière : l'avant-bras par-dessus le joint, la main qui pend dehors, le liseré au poignet.
- `bench` (le like) : `{ ...P, ...T(30, 80, 62), d: 92, az: -161, el: 33, fov: 60, shift: 0 }` — d'en haut entre les sièges avant, l'enfant assis au soleil. Le parent dans le rétroviseur ne se voit que de l'arrière : `{ ...P, ...T(0, 114, -70), d: 185, az: -6, el: 2, fov: 50 }` (sombre : le parent en silhouette, la rue dans le pare-brise).
- `pair` : la pose de l'architecte tient **avec `strip` 1** (la caméra est dehors, côté gauche).
- Contre-jour réel (le soleil derrière ta glace) : `{ ...T(76, 126, -58), d: 62, az: -55, el: -18, fov: 46, shift: -120 }` (A tournée vers le soleil, « éclairé » 79 %).

## À changer ailleurs

1. `world.js` › `VIEW.kid` : `kid: { ...P, ...T(60, 112, 52), d: 70, az: -60, el: 2, fov: 60, shift: 0 },`
2. `world.js` › `VIEW.wrist` : `wrist: { ...P, ...CLOSE, ...T(76, 127, 54), d: 70, az: 150, el: -8, fov: 40, shift: 40 },`
3. `world.js` › `VIEW.bench` : `bench: { ...P, ...T(30, 80, 62), d: 92, az: -161, el: 33, fov: 60, shift: 0 },`
4. `levevitre.js` : la glace ne doit pas porter d'ombre (`castShadow = false` sur ses mailles de verre), sinon le soleil d'`habitacle.js` n'entre plus par la vitre héros.
5. `portiere.js` : son soleil de shader (`SUNU.uSun` 1) s'ajoute au vrai soleil (`SpotLight` d'habitacle) sur la peau du héros → D crème (81 %) : `SUNU.uSun.value = 0.5` à juger sur la planche D.
6. `portiere.js` : la porte héros à l'arrière (`slot` 1) n'a pas la découpe d'arche ; la roue arrière (z 110, r 31) est derrière sa peau. La portière simple et l'aile arrière d'habitacle la découpent : `arc(106, 31, 37)` en coordonnées de porte (`doorOutline(true)`).
7. `npm run check` : 2 ✗ de contraste de l'en-tête (`nav span`, t 19,6 et 35,3 s) sur un fond clair (ciel ou ciel de toit derrière le HUD) : `#hud-shade` ou le cadrage des actes.

## Ce qui n'est pas au niveau

- Les gens sont des mannequins de bois (sphères + cylindres) : lisibles, pas « peints » comme les occupants du 064. La main du crochet se lit comme une main à plat sur la glace, le crochet par-dessus le bord ne se voit que de dehors (D).
- La planche entière est sépia (soleil chaud + `mood` 1 + gel) : peu de froid dans les ombres ; le 064 avait le blanc de la carlingue contre un sol sombre.
- `VIEW.switch` (main sur l'interrupteur) : doigts repliés sous la paume, encore un peu « pince ».

## Passe 2/3 (13/12) — les gens peints, le soleil qui se voit

Retour du chef (planche `etat0.jpg` contre le 064) : mannequins de bois, tout sépia et plat, pas de soleil dans le cadre.
Planches : `.cache/planches/074/habitacle/p2.jpg` … `p9.jpg` (p8 = les quatre candidates + climax + kid + wrist).

- **Les gens** (`liveMat`, `makeHand`, `makeHead`, `TORSO`) : peau chaude (`MeshPhysical`, sheen léger, translucidité au
  soleil seulement sur les bords en contre-jour : `back^8 · fr^2.5`), le liseré signal gardé (`u.uRim`). Main = paume
  (sphère poussée carrée, creusée), deux éminences, 4 doigts × 3 phalanges construites à leur longueur (lathe, jamais
  étirées, aplaties dos/paume) avec ongles, pouce dans le plan de la paume (la vitre est là) ; poses `HOOK`, `PRESS`,
  `LOOSE`, `FLAT` (flexions cumulées en degrés). Bras : peau jusqu'au poignet, manche de veste ardoise + revers, épaule.
  Enfant : tee ardoise, jean, chaussures, cheveux (calotte rejetée, volume à la nuque, frange, mèches en relief), oreilles,
  nez ; mains = la même main à 0,58 (la gauche en miroir) ; tête orientée vers où va le bras. Passager et conducteur :
  veste, peau, cheveux.
- **Pose de l'enfant** : `KNEEL.Hd` [60,122,44] (la tête dégage le bras), `poleArmOut` (0.1,−1,0.25) : coude en bas,
  l'avant-bras monte par l'entrebâillement (avant : le bras passait au-dessus de la tête, « main sur la tête »).
- **La lumière** : ciel bleu-ambre (`skyAt` : zénith bleu nuit, ambre vers le soleil), ombres froides (hémisphère
  `HEMI` 0,55, bleu dessus), `BOUNCE` 5 → 1,3 (c'était lui, omni sans décroissance, qui aplatissait tout en sépia),
  façades à l'ombre bleutées (`bake`), brume 3400 → 2300 (la rue s'enfonce). **Le soleil se voit** : disque à bord net
  (170 à 3200, ≈ 3°), halo, gloire, fin flare horizontal. Un écran invisible « clé seulement » (`keyShade`) suit la main
  à la vitre : la clé du studio ne l'éclaire plus, elle est en contre-jour (sombre, bords qui brûlent).
- **Direction exacte du soleil** (convention `stage.js`) : `az −39, el −11,5`. Toute pose à ±15° d'az avec el −4…−12
  a le disque dans le cadre.

### Poses (passe 2)
- **A, la première image** (mise dans `candidates.json`) : POV du passager, `{ ...P, ...T(76, 126, -58), d: 45, az: -30, el: -6, fov: 50, shift: -80 }`
  — l'avant-bras en manche mène à la main en contre-jour, le disque juste à droite de l'index, la place en face.
- `kid` (VIEW.kid, inchangé) : le soleil sort à côté de la tête (gloire dans les cheveux) : c'est le contre-jour du climax.
- `VIEW.climax` (az −124) regarde vers l'arrière : le soleil (devant à droite) ne PEUT pas y entrer ; essais az −36…−45
  depuis l'arrière gauche : le dos de l'enfant bouche le cadre ou la caméra tombe dans la banquette (p5, p6).

## À changer ailleurs (passe 2)
1. `portiere.js:652` (les deux soleils de D) : `      SUNU.uSun.value = 0.3 * clamp01(p.sun);` — le vrai soleil est le `SpotLight` d'habitacle ; le soleil de shader s'y ajoutait sur la peau du héros.
2. `world.js` › `VIEW.hook` / `POSE0` si la candidate A est retenue : `{ ...P, ...T(76, 126, -58), d: 45, az: -30, el: -6, fov: 50, shift: -80 }`.
3. `acte3.js` (si le chef veut le soleil au climax) : couper sur `VIEW.kid` au lieu de `VIEW.climax` pour « ralentit », puis `VIEW.climax` sur « inverse » (le mécanisme).
4. Toujours valables de la passe 1 : n° 4 (`levevitre.js` : la glace sans `castShadow`), n° 6 (découpe d'arche), n° 7 (contraste `nav span`, encore ✗ à t 66,6 s au `check`).

## Pas encore au niveau (passe 2)
- La main de l'adulte reste un peu « gant » en lumière directe (C, D) ; en contre-jour (A) elle est juste.
- Vu de trois quarts dos bas (`kid az −44`), la manche courte de l'enfant se lit en bout (une boule) : garder `VIEW.kid`.
- Les façades d'en face restent beiges et plates (pas de détail de corniches) ; la profondeur vient de la brume seule.

## Passe 3/3 (13/12) — le doigt coincé, le climax au soleil, la main, les façades

Retour du chef (planche `etat1.jpg` contre le 064) : A retenue (POSE0 inchangée) mais le doigt coincé ne se lit pas ;
climax terne, le dos de l'enfant bouche la porte ; main « gant » en lumière directe ; façades plates.
Planches : `.cache/planches/074/habitacle3/q1.jpg` … `q8.jpg`, **finale `fin3.jpg`** (A, A à 2,0 s, pinch, kid, wrist, climax, climaxSun, pair).

- **Le crochet** : la main est inclinée de `HOOK_TILT` 30° vers l'extérieur (paume dehors et vers le bas, dos de la main vers
  la caméra du dedans) et se place par l'**articulation du milieu de l'index** posée SUR le bord de la glace (`makeHand` rend
  `pip`) : la phalange proximale monte jusqu'au bord, la médiane passe par-dessus, le bout redescend DEHORS. Pose `HOOK`
  refaite ; l'auriculaire repose sur la face intérieure. Avant, la main était plaquée à plat, doigts droits : « une main sur la vitre ».
- **Le bord de la glace, un trait clair** : `glintYou` / `glintKid`, un fil additif blanc chaud (30 cm, fondu aux bouts) sur
  l'arête polie de la glace héros, là où elle serre le doigt (slot 0, main au crochet, `strip` 0) et le poignet (slot 1,
  `arm` > 0,5). C'est le soleil sur l'arête (intensité 0,35 + 0,85 × `sun`), jamais une quatrième couleur.
- **Le liseré de l'index** : `uRim` = 0,4 + 0,6 × `pinch` dès que `pinch` > 0 (à 0,3 sur la première image il se lit).
- **La main moins « gant »** : bosses des articulations (une boule par jointure, sur le dos), albédo marbré (`MOTTLE`, bruit
  doux), moins de sheen (0,12), clearcoat 0,12. Le relief de pores (bump) essayé puis retiré : « éponge » à 270 px.
- **Les façades** (`dressUp`) : chaque immeuble sa pierre (5 teintes), corniches à chaque étage, corniche de toit, deux balcons
  à garde-corps sombres, mansarde de zinc en pente ; cuites comme le reste (le soleil fait un trait sur chaque saillie). Dé à part
  (`rng(77)`) : arbres et toits du fond gardent leur place.
- **Le dossier de la banquette et la plage arrière s'effacent** quand `strip` ≥ 0,5 ET `kid` ≥ 0,5 (seul l'état du climax au
  soleil réunit les deux : STAGED a `strip` 0, BENCHED `kid` 0) : la caméra se tient derrière la banquette.

### Poses (passe 3)
- `VIEW.climaxSun` (écrit dans `world.js`) : `{ ...P, ...T(72, 96, 54), d: 95, az: -44, el: 10, fov: 64, shift: 90 }`, état
  `{ ...STAGED, slot 1, kid 1, kneel 1, arm 1, wrist 1, strip 1, card 0, glass touch, litECU, litMotor }` : par-dessus l'épaule de
  l'enfant, son bras dehors au liseré, le soleil à côté de sa main, le trait de la glace au poignet, la porte ouverte dessous
  (rails, câble, moteur, le calculateur en veille au-dessus des sous-titres). Le seul plan où soleil, poignet et mécanisme
  tiennent ensemble : plus loin, la lunette arrière ; plus bas, la banquette ; plus haut, plus de soleil (essais K1 … K14, a … e3).
- A (POSE0) inchangée : 72 % éclairé.

## À changer ailleurs (passe 3)
1. `acte3.js` — couper sur le climax au soleil à « ralentit » et le tenir jusqu'à `toverdict` (le flash du calculateur sur
   « inverse », la glace qui redescend en dessous du poignet sur « redescend ») ; remplacer la ligne `cut(t.ralentit - 0.12, …VIEW.climax…)` par :
   `  cut(t.ralentit - 0.12, SET.SCENE, VIEW.climaxSun, { ...STAGED, slot: 1, kid: 1, kneel: 1, arm: 1, wrist: 1, strip: 1, card: 0, glass: touch, rpm: 0.2, amps: 0.8, litMotor: 0.6 });`
   et la dernière ligne `shot(t.ralentit - 0.12, …, { d: 135, az: -118 }, …)` par :
   `  shot(t.ralentit - 0.12, t.toverdict - t.ralentit, { d: 84, az: -41 }, "sine.inOut");`
2. Toujours valables : passe 1 n° 4 (`levevitre.js` : la glace sans `castShadow`), n° 6 (découpe d'arche), n° 7 (contraste
   `nav span`, ✗ à t 35,3 et 66,6 s au `check` : fond clair derrière l'en-tête).

## Pas encore au niveau (passe 3)
- Les bras et la main de l'enfant au liseré plein (`wrist` 1) virent au saumon uniforme : le liseré devrait rester un bord.
- Dans `climaxSun`, la main de l'enfant frôle le bas de l'en-tête (y ≈ 440) ; le dos de l'enfant tient le tiers gauche.
- La main de l'adulte reste lisse (pas de plis, pas de veines) : une main de figurine soignée, pas une main peinte du 064.

## Retouche du 13/12 (passe 3/3, retoucheur) — le climax au poignet, personne éclairé de face, le disque du 65,0

Planches : `.cache/planches/074/passe3/c1.jpg` … `c5.jpg` (essais), **finale `b.jpg`** (`--no-zones` : 0.04, 2.0, 13.4, 36.5, 39.5, 43.9, 44.8, 65.0).

- **Climax 43,9 s** → `VIEW.climax` refaite en gros plan du poignet, du DEDANS, face au soleil bas (`T(82,123,54)`, d 48 → 41,
  az −28, el 4, fov 50, CLOSE) ; `acte3.js` : climaxSun garde « ralentit » → « Il passe la limite » (shot jusqu'à `reponse`),
  puis coupe à `reponse − 0,12` sur `VIEW.climax` (strip 1, kid/kneel/arm/wrist 1) ; la glace redescend dès `inverse + 0,08`
  (0,86 → 0,6, power2.inOut, gap 11), seul mouvement fort ; `wrist` 1 → 0 au même instant. Le dos de l'enfant hors cadre
  (seul le bras entre par le bas à gauche). → vérifié à 43,9 et 44,8 (`b.jpg`).
- **Le vert à l'arrêt** → `glintKid` a son matériau (`glintKidMat`) : il vire veille quand `strip` ≥ 0,5, `kid` ≥ 0,5 et `wrist`
  retombe (seul le climax réunit les trois) ; le trait vert descend avec le bord de la glace. Le calculateur n'est plus dans ce
  plan (un gros plan à 60 % ne peut pas tenir le poignet et la porte). → vérifié à 44,8.
- **Personne éclairé de face** → `liveMat` : toute lumière directe venue du côté de l'objectif (cos > 0,05 … 0,6) perd 85 %
  (`sdNoFront`, uniform `uFront`) ; contre-jour et lumière de côté intacts. Ta main au crochet garde sa clé tant que l'objectif
  regarde le soleil (0,04 : 72 % ; une coupe pleine y coûtait 5 points), la perd en tournant (2,0). Liseré `uRim` réduit à un
  bord (0,025 + 1,7 fr^3,5, l'ancien 0,12 de fond virait le bras au saumon). Enfant : `envMapIntensity` 0,28 (le panorama
  l'éclairait de partout). `VIEW.wrist` refaite du dedans, face au soleil, basse (shift −260 : le « 0 centimètre » au-dessus).
  → vérifié à 0,04 (72 %), 2,0, 13,4, 36,5, 39,5.
- **Disque blanc à 65,0** → c'était le soleil du panorama (`streetEnv`, cœur ×14) dans une pièce brillante, pris par l'orbite
  `{ d: 200, az: 160 }` (≈ 320° depuis `bench`, aussi un tour heurté) ; `fin.js` : recul lent `{ d: 118, az: -150, el: 28 }`.
  → vérifié à 63,6, 65,0, 66,4, 67,9 (`c5.jpg`).

### Pas encore au niveau
- Le bras de l'enfant reste un tube lisse au contre-jour (la main, doigts vers le haut, se lit mal en gros plan) ; le soleil
  du climax est une lueur en haut à droite, pas un disque net comme à l'image 0.
- À 2,0 la main reste chaude (lumière de côté), moins « gant » qu'avant.
