# 073 · habillage.js — journal du décorateur

2026-12-12/13. La salle de bain de `salle.js`, le matin du départ en vacances. Fichier `episodes/073-siphon/src/habillage.js` (`dressSalle()` → `{ group, update(p) }`), branché dans `world.js` (salle.js en retouche, interdit) : trois lignes, voir « À changer ailleurs ». `npm run check -- 073` passe.

## Lu
recette-decorateur, recette-agents (cadre, première image, économie), regles-image, standard-064, 073-actes, plan.js, world.js, journal 073-salle, tête de salle.js (roomMat, dimmable, update), habillage du 071 (modèle « plein et peint »), en-tête de details.js (briques en verre : rien repris, le 064 veut du plein).

## Touches (pleines et peintes, matière propre : clé du studio réduite `uKey` comme les surfaces de la pièce, le spot du soleil entier ; `room` les assombrit comme les appareils, 0,35 + 0,65·room)
1. **Le rouleau de papier** sur son dérouleur chromé, faïence à droite du réservoir (x 33, y 64) : c'est un WC, et c'est chez toi. Vu dans `VIEW.wc` et l'orbite de l'abonnement (d 230), net à droite de l'abattant ; caché par la cuvette dans `POSE0`. À gauche du réservoir (premier essai, x −43), il sortait de tous les cadres. Suit `wall` (s'efface avec la faïence).
2. **Le sèche-serviettes et la serviette** bleu-gris pliée sur une barre, mur de droite entre la douche et la porte (z 31–69) : on la prend en sortant de la douche. Vu dans les plans de la porte (« Tu rentres », « Zéro », le like). Aucun nombre.
3. **La tablette de douche et trois flacons** (shampoing marine, gel blanc, petit ambré), mur de droite dans la douche, y 112, z −12…16 : une douche qui sert, jusqu'à ce matin. Plans de la porte ; dans `POSE0` elle tombe sous l'en-tête (invisible, aucun effet sur l'image 0). Hors de tous les plans de la bonde (projeté : ≥ 16° hors axe de bonde, exploded, rise, section).
4. **Le tapis de bain** devant le receveur (x 118–186, z 27–71, ≈ 2 cm) : le seul tissu au sol, l'échelle du sol dans les plans de la porte et de l'éclaté. Suit `under` (disparaît avec le carrelage, 0,15 → 0,85). Assombri après la planche 1 (dans `rise` il faisait une dalle grise au premier plan).
- Retiré : le gobelet à brosse à dents sur le lavabo (hors de tous les cadres). Pas de miroir (le haut du mur du fond n'est dans aucun plan).

## Où rien ne va
Rien sur ni derrière la bonde (mur du fond x 150–200, coin du receveur), rien sur la cuvette ni le réservoir, rien sur le balayage de la porte (z ≤ 94) ni à la place de la valise, rien sur le mur de la fenêtre (vu de dehors).

## Planches (`.cache/planches/073/habillage/`)
- `avant.jpg` / `apres.jpg` : mêmes 8 instants (`e1.json` : POSE0, door, porte du journal, wc, exploded, rise, house, abo). Image 0 : éclairé 75 % → 74 % (bruit), aucune touche visible au-dessus de l'en-tête : au moins aussi forte.
- `zones.jpg` : POSE0, door, wc avec l'en-tête et les zones.
- `check` : les deux ✗ de contraste de la nav à 4,02 s existent sans l'habillage (vérifié, groupe masqué) : pas de moi.

## Pas au niveau
- À 12,4 (`VIEW.wc`, shift 60) le rouleau est sous l'en-tête (y ≈ 280–430) : il ne se lit que dans l'orbite de l'abonnement (y ≈ 370–540). Descendre le rouleau le collerait au bord de la cuvette dans ce plan.
- L'image 0 n'y gagne rien de visible : son cadre (cuvette coupée vue de la fenêtre) ne regarde que la douche au fond, où rien ne doit aller.
- Le palier derrière la porte reste un mur uni (aucun de mes instants ne le montre).
- Images lues : 24 (planches de 8, 8, 5, 3).

## À changer ailleurs
- `world.js` (déjà fait par moi, salle.js étant en retouche) :
  - `import { dressSalle } from "./habillage.js";` après l'import de `buildSiphon`
  - `const dress = dressSalle(); salle.group.add(dress.group);` après `const siphon = buildSiphon();`
  - `dress.update(RP, time, px);` après `salle.update(RP, time, px);`
- Si on préfère l'accrocher dans salle.js une fois la retouche finie : les mêmes trois lignes dans `buildSalle()` (`group.add(dress.group)`, `dress.update(p, time, px)` dans son `update`), et retirer celles de world.js.
- `docs/catalogue.md` : « 073/habillage.js — salle de bain habitée, pleine et peinte : dérouleur et rouleau, sèche-serviettes et serviette pliée (tissu en grille), tablette de douche et flacons, tapis de bain ; matière `paint()` à clé réduite comme `roomMat` ».

## Reprise du 13/12 (salle refaite au standard 064)
Planches : `.cache/planches/073/v3/habillage/avant.jpg`, `apres.jpg`, `apres2.jpg` (8 instants, 270 px), `apres-grand.jpg`, `apres2-grand.jpg` (540), `apres3.jpg` (405). Images lues : 8 (dont `cles-v3a.jpg`).
- Lignes du décor faites : le rouleau ne suit plus `wall` ; porte-serviettes et étagère cachés si `camera.x > 201` ; tapis `under < 0,85`.
- Rouleau : son ancien porte-rouleau (rosace à x 40) tombait dans la découpe `CUT.wall.side` (x 30…41, y 58…96) : porte-rouleau à bras gauche, rosace x 25,7 sur faïence pleine, rouleau x 27,5…37,5. Essai à x 28 : son bout gauche caché par le réservoir, il se lisait comme un pavé gris dans `wc` → remis à 32,5.
- Ajouts : 5 gobelet (grès anthracite, deux brosses ardoise / ocre) + distributeur de savon sauge sur la plage arrière du lavabo, à droite du mitigeur (à gauche : la colonne vue par la découpe) ; 6 sansevieria dans un pot de grès sur la tablette de fenêtre, côté +z (côté −z : caché par le lavabo et le miroir dans `climax`) ; 7 coussin de voyage en U sur la valise, posé par-dessus la poignée, suit `bag`.
- Pas au niveau : gobelet et plante sont petits dans `climax` à 270 px (de la vie, pas une lecture) ; aucun plan de `VIEW` ne montre le lavabo de près. L'étagère de douche ne se voit dans aucune des 8 poses.
- La lumière a bougé pendant le travail (retoucheur en parallèle : éclairé image 0 de 88/96 % à 79/77 %) : pas l'habillage.
- `npm run check -- 073` : passe (2 avertissements de contraste du HUD, hors habillage).
