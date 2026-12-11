# 072 · acte2b.js — journal

2026-12-10. 02 AUTOPSIE (2/2), de `principe` −0,1 (29,91) à `tozero` (47,36).

## Lu
recette-agents, recette-actes, regles-image, standard-064, 072-actes (haut, acte2, acte2b, acte3), 072-actes-maj, world.js, main.js, index.html (étiquettes), journaux detection / vehicules / carrefour / etat, API direct.js / blocks.js.

## Mots (voix réelle)
principe : Pourquoi 30,01 · boucle 31,37 · oscille 32,32 · dix 33,04 · Mais 34,49 · métal 34,68 · voiture 35,20 · champ 36,41 · inductance 36,73 · donc 37,88 · fréquence 38,24 · monte 38,68.
repos : détecteur 39,32 · guette 39,84 · monte 40,88 · prévient 41,44 · contrôleur 41,80 · calcule 42,60 · vert 43,16 · pile 43,72 · Sauf 45,40 · métal 46,76.

## Plan monté (premier jet)
1. `sectionSide` (29,91) : fil en coupe ; la boucle s'allume sur « boucle », le courant (`flow`) sur « oscille », les anneaux (`field`) sur « dix mille » ; chiffre géant `+ de 10 000` ; la voiture (verre) arrive sur « Mais… voiture » ; `sense` 0 → 0,9 de « métal » à « champ » ; CHAMP (ancré aux anneaux) et INDUCTANCE (zone haute) ; la trace sur « donc », `sense` 1,3 sur « monte » (en-tête « présence ») ; punch.
2. `card` (39,13) : trace calme (0,2) → 1,2 sur « monte » ; `notify` sur « prévient » ; CONTRÔLEUR ; `tempo` sur « calcule ».
3. approche (42,92, « ton vert ») : derrière et au-dessus de ta voiture qui roule ; ses roues touchent le rectangle et le feu passe au vert sur « vert » ; elle repart sans freiner ; « Sauf que » : verre ; « métal » : la tôle s'allume ; punch.

## Planches (26 images lues, budget atteint)
- p1 (8, film) : `sectionSide` telle quelle met la coupe trop haut, ses anneaux remplissent la zone haute et passent sous le chiffre géant ; la voiture de verre vue de face = une bulle blanche ; la trace au-dessus de la coupe hors champ (elle est à x 0, y 108 : `sectionSide` vise x 75) ; la fin (métal) trop près, la voiture coupée.
- p2 (8, essais) : recul à d ≈ 600 : le chiffre seul en haut, les anneaux dessous ; `metal` 1 dans la coupe = un plancher de tôle vert au-dessus des anneaux, lisible (« le métal de ta voiture ») ; carte un peu reculée : sa trace entière ; fin en plan large de trois quarts arrière : la voiture verte entière dans le carrefour.
- p3 (8, film) : tout au niveau sauf 30,4 (voir plus bas). Le vert à 43,35 : la tête verte grande (objectif long, fov 26), ta voiture de trois quarts arrière, l'armoire au coin, le passage piéton.
- p4 (2) : CHAMP et INDUCTANCE côte à côte en zone haute (ancrée, CHAMP tombait sur la vitre de la voiture) ; CONTRÔLEUR sur le contrôleur, trace « présence ».

## Poses qui cadrent (prêtes à coller)
- coupe entière, trace en haut, anneaux dessous, face de coupe à y ≈ 1110 : `aim([35, 29, 160], [-17, 92, -435], { fov: 34, shift: 0 })` (voiture à `drive` 1,7 : son nez reste derrière la coupe, rien entre l'objectif et la trace).
- carte + trace entière : `{ ...aim([392, 120, -462], [175, 150, -410], { fov: 34, shift: 0 }), dof: 8 }`.
- le vert vu de derrière ta voiture : `aim([90, 140, 120], [-150, 330, 1450], { fov: 26, shift: 40 })` (voiture `drive` 2,6 → 1,9).
- la voiture de métal dans le carrefour : `aim([40, 90, -300], [-340, 330, 760], { fov: 34, shift: 40 })`.

## Un cran en dessous
- 29,91 → 31,3 « Pourquoi ça marche ? » : la coupe vue de près, un tiers haut du cadre en asphalte sombre ; lisible, pas spectaculaire (le fil s'allume sur « boucle »).
- 39,1 → 42,9 carte : la barre de délai du contrôleur, pleine, est un rectangle blanc très lumineux à gauche (décor `detection.js`, « agrandie sans planche ») ; elle se vide sur « calcule ».
- La voiture de verre au-dessus de la coupe porte le conducteur plein (vu à travers) : lisible, un peu chargé.
- `check` : passe (0 erreur).

## Sons (pour le monteur-son ; jamais sur un mot)
- 29,6 (souffle 29,36 → 30,01) : la coupe sur la coupe de la boucle.
- 31,2 le fil s'allume (« boucle » 31,37 : poser dans le souffle après « boucle », ≈ 31,75) — léger.
- 34,1 → 34,45 (souffle après « seconde ») : sortie du chiffre ; 34,5 → 35,4 la voiture glisse au-dessus de la boucle (roulement doux, bus fx).
- 38,9 → 39,1 : le mot qui frappe « monte » (hit), juste avant la coupe 39,13 (clic de relais sur la carte).
- 40,95 → 41,2 : la trace passe le seuil, LED « présence » (click) ; 41,2 → 41,9 l'impulsion vers le contrôleur.
- 42,9 : coupe sur la rue ; le feu passe au vert à 43,12 (sur le mot « vert ») → le « ting » dans le souffle 43,45 → 43,7.
- 45,3 (souffle avant « Sauf ») : la voiture passe au verre (swish doux) ; 46,95 → 47,3 : hit du « métal », avant le « Zéro » de l'acte 3.

## À changer ailleurs
- Rien d'obligatoire. Suggestion `detection.js` : la barre de délai du contrôleur (ink) moins émissive (elle brûle en blanc dans `card`).

## Couverture proposée (non tirée)
Repère `green1` + 0,3 ; pose `aim([90, 140, 120], [-250, 800, 1250], { fov: 30 })` (el ≈ 29) ; état `{ ...STAGED, car: 1, drive: 1.9, go: 1, mood: 0, loop: 1, sense: 1.2 }` : la rue entière éclairée, ta voiture sur le rectangle allumé, la tête verte.

## Retouche du 10/12 (retoucheur, planches `.cache/planches/072/retouche/b1`, `b2`, `v1`, `v2`)
- **29,91 → 31,3** (deux tiers de bitume sombre, coupe petite) → `SEC` = `sectionSide` + ty −12, d 200, shift 80 : la coupe plus grande, au milieu de 440–1160. Vérifié à 30,0 et 31,0. Reste : sous la coupe, un voile blanc (le projecteur de la plaque côté carrefour, `detection.js` `KEY.section`) ; un essai halo `fz`/`fs` n'y change rien (retiré).
- **45,5 → 47,36** (voiture à moitié en verre, sièges sombres) → plus de passage au verre sur « Sauf » : la voiture reste peinte, puis `xray` 1 + `metal` 1 en 0,12 s sur « métal » (même état rendu à l'acte 3). Vérifié à 45,6 · 46,62 · 46,66 · 46,70 (fondu continu, pas d'image parasite) · 47,2. Les sièges restent des blocs sombres sous la tôle verte : c'est `vehicules.js`.
