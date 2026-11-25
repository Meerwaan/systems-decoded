# 054 · habillage.js — journal du décorateur

2026-11-20/21. Décors habillés : `tour.js` et `site.js` (aux rayons X), jamais `model.js`. Fichier : `episodes/054-demolition/src/habillage.js` → `dressDemolition() → { group, houses, update(S, time, px) }`, suit `S.shell`, `S.fall`, `S.gut`, `S.town`. Consigne : ne toucher qu'à `habillage.js` et ce journal ; le montage dans `world.js` est sous « À changer ailleurs ». Planches : `.cache/planches/054/habillage/`.

## Lu
recette-decorateur, recette-agents (cadre, première image, économie), regles-image, 054-actes (en entier : il est court), plan.js, world.js, journaux 054-tour / 054-site / 054-etat, tête de details.js et de build3d (glass, asShell, lineMat), carte de chute de tour.js (`crush`, `fallMap`, l. 41-110), glass de tour.js.

## Comment j'ai regardé sans toucher à world.js
Copie de l'épisode dans `.cache/planches/054/habillage/ep/054-demolition/` (world.js de la copie monté avec les trois lignes ci-dessous, import du L06 de site.js en chemin absolu) ; `run.mjs` appelle `look()` sur la copie. Avant = `npm run look` sur le vrai dossier. `diff.cjs` mesure |après − avant| image par image sur deux planches de même mise en page, sans lire d'image.

## Instants (essais.json, mk.mjs)
0,02 image 0 (POSE0, FIRST) · 0,02 candidate B au pied · 4,6 `stand` · 11,5 `barrier` · 13,6 `circle` (perimeter 1) · 17,5 `front` · 42,4 `xray` · 66,1 `gut` 0 (pose `weaken` du journal de la tour). En plus pour les mesures (m.json) : `gut` 1 et `fall` 0,5 (`VIEW.fall`).

## Planches
- `avant.jpg` (8) : le cercle est vide (grille noire, trois boîtes) ; `front` et `gut 0` : derrière la façade, rien — une tour sans logements ; `barrier`, `stand`, `xray`, image 0 : rien à ajouter sans passer devant la tour.
- `apres.jpg` (8, premiers dosages) : seuls les pavillons du cercle se lisent à 270 ; balcons et cloisons invisibles. `apres-grand.jpg` (4 × 540) : idem → mesuré (`diff.cjs`) : les touches sont dessinées mais trop faibles.
- Dosages × 2 (traits), remplissage découplé des traits (`aK.w`), puis remplissage des cloisons 0,02 → 0,012 (front : +17,8 → +13 de moyenne) et traits −20 %.
- `final.jpg` (image 0 avant / après à 270, `front` et B après à 540) : image 0 au moins aussi forte (les balcons font une échelle discrète sur les deux travées de bord, loin de la colonne montante) ; `front` : on voit des pièces derrière les fenêtres ; B : intact.
- Mesures finales (m-avant / m-apres4, part des pixels changés de plus de 12/255) : image 0 4,6 % · B 10,3 % · stand 4,5 % · front 36,9 % (moyenne +12,9) · gut 0 18,9 % · gut 1 4,7 % (il ne reste que les balcons : « on vide la tour » se voit) · fall 0,5 1,5 %, boîte englobante dans la tour qui descend.
- `apres-final.jpg` et `apres-final-zones.jpg` (8 instants, dosage final) tirés pour celui qui orchestre, **non lus** (budget atteint).

Images lues : 24 / 24.

## Touches posées
1. **Les logements** (niveaux 2 à 27) : murs mitoyens, une cloison par logement, le couloir et ses portes (jambages, linteaux) — 4 logements par côté, ≈ 8 par étage × 27 ≈ 220 (« relogement des 220 foyers »). Quadrilatères dessinés dans leur shader (bords à 2 px, fondus sous 60 px par étage : absents de l'image 0, de `stand`, de `xray`). **Partent avec `gut`** (0 → 0,85) : la tour vidée n'a plus que sa grille. Le niveau 1 est laissé vide : il entrerait en haut du plan `base`, derrière le poteau-héros.
2. **Les balcons** (niveaux 2 à 27) : une pile sur chacun des deux logements de bord de la façade principale (x ± 1 125, loin du poteau-héros x −490 et de la colonne montante x −438 : aucune ligne ne croise le système), un par logement à l'arrière (plus faible : vu à travers). Dalle, allège pleine (bande claire), main courante, joues.
3. **Le quartier évacué** : six rangées de pavillons (verre, arêtes ink 1,8 px, aucune fenêtre allumée) dans le cercle de 200 m, hors du cadre des plans du barrage et de l'image 0 (|x| > 0,3 × distance + 15 m), à plus de 26 m du câble, coupées à x 95 m à droite (sous les boutons TikTok dans `circle`). C'est l'image de « des centaines d'habitants sont partis ». Suivent `town`.

1 et 2 descendent avec la tour : copie exacte de la carte de chute de `tour.js` (`crush`, `fallMap` ; FRONT 4, BOW 0,08, RATIO PILE.h / TOWER.top) ; un étage écrasé s'efface avec le même `F[k]` que le verre de la tour. Ordre de dessin 30 (avant la coque de la tour, 38-40 : vu à travers son verre, jamais caché par elle), additif, sans `asShell` (sinon la profondeur des cloisons cacherait le fond de la tour) ; pavillons `asShell` 24.

## À changer ailleurs
- `world.js` (trois lignes, le montage) :
  - après `import { buildSite } from "./site.js";` → `import { dressDemolition } from "./habillage.js";`
  - après `set.add(tour.group, site.group, heroMount);` → `const dress = dressDemolition(); set.add(dress.group);`
  - dans `apply`, branche du site, juste après l'appel `site.update({ … }, time, px);` → `dress.update(S, time, px);`
- `tour.js` : si l'agent de la tour change `FRONT`, `BOW` ou `RATIO`, les recopier en tête de `habillage.js` (sinon les balcons ne tombent plus au même pas que la façade). Mieux, plus tard : exporter `crush` / `MAP` de tour.js.

## Pas au niveau
- Les balcons ne se lisent pas à 270 px : une texture des travées de bord, pas une image. Plus forts, ils chargeraient l'image 0.
- `front` est plus chargé qu'avant (des pièces derrière chaque fenêtre) : c'est le prix de « on vide la tour ». Si l'acte le trouve trop plein à 17 s, baisser les traits des cloisons (`0.28 / 0.2 / 0.24` dans `buildTower`) — une ligne.
- Non vus en image : la chute (mesurée seulement), le dosage final sur les 8 instants, la planche avec les zones, la coupe des pavillons à droite, `wide`, `pile`.
- Les rangées de pavillons sont régulières (un lotissement, pas une ville).
