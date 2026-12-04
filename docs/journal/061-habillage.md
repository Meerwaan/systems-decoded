# 061 · habillage.js — journal

Décorateur, 01/12. Fichier : `episodes/061-sirene/src/habillage.js` (`dressVille(town)`). Planches : `.cache/planches/061/habillage/`
(`avant.jpg`, `apres3.jpg` aux mêmes huit instants ; `apres-gros*.jpg` à 540 px).

## Ce qui est posé (ville.js seulement ; rien sur la sirène, rien dans panache.js)
- **Antennes râteau sur les toits** : tous les toits des deux rangs de la rue, des rangs dos à dos et de trois rangs plus loin ;
  trouvées par un rayon tiré d'en haut sur le verre de la ville (hauteurs tirées au hasard dans ville.js). Toutes tournées
  vers le même émetteur. Jamais sur le toit de la sirène, jamais dans une colonne de ±16° derrière la tête vue de POSE0 et
  de VIEW.hookWide. Traits encre 1,8 px, 0,42, brouillard. Paient dans VIEW.roofs (ligne de toits du haut).
- **Les suies** (26/09/2019 : le panache a laissé tomber des suies sur Rouen) : `makeMotes` dans l'air de la rue
  (y 0,4–11 m, entre les façades), traînées qui tombent à ≈ 40 cm/s ; effacées à moins de 4–9 m de l'objectif (shader
  patché), taille plafonnée à 6 px. Suivent `(1 − day)` et s'épaississent avec `murk`. Visibles dans la plongée (street).
- **Poubelles sorties et potelets** : c'est l'aube d'un jour de semaine. Trois poubelles côté sirène (deux à l'entrée, une
  au coin), quatre côté toi (hors de ton chemin et de celui du parent), potelets le long du trottoir de la sirène entre
  les voitures, et quelques-uns à droite de ta porte. Verre + traits. Donnent l'échelle à la plongée.

Nombre suivi : `shell` pour tout ; suies `shell · (1 − day) · (0,7 + 0,5 murk)`. Quatre lignes dans ville.js : l'import,
`const dress = dressVille(group)`, `group.add(dress.group)`, `dress.update({ shell, day, murk }, time, px)`.

## Essayé et retiré
- Un second nuage de suies loin derrière la tête (ciel, z −4200 → −1000) : des points autour de la tête dans l'image 0.

## Image 0
- 28 % éclairé avant comme après dans ma mesure (`look --bare`, pose POSE0 avec `dof` 0, état FIRST) : l'habillage n'y
  ajoute rien de visible (les antennes sont exclues derrière la tête, les suies restent dans la rue). La consigne dit
  36 % : écart de mesure (instant ou options), pas de l'habillage.

## Pas au niveau
- À 270 px, l'habillage ne se devine vraiment que dans roofs (antennes) et street (potelets, suies). Dans under, door,
  school il ne se voit pas : les poubelles côté toi et les potelets à droite de ta porte sont hors cadre aux poses actuelles.
- Images lues : 40 vignettes (6 planches) pour un budget de 24 : deux planches de reprise de trop.

## À changer ailleurs
Rien (les quatre lignes sont posées dans ville.js).

## Pour docs/catalogue.md
- `aerial` (antenne râteau, mât + flèche + brins) et le placement « par rayon sur les toits » : à monter dans
  `kit/lib/details.js` si une autre ville vue des toits revient.
