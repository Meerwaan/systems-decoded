# 071 · Bouilloire — le plan des actes

Cinq fichiers, cinq agents en parallèle, chacun lit ce haut commun et **sa** section (`grep -n "^## " docs/071-actes.md`). Instants : la voix réelle (87,7 s), mot à mot (`npm run script -- 071`). Contrat : `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`), `src/plan.js`. Les poses de `VIEW` sont réglées sur bouchons : partir de celles des journaux des décors (`docs/journal/071-*.md`) et de `docs/071-actes-maj.md` s'il existe.

## Haut commun

**La barre : le 064** (`docs/standard-064.md`). La bouilloire pleine et peinte sur **60 à 90 % de la largeur** dans les plans qui la montrent (40 % sous le titre-choc) ; le soleil bas par la fenêtre de gauche, le même dans tous les plans ; le néon pour ce qui change d'état seulement ; les rayons X (`see`, `inside`) le temps de voir dedans, puis retour au plein. **Point 7 : le climax (acte3.js, « Il lâche ») est le plan le plus fort du film.** Pas d'établi : `BENCHED` est l'autopsie **dans la cuisine** qui recule (`room` 0,3).

**Exactitude.** Le bec reste ouvert : la vapeur en sort toujours (jamais « toute la vapeur » dans le conduit). Le disque est dans le contrôleur, au pied de la poignée, hors de l'eau — jamais dans le socle. « Sous cent degrés » est le seul chiffre ; la sécurité est « bien plus haut », sans chiffre. **Couvercle mal fermé = pas de clac** : dans l'accroche le couvercle est **fermé** (elle s'éteint) ; il s'entrouvre sur « couvercle » (7,48) et le reste jusqu'au climax. Aucune durée n'est affichée (la scène est un scénario).

**L'en-tête** (main.js, rien à faire dans les actes) : « 100 °C » tant qu'il y a de l'eau, « > 100 °C » signal de « Zéro » (46,15) à « lâche » (58,38), puis encre ; « Eau » : 100 % jusqu'à « bout » (11,62), 0 % sur « Zéro ». L'image suit : `water` descend dans la scène (1 → 0,45 à 18,4), et vaut ≈ 0,2 au retour au présent (repos, 44), 0 à « Zéro ».

**L'histoire des nombres.** Accroche : cas normal (`lid` 0, l'eau bout, elle s'éteint : `rocker` 1 → 0 sur `off` 0,80, `disc` 1 sur `clac` 3,95). Scène : elle a été rallumée, couvercle entrouvert (`lid` 0,12, `rocker` 1, `disc` 0, `jet` 0). Principe : la coupe. Repos : retour en arrière (couvercle fermé, `jet` monte), puis le présent (`lid` 0,12, `lost` 1). Acte 3 : à sec, `trip` 1. La boucle rend `FIRST`.

**La grille de rétention (0 → 25 s).** Image 1 : le sujet bouge (la vapeur file, la bouilloire tremble) — mouvement de la première demi-seconde visé ≥ 4. **Le titre-choc tient la zone haute jusqu'à ≈ 3,56 s** : la bouilloire est cadrée **sous lui** (y 800–1400), aucune étiquette avant 3,6 s. De 10 à 25 s, un changement toutes les 2 à 3 s (relevés dans acte1.js et acte2.js), aucune plage lente de 2 s. `D.punch` : un par phrase au plus, sur son mot-clé, jamais sur une coupe ni l'image 0 : `thermomètre` 1,72 · `coupe` 8,96 · `clac` 14,46 · `bilame` 31,39 · `couvercle` 45,38 · `lâche` 58,43 · (fin) `pas` 63,45.

**« Alors… on l'ouvre. »** seul dans son plan (acte2.js) : coupe à `tobench` 18,40 (avant « Alors » 18,52) sur la bouilloire entière, pleine, de trois quarts, la cuisine reculée, immobile ; **l'éclaté s'ouvre sur « l'ouvre »** (`explode` 19,43), ni avant ni 0,3 s après — exigence de Merwan du 08/12 : c'est LE plan le plus soigné du film. Rien ne bouge pendant « Alors… on ». Cascade sur l'axe de montage, de l'extérieur vers le cœur (`EXPLODE` : couvercle, corps, fond, contrôleur ≈ 0,08 s d'écart), `power3.out`, sans rebond ; la caméra recule sans tourner de plus de 15° (`VIEW.whole` → `VIEW.exploded`). Lisible à 270 px dès ouvre+0,4. Planche de contrôle de 8 instants (`ouvre` −0,3 → +2,5 s) à côté des ouvertures du 064 et du 059.

**Les chiffres géants** (`keyFigure`, `@kit/blocks.js`) — trois, seuls dans la zone haute, le sujet cadré dessous (y 800–1160), sortis avant la coupe :

| Fichier | Repère | Valeur | Unité (en lettres) | Kicker | Ton | Source |
| --- | --- | --- | --- | --- | --- | --- |
| acte2b.js | `deux` 32,12 → `at` 31,97, sorti ≤ 34,9 | 2 | métaux | Collés | ink | Morphy Richards (bilame) |
| acte2b.js | `cent` 35,47 → `at` 35,32, sorti ≤ 37,35 | `< ` 100 | degrés | Il se retourne | veille | Wikipédia « Electric kettle » (« well below 100 °C ») |
| acte3.js | `zero` 46,15 → `at` 46,07 (de 9 à 0, `count` 0,3), sorti ≤ 48,2 | 0 | pour cent d'eau | Il reste | signal | le décompte du récit (en-tête « Eau ») |

**Les étiquettes XL** (`index.html`, cachées à 0 par main.js, chacune montrée par son acte avec `D.chip`) : acte1 `chip-sonde` (Dans l'eau / Aucune sonde, ink), `chip-disque` (Au bout / Un disque, veille), `chip-couvercle` (Couvercle / Mal fermé, signal), `chip-toi` (Toi / Parti), `chip-fuite` (La vapeur / S'échappe, signal), `chip-sec` (La résistance / À sec, signal) ; acte2 `chip-coeur` (Le cœur / Disque bilame, veille) et les callouts de l'éclaté `co.add({ title })` : Couvercle, Résistance, Conduit ; acte2b `chip-froid` (Avant l'ébullition / Pas assez chaud), `chip-jet` (La vapeur / Vers le disque, veille), `chip-perdu` (Le jet / Perdu, signal) ; acte3 `chip-fond` (Le fond / Surchauffe, signal), `chip-securite` (Bilame ou fusible / Sécurité, veille), `chip-coupe` (Le courant / Coupé, veille). Jamais une étiquette dans la zone haute pendant un chiffre géant ou le titre-choc ; jamais l'une sur l'autre.

**Anti-parasites.** Une coupe se pose 0,1 à 0,15 s **avant** sa phrase, dans le souffle ; plus d'un quart de tour en une seconde est une coupe ; `dof` aux seules poses `CLOSE` (≤ 8) ; la caméra ne passe jamais derrière le mur de gauche (x −120) ni dans les placards (y > 62 au-dessus de z < 4) ; un plan rend les nombres qu'il a montés (`see`, `inside`, `section`, `explode`, `lost`) avant sa coupe, ou la coupe les remet (`STAGED`, `BENCHED`). `disc` et `trip` claquent en ≤ 0,06 s (`none`) ; `rocker` saute avec `disc` (le levier). La vapeur ne s'arrête jamais net : `steam` descend en ≥ 0,8 s.

**Sons** : la grille `sfx` est dans `episode.json` (dans les souffles) ; le `monteur-son` pose ensuite les sons du sujet (`071-ebullition`, `071-clac`, `071-disque`, `071-vapeur-couvercle`, `071-a-sec` — **ces deux derniers, forts, sur le bus `fx`**). Les actes ne touchent pas à `sfx`.

**La boucle** : fin.js revient sur `POSE0` et `FIRST` (`D.loop`, `rewind` 86,67) ; la dernière image est la première.

## acte1.js

**01 MENACE — 0 → 18,40** (accroche, promesse, scène). `setAct(tl, 1, 0)`, `D.captionStyle({ hit: 0.25 })`. Un mouvement par phrase ; dans l'accroche, deux coupes au plus.

| Instant | Voix | Plan (pose) | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 0 → 0,80 | Ta bouilloire (0,33) | `POSE0`, poussée lente (d 124 → 112, `glide` à vérifier à 0,3 et 0,7 s) | la bouilloire ≈ 40 % sous le titre, le panache du bec allumé en contre-jour | `FIRST` : `boil` 1, `steam` 1, `rocker` 1 |
| 0,80 → 1,28 | s'éteint (0,80) | même plan | le voyant au pied de la poignée | `rocker` 1 → 0 sur `off` (0,05 s), `boil` 1 → 0,4 (1,5 s), `steam` 1 → 0,6 |
| 1,28 → 2,64 | sans aucun *thermomètre* (1,72) | travelling-plongée vers `VIEW.cuve` (arrivé ≈ 2,2) | la cuve ≥ 60 % | `see` 0 → 1 (1,3 → 1,75) : l'eau sur la plaque nue, aucune sonde ; `punch` 1,72 |
| 2,64 → 3,85 | Elle écoute la +vapeur+ (3,12) | on glisse vers `VIEW.conduit` | la poignée et le conduit ≥ 50 % | `see` → 0,4, `inside` 0 → 1, `jet` 0 → 1 (2,9 → 3,5), `litDisc` 0,6 |
| 3,85 → 4,60 | Clac (3,95) | coupe 3,85 → `VIEW.disc` (CLOSE) | le disque ≥ 50 % | `disc` 0 → 1 sur `clac` 3,95 ; `jolt` léger ; `chip-disque` 4,6 → 6,4 |
| 4,60 → 6,95 | un disque de métal qui ne touche même pas l'eau | recul le long du conduit (`VIEW.disc` → d ≈ 60, el 10) | le disque en bas, l'eau loin au-dessus (`see` 0,5) | `jet` 1, `litDisc` 0,6 |
| 7,07 → 8,60 | Et si ton couvercle ferme mal (7,48) | montée vers `VIEW.lid` | le couvercle ≥ 55 % | `inside`, `see` → 0 ; `lid` 0 → 0,12 sur `couvercle` (0,3 s), `steam` 0,8 par la fente ; `chip-couvercle` 7,6 → 8,9 |
| 8,68 → 9,82 | qui la *coupe* ? (8,96) | `VIEW.lid`, poussée | la fente qui fume | `punch` 8,96 |
| 9,82 → 11,30 | Tu as quitté la cuisine (10,14) | coupe 9,82 → `VIEW.room` | la cuisine, toi au fond à droite, la bouilloire qui fume près de la fenêtre | `STAGED` + `lid` 0,12, `rocker` 1, `boil` 0,8, `steam` 1 ; `you` 1, `leave` 0 → 1 (10,0 → 11,4) ; `chip-toi` 10,3 → 11,2 |
| 11,30 → 13,90 | L'eau bout (11,62), la vapeur fuit par le couvercle (12,66) | travelling de `VIEW.room` vers `VIEW.lid` élargi (d ≈ 70), arrivé ≈ 12,6 | le panache de la fente ≥ 50 % | `boil` 1 ; `lost` 0 → 1 sur `fuit` (0,6 s) ; `chip-fuite` 12,8 → 13,8 |
| 13,90 → 15,15 | mais aucun *clac* (14,46) | coupe 13,90 → `VIEW.conduit` | le conduit vide, le disque immobile | `inside` 1, `jet` 0, `disc` 0 ; `punch` 14,46 |
| 15,15 → 18,40 | Donc l'eau baisse (15,58), et la résistance va chauffer à +sec+ (17,50) | coupe 15,15 → `VIEW.cuve` de côté (el 6, d 46), lente orbite | la cuve ≥ 60 % | `inside` 0, `see` 1 ; `water` 1 → 0,45 (15,4 → 17,8) ; `hot` 0 → 0,3 (16,4 → 17,9) ; `chip-sec` 16,9 → 18,2 |

**Couture de sortie** : à 18,40, acte2.js coupe sur `VIEW.whole` avec `BENCHED`. Rends `see`, `inside`, `you` comme tu veux : la coupe les remet.
**Grille 10 → 25 s** : 10,1 toi · 11,6 l'eau bout · 12,7 la vapeur rougit · 13,9 coupe · 14,5 aucun clac · 15,2 coupe · 15,6 l'eau baisse · 17,5 à sec · 18,4 coupe.

## acte2.js

**02 AUTOPSIE (1/2) — 18,40 → 29,85** (ouvre, eclate). `setAct(tl, 2, t.ouvre)`.

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 18,40 → 19,43 | Alors… on (18,52–19,31) | coupe 18,40 → `VIEW.whole`, immobile | la bouilloire entière ≈ 60 %, pleine, la cuisine reculée | `BENCHED` + `water` 0,45, `lid` 0, `rocker` 0, `hot` 0 |
| 19,43 → 20,90 | l'ouvre (19,43) | recul `VIEW.whole` → `VIEW.exploded` (1,6 s, `sine.inOut`, ≤ 15° de rotation) | l'éclaté entier dans 440–1160 | `explode` 0 → 1 sur `explode` (1,1 s, `power3.out`, la cascade est dans `explodeOf`) |
| 20,91 → 22,70 | Sous la cuve, la résistance (21,87) | glissé vers le fond éclaté (d ≈ 70) | l'élément ≥ 40 % | `hot` 0 → 0,35 → 0 (21,9 → 22,7 : son geste, il rougit et s'éteint) ; callout Résistance |
| 22,79 → 23,95 | Le couvercle ferme tout (23,39) | remontée vers le couvercle éclaté | le couvercle au-dessus du corps | `lid` 0,3 → 0 sur `ferme` (0,25 s) ; callout Couvercle |
| 24,07 → 26,50 | sauf un petit conduit (24,75), qui descend jusqu'en bas (26,19) | on descend le long de la poignée éclatée | le conduit ≥ 40 % de la hauteur | `inside` 1 (la poignée en verre), `jet` 0 → 1 (24,8 → 26,2) ; callout Conduit |
| 26,63 → 29,85 | Et au bout… le cœur (27,63) : un +disque+ de métal (28,43) | `VIEW.heart` (CLOSE), arrivé à 27,5 | le disque ≥ 40 %, le plus éclairé du cadre | `litDisc` 0 → 1 sur `coeur` ; `chip-coeur` 27,7 → 29,7 |

**Couture de sortie** : 29,85, `VIEW.heart`, `explode` 1, `inside` 1, `litDisc` 1, `jet` 1. acte2b.js en part sans coupe.
**Grille 18 → 25 s** : 18,4 coupe · 19,4 l'éclaté · 21,9 l'élément rougit · 23,4 le couvercle claque · 24,8 le conduit s'allume.

## acte2b.js

**02 AUTOPSIE (2/2) — 29,85 → 46,03** (principe, repos). Pas de `setAct`.

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 29,96 → 30,95 | Pourquoi il claque ? | de `VIEW.heart` vers `VIEW.section` (1,1 s) : on suit le disque qui grandit | le disque qui devient la coupe ≥ 60 % | `section` 0 → 1 (29,9 → 30,9), `litDisc` → 0 |
| 31,02 → 31,95 | C'est un *bilame* (31,39) | `VIEW.section`, orbite lente | les deux couches | `punch` 31,39 |
| 32,12 → 34,95 | deux métaux collés, qui gonflent différemment à la chaleur (34,31) | orbite de profil (az −24 → −6) | la coupe sous le chiffre (y 800–1160) | **keyFigure** 2 « métaux » 31,97 → 34,9 ; `warm` 0 → 0,85 (33,1 → 34,6) |
| 34,99 → 37,38 | Alors, sous **cent** degrés (35,47), il se retourne d'un coup (37,00) | même plan | la coupe | **keyFigure** < 100 « degrés » 35,32 → 37,35 ; `disc` 0 → 1 à 36,85 (0,06 s), la tige poussée |
| 37,38 → 40,75 | Avant l'ébullition, très peu de vapeur : le disque ne chauffe pas (40,07) | coupe 37,38 → `VIEW.conduit` | la poignée et la cuve ≥ 60 % | `STAGED` + `section` 0, `explode` 0, `disc` 0, `warm` 0,3, `lid` 0, `inside` 1, `see` 0,5, `water` 1, `boil` 0,3, `steam` 0,15, `jet` 0,15 ; `chip-froid` 38,6 → 40,6 |
| 40,83 → 43,30 | Puis l'eau bout (41,47), et un jet file vers lui (42,15) | descente le long du conduit vers le disque | le jet ≥ 40 % | `boil` 1, `steam` 0,7 ; `jet` 0,15 → 1 (41,9 → 42,9) ; `chip-jet` 42,3 → 43,3 |
| 43,40 → 46,03 | Sauf qu'aujourd'hui, ce jet sort (44,83) par ton *couvercle* (45,38) | remontée du conduit à `VIEW.lid` | le couvercle entrouvert, le panache rouge | `lid` 0 → 0,12 (43,5), `water` → 0,2, `jet` 1 → 0 (43,8 → 44,6), `lost` 0 → 1 sur `sort`, `inside`, `see` → 0 ; `chip-perdu` 44,9 → 45,9 ; `punch` 45,38 |

**Couture de sortie** : 46,03, `VIEW.lid`, `lid` 0,12, `lost` 1. acte3.js coupe.

## acte3.js

**03 RÉPONSE — 46,03 → 61,49** (zero, reponse). `setAct(tl, 3, t.zero)` ; le chrono saute (main.js).

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 46,03 → 48,25 | *Zéro* (46,15). La dernière goutte s'évapore (47,46) | coupe 46,03 → contre-plongée dans la cuve (`VIEW.cuve`, el −10, d 34) | la plaque sèche ≥ 60 % sous le chiffre | `STAGED` + `see` 1, `water` 0,03 → 0, `drop` 0 → 1 (46,9 → 48,0), `hot` 0,4 → 0,7, `lid` 0,12, `rocker` 1, `steam` 0,3 ; **keyFigure** 0 46,07 → 48,2 ; `jolt` 46,15 |
| 48,31 → 50,10 | Plus rien ne refroidit la résistance (48,79) | coupe 48,20 → `VIEW.under` | l'élément et la plaque ≥ 60 % | `inside` 1, `current` 1, `hot` 0,7 → 0,9, le disque immobile |
| 50,15 → 51,98 | donc le fond surchauffe (50,95) | poussée sur `VIEW.under` | la plaque rouge | `hot` → 1 ; `chip-fond` 50,9 → 51,9 |
| 51,98 → 57,30 | Mais contre le fond, une deuxième pièce attend (53,87), réglée bien plus haut : un bilame, ou un fusible (56,51) | coupe 51,98 → `VIEW.safety` (d 18), lente approche | la sécurité ≥ 40 %, la plaque rouge au-dessus | `litSafety` 0 → 0,6 (53,6) ; `chip-securite` 55,6 → 57,2 |
| 57,39 → 58,27 | Il chauffe (57,55) | `VIEW.safety` d 12 | la coupelle | la coupelle rougit (lu de `hot`), `jolt` léger |
| 58,27 → 59,05 | Il +lâche+ (58,43) | **même plan, sans coupe** : le claquement dans le cadre | les contacts qui s'écartent, en grand | `trip` 0 → 1 sur `trigger` 58,38 (0,05 s) ; `jolt` 0,9 ; `blip("#flash", …, ≤ 0,08)` ; `punch` 58,43 |
| 59,11 → 60,30 | Le courant est coupé (59,60) | recul vers `VIEW.under` | les fils | `current` 1 → 0 (59,2 → 59,5) ; `hot` 1 → 0,2 (59,3 → 60,9) ; `mood` 1 → 0 sur 59,6 ; `chip-coupe` 59,3 → 60,3 |
| 60,38 → 61,49 | Elle se tait (60,75) | recul vers `VIEW.sunlit` (d 110) | la bouilloire entière, calme | `see`, `inside` → 0 ; `rocker` 0 ; `steam` → 0 (≥ 0,8 s) ; `room` 1 |

**Point 7** : « Il lâche » est le plan le plus fort du film — le plus grand, le plus mobile, le plus éclairé (la plaque rouge, l'élément, l'éclat du claquement).
**Couture de sortie** : 61,49, fin.js coupe.

## fin.js

**Chute, commentaire, like, prochain dossier, boucle — 61,49 → 87,7.**

| Instant | Voix | Plan | Sujet / part du cadre | État / habillage |
| --- | --- | --- | --- | --- |
| 61,49 → 65,55 | Voilà son secret : ce clac (62,89) n'est *pas* (63,45) sa sécurité. C'est son travail (64,81). | coupe 61,49 → `VIEW.disc` reculé (d 30) | le disque ≥ 40 % sous le titre barré | `STAGED` + `inside` 1, `water` 0, `trip` 1, `rocker` 0, `lid` 0,12, `mood` 0 ; `disc` 0 → 1 sur « clac » 62,89 ; `retitle` (Ce clac / Sa sécurité → Son travail : `strikeAt` 63,45, `swapAt` 64,76) ; `D.verdict(63,45)` ; `punch` 63,45 |
| 65,64 → 68,20 | La vraie attend le jour où tout +rate+ (67,29) | glissé sous la plaque jusqu'à `VIEW.safety` | la sécurité ≥ 40 % | `litSafety` 0 → 1 (veille) |
| 68,20 → 70,50 | Ton couvercle ferme mal : qui la coupe ? | coupe 68,20 → `VIEW.lid` | la fente | `inside` 0, `lid` 0,12, `steam` 0,6 |
| 70,56 → 73,00 | Pas le disque : la pièce cachée (71,85) contre le fond | descente jusqu'à `VIEW.under` | la sécurité désignée | `inside` 1, `litSafety` 1 |
| 73,12 → 76,70 | En commentaire : ton couvercle se ferme d'un clic (75,13)… ou pas ? (75,93) | coupe 73,00 → `VIEW.lid` (CLOSE, d 30) | le loquet du couvercle ≥ 50 % | `inside` 0, `steam` → 0 ; `lid` 0,12 → 0 sur `clic` (0,12 s) ; `duelCall` from 73,0, `aAt` `clic` (« D'un clic », veille), `bAt` `ou` + 0,13 (« Pas », signal), to 76,5 |
| 76,79 → 79,70 | +Like+ : pour celui qui laisse toujours le couvercle ouvert | coupe 76,70 → `VIEW.sunlit` reculé (d 120), orbite lente | la bouilloire entière, couvercle grand ouvert | `lid` 0 → 1 (76,9 → 77,6) ; `likeCall` 76,79 → 79,47 ; pas de main (mannequin) |
| 79,80 → 85,97 | +Abonne-toi+ : prochain dossier, un *feu rouge*… (80,69) | orbite lente continue | la bouilloire sous le panneau | `nextFile` (showAt 80,54, factAt 81,4, hideAt 85,6) |
| 85,97 → 87,7 | Et pendant que tu attends… | coupe 85,97 près de `POSE0` (d × 1,1), `D.loop` (`rewind` 86,67) | la première image | `FIRST` |

## Les candidates de la première image

Quatre, sur `FIRST` (couvercle fermé, `boil` 1, `steam` 1, `rocker` 1) sauf indiqué, à 0,04 s. Notées sur bouchons gris (planche `.cache/planches/071/architecte/p3.jpg`) : à reprendre sur la planche des vrais décors et de l'habillage, à côté de `docs/standard/064-planche.jpg`. Les six points : 1 événement en cours · 2 perspective basse · 3 menace derrière · 4 forme reconnue, vue d'où on ne la voit jamais, 40 % · 5 système déjà là · 6 bouge par son sujet.

| | Candidate | Éclairé (bouchon) | 1 | 2 | 3 | 4 | 5 | 6 | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A** | **Contre-jour côté poignée** (choisie provisoirement, `POSE0`) | 54 % | ✓ | ✓ | ½ | ✓ | ✓ voyant | ✓ | la fenêtre derrière à gauche, le panache du bec allumé par derrière ; le sujet plein sur son halo |
| B | Le bec au soleil | 43 % | ✓ | ✓ | ✗ | ✓ | ½ | ✓ | le jet de vapeur vient vers nous, la bouilloire pleine au soleil ; la fenêtre est derrière la caméra |
| C | La cuve aux rayons X | 59 % | ✓ | ½ | ½ | ½ | ✓ disque | ✓ | les bouillons vus dedans, le disque vert au pied ; le héros n'est plus plein (point 1 du 064) |
| D | La poignée et le disque | 72 % | ✓ | ✓ | ½ | ½ | ✓ | ✓ | la fenêtre en plein cadre derrière, le conduit et le disque vert ; la poignée cache le corps |

Le point 3 (la menace) : le seul danger visible de l'image 0 est la vapeur qui part ; si la planche des vrais décors le demande, essayer A avec `lost` 0,25 (un liseré signal dans le panache) — jamais au prix du blanc du corps.

Poses prêtes à coller dans un `essais.json` :

```json
[
 {"at":0.04,"label":"A contre-jour poignee","pose":{"tx":-1,"ty":15,"tz":0,"d":124,"az":44,"el":-3,"fov":40,"shift":-95}},
 {"at":0.04,"label":"B bec au soleil","pose":{"tx":-4,"ty":15,"tz":0,"d":112,"az":-56,"el":-3,"fov":42,"shift":-95}},
 {"at":0.04,"label":"C cuve X","pose":{"tx":0,"ty":13,"tz":0,"d":118,"az":24,"el":5,"fov":40,"shift":-95},"state":{"see":0.7,"inside":0.6,"jet":0.8,"litDisc":0.6}},
 {"at":0.04,"label":"D poignee disque","pose":{"tx":5,"ty":13,"tz":0,"d":118,"az":74,"el":-2,"fov":40,"shift":-95},"state":{"inside":0.7,"jet":0.8,"litDisc":0.7}}
]
```

Deux sont pleines sur leur halo (A, B). Sur bouchons, la bouilloire tient y ≈ 840–1400 (≈ 38 % de la largeur) : le socle passe sous les cartes d'accroche (1186–1542), le corps, le couvercle et la vapeur restent au-dessus.
