# 071 · habillage.js — journal

2026-12-09. Décorateur sur `cuisine.js` (le système n'est pas touché). Planches dans `.cache/planches/071/habillage/` : `avant.jpg`, `apres.jpg` (premier jet), `grand.jpg` (4 images à 540 px avec zones), `reprise.jpg`, `apres-final.jpg` (mêmes 8 instants que `avant.jpg`, `essais.json`).

## Ce qui est posé (4 touches, peintes avec le `roomMat` de la cuisine : même tache de soleil, même clé baissée, même `room`)

1. **La tasse** (grès ardoise, étiquette de sachet de thé sur le bord), `(-59, 0, -5)` : l'eau est pour elle ; tu l'as sortie, puis le téléphone a sonné. Placée pour `POSE0` : à gauche de la bouilloire, loin derrière, sombre dans la lueur de la fenêtre (≈ −0,14 rad de la visée ; bord gauche de la bouilloire −0,07, du cadre −0,23). Anse tournée vers la bouilloire.
2. **Le basilic** (pot de céramique blanche, six tiges), `(-100, 0, -8)`, devant le coin bas de la fenêtre : la fenêtre est habitée ; sa silhouette en contre-jour au bord gauche de l'image 0 donne la profondeur du lieu.
3. **Le pot à ustensiles** (grès glacé, deux cuillères en bois, une spatule, une louche), `(72, 0, -21)`, après la prise : une cuisine qui sert, à l'échelle du plan large (`VIEW.room`) seulement.
4. **Le torchon** de lin à bande ardoise sur la barre du tiroir sous la bouilloire (module 0 … 60) : le tissu, la chose la plus douce de la pièce, dans le plan large.

Aucun nombre propre : tout vit dans `roomG` (assombri avec `room`, caché avec lui) et suit `sun` par la tache. Rien n'émet.

Lignes dans `cuisine.js` (deux) : l'import (ligne 28) et `const dress = dressCuisine(roomMat); roomG.add(dress.group);` après la poussière. Pas d'appel à `update` : rien à piloter.

## Ce qui a raté et pourquoi

- Pot à ustensiles en x 52 : il entrait au bord droit de `whole`, `exploded` (« on l'ouvre » !) et `sunlit`, la louche à côté de la poignée. Reculé à x 72 : hors de tous les plans serrés.
- Tasse en `(-32, 0, 1)` : à 540 px, grosse masse sombre collée au bord gauche du socle dans `POSE0`. Reculée à `(-59, 0, -5)` : plus petite, un vrai jour entre elle et la bouilloire. Elle sort du plan large (un liseré au bord gauche de `VIEW.room`) : l'image 0 passe avant.

## Mesures

- `POSE0` « éclairé » : 88 % avant, 89 % après. Rien dans les plans serrés (lid, whole, exploded, conduit, sunlit, like) : vérifié sur `apres.jpg` puis par projection après le recul du pot.
- `npm run check -- 071` : construit ; 5 ✗ de contraste de l'en-tête (`nav`, 4,87 / 24,36 / 43,85 / 82,83 s) **identiques sans l'habillage** (vérifié en le débranchant) : à régler par les actes (`#hud-shade`).

## À changer ailleurs

- Rien d'obligatoire. Proposition, non essayée sur planche : l'air du plateau sur la fenêtre de `POSE0` (`stage.air.source` = `kitchen.A.window`, `amount` ≈ 2, `spread` ≈ 0,15, `floor` 0) — la vapeur au soleil le justifierait ; à juger à 270 px avant de l'écrire dans `world.js`.
- Le plan de travail reste presque noir en rasant (`cuisine.js`, `topMat` : `key: 0.7, patch: 2.3`) : ce n'est pas l'habillage qui le règle ; il est sous les cartes d'accroche.

## Pas au niveau

- L'étiquette du sachet ne se lit qu'en pleine résolution (2,3 cm à 1,5 m) : à 270 px, c'est une tasse.
- Le personnage de verre passe devant le pot à ustensiles au début de son trajet (`leave` < ≈ 0,05) dans `VIEW.room`.

Images lues : 22 (8 + 8 + 4 + 2).
