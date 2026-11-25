# L07 · habillage.js — journal du décorateur (15/11)

## Posé (episodes/L07-fibre-optique/src/habillage.js, 4 touches, encre seulement)
1. **Plage** : un poste de secours (pieds, croisillons, cabine de verre, échelle côté terre, toit à une pente) à x 520, z −420, au-dessus du conduit — `beach` (pose c4 `plage`) se lit « plage » sans légende. Toujours là (le lieu).
2. **Front de mer** : trois réverbères sur la promenade (x = LAND.beach + 160, z −2300 / −1400 / −500), tête de verre + lumière. Derrière la ligne du câble, jamais devant la chambre.
3. **Palier** (`landing` × (1 − `room`)) : ta porte (cadre, vantail de verre, poignée, judas) derrière le coffret, et la minuterie au plafond au-dessus de lui. Dans `landing` (d 800) la porte dit « palier » ; dans un cadre serré elle sort à gauche, la minuterie au-dessus du cadre.
4. **Usine** : rampes du plafond sur le mur du fond (y 2160, z −1900), tête + lumière, aucune derrière la tour vue de ses poses (x ≈ TOWER.x + 1100 exclu). Pas de poussière dans l'air : salle propre, la poussière est la menace (`dust`).
Retirée : la télé sur le meuble (« ce que tu regardes ») — hors cadre dans `room` (au-dessus) et dans `hook1` (au-dessus) : un coût sans image.

## Lignes dans les décors (3 chacun)
voyage.js : l'import, `const dress = dressTerre(); group.add(dress.group);` (après `shells`), `dress.update(S, time, px);` (début de `update` de TERRE). fabrique.js : l'import, la même ligne avant `return {`, `dress.update(S, time, px);` en tête de `update`.

## Ce qui a raté
- `makeDresser` (kit/lib/details.js) : rien de ce qu'il construisait (planche, `wash`, `glow`) ne sortait à l'image sur le palier, même `amount` forcé à 1 — cause non trouvée. Contournement : traits, verre et lumières faits dans habillage.js (`dressing()`).
- Les lumières du catalogue (cœur exp(−60 r²), taille = diamètre) font 3 px de loin : la mienne suit `softGlow` de voyage.js (rayon, jamais sous 16 px).
- Planches d'essai : `look` garde `FIRST` (room 1) sous l'état donné : écrire `room: 0` pour un plan du palier.

## Pas au niveau
- `beach` : le conduit de verre reste à peine visible (le câble se lit, pas le tube) — c'est le décor. `landing` : coffret petit, colonne et câble fin en cadre de traits, fenêtres vertes énormes à côté.
- Halo du banc petit sous des objets de 2,4 à 6,4 m : pas de l'habillage.

## À changer ailleurs
- `plan.js` : `export const BENCH = { size: 60 };` → `export const BENCH = { size: 100 };` (halo et grille du banc plus larges ; à juger sur planche avant/après, `cableWide`, `exploded`, `hist`).
- `world.js`, VIEW : `landing: { ...P, tx: 7790, ty: 480, tz: -700, d: 420, az: -30, el: 6, ...CLOSE },` (coffret ≈ 10 % de la largeur au lieu de 5 %) — ou le garder large pour la porte, puis resserrer.
- `voyage.js` (décor) : `beachDuctMat = glassOf({ rim: 0.42, edge: 0.8, through: 0.3 })` → plus de bord (`rim` 0.7, `edge` 1.2) pour lire le conduit ; la fenêtre de `you` à x 7750, étage 1, collée au coffret (veille) : l'éteindre quand `landing` > 0.

## Planches
Avant `.cache/planches/L07/habillage/avant.jpg`, après `.cache/planches/L07/habillage/apres.jpg` (mêmes 8 instants, sauf le palier : avant avec room 1 hérité, après room 0), essais `essais.json`. Images lues : 8.
