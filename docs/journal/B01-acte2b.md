# B01 · acte2b.js — journal

09/12, agent acte. Le repos : `repos` −0,12 (42,71) → `tozero` (53,60). Planches : `.cache/planches/B01/acte2b/p1…p4.jpg` (26 images lues : 8 + 8 + 8 + 2, plafond atteint).

## Lu
recette-agents, recette-actes, regles-image, standard-064, B01-actes (haut, acte2b, coutures acte1/acte2/acte3), B01-actes-maj, world.js, main.js, index.html (étiquettes), table de `npm run script`, mots du repos dans `audio/vo.json` (décalage +1,40 sur la prise), API direct.js, journaux model / acte2 / acte3 / etat, coutures d'acte1, acte2, acte3.

## Monté (tout sur repères ; mots : notice 44,44 · masse 45,56 · loin 46,44 · Pinces 47,64 · l'envers 47,88 · Sur 48,71 · porte 49,64 · fermée 50,20 · À 50,88 · l'endroit 51,00 · elle 51,72 · s'ouvre 51,88 · Reste 52,72 · clé 53,20)

| Repère | Plan | État |
| --- | --- | --- |
| `repos` −0,12 | coupe sur la baie d'en haut (côté acte 1, az −16 el 34 d 130) ; UN `path` : on s'approche de la pince noire suspendue (notice), on tourne jusqu'à l'anneau vu du flanc gauche (az 4, el 30, d 62), puis recul haut, de l'arrière gauche (az 30, el 42, d 165) : la pince sur l'anneau en haut à droite, la batterie de verre en bas à gauche | `doubt` 1 tenu, `black` 0 → 1 (power2.in) posé sur « masse » ; MASSE fixe (96, 470) de « masse » à `Pinces` −0,42 ; lumière qui suit (fx/fs) ; `clock` −56,2 → −2 (none) jusqu'à `tozero` |
| `repos:Pinces` −0,14 | coupe sur les deux bornes, pinces inversées (rouge sur −, noire sur +), puis UN `path` qui remonte le câble jusqu'au boîtier et au booster (az −56, el 22, d 54 : la pose GATE0 de l'acte 3, un poil plus large) | `mood` 1 ; `led` −1 sur « l'envers » ; `explode` 0 → 0,45 de « Sur » à « porte » (la coque haute se lève : bac, cellules, porte) ; `back` 0 → 0,9 puis 1 sur « fermée » : le battant rougit (barre signal), FERMÉE fixe de « fermée » à `À` −0,36 |
| `endroit` −0,24 | coupe sur les bornes (même cadre, +6° d'az) : rouge sur +, la − nue (la noire est sur l'anneau) | `mood` 0 ; `led` 1 sur « l'endroit » |
| `repos:elle` −0,12 | coupe sur le cadre de la porte, celui où elle est restée fermée (avant / après au même cadre) | LED verte ; `gate` 0 → 1 sur « s'ouvre » (power3.out), `live` 1 juste après (seuil vert, pinces vivantes) |
| `cle2` −0,60 (« Reste ») | coupe sur le combiné, à demi éteint (`dash` 0,45, `warn` 0), un peu reculé ; poussée lente qui **arrive pile sur KEY0** de l'acte 3 à `tozero` | état = celui de la coupe de l'acte 3 (LIVE, `frost` 0,8, `mood` 1, L_KEY) : sa coupe sur « Zéro » ne se voit pas, seule l'horloge passe de −2 à 0 ; `punch` 0,05 court sur « clé », relâché à 53,56 |

Sortie à `tozero` : `VIEW.key` (= KEY0, combiné), `explode` 0, `black` 1, `led` 1, `gate` 1, `live` 1, `cells` 1, `dash` 0,45, `mood` 1, `clock` −2, `volts` 12,4.

## Planches
- p1 : bug — « repos:Reste » attrapait le « reste » de « la porte reste fermée » (coupe sur le combiné à 49,76) → `cle2-0.48`. Même piège pour « repos:À » (attrapait « à l'envers ») → `endroit-0.12`. Le recul « loin de la batterie » à az −66 ne montrait pas la batterie (elle est entre l'objectif et l'anneau) → az 30 de l'arrière gauche.
- p2 : bornes, boîtier LED rouge, porte qui rougit sur « fermée », combiné : lisibles. L'anneau à az −58 passait derrière une masse sombre → az 4 (flanc gauche).
- p3 : essai d'une pose basse en contre-jour sur la pince suspendue (az −58, el 6) : sombre sur sombre, un reflet brûlé sur le couvercle du boîtier noir → rejeté, retour à la pose haute. Bornes à l'envers / à l'endroit : l'avant / après se lit ; porte fermée LED verte puis ouverte, seuil vert : se lit.
- p4 : pose haute rétablie (42,8 : batterie et pince rouge en bas à gauche, booster en bas à droite, pince noire suspendue en haut) ; 45,15 encore sombre.

## Un cran en dessous (franchement)
- 44,9 → 45,4 (arrivée sur l'anneau, « sinon une ») : une masse noire du moteur occupe la moitié gauche du cadre pendant ≈ 0,4 s ; l'anneau et la pince se lisent à partir de « masse ». Pas revu après p4 (budget épuisé).
- Dans toute la baie, un gros boîtier noir à deux plots (à gauche de l'anneau, au centre des plans 42,7 → 47,5) **ressemble à une seconde batterie** : à 270 px, « loin de la batterie » peut se lire de travers. C'est le décor (voiture.js).
- « là où le dit ta notice » n'a pas d'image propre (aucune notice dans le décor) : la pince noire suspendue la porte.
- 48,0 → 48,6 : le trajet des bornes au boîtier passe au ras du booster fermé (câble rouge en grand au premier plan) : un passage, pas une image.
- La flèche rouge `back` sur le câble n'a pas été vue (seul le battant qui rougit sur « fermée »).

## Sons (pour le monteur-son ; tous dans les souffles)
- ≈ 45,9 → la pince noire mord l'anneau sur « masse » (45,56) : `B01-pince-borne` déjà posé à `repos:masse$+0.02`.
- ≈ 47,50 : la coupe sur les bornes (souffle 47,16 → 47,64), un `hit` léger.
- ≈ 48,3 : la LED rouge (allumée à 47,88) : `B01-alarme-pince` déjà posé à `repos:l'envers$+0.03`.
- ≈ 48,45 : la coque haute qui se lève (48,6 → 49,6), glissement de plastique doux (souffle 48,20 → 48,71).
- ≈ 50,65 : le retour rouge bute sur la porte fermée (50,08 → 50,22), un coup sourd (souffle 50,52 → 50,88).
- ≈ 52,35 : la porte s'ouvre (51,82 → 52,2) et les pinces s'allument : un clic + ting doux (souffle 52,20 → 52,72).
- 52,60 : coupe sur le combiné, rien (l'acte 3 pose le sien sur « Zéro »).

## Couverture
Celle de l'acte 2 tient (éclaté au soleil, `eclate:lithium`). Rien de mieux ici à el ≥ 28.

## À changer ailleurs
- Rien d'obligatoire. Les deux étiquettes de l'acte (`chip-masse`, `chip-fermee`) servent.
- `voiture.js` (si une passe de décor a lieu) : le boîtier noir à deux plots près de l'anneau de levage se lit comme une seconde batterie : l'éclaircir / le différencier, ou l'effacer (`skin`) dans les plans de la baie.

## Retouche du 09/12 (retoucheur ; planches `.cache/planches/B01/retouche/` v2–v4, `avant-apres-2.jpg`)
- (9) heurt 47,5 s (21,5) → « loin de la batterie » est une coupe (`repos:loin` −0,12) vers FAR, puis glissement lent vers FAR_IN (d × 0,93, az −3) jusqu'à la coupe des bornes → vérifié à 46,5 ; `npm run camera` : seconde 47 à 22 °/s.
- (10) 44,9–45,4 masse noire → coupe sur « sinon » (`repos:sinon` −0,12) vers EYE0 `{ d 72, az 40, el 44 }`, poussée vers EYE, refait de l'arrière gauche et plus haut `{ d 64, az 36, el 42 }` : l'anneau d'acier de face, grand, sur le cache-culbuteurs éclairé ; la lumière (`L_EYE`, puis `L_BAY` fs 100) est posée par chaque coupe (plus de tween qui chevauche une coupe) → vérifié à 45,0, 45,75 (pince noire mordue sur l'anneau, lisible).
- (10) 46,5 « loin » pince noire sombre → à 46,5 on est désormais sur FAR (la pince sur l'anneau en haut à droite, la batterie en bas à gauche) ; la pince reste petite et sombre → partiel.
- À voir sur le brouillon : `qa` à 44,84 et 46,32 (nouvelles coupes) ; la pince noire à 46,5–47,5.
