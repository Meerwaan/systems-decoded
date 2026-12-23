# L09 · boite.js — la chambre forte et son hangar

Planches : `.cache/planches/L09/boite/` (p1 à p4 vues ; **p5c.png tirée, mesurée, pas regardée** : budget d'images atteint). Essais : `gen.mjs` + `pN.mjs`.

## Ce qui est construit
- **Six panneaux de 28 cm**, chacun modélisé dans les coordonnées de la boîte. De dehors en dedans : 3 cm de béton clair, 2 d'acier, 20,4 de béton à grains avec deux nappes de barres croisées, 2,6 d'acier. Ce sont de vraies couches : tous les chants les montrent. Boîte fermée, un parement cache les chants extérieurs ; il se rétracte quand elle s'éclate.
- **La coupe est à x = −202, pas −150** : le boîtier sismique (x −196), le trou (x −128) et l'ancre `mur` restent ainsi dans le morceau gardé, et le boîtier se voit au bord de la coupe dans la carte.
- Intérieur : sol clair, deux rangs de petits coffres, une rampe. Hangar : sol ciré (joints, reflets des fenêtres, trace à la craie), quatre murs de hautes fenêtres, poteaux, pont roulant, toit en dents de scie, caisses, panneaux en attente.
- Les panneaux descendent au pont : vite, puis retenus une main au-dessus, puis posés ; élingues, poussière au contact, point de soudure sur le joint.
- Les cales sous la porte sont celles de `porte.js` ; elles partent à `couche` 3,2, quand ma dalle arrive.

## Les nombres
- `couche` 3 → 4 : arrivées à 0 / 0,12 / 0,24 / 0,36 / 0,48 / 0,60, chacune dure 0,20 (sol, fond, droite, gauche + coffres, avant, plafond) ; dernier contact à 3,80. 4 → 5 : sismique (posé à 4,26), chaleur (4,58), aimant (4,90).
- `coupe` : le morceau gauche s'écarte de 3 cm puis s'en va vers −x ; invisible à 0,985.
- `bEclate` : cascade déjà dedans (plafond, avant, côtés, fond) ; le sol ne bouge pas. **Le mur avant se décale aussi de 104 cm vers −x** : sinon il cache la porte ; là, on la voit dans sa propre ouverture.
- `fil` : **ne dépend que de lui** (à `couche` 5 ou 6, dire `fil: 1`). Il se rétracte quand la boîte s'éclate. `capte` ouvre le boîtier, presse le cristal, allume le fil.
- `onde` : rayon = 150 × `onde` cm ; au boîtier vers 0,55 ; s'éteint entre 0,84 et 1. Même onde sur la peau, dans le béton, sur la face intérieure.
- `bFers` : fenêtre de 132 × 148 cm. `infra` : la pièce passe au bleu, une silhouette chaude y apparaît. `aimant` : voyant du contact, lames écartées.
- `bTrou` : diamètre, fissures, gravats, rai. `sombre` : soleil −66 %.
- Deux nombres en plus, facultatifs, à 0 s'ils manquent : `bCote`, `bFaible`.

## La traversée
Tant que la caméra est **dans** le mur avant (z 170 → 198, hors de l'ouverture de la porte), une coupe du mur remplit l'image à sa profondeur : béton, acier, grains, barres qui sortent puis passent, acier. Rien à régler. Aller tout droit en z, d ≈ 120, 0,4 à 0,6 s pour l'épaisseur.

## À changer ailleurs
`world.js`, dans `VIEW` (remplacer) :
```
murDedans: aim([-193, 176, 164], [-164, 190, 100], { fov: 30, ...CLOSE }),
aimant: aim([-20, 206, 150], [-44, 216, 104], { fov: 32, ...CLOSE }),
fil: aim([-820, 320, -280], [-60, 560, 760], { fov: 34 }),
miniature: aim([-20, 128, 200], [-176, 112, 700], { fov: 34 }),
```
`world.js`, dans `VIEW` (ajouter) :
```
traverse: aim([-168, 158, 212], [-160, 152, 332], { fov: 40 }), //      before the wall, straight in
traverseFin: aim([-168, 158, 50], [-160, 152, 170], { fov: 40 }), //    out of the inner skin: cut before it
traverseDos: aim([-193, 176, 262], [-172, 180, 186], { fov: 40 }), //   in the matter, looking back: draw back to murDedans
infraOeil: aim([40, 110, 60], [180, 246, -136], { fov: 52 }), //        what the heat watcher sees
coupePres: aim([-190, 236, 120], [-470, 300, 380], { fov: 30 }), //     the layers, close
```
`world.js`, dans `FIRST`, à côté de `bEclate` :
```
bCote: 0, bFaible: 0, // the side named steps out a notch (1 walls · 2 floor · 3 roof) · one panel of the back wall in signal
```
`docs/L09-actes.md` : `infra` se joue sur `VIEW.infraOeil` ; `eclate:murs / sol / plafond` = `bCote` 1 / 2 / 3 ; `eclate:seul` = `bFaible` 1, vu de derrière.

## Pas au niveau, ou pas vérifié
- Refaits après la dernière planche regardée, **contrôlés par mesure seulement** (ni blanc brûlé ni noir bouché) : la traversée (première version laide : éclats et barres en ovales blancs), l'orange de l'onde (crête ≈ 215,69,30), la miniature recadrée, l'aimant, le bleu de `infra`, le sol plus neutre.
- Jamais regardés : `coin`, le vigile et sa lampe, le banquier, `bCote`, `bFaible`, l'arrivée du sol, un mouvement en continu.
- L'éléphant et les personnages vus étaient encore les bouchons de `gens.js`. L'éléphant (x −330) touche la boîte si `couche` ≥ 4 : le garder à `couche` 1.
- Les bandes de soleil des sheds au sol se lisent peu dans la carte.
