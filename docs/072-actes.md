# 072 · Feu rouge — les actes

Voix réelle : **89,8 s** (`npm run script -- 072`). Contrat : `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`, `aim`, `onCar`), `src/plan.js` (`STORY`, `BIKE`, `LOOP`, `SECTION`). Toutes les poses de `VIEW` sont **provisoires** (réglées sur bouchons) : prends celles des journaux des décors (`docs/journal/072-*.md`) quand elles existent. Les repères partagés image / son sont dans `episode.json → cues` (liste en bas de ce haut commun) ; un mot qui n'y est pas se lit par `D.times({ x: "beat:mot" })`.

## Le haut commun (à lire par tous)

**La grille de rétention qui s'applique (`recette-actes.md`)** — 0 → 0,5 s : le sujet bouge par lui-même (la roue roule sur le rectangle, qui s'allume) ; 0,5 → 10 s : une démonstration par phrase, `D.punch` sur « vert » (1,96 s) ; **10 → 25 s, la cible n° 1** : un changement toutes les 2 à 3 s, aucune plage lente de 2 s, le chrono de l'en-tête qui tourne pendant « tu restes planté là » ; « Alors… on l'ouvre » dans un quasi-silence ; portes d'acte franches (coupe + son déjà posé : `tozero`, `trigger`, `verdict`).

**Le titre-choc** (`hookTitle` : « Ton feu *rouge* / t'a senti ») occupe la zone haute de l'image 0 jusqu'à la fin de l'accroche (4,1 s) : **rien d'autre dans la zone haute avant 4,2 s** (ni étiquette ni chiffre), le sujet tient la bande 440–1160.

**Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe) : « vert » 1,96 · « planté » 15,42 · « monte » 38,68 · « métal » 46,76 · « tient » 59,00 · « saute » 61,72 · « pas » 66,30 (avec `D.verdict`).

**« Alors… on l'ouvre. »** est seul dans son plan : coupe sur `VIEW.plug` à `tobench` (19,32, avant « Alors »), la plaque entière pleine, immobile, sur son halo ; **l'éclaté part sur « l'ouvre » (`explode`, 20,32)**, cascade sur l'axe vertical (mastic, asphalte, fil, queue), la caméra recule lentement vers `VIEW.exploded`. Planche dédiée de 8 instants de 20,0 à 22,8 s, comparée à l'ouverture du 064 avant le brouillon.

**Le rouge et le vert** : `go` 0 → 1 est une bascule franche (0,1 s), jamais un fondu ; `mood` suit (1 au rouge, 0 au vert), jamais tenu entre les deux. Le feu ne passe jamais par l'orange.

**Rien ne laisse entendre qu'on passe au rouge** : aucun véhicule ne passe la ligne tant que `go` vaut 0 (`drive`, `ride` ≥ 0) ; au climax, le cycliste attend, puis part au vert avec la voiture. La voix dit « Parfois » : l'image ne montre pas un feu qui ne passe « jamais ».

**La boucle** : la dernière image est la première (`POSE0`, `FIRST`) ; `fin.js` revient sur `POSE0` par `D.loop` depuis 87,95 s.

**Anti-parasites** : ce qui frôle la caméra est invisible ; aucune pièce de l'éclaté ne sort du cadre ; un chiffre géant a fini de sortir avant la coupe ; une étiquette par pièce nommée, jamais deux l'une sur l'autre ni sur le sujet ; les rayons X ne durent qu'une ou deux phrases, puis retour au plein (`STAGED`).

**Les chiffres géants (`keyFigure`, `@kit/blocks.js`)** — le script n'en dit que deux, on n'en invente pas :
1. `tenk` (principe:dix, 33,04) : `value: 10000, prefix: "+ de ", unit: "fois par seconde", kicker: "Le courant oscille", tone: "veille"`, `at` 32,9, `hideAt` 34,4 au plus tard (avant « Mais »). Source : Wikipédia « Induction loop » (10 à 200 kHz selon le modèle), dit en plancher. Plan dessous : `VIEW.section`, les impulsions qui vont et viennent dans le fil, cadré y 800–1160.
2. `tozero` (zero:Zéro, 47,48) : `value: 0, count: 0, kicker: "Chrono", tone: "signal"`, `at` 47,4, `hideAt` 48,9. C'est le chrono de l'en-tête remis à zéro (`wait` 0). Plan dessous : le carrefour désert, le cycliste qui entre.

**Repères (`cues`)** : choc 1,96 · chance 3,76 · cuivre 4,96 · velo1 7,56 · plante 15,42 · regarde 16,18 · decoupe 18,34 · tobench 19,32 · explode 20,32 · saignee 21,84 · ring 23,81 · cabinet 25,95 · heartw 28,04 · detecteur 28,80 · tenk 33,04 · champ 36,41 · inductance 36,73 · rise 38,68 · guette 39,84 · controleur 41,80 · green1 43,16 · depend 46,76 · tozero 47,36 · velo2 50,84 · onrect 53,24 · fremit 55,20 · tient 59,00 · derriere 60,56 · trigger 61,67 · green2 63,04 · toverdict 64,30 · verdict 66,30 · metalw 68,74 · tocta 69,70 · reponseA 77,39 · reponseB 78,19 · toloop 87,95 · rewind 88,35.

**L'en-tête** (`main.js`, ne pas le refaire) : l'horloge est `wait` (mm:ss, le temps arrêté au rouge : signal tant qu'il tourne au rouge, veille au vert, encre à 0) ; « Détecteur » lit `sense` (« rien » sous 1, « présence » dès 1). Chaque acte pilote `wait` et `sense` avec ce qu'il montre.

## acte1.js

01 MENACE, de 0 à `tobench` (19,32). Entrée : `FIRST`, `POSE0`. Un seul grand mouvement par phrase, coupes posées 0,1 s avant leur phrase.

| Instant | Voix | Plan (pose) et ce qui se passe | Part du cadre |
| --- | --- | --- | --- |
| 0 → 1,2 | « Tu arrives : » | `POSE0` (la roue avant droite et l'aile au tiers gauche, la tête rouge à droite) : la voiture roule lentement (`drive` 2,2 → 1,6), le rectangle s'allume veille sous le pneu à travers l'enrobé (`dig` 0,6, `loop` 1), `sense` 1,15 (« présence »). Caméra : léger travelling qui suit la roue (`glide`, à vérifier 0,3 et 0,7 s) | roue + aile ≥ 40 % de la largeur ; tête en haut à droite |
| 1,2 → 2,6 | « ton feu passe au *vert*. » | sur « vert » (1,96) `go` 1, `mood` 0, `D.punch` ; le halo vert inonde le capot et le bitume | idem |
| 2,6 → 4,2 | « La nuit, ce n'est pas la chance. » | la voiture repart (`drive` → −0,6 sur « chance », 3,76 : la roue passe la ligne au vert, sans freiner) ; caméra qui se laisse dépasser | voiture 50 % |
| 4,5 → 7,2 | « Un fil de cuivre sous l'asphalte a senti ta +voiture+. » | coupe `VIEW.under` (4,48) : sous la roue, `dig` 1, `place` 0,4, le fil dans sa saignée allumé, la voiture au-dessus (son plancher) ; étiquette `chip-cuivre` sur « cuivre » (4,96) | plaque et roue 60 % |
| 7,2 → 10,2 | « Mais à vélo, pourquoi peut-il t'oublier au *rouge* ? » | coupe sur « Mais » (7,2) : le même carrefour, toi à vélo seul à la ligne (`VIEW.bikeBack`, `bike` 1, `ride` 0,6, `foot` 1, `car` 0), la tête rouge au-dessus, `go` 0, `mood` 1, `loop` 0, `sense` 0,12 (« rien »), `wait` qui tourne | cycliste 45 % |
| 10,2 → 13,5 | « Carrefour vide : tout était au rouge… pour personne. » | coupe `VIEW.junction` (10,2) : tout le carrefour désert, les quatre têtes rouges, lente descente ; `wait` 0, personne | carrefour plein cadre |
| 13,5 → 16,1 | « Donc si rien ne te sent, tu restes *planté* là. » | coupe `VIEW.waiting` (13,45) : ta voiture arrêtée **avant** le rectangle (`drive` `STORY.wait` 3,3, `brake` 1) : ses roues ne sont pas dessus, rien ne la sent (`sense` 0, « rien ») ; `wait` court de 0 à 9 s jusqu'à 19,3 ; `D.punch` sur « planté » | voiture 45 % |
| 16,1 → 19,3 | « Regarde la route avant ton feu : un rectangle +découpé+. » | la caméra descend au ras de l'enrobé (`VIEW.rect`, mouvement continu ou coupe à 16,1) : tes phares éclairent le rectangle et son joint noir, seul en lumière ; `chip-rect` sur « rectangle » (17,78) | rectangle 60 % |

Sortie (à `tobench`) : l'acte 2 coupe sur `VIEW.plug` avec `BENCHED` ; il ne reprend rien de l'acte 1. `wait` reste où il est (≈ 9).

## acte2.js

02 AUTOPSIE (1/2), de `tobench` (19,32) à `principe` −0,1 (29,91). L'ouverture et l'éclaté : **le plan le plus soigné du film**.

| Instant | Voix | Plan et ce qui se passe | Part du cadre |
| --- | --- | --- | --- |
| 19,32 → 20,3 | « Alors… » | coupe `VIEW.plug` + `BENCHED` : la plaque entière, pleine, de trois quarts, sur son halo, le lieu noir (`place` 0,12) ; presque immobile | plaque 65 % |
| 20,32 → 21,4 | « on l'ouvre. » | `explode` 0 → 1 sur « l'ouvre » (`power3.out`, ≈ 1,2 s) : cascade mastic → asphalte → fil → queue ; recul lent vers `VIEW.exploded` ; aucune étiquette pendant la cascade | pièces dans 440–1160 |
| 21,4 → 23,4 | « Dans cette saignée, ce fil fait le tour : » | `chip-saignee` sur « saignée » (21,84), puis une lueur veille fait le tour du rectangle dans le fil (`flow` en une passe ou `loop` qui monte en balayage) | |
| 23,7 → 25,1 | « la +boucle+ de détection. » | `chip-boucle` (23,81) ; les couches se reposent lentement autour du fil (`explode` → 0,5) | |
| 25,1 → 27,2 | « Puis il file jusqu'à l'armoire grise du coin. » | coupe `VIEW.route` (25,0, `explode` 0, `dig` 1, `place` 0,5) : `link` 0 → 1 de 25,3 à 26,9, l'impulsion court la queue, la chambre, le fourreau, monte dans l'armoire ; `chip-armoire` sur « l'armoire » (25,95) | couloir + armoire 70 % |
| 27,2 → 28,6 | « Et là… le cœur : » | coupe `VIEW.cabinet` (27,2) : `cab` 0 → 1 (l'armoire passe aux rayons X), le rack plein dedans | armoire 60 % |
| 28,6 → 29,9 | « le +détecteur+. » | glisse vers `VIEW.card` (gros plan, `dof`) : `heart` 1 sur « détecteur » (28,80), `chip-coeur` | carte 50 % |

Sortie : `heart` 1, `cab` 1 ; l'acte 2b coupe sur la coupe de la boucle.

## acte2b.js

02 AUTOPSIE (2/2), de 29,91 à `tozero` (47,36). Le principe montré sur la pièce même, puis le système au repos, et la dernière phrase qui retend.

| Instant | Voix | Plan et ce qui se passe | Part du cadre |
| --- | --- | --- | --- |
| 29,9 → 31,0 | « Pourquoi ça marche ? » | coupe `VIEW.section` (`BENCHED`, `cut` 1, `place` 0,1, `loop` 1) : la plaque en coupe, les deux saignées et le fil en section | coupe 70 % |
| 31,0 → 34,45 | « Dans la boucle, le courant oscille plus de [10 000] fois par seconde. » | `flow` 1 (le courant va et vient), `field` 1 (les anneaux respirent autour des deux côtés) ; **chiffre géant `tenk`** à 32,9, sorti à 34,4 ; la coupe cadrée sous lui | coupe y 800–1160 |
| 34,5 → 36,7 | « Mais le métal de ta voiture perturbe son champ : » | le plancher de ta voiture arrive au-dessus (`car` 1, `xray` 1, `drive` 0,7, `eddyY` 25) ; `sense` 0 → 1,3 de « métal » (34,68) à « champ » (36,41) : les anneaux se tassent, les tourbillons s'allument dans la tôle ; `chip-champ` | |
| 36,7 → 37,9 | « l'+inductance+ baisse, » | `chip-inductance` (36,73) ; les anneaux tassés | |
| 37,9 → 39,2 | « donc la fréquence *monte*. » | la trace (`trace` 1) se resserre ; `D.punch` sur « monte » (38,68) | |
| 39,2 → 40,4 | « Le détecteur guette. » | coupe `VIEW.card` : la carte, sa trace calme (`sense` 0,2), `heart` 1 | carte 50 % |
| 40,4 → 42,4 | « Dès qu'elle monte, il prévient le contrôleur, » | `sense` → 1,2 sur « monte » (40,88) : la trace franchit son seuil (« présence ») ; `notify` 0 → 1 de 41,2 à 41,9 ; `chip-controleur` (41,80) | |
| 42,4 → 45,3 | « qui calcule ton vert : pile pour que tu n'aies pas à t'arrêter. » | coupe `VIEW.approach` (42,35, `STAGED`, `go` 0) : ta voiture arrive (`drive` 9 → 0,5), `tempo` file ; **le feu passe au vert juste avant qu'elle n'arrive** (`go` 1 à ≈ 43,6, sur « vert » 43,16 + 0,4) ; elle ne freine pas | voiture 40 %, tête visible |
| 45,4 → 47,3 | « Sauf que tout ça… dépend du *métal*. » | `xray` 1 puis `metal` 1 sur « métal » (46,76) : seule la caisse de tôle reste allumée ; `D.punch` | |

Sortie (à `tozero`) : l'acte 3 coupe sur le carrefour de nuit avec `STAGED`.

## acte3.js

03 RÉPONSE, de `tozero` (47,36) à `toverdict` (64,30). En coupes, un plan par souffle ; le climax (61,7 → 64) est le plan le plus fort du film.

| Instant | Voix | Plan et ce qui se passe | Part du cadre |
| --- | --- | --- | --- |
| 47,36 → 48,2 | « *Zéro*. » | coupe (`STAGED`, `car` 0, `go` 0, `mood` 1, `wait` 0, `sense` 0) : le carrefour désert, la tête rouge en contre-plongée ; **chiffre géant `tozero`** | tête et rue |
| 48,2 → 49,8 | « Même carrefour, même nuit. » | le cycliste entre dans le cadre en roue libre (`bike` 1, `ride` 6 → …) | |
| 49,85 → 51,3 | « Mais cette fois, tu es à vélo. » | coupe `VIEW.bikeBack` : toi de dos ; `chip-toi` (« À vélo · Toi ») | cycliste 45 % |
| 51,4 → 53,6 | « Tu t'arrêtes au rouge, pile sur le rectangle. » | `ride` → `BIKE.stop` (0,6) sur « t'arrêtes », `foot` 1 ; plan sur le pneu avant pile sur le rectangle (sur « rectangle », 53,24) ; `wait` se met à tourner (signal) | pneu et rectangle 50 % |
| 53,9 → 56,6 | « Sous ta roue, la fréquence frémit… à peine. » | coupe `VIEW.section` (`cut` 1, `dig` 1, `place` 0,15, `bike` 1, `eddyY` 34, `field` 1, `flow` 1) : le vélo fin au-dessus, les anneaux bougent à peine (`sense` 0,15) | coupe + vélo 70 % |
| 56,7 → 59,5 | « Parfois, le détecteur ne dit rien, donc ton rouge *tient*. » | coupe `VIEW.card` : la trace frémit sous le seuil (`chip-seuil`, `chip-rien`) ; puis la tête rouge au-dessus du cycliste, `wait` tourne ; `D.punch` sur « tient » (59,0) | |
| 59,55 → 61,1 | « Puis une voiture arrive derrière. » | coupe `VIEW.both` : des phares derrière toi, `car2` 1, `drive2` 8 → `STORY.car2` (2,3) | vélo + voiture |
| 61,15 → 62,2 | « La fréquence saute. » | **le climax** : coupe `VIEW.section` (61,1) avec la voiture qui roule sur la boucle : `sense` 0,15 → 1,25 sur « saute » (`trigger` 61,67), les anneaux s'écrasent, `chip-presence` ; `D.punch` | le plus grand, le plus mobile |
| 62,2 → 64,0 | « Le feu passe au +vert+, pour vous deux. » | `link` puis coupe sur la tête : `go` 1 sur « vert » (63,04), `mood` 0 ; `VIEW.both` : le vert tombe sur le cycliste et la voiture ; `wait` se fige, veille | tête + vélo + voiture |

Sortie (à `toverdict`) : `go` 1, `bike` 1, `car2` 1 ; `fin.js` coupe.

## fin.js

Chute → dû et commentaire (duel) → like → prochain dossier → boucle, de 64,30 à 89,8.

| Instant | Voix | Plan et ce qui se passe |
| --- | --- | --- |
| 64,3 → 66,6 | « Voilà le secret : ce feu ne te voit *pas*. » | coupe `VIEW.metalView` (`xray` 1, `ghost` 1, `dig` 1, `loop` 1) : vu depuis la boucle, le cycliste et le conducteur en silhouettes de verre ; `retitle` (« Ton feu » : « Te voit » barré sur « pas ») ; `D.verdict` (66,30) |
| 66,7 → 69,3 | « Il ne voit personne. Il sent seulement du +métal+. » | `metal` 1 sur « métal » (68,74) : la caisse énorme, les jantes et la chaîne minuscules ; « Sent le métal » remplace le barré |
| 69,7 → 74,0 | « Alors, pourquoi peut-il t'oublier à vélo ? Souvent, trop peu de métal. » | coupe (`tocta`) : le vélo seul sur la boucle, ses quelques pièces de métal qui brillent faiblement, l'onde presque plate |
| 74,6 → 78,4 | « En +commentaire+ : à ton feu, tu t'arrêtes +sur+ le rectangle… ou juste *avant* ? » | le carrefour, la ligne d'arrêt et le rectangle juste avant elle ; `duelCall` (`from` 74,6, `aAt` `reponseA` 77,39, `bAt` `reponseB` 78,19, `to` `like` −0,4) — **le film ne répond pas** |
| 79,0 → 82,3 | « +Like+ : pour ton pote cycliste, bloqué au *rouge* sans savoir pourquoi. » | `VIEW.like` : un cycliste attend au rouge, pied à terre ; `likeCall` (« … cyclistes ») |
| 82,35 → 87,8 | « +Abonne-toi+ : prochain dossier, tes toilettes donnent sur l'égout… » | `VIEW.sky`, `nextFile` (073, fait : « Tes toilettes donnent sur l'égout. Rien ne les ferme. ») ; plus rien du feu ne revient |
| 87,95 → 89,8 | « Un peu comme quand… » | `D.loop` vers `POSE0` et `FIRST` : la calandre et la roue reviennent dans le cadre, la tête rouge au-dessus |

## La première image : quatre candidates

À tirer sur les décors finis (habillage compris), à 0,04 et 0,5 s, sans en-tête puis avec, à côté de `docs/standard/064-planche.jpg`. Notes sur bouchons (planches `.cache/planches/072/architecte/p1–p3.jpg`) ; « éclairé » mesuré sur des volumes gris éclairés en nuit sommaire.

| | Pose | Événement | Basse | Menace derrière | Forme reconnue ≥ 40 % | Système visible | Bouge par son sujet | Éclairé (bouchons) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **a** `hook` (POSE0) | roue avant droite et aile au tiers gauche, tête rouge à droite | ✓ roule sur le rectangle | ✓ | ✓ la tête rouge au-dessus | ~ 35 % (à rapprocher) | ✓ fil vert sous le pneu | ✓ | 14 % ✗ — à faire passer par `LAMPS[0]` et les phares |
| **b** `grille` | la face de ta voiture de trois quarts avant, au ras du pare-chocs | ✓ | ✓ | ✗ (la lentille hors champ, seulement sa lumière) | ✓ 60 % | ✓ | ✓ | **34 %** ✓, sujet plein sur son halo |
| **c** `chase` | derrière et au-dessus, la voiture roule vers la tête rouge et le carrefour vide | ✓ | ✗ (haute) | ✓ | ✓ | ✓ | ✓ | **45 %** ✓, sujet plein |
| **d** `tyre` | au pied du pneu, le pneu énorme à gauche, la tête rouge haut à droite | ✓ | ✓✓ | ✓ | ✓ (pneu + aile) | ✓ | ✓ | 21 % ✗ — même remède que a |

Poses prêtes pour `essais.json` (`"at": 0.04`, `state` vide : `FIRST`) :
- a : `{ "tx": 130, "ty": 150, "tz": 100, "d": 555, "az": 2, "el": -13.3, "fov": 50, "shift": 40, "side": 0, "roll": 0, "drift": 0, "dof": 0 }`
- b : `{ "tx": 40, "ty": 55, "tz": 250, "d": 349, "az": -147, "el": -6.6, "fov": 38, "shift": 60, "side": 0, "roll": 0, "drift": 0, "dof": 0 }`
- c : `{ "tx": 60, "ty": 60, "tz": -40, "d": 1214, "az": -16, "el": 12.8, "fov": 34, "shift": 40, "side": 0, "roll": 0, "drift": 0, "dof": 0 }`
- d : `{ "tx": 110, "ty": 160, "tz": 60, "d": 438, "az": 2, "el": -20.3, "fov": 60, "shift": 30, "side": 0, "roll": 0, "drift": 0, "dof": 0 }`

Le choix de l'architecte, à confirmer sur la planche : **a** si la lumière la fait passer au-dessus de 25 % (elle seule coche les six points et colle à l'accroche « ton feu passe au vert » : on voit la tête et la roue dans le même cadre) ; sinon **b**, avec la lentille rouge ramenée dans le champ (caméra plus à droite, la tête du mât au-dessus du capot).
