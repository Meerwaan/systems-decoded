# 070 · L'obus de 14-18 — le plan des actes

Cinq fichiers, cinq agents en parallèle, chacun lit ce haut commun et **sa** section (`grep -n "^## " docs/070-actes.md`). Instants : la voix réelle (92 s), mot à mot (`npm run script -- 070`, table des repères dans `episode.json` → `cues`). Contrat : `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`, `onAxis`, `inField`), `src/plan.js`. Les poses de `VIEW` sont réglées sur bouchons : partir de celles des journaux des décors (`docs/journal/070-*.md`) et de `docs/070-actes-maj.md` s'il existe.

## Haut commun

**La barre : le 064** (`docs/standard-064.md`). L'obus plein et peint (rouille claire, cuivre, laiton) sur **60 à 90 % de la largeur** dans les plans qui le montrent ; le soleil bas, le même dans tous les plans du champ ; le néon pour ce qui change d'état seulement ; les rayons X le temps de voir dedans (`xray`, `section`, `cut` redescendent). **Point 7 : le climax (acte3.js, « Et loin de tout… il part ») est le plan le plus fort du film.**

**Le pari du film** (`metrics/iterations.md`) : « Alors… on l'ouvre » tombe à **13,26 s** ; la scène ne dure que 10,25 → 12,50. **L'ouverture est le plan le plus soigné du film** (acte2.js, ci-dessous et `docs/recette-actes.md` → « L'ouverture »).

**Exactitude.** Le soc **n'arme jamais** l'obus : dans le champ, `setback` et `swing` restent à 0 (seule exception : « peut-être armée », fin.js, en alternance). Au repos les verrous sont **engagés** ; rien de « désaligné ». **Aucun « 12 000 »** ni aucun chiffre de tours à l'écran (la voix dit « des milliers »). À la destruction, c'est **la charge des démineurs** (`donor`) qui fait partir l'obus — le percuteur ne frappe pas ; aucun lieu nommé ni reconnaissable. Ta main ne touche jamais l'obus. Personne n'est blessé à l'image.

**Le chrono** (main.js, rien à faire dans les actes) : T−14,0 s à l'image 0, il court en temps réel jusqu'à T−0,1 à `tobench` (13,14), figé pendant l'autopsie, T 0 sur « Zéro » (50,36), puis il court jusqu'à « s'arrête » (56,32, T+6,0) et s'arrête là. Le second compteur, « Moteur », lit `engine` : « Tourne » / « Coupé » (il bascule sur « moteur », 57,44, acte3.js).

**La grille de rétention (0 → 25 s).** Image 1 : le sujet bouge (la gerbe retombe, l'obus encaisse `heave`, la fumée tressaute) — mouvement de la première demi-seconde visé ≥ 4. **Le titre-choc tient la zone haute jusqu'à la fin de l'accroche (5,24)** : l'obus est cadré **sous lui** (y 900–1160). De 10 à 25 s, un changement toutes les 2 à 3 s (relevés dans acte1.js et acte2.js), aucune plage lente de 2 s. `D.punch` : un par phrase au plus, sur son mot-clé, jamais sur une coupe ni l'image 0 : `obus` 1,32 · `pas` 9,44 · `acier` 12,10 · `fusée` 18,88 · `tours` 37,56 · `pas` 46,76 · `touché` 55,24 · (fin) `pas` 66,62.

**« Alors… on l'ouvre. »** seul dans son plan (acte2.js) : coupe vers l'établi à `tobench` 13,14 (avant « Alors » 13,26), l'obus entier sur son halo, **immobile** pendant « Alors… on l' » ; **la première pièce part sur « l'ouvre »** (`explode` = 14,16). Détail en section acte2.js.

**Les chiffres géants** (`keyFigure`, `@kit/blocks.js`) — quatre, seuls dans la zone haute, le sujet cadré dessous (y 800–1160), sortis avant la coupe :

| Fichier | Repère | Valeur | Unité (en lettres) | Kicker | Ton | Source |
| --- | --- | --- | --- | --- | --- | --- |
| acte1.js | `fig500` 7,00 → `at` 6,85, sorti ≤ 8,35 | `≈ ` 500 | tonnes par an | Retirées en France | ink | QE AN n° 19354 ; DDRM Haut-Rhin 2023 |
| acte2b.js | `milliard` 43,72 → `at` 43,58, sorti ≤ 45,15 | `≈ ` 1 | milliard d'obus tirés | En 14-18 | ink | DDRM Haut-Rhin 2023 |
| acte2b.js | `unsur4` : `at` 45,55 (« un » 45,68), sorti ≤ 47,15 | 1 (`count` 0) | sur quatre n'explose pas | Jusqu'à | signal | Sénat, rapport n° 429 ; DDRM (10–20 %) |
| acte3.js | `fig4sur5` 53,24 → `at` 53,10, sorti ≤ 55,80 | 4 (`count` 0) | accidents sur cinq | Manipulation | signal | DDRM Haut-Rhin 2023 (80 %) |

**Les étiquettes XL** (`index.html`, cachées à 0 par main.js, montrées par leur acte avec `D.chip`) : `chip-soc` (Ta charrue / Le soc), `chip-fusee` (Dans son nez / Fusée), `chip-coeur` (Le cœur / Verrous, veille), `chip-recule` (Accélération / Recule), `chip-ecarte` (Rotation / S'écartent), `chip-dort` (Verrous / Engagés), `chip-arme` (Le tien / Armé ?, signal), `chip-stop` (Ta main / Stop), `chip-mairie` (Tu préviens / Mairie), `chip-demineurs` (Sécurité civile / Démineurs), `chip-sensible` (Explosif vieilli / Plus sensible, signal). Les pièces de l'éclaté : callouts `co.add({ title })` (Corps, Explosif, Fusée, Percuteur, Détonateur, Relais). Jamais une étiquette dans la zone haute pendant un chiffre géant ; jamais l'une sur l'autre ; un ou deux mots.

**Anti-parasites.** Une coupe se pose 0,1 à 0,15 s **avant** sa phrase, dans le souffle ; plus d'un quart de tour en une seconde est une coupe ; `dof` aux seules poses `CLOSE` ; ce que la caméra frôle est invisible ; **l'œil reste au-dessus du chaume** (ty + d·sin el ≥ 4) ; un plan rend les nombres qu'il a montés (`xray`, `section`, `cut`, `warn`, `lit*`, `spray`) avant sa coupe, ou la coupe les remet (`STAGED`, `BENCHED`). `spin` ne fait que croître ; `fire` et `burst` ne reviennent jamais en arrière à l'écran.

**Sons** : la grille `sfx` est dans `episode.json` (dans les souffles) ; le `monteur-son` pose ensuite les sons du sujet. Les actes ne touchent pas à `sfx`.

**La boucle** : fin.js revient sur `POSE0` et `FIRST` (`D.loop`, `rewind` 90,61) ; la dernière image est la première (le soc qui frappe, la gerbe, `spray` 1, `heave` 1).

## acte1.js

**01 MENACE — 0 → 13,14** (accroche, promesse, scène). Un seul mouvement par phrase ; deux coupes au plus avant la scène.

| Instant | Voix | Plan (pose) | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 0 → 2,0 | Ta charrue heurte un *obus* (0,26–1,56) | `hook` = POSE0, poussée lente (d × 0,9, `sine.inOut` ; `glide` à vérifier à 0,3 et 0,7 s) | l'obus ≈ 50 % de la largeur sous le titre (y 900–1160), le soc sur l'ogive, roues et cabine derrière, soleil | `FIRST` ; `spray` 1 → 0,15 (1,4 s, `power2.out`), `heave` 1 → 0 (0,8 s) ; `punch` sur « obus » |
| 2,0 → 3,8 | Cent ans sans exploser… (2,04–3,32) | même plan, la caméra glisse vers la fusée | l'obus, puis sa moitié avant ≥ 60 % | sur « exploser » 2,76 : `xray` 0 → 1 (0,4 s) : dedans la charge et la fusée **intactes, verrous fermés** |
| 3,85 → 5,3 | c'est pour ça qu'il peut encore +partir+ (3,85–5,24) | serré sur la fusée (`fuse`, CLOSE) | la fusée ≥ 50 % | `warn` 0,3 → 1 sur « partir » 4,96 (pulse signal) ; `xray` → 0 avant 5,5 |
| 5,6 → 8,4 | La France en retire environ **500** tonnes par an (5,71–8,0) | recul d'un seul tenant vers `above` (5,6 → 7,2, `sine.inOut`) | le champ vu de haut, les obus qui affleurent | `others` 0 → 1 (5,9 → 6,8) ; **keyFigure** 6,85 → 8,35 |
| 8,4 → 10,1 | Pourquoi le tien ne s'éteint *pas* ? (8,50–9,48) | redescente sur l'obus (`above` → `system`, 8,4 → 10,0) | l'obus sous le soc | `others` → 0 hors champ ; `warn` 0,6 ; `punch` sur « pas » 9,44 |
| 10,1 → 11,5 | Ton moteur tourne (10,25–11,0) | `cab` puis travelling le long de la charrue | l'échappement qui tressaute, les ondes dans la terre | `engine` 1 (fumée, ondes) |
| 11,5 → 13,14 | ton soc touche l'*acier* (11,34–12,5) | `share` → `fuse` (le long du soc jusqu'à la pointe ; arrivée ≈ 12,9) | le soc, puis la fusée seule en lumière ≥ 60 % | `spray` 0,6 sur « soc » 11,62 ; `punch` sur « acier » 12,10 ; `chip-soc` 11,6 → 12,3, `chip-fusee` 12,35 → 13,05 |

**Couture de sortie** : à 13,14, pose `VIEW.fuse`, état `warn` 0,6, `xray` 0, `spray` ≤ 0,2. acte2.js coupe à l'établi (coupe franche, pas `benchCut` : l'obus est couché dans le champ, debout incliné sur l'établi).
**Grille 10 → 25 s** : 10,3 échappement · 11,6 soc · 12,1 acier · 13,14 établi · puis acte2.js.

## acte2.js

**02 AUTOPSIE (1/2) — 13,14 → 28,53** (ouvre, éclaté). `setAct(tl, 2, t.ouvre)`. Établi, `tilt` 50 tout l'acte (l'axe en diagonale : la colonne éclatée tient dans la largeur).

**L'ouverture, noir sur blanc** (règle du 08/12 ; c'est le pari du film) :
1. **13,14** coupe à `VIEW.whole`, `{ ...BENCHED, tilt: 50, rust: 1, warn: 0 }` : l'obus entier, plein, rouillé, de trois quarts sur son halo, 60–80 % de la largeur. **Rien ne bouge** pendant « Alors… on l' » (13,26–14,16), à part la dérive de pose (`drift` ≤ 0,3).
2. **14,16 (« l'ouvre »)** : `st(t.explode, 1.4, { explode: 1 }, "none")` — la fusée se dévisse d'un quart de tour et monte **la première, sur le mot**, puis la ceinture, la charge, le relais, le détonateur, le percuteur, les verrous en dernier, ≈ 0,11 s d'écart (l'ordre et les `delay` de `plan.js` → `EXPLODE`), sans rebond.
3. **La caméra accompagne** : `shot(t.explode, 1.5, VIEW.exploded, "sine.inOut")` — un recul qui garde toutes les pièces dans 440–1160, aucune ne sort ni n'en cache une autre, pas plus de 15° de rotation.
4. **Lisible à 270 px** dès ouvre + 0,4 : du vide entre les pièces, arêtes claires, le halo dessous.
5. Le son (`hush`, `sig-ouverture`) est déjà dans la grille.
6. **Planche de contrôle** : 13,86 · 14,16 · 14,40 · 14,70 · 15,00 · 15,40 · 15,90 · 16,60, à comparer aux « on l'ouvre » du 064 et du 069.

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 13,14 → 15,5 | Alors… on l'ouvre (13,26–14,48) | `whole` → `exploded` (ci-dessus) | l'obus entier puis la colonne | `explode` 0 → 1 sur 14,16 |
| 15,51 → 17,6 | Un corps d'acier (15,51–16,3), plein d'explosif (16,48–17,2) | `exploded`, lente glissade vers le bas de la colonne | le corps, la charge à demi sortie | `litBody` 1 sur « corps » 15,56 ; `litCharge` 1 sur « explosif » 16,64 ; callouts « Corps », « Explosif » |
| 17,72 → 20,4 | Vissée dans son nez, la +fusée+ (17,72–19,2), son allumage (19,52–20,3) | on remonte la colonne vers la fusée | le corps de fusée et ses pièces ≥ 50 % | `litFuse` 1 sur « fusée » 18,88, `punch` ; callout « Fusée » |
| 20,59 → 24,5 | un percuteur (20,72), un détonateur (21,60), un relais (22,72) qui passe le feu à la charge (23,04–24,3) | glissade le long des pièces de la fusée, de la pointe vers la charge | chaque pièce nommée ≥ 30 % au moment de son mot | `litStriker`, `litDet`, `litRelay` sur leur mot (le précédent redescend) ; callouts ; `fire` 0 → 1 de 23,16 à 24,3 (le trait signal court jusqu'à la charge), puis `fire` → 0 en 0,3 s avant 25,3 |
| 24,6 → 28,53 | Et entre eux… le cœur (24,60–25,7) : des verrous qui ne s'ouvrent qu'au *tir* (26,35–27,92) | `heart` (CLOSE), arrivée ≈ 25,4 | masselotte et bras, gros, **les plus éclairés du cadre** | `litLocks` 1 sur « cœur » 25,56 (veille) ; `chip-coeur` 25,6 → 28,3 ; sur « tir » 27,60 un bref `flash` 0,3 (le rappel du départ), `lit*` → 0 avant 28,45 |

**Couture d'entrée** : `VIEW.fuse` dans le champ (acte1.js). **Sortie** : à 28,53 acte2b.js coupe (`section`) : rien à rendre, la coupe pose tout. Propose ici la couverture de grille (`cover` : repère `eclate$`, `el` ≥ 28).

## acte2b.js

**02 AUTOPSIE (2/2) — 28,53 → 50,24** (principe, repos). Le principe se montre **sur la pièce même** : la fusée en coupe, puis dans son tube.

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 28,53 → 30,0 | Pourquoi il dort jusque-là ? (28,65–29,6) | coupe 28,53 → `section` (CLOSE) | la fusée en coupe ≥ 60 % | `{ ...BENCHED, tilt: 50, section: 1, rust: 1 }`, verrous fermés |
| 30,0 → 31,1 | Pas d'interrupteur (30,11–30,9) | orbite lente sur la coupe | la fusée close : rien à presser | — |
| 31,1 → 33,0 | seul le tir réveille sa fusée (31,21–32,6) | coupe 31,1 → `barrel` | le tube de verre et l'obus dedans | `barrel` 1, `section` 0 ; `flash` 1 → 0 sur « tir » 31,64 ; `bore` 0 → 120 (31,64 → 32,4, `power2.in`), `spin` croît |
| 33,05 → 34,9 | L'accélération fait reculer un verrou (33,16–34,7) | coupe 33,05 → `section` | la masselotte ≥ 40 % | `barrel` 0, `section` 1 ; `setback` 0 → 1 sur « reculer » 34,04 (0,35 s, `power2.in`) ; `chip-recule` 34,1 → 35,0 |
| 34,95 → 36,7 | La rotation écarte les autres (35,04–36,6) | même cadre, léger recul | les deux bras | `spin` croît (≈ 1 tour/s → 3), `swing` 0 → 1 sur « écarte » 35,72 (0,5 s) ; `chip-ecarte` 35,8 → 36,7 |
| 36,7 → 38,62 | des milliers de *tours par minute* (36,81–38,2) | recul vers l'obus entier en coupe | l'obus qui tourne, flou de rotation | `spin` s'emballe (≈ 6 tours/s apparents) ; `punch` sur « tours » 37,56. **Aucun chiffre à l'écran.** |
| 38,62 → 42,2 | Avant le tir, ses verrous la bloquent (38,74–40,4) : en route, elle dort (40,73–41,9) | coupe 38,62 → `crate` | l'obus couché dans sa caisse, la fusée en coupe | `{ ...BENCHED, tilt: 90, crate: 1, section: 1, setback: 0, swing: 0, rust: 0 }` ; `chip-dort` 40,1 → 41,9 ; `rattle` 1 de 40,7 à 42,0 : **la caisse cahote, la fusée ne bouge pas** |
| 42,2 → 45,2 | En 14-18, près d'un **milliard** d'obus sont tirés (42,32–45,0) | coupe 42,2 → `dusk` (le champ de 1916) | le champ au soir, le ciel | `{ ...STAGED, dusk: 1, tractor: 0, rust: 0, sink: -400 }` (le héros hors champ, en l'air) ; **keyFigure** 43,58 → 45,15 |
| 45,2 → 47,2 | Jusqu'à **un sur quatre** ne part *pas* (45,29–46,9) | même plan, poussée | trois gerbes, puis le nôtre | `fall` 0 → 1 (45,3 → 46,9) ; le héros plonge : `sink` −400 → 40 (46,0 → 46,5, `power2.in`), `warn` 1 sur « pas » 46,76 ; `punch` sur « pas » ; **keyFigure** 45,55 → 47,15 |
| 47,2 → 50,24 | Le tien a pu s'armer… (47,28–48,4) puis attendre, sous ton +champ+ (48,64–49,9) | coupe 47,2 → `ground` | l'obus dans la tranche de terre ≥ 40 % | `{ ...STAGED, cut: 1, sink: 40, rust: 1, warn: 0.4 }` ; `chip-arme` 47,85 → 49,0 (« Armé ? » : on n'en sait rien) ; `dusk` 1 → 0 (48,6 → 49,4 : les jours passent) ; `advance` −300 → −120 (48,8 → 50,2) : le tracteur arrive au-dessus |

**Couture d'entrée** : rien (coupe). **Sortie** : à 50,24 acte3.js coupe dans le champ : rien à rendre.

## acte3.js

**03 RÉPONSE — 50,24 → 65,51** (zéro, réponse, et le souffle jusque sous « Voilà le piège »). `setAct(tl, 3, t.zero)`. En coupes, un plan par souffle.

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 50,24 → 52,9 | *Zéro* (50,36). Ton premier réflexe : le sortir de là (51,04–52,8) | coupe 50,24 → `you` | toi debout à côté de l'obus, le tracteur qui tourne derrière | `{ ...STAGED, you: 1, engine: 1, advance: 0 }` ; `jolt` sur « Zéro » ; `reach` 0 → 0,7 (51,4 → 52,8) |
| 52,9 → 55,95 | **Quatre** accidents sur cinq, c'est quelqu'un qui l'a +touché+ (53,24–55,48) | `hand` (CLOSE), sous le chiffre | la main et l'obus | **keyFigure** 53,10 → 55,80 ; `xray` 1 (53,3 → 53,7) et `age` 0 → 1 (53,6 → 55,0) : l'explosif vieilli en grains signal ; `reach` → 1 sur « touché » 55,24 (à quelques centimètres, **jamais au contact**) ; `punch` sur « touché » |
| 55,95 → 56,95 | Ta main s'arrête (56,07–56,9) | coupe 55,95 → `hand` (autre angle, plus bas) | la main figée | `xray` 0, `age` 0 ; `reach` tenu à 1 ; `chip-stop` 56,3 → 56,9 (le chrono s'arrête) |
| 56,95 → 57,95 | Tu coupes le moteur (57,00–57,9) | coupe 56,95 → `cab` | l'échappement | `engine` 1 → 0 sur « moteur » 57,44 (0,5 s) : la fumée s'éteint, les ondes cessent |
| 57,95 → 59,05 | Tu ne le déplaces pas (58,04–58,9) | coupe 57,95 → `system` | l'obus seul dans le silence | `reach` 0, `you` 1 (recule) ; `stake` 0 → 1 (58,4 → 58,9) |
| 59,05 → 61,0 | Tu préviens la mairie ou la gendarmerie (59,16–60,9) | plan moyen, toi et le piquet | toi au téléphone, l'obus à tes pieds | `call` 0 → 1 (59,1 → 59,7) ; `chip-mairie` 59,6 → 60,9 |
| 61,0 → 62,35 | Les démineurs s'en chargent (61,08–62,2) | coupe 61,0 → `squad` | le fourgon, les deux démineurs | `squad` 0 → 1 (61,0 → 62,3) ; `chip-demineurs` 61,25 → 62,25 |
| 62,35 → 65,51 | Et loin de tout… il +part+ (62,44–63,92) | coupe 62,35 → `pit`, puis **un seul mouvement sans coupe** : la caméra s'élève et recule vers `blast` (62,6 → 64,0), le souffle arrive dans le cadre | l'obus dans sa fosse, la charge des démineurs contre lui ; puis la colonne, énorme | `{ ...STAGED, site: 1, tractor: 0, donor: 1, engine: 0, rust: 1 }` ; sur `trigger` 63,63 : `burst` 0 → 1 (0,3 s), `blast` 0 → 1 (63,63 → 66,0), `jolt` 0,9 ; **le moment fort se voit en entier**, il continue sous « Voilà le piège » jusqu'à 65,51 |

**Couture de sortie** : à 65,51 (`tochute`) fin.js coupe à l'établi : rien à rendre. **Point 7** : ce plan est le plus grand, le plus mobile et le plus éclairé du film.

## fin.js

**Chute → commentaire → like → prochain dossier → boucle — 65,51 → 92.**

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 65,51 → 71,29 | Voilà le piège (64,69, dit sous le souffle) : un obus raté n'est *pas* un obus mort (65,63–67,6). En vieillissant, son explosif peut devenir plus +sensible+ au choc (67,70–70,54) | coupe 65,51 → `twins` | le neuf à gauche, le vieux à droite, aux rayons X, ≥ 60 % | `{ ...BENCHED, tilt: 0, twin: 1, xray: 1, rust: 1, age: 0 }` ; `retitle` (montre 65,6, barre sur « pas » 66,62, bascule 67,5, sort ≤ 70,87) ; `D.verdict` sur « pas » ; `age` 0 → 1 sur le vieux (67,82 → 69,6) ; `rattle` 0,6 sur « choc » 70,30 (les grains frissonnent) ; `chip-sensible` 69,9 → 71,1 |
| 71,29 → 76,8 | Pourquoi le tien ne s'éteint pas ? Parce qu'un raté garde tout : sa charge… et sa fusée, peut-être armée (71,41–76,6) | coupe 71,29 → le champ, `system`, aux rayons X | l'obus sous le soc | `{ ...STAGED, xray: 1, rust: 1, engine: 0 }` ; `litCharge` 1 sur « charge » 74,78 ; `litFuse` 1 sur « fusée » 75,34 ; « peut-être armée » : `swing` / `setback` 0 ↔ 1 en alternance (75,86 → 76,8, deux allers-retours) : **on n'en sait rien** |
| 76,8 → 80,6 | En +commentaire+ : dans ta région, on en déterre encore… ou *jamais* ? (76,92–80,2) | recul vers `above` | le champ et ses obus | `xray` 0, `others` 1 ; `duelCall` (from 76,6, « Encore » sur 79,18 signal, « Jamais » sur 79,98 veille, to 80,6). **Le film ne répond pas.** |
| 80,6 → 84,1 | +Like+ : pour ton ami qui garde un vieil obus sur sa *cheminée* (80,92–83,8) | coupe 80,6 → `mantel` | l'obus debout sur la pierre, fusée vissée | `{ ...BENCHED, tilt: 0, mantel: 1, rust: 1, warn: 0.3 }` ; `likeCall` (80,92 → 83,92) |
| 84,1 → 89,86 | +Abonne-toi+ : prochain dossier, ta *bouilloire*… (84,20–89,40) | orbite lente et continue autour de l'obus sur sa tablette | l'obus sous le panneau | `nextFile` (show 85,0, fait 85,84, sort ≤ 89,48, rail 84,3 → 89,55). **Plus rien du sujet après l'annonce.** |
| 89,86 → 92 | Et demain, dans un champ… (89,98–91,12) | coupe 89,86 → champ, pose ≈ POSE0 reculée (d × 1,4), puis `D.loop` : retour sur `POSE0` à partir de `rewind` 90,61 | la charrue qui avance vers l'obus | `{ ...STAGED, advance: -60, engine: 1, rust: 1, warn: 0.3, spray: 0, heave: 0 }` → `advance` 0, `spray` 1 et `heave` 1 à l'arrivée (91,9) : **la dernière image est la première** |

**Couture d'entrée** : coupe à 65,51 (le souffle de l'acte 3 continue jusque-là).

## Les candidates de la première image

Quatre, tirées sur bouchons avec l'en-tête et le titre-choc (`.cache/planches/070/architecte/p4.jpg`). « Éclairé » mesuré sur bouchons (terre et obus gris, ciel en dégradé, pas de soleil sur la matière) : **la vraie valeur se lit après les décors** ; on vise ≥ 37 %. Toutes à l'état `FIRST`. Notes : 1 événement en cours · 2 perspective basse · 3 menace derrière · 4 forme reconnue sur 40 % · 5 système déjà là · 6 bouge par le sujet.

| | Candidate | 1 | 2 | 3 | 4 | 5 | 6 | Éclairé (bouchon) | Pour / contre |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | **Contre-jour** (az 18) | ✓ soc + gerbe | ✓ | ✓ tracteur, soleil | ✓ ≈ 45 % | ✓ fusée | ✓ gerbe, fumée | 28 % | le soleil le plus près de l'obus ; la charrue charge le cadre à droite |
| B | **Le flanc** (az −8) — `POSE0` provisoire | ✓ | ✓ | ✓ tracteur à gauche | ✓✓ l'obus entier ≈ 50 % | ✓ fusée en haut à droite | ✓ | 28 % (**plein sur le ciel**) | le plus lisible : ogive, ceinture, fusée ; à monter par le soleil sur la rouille et le chaume |
| C | **Ras du sol** (el −8, fov 55) | ✓ | ✓✓ | ✓ | ✓ ≈ 40 % | ✓ | ✓ | **44 %** (**plein sur le ciel**) | la plus spectaculaire ; le soc et la charrue grossissent au premier plan |
| D | **La fusée sous le soc** (az 38) | ✓ | ✓ | ~ le tracteur sort du cadre | ~ l'ogive plus que l'obus | ✓✓ fusée ≈ 25 % | ✓ | 34 % | promet le système ; l'obus se reconnaît moins vite |

Poses prêtes à coller dans un `essais.json` (`{ "at": 0.04, "label": …, "pose": … }`, état `FIRST`) :

```json
[
 {"at": 0.04, "label": "A contre-jour", "pose": {"tx": 5, "ty": 12, "tz": 3, "d": 80, "az": 18, "el": -4, "fov": 46, "shift": 90, "side": 0, "roll": 0, "drift": 0, "dof": 0}},
 {"at": 0.04, "label": "B flanc", "pose": {"tx": 2, "ty": 12, "tz": 0, "d": 100, "az": -8, "el": -3, "fov": 44, "shift": 110, "side": 0, "roll": 0, "drift": 0, "dof": 0}},
 {"at": 0.04, "label": "C ras du sol", "pose": {"tx": 6, "ty": 14, "tz": 4, "d": 60, "az": 25, "el": -8, "fov": 55, "shift": 80, "side": 0, "roll": 0, "drift": 0, "dof": 0}},
 {"at": 0.04, "label": "D fusee sous soc", "pose": {"tx": 12, "ty": 10, "tz": 8, "d": 45, "az": 38, "el": -5, "fov": 40, "shift": 90, "side": 0, "roll": 0, "drift": 0, "dof": 0}}
]
```

Au moins deux où le sujet est plein sur son halo : B et C (l'obus découpé sur le ciel chaud, la contre-plongée). Choix provisoire : **B** (`POSE0`) ; C si B reste sous 37 % après les décors. Toujours tirer aussi 0,3 et 0,7 s (le sujet ne sort pas du cadre ; le titre ne couvre pas la fusée), et poser la planche à côté de `docs/standard/064-planche.jpg`.
