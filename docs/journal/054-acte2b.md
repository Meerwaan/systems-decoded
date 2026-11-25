# 054 · acte2b.js — journal (02 AUTOPSIE, la tour, 38,76 → 48,72)

Agent acte, 21/11. Lu : recettes (agents, actes), regles-image, `054-actes.md` (haut + § acte2 / acte2b / acte3), `054-actes-maj.md`, `world.js`, `main.js` (en-tête), `index.html` (étiquettes), API `direct.js` / `blocks.js`, journaux tour, site, habillage, modèle, acte2 ; `tour.js` (ancres, `update`). Planches : `.cache/planches/054/acte2b/` (p1 à p4) ; `proj.mjs` = projecteur de poses sans rendu (où tombent la caisse, la base, le toit, les anneaux en pixels).

## Monté

| Instants | Voix | Image |
| --- | --- | --- |
| 38,76 | — | coupe `CRATE_LOW` (caméra ≈ (−2650, 110, 2250), fov 58) : `STAGED`, `mood` 0, `crate` 1, sans ville, barrière, toi, foule ni câble |
| 38,76 → 40,36 | « 800 kilos d'explosif… » | poussée lente autour de la caisse (linéaire, encore en mouvement à la coupe) ; la caisse en bas à gauche ≈ 160 px, le coin de la tour aux rayons X qui monte hors du cadre ; `chip-crate` 38,88 → 40,20 |
| 40,36 | « pour 19 000 tonnes » | coupe `TONNES` (la moitié basse de la tour, la caisse un point à son pied), puis la caméra monte et recule (`path`) jusqu'à la tour entière `XR` à 41,90 ; `chip-tonnes` en place fixe 40,62 → 41,80 |
| 41,96 → 42,84 | « 10 niveaux sont minés » | `mined` et `charges` 0 → 1 ; la caméra tourne lentement (`XR` → `XRB`) ; `chip-niveaux` à gauche de la tour |
| 43,10 | « Les détonateurs à retard » | coupe sur l'établi `DET` (= `detClose` à d 58, relevé, décalé à gauche), `BENCHED`, `explode` 1, `litDet` 0,6 ; poussée d 58 → 50 ; l'anneau se dessine SUR « retard » (`delays` 0 → 1) ; `chip-detonateur` |
| 44,37 | « règlent l'ordre » | coupe `XR2` (tour entière, un peu plus à droite), `mined` 1, `charges` 1 ; les dix anneaux se dessinent bas → haut (44,44 → 45,38) ; `chip-retard` en place fixe 44,79 → 47,47 |
| 45,43 → 47,06 | « chaque charge attend son tour » | la caméra se rapproche et monte le long des anneaux (`XR2` → `XR2A` → `UP`) |
| 47,06 | « Et si un seul part trop tôt ? » | coupe `EARLY` (le niveau du haut et son anneau, `drift` 0 : tout se fige) ; sur « seul » (47,72) `early` 1 : l'anneau et le niveau passent signal, battement lent ; `chip-tot` 48,13 → 48,57 ; punch « tôt » 48,32 (relâché à 48,70) |

Couture de sortie : site, `mined` 1, `charges` 1, `delays` 1, `early` 1, `mood` 0, `town` 0, `barrier` / `you` / `crowd` / `cable` 0 ; toutes les étiquettes sorties à 48,69.

## Poses (repère de la tour)

```js
CRATE_LOW = { tx: -810, ty: 775, tz: -282, d: 3200, az: -36, el: -12, fov: 58, shift: 400, side: 0, drift: 0.15 } // caméra ≈ (−2650, 110, 2250)
TONNES    = { tx: 300, ty: 2600, tz: 0, d: 11500, az: -32, el: -3, fov: 40, shift: 520, side: 40 }
XR        = { tx: 700, ty: 4500, tz: 0, d: 26000, az: -28, el: 4, fov: 48, shift: 135, side: -40 } // toit ≈ 415, base ≈ 1215, anneaux x ≈ 690
XR2       = { tx: 800, ty: 4500, tz: 0, d: 25500, az: -20, el: 3, fov: 48, shift: 135, side: -20 }
UP        = { tx: 1100, ty: 6200, tz: 0, d: 15000, az: -23, el: 4, fov: 48, shift: 60, side: 60 }
EARLY     = { ...VIEW.early, d: 4000, fov: 44, side: 220, drift: 0 } // l'anneau x ≈ 700 (à 927 sous les boutons avec VIEW.early)
DET       = { ...VIEW.detClose, d: 58, shift: 260, side: 120 } // établi
```

## Planches (26 images lues)

- p1 (8) : caisse lisible ; grue directe caisse → tour entière (d × 12 en 1,6 s) : chaque étage doublé par le flou de mouvement à 40,85 ; `VIEW.xray` (fov 32) met les niveaux 0 à 2 sous les sous-titres (base y ≈ 1 500) ; détonateur trop bas et étiquette sous les boutons ; montée le long des anneaux doublée à 46,2.
- p2 (8) : objectif 48 (moins de rapport de distance) : mieux, mais la grue doublait encore ; la caisse et son étiquette sortaient par le bas pendant la grue → **coupe** sur « pour » vers la moitié basse de la tour, puis montée douce. Détonateur et anneau très lisibles (44,15).
- p3 (8) : caisse, coupe « tonnes », tour entière : nets. Montée le long des anneaux propre ; coupe sur `EARLY` avant « Et si » : le niveau et l'anneau signal, « Trop tôt ? » lisible, tout sorti à 48,68.
- check : contraste de « 03 RÉPONSE » en défaut à 45,4 s (le toit sous l'en-tête) → tour un peu plus petite, toit ≈ 415 px ; p4 (2) : 42,7 et 45,4 propres. `check -- 054` passe (67/67 contrastes).

## Un cran en dessous

- 38,76–40,36 : derrière la caisse, seuls les quatre premiers étages (une cage de poteaux de verre) : la tour se lit comme un mur ; elle n'est entière qu'à la coupe de 40,36.
- 41,9–47,0 : la tour ≈ 21 % de la largeur (le plan en voulait 35 %) : entre l'en-tête et les sous-titres, il n'y a pas plus de place ; les deux voisins sont dans le cadre sans étiquette dans cet acte (le droit en partie sous les boutons).
- 41,96–42,84 : tant que `tour.js` n'est pas changé (ci-dessous), les dix niveaux s'allument ensemble, pas l'un après l'autre.
- 45,4–47,47 : `chip-retard` (zone haute, place fixe) couvre le coin gauche des derniers étages ; les anneaux, à droite, restent dégagés.
- 47,06–48,72 : plan figé 1,66 s (voulu : « tout se fige ») ; vivent l'anneau qui bat, le passage au signal (47,72), l'étiquette (48,13), le punch (48,32).
- Non vus : 43,1–43,9 (le détonateur avant son anneau), 44,4–44,8 (le début de la cascade des anneaux).

## Sons (pour le monteur-son ; jamais sur un mot)

- 38,76 coupe sur la caisse (souffle 38,36–38,88) : la caisse posée, un choc sourd.
- 40,36 coupe vers la tour (souffle 40,12–40,44) : le changement d'échelle, un souffle grave.
- 42,84–43,20 (souffle) : les dix niveaux allumés ; 43,10 coupe sur l'établi.
- 44,37 coupe retour à la tour (l'anneau du détonateur vient de se dessiner : un tic dans 44,36–44,44).
- 45,08–45,43 (souffle) : la cascade des dix anneaux (44,44 → 45,38), une série de tics qui monte.
- 47,06 coupe sur le niveau du haut (souffle 46,76–47,16).
- 48,44–48,72 (souffle après « tôt ») : l'anneau passé signal et le punch, un coup.

## À changer ailleurs

- `world.js` → `VIEW.crate` (la pose basse près de la caisse, vue sur p1–p3) :
  `crate: { ...P, tx: -810, ty: 775, tz: -282, d: 3200, az: -36, el: -12, fov: 58, shift: 400, drift: 0.15 },`
- `world.js` → `VIEW.xray` (l'ancienne met la base à y ≈ 1 500, sous les sous-titres, et le toit sous l'en-tête) :
  `xray: { ...P, tx: 700, ty: 4500, tz: 0, d: 26000, az: -28, el: 4, fov: 48, shift: 135, side: -40, drift: 0.2 },`
- `world.js` → `VIEW.early` (l'anneau tombait à x ≈ 927, sous les boutons TikTok) :
  `early: { ...P, tx: 1200, ty: top + 200, tz: 300, d: 4000, az: -26, el: 4, fov: 44, shift: 60, side: 220, drift: 0 },`
- `tour.js` — `mined` « niveau après niveau », bas → haut (identique à 0 et à 1) :
  - ligne 801 : `for (let r = 0; r < NR; r++) LV[MINED[r]] = clamp01(mined * 1.9 - r * 0.1) * (r === NR - 1 ? 1 - early : 1);`
  - ligne 837 : `L.mat.emissiveIntensity = isEarly ? 0.55 * early * pulse : 0.32 * clamp01(mined * 1.9 - L.r * 0.1);`
