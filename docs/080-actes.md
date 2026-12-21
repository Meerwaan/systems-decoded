# 080 · La porte du lave-linge — le plan des actes

Voix réelle 61,17 s (`npm run script -- 080`). Contrat : `src/world.js`. Lire ce haut, puis **sa** section, et les coutures voisines. Ne jamais lancer `npm run voice`.

## Le haut commun

- **L'histoire en une image** : une porte qui tremble entre un enfant et un tambour lancé ; ce qui la tient est une lame de métal chaude. L'acte 3 est **une course** : le tambour qui ralentit contre la lame qui refroidit.
- **La caméra ne s'arrête jamais** : `npm run camera -- 080` ✗ au-delà de 10 % d'image quasi fixe ou d'une plage fixe de 1,5 s **bloque le film**. Donc `D.path([[instant, pose], …])` dans chaque plan, départ et arrivée lancés, 6 à 15° d'azimut ou d'élévation entre deux clés, une clé toutes les 1 à 2,5 s. Pas de suites de `shot` en `sine.inOut`. Aucune pause voulue dans ce film.
- **Une coupe se pose dans un souffle, juste avant sa phrase** (instants donnés ; ils viennent de la voix). Écris-les par repères (`D.times({ x: "beat:mot" })`, écart en secondes), jamais en dur. Un plan qui commence par une coupe dit **tout** son état (`{ ...STAGED, … }`, `{ ...BENCHED, … }`, `{ ...SECTION, … }`) : `spin`, `motor`, `power`, `heat`, `bend`, `slide`, `door`, `grip`, `pull` compris.
- **Le tambour** : `motor: 1, spin: 1` = lancé. Pour l'arrêter : `coast(D, de, à)` (world.js), rien d'autre. Après, il reste arrêté (`motor: 0, spin: 0`) jusqu'à une coupe. Le compteur « Tambour » de l'en-tête lit `spin`.
- **Le mécanisme suit la voix, dans l'ordre vrai** : `power` → `heat` → `bend` (0,35 à 0,85 : le cliquet entre) ; au retour `power` 0 → `heat` baisse → `bend` baisse → le cliquet sort → **alors seulement** `slide` 0 → 1 → **alors seulement** `door` > 0.
- **« Alors… on l'ouvre. » est seule dans son plan**, l'éclaté part **sur « l'ouvre »** (`explode` = 14,67).
- **Le mot qui frappe** (`D.punch(t, 0.06)`, un par phrase au plus, jamais sur une coupe) : `tire` 1,88 · `bloquer` 6,10 · `fort` 11,18 · `courbe` 24,35 · `refroidisse` 30,82 · `encore` 36,14 · `s'arrête` 40,12 · `pas` 43,97 · `photo` 58,59.
- **Une seule chose dans la zone haute** (436–790) : titre-choc jusqu'à 4,54, puis chiffre géant, étiquette ou panneau. Tout est sorti avant la coupe. Étiquettes (index.html, XL) : `chip-verrou chip-fiche` · `chip-crochet chip-resistance chip-bilame` · `chip-metaux chip-tambour chip-lame` · `chip-encore chip-tient chip-libre` · `chip-stop`. Un organe nommé par plan ; **« cliquet » et « coulisseau » ne s'étiquettent pas**, on les voit agir ; ni le sens de la courbure.
- **L'en-tête** (main.js, rien à faire) : T−0:16 qui court, tenu à T−0:02 pendant l'autopsie, repart au seuil, 0:00 sur « Zéro », puis deux minutes accélérées jusqu'à T+2:00 sur « Clac ».
- **Le noir n'est jamais un fond** : l'autopsie se joue devant le hublot allumé. Personne n'est blessé ; aucun gros plan de main ou de visage.
- Poses de `VIEW` **réglées sur des bouchons** : partir de celles que rendent les journaux des décors.

## Les chiffres géants (`keyFigure`, trois)

| Repère | Valeur | Unité | Au-dessus | Ton | Entrée → sortie | Source | Le plan dessous |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `promesse:minutes` −0,25 (6,65), `count` 0 | 2 | minutes | « Machine finie, porte tenue » | veille | 6,6 → 7,75 | Samsung FR, 2 à 3 min | hublot arrêté, verrou dans la tôle, `shift` −150 |
| `principe:minutes` −0,2 (26,62), `count` 0, `prefix` « ≈ » | 2 | minutes | « Pour refroidir » | veille | 26,56 → 28,1 | Whitegoods Help, Electrolux | la lame qui se redresse, y > 800 |
| `reponse:s'arrête` +0,15 (40,27), `from` 1000, `count` 0,95 | 0 | tours par minute | « Le tambour » | veille | 39,26 → 40,64 | EngineerFix (1 000), brevet US4032180 (arrêt complet) | la course, lame devant le hublot, y > 800 |

« Mille tours » est déjà dans le titre-choc : pas de chiffre géant dans l'accroche.

## acte1.js

01 MENACE ; **0 → 13,65** (`tobench`). Entrée : `POSE0` et `FIRST`, sans coupe. `D.captionStyle({ hit: 0.25 })`.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 0 → 2,8 | « Ta machine essore. Ton enfant *tire* la porte. » | `POSE0`, path déjà lancé (az −20 → −27, d 236 → 185) ; tambour en traînées, porte qui tremble dès l'image 1 ; `pull` 0,6 → 1 d'un à-coup sur `tire` 1,88 | machine + enfant ≈ 90 %, hublot ≈ 45 % |
| 2,8 → 4,70 | « Derrière : mille tours par minute. » | même mouvement, sans coupe : on plonge vers le hublot (d 185 → 85, az −34, cible le verre) ; le linge file, l'enfant au bord droit | hublot ≈ 80 % |
| 4,70 → 7,15 | « Même finie, ta machine peut la +bloquer+ encore 2 minutes. » | **coupe 4,70**, raccord sur le rond du hublot : `VIEW.lock` (`kid` 0, `spin` 0, `motor` 0, `power` 0, `pane` 1, `heat` 0,7) : tambour arrêté, le verrou tient toujours ; `chip-verrou` 5,1 → 6,4 ; **chiffre géant** | hublot + verrou ≈ 90 % |
| 7,15 → 9,04 | « Et débranchée… elle *s'ouvre* ? » | **sans coupe** : la caméra longe le flanc de la machine jusqu'à la prise (`VIEW.plug` à 8,2, puis elle avance) ; la fiche sort à 7,95 (`plug` 1 → 0, 0,25 s) et `lamp` 1 → 0,15 ; `chip-fiche` 7,95 → 8,9 | prise + fiche ≈ 45 %, flanc de la machine à gauche |
| 9,04 → 12,5 | « La porte tremble. Ton enfant tire plus fort. Ce qui l'arrête ? » | **coupe 9,04** : `VIEW.scene` (`STAGED`, `spin` 1, `motor` 1, `power` 1, `heat` 1, `bend` 1, `tremble` 1, `pull` 0,4) ; à-coup sur `tire` 10,77 → `pull` 1 à `fort` ; path az −34 → −18, d 168 → 105, vers la poignée | enfant + hublot ≈ 90 % |
| 12,5 → 13,65 | « Un *verrou*. » | **coupe 12,57** : `VIEW.climax` avec `STAGED`, `kid` 0, `pane` 1, `section` 0, `spin` 1, d 48 → 38 : le boîtier fermé, dans la tôle ouverte, qui prend les secousses ; `chip-verrou` 12,78 → 13,5 | verrou ≈ 45 % |

**Couture** : le boîtier au centre, d ≈ 38 ; acte2 coupe à 13,65 sur le même boîtier, à la même place et à la même taille.

## acte2.js

02 AUTOPSIE — ouvre, eclate ; **13,65 → 21,05**. **Le plan le plus soigné du film** : planche dédiée de 8 instants (14,4 → 17), à côté du 064.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 13,65 → 14,67 | « Alors… on » | **coupe 13,65** : `VIEW.show`, `BENCHED` : la pièce tombe en pénombre, le verrou fermé devant le hublot rond ; dérive lente mais jamais nulle | boîtier ≈ 45 %, hublot derrière ≈ 90 % |
| 14,67 → 16,70 | « l'ouvre. Dans beaucoup de machines, » | `explode` 0 → 1 en 1,35 s (`none` : la cascade est dans `EXPLODE`) ; la caméra recule et tourne avec (`VIEW.exploded` à 15,7, puis az −48 → −56) ; aucune étiquette : on regarde | toutes les pièces ≈ 85 % |
| 16,70 → 18,3 | « une pièce bloque le crochet. » | **coupe 16,70** : `VIEW.profile`, `section` 1, `explode` 0, **froid et libre** (`power` 0, `heat` 0, `bend` 0, `slide` 1) ; sur `bloque` 17,27 le coulisseau remonte d'un coup (`slide` 1 → 0, 0,1 s) et prend le crochet ; `chip-crochet` 17,65 → 18,25 | crochet + coulisseau ≈ 60 % |
| 18,3 → 19,7 | « Une résistance chauffe… » | sans coupe, on glisse vers la pastille : `power` 0 → 1 sur `résistance` 18,49, `heat` 0 → 1 de 18,9 à 19,9 ; `chip-resistance` 18,5 → 19,6 | résistance + pied de lame ≈ 50 % |
| 19,7 → 21,05 | « le cœur : le +bilame+. » | on monte le long de la lame ; `bend` 0 → 1 de 19,5 à 20,4 : **le cliquet entre dans la fente** ; puis tout s'efface sauf elle (`solo` 0 → 1, 20,3 → 20,8) ; `chip-bilame` 20,48 → 21,0 | lame ≈ 55 % de la hauteur utile |

**Couture** : la lame seule, chaude, devant le hublot ; acte2b coupe à 21,05 sur la même lame, plus près.

## acte2b.js

02 AUTOPSIE — principe, repos, **seuil** ; **21,05 → 34,02** (`tozero`).

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 21,05 → 22,2 | « Deux métaux collés. » | **coupe 21,05** : `VIEW.blade`, `BENCHED` + `solo` 1, `layers` 1, `power` 0, `heat` 0, `bend` 0 : la lame droite, ses deux teintes ; `chip-metaux` 21,36 → 22,1 | lame ≈ 70 % de la bande |
| 22,2 → 24,85 | « À chaud, l'un s'allonge plus : la lame se *courbe*. » | `heat` 0 → 1 (22,2 → 22,9) ; l'orbite montre le bout où une couche dépasse ; `bend` 0 → 1 de 23,9 à 24,7 | ≈ 80 % |
| 24,85 → 27,4 | « Refroidie, elle se redresse. Environ 2 +minutes+. » | `heat` 1 → 0,1 (24,9 → 25,6), `bend` 1 → 0,2 (25,6 → 26,6) ; **chiffre géant** ; le cadre passe sous lui (`shift` −150) | lame ≈ 60 %, y > 800 |
| 27,4 → 28,5 | « Le courant la garde chaude. » | **sans coupe** : on recule, le verrou se rassemble autour d'elle (`solo` 1 → 0, `layers` → 0, `section` 1) ; `power` 0 → 1, `heat` et `bend` → 1 sur `chaude` ; le chiffre sort à 28,1 | verrou en coupe ≈ 55 % |
| 28,55 → 31,5 | « À la fin, ton tambour doit s'arrêter avant qu'elle *refroidisse*. » | **coupe 28,55** : `VIEW.profile` reculé (d ≈ 46, le hublot rond entier derrière) : les deux rivaux dans un cadre ; `chip-tambour` 29,35 → 30,3 à gauche, puis `chip-lame` 30,6 → 31,4 ; les deux vivent (tambour lancé, lueur qui respire) : **on ne montre pas qui gagne** | verrou ≈ 45 %, hublot ≈ 85 % |
| 31,5 → 34,02 | « Si tu veux voir qui gagne… +abonne-toi+, on y arrive. » | **le seuil, dans le même mouvement, sans coupe, sans panneau** : la caméra passe entre la lame et le tambour (le verrou glisse au premier plan et sort du cadre) et **accélère** vers la poignée (cible `HANDLE`, d ≈ 70, az → −20) ; le tambour tourne, le chrono repart tout seul ; `followCall(tl, { from: t.suis, to: t.tozero - 0.1 })` sur `abonne` 32,80 ; aucune étiquette ni chiffre | hublot ≈ 85 %, il grandit |

**Couture** : lancée sur la poignée ; acte3 coupe à 34,02 sur la même poignée, l'enfant dessus.

## acte3.js

03 RÉPONSE ; **34,02 → 43,04**. `setAct(tl, 3, t.zero)`. En coupes, chaque plan lancé. **Le dernier plan est le plus fort du film.**

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 34,02 → 36,58 | « *Zéro*. Courant coupé. Le tambour tourne encore. » | **coupe 34,02** : `VIEW.scene` (`STAGED`, lancé, `heat` 1, `bend` 1, `pull` 0,5) ; `jolt` léger sur `Zéro` ; `power` 1 → 0 sur `coupé` 34,87 (le voyant meurt ; **la lampe du tambour reste** : c'est le courant du verrou qui est coupé) ; path vers le hublot ; `chip-encore` 35,87 → 36,5 | enfant + hublot ≈ 90 % |
| 36,58 → 37,66 | « La lame refroidit. » | **coupe 36,58** : la course, `VIEW.profile`, `BENCHED` + `section` 1, `power` 0 ; `heat` 1 → 0,75 ; tambour lancé derrière | verrou ≈ 60 % |
| 37,66 → 38,66 | « La porte tient. » | **coupe 37,66** : l'enfant tire de tout son poids (`pull` 1, `tremble` 1), cadre bas et serré sur lui et la porte (d ≈ 115, az −28) ; `chip-tient` 38,25 → 38,6 | enfant + porte ≈ 95 % |
| 38,66 → 40,68 | « Le tambour ralentit… *s'arrête*. » | **coupe 38,66** : la course, plus large (hublot rond entier derrière la lame, `dof` 0 à 2 : on doit VOIR le tambour) ; `coast(D, 38,85, 40,3)` ; `heat` 0,55 → 0,2, `bend` 1 → 0,9 ; **chiffre géant** 1 000 → 0 | hublot ≈ 90 %, lame devant ≈ 45 % |
| 40,68 → 43,04 | « La lame se redresse. +Clac+ : libre. » | **coupe 40,68, la dernière : plus aucune coupe.** `VIEW.climax`, `SECTION`, `kid` 0, tambour arrêté juste derrière ; path d 38 → 25, az 50 → 42 ; `heat` → 0, `bend` 0,9 → 0 de 41,15 à 41,85 : le cliquet sort de la fente ; **sur `trigger` 41,90 le coulisseau claque** (`slide` 0 → 1 en 0,08 s, `jolt` 0,5), la caméra encaisse ; `door` 0 → 6 de 42,05 à 42,7 : le crochet s'en va ; `chip-libre` 42,45 → 42,95 | verrou ≈ 75 %, le crochet traverse le cadre |

**Couture** : verrou froid et ouvert ; fin.js coupe à 43,04 sur le verrou et le tambour arrêtés.

## fin.js

Chute, ce qui est dû, like, prochain dossier, boucle ; **43,04 → 61,17**. La voix ne redemande pas l'abonnement.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 43,04 → 47,42 | « Ce verrou ne surveille *pas* ton tambour. Il refroidit, assez lentement pour le laisser +s'arrêter+. » | **coupe 43,04** : `VIEW.profile` reculé (`BENCHED`, `section` 1, froid : `power heat bend` 0, `slide` 1, `motor spin` 0, `place` 0,5) : lame droite devant, tambour immobile derrière, **rien ne les relie** ; orbite continue ; `retitle` « Il surveille » barré sur `pas` 43,97, « Il refroidit » à 44,9 ; `D.verdict(t.pas)` ; titre sorti à 47,1 | verrou ≈ 45 % sous le titre |
| 47,42 → 48,28 | « Et débranchée ? » | **coupe 47,42** : `VIEW.plug` ; la fiche sort sur `débranchée` 47,75, `lamp` 1 → 0 ; `kid` 0 | fiche ≈ 45 % |
| 48,28 → 50,02 | « Ce verrou tient : il est encore *chaud*. » | **coupe 48,28** : `VIEW.climax`, `SECTION`, `lamp` 0,1, `plug` 0, `power` 0, **`heat` 1, `bend` 1, `slide` 0** : dans la machine éteinte, seule la lame luit ; `chip-stop` 49,2 → 49,95 | verrou ≈ 60 % |
| 50,02 → 53,22 | « En +commentaire+ : la tienne s'ouvre tout de suite… ou te fait *attendre* ? » | **coupe 50,02** : `VIEW.whole`, `STAGED`, tambour arrêté, l'enfant a encore les mains sur la poignée (`grip` 1, `pull` 0,2) ; orbite lente ; `duelCall` : A « Tout de suite » sur `comment:suite`, B « J'attends » sur `comment:attendre` ; sorti à 53,15 ; **le film ne répond pas** | machine + enfant ≈ 75 %, sous le panneau |
| 53,22 → 55,0 | « +Like+ : pour celui qui tire dessus. » | sans coupe : il lâche et se redresse (`grip` 1 → 0, 53,3 → 54,0), la porte s'ouvre seule (`bend` 0, `slide` 1, puis `door` 0 → 18, 54,1 → 54,9) ; `likeCall` **sorti à 54,75** (il chevauchait le panneau suivant à 55,17) | ≈ 80 % |
| 55,0 → 59,47 | « Prochain dossier : le radar tourelle. Souvent, aucun flash… ta *photo* est partie. » | **coupe 55,0** : `SET.ROUTE`, `VIEW.route`, `mood` 0, lumière `fx −150 fy 150 fz 0 fs 500` ; `car` 45 → −6, linéaire : elle passe sous la tourelle sur `photo` ; **aucun éclair, rien ne s'allume** ; `nextFile` 55,08 → 59,1, chevrons | tourelle + voiture ≈ 60 % sous le panneau |
| 59,50 → 61,17 | « Et quand tu rentres… » | **coupe 59,50** (`toloop`) : `{ ...FIRST }`, depuis d ≈ 150, az −32 ; `D.loop({ at: t.toloop, rewindAt: t.toloop + 0.02 })` : la caméra recule jusqu'à `POSE0`, déjà lancée ; le tambour a le même angle à la dernière et à la première image (`RATE`) | = première image |

## Les candidates de la première image

`.cache/planches/080/architecte/candidates.json` (poses et états complets, `at` 0,04), prêt pour `look --file`. Sur bouchons : éclairé 76 / 76 / 72 / 69 % (sans valeur : l'éclairage est provisoire). **À retirer sur décors finis et habillés, à côté de `docs/standard/064-planche.jpg` ; barre ≥ 35 %.** Le titre-choc couvre 436–790 : le hublot et les bras sont cadrés dessous.

| | A « trois quarts bas » | B « de dos » | C « ras du carrelage » | D « depuis le tambour » |
| --- | --- | --- | --- | --- |
| Pose | `POSE0` | az −6, d 230 | az −32, d 140, fov 56 | az 196, fov 60 |
| 1 événement en cours | ✓ il tire, ça tourne | ✓ | ✓ | ✓ |
| 2 perspective basse | ✓ | moyen | ✓ la plus basse | ✗ |
| 3 la menace derrière | ✓ | ✓ l'enfant devant | ✓ | c'est nous |
| 4 forme reconnue, ≥ 40 % | ✓ machine + enfant | ✓ la plus frontale | ✓ hublot énorme | moyen : il faut une seconde |
| 5 le système déjà là | ✓ le verrou dans la tôle | caché par les bras | ✓ | ✗ |
| 6 bouge par son sujet | ✓ | ✓ | ✓ | ✓ linge au premier plan |
| **Note** | **6** | 4,5 | **6**, plus fort, mais l'enfant touche les boutons à droite | 3 |

Mon choix : **A** ; C si l'enfant fini tient dans x < 900.
