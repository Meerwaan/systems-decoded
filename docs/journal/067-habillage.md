# 067 · Freinage d'urgence — journal de l'habillage (`src/habillage.js`)

2026-12-07, 02 h 30 → 03 h. Agent décorateur. Planches dans `.cache/planches/067/habillage/`.

## Lu

recette-decorateur, recette-agents (cadre, première image, économie), regles-image, standard-064, 067-actes, plan.js, world.js, journal de rue.js, tête de rue.js, tête de details.js.

## Décision de matière

Le catalogue `details.js` est en verre et en traits (rayons X). La rue du 067 est un vrai lieu peint (standard 064) : l'habillage est **plein**, peint, mouillé, avec le même air et le même « œil de la caméra » que la rue. `dressRue(U)` reçoit les uniformes de `rue.js` (`uInk`, `uSun`, `uSeen`) : aucun `update`, la brume chaude et le gris plat de `seen` suivent d'eux-mêmes. Plafond de couleur 2.

## Touches (trois)

1. **Réverbères** (lanternes parisiennes sur colonne de fonte, 4,9 m), trottoir de droite à 42 cm de la bordure, tous les 30 m ; trottoir de gauche seulement de z = 300 vers −z (jamais côté place, ligne du soleil). Éteints (fin d'après-midi) : leur verre reflète le ciel comme les fenêtres. Raison : le rythme et l'échelle d'une ville, les lignes qui filent au point de fuite.
2. **Platanes taillés en rideau**, trottoir de droite seulement (façade éclairée), tous les 15 m, grille de fonte au pied ; houppier étroit (≤ 1,9 m, x ≤ 620 : il ne traverse plus les balcons — première version, les garde-corps passaient à travers). Ils portent ombre (le soleil bas les couche sur la façade). Raison : une rue où l'on vit ; ils découpent la longue façade.
3. **Stores bannes** sur six boutiques de la rangée de droite (z 3 600, 4 200, 7 900, −2 600, −5 200, −9 400). Raison : des commerces, des gens abrités il y a une minute. Peu visibles dans les plans actuels.

## Où rien ne va

- Droite, z −250 → +1 900 : rien (derrière le piéton dans `shapes`, derrière ta voiture arrêtée dans `front`, `wideLow`, derrière le héros dans `chase`). Un réverbère à z −250, à côté de l'intervalle.
- Droite, aucun réverbère entre z −3 000 et −800 : vu de `bonnet`, une colonne y tombe pile derrière l'intervalle.
- Gauche au-delà de z 300 (la place, la ligne du soleil) : rien.
- `POSE0` : rien dans le cadre étroit (fov 24), sinon un arbre lointain minuscule au bord droit ; éclairé 57 % → 59 %, image inchangée à 270 px.

## Planches (30 images lues : 2 de plus que les 24 visées)

- `avant.jpg` (8) : POSE0, fleet, shapes, bonnet, front, chase, top, wideLow. Les plans serrés (front, wideLow, shapes, chase) ne voient que le tronçon de l'intervalle : façade éclairée, rien à y ajouter sans passer derrière un sujet. Le vide est dans `bonnet` (une façade sans fin, une rue nue vers −z), `sky`, `fleet`.
- `apres1.jpg` (8) : première pose ; seuls `bonnet` gagne (rangée d'arbres). Tronçon dégagé trop large (−1 800 → +1 900).
- `apres2.jpg` (9) : placement revu, + into the sun, camView `seen`, sky. `bonnet` et `sky` : une vraie rue de ville. camView `seen` : rien derrière le piéton.
- `zoom1.jpg` (3, 520 px) : les garde-corps des balcons traversaient les houppiers → houppiers resserrés.
- `zoom2.jpg` (2, zones) : rien de clair sous l'en-tête ni sous les boutons (les arbres sous l'en-tête sont sombres).
- `apres-final.jpg` : mêmes instants que `avant.jpg`, tirée, non relue (budget).

## À changer ailleurs

- Rien dans `world.js`. Les deux lignes d'accroche sont posées dans `rue.js` (import l. 34, `group.add(dressRue(U).group)` après `group.add(rain)`) — **un autre agent éditait `rue.js` au même moment (02 h 37)** : si une réécriture complète du fichier les efface, les remettre telles quelles.

## Pas au niveau

- Les plans les plus longs du film (`top`, `front`, `wideLow`, l'œil) n'en profitent presque pas : ils regardent le tronçon de l'intervalle, qu'on garde nu. L'habillage paie dans `bonnet` (scène, 10 → 15 s), `sky` (abo), `fleet`.
- Les houppiers restent des masses lisses (« boules ») de près ; à la distance de `bonnet`, ils se lisent comme des platanes.
- Les stores bannes ne se voient dans aucun des plans tirés.
