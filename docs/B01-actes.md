# B01 · Booster de batterie — les actes

Voix réelle, 95,2 s. Les instants ci-dessous viennent de `npm run script -- B01` (table mot à mot) : **une phrase peut encore être reprise**, donc dans le code, **jamais un instant en dur** — seulement les repères d'`episode.json → cues` ou des `beat:mot` (`D.times`). Contrat : `src/plan.js`, `src/world.js` (`FIRST`, `VIEW`, `STAGED`, `BENCHED`), décors `docs/B01-decors.md`. Toutes les poses de `VIEW` sont **provisoires** (réglées sur bouchons) : prends celles des journaux des décors (`docs/journal/B01-*.md`) quand elles existent.

## Le haut commun (à lire par chaque acte)

- **La barre** : `docs/standard-064.md`. Un héros plein et peint (le booster, la voiture), le soleil bas en contre-jour, un vrai lieu (rue givrée à l'aube). Les rayons X (`skin` 0) seulement pour voir le démarreur et la couronne, une ou deux phrases, puis retour au plein.
- **Titre-choc** (`hookTitle` : « Batterie *morte* / mais pas vide ») : posé par le kit dès l'image 1, parti à la fin de l'accroche (3,0 s). **Zone haute libre** jusque-là : aucune étiquette, aucun chiffre.
- **La grille 0 → 25 s** (`docs/recette-actes.md`) : l'image bouge dès l'image 1 **par son sujet** (le givre qui gagne, l'haleine qui traverse, le voyant qui clignote) ; puis un changement toutes les 2 à 3 s (geste, coupe, étiquette) — aucune plage lente de 2 s. Le plan d'`acte1.js` en donne un toutes les 1 à 3 s.
- **Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe ni à moins d'1 s d'un autre) : `choc` (« morte », 0,84) · `voiture` (promesse, 5,36) · `clic` (13,30) · « où » (`scene:où`, 17,99, pas de coupe dessus) · `effondre` (40,28) · `trigger` (« prend », 63,84 : `jolt` plutôt que punch) · `verdict` (« pas », 68,58) · `rien` (83,26, le duel). `D.captionStyle({ hit: 0.25 })` une fois (acte1).
- **« Alors… on l'ouvre. »** (18,94 → 20,08) : seule dans son plan. Sur « Alors… » le booster entier, plein, de trois quarts, sur l'aile, dans le soleil, presque immobile ; **la première pièce décolle sur « l'ouvre »** (repère `explode`, 19,76), en cascade le long du grand axe (`explode` 0 → 1 en ≈ 1,2 s, `power3.out` ; la cascade est dans `model.js`), la caméra recule lentement (`sine.inOut`) de `VIEW.open` à `VIEW.exploded`. Planche dédiée de 8 instants, `explode` −0,3 s → +2,5 s, comparée au 064 avant le brouillon. Quasi-silence (`aspiration` puis `hush` déjà dans `sfx`).
- **Les couleurs** : `signal` = la menace (batterie morte, filet rouge, voyant, LED rouge, retour qui bute, courant qui cale) ; `veille` = le système vivant (cellules, flot du booster, LED verte, porte ouverte, pinces vivantes, filet de l'alternateur) ; `mood` franc, 0 ou 1, jamais tenu entre deux.
- **L'en-tête** (`main.js`) : le compte à rebours `clock` jusqu'au second tour de clé (« Zéro », 53,72 = T 0) ; il court en temps réel dans l'acte 1, **s'arrête** de « Alors… » à la fin du principe, file pendant le repos (−56 → −2), 0 sur « Zéro », puis compte. Second compteur : `volts` (« Ta batterie ≈ 12,4 V ») : **trois valeurs sourcées seulement** — 12,4 au repos, 4,2 la plongée, 8 le démarreur qui tourne sans aide ; `volts` ≤ 0 affiche « — » (booster branché : aucune source).
- **Ce qui s'affiche** : étiquettes XL (déjà dans `index.html` : `chip-toi`, `chip-plus`, `chip-mesure`, `chip-porte`, `chip-lithium`, `chip-plomb`, `chip-masse`, `chip-fermee`, `chip-demarreur`, `chip-alternateur`), un ou deux mots ; **une étiquette non utilisée reste visible en haut à gauche** : chaque acte place les siennes (`chip(…)`) ; celles qu'aucun plan ne justifie, l'acte qui les a reçues les retire d'`index.html` et le dit. **Le chiffre géant** : le script n'en dit qu'un (« plus de quatre cents ampères », `acte2.js`) ; n'en invente pas d'autre.
- **Anti-parasites** : la couronne dentée et la courroie qui tournent vite se fondent (le décor le fait au shader : ne force pas `crank` au-delà de ≈ 6 tours par seconde à l'image) ; les tirets des flux avancent d'au plus 1/7 de période par image ; le voyant clignote lentement (deux battements au plus) ; l'haleine et la vapeur ne passent jamais devant l'objectif en un éclair ; ce que la caméra frôle est invisible (`you` 0, `street` 0 hors de leurs plans) ; une coupe se pose 0,1 à 0,15 s **avant** sa phrase ; rien d'un plan ne déborde sur le suivant.
- **La boucle** : la dernière image (« Et un matin de gel… », repère `rewind`, 93,68) est la première : `fin.js` revient sur `POSE0` et rend `FIRST` (givre 0,6, voyant allumé, pince rouge sur le +, jauge 0, `clock` −75, `volts` 12,4) ; `D.commit` prévient dans la console si un nombre n'est pas revenu.
- **Le son** (déjà dans `sfx`, le monteur-son finira) : `B01-demarreur-faible` après « clé » (scène) et après « ne suit pas », `B01-pince-borne` après « plus » et « masse », `B01-alarme-pince` après « l'envers », `B01-cle-contact` après « clé » (zéro), `B01-moteur-prend` après « prend » — tous dans les souffles, bus `fx`. Un geste à l'image tombe là où son son est posé.

## acte1.js

01 MENACE · de 0 à `toopen` (18,82). Entrée : `FIRST`, `POSE0`. Sortie : `VIEW.doubt`, la pince noire suspendue (`doubt` 1), pince rouge mordue, `clock` ≈ −56.

| Instant (repère) | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 0 → 3,0 | « Ta batterie est *morte*. Pourtant, elle n'est pas +vide+. » | La première image retenue (`POSE0`) : poussée lente (`glide`), `frost` 0,6 → 1 sur 3 s (le givre gagne le pare-brise), `breath` 0 → 1 dès 0,05 (l'haleine traverse), `warn` deux battements lents puis éteint (≈ 1,6). `choc` 0,84 : punch. `vide` 2,76 : `charge` 0 → 0,55 (la jauge monte, vert pâle). | batterie ≈ 40 % de la largeur, booster sur l'aile ≈ 15 % |
| 3,53 (`boite` −0,15) | « Et une boîte qui tient dans ta main… » | Coupe `VIEW.held` (`you` 1) : `lift` 0 → 1 de 3,5 à 4,5 (ta main gantée le soulève vers l'objectif) | booster 50–60 %, la voiture floue derrière |
| 4,84 → 5,36 (`voiture`) | « …redémarre ta *voiture*. » | Mise au point qui passe à la voiture entière givrée (recul `shot`, `dof` 0 au bout) ; punch sur « voiture » | voiture ≥ 60 % |
| 6,10 | « Mais alors… il lui manque quoi ? » | Coupe sur la batterie aux rayons X (famille `POSE0`, plus près, `CLOSE`) : jauge à moitié ; `trickle` 0 → 1 de 6,9 à `quoi` (7,40) : le filet rouge sort de la borne + et **cale** | batterie 55 % |
| 8,20 | « Matin de gel, déjà en retard. » | Coupe `VIEW.dash` : le combiné sous le givre, horloge 7:52, voyant allumé (`warn` 1, `dash` 1) ; `clock` court | combiné 50 % |
| 10,9 (`cle` −0,1) | « Tu tournes la clé : » | `key` 0 → 1 (0,3 s), glissement vers `VIEW.key` | clé + main 40 % |
| 11,55 | « le démarreur traîne, » | Coupe `VIEW.starter` (`skin` 0, `pinion` 1) : `crank` +0,8 tour en 1,7 s `sine.out` (il ralentit) ; `volts` 12,4 → 4,2 → 8 | démarreur + couronne 60 % |
| 13,30 (`clic`) | « puis *clic*. » | `crank` s'arrête net, `pinion` 1 → 0 ; punch | — |
| 13,95 | « Plus rien. » | Coupe `VIEW.dash` : `dash` 0, `warn` 0 — tout noir sous le givre ; `volts` 12,4 | — |
| 14,85 | « Pince rouge sur le plus. » | Coupe `VIEW.plus` (`cable` 0 → 1 de 14,9 à 15,7, `clamp` 0 → 1 de 15,75 à `plus` 15,94) ; `chip-plus` | borne + et pince 50 % |
| 16,40 | « Et la noire… pas n'importe *où*. » | Coupe `VIEW.doubt` : `doubt` 0 → 1, la pince noire hésite entre − et l'anneau ; « où » (17,99) : elle s'immobilise ; le booster entier dans le cadre, prêt à s'ouvrir | booster + baie 70 % |

`clock` : −75 → ≈ −56 en `ease: "none"` de 0 à `toopen`. Les coupes 10 → 18 s sont la deuxième accroche : n'en retire pas.

## acte2.js

02 AUTOPSIE · « Alors… on l'ouvre » → fin du principe (`repos` −0,15 ≈ 42,68). Entrée : coupe `toopen` sur `VIEW.open`, `STAGED` + pinces posées (`cable` 1, `clamp` 1, `doubt` 0 : la noire couchée sur l'aile), `charge` 0,55, `mood` 0, `fx/fy/fz` sur le booster, `fs` ≈ 30 ; `clock` figé. Sortie : `VIEW.principle`, `explode` 1, `neck` 1.

| Instant | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 18,82 (`toopen`) | « Alors… | `VIEW.open` : le booster entier sur son aile, dans le soleil, presque immobile (`drift` seul) | booster 60 % |
| 19,76 (`explode`) | …on l'ouvre. » | `explode` 0 → 1 (1,2 s `power3.out`), recul `VIEW.open` → `VIEW.exploded` jusqu'à `eclate` (21,03) | éclaté 80 % |
| 21,03 → 23,0 (`cable`, `mesure`) | « Sur le câble, un boîtier qui mesure ta batterie. » | Glissement vers `VIEW.smart` ; `probe` 0 → 1 sur `mesure` (22,40), `led` 1 ; `chip-mesure` | boîtier 45 % |
| 23,64 → 26,5 (`interrupteur`, `porte`) | « Dans la boîte, un interrupteur électronique : la porte. » | Vers `VIEW.gate` ; la porte fermée (`gate` 0) ; `chip-porte` sur `porte` (26,28) | carte + porte 50 % |
| 26,92 → 29,84 (`coeur`, `lithium`) | « Et au fond… le cœur : des cellules au +lithium+. » | Vers `VIEW.cells` ; `cells` 0 → 1 sur `coeur` (27,96) ; `chip-lithium` sur `lithium` (29,32) | bloc 55 % |
| 30,35 | « Pourquoi ça marche ? » | Coupe `VIEW.principle` : batterie givrée (`frost` 1 sur elle) et bloc lithium côte à côte | les deux 75 % |
| 32,20 (`freine`) → 34,9 (`resistance`) | « Toute batterie freine son propre courant : sa résistance interne. » | `neck` 0 → 1 : les deux goulets apparaissent à la sortie de chaque pack | — |
| 36,29 (`ampere` −0,15) | « Ton démarreur tire plus de 400 ampères. » | **Chiffre géant** (ci-dessous) ; `rush` 0 → 0,5 ; le sujet cadré sous lui (y 800–1160 : `shift` bas) | les deux 70 %, sous le chiffre |
| 37,68 (`froide`) → 40,8 (`effondre`) | « Froide, la tienne freine fort : sa tension *s'effondre*. » | Le chiffre sorti (`hideAt` ≈ 37,5) ; glissement sur le goulet plomb : `rush` 1, les traits signal calent ; `volts` 12,4 → 4,2 sur `effondre` (40,28) ; `chip-plomb` | goulet plomb 50 % |
| 41,20 → 42,36 (`bienmoins`) | « Le +lithium+, bien moins. » | Glissement au goulet lithium : le flot vert passe | goulet lithium 50 % |

`volts` revient à 12,4 avant la coupe du repos (la batterie au repos).

## acte2b.js

02 AUTOPSIE, fin · le repos (≈ 42,68 → `tozero` 53,60). Entrée : coupe sur la baie givrée, famille `VIEW.doubt` (raccord avec la fin de l'acte 1 : la pince noire suspendue, `doubt` 1), `explode` 0 (booster refermé), `cable` 1, `clamp` 1, `charge` 0,55, `mood` 0. Sortie : `VIEW.key`, `led` 1, `gate` 1, `live` 1, `black` 1, `clock` ≈ −2.

| Instant | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 42,68 | « La noire : là où le dit ta notice, | `VIEW.doubt` : la pince noire hésite encore | baie 70 % |
| 44,85 → 46,44 (`masse`) | sinon une masse métallique, loin de la batterie. » | Vers `VIEW.earth` ; `black` 0 → 1, elle mord l'anneau sur `masse` (45,56) ; `chip-masse` ; sur « loin » (46,44) recul qui montre l'écart anneau / batterie | anneau + pince 45 %, puis baie |
| 47,50 (`envers` −0,38) | « Pinces à l'envers ? | Coupe `VIEW.led`, `explode` 0,45 (la coque haute levée : la porte se voit), `swap` 1 ; `led` −1 sur `envers` (47,88) ; `mood` 1 | boîtier + booster 55 % |
| 48,71 → 50,20 (`fermee`) | Sur la plupart, la porte reste fermée. » | La porte reste fermée, une barre signal en travers ; `chip-fermee` (jamais « toujours ») | — |
| 50,75 (`endroit` −0,25) | « À l'endroit, elle s'ouvre. » | Coupe même cadre, `swap` 0 ; `led` 1 sur `endroit` (51,00), `mood` 0 ; `gate` 0 → 1 et `live` 0 → 1 sur `souvre` (51,88) | — |
| 52,60 | « Reste ta *clé*. » | Coupe `VIEW.key` (`explode` 0) : la clé immobile dans le contact, le tableau éteint | clé 40 % |

`clock` : −56 → −2 de 42,68 à `tozero` (`none`).

## acte3.js

03 RÉPONSE · `tozero` (53,60) → `toverdict` (67,45). Le climax est **le plan le plus fort du film** (le plus grand, le plus mobile, le plus éclairé). Entrée : `STAGED` + pinces vivantes (`cable` 1, `clamp` 1, `black` 1, `led` 1, `gate` 1, `live` 1, `cells` 1, `charge` 0,55), `clock` 0. Sortie : moteur qui tourne (`idle` 1), `gate` 0, `back` 1.

| Instant | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 53,60 (`tozero`) | « *Zéro*. | `VIEW.key` serré (`CLOSE`) ; l'horloge de l'en-tête pulse ; `impact-lourd` déjà posé | clé 45 % |
| 54,52 → 55,0 (`tournes`) | Tu tournes la clé. | `key` 0 → 1 | — |
| 55,40 (`reclame` −0,7) | Ton démarreur réclame son courant. | Coupe `VIEW.xray` (`skin` 0) : `pinion` 1, `crank` qui se traîne ; `volts` 4,2 | baie 80 % |
| 57,24 → 58,12 (`suit`) | Ta batterie ne suit pas. » | `trickle` : le filet rouge maigre quitte la batterie, cale ; la jauge baisse à peine | — |
| 58,60 | « Le courant part de la boîte. | Coupe sur le booster refermé, plein, dans le soleil ; `flow` 0 → 0,25 : la tête verte sort de la prise ; `volts` « — » | booster 55 % |
| 60,16 → 61,68 (`longe`, `demarreur`) | Il longe ta batterie, droit au démarreur. | `VIEW.xray` : `flow` 0,25 → 1, arrive au démarreur sur `demarreur` | baie 80 % |
| 62,35 (`tourne` −0,3) | Qui +tourne+. | Coupe `VIEW.starter` : `crank` s'emballe (lent → ≈ 5 tours/s à l'image), pignon engagé ; `chip-demarreur` | démarreur + couronne 65 % |
| 63,0 → 64,25 (`trigger` 63,79) | Le moteur *prend*. | **Sans coupe sur « prend »** : un seul mouvement qui recule du démarreur à travers la voiture (`skin` 0 → 1) jusqu'à l'arrière (`VIEW.exhaust`) ; `idle` 0 → 1 sur `trigger`, `pinion` 0, la vapeur roule dans le soleil ; `jolt` | voiture 70 % |
| 64,30 → 66,88 (`referme`, `revient`) | La porte se referme : rien ne revient dans la boîte. » | Coupe sur le booster `explode` 0,45 : `gate` 1 → 0 sur `referme` (65,08) ; `back` 0 → 1 : la flèche rouge remonte et **bute** sur `revient` (66,16) | booster + porte 55 % |

`clock` : 0 → +9 de 53,72 à `toverdict` ; `mood` 1 de `tozero` à `trigger`, 0 ensuite.

## fin.js

`toverdict` (67,45) → 95,2. Entrée : coupe `VIEW.wide`, moteur qui tourne (`idle` 1), booster débranché sur l'aile (`cable` 0, `clamp` 0, `black` 0), `charge` 0,55. Sortie : `FIRST` / `POSE0` exactement.

| Instant | Voix | Image |
| --- | --- | --- |
| 67,45 (`toverdict`) → 72,70 | « La boîte ne recharge *pas* ta batterie. Quelques secondes, elle prend le +relais+. Ton alternateur fera le reste. » | `VIEW.wide`, orbite lente ; `retitle` (« Recharge » barré sur `verdict` 68,58, « Prend le relais » sur `relais` −0,05) ; la jauge n'a pas bougé ; `charging` 0 → 1 sur `alternateur` (71,66) + `chip-alternateur` (après la sortie du titre) ; `D.verdict` |
| 73,38 (`tocta`) | « Il lui manquait quoi ? Un démarrage coûte quelques watt-heures : ta batterie n'est pas vide. Elle ne peut plus +pousser+. » | Coupe sur la batterie aux rayons X (famille `POSE0`, `CLOSE`) : `charge` 0,55 → 0,52 sur `watt` (une fine tranche) ; sur `pousser` (78,49) `neck` 1 et `rush` 0,6 : le goulet givré étrangle |
| 79,05 | « En +commentaire+ : dans ton coffre, ce soir, de quoi redémarrer… ou *rien* ? » | Coupe `VIEW.boot` : `boot` 0 → 1 sur `coffre` (80,58), `slot` 1 ; `duelCall` — A « De quoi redémarrer » sur `redemarrer` (82,06, veille), B « Rien » sur `rien` (83,26, signal) ; jamais la réponse tapée |
| 84,15 | « +Like+ : pour celui dont la voiture dort dehors, cet *hiver*. » | Coupe `VIEW.street` (`street` 1) : la rue givrée, notre tableau allumé ; `likeCall` |
| 87,60 | « +Abonne-toi+ : prochain dossier, ta *bouilloire*. Elle s'éteint quand l'eau bout… sans aucun +thermomètre+. » | Coupe `SET.NEXT`, `VIEW.kettle` (la cuisine du 071) : `kboil` 0 → 1 jusqu'à « bout » (91,40), `ksnap` 0 → 1 juste après ; `nextFile` (071, « Ta bouilloire ») ; **contraste de l'en-tête sur les carreaux clairs : vérifie `check`, recadre (`shift`) si besoin** |
| 93,39 (`toloop`) | « Et un matin de gel… » | Coupe sur `POSE0` un peu reculé, `FIRST` partout (voyant rallumé, givre qui regagne) ; `D.loop` (`rewind` 93,68) |

## Le chiffre géant

Le script ne dit qu'**un** chiffre : il n'y en aura qu'un (inventer les autres violerait « jamais un chiffre que la voix ne dit pas »). Les autres nombres passent par l'en-tête (`volts`, sourcés).

| Repère | Valeur | Unité | `keyFigure` | Source | Plan dessous |
| --- | --- | --- | --- | --- | --- |
| `ampere` (`principe:400`, 36,44) | 400 | ampères | `{ at: t.ampere - 0.15, hideAt: t.froide - 0.2, value: 400, prefix: "+ de ", unit: "ampères", kicker: "Ton démarreur tire", tone: "signal" }` | PowerStream citant une thèse Ohio State [S] (`sources`) | `VIEW.principle`, les deux packs sous y 800 |

## Les candidates de la première image

Quatre poses, sur bouchons : **à rejuger sur les vrais décors** (`npm run look -- B01 --file .cache/planches/B01/architecte/candidates.json --out .cache/planches/B01/<toi>/c1.jpg --cols 4`, à côté de `docs/standard/064-planche.jpg`). Le fichier tire chaque candidate à 0,04 s et à 0,7 s. Les « éclairé » des bouchons (64 à 97 %) ne valent rien : du gris clair partout. État commun : `{ "frost": 1, "breath": 0.4, "warn": 1, "dash": 1, "cable": 1, "clamp": 1, "dead": 1, "charge": 0, "lift": 0, "skin": 1, "bonnet": 1 }`.

| | Pose | 1 événement | 2 basse | 3 menace derrière | 4 forme 40 % | 5 système là | 6 bouge par le sujet | 25 % éclairé |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A · ras de l'aile** (sujet plein sur son halo) | `{ "tx": -18, "ty": 95.2, "tz": 84, "d": 95, "az": -52, "el": 5, "fov": 40, "shift": 140, "side": 0, "roll": 0, "drift": 0, "dof": 0 }` | ½ (givre, haleine) | ✓ | ✓ batterie morte et pare-brise givré derrière | ½ booster ≈ 48 %, moins iconique | ✓ c'est lui | ½ | probable ✓ (dessus clair au soleil, aile givrée) |
| **B · la baie ouverte** (`POSE0`) | `{ "tx": -30, "ty": 72, "tz": 46, "d": 165, "az": -58, "el": 20, "fov": 40, "shift": 120, "side": 0, "roll": 0, "drift": 0, "dof": 0 }` | ½ (givre, voyant, jauge) | ½ (20° au-dessus) | ✓ | ✓ batterie 40 % | ✓ booster sur l'aile | ½ | **risque** : batterie aux rayons X = traits (3–9 %) ; il faut le capot clair et les ailes au soleil |
| **C · sous le capot** | `{ "tx": -30, "ty": 84, "tz": 40, "d": 125, "az": -84, "el": -8, "fov": 50, "shift": 60, "side": 0, "roll": 0, "drift": 0, "dof": 0 }` | ½ | ✓ contre-plongée | ✓ capot levé, soleil derrière | ✓ batterie de face… | ✗ booster hors champ | ½ | **risque** : dessous du capot à contre-jour |
| **D · la voiture entière** (sujet plein, peint) | `{ "tx": 110, "ty": 70, "tz": 0, "d": 1150, "az": -46, "el": 4, "fov": 36, "shift": 60, "side": 0, "roll": 0, "drift": 0, "dof": 0 }` | ½ (givre, haleine) | ✓ | ½ (le soleil froid ; la batterie morte trop petite) | ✓ voiture 60 % | ½ booster minuscule | ½ | probable ✓ (carrosserie claire givrée) |

Mon ordre avant les décors : **A**, puis **B**. Pour gagner le point 1 et le point 6, ajouter à la candidate retenue un sujet qui agit dès l'image 1 : le voyant qui clignote vu par le pare-brise, l'haleine qui traverse au premier plan, le givre qui avance sur le capot. Le gagnant devient `POSE0` (et `VIEW.hook`) ; `fin.js` y revient.
