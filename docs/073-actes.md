# 073 · Le siphon — le plan des actes

Cinq fichiers, cinq agents en parallèle, chacun lit ce haut commun et **sa** section (`grep -n "^## " docs/073-actes.md`). Instants : la voix réelle (72,4 s), mot à mot (`npm run script -- 073` ; les mots : `gen/episode.data.js`). Contrat : `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`), `src/plan.js`. Les poses de `VIEW` sont réglées sur bouchons : partir de celles des journaux des décors (`docs/journal/073-*.md`) et de `docs/073-actes-maj.md` s'il existe.

## Haut commun

**La barre : le 064** (`docs/standard-064.md`). La cuvette pleine et peinte, la bonde et son coude **sur 60 à 90 % de la largeur** dans les plans qui les montrent (≈ 45 % sous le titre-choc) ; le soleil bas par la fenêtre dépolie de gauche, le même dans tous les plans ; le néon pour ce qui change d'état seulement (les gardes d'eau en veille, l'air de l'égout en signal) ; les rayons X (`under`, `wall`, `see`) le temps de voir dedans, puis retour au plein. **Point 7 : le climax (acte3.js, « l'égout monte ») est le plan le plus fort du film.** Pas d'établi : `BENCHED` est l'autopsie **dans la salle de bain** qui recule (`room` 0,3).

**Exactitude.** Aucun clapet, aucune porte, aucune pièce mobile dans le circuit d'eau. « Environ cinq centimètres » est le seul chiffre de la garde (aucune cote, aucune norme à l'image). Aucun nombre de jours, aucun volume d'eau. L'air de l'égout pue, il ne tue pas. Un seul siphon sous la grille : le coude en U (pas de cloche). Personne à l'image (la chasse est déjà tirée, la porte s'ouvre seule, la valise est posée) : pas de main.

**L'histoire des nombres.** Accroche : le cas normal, la chasse de la cuvette (`flush` 0,2 → 0,95), la douche pleine (`level` 1). Promesse (« ta douche pue ») et scène (le retour) : **la douche est à sec** (`level` 0,3, `gas` 1, `through` 1). Autopsie : intemporelle, tout plein (`level` 1). Repos : la chasse refait la garde ; la douche baisse un peu (`level` 0,85). Acte 3 : le départ (« Zéro. Tu pars. »), l'évaporation (`level` → 0,42), l'égout passe, l'eau revient (`level` → 1). Fin : la douche sèche que tu remplis ce soir. La boucle rend `FIRST`.

**L'en-tête** (main.js, rien à faire dans les actes) : « Plein » / « Sec » (signal) et « Garde » en % se lisent sur `level` (100 % à la crête, 0 % au haut du coude, `SHOWER.open` 0,5). Bouge `level`, l'en-tête suit : il dit « Sec » de 7,8 à 16,25 (la scène), de 45,5 à 49,1 (le climax) et au début du commentaire.

**La grille de rétention (0 → 25 s).** Image 1 : le sujet bouge (l'eau tourbillonne, le coude coule plein) — mouvement de la première demi-seconde visé ≥ 4. **Le titre-choc tient la zone haute jusqu'à ≈ 4,1 s** : la cuvette est cadrée **sous lui** (y 800–1450), aucune étiquette dans 436–790 avant 4,1 s. De 10 à 25 s, un changement toutes les 2 à 3 s (relevés dans chaque section), aucune plage lente de 2 s. `D.punch` : un par phrase au plus, sur son mot-clé, jamais sur une coupe ni l'image 0 : `égout` 1,24 · `rien` 3,80 · `flaque` 6,04 · `pue` 9,08 · `pourri` 11,54 · `bonde` 14,58 · `siphon` 20,16 · `colonne` 24,80 · `garde` 28,08 · `lourd` 35,40 · `remplit` 39,96 · `s'évapore` 43,27 · `monte` 46,80 · `reforme` 49,12 · (fin) `pas` 51,22 · `sec` 61,66.

**« Alors… on l'ouvre. »** seul dans son plan (acte2.js) : coupe à `tobench` 16,25 (avant « Alors » 16,37) sur la bonde entière, pleine, de trois quarts, sur le halo du receveur, la salle reculée, **immobile pendant « Alors… on »** ; **l'éclaté s'ouvre sur « l'ouvre »** (`explode` 17,24), ni avant ni 0,3 s après — exigence de Merwan du 08/12 : c'est LE plan le plus soigné du film. La cascade est dans `explodeOf` (chaque pièce part en `power3.out` à son tour) : le tween global est **linéaire**, `st(t.explode, 1.1, { explode: 1 }, "none")` → grille 17,24 · écrou 17,33 · corps 17,42 · coude 17,50 · le tuyau recule 17,57 ; tout est posé à ≈ 18,35. Les pièces sortent **par le trou de bonde**, sur l'axe vertical du coude, de l'extérieur vers le cœur. La caméra recule sans tourner de plus de 15° (`VIEW.bonde` → `VIEW.exploded`, 17,20 → 18,80, `sine.inOut`). Lisible à 270 px dès ouvre +0,4 ; le coude, qui sera le cœur, est la pièce la plus éclairée. Planche de contrôle de 8 instants (16,95 → 19,75) à côté des ouvertures du 064 et du 071.

**Les chiffres géants** (`keyFigure`, `@kit/blocks.js`) — **deux** (la voix ne dit que deux nombres), seuls dans la zone haute, le sujet cadré dessous (y 800–1160), sortis avant la coupe :

| Fichier | Repère | Valeur | Unité (en lettres) | Kicker | Ton | Source |
| --- | --- | --- | --- | --- | --- | --- |
| acte2b.js | `cinq` 33,88 → `at` 33,73, sorti ≤ 36,0 | `≈ ` 5 (`from` 0, `count` 0,4) | centimètres | Le bouchon d'eau | veille | NF EN 274, NF EN 1253-1 (50 mm) ; cuvette : ordre de grandeur (`sources`) |
| acte3.js | `tozero` 40,56 → `at` 40,62 (`count` 0), sorti ≤ 41,95 | 0 | le départ | Jour | ink | le récit (« Zéro. Tu pars. ») ; aucun délai après lui |

**Les étiquettes XL** (`index.html`, cachées à 0 par main.js, montrées par leur acte avec `D.chip`) : acte1 `chip-egout` (Sous le sol / L'égout, signal), `chip-bouchon` (Entre les deux / De l'eau, veille), `chip-douche` (Ta douche / À sec, signal), `chip-toilettes` (Tes toilettes / Pleines, ink) ; acte2 les callouts de l'éclaté `co.add({ title })` : **Grille**, **Siphon**, **Cuvette**, **Colonne**, et `chip-coeur` (Le cœur / Garde d'eau, veille) ; acte2b `chip-air` (L'air / De l'égout, signal) ; acte3 `chip-ouvert` (Le bouchon / Ouvert, signal), `chip-reforme` (Le bouchon / Reformé, veille). Jamais une étiquette dans la zone haute pendant un chiffre géant ou le titre-choc ; jamais l'une sur l'autre.

**Anti-parasites.** Une coupe se pose 0,1 à 0,15 s **avant** sa phrase, dans le souffle ; plus d'un quart de tour en une seconde est une coupe ; `dof` aux seules poses `CLOSE` (≤ 8) ; la caméra ne traverse ni la cuvette, ni le receveur plein, ni la porte (elle traverse le sol et le mur du fond quand ils sont en rayons X, et les murs de côté par dehors) ; un plan rend les nombres qu'il a montés (`under`, `wall`, `see`, `halfWC`, `section`, `explode`, `gas`, `through`) avant sa coupe, ou la coupe les remet (`STAGED`, `BENCHED`). Les volutes ne s'arrêtent jamais net, sauf quand l'eau les coupe (`gas` → 0 en ≥ 0,8 s). `level` ne saute pas (sauf sur une coupe).

**Sons** : la grille `sfx` est dans `episode.json` (dans les souffles) ; le `monteur-son` pose ensuite les sons du sujet (`073-chasse`, `073-porte-sdb`, `073-egout-reseau` — tenu, **bus `fx`** —, `073-bulles-garde`, `073-douche-bonde`). Les actes ne touchent pas à `sfx`.

**La boucle** : fin.js revient sur `POSE0` et `FIRST` (`D.loop`, `rewind` 71,20) ; la dernière image est la première (la chasse qui part, `flush` 0,2).

## acte1.js

**01 MENACE — 0 → 16,25** (accroche, promesse, scène). `setAct(tl, 1, 0)`, `D.captionStyle({ hit: 0.25 })`. Un mouvement par phrase ; dans l'accroche, aucune coupe.

| Instant | Voix | Plan (pose) | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 0 → 1,24 | Tes toilettes donnent sur (0,31) | `POSE0`, poussée lente (d 290 → 270 ; `glide` à vérifier à 0,3 et 0,7 s) | la cuvette ≈ 45 % sous le titre, en contre-jour, le pied en rayons X | `FIRST` ; `flush` 0,2 → 0,45 (0 → 1,3 : la cuvette se vide en tourbillon, le S coule plein, l'eau file dans le tuyau) |
| 1,24 → 2,0 | l'*égout* (1,24) | on descend le long du tuyau sous le sol (`D.path` vers `VIEW.plunge`, arrivé ≈ 2,3) | le tuyau noir qui plonge, la lueur signal en bas, la cuvette en haut du cadre | `punch` 1,24 ; `sewer` 0,6 → 1 ; `chip-egout` 1,5 → 3,2 (ancré sur `A.sewer`, sous y 800) |
| 2,0 → 3,24 | Rien ne les ferme… (2,52) | `VIEW.plunge`, lente remontée | le coude en S dans le pied, ≥ 30 % | `flush` 0,45 → 0,95 (2,0 → 3,6 : le bouchon se reforme) ; `litWC` 0 → 0,6 (2,9 → 3,4) |
| 3,24 → 4,04 | et ça ne sent *rien* (3,80) | on revient vers la cuvette (≈ `POSE0`, d 250) | le coude plein, immobile ; rien ne monte | `punch` 3,80 ; `gas` 0 |
| 4,62 → 6,44 | Entre toi et l'égout : une *flaque* d'eau (6,04) | coupe 4,62 → `VIEW.wcTrap` (CLOSE) | la surface plate du S ≥ 50 % : l'air de la pièce au-dessus, le tuyau en dessous | `halfWC` 1, `see` 0, `under` 0,6, `flush` 0 ; `litWC` 1 sur `flaque` ; `punch` 6,04 ; `chip-bouchon` 6,1 → 7,1 |
| 7,1 → 9,24 | Mais après tes vacances, pourquoi ta douche *pue* ? (9,08) | `D.path` de la cuvette au receveur (155 cm vers +x), arrivé `VIEW.grille` à 8,6 | la grille ≥ 40 %, les volutes qui en sortent | `halfWC` → 0 dès que la cuvette sort du cadre ; `level` 0,3, `gas` 0 → 1, `through` 1 (7,8 → 8,6) ; `punch` 9,08 ; `chip-douche` 8,8 → 9,85 |
| 9,95 → 11,78 | Tu rentres (10,22) : ça sent l'œuf *pourri* (11,54) | coupe 9,95 → `VIEW.door`, poussée vers la pièce | la porte qui s'ouvre, la valise au premier plan, la douche au fond qui fume | `STAGED` + `level` 0,3, `gas` 0,8, `through` 1, `under` 0 ; `bag` 1 ; `door` 0 → 1 (10,15 → 10,95) ; `punch` 11,54 |
| 12,10 → 12,74 | Pas tes toilettes (12,46) | glissé (ou coupe 12,10) → `VIEW.wc` | la cuvette au soleil, calme, son coude plein vu par le pied | `see` 0,45, `litWC` 0,5 ; `chip-toilettes` 12,35 → 13,1 |
| 13,1 → 16,25 | l'égout respire… (13,62) par la *bonde* de ta douche (14,58) | pivot vers le receveur, puis descente au ras de la grille (`VIEW.grille`, el 6) | la grille ≥ 50 %, les volutes lentes ; sous elle, en rayons X, le coude vide jusqu'au tuyau | `under` 0 → 0,8 (13,4 → 14,2), `see` 0 ; `punch` 14,58 |

**Couture de sortie** : à 16,25, acte2.js coupe sur `VIEW.bonde` avec `BENCHED`. Rends ce que tu veux : la coupe remet tout.
**Grille 10 → 25 s** : 10,0 coupe · 10,2 la porte · 11,5 pourri · 12,1 la cuvette · 13,1 le pivot · 14,2 sous la grille · 14,6 bonde · 16,25 coupe.

## acte2.js

**02 AUTOPSIE (1/2) — 16,25 → 29,17** (ouvre, éclaté). `setAct(tl, 2, t.ouvre)`. Voir « Alors… on l'ouvre » dans le haut commun.

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 16,25 → 17,24 | Alors… on (16,37–17,20) | coupe 16,25 → `VIEW.bonde`, immobile | la bonde entière ≈ 60 %, pleine, sur le halo du receveur | `BENCHED` + `level` 1, `under` 0, `wall` 0, `halfWC` 0, `section` 0, `explode` 0 |
| 17,24 → 18,47 | l'ouvre (17,24) | recul `VIEW.bonde` → `VIEW.exploded` (17,20 → 18,80) | l'éclaté entier dans 440–1160 | `explode` 0 → 1 (1,1 s, `none`) ; `under` 0 → 0,5 (17,6 → 18,4 : le tuyau sous le sol se devine) |
| 18,47 → 20,48 | Sous la *grille* (18,72), un coude : le *siphon* (20,16) | glissé vers le coude éclaté (d ≈ 70) | le coude ≥ 50 % | callout Grille 18,75 → 19,6 ; callout Siphon 20,1 → 21,0 ; `punch` 20,16 |
| 21,04 → 23,60 | Ta cuvette a un coude pareil, moulé dans sa porcelaine (23,12) | `D.path` vers la cuvette (155 cm vers −x), arrivé `VIEW.wcHalf` à 21,9 | la cuvette coupée ≥ 60 % | `halfWC` 0 → 1 (21,6 → 22,5) ; `litWC` 0,6 sur `porcelaine` ; callout Cuvette 22,6 → 23,9 |
| 24,04 → 25,84 | Dessous, la *colonne* (24,80) file à l'égout | descente sous le sol vers `VIEW.stack` (24,0 → 25,6) | la colonne ≥ 40 % de la hauteur, les deux tuyaux qui la rejoignent | `under` 1, `wall` 1, `sewer` 0,3 → 0,9 ; callout Colonne 24,85 → 25,9 ; `punch` 24,80 |
| 26,08 → 29,17 | Et au creux… (26,40) le cœur (27,28) : la *garde* d'eau (28,08) | coupe 26,08 → `VIEW.heart` (CLOSE), lente orbite | le coude éclaté en coupe ≥ 50 %, la garde seule allumée | `under` 0, `wall` 0, `halfWC` 0, `explode` 1 ; `section` 0 → 1 sur `creux` (0,5 s) ; `litShower` 0 → 1 sur `coeur` ; `chip-coeur` 28,1 → 29,05 ; `punch` 28,08 |

**Couture de sortie** : 29,17, acte2b.js coupe sur `VIEW.section` (le coude en place, `explode` 0).
**Grille 16 → 25 s** : 16,25 coupe · 17,24 l'éclaté · 18,7 la grille · 20,2 siphon · 21,0 le voyage · 22,0 la coupe de la cuvette · 24,0 sous le sol · 24,8 colonne.

## acte2b.js

**02 AUTOPSIE (2/2) — 29,17 → 40,56** (principe, repos). Pas de `setAct`.

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 29,17 → 30,08 | Pourquoi ça marche ? | coupe 29,17 → `VIEW.section`, lente orbite (az −14 → −6) | le coude en coupe ≥ 60 %, sous le receveur | `BENCHED` + `section` 1, `under` 1, `explode` 0, `level` 1, `litShower` 0,6 |
| 30,42 → 32,76 | Pour passer, l'air doit *chasser* ce bouchon du coude (31,60) | même plan, glissé vers la sortie du coude | la surface côté tuyau | `gas` 0 → 0,7 (30,4 → 31,5 : les volutes montent du tuyau et butent sur l'eau) ; `push` 0 → 1 sur `chasser` (0,5 s) ; `chip-air` 31,0 → 32,9 |
| 33,28 → 36,04 | Mais environ cinq centimètres d'eau (33,88), c'est trop *lourd* pour l'égout (35,40) | glissé vers `VIEW.sectionLow` (33,0 → 33,6) | le coude sous le chiffre (y 800–1160) | `ruler` 0 → 1 (33,5) ; **keyFigure ≈ 5 centimètres** ; `push` 1 → 0 sur `lourd` (0,6 s : l'eau tient), `gas` 0,7 → 0,15 (35,4 → 36,2 : les volutes refluent) ; `punch` 35,40 |
| 36,31 → 37,56 | Chaque chasse la renouvelle | coupe 36,31 → `VIEW.wcHalf` | la cuvette coupée ≥ 60 % | `section` 0, `ruler` 0, `gas` 0, `halfWC` 1, `under` 0,6, `litWC` 0,6 ; `flush` 0 → 1 (36,45 → 38,0) ; `litWC` 1 à 37,7 |
| 38,0 → 40,28 | Mais une douche oubliée… personne ne la *remplit* (39,96) | `D.path` vers la douche, arrivé ≈ 39,2 sur `VIEW.section` élargi (d 90, el 14 : la grille sèche au-dessus) | le coude en coupe sous la grille | `halfWC` → 0 hors cadre, `section` 1, `under` 1, `level` 1 → 0,85 (38,4 → 40,2), `litShower` 0,3 ; `punch` 39,96 |

**Couture de sortie** : 40,56, acte3.js coupe sur `VIEW.door` avec `STAGED`.

## acte3.js

**03 RÉPONSE — 40,56 → 50,09** (zéro, réponse). `setAct(tl, 3, t.tozero)`. En coupes, un plan par souffle ; **« l'égout monte » est le plan le plus fort du film** (le plus grand, le plus mobile, le plus éclairé).

| Instant | Voix | Plan | Sujet / part du cadre | État |
| --- | --- | --- | --- | --- |
| 40,56 → 41,64 | Zéro (40,68) | coupe 40,56 → `VIEW.door` | la salle de bain au soleil, la valise devant la porte ouverte | `STAGED` + `door` 1, `bag` 1, `level` 1, `under` 0 ; **keyFigure 0 / Jour / le départ** (40,62 → 41,95) |
| 41,64 → 42,10 | Tu pars (41,64) | même plan | la porte qui se ferme | `door` 1 → 0 (41,5 → 42,1), `bag` 1 → 0 (41,5 → 41,8 : partie avec toi), `sun` 1 → 0,3 |
| 42,10 → 44,30 | Donc l'eau du coude… *s'évapore* (43,27) | coupe 42,10 → `VIEW.section`, très lente poussée | le coude en coupe ≥ 60 % | `section` 1, `under` 1, `room` 0,5 ; `vapor` 0 → 1 ; `level` 1 → 0,62 (42,3 → 44,3) ; les jours passent : `sun` 0,3 ↔ 0,8, trois respirations lentes (jamais un clignotement) ; `punch` 43,27 |
| 44,30 → 45,12 | Le niveau baisse (44,80) | poussée vers `VIEW.dip` (CLOSE) | la surface qui touche le haut du coude | `level` 0,62 → 0,5 (arrivé 45,1) |
| 45,52 → 46,08 | Plus de bouchon (45,76) | `VIEW.dip` | le passage ouvert ≥ 50 % | `level` 0,5 → 0,42 ; `mood` 0 → 1 (45,6, 0,3 s) ; `gas` 0,6 ; `chip-ouvert` 45,7 → 46,35 |
| 46,08 → 47,40 | l'égout *monte* (46,80) | **le climax** : `D.path` de `VIEW.dip` → par la grille → `VIEW.rise` (46,2 → 47,4), la caméra monte avec les volutes | les volutes qui envahissent la salle de bain en contre-jour, ≥ 70 % du cadre | `through` 0 → 1 (46,3 → 47,2), `gas` 1 ; `under` 1 → 0,3 quand la caméra passe le sol (46,9 → 47,2) ; `jolt` léger 46,8 ; `punch` 46,80 |
| 47,40 → 48,40 | Tu rouvres l'eau… (47,60) | `VIEW.rise`, petite poussée | la pluie de la pomme en contre-jour, l'eau qui file dans la grille | `rain` 0 → 1 (47,55 → 47,9), `sun` 1 |
| 48,40 → 50,09 | le bouchon se *reforme* (49,12) | coupe 48,40 → `VIEW.section` | le coude en coupe ≥ 60 % | `under` 1, `level` 0,42 → 1 (48,45 → 49,3) ; `through` → 0 à 48,9 (coupées net), `gas` 1 → 0 (48,9 → 49,7) ; `litShower` 0 → 1 et `mood` 1 → 0 sur `reforme` ; `rain` → 0 (49,6 → 50,0) ; `chip-reforme` 49,2 → 50,0 ; `punch` 49,12 |

**Couture de sortie** : 50,09, fin.js coupe sur `VIEW.house`.

## fin.js

**Chute → commentaire → like → abonnement → boucle — 50,09 → 72,4.** Le squelette pose déjà `retitle`, `D.verdict`, `duelCall`, `likeCall`, `nextFile`, `D.loop` : garde-les, écris la caméra et les états. `D.verdict` sur `laisses` (53,54 : le nom du compte s'allume là, comme le dit le `voir`).

| Instant | Voix | Plan | Sujet | État |
| --- | --- | --- | --- | --- |
| 50,09 → 54,57 | Le secret : ce n'est *pas* le tuyau (51,22) qui te protège. C'est l'eau que tu y laisses (52,75–53,82) | coupe 50,09 → `VIEW.house`, orbite lente | toute la salle de bain en verre, les tuyaux éteints | `STAGED` + `under` 1, `wall` 1, `see` 1, `room` 0,3, `sun` 0,5, `level` 1 ; `litWC` 52,8, `litShower` 53,05, `litBasin` 53,3 (0 → 1, 0,25 s chacun) ; retitle « Le tuyau » barré sur `pas`, « L'eau » sur « l'eau » (52,94) ; `punch` 51,22 |
| 54,57 → 58,40 | Pourquoi elle puait ? Son eau s'était évaporée : fais-la *couler* (57,38), ce soir | coupe 54,57 → `VIEW.section` élargi (la grille au-dessus) | le coude sec, puis plein | `see` 0, `wall` 0, `lit*` 0, `section` 1, `under` 1, `level` 0,3 ; `rain` 1 (57,2 → 58,6), `level` 0,3 → 1 (57,4 → 58,4), `litShower` 1 à 58,3 |
| 58,40 → 62,85 | En commentaire : ta douche oubliée… siphon plein (61,02), ou *sec* ? (61,66) | orbite lente qui recule (le coude sous le duel) | le coude plein | `duelCall` (déjà posé) ; `punch` 61,66 |
| 62,85 → 64,9 | Like : pour ton pote qui part en vacances | coupe 62,85 → `VIEW.door` reculé, orbite | la valise devant la porte entrouverte, la douche au fond | `STAGED` + `bag` 1, `door` 0,5, `under` 0, `section` 0, `level` 1 ; `likeCall` |
| 65,0 → 70,19 | Abonne-toi : prochain dossier… | orbite lente sur `VIEW.wc` (d 230) | la salle de bain au soleil, la cuvette pleine | rien du récit ne revient ; `nextFile` |
| 70,19 → 72,4 | Pendant ce temps, chez toi… | coupe 70,19 → `POSE0` reculé (d 330), puis `D.loop` (`rewind` 71,20) | la première image | `STAGED` + `FIRST` ; `flush` 0 → 0,2 (70,2 → 72,4 : la chasse part, la boucle tombe dans l'accroche) |

## Les candidates de la première image

Quatre, sur `FIRST` (`flush` 0,2, `see` 0,45, `under` 0,7, `sewer` 0,6) sauf indiqué, à 0,04 s : `.cache/planches/073/image0.json` (format `look --file`). Notées sur bouchons gris (planche `.cache/planches/073/architecte/p2.jpg`) : **les « éclairé » des bouchons (85 à 95 %) ne valent rien** (murs gris clairs) ; à reprendre sur la planche des vrais décors et de l'habillage, à côté de `docs/standard/064-planche.jpg`. Les six points : 1 événement en cours · 2 perspective basse · 3 menace derrière · 4 forme reconnue, vue d'où on ne la voit jamais, 40 % · 5 système déjà là · 6 bouge par son sujet. Barre : éclairé ≥ 25 %.

| | Candidate | Plein sur son halo | 1 | 2 | 3 | 4 | 5 | 6 | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A** | **Contre-jour au ras du carrelage** (`POSE0`, provisoire) | oui (le pied seul en verre) | ✓ chasse | ✓ | ✓ tuyau noir + lueur sous le sol | ✓ ≈ 45 % | ✓ le S dans le pied | ✓ tourbillon | la fenêtre dépolie derrière à gauche, son faisceau ; la plus complète |
| B | La cuvette pleine au soleil, côté pièce | oui (tout plein) | ✓ | ✓ | ½ (le tuyau sous le sol, sans contre-jour) | ✓ | ✗ (`see` 0 : le coude ne se voit pas) | ½ | la plus « 064 », mais la promesse (le coude) n'y est pas |
| C | Par en dessous, sous la dalle | non | ✓ | ✓✓ | ✓ | ½ (la cuvette vue d'en dessous se reconnaît moins vite) | ✓ | ✓ l'eau qui file vers la caméra | le point de vue jamais vu ; à essayer avec `see` 0,3 |
| D | La cuvette coupée, côté fenêtre | oui (la face coupée pleine) | ✓ | ½ | ½ | ½ (une coupe se lit moins vite) | ✓✓ | ✓ | caméra hors de la pièce, le mur de gauche est vu de dehors (invisible) |

Poses prêtes à coller :

```json
[
 {"at":0.04,"label":"A contre-jour","pose":{"tx":0,"ty":35,"tz":-25,"d":290,"az":38,"el":-3,"fov":40,"shift":-140,"side":0,"roll":0,"drift":0,"dof":0}},
 {"at":0.04,"label":"B soleil cote piece","pose":{"tx":0,"ty":35,"tz":-25,"d":290,"az":-36,"el":-2,"fov":40,"shift":-140,"side":0,"roll":0,"drift":0,"dof":0},"state":{"see":0,"under":0.6}},
 {"at":0.04,"label":"C sous la dalle","pose":{"tx":4,"ty":10,"tz":-30,"d":210,"az":24,"el":-24,"fov":44,"shift":-140,"side":0,"roll":0,"drift":0,"dof":0},"state":{"under":1,"see":0.6}},
 {"at":0.04,"label":"D cuvette coupee","pose":{"tx":0,"ty":30,"tz":-28,"d":230,"az":-70,"el":2,"fov":40,"shift":-140,"side":0,"roll":0,"drift":0,"dof":0},"state":{"halfWC":1,"see":0,"litWC":0.6}}
]
```

Deux sont pleines sur leur halo (A, B ; D l'est par sa face coupée). Sur bouchons, la cuvette tient y ≈ 800–1480 (≈ 45 % de la largeur) : le réservoir sous le titre, le pied qui passe sous les cartes d'accroche (1186–1542). Si A recule sur le point 4 à 270 px (la cuvette se perd dans le contre-jour), essayer A avec `az` 24 et `el` −6.
