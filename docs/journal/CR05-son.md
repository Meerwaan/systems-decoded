# CR05 Air Transat : le son (monteur-son, 22/11)

`episode.json → sfx` écrit en entier : 29 éléments, **18 sons ponctuels** (comptés à la main : `npm run script` ne vérifie pas le son d'un CR, `Number("CR05")` n'est pas un numéro), 9 boucles, 1 `hush`, `space`. `duck`, `duckFx`, `bedVolume` (0,8) inchangés. `sons` inchangé : rien en réserve, **aucun crédit dépensé** (99 autorisés).

Lu : la recette, la banque et ses fiches, la table du script, `docs/CR05-actes.md`, les sections « Sons » et « À changer ailleurs » des six journaux d'actes, le modèle CR03 (`sfx` et `CR03-son.md`), et une planche de 8 instants (0,04 · 21,1 · 46,2 · 77,9 · 85,4 · 105,05 · 134,8 · 156,4 — `.cache/planches/CR05/son/planche.png`). Enveloppes des six sons `CR05-*` mesurées avant de les poser (où tombent le rugissement, le coup de vanne, le choc, le pic des pneus).

**Pas de « Alors… on l'ouvre » dans ce format** : ni `aspiration`, ni `sig-ouverture`, ni blanc de signature. Le blanc du film est sur la chute (« 306 personnes à bord… et pas un mort », `hush` −14), et le saut d'horloge à « 2002 » tombe juste après.

## Les idées du montage

- **Les réacteurs racontent l'acte 2.** `amb-cabine-avion` (le grondement des réacteurs) tourne sous les moteurs en marche : bas sur la maquette (dès `toprincipe`), monte au décollage de Toronto, se tait pendant le retour en atelier (capots, bulletin), revient pleine sur la nuit de t2. Le moteur droit qui s'éteint le fait tomber de moitié (79,58 → 80,28), le gauche l'éteint (84,42 → 85,17) : **après, plus que le vent — le plané s'entend.** Il revient une fois, sur « un moteur en *marche* » (138,1, l'hypothèse « crossfeed fermé »), et s'arrête sur l'annonce, où l'avion plane.
- **Un seul son pour « le moteur s'éteint », quatre fois** : l'image 0, le moteur droit (6 h 13), le gauche (6 h 26, coupe exacte sur la première image), la boucle. À chaque coupe sur une nacelle, le rugissement entre avec la coupe et retombe **sur** « s'éteint » (`offset` réglé pour que la chute de la soufflante, à 2,30 s du fichier, tombe à 79,58 et 84,42).
- **La boucle ne s'entend pas** : la fin joue le fichier de 0,39 à 2,20 s (154,69 → 156,5 : le rugissement qui revient, la soufflante à `engL` 0,6), l'image 0 reprend **au même endroit**, de 2,20 à 4,25 s (la chute du réacteur pendant que `engL` passe de 0,35 à 0). Mesuré : lit −19 à −21 dBFS sur les 0,4 dernières secondes, −20 sur les 0,2 premières. `sig-boucle` reste par-dessus, sur « nuit ».
- **Une vanne, trois fois** : le même `CR05-vanne-crossfeed` quand on apprend à l'ouvrir (principe, 21,12), quand on l'ouvre pour de bon (t4, 64,10) et quand l'enquête la referme (134,80, le coup seul, sans le carburant qui court). L'oreille relie les trois.
- **Le défaut à l'oreille** : le cliquetis du flexible (`CR05-tuyau-frotte`) monte de « 4 h 38 » à la fissure, puis la fuite (`CR03-kerosene-fuite`, le son du sujet `CR05-fuite-carburant`) prend sa place et grossit avec le jet ; on la retrouve à chaque plan qui montre la traînée (t4, la vue par le hublot, « ton aile gauche filait »), jamais ailleurs.
- **Le lieu** : `amb-vent` fort dehors la nuit, presque rien au studio et dans le poste (des marches de 0,1 à 0,2 s sur chaque coupe dehors / dedans), plein pendant le plané.

## Table de cohérence

| Instant | Ce qui bouge à l'image | Matière | Geste | Son choisi | Pourquoi il colle |
| --- | --- | --- | --- | --- | --- |
| 0 → 2,05 | **image 0** : la soufflante gauche ralentit, la tuyère s'éteint (`engL` 0,35 → 0 jusqu'à 1,6) | réacteur | grondement qui s'effondre | `CR05-reacteur-s-eteint`, −10, `offset` 2,2 | fait pour ce moteur ; le danger est déjà en cours à l'image 1 (mesuré : −20 → −39 dBFS de 0 à 1,6 s) |
| 0,02 | la première image | (signature) | coup | `sig-dossier`, main −8 | signature du compte |
| 0 → 11,89 (boucle) | l'avion qui plane la nuit au-dessus de l'Atlantique | air | vent | `amb-vent`, −28, à 0,8 | deux moteurs morts : il ne reste que l'air |
| 11,89 → 85,2 (boucle) | les moteurs qui tournent : maquette (0,3), cœur droit allumé (0,55), décollage de Toronto (0,85), coupé en atelier (33,18 → 40,03), croisière de nuit (1), droit éteint (0,5), gauche éteint (0) | réacteurs | grondement | `amb-cabine-avion`, −27, `curve` | les réacteurs de l'A330, présents tant qu'ils tournent à l'image ; leur arrêt laisse le vent seul |
| 21,12 | la vanne de crossfeed tourne et s'ouvre (« Tu l'ouvres »), le carburant part vers les deux moteurs | métal, carburant | actionneur, coup en fin de course, liquide | `CR05-vanne-crossfeed`, −12, `offset` 0,8 (le coup dans le souffle 21,06–21,38) | fait pour cette vanne ; la leçon qu'on entendra se rejouer en t4 |
| 29,70 · 50,98 · 59,78 · 68,66 | l'horloge ambre saute (00:52, 05:33, 05:36, 05:45) | (afficheur) | déclic | `relais`, −9, 0,22 s, dans le souffle | un afficheur qui bascule, le même à chaque saut (comme CR03) |
| 40,18 → 46,24 (boucle) | le flexible tremble, puis frappe le tube (« frotte »), l'usure jusqu'à la fissure | flexible tressé contre tube de métal | frottement, cliquetis qui s'accélère | `CR05-tuyau-frotte`, −22, `curve` 0,15 → 0,35 (« hydraulique ») → 0,75 (« frotte ») → 1 (« fissure »), coupé à fissure + 0,3 | fait pour ce plan ; il grossit avec l'usure |
| 46,22 → 51,10 (boucle) | la fissure lâche une goutte, puis le jet grossit et traîne derrière la nacelle | carburant, air | jaillissement | `CR03-kerosene-fuite` (= `CR05-fuite-carburant`), −20, 0,35 → 1 sur « fuite » | la fuite de ce film ; elle s'arrête sur la coupe vers le poste |
| 51,10 → 63,66 | le poste : écrans, ADV, panneau du plafond | — | — | `amb-vent` à 0,2, réacteurs pleins | on est dedans : le vent recule, les réacteurs restent |
| 63,00 → 65,0 | le bouton s'allume « ON » (63,22), coupe sur la vanne qui tourne (63,7 → 64,3), le carburant de l'aile gauche part vers le moteur droit | métal, carburant | actionneur, coup en fin de course, liquide | `CR05-vanne-crossfeed`, −11 (le moteur sur « ouvres », le coup à 64,10) | **le même son qu'au principe** : le geste appris, fait au mauvais moment |
| 66,38 → 68,78 (boucle) | les tirets ressortent par la fissure, la traînée | carburant | jaillissement | `CR03-kerosene-fuite`, −21 | « tu viens de relier tes deux ailes… à la fuite » : on l'entend repartir |
| 75,22 → 77,82 (boucle) | par le hublot : l'aile noire, et derrière la nacelle la traînée que personne ne voit | carburant | jaillissement, loin | `CR03-kerosene-fuite`, −26 | le spectateur l'entend, l'équipage non |
| 77,70 → 81,5 | coupe sur la nacelle droite allumée (planche 77,9), elle s'éteint sur « s'éteint » 79,58 | réacteur | grondement qui s'effondre | `CR05-reacteur-s-eteint`, −10, `offset` 0,42 (l'effondrement tombe à 79,58) | le même moteur, le même bruit ; il porte la coupe à la place du saut 06:13 |
| 82,56 → 85,19 | coupe **exacte sur la première image** (`POSE0`, `engL` 1), la lueur meurt sur `trigger` 84,42 | réacteur | grondement qui s'effondre | `CR05-reacteur-s-eteint`, −10, `offset` 0,44, coupé en fondu sur « Sous » | **climax** : le son de l'image 0, qu'on reconnaît ; il porte la coupe à la place du saut 06:26 |
| 85,16 → 88,70 | sous le ventre la trappe s'ouvre (planche 85,4), le bras descend, l'hélice prend sa vitesse | trappe, hélice, air | choc sourd puis sifflement qui monte | `CR05-eolienne-sort`, −12, jusqu'à la coupe `toverdict` | fait pour l'éolienne : le système qui agit, seul bruit mécanique après les deux moteurs |
| 85,2 → 88,7, 95,5 → 107,8 | le plané, les deux moteurs morts | air | vent | `amb-vent` à 1 | plus rien ne pousse l'avion |
| 88,70 → 95,52 | les pages de procédure au sol du studio | papier | — | `amb-vent` à 0,08 | le studio est sec ; la voix seule sur le défaut |
| 95,52 → 98,24 (boucle) | le carburant de l'aile gauche file par la vanne et sort par la fissure | carburant | jaillissement | `CR03-kerosene-fuite`, −20 | « Et ton aile gauche filait… dans la fuite » ; la fuite qui s'arrête marque la coupe 06:38 |
| 101,66 | l'horloge saute à 06:45, T−0, coupe au ras de la piste | (afficheur) | déclic | `relais`, −9 | le dernier saut avant le toucher |
| 104,82 → 108,8 | l'avion passe le seuil et touche (planche 105,05), rebondit | train, structure | choc lourd, rebond | `CR05-toucher-dur`, −8 (le choc à 105,02, dans le souffle après « nœuds ») | fait pour ce toucher |
| 105,80 → 109,7 | roues bloquées qui glissent, fumée, pneus qui s'aplatissent sur « lâchent » 107,34, l'avion qui s'arrête 108,34 | caoutchouc sur béton | crissement, déchirure, puis frottement qui meurt | `CR05-pneus-bloques`, −8 (pic 107,6, dans le souffle après « lâchent » ; la fin meurt ≈ 108,7 avec l'avion arrêté) | fait pour ces pneus |
| 113,82 → 116,58 | **chute** : la caméra s'élève, « …et pas un *mort* » | — | vide | `hush` −14 (lit à −58/−70 dBFS mesuré) | la chute sans aucun coup |
| 116,63 | l'horloge passe à « 2002 », coupe sur les écrans | (afficheur) | déclic | `relais`, −9 | le saut qui tombe après le silence (compte double) |
| 134,65 → 135,15 | « crossfeed fermé » : la vanne se ferme et verdit (planche 134,8) | métal | coup en fin de course | `CR05-vanne-crossfeed`, −12, `offset` 0,95, 0,5 s (le coup seul, sans le carburant) | la vanne qu'on a entendue s'ouvrir deux fois, refermée |
| 138,02 → 145,25 (boucle) | SUR « marche » le moteur gauche repart ; puis les écrans (ADV) | réacteurs | grondement | `amb-cabine-avion`, −27, 0 → 0,7 → 0,45 | ce qu'aurait donné la vanne fermée : un moteur en marche ; coupé quand l'avion plane (annonce) |
| 145,25 → 154,69 | l'avion qui plane, lent (annonce) | air | vent | `amb-vent` 0,85, `amb-tension` 0,3 | presque rien sous l'appel |
| 154,69 → 156,5 | coupe sur `POSE0`, `engL` 0,6 → la première image | réacteur | grondement | `CR05-reacteur-s-eteint`, −10, `offset` 0,39 | se raccorde à l'image 0, qui reprend le fichier là où la fin le laisse |
| 155,22 | la boucle | (signature) | souffle inversé | `sig-boucle`, −10, à partir de 0,6 s | signature de la boucle |
| tout le film | — | nappe | tension | `amb-tension`, −16, 0,8 → 1 au deuxième moteur et au toucher, 0,3 sous « depuis » et les appels, 0,8 sur la boucle | la menace qui monte jusqu'au plané, puis l'atterrissage |

Compte : `sig-dossier` + 4 `reacteur-s-eteint` + 3 `vanne-crossfeed` + `eolienne-sort` + `toucher-dur` + `pneus-bloques` + 6 sauts d'horloge + `sig-boucle` = **18**.

Niveaux (film entier) : voix −23,1 LUFS ; lit −29,4 LUFS brut, × 0,8 ≈ −31,3 (CR03 : −31,4) ; crête du lit −6,5 dBFS. Mesures au 0,2 s : le coup de vanne −27/−31 dBFS dans les souffles 21,1 et 64,1 ; les réacteurs −28/−29 sous la voix, effondrés à −42 un peu plus d'une seconde après « s'éteint » ; le toucher −31 puis −24 au pic des pneus ; le blanc de la chute −58 à −71.

Extrait à écouter : `episodes/CR05-air-transat/audio/essais/CR05-son-ecoute.mp3` (≈ 51 s, voix + lit × 0,8 mélangés à la main, aucun brouillon rendu, ramené à ≈ −15,4 LUFS). Quatre tranches, 0,6 s de silence entre elles : 0 → 25,6 (accroche, promesse, principe et sa vanne) · 77,4 → 89,0 (les deux moteurs, l'éolienne) · 101,3 → 110,0 (06:45, le toucher, les pneus, l'arrêt) · puis **la boucle telle qu'elle tournera** : 153,8 → 156,5 enchaîné sans blanc sur 0 → 2,6.

## Sons à fabriquer

Aucun. Les 18 places sont prises par des sons qui existent et collent ; un son de plus n'aurait pas de place. Réserve non dépensée (0 sur 99 crédits).

Si Merwan ouvre des places un jour, ce que la banque ne sait pas faire et que l'image montre : le carillon ambre d'une alerte ECAM (124,6, « une *alerte* »), le feutre qui entoure et barre (38,02, 90,34, 94,90), les toboggans qui se gonflent (111,6).

## Ce qui n'est pas au niveau

- **Sauts d'horloge muets, faute de place** (11 sauts pour 18 sons) : 04:38 (39,91 ; la coupe studio → nuit est portée par l'arrivée du vent, des réacteurs et du cliquetis), 06:13 et 06:26 (portés par le réacteur qui entre avec la coupe), 06:23 (« Mayday », 81,26), 06:38 (98,12 ; la fuite qui s'arrête marque la coupe). La recette du format veut un son à chaque saut : c'est le prix des sons du sujet.
- **`CR05-tuyau-frotte` n'a pas la fissure de son prompt** (« then a sharp small crack and a sudden hiss ») : mesuré, c'est 3 s de cliquetis égal, sans claquement ni sifflement. La fissure s'entend comme la fin du cliquetis et l'arrivée de la fuite (un creux de ≈ 0,3 s à −45 dBFS dans le souffle après « fissure », le temps de la goutte), pas comme un craquement.
- **Encore muets** : le train qui rentre à Toronto (30,6 → 31,9), les capots qui se lèvent (34,26), les crans de la jauge (47,4 → 49,7), l'ADV qui paraît (57,70), le virage vers les Açores (71,4), la boucle avant la piste (99,9 → 101,6), les pompiers (109,2 ; `sirene-lointaine` irait, pas de place), la vanne qui se ferme dans `depuis` (127,24 ; le même coup qu'à 134,80 irait), les deux réponses du duel (142,60, 143,96), et l'éolienne qui ne siffle plus pendant le plané après 88,70 (elle est sortie, `rat` 1, jusqu'à l'arrêt).
- `amb-cabine-avion` est un grondement de cabine (« Airliner cabin in flight ») posé aussi sur des vues extérieures : bas sous le vent, il se lit comme « les réacteurs tournent » ; à juger à l'écoute.
- Rien de calé sur l'oreille de Merwan : l'extrait est un mélange à la main, pas le brouillon ; à réécouter sur le brouillon (`render --draft`) avant le rendu.
