# 066 · pneu.js — journal du décor (le système : le pneu hiver)

## Ce qui est construit (06/12)

- **Un seul programme pour tout le caoutchouc** (`rubber()`, `onBeforeCompile`) : la bande (plancher des rainures), les deux flancs, la carcasse et sa ceinture, et les **1 320 tranches** des pavés (66 pas × 5 rangées × 4 tranches, une boîte instanciée). Le programme sait tourner (`rolled`), écraser (`press`), couper (`cutaway`).
- **La sculpture** : les pavés sont pliés sur le pneu dans le shader, cisaillés en **V directionnel** (κ = 0,32 : la rainure transversale suit s = κ·|x|), rangées ±1 décalées d'un demi-pas ; chaque pavé fendu de 3 lamelles **en zigzag** (6 segments en travers, `SIPE.zig`). Dessus des pavés plus clair que leurs flancs, contour des pavés en trait encre (fwidth, s'efface sous ≈ 4 px), lamelles en fentes sombres.
- **La zone de contact** (poids w par pavé : plein à ±6°, nul à ±22° du bas) : `sipes` écarte les tranches en éventail (ouverture au sommet `SIPE.open` par lamelle), les lèvres et les parois des lamelles s'allument veille ; `lean` couche le pavé vers +z (0,45 cm au sommet) ; `hug` descend la gomme dans les creux (`bumpAt` de `plan.js` recopié en GLSL, même formule que `contact.js`), seulement là où le pneu est écrasé.
- **`press`** : le centre descend de CRUSH − amp + SAG ; le bas est aplati sur un plan à y = press·(BUMP.amp − CRUSH.depth) (les sommets des bosses de la neige écrasée de `contact.js`), sur la corde `PATCH.l` (SAG = 0,73 cm) ; les flancs bombent au-dessus de l'empreinte.
- **`cutaway`** : un plan balaie de x = −13 à x = 0 ; tout ce qui est du côté −x est jeté ; l'intérieur de chaque solide vu par la coupe est peint comme sa tranche (bande et pavés 0x41474e / 0x4b5158, ceinture 0xa3a9b0, carcasse 0x737980) et éclairé comme une face tournée vers −x ; un trait encre suit le contour de la coupe. Pendant la coupe : faces doubles, pas d'ombre portée ni reçue par le caoutchouc, traits d'arête des tours masqués.
- **Éclaté** (`explode`) : les anneaux coaxiaux ne peuvent pas monter l'un hors de l'autre → ils glissent **le long de l'essieu** : flanc extérieur −18 (x), carcasse +25, flanc intérieur +43, et tout monte de `EXPLODE.rise` (la carcasse ne monte qu'une fois sortie de la bande). La bande reste sur la neige.
- **Flanc extérieur** : profil bombé, bourrelet protège-jante, une frise fine (anneau à ρ 31,7), 48 cannelures radiales (reliefs muets) ; **le pictogramme** (montagne à trois pics en relief + flocon à six branches) épouse le flanc, s'allume veille avec `mark` ; `frame` : cadre encre (trait 2,2 px) autour.
- **Jante** 5 branches, moyeu et 5 écrous (métal 0,45), **disque** ventilé intérieur, anneau de friction qui luit signal faible avec `clamp` ; **étrier** courbe (secteur d'anneau) sur le quart arrière haut, fixe.
- **Jumeau d'été** : bande à 4 rainures longitudinales, aucune lamelle, flanc lisse (sans frise), liseré signal (tore, 1,3).

## Ce que fait chaque nombre

`tyre` opacité de tout le pneu (pas du jumeau) · `explode` glissement axial + montée · `litTread` dessus des pavés et contours veille · `rim` jante, disque, étrier · `rolled` tour −100·rolled/r autour de x (le bas va vers +z, comme la neige) · `clamp` disque signal 0,42, plaquettes · `press` aplatissement + descente · `sipes` éventail des lamelles dans la zone · `lean` cisaillement +z · `hug` moulage (× press) · `cutaway` balayage du plan de coupe · `frame` cadre · `mark` pictogramme · `twin` jumeau.

## Planches

1. p1 (8) : tout se construit. Éclaté lisible ; à `az` −140 le flanc extérieur cache la bande → `az` −162. `contact` (az −125) : le flanc monté passe devant. Section illisible à d 62 (pavés de 6 px à 270). Flanc : pictogramme lisible, cadrage trop haut.
2. p2–p6 (débogage de la coupe) : les pavés « disparaissaient » — sans `slab`, le pneu écrasé passe sous le sol du plateau (normal : la section se joue avec `slab` 1). Tranche noire : l'intérieur des solides se faisait ombre à lui-même → réception d'ombre coupée pendant la coupe ; gris des tranches remontés (le linéaire mangeait les gris sombres).
3. p7 : l'éventail des lamelles se lit (coins verts). p8 : contact trop serré, disque trop orange (0,85 → 0,42), étrier carré (→ secteur courbe), duel mal cadré.

4. p9–p10 : `contact` v2 (bande de face, chevrons veille, la neige) ✓ ; couverture : à `az` −160 les quatre pièces sont en rangée, à −140 elles se chevauchent ; roulement de près + `clamp` : lèvres vertes des lamelles au contact de la neige ✓, disque signal (ramené à 0,32) ; **section sans `press`** : bande, ceinture, carcasse en trois gris, pavés aux lamelles ouvertes en coins verts sur la neige ✓ ; **section avec `press` : les pavés sont cachés par une zone verte de `contact.js`** (vue avec `tyre` 0 : la neige écrasée laisse voir une bande verte devant le plan de coupe) — voir « À changer ailleurs ». Duel v2 (`az` −140, d 280) : les deux pneus coupés par le cadre (9:16 : deux pneus côte à côte demandent d ≈ 420) → garder `VIEW.duel`.
5. **Budget d'images dépassé** (≈ 49 vignettes lues pour 30) : le débogage de la coupe a coûté 21 vignettes. Plus aucune planche après p10.

## Poses proposées (VIEW)

```js
  whole: { ...P, tx: 0, ty: TYRE.r, tz: 0, d: 330, az: -150, el: 10, shift: 160 }, // inchangé ; le pneu ≈ 30 % de la largeur : d 250 ici ET sur tyreRoad le grandirait (jumelles)
  exploded: { ...P, tx: 10, ty: 40, tz: 0, d: 400, az: -162, el: 18, shift: 160 }, // la rangée : flanc int., carcasse, bande sur la neige, flanc ext.
  contact: { ...P, ...CLOSE, tx: 0, ty: 12, tz: -6, d: 200, az: -160, el: 14, shift: 160 }, // la bande de face, les chevrons, le bas sur la neige (v2 vue à d 170 / ty 8, un peu serrée : reculée sans planche)
  rolling: inchangé ; la poussée de l'acte vers d 170, ty 16 montre les lèvres vertes en bas
  section: { ...P, ...CLOSE, tx: 0, ty: 0.5, tz: 0, d: 28, az: -90, el: 4, shift: 160 }, // à d 62 les pavés font 6 px à 270 ; à d 28, 25 px
  flank: { ...P, ...CLOSE, tx: -11.6, ty: 58, tz: -17, d: 75, az: -112, el: 6, shift: 160 }, // le pictogramme au centre (exige rolled 0)
  duel: inchangé (d 420, az −105) : les deux flancs entiers ; le flocon y est petit, c'est la lueur verte contre le liseré rouge qui se lit
```

## À changer ailleurs

1. `world.js` → `VIEW` : les lignes `exploded`, `contact`, `section`, `flank` ci-dessus.
2. `world.js` → `BENCHED` : ajouter `rolled: 0,` — le pictogramme tourne avec le pneu ; après la section (où `rolled` avance), la coupe vers `VIEW.flank` le retrouverait ailleurs qu'à `MARK.at`. (`contact.js` lit aussi `rolled` : remis à 0 sur une coupe, la neige repart de sa place.)
3. `episode.json` → `cover.cam` : `"tx": 10, "d": 440, "az": -160` (à −140 les pièces éclatées se chevauchent).
4. `contact.js` (son agent) : avec `press` 1 et `cutaway` 1, l'empreinte écrasée montre une bande verte DEVANT le plan de coupe (x < 0) qui masque les pavés du pneu dans `VIEW.section` (vu le 06/12 vers 23 h 35 sur sa version de 23 h 31 ; sans `press`, les pavés se lisent). Elle doit être coupée à x = 0 avec le reste, ou ne pas être dessinée là.
5. Convention partagée, pour mémoire : `pneu.js` pose le bas écrasé du pneu à y = press·(BUMP.amp − CRUSH.depth) (les sommets des bosses de la neige écrasée) ; `hug` descend la gomme jusqu'à bumpAt(x, z − 100·rolled) − CRUSH.depth·press. Le pneu tourne de −100·rolled / r autour de x (son bas va vers +z avec la neige) : le bouchon avait le signe inverse.

## Ce qui n'est pas au niveau

- La section **avec** `press` n'a pas pu être jugée (point 4) : l'image « écrase » n'est pas validée ; « mord » et « épouse » ne le sont que sans écrasement.
- Le duel : deux pneus entiers dans un 9:16, le pictogramme du héros y est petit.
- `whole` : bon, mais le pneu n'occupe qu'un tiers de la largeur (cadre jumeau de `tyreRoad`).
- L'étrier courbe n'a pas été revu après sa refonte (caché en haut du cadre de près).

## Pour le catalogue

`episodes/066-pneus-hiver/src/pneu.js` — pneu hiver plein à l'échelle (235/50 R19) : bande directionnelle en V, 1 320 tranches instanciées pliées dans le shader, lamelles en zigzag qui s'ouvrent dans l'empreinte en roulant, écrasement, moulage sur `bumpAt`, coupe par plan balayé (tranche peinte), éclaté axial, jante 5 branches, disque, étrier, pictogramme 3PMSF générique, jumeau d'été. Options : l'état ci-dessus ; dépend de `plan.js` (TYRE, TREAD, SIPE, PATCH, BUMP, CRUSH…).

## Passe DA « standard 064 » (07/12, nuit) — matières et néon seulement, API inchangée

- **`litTread` n'est plus vert** : nommée, la bande prend la lumière (dessus des pavés × 1,45) et un contour encre fin (0,12 → 0,34) ; le veille ne vient plus que de `sipes` (les lamelles qui s'ouvrent dans l'empreinte). L'éclaté (23 s) n'a plus aucun vert à lui.
- **Arêtes des tours** 0,55 → 0,2 (largeur 1,8) : plus d'anneaux blancs, le volume se lit par le dégradé.
- **Gomme noire pleine avec reflet** : bande 0x202428 rough 0,62, pavés 0x272b30 / dessus 0x4a5057 rough 0,56, flancs 0x34393f rough 0,5, `env` 0,8–0,85 (au-dessus, sous le ciel clair du lieu, la gomme virait au gris).
- **Coupe (54 s)** : tranches assombries pour détacher les pavés de la neige (bande 0x272b2f, pavés 0x2c3035, carcasse 0x50565d / tranche 0x5a6067, ceinture 0x8d939a).
- **Jante** 0x9aa1a8 → 0x7a8188, **disque** → 0x666c73 : sous le soleil bas de `lieu.js`, la jante faisait une tache blanche à 44 s.
- Le lieu (`lieu.js`, autre agent) a changé trois fois l'éclairage pendant la passe : les valeurs ci-dessus sont calées sur sa version de 01 h.
- Planches : `.cache/planches/066/da/avant.jpg` (avant), `apres5.jpg` / `apres-final.jpg` (après).
- Ajouts après la planche : thermomètre (contact.js) ; jante 0x666d74 (contraste de l'en-tête à 44,27 s : 3,94 → 4,36 et 3,08 → 3,45, encore sous 4,5).
- Images lues pour la passe (pneu + contact, un seul agent) : 19. `npm run check -- 066` passe (2 avertissements de contraste, voir ci-dessous).

### Ce qui n'est pas au niveau (passe DA)

- **54 s (coupe)** : lisible (pavés noirs, interstices de neige claire, lèvre blanche), mais le haut du cadre est un grand gris (l'intérieur de la carcasse vu par la coupe) : gris sur gris à 270 px. Le levier est la pose (`VIEW.section` plus basse / plus serrée sur l'empreinte), pas la matière — non essayé.
- **44 s** : le haut du cadre (flanc, jante au soleil) passe derrière l'en-tête : contraste de `nav` sous 4,5 à 44,27 s.

### À changer ailleurs (passe DA)

1. `acte2.js` → le chemin du repos, pose `[t.lamellesR + 1.1, …]` : `shift: 100` → `shift: 40` (le flanc clair sort de derrière l'en-tête à 44,27 s) — ou `#hud-shade` plus dense sur ce plan. À juger par l'agent d'acte / le retoucheur.
2. `acte2.js` → `name("chip-gomme", …, "veille", …)` : `"veille"` → `"ink"` (le cube n'a plus de liseré vert : le vert est réservé aux lamelles qui s'ouvrent).

## Passe 2 DA « standard 064 » (07/12) — la coupe à 54–57 s : une lumière rasante qui a une source (pneu.js + contact.js)

- **La lumière de la coupe** (`RAKE`, `RAKE_GLSL`, exportés par `pneu.js`, repris par `contact.js` pour la face de coupe de la neige) : une source sur le chemin du soleil bas de `lieu.js` (SUN az −45, quelques degrés de haut), tout près de la coupe et au ras de la neige, à droite du cadre vu du côté coupé (`src [-8, 1.4, 6]`). Sur la tranche (normale −x), la lumière tombe en 1/d² × incidence, normalisée au centre du cadre (`ref [0, 0.5, −2]`) : forte à droite, morte à gauche (≈ 3× sur la largeur du cadre à d 18) ; elle s'éteint en montant dans le pneu (`up` 0,7, `fall` 2,2 : la neige renvoie la lumière, la carcasse est à l'ombre) ; l'intérieur du pneu vu par la coupe s'assombrit avec la profondeur (`deep` 5). Teinte : chaud côté source, froid à l'ombre. Appliquée seulement pendant `cutaway`, aux tranches et aux faces tournées vers la cavité (rho < 32,1) ; les faces extérieures gardent le soleil.
- **La gomme se lit par son dégradé** : chaque tranche de pavé, en coupe, a son arête côté source (+z) qui prend la lumière (× 2,1) et un pli sombre de l'autre côté ; plus claire vers la neige (× 0,8 → 1,2 en hauteur).
- **Plus de gris plat** : carcasse en coupe 0x5a6067 → 0x2b3035, ceinture 0x8d939a → 0x575d63 (un trait d'acier clair, seul gris moyen), bande et pavés noirs ; la cavité au-dessus est noire (le HUD gagne). Neige en coupe : × 0,2 en profondeur (au lieu de 0,55), la lèvre reste le plus clair.
- **Trois défauts trouvés en route** : (1) les pieds des pavés et la face de la bande se battaient (grille sombre et tirets verts dans la bande) → les pieds (h < 10 %) sont jetés pendant la coupe ; (2) la face intérieure de la bande sur la ceinture, et celle de la ceinture sur la carcasse, se battaient (rayures noires obliques sur la ceinture) → `inner` (rho) : ces faces sont jetées pendant la coupe ; (3) le veille des parois de lamelles des autres rangées, vu derrière la coupe → éteint au-delà de BW/2 + 0,8 de la coupe : le seul néon du plan est l'éventail des lamelles coupées.
- 28 s, 50 s, 60,4 s : inchangés (planche). 57,7 s (le recul, flou de bouger) : le haut du cadre reste gris clair dans le flou — transitoire, non repris. 58,1 s : la jante paraît très claire au soleil (inchangé par cette passe).
- Planches : avant `.cache/planches/066/da/pneu2-avant.jpg` (zoom `pneu2-zoom-avant.jpg`), après `pneu2.jpg`, `pneu2-c.jpg` (54, 57, 57,7, 58,1). Images lues : 9. `npm run check -- 066` passe (les 2 contrastes de 44,27 s, connus).

### À changer ailleurs (passe 2)

Rien d'obligatoire. Pour aller plus loin sur 54–57 s : `acte3.js`, le chemin de la coupe, `el: 7`/`8` → `el: 4` ferait descendre la neige coupée (40 % du cadre) sous les sous-titres et monter les pavés au centre — non essayé.
