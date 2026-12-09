# 069 · model.js — journal (l'anti-bélier)

2026-12-08. Agent décor, fichier `episodes/069-coup-de-belier/src/model.js`. Planches dans `.cache/planches/069/model/`.

## Construit
- Té en laiton brut (passage le long de z : écrou tournant six pans sur −z, filetage mâle 3/4" au pas de 1,8 mm sur +z, alésage sombre), bossage vers le corps.
- Corps en laiton poli (six pans de clé au pied, fût Ø 4,6 avec une gorge), chapeau (bande + fond bombé). Hauteur totale 8,45 du dessous du té au sommet.
- Piston polymère gris, deux joints toriques noirs ; ressort inox en hélice (géométrie réécrite en place, seulement les y : rien d'alloué) ; air (volume veille additif, plus clair au bord) ; eau (volume sombre, liseré pâle, filets ink pendant le remplissage, front signal qui monte).
- Banc : une cale acier sous le té (l'objet est posé sur quelque chose). Chute : tube cuivre bouché aux deux bouts, coupé en long (le côté ouvert vers la caméra), l'eau dedans et un front qui rebondit sans faiblir (aller-retour 0,8 s).
- Le verre (`inside`) vit à côté des pièces pleines (une pièce effacée cache ses enfants).

## Les nombres
- `fitted` : 0 → 0,3 apparaît en glissant le long de +z ; 0,2 → 0,85 se visse (3 cm, l'écrou tourne d'un tour) ; 0,8 → 1 une pulsation veille sur le corps qui retombe à 0.
- `inside` : corps et chapeau au verre, le té reste plein. Sur le banc (hors `compare`), le niveau d'eau monte avec `inside` (de 0,15 à 1) : tween de 1 s = l'eau qui entre.
- `explode` (banc) : de haut en bas, fenêtres [début, durée] : chapeau [0, 0,55], ressort [0,08, 0,55] (il se détend d'abord sous le chapeau qui part, puis monte), piston [0,16], joints [0,2] (ils s'écartent du piston et grandissent ×1,12), écrou tournant [0,3] (recule de 2,2 cm le long de z en tournant d'un demi-tour). Corps et té ne bougent pas.
- `piston` : course de 1,4 cm ; le ressort se tasse, l'air rétrécit et s'éclaire (× 1 + 0,7·piston).
- `air` : intensité de l'air (0,12 → ≈ 1 ; plafond 1,8).
- `litBody` (liseré veille autour du fût), `litPiston`, `litSpring` (émissif veille faible).
- `front`, `surge` : bande signal dans l'eau de la chambre ouverte, abscisse `PATH` : y = 0 du té = 69,5 ; tête au piston vers 72,5. Elle pâlit à mesure que le piston recule (× 1 − 0,75·piston).
- `compare` (banc) : le tube rigide paraît ; dans l'anti-bélier, une boucle de 1,6 s (deux allers-retours du tube) : un front entre, monte, pousse le piston (0,65), s'éteint dans l'air.
- `mood`, `px` : non lus.

## Planches
1. a (8) : banc lisible, laiton juste ; défauts : reflet de vernis qui bave en haut du chapeau, eau invisible (trop sombre sur le banc), air = un bloc vert qui mange le ressort, piston/ressort trop brillants sous le contre-jour veille, chambre ouverte trop basse, éclaté à 18 % de la largeur. Corrigé : vernis 0,15, pas de grain sur le laiton poli, eau plus claire, air au bord seulement, piston 0,9 de haut posé à 2,9, course 1,4, éclaté resserré.

2. b (8) : la chorégraphie de l'ouverture se lit (chapeau, ressort qui se détend, piston, joints) ; le ressort trop fin ; une boule de lumière sur tout ce qui regarde vers le haut (chapeau, dessus du fût) : la clé 2,5 en plein sur du laiton clair, le bloom l'étale. Tube rigide : pose de l'architecte trop loin.
3. c (8) : toujours la boule → laiton du chapeau plus sombre (0xb8964f), face du fût à part plus sombre ; l'eau se lisait comme un bloc gris clair (le shader non éclairé trop clair) → sombre au cœur, liseré ink au bord, lèvre nette ; le front dans la chambre faisait un pavé saumon uniforme → tête nette tenue sous le piston (elle le suit quand il recule), queue de 2,6 cm, 1,7 d'émission, s'éteint sur un FRONT.len après PATH.tee. Chambre ouverte agrandie (piston posé à 3,2). Compare : la pose B (az −60, en profondeur) vaut mieux que celle du plan.
   (Une planche d a échoué : `buanderie.js` en cours d'écriture par son agent, `Object.assign(s.uniforms, u, SHARED)` ; relancée en boucle.)

4. d, e, f, g, h, i : boule de lumière réglée (le contre-jour du banc vient de derrière et d'en haut : une face qui regarde en haut le renvoie droit dans l'objectif → chapeau rugueux 0,58 / métal 0,32, six pans et face du fût à part) ; filets fixes retirés (ils faisaient des rectangles blancs sur l'eau), seulement pendant le remplissage, fins et longs ; laiton poli sans grain ; vitre moins brillante (spec 0,3) ; éclaté aéré (piston 4,0, joints ±0,55 et ×1,14, ressort libre 2,3, chapeau 5,45) ; tube rigide orientable (n'importe quel `RIGID.from → to` horizontal).
5. `npm run check -- 069 --force` : passe (0 erreur).

## Les poses qui cadrent (à coller dans `world.js` → `VIEW`, `P`/`CLOSE`/`B`/`T` du fichier)
- `whole` : `{ ...P, ...B(0, 3, 0), d: 38, az: -38, el: 12, fov: 30, shift: 110 }` — entier, plein, ≈ 60 % de la largeur.
- ouvre+0,4 (au passage) : `B(0, 5, 0), d: 50, az: -39, el: 12, shift: 70` ; `exploded` (k 1) : `{ ...P, ...B(0, 5.6, 0), d: 50, az: -40, el: 10, fov: 30, shift: 60 }` — colonne de y ≈ 480 à 1250 ; recul de 38 à 50 sans tourner (2°).
- `pistonBench` : `{ ...P, ...CLOSE, ...B(0, 2.8, 0), d: 26, az: -40, el: 18, fov: 30, shift: 110 }`.
- `airBench` : `{ ...P, ...CLOSE, ...B(0, 4.6, 0), d: 24, az: -30, el: 16, fov: 30, shift: 110 }`.
- `system` (scène) : `{ ...P, ...CLOSE, ...T(AX, AY + 3.5, AZ), d: 26, az: -40, el: 12, fov: 32, shift: 110 }` — ≥ 60 % de la largeur ; climax : même cible, `d: 24, az: -30, el: 14`.
- `compare` : `{ ...P, ...B(-3, 2.5, 3.5), d: 55, az: 80, el: 18, fov: 30, shift: 110, side: 60 }` — depuis le côté +x : l'anti-bélier à droite (≈ 30 %), le tube qui s'enfonce à gauche, le front rouge lisible dans les deux. Les poses du plan (az −26, d 95) mettent l'anti-bélier à 15 % : à remplacer.

## Ce qui n'est pas au niveau
- L'éclaté vertical reste une colonne : corps ≈ 22 % de la largeur (pièces coaxiales, cadre vertical). Le piston éclaté se lit comme un empilement d'anneaux (piston + deux joints) : les callouts « Piston », « Joints » le nomment.
- Le té reste plein (consigne) : le front y passe caché de 67 à ≈ 69,5 (≈ 0,5 s), puis paraît au pied du verre et monte.
- L'eau, sombre au cœur, se lit comme une colonne sombre dans le verre ; sur la scène claire, elle fait un bloc sombre sous le piston.
- Le chapeau garde un reflet doux sur le banc (contre-jour veille) ; si la planche du chef le trouve encore trop fort : `stage.lights.rim.intensity` à 0,7 sur le banc (`world.js`).
- Budget d'images dépassé : 9 planches, 56 vignettes (consigne : 30).

## À changer ailleurs
- `src/acte2.js` (et `docs/069-actes.md`, ligne 24,6 → 26,9) : `explode` 1 → **0** (pas 0,35) en même temps que `inside` 0 → 1 en ≈ 1 s (24,6 → 25,7). À 0,35 le chapeau est encore levé de 60 % et l'air ne se montre que l'éclaté refermé (`explode` < 0,04) : « de l'air enfermé » n'aurait pas d'image. Sur le banc, le niveau d'eau suit `inside` (de 0,15 à 1) : le tween d'`inside` EST l'eau qui entre.
- `src/acte3.js` : le front atteint le piston à `front` = 72 (PATH.tee) ; il y reste collé et suit le piston qui recule, puis s'éteint sur 14 cm de plus (`front` 86). Tenir `front` ≥ 72 avant `trigger` 59,27.
- `src/world.js` → `VIEW` : les six poses ci-dessus (`whole`, `exploded`, `pistonBench`, `airBench`, `system`, `compare`).
- (au choix) `src/plan.js` → `RIGID` : couché le long de z à gauche de l'anti-bélier (`from: [-8, 1, -16], to: [-8, 1, 6]`) le mettrait en profondeur depuis la caméra habituelle (az −30) ; le code suit n'importe quelle direction horizontale. Non essayé.

## Pour le catalogue
- `069/model.js` — anti-bélier (Caleffi 525) en laiton plein : té F×M à écrou tournant, corps, chapeau, piston + 2 joints, ressort inox, air, eau. Options : `inside` (verre, eau qui monte), `explode` (de haut en bas, décalé par pièce), `piston` (ressort et air qui se tassent), `front`/`surge` (bande de pression), `compare` (tube cuivre bouché coupé en long, front qui rebondit), `fitted` (se visse, l'écrou tourne).

## Retouche du 08/12 (retoucheur)
- Éclaté : `EXP` cap 5,45 → 6,3, springBot 8,75 → 9,6, sealGap 0,55 → 1,0, nut 2,2 → 4,6 ; nouveau `LAT` (pas de côté le long de (√½, 0, √½), à droite de l'écran depuis az −40…−54) : piston + joints 1,5, ressort 2,6, chapeau 3,6, chacun dans une fenêtre `WLAT` plus tardive (la pièce sort du fût avant de glisser) ; pièces ouvertes qui flottent (`k² × 0,12 cm`, 0,4 Hz, phases décalées). À `explode` 0 rien ne change (scène, chute).
- Cale cubique → une tige sombre Ø 0,84 sur un disque mince Ø 3,8, sans arêtes, mat (0x202327) : `box` retiré de l'import. Vérifié à 22,4, 24,3, 25,5.
