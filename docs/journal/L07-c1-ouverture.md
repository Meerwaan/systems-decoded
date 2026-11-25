# L07 · c1-ouverture.js — journal (chapitre, 0 → HAND.c12 = 180,38 s)

Lu : actes-maj (dont § 8 « tout à l'image, tout nommé »), ma section, world.js, main.js, direct.js (cut, match, path, punch), overlay.js (createCallouts), long.js (fact), journal fibre.js. Images lues : 32 (planches p1 12, p2 12, p3 8 — deux de trop, faute à la p3 de contrôle).

## Les étiquettes (§ 8)
`label(title, sub, anchor, x, y, from, to, tone)` → `co.add(...)` + `show` / `hide(to − 0,24)`. Toujours `align: "start"` : **`createCallouts` calcule `right = 1080 − x` pour `align: "end"`** (reste du format vertical, faux en 16:9). Ancres ajoutées par mon fichier sur les pièces elles-mêmes (Object3D enfants des groupes des décors, elles suivent l'éclaté) : couches du câble (`items.cable.children[0..3]`), fibre (x 60, sur le verre), bord de la face polie, cœur/gaine/frontière du PRINCIPE, points du barreau, page des documents. Trois au plus, ≥ 1,5 s, cachées à la coupe ; jamais posées sur le disque du gros plan (x ≥ 1480 là).

## Les plans et leurs raccords
| t | plan | raccord / ce qui bouge |
| --- | --- | --- |
| 0 → 2,60 | FIRST + POSE0 (hook1), `flow` 1,5 dès 0 ; « Ta box », « Le câble de la fibre » | poussée d 56 → 46 qui accélère dans la coupe |
| 2,60 | `D.match` → BANC fibre `fibreLong` (`core` 0,5, éclairs) ; « Le fil de verre » | mouvement : on suit les éclairs le long du câble |
| 4,5 → 9,36 | `path` le long de la fibre jusqu'à d 150 ; « La lumière » | travelling continu |
| 9,38 | `hist`, `dim` 0 → 1 ; « Le verre d'autrefois » | même forme, la diagonale à la même place |
| 11,30 | TERRE, POSE0 élargie (d 110, fov 36) ; « Ta box », « Prise de la fibre » | même lieu que l'image 1 |
| 13,20 | POSE0 d 60 → 50 ; `pulse` 0 sur « l'éteindre » ; « Ton câble de fibre · la lumière s'arrête » | même boîte à la même place ; ni pli ni meuble |
| 17,11 | USINE `drop` d 460 → 380, `heat` 1, `drop` 0,15 → 0,55, en-tête 1 900 °C ; « Le four », « Goutte de verre fondu » | lieu à lieu sur un souffle |
| 19,90 | `proof` d 820 → 700, `tension` 1 sur « tirer » ; « Roues de serrage », « La fibre » | on suit le fil vers le bas : le fil à la même place (horizontal) |
| 22,95 | `proofBreak`, `flaw` 1 sur « casser » ; « Défaut caché » | même fibre, même place, plus près |
| 26,33 | BANC câble, `pool` 0, `grid` 0, `hot` 1, `drift` 0 : le noir chaud | « Alors… » : rien ne bouge |
| 27,04 | `cableWide`, `explode` 1 sur « l'ouvre » (27,18, 0,72 s), recul vers `exploded` puis glissade az −26 → −20 | — |
| 29,94 → 33,90 | `named` 1…4 ; Gaine / Fils de renfort / Résine / Le fil de verre (3 au plus) | — |
| 35,9 → 38,9 | plongée (`fromD` 600) jusqu'au bout du verre du câble ; `fact` 125 µm | un seul mouvement, posé avant la coupe |
| 39,05 | FIBRE `glassEnd` d 90 → `coreEnd` d 34 → 30 ; `core` 1 sur « centre » ; « Le verre », « Le cœur · le verre qui guide » ; `fact` 9 µm ; `pulse` 1 sur « éclairs » + `D.punch` 45,61 | même bout de verre, même place ; coupe dans le blanc avant « Elle passe » |
| 46,72 | `fibreLong`, éclairs ; « Éclairs infrarouges » | le cœur → la fibre |
| 51,6 → 57,0 | `fibreBend` d 300, `bend` 0 → 0,4 → 0 ; `fact` 200 000 km/s ; « Le fil de verre · souple » | mouvement continu |
| 57,05 | `glassEnd` d 70 → 60, « Le cœur · la lumière y reste » | coupe sur « Alors » |
| 58,62 (carte) | PRINCIPE large (SHARP), `ray` 0 → 0,45 (la lumière nomme le cœur) ; « Le cœur », « La gaine » | bout de fibre → cœur agrandi |
| 66,12 | PRINCIPE plus près, `ray` 0 → 0,4 ; « Cœur · moins vite », « Gaine · plus vite » ; `fact` < 1 % | même tube, même place |
| 71,8 / 74,75 / 76,55 | `entry` (le bout gauche, les bagues) : ray 0 ; `steep` 1 ray → 0,3 (traverse, signal) ; `steep` 0 ray → 0,3 (rebondit) + `D.punch` 77,78 | même cadre, `ray` remis à 0 par la coupe |
| 78,55 | gros plan sur le rebond (x ≈ 0 à ray 0,5, tombe sur « renvoyée ») ; « La lumière », « Frontière » | — |
| 85,25 | PRINCIPE large, `ray` 0 → 1 ; « Réflexion totale » ; 90,9 la caméra rase la frontière ; « Deux verres » | — |
| 95,68 | rasant d 170 (`path`), `ray` 0,3 → 0,6 ; « Rayon presque à plat » ; `D.quiet` sur « plat » | — |
| 104,6 | barreau de près (d 60, même diamètre à l'image), recul `fromD` jusqu'à `hist` sous la carte ; « Le verre lui-même » | tube → barreau |
| 108,4 → 121,3 | `hist`, lecture 100 → 50 → 25 %, `dim` 1 sur « guider » ; repères 3 m / 6 m ; `path` le long du barreau | — |
| 121,36 | `histFar`, 1 % ; « 20 m : il reste 1 % » | même barreau, même sens |
| 124,22 | le barreau vu en bout (az 80) puis recul ; « Une « vitre » de 20 m » | — |
| 131,80 | DOCS Kao (fondu `mix` 0,25, `pool` 0,08) ; « Article de Charles Kao » | lieu à lieu |
| 136,62 | barreau, `impure` 1, poussée le long ; Fer / Cuivre / Eau ; `impure` 0, `clear` 0,5, recul ; « Verre purifié » ; `fact` Nobel 2009 ; `clear` 0 | — |
| 151,95 | DOCS Corning (fondu) ; `fact` août 1970 ; « Le carnet de Corning » | — |
| 158,66 | `hist` long, `clear` 0,6, 2 % ; `D.punch` sur « franchie » | — |
| 164,66 | au ras du barreau (az −70), `clear` 1, 95 %, `path` jusqu'au bout | — |
| 172,75 | le barreau seul (`dim` 0, `clear` 0) → `HAND.c12.from[0]` à 178,78 ; « Verre de sable fondu » ; `seam(D, "c12", "out")` | glissade vers le bout sombre |

Un `D.punch` par chapitre : 45,61 (On l'ouvre), 77,78 (Pourquoi), 163,98 (Le verre qui éteignait). `D.quiet` : cœur, ricoche, plat, moitié (l'étiquette le dit).

## Anti-parasites vérifiés à la main
Aucun `shot` ≤ 0 ; aucun tween qui traverse une coupe (la goutte finit à 19,8 avant la coupe de 19,90 ; chaque `ray` finit avant la coupe qui le remet) ; `flow` changé à 0 (phase nulle) et sur des coupes seulement.

## Un cran en dessous (non revus : budget d'images dépassé)
- 26,33–27,04 le « noir chaud » (`pool` 0, `hot` 1) : jamais vu.
- 131,8 et 151,95 les documents : à 134,5 la page était **brûlée de blanc** (illisible) avec `pool` 0,3 ; passé à 0,08 sans le revoir. Si encore blanche : reculer (`d` 160) ou baisser l'exposition de la page dans `fibre.js`.
- 90,9–95,7 la caméra qui rase (el 1), 104,6 le barreau à d 60, 164,66 la pose basse az −70, 172,75 : non regardés.
- 53,5 : la fibre de `fibreBend` (d 300) reste un peu petite.
- `npm run camera` : 28,5–36,0, 41,7–45,6, 63–91 en « image quasi fixe » (< 4 °/s) : poussées lentes et éclaté, la scène bouge (named, éclairs, rayon).

## À changer ailleurs
1. `kit/lib/overlay.js` · `createCallouts` : `box.style.right = \`${1080 - x}px\`` → `box.style.right = \`${BRAND.W - x}px\`` (le 16:9 ; je n'utilise que `align: "start"` en attendant).
2. `world.js` · `FIRST` (facultatif) : ajouter `flow: 1.5` pour que l'état de la première image dise ce que c1 pose à 0 (`now(0, { flow: 1.5 })`).

## Retouche du 15/11/2026
Planches : `.cache/planches/L07/retouches/c1/` (avant, apres1 à 3). 4 images lues.
- **71,8–78,55 ricochet sans noms** → cadre élargi (`entry` d 220 → 340, sinon les étiquettes tombaient sur le tube) ; les coupes qui rejouent le rayon (74,75, 76,55) repartent de la pose où est la caméra (plus de saut) ; « Cœur · le verre qui guide » (bas gauche) et « Gaine · un second verre, autour » (haut droite) de 71,85 à 78,55 ; « Frontière » 72,2 → 74,75 ; « La lumière, lancée de haut / à plat » sur `rayHead` (bas droite). Ancres neuves `aECore`, `aEClad`, `aEFront` près du bout gauche. Vérifié à 72,5, 75,6, 76,4, 76,6, 77,6.
- **Documents brûlés** → `pool` 0 (au lieu de 0,08) : **toujours blancs** à 134 et 154 ; la page se lit mieux de près (« 1 km », « 17 dB/km »), mais la vraie cause est dans `fibre.js` (voir plus bas).
- **Kao 132,5–136,5 immobile** → coupe à `kao:charles` − 0,12 (134,02) vers le titre de l'article (`kaoNear`, d 66 → 58) ; « Article de Charles Kao » de 134,12 à 136,6. Vérifié à 134,0 / 134,067.
- **Corning 153–158,5 immobile + fil vert sans nom** → coupe à `corning:équipe` − 0,12 (156,18) vers la mesure (`corNear`) ; « Le carnet de Corning » passe à gauche sous le fait (152,45 → 156,18) ; « 1 km de fibre · la lumière mesurée au bout » sur le « 1 km » écrit (`aKm`). Le « fil vert » était l'ellipse verte autour de « 17 dB/km ». Vérifié à 154,5, 156,133 / 156,233, 157.
- **165 « franchie »** → « Le barreau de verre · 20 mètres » (`aRod(450)`, haut gauche) dès la coupe 164,71 jusqu'à 169,5. Vérifié à 165,2.
- **Plan de 20 s (111,7)** → la coupe de 121,36 ne se voyait pas (deux barreaux sombres en diagonale) : elle va maintenant au ras du barreau, dans son axe (`along`, az −72), les 20 m qui s'enfoncent dans le noir ; en-tête « lumière restante » gardé (25 % → 1 %). Vérifié à 121,333 / 121,4, 122,5.
- **Plan de 16 s (136,6)** → coupe sur « Nobel » (148,31) au ras du barreau purifié (`lowN`) ; « Verre purifié » finit à la coupe. 136,62 → 148,31 = 11,7 s (juste sous 12). Vérifié à 149,5.
- **32–36 éclaté** → `pulse` 1 sur « dessous » (33,9) : la lumière court dans le fil de verre nommé ; la caméra tourne un peu plus (az −13, d 560). Vérifié à 33,6, 34,6.
- **41,5–45,5 bout du cœur** → le cœur respire (`core` 1 → 0,72 → 1, 42,6–44,6) et la caméra tourne autour du disque (az 84 → 68). Vérifié à 43,2, 44,0.
- **85,5–89,5 miroir** → la caméra voyage avec le rayon (tx −160 → 170, d 480 → 440). Vérifié à 87,5.

### À changer ailleurs
1. `episodes/L07-fibre-optique/src/fibre.js` (pages DOCS) : `const mat = new THREE.MeshStandardMaterial({ map: pg.tex, roughness: 0.92, emissive: 0xffffff, emissiveIntensity: 0.32 });` → `emissiveIntensity: 0` et, juste après, `mat.color.setScalar(0.55);` — la page reste brûlée à `pool` 0 (non essayé : hors de mon fichier).

### Reste à voir (hors liste)
- Les faits « 125 µm » (35,9) et « 9 µm » (41) s'affichent **« 9 MM »** en capitales (µ → Μ) : à écrire « 9 microns » / « 125 microns ».
- 34,6 : « Le fil de verre » (1300, 520) est posé sur le fil.
