# 056 · habillage.js — journal du décorateur (la côte autour de la colline en feu)

Agent décorateur, 22/11. Fichier : `episodes/056-canadair/src/habillage.js`, accroché dans `cote.js` (4 lignes). Planches : `.cache/planches/056/habillage/`.

## Ce qui est posé (deux touches, une seule brique : `dressCote()`)

- **Le hameau sous le feu** : six maisons au pied de la colline, fenêtres allumées (1 à 3, une à l'étage parfois), à 5–20 m au-dessus de l'eau (hors du trait clair du rivage), **à gauche de l'avion dans l'accroche** (X ≈ 80–230 px, Y ≈ 990–1 070), sous le cœur du feu, sur le pied non brûlé (z ≤ 1 040 m ; le flanc brûlé commence vers 1 100 m). Raison : la colline qui brûle est un endroit où l'on vit — l'enjeu et l'échelle, sans un mot. Leurs lumières s'étirent sur l'eau (reflet rasant, l'image que tout le monde connaît des « lumières au bord de la mer »).
- **Les maisons de la côte** : 28 maisons éparses le long du rivage et des premières pentes, hors du cadre de l'accroche (x −260 m … +80 m exclus : l'avion est devant) et hors du flanc brûlé (aucune maison allumée là où le feu est passé). Raison : la côte continue hors champ ; les plans larges (la colline, le like) ont leur échelle.
- Dessin : un halo par fenêtre, borné en pixels (quad ≥ 6 px de rayon, cœur ≈ 4,4 px : pas de point qui grouille), ≥ 70 cm dans le monde, encre × 1,3 (≤ 2), fondu comme la colline (brouillard `FOG_SEA`). Le reflet : le miroir de la fenêtre sous la mer, dessiné là où le regard touche l'eau (devant le rivage), seulement aux vues rasantes (disparaît vu d'en haut : largage, carte), éteint si la caméra est sous l'eau (plongeur) ; une traînée verticale fine cassée en deux ou trois tirets doux et fixes, longueur et phase propres à chaque lumière. Rien ne bouge, rien ne clignote.

## Ce que je n'ai pas posé, et pourquoi

- La noria (un second Canadair au loin), l'hélicoptère : chacun demande « c'est qui ? » (une étiquette) et dispute le sujet — exigence du 15/11.
- Bouées, bateaux au mouillage : à 270 px, des points qu'on prend pour ton bateau.
- Braises portées au-dessus de l'eau : le vent du décor souffle vers la terre (la fumée se couche vers +z).
- La rive d'en face (au fond du flanc, du décollage, de l'xray) : son horizon tombe sous l'en-tête (xray) ou derrière la coque de verre (flanc, décollage) — des points derrière la silhouette. Ces fonds restent noirs.

## Le nombre suivi

`hill` (celui de `cote.update` : 0 sur l'établi et la machine du 057, donc l'habillage part avec la côte). Rien d'autre ; `over` est porté par la carte (le groupe vit dans `cote.group`, repère carte, cm).

## Les quatre lignes dans `cote.js`

`import { dressCote } from "./habillage.js";` · `const dress = dressCote();` + `group.add(dress.group);` (après `group.add(fire.group)`) · `dress.update({ hill });` (après `maquis.crownMat.uniforms.uAmount.value = hill;`).

## Planches (24 images lues : budget atteint)

- `avant.jpg` (8, avec les zones) : accroche, toucher, flanc, colline, la bande, décollage, largage, carte. Vides : la moitié droite de la colline dans l'accroche (c'est le fond sombre qui porte l'avion de verre : laissé), les fonds noirs du flanc et du décollage (rien à y mettre sans passer derrière la coque), la carte (la côte est derrière la caméra).
- `apres.jpg` (8) : le hameau se lit à gauche dans l'accroche et le toucher, la côte allumée dans la colline ; rien de visible dans xray, décollage, largage, like (la côte n'y entre qu'au loin, sous l'en-tête ou hors champ).
- `grand.jpg` (4 à 540 px) : rien ne touche l'avion ni la gerbe ; les reflets lisaient comme un **peigne** (barres régulières) → cassés en tirets, longueurs variées, plus sombres (0,38 → 0,30 ; côte 0,22) ; hameau remonté de 5–20 m au-dessus du rivage.
- `avant-apres.jpg` (4 à 270 px : accroche avant / après, toucher avant / après) : **l'image 0 est au moins aussi forte** — même avion, même feu, même reflet ; le hameau n'est qu'un indice de quelques points à gauche, il ne dispute ni le feu ni le nez.

## Poses qui cadrent

- Accroche `POSE0` telle quelle : le hameau à gauche du flotteur gauche, sous le cœur du feu.
- La colline (acte 1, 10,7 → 12,66), pose d'essai qui met la colline dans le cadre (celle du plan, `el` 12, la laisse au-dessus du cadre) : `{ tx: 0, ty: 300, tz: 0, d: 6500, az: 175, el: 4, fov: 36, shift: -300 }` à `run` 40 — la colline en feu y ≈ 700–1 000, l'avion en bas, le hameau et la côte allumée à gauche.

## Ce qui n'est pas au niveau

- À 270 px, c'est un indice (quelques points), pas une lecture : l'habillage paie surtout à pleine taille et dans le plan de la colline.
- Les reflets cassés en tirets n'ont été revus qu'à 270 px (budget d'images atteint), pas en grand.
- `check` passe ; ses avertissements (contraste de l'en-tête à 85,88 s, toile au bord) ne viennent pas de l'habillage.

## À changer ailleurs

- Rien d'obligatoire. Pour l'agent de l'acte 1 : la pose d'essai de la colline ci-dessus.
- Pas de proposition d'air (`stage.air`) : le feu derrière l'avion a déjà sa lueur dans les shaders du décor (`world.js` : `air` 0).
- `docs/catalogue.md` : « 056 habillage — les fenêtres allumées d'une côte et leurs reflets rasants sur l'eau (`dressCote`, `episodes/056-canadair/src/habillage.js`) ; à monter dans `kit/lib/details.js` s'il ressert (une côte, un port, un lac le soir) ».
