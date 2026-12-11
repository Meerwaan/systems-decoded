# B01 · habillage.js — journal du décorateur

2026-12-09. Agent décorateur, fichier `episodes/B01-booster/src/habillage.js`, décor `src/voiture.js` (la rue un matin de gel). `voiture.js` est repris en même temps par un autre agent (lumière) : **je n'y ai pas touché** ; les lignes d'accroche sont sous « À changer ailleurs ». Pour mes planches, un crochet provisoire de trois lignes dans `world.js` (marqué, retiré à la fin : `world.js` est revenu identique à sa copie d'avant).

## Lu
recette-decorateur, regles-image, standard-064, B01-actes (haut, plans, candidates), world.js (FIRST, POSE0, VIEW, buildWorld), plan.js (STREET, SUN), journal B01-voiture, details.js (en-tête, API), voiture.js (le lieu, le dôme : `sdAir`).

## Planche avant (8 instants du film monté : 0,04 · 4,2 · 5,6 · 19,2 · 45,2 · 63,9 · 69 · 85,5)
Le lieu ne se voit qu'en 4,2 / 5,6 (`held`, le booster levé, l'horizon derrière) et en 85,5 (`street`, le like) : un plan beige jusqu'à l'horizon, un ciel vide — « nulle part ». L'image 0 est un gros plan de la baie sur fond noir : l'habillage n'y entre pas.

## Les touches (toutes du côté −z, où regardent les caméras, vers le soleil bas ; loin derrière la voiture)
1. **Deux rangées de pavillons** (façades à z −5012 et −9012, 50 et 90 m) en contre-jour, fondues dans l'air de l'aube (même formule d'horizon que le dôme) ; tons de crépi variés. La première laisse une **rue perpendiculaire** (x 3400–5800) sur le relèvement du soleil : aucune maison ne le cache, depuis toutes les poses du film. La seconde est sous lui.
2. **Le givre sur les toits** : le versant qui regarde le ciel pâlit avec `frost` (le seul nombre de l'état que je suis).
3. **Quelques fenêtres allumées** (7 h 52, on fait le café), croisée fondue au `fwidth`, éclat ≤ 0,9.
4. **Les fumées de cheminée** qui montent droit : l'air immobile d'un matin de gel ; panache en shader, monte à 0,1 hauteur/s (`time`), plus clair face au soleil.
5. **Trois arbres nus** en dentelle (texture dessinée une fois, mipmaps : rien ne scintille), loin du soleil.

## Planches après (7 images lues : avant, après ×4, contrôle d'implantation, 2 à 540 px avec zones)
- Rangée à 12 m puis 25 m : les maisons mangeaient tout le ciel de `held` → 50 m : elles restent sous ≈ 8° (l'en-tête garde son ciel sombre).
- 4,2 / 5,6 : le booster clair se détache sur les maisons sombres ; toits givrés, une fenêtre allumée, un arbre nu, une fumée : **un matin d'hiver dans une rue**. 85,5 : la rangée ferme l'horizon derrière les voitures (en partie sous le panneau du like).
- Image 0 et 0,7 : identiques avec et sans habillage (diff de pixels : 0,01 % au-dessus de 8/255, bruit JPEG). Au moins aussi forte : inchangée.
- `npm run check -- B01` (crochet en place) : lint et build passent ; les ✗ sont ceux d'avant (chevauchement des `#chip-*`, contraste à 89,9 s dans la cuisine du 071) ; aucun contraste en défaut sur les plans de rue (la fumée sous l'en-tête est assez faible).

## Pas au niveau (franchement)
- Les maisons sont des boîtes à deux pans : à 50 m, en silhouette, elles tiennent ; de plus près elles feraient maquette (pas de porte, de gouttière, de clôture).
- Entre le muret et les maisons, le sol est l'asphalte givré de `voiture.js` (pas de jardins ni de haies).
- Le soleil lui-même ne se voit dans aucun des plans relus (affaire de la lumière de `voiture.js`, en cours ailleurs).

## À changer ailleurs
`episodes/B01-booster/src/voiture.js` (quand l'agent de la lumière a fini), trois lignes :
- sous `import { DEG, CAR, … } from "./plan.js";` : `import { dressRue } from "./habillage.js";`
- dans `buildVoiture()`, après `group.add(contact, makeSunShadow());` : `const dress = dressRue(); group.add(dress.group); // l'habillage : la rue vit (habillage.js)`
- dans `update(p, time, px)`, en tête : `dress.update(p, time, px);`

`docs/catalogue.md` : « B01 `habillage.js` — `dressRue()` : une rue résidentielle d'hiver à l'aube vue de loin — deux rangées de pavillons en contre-jour (toits givrés par `frost`, fenêtres allumées, rue perpendiculaire laissée au soleil), fumées de cheminée en shader, arbres nus en texture ; resservira pour tout extérieur résidentiel au soleil bas. »
