# 077 · Le chargeur qui siffle — les actes

Cinq fichiers, cinq agents (quatre à la fois au plus ; deux à la fois sur ce dossier : consigne du chef). Chacun lit le **haut commun** et **sa** section (`grep -n "^## " docs/077-actes.md`). Contrat : `src/world.js` (`FIRST`, `POSE0`, `VIEW`, `BENCHED`, `STAGED`), `src/plan.js` (`PULL`, `EXPLODE`, `PACKET`, `packetOf`, `RING`). Instants : la voix réelle (76 s ; la voix finit à 75,30), `npm run script -- 077` ; les mots sont dans `gen/episode.data.js`. Les poses de `VIEW` sont **provisoires** (réglées sur bouchons) : prends celles des journaux des décors (`docs/journal/077-chambre.md`, `077-chargeur.md`) quand elles existent. Repères (`episode.json` → `cues`) : `choc` 0,76 · `toopen` 15,96 · `explode` 17,32 · `tozero` 36,80 · `trigger` 49,59 · `toverdict` 50,49 · `verdict` 51,26 · `tocta` 54,97 · `toloop` 74,36 · `rewind` 74,98.

## Haut commun

**La barre : le 064 et le 075** (`docs/standard-064.md`). Le chargeur, plein et peint, **sur 60 à 90 % de la largeur** dans les plans qui le montrent (≈ 40 % sous le titre-choc) ; la lampe de chevet, chaude, basse, la même dans tous les plans de la chambre ; **le néon seulement pour ce qui change d'état** (anneaux, courant, découpage, contrôleur, chaleur) ; **les rayons X seulement pour voir dedans** (`see`) ; l'autopsie dans la chambre reculée (`room` 0,3), jamais un noir vide. **Point 7 : le climax (acte3.js, « Les bobines tirent, poussent. Le noyau vibre. ») est le plan le plus fort du film** — le plus grand, le plus mobile, le plus éclairé.

**Exactitude.** On entend **la cadence des paquets**, jamais la fréquence de découpage. Le sifflement n'est pas une panne. La vibration est **exagérée** (dit dans `sources`) et n'abîme rien. Chiffres à l'écran : **20 000**, **0** (le compte à rebours), **0,1** (watt) et le **%** de batterie — rien d'autre (pas de kHz, de volts, de watts de charge, de degrés). **La main ne touche qu'un chargeur intact** : `touch` 1 jamais avec `hot` > 0,2 ou `smoke` > 0 ; personne n'est blessé.

**L'histoire des nombres.** Accroche : la nuit, le chargeur siffle déjà (`whine` 1, `mood` 1 : anneaux signal, `burst` 1, `ring` qui court). Sur « feu », `hot` ≤ 0,4 ondule et retombe. Sur « économie », `see` 1 : dedans, les paquets verts au rythme des anneaux. Scène : 98 → 99 %, les anneaux s'accélèrent, la dormeuse relève la tête, on descend le câble jusqu'au chargeur. Autopsie (intemporelle) : l'éclaté, `burst` 0 (le découpage continu, muet), `whine` 0. Principe : l'oreille. Repos : le filet s'amincit. Acte 3 : zéro, 100 %, le câble tombe, `flow` 0,03 ; `burst` battu à la main (`gate`) mot pour mot. Fin : la main, le duel, la chambre calme (`mood` 0 : anneaux veille), la boucle.

**`ring`, l'horloge des paquets** (en paquets : un anneau par paquet, `packetOf` : un paquet tant que `frac(ring)` < 0,38). **Monte-la toujours en `"none"`** : ≈ 2,4 /s dans la chambre, 3,5 /s sur « s'accentue », tenue = arrêt sur image. En acte 3, `burst` 0 et **`gate` battu sur les mots** (1 sur « paquet », 0 sur « pause »), `ring` +1 par paquet. Après une coupe, `ring` continue (jamais de saut en arrière sur un plan où les anneaux se voient).

**L'en-tête** (main.js, rien à faire) : « T−37 s » qui descend en secondes réelles jusqu'à « Pleine » (veille) sur « Zéro » 36,92, puis « Seul » dès que `unplug` > 0,5 ou `cable` < 0,5 ; « Batterie » lit `charge` (98 → 99 sur « plein… » 11,34 → 100 sur « Zéro »). **L'oreille** (`#ear`, zone haute) : `ear` 0 → 1 la montre (« TON OREILLE », la bande nette à 20 000, « MUET » au-delà), `cad` 0 → 1 fait passer le son de l'onde serrée au-delà de la bande (muette) aux paquets dedans (la bande s'allume), `gaps` allume les pauses entre les paquets ; les paquets défilent avec `ring`.

**La grille de rétention (consigne du 15/12).** Image 1 : le sujet bouge (les anneaux, le câble qui frémit), mouvement de la première demi-seconde visé ≥ 4. **Le titre-choc tient la zone haute jusqu'à ≈ 6,04 s** (fin de l'accroche 6,28 − 0,24) : le chargeur est cadré **sous lui** (y 800–1160), aucune étiquette dans 436–790 avant 6,1 s. **De 0 à 10 s, un nouveau plan ou un changement d'échelle toutes les 1,5 à 2,5 s ; ensuite une relance toutes les 4 à 6 s au plus ; aucune plage quasi fixe de plus de 1,5 s** (`npm run camera`). **Chaque coupe est un raccord** (forme, objet, mouvement) et se pose 0,1 à 0,15 s avant sa phrase, dans le souffle. La caméra glisse en `D.path` (clés de 1 à 3 s, 6 à 15° d'`az` ou d'`el` de l'une à l'autre), jamais deux `shot` en `sine.inOut` bout à bout qui freinent.

**`D.punch`** : un par phrase au plus, sur son mot-clé, jamais sur une coupe ni l'image 0. Candidats (mots `*…*` / `+…+` du script) : `siffle` 0,76 · `feu` 3,48 · `économie` 5,88 · `débrancher` 8,36 · `s'accentue` 12,61 · `chargeur` 14,98 · `contrôleur` 26,40 · `silence` 33,51 · `donne` 36,20 · `dixième` (non : chiffre géant) · `vibre` (non : `jolt`) · `pas` 51,26 · `pauses` 53,86 · `commentaire` 62,62 · `rien` 65,66 · `sien` 68,41 · `lavage` 72,24.

**« Alors… on l'ouvre. »** seul dans son plan (acte2.js) : à `toopen` 15,96, le chargeur entier dans la prise, plein, de trois quarts, sur la flaque de la lampe, **presque immobile pendant « Alors… »** (16,08 → 17,25 : une poussée de 6 %, pas plus — la plage reste sous 1,5 s), les anneaux se taisent (`whine` → 0 en 0,3 s sur « Alors » : c'est le silence de la phrase), la chambre recule (`room` 1 → 0,3). **L'éclaté s'ouvre sur « l'ouvre »** (`explode` 17,32) : la cascade est dans `explodeOf` (chaque pièce part en `power3.out` à son tour), le tween global est **linéaire** — `st(t.explode, 1.2, { explode: 1 }, "none")` ; la caméra **accompagne et pousse** (un quart de tour lent, `sine.inOut`, de `VIEW.whole` vers `VIEW.exploded`, 17,2 → 19,0) ; à la fin de la cascade, **l'éclaté ≥ 60 % de la largeur**, le contrôleur le plus éclairé. Planche dédiée de 8 instants (16,4 → 19,6), comparée au 064 et au 075, **avant tout le reste de l'acte**.

**Les chiffres géants** (`keyFigure`, `@kit/blocks.js`) — **trois** : seuls dans la zone haute, le sujet cadré dessous (y 800–1160), sortis avant la coupe (sortie 0,24 s) :

| Fichier | Repère | `at` → `hideAt` | Valeur | Unité (en lettres) | Kicker | Ton | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| acte2b.js | `principe:20` 30,24 | 30,10 → 31,80 (`count` 0,5) | 20 000 | vibrations par seconde | Ton oreille s'arrête vers | ink | Purves et al., NCBI NBK10924 ; Wikipédia « Hearing range » |
| acte3.js | `zero:zéro` 36,92 | 36,78 → 38,40 (`from` 3, `count` 0,3) | 0 | seconde | Batterie pleine dans | veille | le compte à rebours du récit (`sources`) |
| acte3.js | `zero:dixième` 40,56 | 40,42 → 41,62 (`from` 1, `count` 0,4, `decimals` 1) | 0,1 | watt | Seul, la loi : au plus | veille | Règlement UE 2019/1782, annexe II (AC-DC ≤ 49 W, à vide) |

**Les étiquettes XL** (`index.html`, cachées à 0 par main.js, montrées par leur acte avec `D.chip`, ancrées sur `world.chargeur.A` / `world.chambre.A`) : acte1 `chip-eco` (Son mode / Économie, veille) ; acte2 `chip-pont` (Le secteur / Redressé), `chip-transistor` (Il découpe / Transistor), `chip-transfo` (Ferrite et cuivre / Transformateur), `chip-controleur` (Le cœur / Contrôleur, veille) ; acte3 `chip-bobines` (Tirent, poussent / Bobines), `chip-noyau` (Il vibre / Noyau, veille) ; fin `chip-tiede` (Tiède / Normal, veille), `chip-chaud` (Trop chaud / Débranche, signal). Les callouts de l'éclaté (`co.add`) sont en XL aussi. Jamais l'une sur l'autre ni sur la pièce nommée.

**Anti-parasites.** `dof` aux seules poses `CLOSE` (≤ 8) ; plus d'un quart de tour en une seconde est une coupe ; la caméra ne traverse ni le lit, ni la table, ni la lampe, ni la tête ; les anneaux ne frôlent jamais l'objectif (au-delà de d 12, aucun anneau n'atteint la caméra : `RING.reach` 16 — vérifie sur `VIEW.climax`). Un plan rend les nombres qu'il a montés (`see`, `explode`, `ear`, `hot`, `smoke`, `reach`) avant sa coupe, ou la coupe les remet (`STAGED`, `BENCHED`). `pull` ne saute jamais dans un plan ; `charge` ne redescend jamais. Une couleur d'ambiance (`mood`) se tient franche : 1 dans la menace, 0 dès l'autopsie, 0 à la fin, 1 à la boucle.

**Sons** : la grille `sfx` est dans `episode.json` (dans les souffles, vérifiée le 15/12) ; le `monteur-son` pose ensuite les sons du sujet (`077-sifflement` — doux, **bus `fx`**, jamais tenu sous la voix sur `main` —, `077-paquets`, `077-crepitement`, `077-fiche`, `amb-interieur-nuit`). Les actes ne touchent pas à `sfx`.

**La boucle** : fin.js revient sur `POSE0` et `FIRST` (`D.loop`, `rewind` 74,98) ; la dernière image est la première (le chargeur à la plinthe, ses anneaux signal).

## acte1.js

**01 MENACE, 0 → 15,96** (`toopen`). Trois beats, dix phrases. Entrée : `FIRST`, `POSE0`. Sortie : à 15,96, `VIEW.whole` atteint en mouvement (`STAGED`, `see` 0, `whine` 1, `charge` 99, `wake` 1) — acte2 enchaîne sur la même pose (sa coupe à `toopen` est invisible).

| Instants | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 0 → 1,3 | « Ton chargeur *siffle*. » | `POSE0` : les anneaux signal battent déjà (`ring` 0 → 3,1, 2,4 /s, `"none"`, jusqu'à 1,3), le câble frémit ; `D.path` part lancé (`glide(3, 0.5)`, à vérifier à 0,3 et 0,7 s : le chargeur reste dans le cadre) ; punch `siffle` 0,76 | chargeur ≈ 40 % sous le titre |
| 1,3 → 2,8 | « À côté de ton lit. » | le même trajet glisse le long de la plinthe (az −62 → −74, d 34 → 42) : **le bord du lit bas et la tête endormie** entrent derrière le chargeur | chargeur ≈ 35 %, lit au fond |
| 2,8 → 4,1 | « Tu penses au *feu*. » | coupe 2,80 (souffle 2,44 → 2,92) sur `VIEW.near` (raccord : le même chargeur, plus près, même côté) : `hot` 0 → 0,4 sur « feu » 3,48 (la lueur signal qui ondule sur la coque et monte vers le lit), retombe à 0 avant 4,3 ; punch `feu` | chargeur ≈ 60 % sous le titre |
| 4,1 → 5,1 | « Ce sifflement ? » | le trajet tourne autour de la coque (az −38 → −26, el 8 → 4) ; `ring` 2,4 /s | idem |
| 5,1 → 6,3 | « C'est souvent son mode +économie+. » | `see` 0 → 1 (5,7 → 6,1) : la coque en verre, les paquets verts dedans au rythme des anneaux (`flow` 0,3, `burst` 1) ; `chip-eco` 6,10 → 6,60 (après le titre) ; punch `économie` 5,88 | idem |
| 6,6 → 8,8 | « Mais un signe, lui, doit te le faire *débrancher*. » | coupe 6,62 (souffle 6,28 → 6,75) sur `VIEW.hand` (`see` 0) : **la main entre** (`reach` 0 → 1, 6,8 → 8,3, `touch` 0) et s'arrête à un centimètre de la coque sur « débrancher » 8,36 (liseré signal : `mood` 1) ; le trajet pousse (d 30 → 26) ; punch `débrancher` | chargeur + main ≈ 70 % |
| 9,3 → 9,6 | « Lequel ? » | la main **hésite** (`reach` 1 → 0,9 → 1 sur « lequel » 9,30), les anneaux battent derrière elle ; le trajet tourne de 8° | idem |
| 10,2 → 11,9 | « Ton téléphone est presque plein… » | coupe 10,22 (souffle 9,56 → 10,34 ; raccord : on suit le câble jusqu'au bout) sur `VIEW.phone` : `screen` 0,5 → 1, **98 → 99 % sur « plein… » 11,34** (`charge` 99) ; le trajet glisse le long du téléphone ; `reach` 0 | téléphone ≈ 70 % |
| 11,9 → 13,4 | « …mais le sifflement *s'accentue*. » | coupe 11,88 (raccord : le câble, de l'autre bout) au ras de la plinthe (`POSE0` resserré, d 26) : les anneaux s'accélèrent (`ring` 3,5 /s) et grossissent ; punch `s'accentue` 12,61 | chargeur ≈ 55 % |
| 13,5 → 14,5 | « Tu tends l'oreille : » | coupe 13,46 sur `VIEW.pillow` : **la tête se relève** (`wake` 0 → 1, 13,6 → 14,3), en contrebas la table, le câble, les anneaux autour de la prise | la tête en amorce, la prise au fond |
| 14,6 → 15,96 | « le +chargeur+. » | coupe 14,62 (souffle 14,18 → 14,74) sur `VIEW.cableTop` puis **la caméra file le long du câble** jusqu'au chargeur : `D.path` cableTop (14,62) → `VIEW.whole` (15,96), lancé ; punch `chargeur` 14,98 | le câble, puis le chargeur ≈ 60 % |

Changements 0 → 16 s : 0 · 1,3 · 2,80 · 3,48 · 4,1 · 5,88 · 6,62 · 8,36 · 9,30 · 10,22 · 11,34 · 11,88 · 12,61 · 13,46 · 14,62 · 15,3 : jamais plus de 2,5 s jusqu'à 10 s, aucune plage fixe de 1,5 s.

## acte2.js

**02 AUTOPSIE, 15,96 → 27,49** (`ouvre`, `eclate`). **L'ouverture : la planche de contrôle (8 instants, 16,4 → 19,6) avant tout le reste.** Entrée : `VIEW.whole` atteint par acte1 à 15,96 (même pose : ta coupe à `toopen` est invisible) ; tu poses `see` 0, `explode` 0, `burst` 0, `flow` 0,3, `mood` 0 (sur la coupe), puis tu fais reculer la chambre. Sortie : à 27,49, `VIEW.heart`, `explode` 1, `heart` 1, `flow` 0,6, `chop` 1 — acte2b coupe à 27,49.

| Instants | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 15,96 → 17,32 | « Alors… on » | `VIEW.whole` : le chargeur entier, plein, de trois quarts, sur la flaque de la lampe ; **presque immobile** (d 30 → 28, `sine.inOut`) ; `whine` 1 → 0 (16,08 → 16,38), `room` 1 → 0,3, `lamp` 1 → 0,7, `street` → 0,4 (16,1 → 16,9) | chargeur + prise ≈ 60 % |
| 17,32 → 19,0 | « l'ouvre. » | **la cascade** (haut commun) ; la caméra accompagne et pousse vers `VIEW.exploded` (17,2 → 19,0) | l'éclaté ≥ 60 %, puis ≈ 75 % |
| 18,6 → 19,6 | « Le secteur est redressé. » | `D.path` vers `VIEW.bridge` (18,6 → 19,4) : les broches et le pont ; `flow` 0 → 0,6 (18,6 → 19,0) : **le filet ondulé devient droit au pont** ; `chip-pont` (ancre `A.bridge`) 19,20 → 19,95 | pont + broches ≈ 55 % |
| 20,0 → 23,0 | « Un transistor le *découpe*, des dizaines de milliers de fois par seconde, » | vers `VIEW.transistor` (19,9 → 20,6) : `chop` 0 → 1 sur « découpe » 20,77 — la languette qui paraît fixe, les barres serrées qui partent ; `chip-transistor` 20,20 → 21,40 ; punch `découpe` ; sur « milliers » 22,00 la caméra glisse le long des barres vers le transformateur | transistor ≈ 50 % |
| 23,2 → 24,3 | « vers un transformateur. » | arrivée sur `VIEW.transformer` (23,0 → 23,8) : les barres entrent dans les bobinages ; `chip-transfo` (ancre `A.transformer`) 23,64 → 24,50 | transformateur ≈ 60 % |
| 24,6 → 27,0 | « Et aux commandes… le cœur : le +contrôleur+. » | vers `VIEW.heart` (24,6 → 25,6) ; **`heart` 0 → 1 sur « cœur » 25,64** (la puce s'allume, sa piste vers le transistor aussi ; le reste recule : `room` 0,25) ; `chip-controleur` (ancre `A.controller`) 26,40 → 27,35 ; punch `contrôleur` 26,40 | la puce au centre, ≈ 35 % |

Changements : 15,96 · 17,32 · 18,6 · 19,2 · 20,0 · 20,77 · 22,0 · 23,2 · 24,6 · 25,64 · 26,40 : relance toutes les 1 à 2 s.

## acte2b.js

**02 AUTOPSIE, 27,49 → 36,80** (`principe`, `repos`). Entrée : coupe à 27,49 (souffle 26,96 → 27,61). Sortie : à 36,80, `VIEW.xray`, `see` 1, `explode` 0, `flow` 0,3, `charge` 99 — acte3 coupe à `tozero` 36,80.

| Instants | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 27,49 → 29,2 | « Pourquoi, d'habitude, tu n'entends rien ? » | coupe 27,49 sur `VIEW.transformer` (raccord : le contrôleur s'éteint à 0,6, on retrouve la pièce qu'il commande) : `explode` 1, `burst` 0, `chop` 1, `gate` 1 (le découpage continu, muet), `whine` 0, `heart` 0,6 ; `D.path` lent autour (az −44 → −30) | transformateur ≈ 60 % |
| 29,2 → 31,9 | « Ton oreille s'arrête vers vingt mille vibrations par seconde. » | le trajet descend vers `VIEW.transformerLow` (29,2 → 29,9 : la pièce sous 800) ; **chiffre géant 20 000** (tableau du haut commun) | la pièce sous le chiffre |
| 32,0 → 33,1 | « Lui découpe plus *vite* : » | **l'oreille** : `ear` 0 → 1 (32,05 → 32,30, après la sortie du chiffre), `cad` 0 : la bande « TON OREILLE » nette à 20 000, **l'onde serrée du découpage au-delà, dans « MUET »** ; dessous, les barres serrées qui entrent dans les bobinages | la pièce sous la bande |
| 33,5 → 33,9 | « +silence+. » | autour, rien ne bouge (`whine` 0, `buzz` 0) ; punch `silence` 33,51 ; `ear` → 0 (34,00 → 34,24) | idem |
| 34,3 → 36,5 | « Mais plus ta batterie se remplit, moins il *donne*. » | coupe 34,31 (souffle 33,88 → 34,43) sur `VIEW.xray` (`explode` 0, `see` 1, `room` 0,6, `screen` 1, `charge` 99, `flow` 1) : le chargeur aux rayons X, le câble, le téléphone ; **le filet vert s'amincit** (`flow` 1 → 0,3, 34,7 → 36,4) pendant que le transistor bat toujours ; le trajet glisse du chargeur vers le téléphone ; punch `donne` 36,20 | chargeur + câble + téléphone ≈ 80 % |

Changements : 27,49 · 29,2 · 30,10 · 32,05 · 33,51 · 34,31 · 35,5 · 36,20.

## acte3.js

**03 RÉPONSE, 36,80 → 50,49** (`zero`, `reponse`). Entrée : coupe à `tozero` 36,80. Sortie : à 50,49, `VIEW.climaxOut`, `see` 1, `explode` 0,35, `buzz` 1, `mood` 0 — fin.js coupe à `toverdict` 50,49.

| Instants | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 36,80 → 38,4 | « *Zéro*. Batterie pleine. » | coupe 36,80 sur `VIEW.phone` en bas du cadre (`shift` −280, `room` 1, `see` 0) ; **chiffre géant 0** (tableau) ; l'écran passe **à 100 % sur « Zéro » 36,92** (`charge` 100) ; le trajet glisse sur l'écran | l'écran sous le chiffre |
| 38,5 → 39,5 | « Seul dans la prise, » | `unplug` 0 → 1 (38,55 → 39,1) : **le câble glisse du téléphone et tombe** ; la caméra le suit jusqu'au chargeur (`D.path` vers `VIEW.alone`, 38,5 → 39,5) ; `see` 0 → 1 (39,2 → 39,5) | le câble, puis le chargeur ≈ 55 % |
| 39,5 → 41,3 | « la loi ne lui laisse qu'un dixième de watt. » | `VIEW.alone` : `flow` 0,3 → 0,03 sur « dixième » 40,56 (un fil) ; **chiffre géant 0,1** (tableau) | le chargeur sous le chiffre |
| 41,7 → 42,8 | « Alors il change de rythme. » | coupe 41,70 (souffle 41,24 → 41,83) au cœur, ouvert (`VIEW.transformerLow` avec `explode` 0,35, `see` 1, `room` 0,3) : **`heart` 0 → 1 sur « change » 42,20** ; `ear` 0 → 1 (42,0 → 42,25), `cad` 0 → 1 (42,3 → 42,9) : l'onde serrée quitte « MUET » et devient des paquets dans la bande | trio contrôleur-transistor-transformateur ≈ 70 %, sous la bande |
| 43,1 → 45,4 | « Un paquet. Une pause. Un paquet. » | `burst` 0, **`gate` battu sur les mots** : 1 sur « paquet » 43,28 (→ 43,62), 0 sur « pause » 44,24 (tout se fige, `gaps` 0 → 1 → 0 : la pause s'allume dans la bande), 1 sur « paquet » 45,04 ; `ring` +1 par paquet ; `buzz` 0,6 ; le trajet s'approche du transformateur | idem |
| 45,9 → 47,0 | « Cette cadence, tu l'entends. » | `burst` 1, `ring` 2,5 /s : les paquets battent ; la bande s'allume (tenue, `cad` 1) ; un anneau veille part de la coque (`whine` 0,6, `mood` 0) ; `ear` → 0 (46,96 → 47,20) | idem |
| 47,2 → 48,9 | « Les bobines tirent, poussent. » | coupe 47,24 (souffle 46,96 → 47,36) sur `VIEW.climax` (très gros plan, CLOSE) : `buzz` 1, `gate` 1 sur « tirent » 47,92 (les deux bobinages se rapprochent d'un coup), 0 à 48,3, 1 sur « poussent » 48,51 ; `chip-bobines` (ancre `A.coils`) 47,50 → 48,90 | les bobinages ≈ 80 % |
| 49,2 → 50,5 | « Le noyau vibre. » | `gate` 1 sur « noyau » 49,28 : **le noyau tremble** ; sur `trigger` 49,59 **la caméra recule d'un cran** (`D.path` vers `VIEW.climaxOut`, `jolt` 0,9) et **l'anneau traverse la coque jusqu'à la chambre** (`whine` 1, `room` 0,3 → 0,7) ; `chip-noyau` (ancre `A.core`) 49,30 → 50,30 | le transformateur, puis le chargeur entier ≈ 70 % |

**Point 7** : de 47,24 à 50,49, le plan le plus grand, le plus mobile, le plus éclairé du film (la planche de 4 instants de ce passage se pose à côté du climax du 064).

## fin.js

**50,49 → 76** (`chute`, `comment`, `like`, `abo`, `boucle`). Entrée : coupe à `toverdict` 50,49. Sortie : `D.loop` à `toloop` 74,36 → `POSE0` et `FIRST` à `rewind` 74,98.

| Instants | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 50,49 → 54,3 | « Il ne siffle *pas* parce qu'il force. Il siffle parce qu'il fait des +pauses+. » | `VIEW.transformerLow` (`see` 1, `explode` 0,35, `room` 0,3, `mood` 0) en glissement lent le long du trio ; **retitle** : « Il siffle parce qu'il » / FORCE barré sur « pas » 51,26 → FAIT DES PAUSES sur « siffle#2 » 52,65 ; `D.verdict(51.26)` ; sur « force » 52,02 **les paquets s'arrêtent** (`gate` 0) ; sur « pauses » 53,86 **le contrôleur s'allume pendant la pause** (`heart` 1, le reste immobile) ; aucun `ear` (le titre tient la zone haute) | le trio ≈ 70 % sous le titre |
| 54,97 → 57,3 | « La chaleur. Effleure-le du dos de la main : » | coupe `tocta` 54,97 dans la chambre (`STAGED`, `mood` 0, `charge` 100, `cable` 0, `whine` 0,3) sur `VIEW.hand` : la main entre (`reach` 0 → 1, 55,3 → 56,2) et **pose le dos sur la coque** sur « dos » 56,54 (`touch` 0 → 1) | chargeur + main ≈ 70 % |
| 57,3 → 58,5 | « tiède, normal ; » | halo veille doux sur la coque ; `chip-tiede` 57,37 → 58,40 | idem |
| 58,6 → 60,1 | « trop chaud, débranche-le. » | la main se retire (`touch` 1 → 0, `reach` 0,6) ; `hot` 0 → 1 sur « chaud » 58,86 ; `chip-chaud` 58,80 → 59,90 ; sur « débranche-le » 59,34, `hot` → 0,2, la main **saisit** (`touch` 2, `reach` 1) et **tire** (`pull` 0 → 8, 59,4 → 59,95) | idem |
| 60,2 → 62,0 | « Odeur, crépitement : pareil. » | coupe 60,12 (le chargeur de nouveau dans la prise, `pull` 0, `reach` 0) : `smoke` 0 → 1 sur « odeur » 60,25 (le filet), l'étincelle sur « crépitement » 60,78 ; coupe 61,62 sur « pareil » : **raccord sur la main qui tient le chargeur débranché** (`pull` 8, `touch` 2, `hot` 0, `smoke` 0) | idem |
| 62,3 → 65,9 | « En +commentaire+ : seul dans la prise, le tien siffle… ou *rien* ? » | coupe 62,30 sur le chargeur seul dans la prise, sans câble (`cable` 0, `pull` 0, `reach` 0, `whine` 0), orbite lente ; `duelCall` (kicker « Seul dans la prise, le tien… ») de 62,5 : A « Siffle » sur 64,82 (un anneau hésite : `whine` 0 → 0,5 → 0), B « Rien » sur 65,66 (rien) ; jusqu'à 66,3 | chargeur ≈ 60 % |
| 66,48 → 68,9 | « +Like+ : pour qui dort à côté du *sien*. » | coupe 66,48 sur `VIEW.wide` (`wake` 0, `cable` 1, `unplug` 0, `whine` 0,6 veille qui s'apaise → 0,2) ; `likeCall` 66,60 → 68,64 | le lit, la dormeuse, le chargeur petit |
| 68,97 → 74,3 | « +Abonne-toi+ : prochain dossier… » | `nextFile` (68,82 → 73,98) ; la chambre en orbite lente (`D.path`, 30° en 5 s), rien du sujet ne revient | panneau ; la chambre derrière |
| 74,36 → 75,75 | « Et pendant que tu dors… » | `D.loop` : coupe `toloop` sur l'approche de `POSE0` (`FIRST` : `mood` 1, `whine` 1, `cable` 1, `unplug` 0, `charge` 98, `see` 0), arrivée à `rewind` 74,98 | comme l'image 0 |

**Ce qui est dû** : la question de l'accroche (« un signe… lequel ? ») a sa réponse dans `comment` (la chaleur) — le film ne tape jamais la réponse du duel.

## Les candidates de la première image

Quatre, sur décors finis et habillés, à 0,04 s, **avec l'en-tête et le titre-choc** (`npm run look -- 077 --file .cache/planches/077/image0.json --out .cache/planches/077/image0.jpg --cols 4`), à côté de `docs/standard/064-planche.jpg`. État : `FIRST` (anneaux signal qui battent, `ring` qui court). « Éclairé » : mesuré sur bouchons (`.cache/planches/077/architecte/p2.jpg`), sans valeur sur le vrai décor : à remesurer, **barre de la consigne : 35 %**.

| | A · Au ras de la plinthe | B · Contre-jour de la lampe | C · Trois quarts | D · La face |
| --- | --- | --- | --- | --- |
| 1 · événement en cours | ✓ les anneaux battent | ✓ | ✓ | ✓ les anneaux naissent sur la coque |
| 2 · perspective basse | ✓ au ras du parquet | ✓ du sol, en contre-plongée | ½ el 8 | ½ el 6 |
| 3 · la menace derrière | ✓ le lit et la tête endormie au fond | ✓ la lampe, la table, le lit | ✗ le mur | ✗ |
| 4 · forme reconnue, vue jamais vue, ≥ 40 % | ✓ le chargeur de profil au ras de la plinthe, ≈ 40 % | ½ ≈ 25 % (plus petit) | ½ vue connue, ≈ 60 % | ✓ la face et son port, de tout près, ≈ 80 % |
| 5 · le système déjà là | ✓ | ✓ | ✓ | ✓ |
| 6 · bouge par son sujet | ✓ anneaux, câble | ✓ | ✓ | ✓ |
| éclairé (bouchons) | 62 % | 72 % | 91 % — **plein sur son halo** | 97 % — **plein sur son halo** |

Ma préférence : **A** (`POSE0`), si le vrai décor tient 35 % ; sinon **C**. B ne vaut que si l'abat-jour allumé entre dans le cadre sous l'en-tête.

Poses prêtes (`essais.json`) :
```json
[
 {"at":0.04,"label":"A plinthe","pose":{"tx":4,"ty":22,"tz":3,"d":34,"az":-62,"el":-6,"fov":40,"shift":-170,"side":60,"roll":0,"dof":0}},
 {"at":0.04,"label":"B lampe","pose":{"tx":10,"ty":30,"tz":4,"d":60,"az":-80,"el":-10,"fov":46,"shift":-170,"side":40,"roll":0,"dof":0}},
 {"at":0.04,"label":"C trois-quarts","pose":{"tx":0.5,"ty":20.5,"tz":3,"d":20,"az":-38,"el":8,"fov":34,"shift":-150,"side":0,"roll":0,"dof":0}},
 {"at":0.04,"label":"D la face","pose":{"tx":0,"ty":20.5,"tz":3.8,"d":11,"az":-28,"el":6,"fov":34,"shift":-150,"side":0,"roll":0,"dof":8}}
]
```
