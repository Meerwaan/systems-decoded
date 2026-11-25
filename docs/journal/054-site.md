# 054 · `site.js` — journal du décor

Agent `decor`, 20/11. Fichier : `episodes/054-demolition/src/site.js`. Planches : `.cache/planches/054/site/` (p1 à p5, `e*.json`, `proj*.mjs` = projecteur de poses sans rendu).

## Ce qui est construit

- **La ville du L06** (`buildQuartier`, importé tel quel, rien touché dans le L06) posée à `QUARTER.at`, derrière la tour. Nombres passés : town (lu), lights 0, **shed 1** (pas 0 : avec shed 0 la cabine de l'ascenseur du L06 reste allumée, un point lumineux au pied de la ville ; shed 1 l'éteint — fenêtres, pièce, poste, câbles restent coupés par leurs propres nombres), relit 0, tv 0, lift 0, feed 0, poste 0, room 0, you 0, socket 0, prio 0. Son **sol en grille** (2,6 km) et son **horizon** de nuit (une bande ink très basse, pas de ciel) restent affichés quel que soit `town` : c'est le sol du site. Lisible en planche : des barres de verre et leurs étages autour du pied de la tour, rien de clair de près, aucune lumière de nuit.
- **Les deux voisins** : verre (`asShell` 38), arête ink, étages, trumeaux et fenêtres dessinés en rubans d'espace écran (rien sous 1,4 px), acrotère. `safe` : contour veille épais avec halo, verre et étages teintés veille. Ancres `left` / `right` = coin haut avant côté tour.
- **Le périmètre** : cercle de 200 m (tracé à r − 80 cm, devant les pieds des barrières, sinon il se perd dessous), qui se dessine **des deux côtés à la fois** depuis ta ligne de regard, avec une tête claire pendant le tracé ; et **le rayon** (tirets, deux traits de bout) de la barrière au pied de la tour, dessiné avec lui — c'est « deux cents mètres » à l'image.
- **Le barrage** : 18 barrières Vauban pleines (gris clair, `metal` 0,4) instanciées sur le cercle — tubes, 15 barreaux, pieds plats, crochets ; leurs barreaux et tubes s'effacent avant de passer sous 2 px (plus d'escalier qui grouille), et **au loin deux lignes ink** prennent le relais (fondu 26 → 70 m). **La rubalise** : bandes signal / ink en diagonale, qui flotte un peu (`time`), effacée avant 2 px.
- **Les gens** (`@kit/figure.js`, tout en verre, tête comprise) : **toi** (figure réelle, la plus claire, de dos face à la tour) ; **trois policiers** avec casquette, face au public ; **le boutefeu** debout à 1,5 m à gauche de sa table (hors du plan `post`) ; **22 habitants** (`CROWD.seed`), quatre attitudes (bras croisés, mains aux hanches, qui montrent, **quatre qui filment au téléphone**, écran ink faible), 10 % d'enfants. Les habitants, et policiers + boutefeu, sont **cuits en une seule coque** chacun (3 appels de dessin au lieu de ≈ 1 000 ; ils se cachent comme des pleins au lieu de s'additionner). Un **couloir vide** derrière toi (|x − 250| < 4,3 m, z < 210,5 m) et un trou à l'œil de la candidate A : les caméras se posent là. **Au loin, chaque personne devient un trait ink** (figure d'architecte, fondu 24 → 80 m) : toi 1, staff 0,72, habitants 0,5 — sans ça, rien ne se voyait dans `wide` ni `circle`.
- **Le poste du boutefeu** : table pliante (plateau gris, pieds en A), `A.box` sur le plateau (world.js y monte l'exploseur).
- **Le câble de tir** : ruban d'espace écran à shader propre, mort = cœur sombre et liseré ink ; il sort de l'arrière du boîtier, glisse sur le plateau, **tombe en glissière** par le bord arrière (pas une boucle sous la table) et court au sol avec de légères ondulations jusqu'à `CABLE[4]`. `run` : tête blanche-veille (lueur à cœur, 26 px au moins) + traîne veille de 18 m derrière elle ; ce qu'elle a passé reste allumé veille (0,42) ; à `run` 1 la tête a disparu, le câble reste veille. Devant la tête, le câble reste mort : on voit où elle va.

## Nombres de l'état (chez moi)

`shell` voisins (verre, arêtes, étages) · `town` les immeubles du L06 (le sol et l'horizon restent) · `barrier` barrières, rubalise, policiers, boutefeu et leurs traits lointains · `you` toi (et ton trait) · `crowd` habitants, téléphones, traits · `perimeter` cercle + rayon (tracé des deux côtés, tête claire pendant le tracé) · `safe` contour et verre des voisins en veille · `cable` le câble · `run` la tête et la traîne.

## Poses (vérifiées sur planche, à coller dans `VIEW`)

```js
// 1 · barrier — toi de dos en bas à gauche, barrières + rubalise en travers, policier à droite, rayon et cercle au sol, la tour au fond (base y ≈ 840, ne masque rien)
barrier: { ...P, tx: 0, ty: 3300, tz: 0, d: 20975, az: 0.83, el: -8.36, fov: 46, shift: 520 },
// 2 · circle — tout le cercle, le rayon, la tour au centre, voisins, ville, les traits des habitants au point proche (le cercle déborde un peu à gauche et à droite, sous les boutons TikTok à droite)
circle: { ...P, tx: 0, ty: 0, tz: 4000, d: 62769, az: -7.13, el: 39.59, fov: 56, shift: 60 },
// 3 · post — l'exploseur bas dans le cadre (y ≈ 1 035), le câble qui part, la base de la tour à y ≈ 460 (son haut sous l'en-tête)
post: { ...P, tx: -3200, ty: 86, tz: 19700, d: 280, az: -12, el: 15, fov: 48, shift: -60 },
// 4 · cableRun — au ras du câble derrière la tête à run 0,6 (la tête au centre, y ≈ 810, la traîne vers toi, le câble mort jusqu'au pied de la tour)
cableHead: { ...P, tx: -1954, ty: 2, tz: 8360, d: 2917, az: -10.88, el: 7.45, fov: 40, shift: 150 },
//   (le VIEW.cableRun de l'architecte marche aussi : tête lisible à run 0,3)
// 5 · wide — tas, deux voisins entiers en veille, barrage et traits des gens à y ≈ 1 180, câble veille
wide: { ...P, tx: 0, ty: 1200, tz: 4000, d: 32941, az: 0.9, el: 13.7, fov: 52, shift: 330 },
// 6 · candidates : A' = la pose `barrier` ci-dessus à l'état FIRST (la tour qui plie dans sa poussière au milieu, toi et le barrage en bas, sans masquer la base) ;
//     D' = ton épaule, ta tête en bas à gauche (y ≈ 1 400), la tour pleine hauteur :
hookD: { tx: 0, ty: 4300, tz: 0, d: 21161, az: 0.83, el: -11.14, fov: 36, shift: 430, side: -60, roll: 0, drift: 0, dof: 0 },
```

Les poses de l'architecte `A` et `D` (`docs/054-actes.md`) ne cadrent ni toi ni les policiers : en 9:16, le champ horizontal ne fait que ± 10° ; toi (x 250) n'est dans le cadre que si la caméra est presque dans l'axe toi → tour (x ≈ 250 à 330). A' et D' le font.

## Ce qui a raté, et pourquoi

- p1 : le trait du cercle (1,2 cm, ink 1) faisait une barre blanche sous les barrières de près → 0,5 cm, ink 0,82.
- p1 : la tête du câble ne se voyait pas à 100 m (lueur 15 px) → lueur 26 px, k 1,9, traîne plus vive, `uTail` 18 m.
- p1-p2 : `wide` et `circle` sans personne (une figure de verre à 300 m = 10 px de reflet) → traits d'architecte.
- p2 : le boutefeu entrait coupé au bord gauche du plan `post` → déplacé, mains au repos.
- p2-p3 : sous la table, le câble faisait une boucle en U (sa chute + sa fuite au sol vue en perspective) → il tombe en glissière jusqu'à 1,3 m plus loin.
- p1-p5 : **une ligne claire au pied des barrières** de près. Cru d'abord venir des habitants (vignettes p4 lues trop petites) ; mesuré au pixel (`meas3.cjs`, sharp) : identique avec town 0, crowd 0, you 0 → c'est le reflet du studio sur le tube bas (métal 0,4, rugosité 0,42). Tubes et barreaux passés à rugosité 0,56, métal 0,35, `env` 0,6 — **non revu en image** (budget de 30 images atteint). La cuisson des figures a été rendue robuste au passage (triangles lus par l'index et les accesseurs).

## À changer ailleurs

- `world.js` → `VIEW` : remplacer `barrier`, `circle`, `post`, `wide` par les poses ci-dessus (et ajouter `cableHead` si l'acte veut suivre la tête de près).
- `docs/054-actes.md` → candidates A et D : prendre A' (= `VIEW.barrier` ci-dessus, état `FIRST`) et D' (`hookD`) pour la planche des quatre.
- `tour.js` (agent tour) : **ne pas dessiner de second sol en grille** hors de l'emprise de la tour — le sol du site est celui du quartier du L06 (grille 5 m / 25 m, calée sur `QUARTER.at`) ; deux grilles décalées font un moiré.
- Le `world.js` ne transmet pas d'ancre `firer` : elle existe en plus dans `A` (tête du boutefeu), sans rien casser.
