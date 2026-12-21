# 081 · Radar tourelle — le plan des actes

Voix réelle 63,7 s, **figée** (`npm run script -- 081`). Contrat : `src/world.js`. Lis ce haut, puis **ta** section et les coutures voisines. **Ne lance jamais `npm run voice`.** Les actes existent en squelettes (coupes et poses seules) : tu les réécris.

## Le haut commun

- **L'histoire en une image** : rien ne s'éclaire, et pourtant c'est fait. Le film cache le flash jusqu'à 42 s, puis montre la même route deux fois : ton œil, la caméra.
- **La caméra ne s'arrête jamais** : `npm run camera -- 081` ✗ au-delà de 10 % d'image quasi fixe ou d'une plage fixe de 1,5 s **bloque le film**. `D.path([[instant, pose], …])` dans chaque plan, départ et arrivée lancés, 6 à 15° entre deux clés, une clé toutes les 1 à 2,5 s. Aucune pause voulue.
- **`follow` 1** : la caméra, la lumière et les ombres roulent avec ta voiture ; la pose s'écrit comme si `you` valait 0. Il ne change que sur une coupe. Dans un `essais.json`, une `pose` tenue ne suit pas : ajoute `100 × you` à `tz`.
- **Les voitures roulent dans tous les plans de route** (`you`, `him` en `none`) : vraie vitesse 32 m/s et 25 m/s ; au ralenti, 4 à 15 m/s suffisent, mais jamais zéro sauf l'arrêt sur image de 43,1 → 45,2.
- **Une coupe se pose dans un souffle, avant sa phrase**, par repères (`D.times`), jamais en dur. Un plan qui commence par une coupe dit **tout** son état (`{ ...STAGED, … }`, `{ ...BENCHED, … }`).
- **Recalé sur l'onde de `voix.wav`** (les repères sont parfois en retard sur le son) : « Zéro » sonne à **36,74** (repère 36,87) · « Vous passez » 37,34 (37,46) · « rien » (lui) **40,14** (40,35) · « La caméra » 44,06 (44,12) · « invisible » ≈ **32,85** (33,06) · « Tu fonces » 61,40 (61,51) · « Like » 55,52, juste. Les gestes posés sur ces mots se calent sur l'onde : `t.mot - écart`, écrit en commentaire.
- **« Alors… on l'ouvre. » est seule dans son plan** : `tobench` a été avancé à 13,26 (il tombait à 14,11, entre « Alors… » et « on ») ; `explode` reste sur « on », **14,24**.
- **Le mot qui frappe** (`D.punch(t, 0.06)`, un par phrase au plus, jamais sur une coupe) : `flasher` 0,68 · `tienne` 6,86 · `vingt-cinq` 9,16 · `trancher` 12,35 · `aigu` 23,95 · `vite` 39,20 · `si` 44,91 · `pas` 47,44 · `suivait` 49,04 · `pied` 57,22.
- **Une seule chose dans la zone haute** (436–790) : titre-choc jusqu'à ≈ 4,0, puis chiffre géant, étiquette ou panneau ; sorti avant la coupe. Étiquettes (index.html, XL) : `chip-points chip-retenue chip-lui` · `chip-antenne chip-camera chip-projecteur chip-calculateur` · `chip-onde chip-echo chip-ligne` · `chip-trop chip-lui2 chip-infra chip-oeil chip-vue`. **Un seul organe nommé par plan.**
- **L'en-tête** (main.js, rien à faire) : T+1,2 s à l'accroche, T−1,0 à la promesse, T−3,0 à la scène, tenu à ≈ T−0,6 pendant l'autopsie (il descend encore), 0 sur « Zéro ». À droite : limite 90, toi 115 km/h (vitesse retenue).
- **Fait** : jamais de fréquence de la tourelle, de nombre de voies ou de voitures suivies, de distance, de marge ni de conseil ; aucun flash visible à l'œil, `#flash` interdit ; les gens restent des silhouettes, aucune main.
- Poses de `VIEW` **réglées sur des bouchons** : pars de celles que rendent les journaux des décors.

## Les chiffres géants (`keyFigure`, trois)

| Repère | Valeur | Unité | Au-dessus | Ton | Entrée → sortie | Source | Le plan dessous |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `scene:vingt-cinq` +0,1 (9,26), `count` 0,3 | 25 | de trop | « Limite 90 » | signal | 8,96 → 9,98 | 115 − 90, service-public F19460 | ta voiture à hauteur de roue, sous y 800 |
| `principe:90` +0,3 (27,28), `count` 0,5 | 90 | kilomètres-heure | « exemple : radar à 24 GHz » | ink | 26,8 → 27,85 | exemple de calcul (f₀ 24,125 GHz) | la calandre et l'écho qui se tasse |
| `principe:4` (28,42), `prefix` « + », `count` 0,6 | 4000 | vibrations par seconde | « exemple : radar à 24 GHz » | veille | 27,9 → 30,2 | 4 023 Hz, contre-vérification | le même, `tight` 1 |

135 € est déjà dans le titre-choc : pas de chiffre géant à l'accroche. Vérifie que `principe:4` attrape bien « 4 000 » (table de `npm run script`), sinon `principe:environ` + 0,46.

## acte1.js

01 MENACE ; **0 → 13,26** (`tobench`). Entrée : `POSE0` et `FIRST`, sans coupe. `D.captionStyle({ hit: 0.25 })`.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 0 → 1,3 | « Tu te fais *flasher*. » | `POSE0`, `follow` 1, `you` −39 → −52 : les deux voitures foncent vers nous, la caméra recule un peu moins vite qu'elles (elles grossissent dès l'image 1) ; le cadre signal cherche (`lock` 0) puis claque sur `flasher` (`lock` 1 en 0,08 s, `punch`) | les deux voitures ≈ 95 %, la tienne ≈ 45 % ; tourelle nette entre elles |
| 1,3 → 4,12 | « Aucun éclair. 135 euros, deux points en *jeu*. » | même plan : sur « éclair », la caméra glisse et monte vers la tourelle, noire : rien ; puis retombe sur ta calandre ; `chip-points` accrochée à ta voiture (`D.chip` sur `A.you`, sous y 800) 3,3 → 3,98 | tourelle ≈ 12 %, puis ta voiture ≈ 70 % |
| 4,12 → 7,3 | « Deux voitures. Le radar +tourelle+ n'en retient qu'une : la *tienne*. » | **coupe 4,06** (souffle 3,98 → 4,16) : `VIEW.over`, `STAGED`, `you` 34 → 8 : on est au-dessus de la tourelle, elles arrivent ; deux cadres (`frameYou` `frameHim` 1, `lock` 0) sur « Deux voitures » ; sur « une » 6,22 les deux se resserrent, sur `tienne` 6,86 le sien s'éteint, le tien claque en signal | tourelle en bas ≈ 45 %, chaque voiture ≈ 20 → 32 % |
| 7,3 → 8,33 | « Comment il sait ? » | **sans coupe** : la caméra redescend devant la tête de la tourelle, vitre noire, les voitures filent dessous | tête ≈ 60 % |
| 8,33 → 10,0 | « Tu *doubles*, vingt-cinq de trop. » | **coupe 8,33** : `VIEW.wheel`, `follow` 1, `you` 96, `him` 88 : tu remontes la sienne ; `blink` 1 ; **chiffre géant** ; `chip-retenue` accrochée à ta voiture après lui, 10,0 → 10,9 | ta voiture ≈ 70 %, sous le chiffre |
| 10,0 → 11,62 | « Ton voisin respecte la limite. » | même mouvement, la caméra passe devant les capots vers lui : `frameHim` 1 (vert) ; `chip-lui` sur `limite` 11,0 → 11,6 | sa voiture ≈ 60 % |
| 11,62 → 13,26 | « La tourelle doit *trancher*. » | **coupe 11,62** (souffle 11,56 → 11,70) : `VIEW.head` de loin (d × 2,6) ; la caméra file sur elle, entre les deux voitures qui passent sous nous ; plein cadre sur `trancher` 12,35 et elle avance encore | tête 25 → 75 % |

**Couture** : la tête fermée, dorée, plein cadre ; acte2 coupe à 13,26 sur la même tête, un peu plus basse et plus de côté.

## acte2.js

02 AUTOPSIE — ouvre, eclate ; **13,26 → 22,10**. **Le plan le plus soigné du film** : planche dédiée de 8 instants (13,9 → 16,7), à côté du 064, avant de monter la suite.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 13,26 → 14,24 | « Alors… » | **coupe 13,26** : `VIEW.show`, `BENCHED` ; dérive lente, jamais nulle ; les phares d'une voiture balaient le bas du mât ; aucune étiquette | tête ≈ 65 % |
| 14,24 → 15,38 | « on l'ouvre. » | `explode` 0 → 1 en 1,3 s, `none` (la cascade est dans `EXPLODE`) : façade, capot, antenne, caméra, projecteur, puis le calculateur ; la caméra recule et tourne avec (`VIEW.exploded` à 15,4), puis continue | toutes les pièces ≈ 85 %, aucune hors cadre |
| 15,38 → 16,81 | « Une antenne lance ses ondes. » | sans coupe : on glisse vers `VIEW.antenna` ; `hiAnt` 1 à 15,55, `wave` 0 → 1 sur `lance` 15,91 ; `chip-antenne` 15,6 → 16,7 | antenne ≈ 45 % |
| 16,81 → 18,42 | « Chaque voiture renvoie son écho. » | **coupe 16,81** : au-dessus de la route, de trois quarts face aux deux voitures (`VIEW.front` plus haut : el 14, d ≈ 1300, `follow` 1) ; `wave` 1 les touche sur `voiture` 17,1 ; `echoYou` puis `echoHim` partent sur `renvoie` 17,59 : deux échos, deux voitures | les deux voitures ≈ 85 % |
| 18,42 → 20,25 | « Une caméra, un projecteur. » | **coupe 18,42** : `VIEW.optics`, `BENCHED`, `explode` 1 ; `hiCam` sur `caméra` 18,66, puis `hiCam` 0 et `hiPro` 1 sur `projecteur` 19,6 ; la caméra descend de l'une à l'autre ; `chip-camera` 18,65 → 19,35, `chip-projecteur` 19,6 → 20,2 | l'organe nommé ≈ 45 % |
| 20,25 → 22,10 | « Au cœur : le +calculateur+. » | **sans coupe**, on passe derrière eux : `VIEW.brain` ; `feed` 0 → 1 de 20,4 à 21,2, les deux filets entrent ; `hiCpu` 1 sur `calculateur` 21,1 ; `chip-calculateur` 21,1 → 21,95 | calculateur ≈ 55 % |

**Couture** : les deux traces vertes sur la carte ; acte2b coupe à 22,10 sur le même vert, l'écho au nez de ta voiture.

## acte2b.js

02 AUTOPSIE — principe, repos, **seuil** ; **22,10 → 36,66** (`tozero`).

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 22,10 → 24,2 | « Plus tu files, plus ton écho revient +aigu+, » | **coupe 22,0** : `VIEW.profile`, `follow` 1, `pal` 0, `you` 190 → 30 sur tout le principe, **elle accélère** (`power1.in`) ; `wave` 1 arrive large, `echoYou` 1 repart ; `tight` 0 → 0,6 de 22,5 à 24,2 ; `chip-onde` 22,4 → 23,1, puis `chip-echo` 23,3 → 24,3 (l'une après l'autre) | ta voiture ≈ 45 %, les fronts ≈ 45 % |
| 24,2 → 25,82 | « comme une sirène qui approche. » | même mouvement : la caméra passe devant le nez, l'écho vient sur nous, fronts qui défilent de plus en plus serrés (pas de sirène à l'image) | fronts ≈ 80 % |
| 25,82 → 30,31 | « Radar courant, à 90 : environ +4 000+ vibrations de plus par seconde. » | **coupe 25,82** : profil franc et bas, les deux ondes l'une au-dessus de l'autre : ce qui part, large ; ce qui revient, serré ; `tight` 0,6 → 1 sur `4 000` ; **deux chiffres géants** à la suite ; orbite lente 12° | nez + les deux ondes, y 800 → 1160 |
| 30,31 → 33,44 | « Il suit chaque voiture à la trace, jusqu'à une ligne *invisible*. » | **coupe 30,31** : `VIEW.plunge`, `STAGED`, `you` 38 `him` 38 ; `traceYou` `traceHim` 0 → 1 dès 30,5 : deux rubans distincts, un par voie ; la caméra recule devant elles et **découvre** la ligne : `line` 0 → 1 à 32,8 (l'onde, pas le repère) ; `chip-ligne` 32,85 → 33,4 | voitures + rubans ≈ 85 % |
| 33,44 → 36,66 | « Et ce flash que personne n'a vu… +abonne-toi+, et regarde. » | **le seuil, dans le même mouvement, sans coupe, sans panneau, sans étiquette** : la caméra plonge vers la ligne et accélère, les rubans arrivent (`you` `him` → 2), la vitre noire du projecteur passe en haut du cadre ; le chrono court. `followCall(tl, { from: t.suis, to: t.tozero - 0.1 })` sur `abonne` 35,45 : le nom du compte s'allume, chevrons `#rail-seuil` | la ligne et les deux nez grandissent : 50 → 90 % |

**Couture** : lancée, au ras de la ligne, les deux voitures à deux mètres ; acte3 coupe à 36,66 au même endroit, plus bas.

## acte3.js

03 RÉPONSE ; **36,66 → 46,99**. `setAct(tl, 3, t.zero)`. En coupes, chaque plan lancé. **L'écran partagé est le plan le plus fort du film.**

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 36,66 → 38,45 | « *Zéro*. Vous passez ensemble. » | **coupe 36,66** : `VIEW.line`, `you` 0,6 `him` 0,6 ; les deux essieux passent la ligne **à la même image**, 36,74 ; la ligne bat une fois ; les voitures passent la caméra au ralenti (0,6 → −2,5) ; `jolt` 0,4 | les deux voitures ≈ 95 % |
| 38,45 → 40,72 | « Toi : trop *vite*. Lui : rien. » | sans coupe : on se tourne vers toi, `guilt` 0 → 1 sur `vite` 39,1 (ruban et cadre au signal), `chip-trop` 38,5 → 39,5 ; puis vers lui : `chip-lui2` 39,65 → 40,6, `traceHim` et `frameHim` s'effacent sur « rien » 40,14 | celle dont on parle ≈ 65 % |
| 40,72 → 42,0 | « Il garde ta +trace+. » | **coupe 40,72** : `VIEW.brain`, `BENCHED`, `explode` 1, `hiCpu` 1, `feed` 1, `guilt` 1 ; `keep` 0 → 1 sur `trace` 41,5 : une trace s'éteint, la tienne file vers la caméra | calculateur ≈ 60 % |
| 42,0 → 42,97 | « Flash +infrarouge+ : » | **coupe 42,0** (42,03 au plus tard) : `VIEW.window`, tourelle **refermée**, `burst` et `ir` 0 → 1 en 0,08 s sur `trigger` 42,29, la caméra pivote avec la nappe vers la route ; `chip-infra` 42,3 → 42,95 (« Invisible pour toi ») ; ta voiture arrêtée dans l'instant, `you` 0 | vitre ≈ 60 %, puis la nappe |
| 42,97 → 44,0 | « ton œil ne voit rien. » | **coupe 42,97** : `VIEW.plate`, `follow` 1, `you` 0 `him` −0,6, `ir` 0, `dark` 1, **`split` 0,5** : la même voiture coupée en deux par le trait, sa moitié gauche au crépuscule, l'autre en gris clair ; `chip-oeil` à gauche 43,1 → 43,95 ; travelling avant qui ne s'arrête pas | ta voiture ≈ 90 % |
| 44,0 → 45,16 | « La caméra, +si+. » | sans coupe : `split` 0,5 → 1, `power3.inOut`, de 44,1 à 44,75 ; la caméra pousse jusqu'à la plaque, nette, sur `si` 44,8 ; `chip-vue` 44,2 → 45,05 ; `punch` | plaque 25 → 55 % |
| 45,16 → 46,99 | « À Rennes, un agent vérifie. » | **coupe 45,16**, raccord sur la même image : l'écran de Rennes la montre (`SET.DESK`, `VIEW.desk` de près, d ≈ 90), et la caméra recule derrière la silhouette assise ; un cadre vert se pose sur la plaque sur `vérifie` 46,26 ; `mood` 0 | écran 95 → 60 % |

**Couture** : ta voiture sur l'écran ; fin.js coupe à 46,99 sur la vraie, dans l'instant du flash.

## fin.js

Chute, ce qui est dû, like, prochain dossier, boucle ; **46,99 → 63,7**. **La fin ne redemande pas l'abonnement** (la voix ne le dit pas, le panneau le montre).

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 46,99 → 49,94 | « Il ne t'a *pas* flashé par surprise. Il te +suivait+ déjà. » | **coupe 46,99** : devant la ligne, `STAGED`, `frameYou` 1, `lock` 1, `you` 0 : **la scène se rembobine**, `you` 0 → 45 (`power2.inOut`), le cadre reste sur elle ; sur `suivait` 49,04 tout le ruban s'allume d'un bout à l'autre (`traceYou` 0 → 1, 0,3 s) ; `retitle` « T'a surpris » barré sur `pas` 47,44, « Te suivait » à 48,95, sorti à 49,6 ; `D.verdict(t.pas)` | ta voiture ≈ 60 → 35 %, puis le ruban sur toute la hauteur utile |
| 49,94 → 51,77 | « Comment il sait ? Une trace +chacun+. » | **coupe 49,94** : `VIEW.plunge` plus haut ; `traceYou` et `traceHim` côte à côte, jamais croisés, le tien s'allume sur « Une », le sien sur « chacun » | les deux rubans ≈ 80 % |
| 51,77 → 55,35 | « En +commentaire+ : l'avis arrive, tu demandes la *photo*… ou tu +paies+ ? » | **coupe 51,72**, raccord du ruban sur le bord de l'enveloppe : `SET.TABLE`, `seal` 0 → 1 sur `avis` 52,79, `open` 0 → 1 de 53,3 à 53,9 ; `duelCall` : A « La photo » sur `comment:photo` 54,02, B « Je paie » sur `comment:paies` 54,98 ; sorti à 55,3 ; **le film ne répond pas** ; orbite lente | enveloppe, photo, carte ≈ 80 %, y 800 → 1160 |
| 55,35 → 57,5 | « +Like+ : pour qu'un proche lève le *pied*. » | **coupe 55,35** : `VIEW.chase`, `follow` 1, `you` −60 `him` −72, il est devant toi à droite ; la tienne ralentit (`brake` 1 sur `lève` 56,9) et reste derrière lui ; `likeCall` 55,55 → 57,2 | ta voiture ≈ 45 %, sous le panneau |
| 57,5 → 61,31 | « Prochain dossier : ton *sapin*. Sec, il s'embrase en trente secondes. » | **coupe 57,5**, raccord feux stop → guirlandes : `SET.TREE` ; `burn` 0 → 0,15 sur `Sec` 59,45, → 1 de 59,95 à 61,1 ; `nextFile` 57,83 → 60,95 ; travelling avant et orbite | sapin ≈ 60 %, sous le panneau |
| 61,31 → 63,7 | « Tu fonces vérifier, et là… » | **coupe 61,31** (`toloop`), la lueur devient deux phares : `{ ...FIRST, you: FIRST.you + 9, him: FIRST.him + 9 }`, depuis plus loin et plus de côté ; `D.loop({ at: t.toloop, … })` : la caméra arrive sur `POSE0` déjà lancée ; roues au même angle qu'à l'image 0 | = première image |

Vérifié sur le squelette : 63,65 s et 0,04 s sont superposables (hors titre-choc).

## Les candidates de la première image

`.cache/planches/081/architecte/candidates.json` (poses absolues et états, `at` 0,04), prêt pour `look --file`. Planche sur bouchons : `p3.jpg`. **À retirer sur décors finis et habillés, à côté de `docs/standard/064-planche.jpg`.**

| | **B « de face, mât derrière »** (`POSE0`) | A « par l'arrière, tourelle devant » | C « ras de roue, de face » | D « depuis la tourelle » |
| --- | --- | --- | --- | --- |
| Éclairé (bouchons, 0,04 s) | **47 %** | 32 % | 58 % | 86 % |
| 1 événement en cours | ✓ elles foncent sur nous, le cadre cherche | ✓ elles s'éloignent vers elle | ✓ | ✓ |
| 2 perspective basse | ✓ | ✓ | ✓ la plus basse | ✗ plongée |
| 3 la menace derrière | ✓ entre les deux voitures, à contre-jour | devant : on y va | ✗ hors champ | la menace, c'est nous |
| 4 forme reconnue ≥ 40 % | ✓ la face, les phares | ✓ hayon et skis | ✓ énorme | moyen, ≈ 25 % |
| 5 le système déjà là | ✓ entier, net | ✓ entier, sa vitre noire de face | ✗ | ✓ énorme |
| 6 bouge par son sujet | ✓ vers nous | ✓ moins : elles partent | ✓ | ✓ |
| **Note** | **6** | 5 | 4 | 4 |

Mon choix : **B**, conforme au `voir`. **Réserve** : tu as passé le mât (T+1,2 s dans l'en-tête), alors que l'acte 3 te flashe de face avant le mât ; c'est cohérent dans le temps (le flash a déjà eu lieu), pas dans le geste. **A** n'a pas ce défaut et reste la seconde ; si elle est prise : `POSE0` = `VIEW.chase`, `you` −10, `him` −10,6, premières clés de `CLOCK` 0,3 → 0,4.
