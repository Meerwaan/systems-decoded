# 075 · habillage.js — journal du décorateur

2026-12-13. Le salon de `salon.js` au soir, l'aspirateur qui tourne. Fichier `episodes/075-etincelle-prise/src/habillage.js` (`dressSalon()` → `{ group, update(P) }`), branché dans `salon.js` en trois lignes (prise.js en chantier chez le retoucheur : pas touché). `npm run check -- 075` passe.

## Lu
recette-decorateur, regles-image, standard-064, 075-actes (haut commun, acte1, liste des plans), plan.js, world.js (POSE0 = B face, VIEW), journal 075-salon, salon.js (roomMat, buildSofa, buildSalon/update), habillage du 073 (modèle plein et peint : `paint()` à clé réduite), en-tête de details.js (briques en verre : rien repris).

## Touches (pleines et peintes, clé du studio réduite `uKey` comme les surfaces de salon.js, soleil et lampe entiers ; rien n'émet)
1. **Le plaid** camel à bandes crème, sur le dossier de l'assise droite et tombé sur l'assise (x 243–268) : on s'y enroule le soir. Plans du canapé.
2. **Deux coussins** contre le dossier : bleu ardoise à gauche (x 219), lin à droite (x 273). Le bleu est la seule touche vue dans A2, sombre, au-dessus de la laque de l'aspirateur.
3. **Le livre** ouvert retourné sur l'assise gauche (couverture grège, tranches crème) : posé pour passer l'aspirateur. Plans du canapé. (Premier essai bordeaux : lu rouge, retiré.)
4. **Le tapis** (x 40–250, z 86–262, 0,7 cm, laine anthracite, bordure crème) : la brosse de l'aspirateur (VAC.brush) est dessus — c'est lui qu'on aspire. Vu dans `room` et `wide` (premier plan du parquet). Hors du cordon, de la plinthe et du corps de l'aspirateur.
5. **Le cadre** au-dessus du canapé (x 208–272, y 104–152, chêne, passe-partout, tirage d'un crépuscule sur des collines, aucun texte). Premier essai entre la prise et l'aspirateur (y 105–167) : il tombait sous l'en-tête dans `room` et `wide` ; sous l'en-tête ces plans ne voient le mur que sous y ≈ 80, trop bas pour accrocher quoi que ce soit.
- Retirée : **la plante** (sansevière en pot). Dans le coin de la porte-fenêtre : quelques traits sombres au bord de `climaxWide`, illisibles. Plus près (x −170) : ses ombres mangeaient la tache de soleil derrière la prise, « éclairé » 45 → 31 %.

Nombres suivis : `room` pour le tapis et le cadre (0,3 + 0,7·room, comme `uDim` de salon.js) ; rien pour ce qui est sur le canapé (salon.js ne l'assombrit pas). Aucun nombre à moi.

## Planches (`.cache/planches/075/habillage/`)
- `avant.jpg` / `apres.jpg` : 6 instants à 270 px (`e1.json` : POSE0 B face, A2, climaxWide, room, salon lampe + canapé, wide). Éclairé avant → après : POSE0 59 → 59 % (rien de visible : au moins aussi forte), A2 76 → 72 % (le coussin bleu, sombre), climaxWide 46 → 46 %, room 93 → 93, salon 71 → 69, wide 90 → 90.
- `apres2-grand.jpg` (zones TikTok) : rien de l'habillage sous l'en-tête ni sous les boutons dans climaxWide, E, A2, wide.
- Images lues : 6 (avant, apres1, apres2, apres2-grand, apres3, apres).

## Pas au niveau
- Le cadre, le plaid et le livre ne sont vus que dans les plans du canapé (pose « Salon, lampe et canapé » du journal salon) : **aucun plan des actes ne regarde le canapé** (room, wide et l'orbite de l'abonnement s'arrêtent avant x 180). Utiles si un acte ouvre sur le salon (le like, l'abonnement) ; sinon un coût sans image.
- `climaxWide` reste nu (mur, plinthe, parquet) : rien n'a pu y entrer sans gêner la tache de soleil ou le contre-jour.
- Le mur vide de `room` / `wide` reste vide.

## À changer ailleurs
- Lignes posées dans `salon.js` (rien à faire) : `import { dressSalon } from "./habillage.js";` après l'import de plan.js ; `const dress = dressSalon(); group.add(dress.group);` après `group.add(buildSofa());` ; `dress.update(P);` après `SHARED.uHalf.value = …` dans `update`.
- Si l'acte de la fin veut le canapé : orbite `VIEW.wide` → az −10 ne le voit pas ; la pose `{ ...P, ...T(190, 80, 60), d: 330, az: -18, el: 8, fov: 40 }` (journal salon) le cadre avec la lampe, le cadre et le tapis.
- `docs/catalogue.md` : « 075/habillage.js — salon habité, plein et peint : coussins rembourrés (`cushionGeo`), plaid drapé sur un chemin (`drapeGeo`, bandes en couleurs de sommets), livre ouvert retourné, tapis à bordure (texture canvas), cadre en chêne et tirage ; matière `paint()` à clé réduite comme `roomMat` ».
