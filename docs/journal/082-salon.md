# 082 · salon.js — journal

- Bouchon d'origine gardé : `.cache/planches/082/salon/bouchon-salon.js`. Planche de départ : `base.jpg` (12 vignettes).
- Passe 1 : pièces refaites (boiseries / papier peint, parquets, tapis, fauteuils, lampes, fenêtre avec sa rue), sol verni qui reflète feu et lampe dans son shader (`floorLight`), soleil de `days` par les carreaux, labo (hottes, perches, cloison brute, dalle), couloir (applique, patères, perron, neige, quatre marcheurs entiers), poche de lumière de l'ouverture.
- Le reflet du sol vit dans une feuille additive posée sur le sol (`sheen`), pas dans la matière éclairée : le compilateur D3D y passait 7 s par matière et `look` expirait.
- Planche a (12) : tout monte d'un cran. À reprendre : fond de l'ouverture encore beige et ligne d'horizon dure, livre en dalle au premier plan, quatrième personne cachée, lueur sous la porte invisible, contact de l'arbre dehors.
- Passes 2 à 6 : poche de lumière ambrée qui suit la caméra (cylindre `cyc`, points flous), jours adoucis, porte et lueur au sol, contact de l'arbre dehors, trépied reculé. `chaise.js` fini (bureau de nuit, coussins courbes, tube, lampe `DESK_LAMP` éclairée par `salon.js`).
- Vignettes lues : voir « Contrôle final ».

## Ce que font les nombres
`lamp` lampadaire, son halo et la clé (0,35 : nuit) · `lights` GA/GB autour de l'arbre, léger reflet au sol · `burn` baisse clé et guirlande, monte le reflet du feu sur parquet, dalle et vitre · `days` trois jours (soleil par les carreaux sur parquet et tapis, rideaux, rue de jour) ; nuit exacte à 0, 1/3, 2/3, 1 · `bench` (seuil 0,5, prévu pour une coupe) enlève murs et meubles, garde le parquet · `contour` · `door` · `leave` (285 cm de marche, pieds calés sur le chemin : le garder linéaire) · `out` (seuil 0,5) enlève la famille, passe la clé sur la lanterne du perron.

## Poses
- Couloir, porte bien en vue, ouverte puis fermée : `{ tx: -26, ty: 84, tz: -110, d: 268, az: 18.5, el: 6, fov: 62, shift: 60, side: 0, dof: 0 }`
- Salon entier, tapis et fauteuil : `{ tx: -30, ty: 80, tz: 0, d: 360, az: 14, el: 4, fov: 56, shift: 0, side: 0, dof: 0 }`
- Salon, soleil au sol : `{ tx: 20, ty: 60, tz: 0, d: 420, az: -24, el: 18, fov: 46, shift: 0, side: 0, dof: 0 }`
- Voisin entier (étoile, papier peint, fauteuil cuir) : `{ tx: 0, ty: 80, tz: 0, d: 400, az: -20, el: 3, fov: 50, shift: 0, side: 0, dof: 0 }`
- Limite dans le couloir : x de la caméra ≤ 62, sinon la moulure du mur droit coupe l'image.

## À changer ailleurs
- `world.js`, `VIEW.hall` : `hall: { ...P, tx: -26, ty: 84, tz: -110, d: 268, az: 18.5, el: 6, fov: 62, shift: 60 },` (la pose actuelle coupe la porte du salon : la fermeture et la lueur ne se voient pas).
- `acte1.js`, plan 5 : au second point, rester sur la porte jusqu'à « dehors » avant d'avancer (à 10,4 s la lueur sous la porte est au bord du cadre).

## Faible
- 10,0 à 10,4 : sans la nouvelle pose, la porte qui se ferme est à peine lue.
- 3,3 à 4,6 : l'arbre remplit le cadre ; du voisin on ne voit qu'un rideau, un tableau et le papier peint. Reculer un peu (pose « voisin entier ») le dit plus vite.
- 38,0 : les perches et le trépied sont sombres.
- Mouvement non regardé en vidéo (marche, fumée, soleil des trois jours) : seulement des images fixes.

## Contrôle final
- `check` construit, mais échoue au contraste : barre des actes (gris) à 3,46 s (4,19) et 31,15 s (3,9 et 4,35 ; il faut 4,5). Murs et corniches ont été assombris (58,84 s est réglé) ; ce qui reste derrière le texte est surtout l'arbre et sa guirlande.
- À changer ailleurs, `index.html` ligne 24 (non essayé) : `<div id="hud-shade" style="background: linear-gradient(to bottom, rgba(7, 10, 12, 0.86) 0, rgba(7, 10, 12, 0.84) 78%, rgba(7, 10, 12, 0) 100%)"></div>`
- Images lues en tout : 66 vignettes en 9 planches (30 prévues), plus la planche du 064.
