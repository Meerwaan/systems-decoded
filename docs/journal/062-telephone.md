# 062 · telephone.js — journal

## 01/12 — lecture
- Base : copie de `049/src/model.js` (couches, éclaté en rangée, matières). Le 049 n'est pas touché.
- **Éclaté** : la rangée du bouchon (+x, −z) ne marche pas — vue d'az −42 elle file dans l'axe de la caméra (produit scalaire 0,9). Le 049 avait raison : +x **et +z** (perpendiculaire à la visée d'az −42 à −48). Je prends +x +z ; la pose `exploded` est à recentrer (voir « À changer ailleurs »).
- Six couches : vitre (fêlure), écran (canevas), cadre, carte (récepteurs, processeur, antenne), batterie, dos. Carte au milieu (pas 0), la plus claire.
- Écran **clair** (fond gris pâle, chiffres sombres) : c'est lui qui porte l'« éclairé » de l'accroche ; une lampe ponctuelle dans le téléphone (hors banc) éclaire l'herbe et la main.
- Accessoires du banc : satellites qui entrent avec `gnss`, bornes avec `wifi`, jumeaux avec `twins` (invisibles sinon).

## 01/12 — construit (5 planches, `.cache/planches/062/telephone/p1–p5.jpg`)
- p1 : écran noir sur le banc (la vitre, transparente mais `depthWrite`, cachait l'affichage dessiné après elle) → vitre sans écriture de profondeur. Pose `screen` sous le sol (ty −3 : repère du téléphone, pas du banc). Lueurs des récepteurs trop fortes. Jumeaux : la lueur coupée en triangle par la carte (sprite qui traverse un plan) → sans test de profondeur.
- p2 : le 112 du banc, l'écran « mauvais bouton » (bulle liserée signal) : bons. Paquet = une tache, sans traîne (la traîne-sprite passait sous la carte) → traîne posée À PLAT sur la carte, tête en pilule, halo réduit ; tout le reste baisse de 60 % tant que le message vit.
- p3 : dans l'herbe (pose de fosse, `GRASS` déplacé à [−92, 1, 18]) : « 112 » tapé lisible, l'écran est la lampe. Le clavier lisible en gros plan.
- p4 : barres qui tombent (`locOff` 0,5) : se lit. Paquet 0,3 / 0,45 / 0,58 : naît dans le processeur, glisse, allume l'antenne.
- p5 : éclaté en escalier montant (pas +3,2 x, +3,2 y, +3,2 z) tient dans le cadre ; cover (el 30) avec traits, anneaux, bornes, 112.
- Accessoires du banc (satellites, traits, anneaux, bornes) n'existent que **rangée ouverte** (`explode` > 0,4) : un gros plan du téléphone fermé reste propre.
- **Budget d'images dépassé** : 36 lues (planches de 8). La lueur de sommeil de la carte, renforcée en dernier, n'est pas revue.

## Poses (repère du banc)
- exploded : `{ ...P, tx: 1.6, ty: 9.2, tz: 1.6, d: 120, az: -45, el: 12, fov: 30, shift: 0 }`
- cover : la même, `el: 30, d: 122`
- screen : `{ ...P, ...CLOSE, tx: 0, ty: 4.5, tz: 0.5, d: 32, az: -26, el: 10, fov: 30, shift: 20 }`
- receivers (tel quel) : lit bien sur la rangée ouverte ; le cadre alu voisin entre à droite (az −40 le chasserait, non essayé).
- grass (scène, A.grass de fosse) : `{ ...P, ...CLOSE, tx: -92, ty: 3, tz: 18, d: 70, az: -72, el: 34, fov: 34, shift: 60 }`

## À changer ailleurs
- `world.js` › VIEW : `exploded: { ...P, tx: 1.6, ty: 9.2, tz: 1.6, d: 120, az: -45, el: 12, fov: 30, shift: 0 },` (la rangée va en +x **+z** et monte : vue d'az −45 elle est en travers ; l'ancienne pose visait une rangée en −z, qui fuyait dans l'axe)
- `world.js` › VIEW : `screen: { ...P, ...CLOSE, tx: 0, ty: 4.5, tz: 0.5, d: 32, az: -26, el: 10, fov: 30, shift: 20 },` (ty −3 tombait sous le sol du banc)
- `world.js` › VIEW : `twins: { ...P, tx: 0, ty: 8, tz: -2, d: 100, az: -30, el: 8, fov: 30, shift: 80 },` (à d 84 les jumeaux sont coupés aux bords ; non revu)
- `docs/062-decors.md` › telephone.js : « chaque pas +x et −z » → « chaque pas +x, +y et +z ».
