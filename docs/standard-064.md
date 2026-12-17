# Le standard 064 : la barre d'image à égaler ou battre

Merwan, le 07/12/2026, sur le 064 autorotation : « actuellement, c'est ma meilleure vidéo qu'on a faite, dans les détails… dans le montage, la vidéo, tout ça, c'est un banger total ». Et : « faut faire un truc sur la qualité des décors, l'éclairage… que ce soit banger tout le temps et que ça s'améliore à chaque fois ». Il a aussi noté des « petites erreurs de précision » : le standard vaut pour l'image et le montage, pas pour les faits.

**C'est un standard de DA, pas de chiffres** (Merwan, 07/12 : « elle a pas fait des stats de fou sur TikTok… c'est que visuellement, c'était tout ce qu'on voulait »). Et pour les 066 → 069 et tous les suivants : « même si on doit repasser trois fois pour qu'on ait un truc vraiment parfait, quali, avec zéro erreur dans les détails ». **Au moins trois passes de décor (décor ou décorateur repris) avant les actes**, tant que la planche recule sur un point ou qu'un détail est faux (pièce mal placée, proportion, objet qui flotte, matière qui ne ressemble pas au vrai). Le temps et la jauge passent après.

**Jamais de recul (Merwan, 17/12, sur le 076 : « on perd en qualité à chaque vidéo… on devient paresseux… on doit rester au top du top »).** « Trois passes » n'est pas un plafond : « un cran sous le 064 », « passes épuisées : on s'arrête » ne sont plus des issues. Un plan qui recule encore après trois passes se reprend, ou Merwan l'apprend **avant le brouillon**, en une phrase, avec l'image ; jamais un film ne sort en silence avec un recul connu (072, 074, 076 l'ont fait). Trois choses se jugent en plus des images fixes :

1. **Le mouvement** : `npm run camera` ✗ au-delà de 10 % d'image quasi fixe ou sur une plage fixe de 1,5 s (076 : 29 %, 0–8 s figé, 23 s sur la même coupe). Une pause voulue se nomme dans `docs/<ep>-actes-maj.md`.
2. **Les gens** : jamais un membre sans corps (l'avant-bras coupé du 076), jamais une main ou une tête « pâte à modeler » ou « œuf » en gros plan (074, 077). Une personne se montre entière, en silhouette dans le contre-jour, ou en vue subjective (« ta main » qui entre par le bas du cadre) ; une main peinte ne dépasse pas un quart du cadre.
3. **Le lieu** : l'accroche montre où on est (la chambre, la salle de bains, la route) dès la première seconde ; un objet seul sur un mur neutre n'est pas un lieu.

**Règle : chaque court se compare au 064 avant les actes (première image et trois plans clés) et avant le rendu (planche de 6 instants). Une planche qui ne tient pas à côté de `docs/standard/064-planche.jpg` et `064-planche-2.jpg`, à 270 px, se reprend.** C'est la règle « chaque itération, on scale » appliquée à l'image : le film suivant égale le 064, puis le dépasse sur un point nommé dans `metrics/iterations.md`.

## Ce que le 064 fait, et que le 063 et le 065 ne font pas

Comparé image par image (mêmes instants, 270 px) au 063 distributeur et au 065 antivol, sortis la même semaine avec le même kit :

| | 064 (la barre) | 063, 065 (en dessous) |
| --- | --- | --- |
| **Le héros** | un objet que tout le monde reconnaît, **entier, plein, peint** : l'hélicoptère blanc mat, la bulle de verre, quatre occupants dedans | des boîtes, une étiquette, une lamelle, une capsule : objets abstraits, souvent en verre ou en fil de fer |
| **La lumière** | une vraie lumière qui a un endroit : **le soleil bas**, en contre-jour, un halo doux à l'horizon. La matière se lit par le **dégradé** (le blanc qui tourne au gris sur la carlingue), les ombres sont douces | de la lumière qui **émet** : néon vert ou rouge, objets qui brillent eux-mêmes, halos plats. Les volumes ne se lisent pas, tout est silhouette lumineuse |
| **Le lieu** | **un vrai endroit avec de la profondeur** : un col à 2 000 m, une paroi, l'herbe au premier plan, un ciel en dôme, une crête qui monte. On sait où on est en un tiers de seconde | une grille au sol dans le noir, des structures en fil de fer : on est « dans un logiciel 3D », nulle part |
| **Les pièces du mécanisme** | **pleines et métalliques** (le levier, la tête rotor, le cadran de l'aiguille) : arêtes, reflets, ombre portée ; le vert ne marque que ce qui vit (la roue libre embrayée, l'aiguille) | la pièce clé luit en vert dans le vide, sans matière |
| **Le cadrage** | un sujet par plan, **grand** (60 à 90 % de la largeur), vu d'où on ne le voit jamais : d'en dessous, à hauteur de patin, depuis la cabine | sujets plus petits, cadres chargés de traits de construction |
| **Les rayons X** | réservés au moment où il faut voir **dedans** (le moteur dans la cellule de verre), puis on revient au plein | en permanence : le décor entier en verre et traits |
| **Le montage** | 0 → 25 s : une coupe toutes les 2 à 3 s, le chrono à chaque seconde, deux chiffres géants ; le climax de l'acte 3 est **le plan le plus spectaculaire du film** (le flare, le sol qui arrive, l'herbe et les cailloux qui volent) | climax moins marqué que l'ouverture |

Mesures (rendu final) : 0 image parasite, mouvement dans la première demi-seconde 4,0, sujet éclairé 49 % de sa bande dès la première image, trois décors **modélisés pour lui** (rien de réutilisé tel quel), deux passes de retoucheur.

## Les huit points à cocher sur chaque planche

1. Le héros est **un objet reconnu**, **plein et peint**, pas en verre, et il occupe **au moins 60 %** de la largeur dans les plans qui le montrent.
2. **Une source de lumière qui a un endroit** (soleil, lampe, feu, phare) se voit ou se devine dans le cadre ; le volume du héros se lit par son dégradé, pas par un contour lumineux.
3. **Un vrai lieu** derrière : sol avec matière (herbe, carrelage, bitume, neige), un fond qui a une profondeur (horizon, mur, ciel). Jamais une grille dans le noir.
4. **Le néon (vert ou rouge) ne marque que ce qui change d'état**, au plus un élément lumineux par plan. Tout le reste est éclairé, pas lumineux.
5. Les pièces du mécanisme sont **métalliques, pleines, avec reflet et ombre portée** ; elles sont posées sur quelque chose.
6. Les rayons X n'entrent **que pour voir dedans**, le temps d'une ou deux phrases, et on revient au plein.
7. Le climax de l'acte 3 est **le plan le plus fort du film** (le plus grand, le plus mobile, le plus éclairé).
8. À côté de la planche du 064, à 270 px, **on ne recule pas**. Si on hésite, c'est non.

## Qui l'applique

- **Architecte** : choisit le héros et le lieu (points 1 à 3) et les écrit dans `docs/<ep>-decors.md` ; la planche des quatre candidates de première image se pose à côté de `docs/standard/064-planche.jpg`.
- **Décor, décorateur** : points 1 à 6. Un décor neuf vaut mieux qu'un décor réutilisé qui fait reculer la planche.
- **Actes** : point 7.
- **Chef de production / relecture** : point 8, avant le brouillon et avant le rendu, avec `npm run look` et la planche du 064 côte à côte.
