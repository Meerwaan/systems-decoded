# L08 · c1-ouverture.js — journal (agent chapitre)

0 → 69,46 (`HAND.c12`). Chapitres « Ton œil respire l'air » (0 → 29,65) et « On l'ouvre » (31,39 → 68,85). `npm run check -- L08` passe (le ✗ de contraste à 164 s est dans c2 / index.html). Planches : `.cache/planches/L08/c1-ouverture/b1` à `b5` (30 images lues).

## Les plans, leurs coupes et leurs raccords

| De → à | Plan | Coupe d'entrée et raccord |
| --- | --- | --- |
| 0 → 1,5 | `POSE0` / `FIRST` : l'œil de profil, l'O2 qui file, liseré signal ; la caméra pousse dès l'image 1 (`glide(2.4, 1.1)`) | — (pas de coupe) |
| 1,5 → 6,4 | la cornée nue (`onEye` 0) de trois quarts face (az −48 → −61), `mood` 0 ; « Ta cornée · aucun vaisseau sanguin » (2,9), « L'oxygène de l'air » veille (5,05) ; en-tête « 100 % » à 4,85 | **sur le clignement** (`blink` 1,32 → 1,5 → 1,74) : la paupière se ferme de profil, s'ouvre de trois quarts (raccord d'action) |
| 6,4 → 10,9 | ton doigt (`finger` 0,3 → 1), la lentille passe sur l'œil (`onEye` 8,39 → 9,39), le doigt repart (9,54 → 10,69) ; `face` 1 ; panneau « > 150 MILLIONS » (≈ 7,0 → 8,45) | coupe dans l'axe en arrière : l'œil reste au centre, l'orbite continue (az −61 → −62) |
| 10,9 → 14,9 | la coupe (`cut` 1) : la lentille, un trait sur la cornée ; `through` 0,45 → 1 à « traverser » ; « Ta lentille · plus fine qu'une feuille », « Ta cornée », « L'oxygène · traverse le plastique » (veille) — **la promesse du titre, dite et montrée** | la poussée continue, la lentille au centre du cadre |
| 14,9 → 18,63 | USINE `hook4` (le moule en coupe, `close` 0,6 → 1, la bulle signal « Une bulle d'air »), « dernière bulle » : `bubble` → 0, puis `uv` + `cure` 0,75 (la lentille prend, veille) ; punch « bulle » court (fini à 18,53) | fondu `mix` 0,2 : la lentille en coupe au centre → la lentille qui naît en coupe au centre, la poussée continue |
| 18,63 → 21,6 | OEIL : ton visage de verre sous l'eau qui tombe (`rain` 1, sans amibe), d 230 → 182 ; « Ton œil · la lentille dessus » | fondu `mix` 0,2 : la lentille au centre → ton œil au centre. `D.quiet` après la coupe : le mot « bulle » ne déborde pas |
| 21,6 → 23,9 | le même axe, plus près (d 92 → 76, `CLOSE`) | coupe dans l'axe en avant (« Lequel… ») |
| 23,9 → 26,9 | USINE `scanRig` (`ride` 1) : les caméras descendent (`scan` 0 → 1), la file de palettes ; la caméra pousse et plonge vers le héros ; « La caméra de contrôle » | fondu `mix` 0,2, la poussée continue |
| 26,9 → 29,9 | `hook6` (champ sombre, `dark` 1) sur le créneau du héros **à la station de rejet** (`along` `ST.reject.x`, `rideAt` `ST.scan.x`) ; « défaut » : `defect` 1, « Un défaut · une bulle » ; « jetée » : `reject` 0 → 1 en 1,75 s | la plongée continue (el 20 → 52), sur « pardonne » |
| 29,9 → 32,03 | le bac des rejetées vu de 4 m (5 lentilles à liseré signal), la lentille y tombe (≈ 30,6) ; poussée lente, immobile pendant « Alors… » ; la carte « On l'ouvre » à 30,49 | **coupe sur la trajectoire** : la lentille sort par le haut, tombe dans le bac (un fouet mesuré 172 °/s a été remplacé par cette coupe) |
| 32,03 → 44,9 | BANC : la lentille, l'éclaté sur « l'ouvre » (32,17, 0,7 s) ; un seul `path`, quatre vues : éclaté ≈ 60 % + « ≈ 14 MM », dessus (face avant, `named` 1), dessous (face arrière, 2), le bord de près (`lensEdge`, 3) | fondu `mix` 0,15 sur « on », image immobile : la rejetée au centre du bac → la lentille au centre du banc |
| 44,9 → 50,55 | `thickness` (`cut` 1, `named` 4) : le centre veille et la feuille de papier ; « < 0,1 MM » ; à « plein » la plongée (`sine.in`, d 18 → 8, visée au centre) | coupe : le bord fin → le centre fin, au même endroit |
| 50,55 → 57,7 | le filet (`chain` 2, `soak` 0 → 1 à « mailles ») ; punch « filet » ; « Des chaînes de molécules », « De l'eau · entre les mailles » ; « ⅓ À ⅔ » ; le bloc recule à la fin | **`D.match`** : la plongée dans la coupe continue dans le filet (d 130 → 76) |
| 57,7 → 63,35 | la lentille mouillée (« Mouillée · souple » veille), sèche (`dry` 60,74 → 61,74), fissurée (`crack` 62,61 → 63,01 ; « Sèche · dure… et cassante » signal) | le bloc qui recule → la lentille, même place |
| 63,35 → 69,46 | la lentille entière et mouillée (la coupe remet `dry` / `crack` à 0, aucun tween ne court) ; la caméra passe dessous (« Face arrière · contre ton œil ») ; `rest` sur `lensBack` d 56 à 68,06 ; **couture `seam(D, "c12", "out")`** : poussée `sine.in` d 56 → 46 | même objet, même place |

**Couture rendue (`HAND.c12`, 69,46)** : BANC, `ITEM.LENS`, `KIND.SOFT`, `explode` 0, `named` 0, `cut` 0, `dry` 0, `crack` 0, `etape` 0, `oxyOn` 0 ; la caméra sur `{ ...VIEW.lensBack, d: 46 }` en poussée vers le creux, à pleine vitesse (`sine.in`), coupure `dip` 0,25 vers le profil de la cornée (c2).

## Poses qui ont cadré (vues sur planche)

- Cornée de trois quarts face : `{ ...P, ...CLOSE, tx: AX, ty: 1, tz: 0, d: 31, az: -48, el: 8 }` (b2 : nettement autre chose que le profil de l'image 0 ; à az −22 c'était la même image).
- Doigt : `{ ...P, ...CLOSE, tx: -21, ty: -3, tz: 3, d: 76, az: -62, el: -4, fov: 36 }` (b2).
- Bulle : `{ ...VIEW.hook4, d: 17.5, az: 8, el: 5 }` (b1, très lisible).
- Visage sous l'eau : `{ ...P, ...SHARP, tx: AX + 2, ty: 4, tz: -4, d: 230, az: -38, el: 10 }` (b3).
- Bac des rejetées (caméra portée, `along` reject, `rideAt` scan) : `{ ...P, ...SHARP, tx: RX - 700 + 30, ty: 575, tz: ST.reject.z - 20, d: 400, az: -20, el: 75 }` (b4, b5). **Piège** : avec `ride` 1, une pose s'écrit comme si l'objet était 700 cm en amont (première planche : écran noir).
- Face avant : `ty: LY + 7.5, d: 37, az: -20, el: 26` (b3) ; face arrière `ty: LY - 3, d: 36, az: -14, el: -14` (b2).

## Un cran en dessous (dit franchement)

- **6,4 → 10,9, le doigt** : le geste se lit (un doigt de verre monte jusqu'à l'œil), la lentille sur la pulpe non ; au contact, le doigt couvre l'œil.
- **18,6 → 23,9, l'eau** : les gouttes de `rain` se voient à peine, même à l'échelle du visage (à d < 100 rien du tout) : « un liquide » n'a pas sa démonstration nette ; le plan se lit comme « ton visage, ton œil ».
- **26,9 → 29,9** : dans l'anneau du champ sombre, un reflet blanc et un croissant gris (la lentille de `lentille.js · scan`) ; les sept autres cuvettes de la palette ne prennent pas le champ sombre.
- **3,6** : les paires d'O2 sont grosses et dominent le cadre de la cornée.
- **32 → 44,9** : 12,9 s sur la même lentille (quatre vues d'un seul mouvement) — à surveiller dans « rythme ».
- **63,35 → 69,46** : la lentille ≈ 30 % du cadre à la couture (d 56 → 46 imposé par `HAND.c12`).
- Non revus après correction : la fin de la plongée (50,4–50,55, visée recentrée), le filet gonflé (55,8, d 64), l'ancre de l'étiquette du papier (47,2).

## Ce que `qa` risque de signaler

29,9 (coupe sur la lentille en vol) ; 50,3–50,55 (la plongée `sine.in` jusqu'à d 8, puis le filet) ; 18,63 et 32,03 (fondus `mix`, posés sur une image) ; 1,5 (coupe sur le clignement) ; 36–44 (l'orbite de l'éclaté, 20 à 49 °/s).

## À changer ailleurs

- `src/oeil.js` (décor, si l'on veut que l'eau se lise) : `opacity: 0.55` → `opacity: 0.9` dans `const dropMat = …`, et `sc.set(on ? 0.55 : 0, on ? 2.6 : 0, on ? 0.55 : 0);` → `sc.set(on ? 1.1 : 0, on ? 5 : 0, on ? 1.1 : 0);` — non essayé.
- Rien dans `world.js`, `episode.json`, `index.html`. Aucun son ajouté à `sfx` (le monteur-son passe après) ; à lui signaler : la coupe sur la lentille en vol (29,9) et sa chute au bac (≈ 30,6), le clignement (1,5).
