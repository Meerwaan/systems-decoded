# 067 · Freinage d'urgence — le plan des actes

Voix enregistrée (89,6 s, accroche en énigme). Tous les instants ci-dessous sont lus sur `npm run script -- 067` (mot à mot) ; dans le code, **un repère, jamais une seconde en dur**. Contrat : `src/world.js` (`FIRST`, `POSE0`, `VIEW`, `STAGED`, `HOME`, `aim()`, `onCar()`), `src/plan.js`. Les poses de `VIEW` sont réglées sur **bouchons** : partez de celles des journaux des décors (`docs/journal/067-rue.md`, `067-voiture.md`, `067-systeme.md`).

## Pour tous les actes

- **La barre est le 064** (`docs/standard-064.md`) : le héros est ta voiture, pleine et peinte, sous le soleil bas, dans une vraie rue. Les rayons X ne viennent que pour voir dedans (l'habitacle, à travers les voitures garées), le temps d'une ou deux phrases, puis on revient au plein. Un élément lumineux par plan.
- **À l'écran : « PIÉTON », jamais « ENFANT »** (étiquettes, panneaux, titres : la caméra ne connaît pas l'âge). La voix dit « enfant » ; l'image ne l'écrit pas. Le titre barré dit « Elle voit » → « Elle calcule ».
- **Rien de vert ne touche le piéton tant qu'il est caché dans l'intervalle** (`kidX` > 160) : les capteurs ne voient pas à travers les voitures garées. « Elle, si » (scène) allume les capteurs, pas un faisceau sur l'enfant.
- **La bande de 19 m** est la distance au minimum exigé : jamais « la distance où elle s'arrête ». La voiture s'arrête à 3 m de la ligne (`STORY.stopAt`) ; aucun chiffre ne mesure cet arrêt.
- **L'en-tête** (`main.js`) : l'horloge est le temps avant le choc (`ttc`, s) — « —,— s » tant qu'il n'y a pas de cible (`ttc` −1), puis `drive / 13,9` qui décompte dès que le piéton est sorti, **gelé à 1,3 s au déclenchement** ; signal tant que la voiture avance, veille arrêtée. Le second compteur, « Vitesse », lit `kmh`. Écrivez `ttc` et `kmh` sur la voix.
- **Le titre-choc** (`hookTitle` « Freinage auto / pile *sans toi* ») tient la zone haute jusqu'à la fin de l'accroche (≈ 4 s) : aucun chiffre géant, aucune étiquette en zone haute avant.
- **La grille (0 → 25 s)** : ça bouge dès l'image 1 par le sujet (la voiture plonge, la gerbe, le ballon) ; un changement toutes les 2 à 3 s ; aucune plage lente de 2 s ; un `D.punch` par phrase au plus, jamais sur une coupe ni à moins d'une seconde d'un autre : `accroche:pile` (0,76), `scene:enfant` (14,98), `reponse:pile` (61,57) ; `D.captionStyle({ hit: 0.25 })` une fois (acte 1).
- **« Alors… on l'ouvre. »** seul dans son plan (20,35 → 21,55), sur la face avant pleine (`VIEW.front`, état `HOME`), sans coupe ; **l'éclaté s'ouvre sur « on »** (21,19, repère `explode`) ; quasi-silence autour (déjà dans `sfx`).
- **La boucle** : la dernière image est la première. `fin.js` redescend du ciel (`VIEW.sky`) vers `POSE0` avec l'état `FIRST` (`D.loop`) ; tirez 0,04 s et 89,5 s côte à côte.
- **Les chiffres géants** (`keyFigure`, trois, tableau plus bas) : seuls en zone haute, sortis avant la coupe, le sujet cadré dessous (y 800 → 1160).
- **Anti-parasites** : une coupe se pose 0,1 à 0,15 s avant sa phrase ; plus d'un quart de tour en une seconde est une coupe ; ce que la caméra frôle est invisible (une voiture garée qui passe devant l'objectif : `parked` ou la pose) ; le soleil ne blanchit jamais le cadre (le halo derrière la voiture, pas sur l'objectif) ; la pluie ne se colle pas à l'objectif.
- Étiquettes XL déjà dans `index.html` (cachées, `D.chip`) : `chip-neuves` (Voitures neuves / Depuis juillet), `chip-radar`, `chip-camera`, `chip-coeur` (Le cœur / Calculateur), `chip-freins`, `chip-distance`, `chip-vitesse`, `chip-temps` (Temps / Avant le choc), `chip-arret` (Pour t'arrêter / Freinage), `chip-dabord` (D'abord / Toi), `chip-pied` (Ton pied / Immobile), `chip-pieton` (Caméra / Piéton), `chip-trop` (Trop court), `chip-alerte`. Un ou deux mots, jamais l'une sur l'autre.

## acte1.js

01 MENACE, de 0 à 20,35 (`ouvre`). Part de `POSE0` et `FIRST`, sans coupe. Couture de sortie : à 20,35 la caméra est sur `VIEW.front`, état `HOME` (voiture arrêtée à `drive` 3, entière, pleine, personne autour, `radar` et `eye` allumés) ; l'acte 2 reprend cette pose à l'identique.

| Instant | Voix | Plan (part du cadre tenue par le sujet) |
| --- | --- | --- |
| 0 → 1,30 | « Ta voiture *pile*. » | `POSE0` : la voiture plonge (`drive` 6 → 3,2, `kmh` 30 → 0, arrêt sur « pile » 0,76 + 0,3), gerbe, feux stop, le ballon traverse le premier plan, le piéton au bord du cadre ; `D.punch` 0,76. Voiture 60 % de la largeur. |
| 1,32 → 2,50 | « +Sans toi+. » | Même mouvement qui monte vers l'habitacle : `xray` 0 → 1 sur « Sans » (0,4 s), le pied loin de la pédale, étriers serrés. Habitacle 50 %. Retour au plein avant la coupe. |
| 2,55 → 3,96 | « Et elle ne sait *pas* que c'est un enfant. » | Coupe à 2,48 dans `VIEW.camView` (voiture à 3 m, `seen` 1) : la silhouette sans visage ; `box` 0 → 1 sur « enfant » (3,72), **sans étiquette** (on ne dit pas encore piéton). Silhouette 30 % de la hauteur. |
| 4,40 → 7,30 | « Depuis juillet, toute voiture +neuve+ doit en être capable. » | Coupe à 4,38 dans `VIEW.fleet` : on s'élève au-dessus de la rue ; `fleet` 0 → 1 sur « neuve » (5,80) : les voitures garées allument leurs capteurs ; `chip-neuves` à 4,68 → 7,2. La rue 80 %. |
| 7,28 → 10,20 | « Comment sait-elle que c'est quelqu'un… pas un *sac* ? » | Coupe à 7,28 dans `VIEW.shapes` : une forme dans l'ombre de l'intervalle (`kid` 1, `kidStep` 0, `kidX` 250), le sac (`bag` 1) sur la chaussée, face à face ; lente orbite. Les deux formes 40 %. |
| 10,22 → 12,00 | « Rue mouillée, à [50]. » | Coupe à 10,22 dans `VIEW.bonnet` : au-dessus du capot, la rue file vers le soleil (`drive` 40 → 26 sur la scène, `kmh` 50, `ttc` −1, `xray` 0, `bag` 0, `kid` 0 caché) ; chiffre géant 50 (tableau). Rue 100 %, l'intervalle au centre. |
| 12,06 → 14,10 | « Un ballon roule entre deux voitures garées. » | Même plan, on resserre (fov) sur l'intervalle : le ballon sort (`ballX` 240 → 100). Intervalle 30 %. |
| 14,21 → 15,90 | « Derrière lui, un *enfant* court. » | `parkedXray` 0 → 1 sur « Derrière » : à travers les voitures garées, le ciré signal qui court derrière (`kid` 1, `kidX` 340 → 300) ; `D.punch` 14,98. Aucun vert sur lui. |
| 15,86 → 17,50 | « Toi, tu n'as rien vu… » | Coupe à 15,86 dans `VIEW.cabin` (`xray` 1, `parkedXray` 0) : toi, le regard sur la planche de bord, le pied immobile. Habitacle 50 %. |
| 17,58 → 18,70 | « Elle, +si+. » | `radar` et `eye` 0 → 1 sur « si » (18,22) : deux points veille, la calandre et le haut du pare-brise dans le même cadre (recul vers l'avant). |
| 18,70 → 20,35 | « Trouve ce qui l'a vu. » | Coupe à 18,70 dans `VIEW.front`, état `HOME` (`xray` 0 : on revient au plein), lente approche ; c'est elle qu'on ouvre. Voiture 70 %. |

## acte2.js

02 AUTOPSIE, de 20,35 (`ouvre`) à 31,90 (`principe` − 0,12). Entrée : `VIEW.front`, `HOME` (la coupe du squelette est invisible : même pose). Sortie : l'acte 2b coupe à 31,90 vers `VIEW.top`.

| Instant | Voix | Plan |
| --- | --- | --- |
| 20,35 → 21,19 | « Alors… » | `VIEW.front`, presque immobile (dérive), la voiture pleine sur le halo. 70 %. |
| 21,19 → 22,50 | « on l'ouvre. » | `explode` 0 → 1 sur « on » (1,2 s, `power2.out`) : bouclier en avant, capot levé, radar, caméra, calculateur, bloc qui sortent ; `wires` 0 → 1 ; recul vers `VIEW.exploded`. L'éclaté 85 %. |
| 22,56 → 25,70 | « Dans ta calandre, un radar : la distance, la vitesse. » | Vers `VIEW.radar` (gros plan, `dof`) : `chip-radar` sur « radar » (23,45) ; `beam` 0 → 1 ; `chip-distance` (24,25) et `chip-vitesse` (24,97) de part et d'autre de l'éventail. Radar 35 %. |
| 25,85 → 28,90 | « Derrière le pare-brise, une caméra : elle trie ce qu'elle voit. » | On remonte le capot jusqu'à `VIEW.eye` : `chip-camera` sur « caméra » (27,05), `cone` 0 → 1 ; sur « trie » (27,97) le cône balaie. Caméra 30 %. |
| 29,01 → 31,90 | « Au milieu… le cœur : un +calculateur+. » | `flow` 0 → 1 : les impulsions convergent ; vers `VIEW.ecu` : `ecu` 0 → 1 sur « cœur » (29,93), seul sur son halo ; `chip-coeur` sur « calculateur » (30,73) ; le fil vers le bloc reste éteint (`cmd` 0), `chip-freins` sur le bloc à 31,2. Calculateur 30 %. **Couverture** : `eclate:calculateur` (déjà dans `episode.json → cover`, pose à recaler, `el` ≥ 28). |

## acte2b.js

02 AUTOPSIE (suite), de 31,90 à 47,69 (`tozero`). Entrée : coupe à 31,90 sur `VIEW.top` (état du squelette : `explode` 0, voiture à 30 m, piéton immobile sur la ligne, `ttc` −1). Sortie : à 47,69 l'acte 3 coupe vers `VIEW.gapLow`.

| Instant | Voix | Plan |
| --- | --- | --- |
| 31,90 → 33,00 | « Pourquoi ça marche ? » | `VIEW.top` : la rue vue de haut, ta voiture, la silhouette au bout de la voie ; lente descente. La voie 70 %. |
| 33,08 → 37,10 | « Le calculateur divise la distance par ta vitesse : le +temps+ avant le choc. » | `dist` 0 → 1 sur « distance » (34,29) + `chip-distance` ; `chip-vitesse` sur « vitesse » (35,17) à la voiture ; sur « temps » (35,97) l'horloge passe de « —,— » à `drive/13,9` et décompte (`drive` 30 → 27, `kmh` 50), `chip-temps`. |
| 37,21 → 39,20 | « Il le compare à ce qu'il faut pour t'arrêter : » | `band` 0 → 1 sur « compare » (37,41 → 38,6) depuis le pare-chocs ; `chip-arret` sur « t'arrêter » (38,49). Bande et distance côte à côte, la bande plus courte, tout vert. |
| 39,22 → 41,36 | « à [50], environ [19] mètres. » | Chiffre géant 19 (tableau), sorti à 41,36 ; la voiture plus petite sous lui (y > 800). |
| 41,36 → 43,70 | « Dès [20] kilomètres-heure, elle guette les piétons. » | Coupe à 41,36 sur `VIEW.chase` (3/4 arrière haut, la voiture roule sous la pluie) : chiffre géant 20 ; `kmh` 20 → 50 (jamais 60 : la voix ne le dit pas) ; `beam` et `cone` calmes qui balaient. Voiture 50 %. |
| 43,77 → 45,95 | « Elle n'agit que si toi, tu ne réagis pas. » | `xray` 0 → 1 : l'habitacle, toi, le pied au-dessus des pédales ; `chip-dabord` sur « toi » (44,61). |
| 45,97 → 47,69 | « Et ton pied… n'a pas *bougé*. » | Coupe à 45,97 sur `VIEW.pedal` (gros plan) : `pedalMark` 0 → 1 sur « bougé » (47,17) ; `chip-pied` (signal). Plancher et pédale 50 %. |

## acte3.js

03 RÉPONSE, de 47,69 (`tozero`) à 62,34 (`toverdict`). Coupes, un plan par souffle. Entrée : coupe à 47,69 sur `VIEW.gapLow` (la vue de l'accroche : la boucle se prépare), `STAGED` + `drive` 30, `kmh` 50, `ttc` −1, piéton caché (`kidX` 330), ballon dans l'intervalle. Sortie : à 62,34 la chute coupe dans l'œil de la caméra ; à 61,9 la voiture est arrêtée (`drive` 3, `kmh` 0), `mood` 0.

| Instant | Voix | Plan |
| --- | --- | --- |
| 47,69 → 48,80 | « Le ballon passe. » | `VIEW.gapLow` : le ballon traverse devant la calandre (`ballX` 240 → −150), la voiture approche (`drive` 30 → 25), la gerbe. Voiture 35 % (elle grandit). |
| 48,90 → 50,50 | « L'enfant sort d'entre les voitures. » | Sur « sort » (49,33, repère `dehors`) le ciré jaillit de l'intervalle (`kidX` 330 → 165, `kidStep` 1) ; dès 160, `ttc` = `drive/13,9` (≈ 1,7 s) et décompte. |
| 50,57 → 51,30 | « Il court. » | Le piéton entre dans la voie (`kidX` 165 → 135) ; même plan ou une coupe courte basse derrière lui. |
| 51,30 → 52,70 | « Droit devant ton *capot*. » | Coupe à 51,25 sur `VIEW.profile` à `drive` ≈ 21 : le capot qui arrive, le piéton devant ; un éclair `xray` sur le pied immobile (0,5 s) puis plein. |
| 52,68 → 54,40 | « Le radar : ça traverse. » | Coupe 52,68 : bas derrière la calandre (pose voisine de `VIEW.radar` en roulant, `drive` 20) : `beam` 1, `lock` 0 → 1 sur « traverse » (53,73) — le trait suit l'écho, il ne reconnaît rien. |
| 54,41 → 55,95 | « La caméra : un *piéton*. » | Coupe 54,41 dans l'œil (`VIEW.camView` recalé sur `drive` 19) : `box` 1 sur « piéton » (55,45), `chip-pieton` « PIÉTON ». |
| 55,93 → 57,80 | « Le calculateur : trop court. » | Coupe 55,93 sur une vue haute (`VIEW.top` resserrée sur l'avant) : `band` 1 et `dist` 1, la bande dépasse la distance sur « court » (57,29) : `tooShort` 1, `chip-trop` ; l'horloge atteint 1,3. |
| 57,77 → 58,55 | « Une alerte. » | Coupe 57,77 sur `VIEW.dash` : `warn` 1 sur « alerte » (58,01, repère `alert`), `chip-alerte`. |
| 58,49 → 59,50 | « Les freins serrent. » | Coupe 58,49 sur `VIEW.brakes` : `cmd` 1 puis `fluid` 0 → 1 (0,3 s) sur `trigger` (58,92), `clamp` 1, `lamps` 1 ; `ttc` gelé 1,3. |
| 59,49 → 60,30 | « Sans ton pied. » | Coupe 59,49 sur `VIEW.pedal` : le pied n'a pas bougé, `pedalMark` 1. |
| 60,25 → 62,34 | « Et ta voiture… +pile+. » | Coupe 60,25 sur `VIEW.wideLow` : **le plan le plus fort du film** — bas, large, la caméra encaisse (`jolt`) ; la voiture plonge (`dive` 1) et s'arrête à `drive` 3 sur « pile » (61,57, repère `halt`), rebond ; le piéton revenu vers le trottoir (`kidX` → 330), le ballon qui roule encore ; `mood` 0 sur « pile », pas avant ; `D.punch` 61,57. Voiture 70 %. |

## fin.js

De 62,34 (`toverdict`) à 89,6. L'ordre : chute → commentaire → like → abonnement et prochain dossier → boucle.

| Instant | Voix | Plan |
| --- | --- | --- |
| 62,34 → 65,00 | « Voilà son secret : elle ne sait *pas* que c'est un enfant. » | Coupe dans l'œil (`VIEW.camView`, `seen` 1, `box` 1, `chip-pieton` « PIÉTON ») : sans visage, sans âge. `retitle` (« Son secret » : « Elle voit » barré sur « pas » 64,03, `D.verdict`) — l'étiquette sort avant le titre. |
| 65,00 → 67,70 | « Elle calcule qu'il ne te reste plus assez de +temps+. » | Coupe 64,96 sur `VIEW.top` : la bande (signal) et la distance superposées, la bande la plus longue ; « Elle calcule » sur « calcule » (65,31) ; l'horloge gelée à 1,3. |
| 67,71 → 73,30 | « Alors, quelqu'un… ou un sac ? Sa caméra compare cette forme à celles qu'elle a apprises : +piéton+. » | Coupe 67,71 dans l'œil : le piéton et le sac côte à côte (`bag` 1, `boxBag` 1), `learned` 0 → 1 sur « apprises » (71,94) ; `box` 1 et `chip-pieton` sur « piéton » (72,68) ; le sac, aucune étiquette. |
| 73,30 → 78,80 | « En +commentaire+ : dans le menu de ta voiture, l'aide au freinage d'urgence… activée, ou *coupée* ? » | Coupe 73,30 sur `VIEW.dash` (`screen` 1, `toggle` 1) : `duelCall` « Activée » (veille, 77,22) / « Coupée » (signal, 77,91) — jamais de réponse à la place du spectateur ; orbite lente. |
| 78,93 → 81,70 | « +Like+ : pour ton ami qui la coupe à chaque *démarrage*. » | Même cadre : `toggle` 1 → 0 sur « coupe » (80,49), `warn` 1 ; sur « démarrage » (80,97) l'écran s'éteint et se rallume : `toggle` 1, `warn` 0, `radar` / `eye` repassent veille. `likeCall`. |
| 81,75 → 87,79 | « +Abonne-toi+ : prochain dossier… ton *Rafale*. » | Coupe 81,75 : on s'élève au-dessus de la rue vers le ciel (`VIEW.sky`) ; `nextFile` (068, le fait « Un tuyau de 27 mètres attend ton Rafale. ») ; plus rien du sujet ne revient. |
| 87,79 → 89,6 | « En bas, sous la pluie… » | `D.loop` : de `VIEW.sky` on redescend vers `POSE0`, état `FIRST` ; dernière image = première. |

## Les chiffres géants (`keyFigure`)

| Repère | Valeur | Unité | `kicker` | Ton | Plan dessous | Source |
| --- | --- | --- | --- | --- | --- | --- |
| `scene:50` (11,26 ; poser à 11,1, sortir à 12,0) | 50 | kilomètres-heure | Rue mouillée | signal | `VIEW.bonnet`, la rue sous lui | scénario Euro NCAP CPNCO (10 à 60 km/h), `sources` |
| `principe:19` (40,45 ; poser à 40,3, sortir à 41,36) | 19 | mètres | Pour t'arrêter, à 50 | veille | `VIEW.top`, la bande sous lui | R152 5.2.2.2 (5,0 m/s²) + v²/2a, `sources` |
| `repos:20` (41,65 ; poser à 41,5, sortir à 43,6) | 20 | kilomètres-heure | Elle guette dès | veille | `VIEW.chase` | R152 5.2.2.3, `sources` |

## La première image : quatre candidates

Fichier prêt : `.cache/planches/067/architecte/essais-premiere-image.json` (état = `FIRST` + ce qui est dit). À tirer **sur le vrai décor, après l'habillage**, à côté de `docs/standard/064-planche.jpg` : `npm run look -- 067 --file .cache/planches/067/architecte/essais-premiere-image.json --out .cache/planches/067/premiere-image.jpg --cols 4`. Sur bouchons, (a) et (b) blanchissaient au soleil (disque trop fort : à régler dans `rue.js`), (d) a été recadrée sans être revue.

| | Événement | Basse | Menace derrière | Forme 40 % | Système visible | Bouge par le sujet | Éclairé (bouchon) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **a** entre deux voitures (`POSE0`) | ✓ plongée, gerbe, ballon | ✓ 48 cm | ~ le ciré au bord, le soleil derrière | ✓ face avant ≈ 60 % | ✓ radar dans la calandre | ✓ | 72 % — sujet plein sur son halo |
| **b** de dos, le piéton | ✓ | ✓ 80 cm | ✓ la voiture fonce sur le ciré | ✓ | ~ petit | ✓ | 59 % |
| **c** profil, la plongée du nez | ✓ nez au plus bas, gerbe | ✓ 42 cm | ~ le piéton devant le nez | ✓ flanc ≈ 70 % | ✓ radar, caméra | ✓ | 92 % — sujet plein, éclairé de face |
| **d** plongée sur le piéton | ✓ | ✗ haute | ✓ | ~ | ~ | ✓ | 94 % |

Poses (prêtes à coller ; `drift` 0, `dof` 0) :

```json
[
 { "at": 0.04, "label": "a entre deux voitures", "pose": { "tx": 0, "ty": 72, "tz": 640, "d": 693, "az": 164, "el": -2, "fov": 36, "shift": 60, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": {} },
 { "at": 0.04, "label": "b de dos, le piéton", "pose": { "tx": 40, "ty": 62, "tz": 640, "d": 966, "az": 173, "el": 1.1, "fov": 34, "shift": 40, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": { "kidX": 30, "kidZ": -60, "kidYaw": 90, "kidStep": 0.3 } },
 { "at": 0.04, "label": "c profil, la plongée du nez", "pose": { "tx": 0, "ty": 62, "tz": 780, "d": 788, "az": -147, "el": -1.5, "fov": 34, "shift": 60, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": {} },
 { "at": 0.04, "label": "d plongée sur le piéton", "pose": { "tx": 20, "ty": 70, "tz": 700, "d": 1123, "az": 165, "el": 18.2, "fov": 34, "shift": 40, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": {} }
]
```

Mon choix sur bouchons : **(a)** (le point de vue de l'enfant, jamais vu, la voiture qui pile sur nous, contre-jour) ; **(c)** en réserve, la plus sûre pour les 25 %. La gagnante va dans `world.js → POSE0` (et `FIRST` si son état diffère) avant le montage.
