# 072 · vehicules.js — journal

Planches : `.cache/planches/072/vehicules/`.

## Plan (lu : recette-agents, regles-image, standard-064, 072-decors § vehicules, plan.js, world.js, 067/voiture.js, 067/personnages.js)

- Deux voitures du 067 importées telles quelles (jamais touché au fichier du 067), enveloppées :
  - **nuit** : toutes les matières à `envMap` reçoivent une rue de nuit calculée ici (`nightEnv` : zénith ardoise presque noir, lueur de ville à l'horizon, façades et fenêtres chaudes, lampadaires blanc chaud, bitume sec) ;
  - **phares** : une `SpotLight` par voiture, accrochée au `body` (plonge avec le freinage), visée 5 m devant au sol ; cœurs de projecteur (petits halos blanc chaud) et deux faisceaux très discrets ; éteints sous `xray` ; la seconde voiture projette l'ombre (le cycliste éclairé de dos) ;
  - **conducteurs** : les maillages du conducteur 067 reçoivent mes propres matières (067 continue de fondre les siennes, orphelines) ; visibles aussi carrosserie peinte ; `ghost` → jumeaux de verre (`asShell`) ;
  - **metal** : la coque de verre 067 (`uColor`, `uBase`) vire au vert veille et se remplit + un plancher plein (tôle) qui reste sous `xray` et s'allume ;
  - la seconde voiture repeinte gris ardoise foncé (on ne confond pas avec « ta » voiture blanche).
- Le vélo neuf : cadre diamant de ville crème, garde-boue, porte-bagage, roues à 32 rayons croisés (épaisseur relevée pour rester ≥ 2 px), pneus à flanc clair, pédalier, chaîne, lampe avant ; le cycliste sculpté (veste ardoise, casque clair, sans visage dessiné), jambes en IK sur les pédales, pied droit qui se pose (le vélo s'incline de 6°).

## Fait / raté / poses

**p1** (`p1.jpg`, 8 images, carrefour encore en bouchon) : grille belle d'emblée (32 %) ; le hook de l'architecte (POSE0) laisse la voiture au bord gauche (14 %) ; `metal` brûlait (coque verte pleine, `uBase` 0,07 + rim : une dalle verte) ; casque crème lu comme des cheveux blonds ; phares trop faibles (flaque à peine visible).
**p2** : `BEAM.intensity` 9 000 → 30 000, coque `uBase` 0,014 ; casque blanc avec bord sombre et cinq aérations : lu « casque ». **Candidat hook « roue » : 35 % éclairé** (POSE0 : 26 % avec le vrai carrefour). Le vélo qui roule se lit (rayons, garde-boue, chaîne, pied sur la pédale).
**p3** : coque `uGain` 1 → 0,5 sous `metal` (le vert lit un volume, il ne brûle plus) ; rayons moins émissifs que la jante (0,6 contre 1,2) ; vélo aux rayons X : jantes, moyeux, plateau, manivelles verts dans un vélo de verre, cycliste de verre. `both` : halo des phares 2 trop fort sur la roue arrière → cône 0,05 → 0,03, halo 34 → 22 cm.
**p4** : d'abord bloqué par une erreur de `detection.js` (corrigée depuis par son agent). Puis : hook « roue » **39 %** éclairé ; `rect large` : la flaque des phares sur le rectangle devant la voiture arrêtée, nette ; `like` tient. `both` : une tache blanche sur la roue arrière du vélo (le faisceau dans l'air, près de la lampe).
**p5** (1 image) : faisceau sans rien dans son premier mètre (`smoothstep(0.1, 0.4, s)`), seconde voiture à 0,6 × la puissance (elle s'arrête tout près du vélo), cône 0,02 : il reste un voile doux autour de la roue arrière, c'est la vraie lumière sur le pneu et le bitume. `BEAM.cone = 0` retire les faisceaux dans l'air si l'acte le juge en trop.
`npm run check -- 072` : passe (29 images lues).

Poses (pour `aim`, prêtes à coller dans `VIEW`) :
- `hook` (candidat « roue », 35 % éclairé sur p2) : `{ ...aim([70, 90, 120], [190, 26, 600], { fov: 50, shift: 30 }), drift: 0 }` — la roue avant droite et l'aile en premier plan à gauche, la flaque des phares, la rue qui file, le feu en haut.
- `grille` (architecte) tient : 32 à 63 % selon la lumière du feu.
- `bikeBack` près : `aim([60, 130, 60], [-90, 70, 420], { fov: 40, shift: 40 })` — le dos, la bande réfléchissante, le casque, le feu au-dessus. Celle de l'architecte marche aussi (plus large).
- vélo qui roule (3/4 arrière, `ride` 3,6, `foot` 0) : `aim([40, 70, 400], [-170, 90, 640], { fov: 34, shift: 40 })`.
- vélo aux rayons X (`xray` 1, `ghost` 1, `metal` 1) : `aim([40, 60, 90], [-200, 110, -110], { fov: 34, shift: 20 })`.
- `like` (architecte) tient : le cycliste de trois quarts avant, pied à terre, vélo incliné.

Ce qui n'est pas au niveau : la `section` vue de face à 4 m : la coque verte (bord du capot vu par la tranche) fait encore une bande vive en haut du cadre — à cadrer plus bas ou plus loin par l'acte. Le cycliste reste un peu « mannequin » de très près (pas de plis de veste marqués, mains en moufles) : bon à 270 px, pas en gros plan serré.

## À changer ailleurs

- (réglé entre-temps) `detection.js` levait « Cannot assign to read only property 'position' » (`Object.assign(edgesOf(…), { position })`).
- Observation (carrefour.js / architecte) : avec `go` 0, la lumière rouge du feu (`headGlow`) teinte tout le cadre en orangé (façades, voiture blanche saumon sur `grille` à 0,04 s, cycliste) ; avec `go` 1 la scène redevient neutre. Si ce n'est pas voulu à ce point : `headGlow.intensity` plus bas ou portée plus courte.
