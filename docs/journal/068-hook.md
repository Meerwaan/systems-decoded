# 068 · les 10 premières secondes refaites (0 → `toscene` 9,72) — journal

08/12, agent retoucheur (consigne : « une claque visuelle », niveau 069). Voix, texte, beats intouchés. Planches : `.cache/planches/068/hook/` (`c1` quatre candidates, `p1` → `p3`, `finale-0-10.jpg`).

## POSE0 choisie
Planche des quatre (`c1.jpg`, à 0,04, `gap` 1,6) : A az 108 el 2 — 67 % éclairé ; B az 118 el −4 — 31 % ; C az 128 el −3 — 28 % ; D az 115 el 6 — 78 %. B et C (caméra basse qui regarde haut) tombent sous 37 % : le haut du ciel est sombre. **A retenue** : derrière à droite de la perche, bas, le panier plein sur le ciel, le soleil bas dans le cadre en haut à droite (contre-jour), la perche qui vient de la gauche, le nez du Rafale en bas à gauche. D, plus éclairé, montre un panier plus petit et le Rafale de haut : moins « perche pointée ».
`POSE0 = { tx 90, ty −10, tz 0, d 560, az 108, el 2, fov 40, shift −130, side 60 }` (shift −40 collait le panier au titre : p1). `FIRST` : `gap` 2,5 → **1,6**, `turb` 0,7 → **1,6** (le panier secoue dès l'image 0). Éclairé 60 % (p3, 0,04). Mouvement de la première demi-seconde : **4,15** (même calcul que `qa`, 15 images `snap` de 0 à 0,467 s ; 3,0 puis 3,85 avant de pousser plus fort la caméra).

## Les plans (instants réels)
| instants | plan | événement |
| --- | --- | --- |
| 0 → 1,76 (`Et` − 0,12) | POSE0, poussée (d 560 → 472 à 0,5 s → 440) | le panier secoue (`turb` 3 en 0,22 s, ciel × 4), saute de côté (`dodge` 0,2 → 0,04), le Rafale approche (`gap` 1,6 → 1,35) et tangue un peu ; `punch` « panier » |
| 1,76 → 3,08 (`il` − 0,12) | `OVER_A` → `OVER_B` : haut derrière la verrière, la visée suit la perche, poussée d 1100 → 680 | le nez et la perche foncent, le panier grossit ; sur « approches… » le monde ralentit (ciel × 3 → × 0,8, `gap` 1,0 → 0,9) |
| 3,08 → 4,22 (`promesse` − 0,12) | `FACE` : devant à gauche du panier, le nez qui arrive, éclairé par le soleil derrière l'objectif | lent (ciel × 0,4)… « fuit » : `dodge` 1 en 0,26 s, la perche plonge dans le vide (`gap` 0,72 → 0,05), le ciel claque (× 4,5) ; `punch` |
| 4,22 → 5,44 (`verse` − 0,2) | `REVEAL0` → `REVEAL1`, un seul recul (`shot` en rapport, power2.out) | déjà branché (l'avant-goût de l'ancien montage) : le Phénix plein au-dessus du Rafale entier, le tuyau vert |
| 5,44 → 8,38 (`Comment` − 0,12) | `RIDE0 → RIDE1 → RIDE2` : à bord, 1,4 m au-dessus du tuyau, de sous la nacelle jusqu'au panier branché | le carburant (`flow`) file dans le même sens ; **chiffre géant** « ≈ 600 kilos par minute », kicker « Son tuyau verse », veille, de `debit` (6,21) à 8,11 (sorti avant la coupe). `chip-debit` n'est plus montré |
| 8,38 → 9,72 | `MISS` : le panier de trois quarts arrière droit, débranché, qui danse | la pointe de la perche entre en bas et glisse à côté du bord (`abeam` −50, `gap` 1,1 → 0,15, `dodge` 0,1 → 0,3) ; ciel × 0,6 (ralenti) ; `punch` « attrapes » |
| 9,72 | `RAF` inchangé | la coupe 3 dit maintenant aussi `abeam` 0, `turb` 0,7, `flown` = `flownOver(toscene)` (les valeurs d'avant : rien ne change après) |

`npm run camera` : aucune plage fixe avant 35 s ; par seconde 0 → 9 : 22 · 17 · 36 · 20 · 83 · 56 · 36 · 44 · 30 · 12 °/s (le 83 est le recul vers le Phénix).

## Boucle
`fin.js` : `GAP_RATE` 0,4 → 0,22 (le `gap` 1,6 → 1,35 en sine.out part à ≈ 0,22 m/s) et `SKY_K` 3,5 → 4 (le ciel du premier plan). `LOOP_FROM` suit POSE0 tout seul (d × 1,12, el − 2). Vérifié : 0,04 et 92,19 (p3) — même cadre, même panier, même soleil.

## Sons (0 → toscene, `episode.json → sfx`)
Gardés : `sig-dossier` 0,02 (main, −10) ; `068-panier-tremble` 0,02 (la secousse).
Remplacé : `068-panier-tremble` à `accroche$+0.02` → `whoosh-rapide` (fx, −12, 0,45 s) : le panier chassé.
Ajoutés : `whoosh-lent` à `promesse−0.2` (fx, −16, 0,7 s) : le recul vers le Phénix ; `068-carburant-coule` à `promesse:tuyau$+0.01` (fx, −20, 1,4 s) : la descente le long du tuyau ; `whoosh-rapide` à `promesse$+0.05` (fx, −15, 0,5 s) : la perche qui rate le panier.
`npm run sfx -- 068` : oreille ✓ (décor −22,4 dB sous la voix de 0 à 10 s). **21 sons ponctuels** (18 avant) : au-dessus des 12–18 de la recette.

## Ce qui reste faible
- 1,8 → 3,1 (plan 2) : la verrière et le nez en contre-jour, sombres, occupent le bas du cadre ; le panier reste petit (≈ 15 → 25 % de la largeur). C'est le plan le moins fort des six.
- 5,4 (fin du recul) : le Rafale entier mais petit (≈ 20 % de la largeur) sous le Phénix ; le haut du cadre est du ciel vide.
- 5,4 → 8,4 : le Rafale vu presque de face d'en haut (el 19–28) ; la dérive pointe dans la zone haute à droite du chiffre géant vers 6,5 s ; le tuyau n'est qu'un trait vert lumineux en bas à gauche (le bloom vert bave à 8,2).
- 3,5 « fuit » : `dodge` 1 en 0,26 s à 7 m de l'objectif, voulu ; `qa` peut le classer « heurté ». Le recul 4,2 → 5,4 (83 °/s) aussi.
- Non vus en image : 2,5 · 4,6 · 6,8 · 9,0 tels quels après les derniers réglages (`finale-0-10.jpg` est rendue, pas relue : budget d'images).
- 5 chiffres géants dans le film (le haut de la fourchette 3–5).

## À changer ailleurs
- Rien d'obligatoire. `metrics/iterations.md` : le pari du 068 peut nommer « 6 plans en 10 s, POSE0 perche + panier en contre-jour ».

## Images lues
28 (c1 : 4 ; p1, p2, p3 : 8 chacune). Les deux planches de référence (avant / 069) en plus.
