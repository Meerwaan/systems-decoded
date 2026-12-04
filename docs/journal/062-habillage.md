# 062 · habillage.js — journal

Décorateur, 01/12. Fichier : `episodes/062-appel-112/src/habillage.js` (`dressFosse()`). Planches : `.cache/planches/062/habillage/`
(`avant.jpg` et `apres.jpg` aux huit mêmes instants ; `apres2.jpg`, `apres3.jpg` à 405 px : hook, room, road, roadBack ; `apres3` avec les zones).

## Posé (fosse.js seulement ; rien sur le téléphone, rien dans campagne.js)
- **Les poteaux de ligne et leurs fils** côté champ (x −330), un tous les 50 m de z 7 500 à 67 500 : la route de campagne
  française en a ; ils donnent à la route vide sa perspective dans la brume (VIEW.road « La route est vide », VIEW.roadBack
  « Ils savent » : les secours arrivent le long d'eux). Commencent à 75 m : aucun dans POSE0, `inside`, les gros plans
  sur l'herbe, aucun fil au-dessus de la voiture. Fûts : un trait fin au centre (un cylindre n'a pas d'arête : sans lui,
  la traverse flottait seule). Nombre suivi : `shell` ; à `flip` 0 (le like) ils s'effacent (ils ne défileraient pas).
- Trois lignes dans fosse.js : l'import, `const dress = dressFosse(); group.add(dress.group);`, `dress.update({ shell: sh, flip }, time, px)`.
- Catalogue `kit/lib/details.js` : `pole`, `wire`, `piece` (lignes ajoutées à la table de la recette).

## Essayé et retiré
- Poteaux côté route au-delà de la voie d'en face (x 1150) : hors du cadre de VIEW.road (trop étroit).
- Le rétroviseur arraché et des éclats de verre sur la chaussée (glows) : invisibles dans POSE0 à 270 px → retirés.
- Salle des secours : écrans de collègues au fond (hors cadre ou cachés par l'écran-carte), plafonniers (deux taches
  dans le noir au-dessus de l'écran : parasites), tasse de café (invisible) → tout retiré, campagne.js non touché.
- Le défilement des poteaux au like (`drive`) : la caméra du like ne les voit pas.

## Image 0
- 43 % éclairé (`--bare`, sans en-tête) avant comme après : l'habillage n'est pas dans le cadre. Rien ne bouge.

## Pas au niveau
- Une seule touche qui se voit : le lieu « fossé » lui-même (hook, inside) n'a rien gagné — il est déjà plein (voiture, herbe, brume).
- Les fils du poteau le plus proche montent jusqu'à y ≈ 450 dans road / roadBack : rien ne doit entrer dans la zone haute de la droite pendant ces plans (aucune étiquette n'y est prévue).
- VIEW.phoneGrass (12,6 s, état reach 1, taps 3, screen 1) est brûlé par une grosse lueur blanche au-dessus du téléphone (déjà sur la planche avant) : pas l'habillage, à voir par fosse.js / telephone.js ou l'acte 1.
- Images lues : 24 (8 + 8 + 4 + 4), le plafond.

## À changer ailleurs
Rien.
