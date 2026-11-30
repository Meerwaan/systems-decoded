# 060 · `src/habillage.js` — journal du décorateur

## Ce qui est posé

- **Un lave-linge à hublot sous le ballon**, au sol contre le mur du fond de la salle de bain (`washer` du catalogue, nouveau : `kit/lib/details.js`). Raison : la salle de bain d'un appartement français, « chez toi », et la machine qu'on lance en heures creuses. Verre et traits fins, rien de plein. Son dessus est à 1 m sous la cuve : sous l'entrée de la ligne dans le capot, sous le fond du Linky et du tableau dans toutes les poses des journaux.
- Il suit `shell`, mais seulement au-dessus de 0,6 (`smooth(0.6, 0.95, shell)`) et baisse de 20 % avec `mood` comme le couloir. `FIRST` tient `shell` 0,55 : **l'image 0 et la dernière image n'en montrent rien** (vérifié : aucune ligne ajoutée à l'accroche). Toute coupe à la maison (`STAGED`) met `shell` 1 ; le recul à travers les rangées (`shell` → 0) l'emporte avec le reste.

## Ce qui a été essayé puis retiré

- **Une fenêtre dépolie et la lumière de midi** (en haut du mur du fond, à droite du ballon, `window` avec une vitre qui luit) et **de la poussière dans sa lumière** (`motes`). Retirées : depuis le couloir, toutes les caméras regardent vers le haut à travers le mur, donc tout ce qui est haut sur le mur du fond tombe dans l'en-tête (plan « plafond ») ou derrière la rangée de modules (poses de l'accroche, az −66). À 270 px, la vitre se lisait en dalle grise, pas en jour. La poussière ne se voyait pas.
- Le couloir et le placard ne reçoivent rien. Les plans de la maison sont serrés sur le système (manette, contacteur, Linky, tableau) ; ce qui serait posé près du placard passerait devant le Linky (la caméra de l'accroche et du recul est à x < −250) ou à côté de la rangée.

## Planches (dossier `.cache/planches/060/habillage/`)

- `avant.jpg` : 8 instants (accroche, recul Linky, sortie de ligne, plafond, ballon, cjn, chaîne, like), sans habillage.
- `apres.jpg` : les mêmes, première version (fenêtre, lave-linge, poussière).
- `grand.jpg` : 4 à 540 px avec les zones (ballon, plafond, « Midi pile » à la maison, recul de l'acte 2b).
- `final.jpg` : la version livrée (accroche, sortie de ligne, Linky + tableau, chaîne), avec les zones. `avant-apres.jpg` empile `avant` et `final`.
- `prep.mjs` : un banc d'essai. C'est une copie de 060 dont le `world.js` porte le branchement ci-dessous ; toutes les autres sources sont réexportées des vraies (`node prep.mjs <essais.json> <sortie.jpg> [--zones] [--width N]`).
- 24 images lues.

## Ce qui n'est pas au niveau

- Le lave-linge ne se lit vraiment que dans le plan large de la chaîne (`VIEW.chain`), petit, en bas à droite, dans la colonne des boutons de TikTok. Dans la sortie de ligne, il tombe sous 1 600 px. Si aucun acte ne prend un plan large de la salle de bain, il ne coûte rien mais ne rapporte rien non plus.
- L'image 0 a bougé entre les planches (14 % → 18 % → 27 % éclairé). Ce n'est pas l'habillage : c'est `model.js`, repris en parallèle.

## À changer ailleurs

`world.js`, quatre lignes. `couloir.js` n'est pas touché : il est fini et repris par personne. Le groupe s'accroche à `homeSet`.

```js
import { dressHome } from "./habillage.js"; //                                   après l'import de buildReseau
const dress = dressHome(); //                                                     après const couloir = buildCouloir();
homeSet.add(couloir.group, dress.group, homeMount, reseau.rows); //              remplace homeSet.add(couloir.group, homeMount, reseau.rows);
dress.update(CO, time, px); //                                                    dans apply(), juste après couloir.update(CO, time, px);
```

`main.js` : rien.
