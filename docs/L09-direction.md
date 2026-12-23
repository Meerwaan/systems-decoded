# L09 — La direction (écrite par le chef, à lire par tout agent du dossier)

**Ce que Merwan attend** : « parfaite, une rétention de fou, intéressant, qu'on apprenne vraiment en s'amusant ». Le script est verrouillé : aucune phrase ne change.

## 1. La barre d'image a changé
- Référence : `docs/standard/064-planche.jpg` et les courts récents, `.cache/planches/L09/chef/reference-courts.jpg` (080 à 087) : héros **plein et peint**, vraie lumière qui a un endroit, vrai lieu.
- **Contre-exemple : nos propres longs L01 à L08** (`.cache/planches/L09/chef/reference-longs.jpg`) — traits blancs et néon sur fond noir. Le L09 n'est PAS dans cette DA de fil de fer. Pas de grille dans le noir, pas de décor de verre, pas d'objet qui luit tout seul.
- Le vert (`veille`) et l'orange (`signal`) ne marquent que ce qui change d'état : un élément au plus par plan. Le reste est éclairé, pas lumineux.
- **Pas un film noir** : chaque lieu a son fond et son heure (§ 4). Le ciel ou le mur du fond est un dégradé, plus sombre en haut pour que l'en-tête et les étiquettes (encre claire) se lisent.

## 2. Le héros : UNE chambre forte, la même du début à la fin
- **La porte** : émail **bleu pétrole** (≈ #2E6072, satiné), larges chants d'acier brossé clair, marches dans la tranche, dix pênes d'acier poli, volant et cadran acier et laiton. 7 t, 50 cm d'épaisseur (l'épaisseur se voit toujours). Cette couleur est la sienne partout : film, éclaté, test, miniature. Rien d'autre du film n'est bleu pétrole.
- **La boîte** : panneaux de béton clair, chants de coupe **francs** (grains, barres d'acier, peau d'acier : on lit les couches comme une part de gâteau), posée sur le sol clair d'un hangar à la lumière du jour.
- **La pose-carte** : une seule vue de trois quarts de la boîte en coupe (`VIEW.carte`), rejouée à l'identique au début ou à la fin de chaque étape, avec la couche de plus qui se pose : porte → serrure → horloge → murs, sol, plafond → capteurs et fil → vitre. C'est la carte du jeu : on voit où l'on en est sans un mot. Jamais plus de 3 à 4 s, toujours avec quelque chose qui se pose.
- **L'attaque vise toujours la couche qu'on vient de poser.**

## 3. Les casses : des dioramas en coupe
Chaque casse est une **tranche de terrain** taillée net, comme une maquette d'architecte posée sous sa propre lumière : au-dessus la rue et sa vie, dessous la salle des coffres et ce qui creuse. On passe de l'un à l'autre en **traversant la matière** (bitume, terre, béton) — la caméra passe à travers les murs, c'est ce qu'aucun reportage ne peut faire. La salle des coffres est un seul décor (`salle`), décliné par sa lumière et son habillage.

## 4. La lumière de chaque lieu
| Lieu | Lumière et couleurs |
| --- | --- |
| Hangar de la boîte, atelier, usine de béton | jour clair par des sheds, sol béton clair, étincelles de soudure |
| Northampton 1876, Great Barrington | nuit, lampe à pétrole, bois chaud, une maison habitée |
| Londres 1818–1851, petits coffres | atelier de serrurier, jour doré par une fenêtre |
| Nice 1976 | plein soleil, façades ocre, stores, ciel bleu ; dessous l'égout de pierre, lampes frontales chaudes ; puis la pluie |
| Fortaleza 2005 | soleil blanc des tropiques, maison peinte, gazon ; dessous le tunnel étayé, éclairé et ventilé |
| Anvers 2003 | la salle blanche et froide ; dehors, un terrain d'hiver au matin |
| Londres 2015 | nuit, bitume mouillé, réverbères sodium |
| Gelsenkirchen 2025 | jour d'hiver gris, néons de la salle, plâtre et poussière |
| Le test | le même hangar, assombri d'un cran, étincelles et fumée : **le plan le plus fort du film** |

## 5. La rétention, plan par plan
- Un plan neuf toutes les **5 à 8 s** (3 à 5 s dans les 30 premières secondes et au test), jamais 12 s sur une composition. Chaque coupe est un raccord : une pièce qui bouge, une forme, un trou qu'on traverse. Image quasi fixe ≤ 10 % (`npm run camera`), aucune plage fixe de 1,5 s — sauf les trois pauses de jeu, où quelque chose bouge quand même.
- **Le tableau de score** : « VOLEURS 0 — 0 BANQUE », toujours à la même place (haut centre, dans l'en-tête), chiffres à volets comme dans un stade, qui basculent **sur le mot** : north5 1-0 · barr2 1-1 · nice7 2-1 · fort7 3-1 · anv7 4-1 · lond8 5-1 · test9 5-2. Il s'éteint sur gel4 (« on ne compte plus les points ») et ne revient pas. Agrandi plein cadre une fois, sur `tableau`.
- **Trois pauses de jeu**, l'image attend avec le spectateur, la réponse arrive sur la coupe : murs7 « Tu passes par où ? » (on tourne autour de la boîte, porte, murs, sol, plafond étiquetés, aucun indice) ; lond3 « la police met combien de temps ? » (l'horloge avance) ; anv6 « Dans le sac, devine » (le sac reste fermé).
- **Un seul moment « wow » par chapitre** : les coffres qui sautent en vague (accroche) ; l'éclaté de la boîte ET de la porte sur « on l'ouvre » (le plan le plus soigné du film) ; la porte de sept tonnes qui se referme, l'éléphant pour l'échelle ; les disques qui s'alignent et la barre qui tombe ; la porte qui obéit ; l'horloge derrière l'acier ; le petit coffre qui part par la fenêtre ; le panneau qu'on démoule ; Nice vu en coupe sous l'avenue ; 3,5 t de billets dans 75 cm ; l'onde qui court dans le béton ; le sandwich ; la vitre retenant les ressorts ; les deux nuits de Londres ; la vitre qui éclate (0,5 s de silence avant) ; le trou à côté de la porte intacte.
- L'accroche montre le lieu dès la première image : **la salle des coffres**. La boucle : « ton coffre est bien fermé… jusqu'à un certain » → le coffre de l'image 1 qui s'ouvre.
- Chaque chose nommée par la voix est à l'image **sur le mot**, avec une étiquette courte (un ou deux mots simples). Un public qui n'y connaît rien comprend en une seconde.

## 6. Jamais
- Aucune méthode : ni outil reconnaissable et réglé, ni point de perçage, ni façon de tromper un capteur. Le trou est déjà fait, ou il se fait hors cadre. À Anvers (anv4) l'image passe, comme la voix.
- Aucun visage (dos, contre-jour, silhouettes entières), aucune victime en gros plan, aucun logo ni nom de banque lisible, aucune plaque, aucune image de jeu vidéo existant. Jamais une main « pâte à modeler » en gros plan, jamais un membre sans corps.
- Gelsenkirchen : le trou, la salle vide, les coffres ouverts ; aucune hypothèse sur les auteurs. Le ton devient grave dès gel4 : plus un effet, plus un vert.
- Voix : reprises possibles sur murs7, lond3, test5 : tout instant se lit sur un repère (`D.at("beat:mot")`), jamais une seconde en dur.

## 7. La miniature (pour les agents `porte` et `salle`)
La porte bleu pétrole, énorme, fermée, impeccable, en pleine lumière, sur les deux tiers droits ou gauches ; juste à côté, un trou sombre dans le mur clair, bords cassés, un rai de lumière. Prévoir la pose et l'état dès le décor.
