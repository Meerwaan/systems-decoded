# 075 · L'étincelle de la prise — les actes

Cinq fichiers, cinq agents (quatre à la fois au plus). Chacun lit le **haut commun** et **sa** section (`grep -n "^## " docs/075-actes.md`). Contrat : `src/world.js` (`FIRST`, `POSE0`, `VIEW`, `BENCHED`, `STAGED`), `src/plan.js` (`PULL`, `EXPLODE`, `ZERO_MS`). Instants : la voix réelle (73,1 s), `npm run script -- 075` ; les mots sont dans `gen/episode.data.js`. Les poses de `VIEW` sont **provisoires** (réglées sur bouchons) : prends celles des journaux des décors (`docs/journal/075-salon.md`, `075-prise.md`) quand elles existent.

## Haut commun

**La barre : le 064 et le 073 refait** (`docs/standard-064.md`). La prise et la fiche, pleines et peintes, **sur 60 à 75 % de la largeur** dans les plans qui les montrent (≈ 45 % sous le titre-choc) ; le soleil bas qui rase le mur depuis la porte-fenêtre (−x), le même dans tous les plans ; **l'arc, seul néon des plans pleins** ; le courant (`flow`) et la bobine (`coil`) en veille seulement dans la coupe ou les rayons X ; **les rayons X une fois** (le moteur, au repos) ; pour voir dans la prise, **la coupe pleine** (`half`). **Point 7 : le climax (acte3.js, « L'arc s'allume ») est le plan le plus fort du film.** Pas d'établi : `BENCHED` est l'autopsie **dans le salon** qui recule (`room` 0,3).

**Exactitude.** La terre de la prise est **une broche** (en haut du puits) ; la fiche, classe II, a deux broches et un trou. **Deux alvéoles, une pince par alvéole.** Un seul nombre à l'écran : **100** (« cent fois par seconde ») ; pas de 230 V, de degrés, de millimètres, de « 10 ms », de norme. L'arc naît **du point de métal fondu**, à la lèvre de la pince : jamais un éclair qui saute un grand vide. Personne à l'image, **aucune main** (une main seule en gros plan fait mannequin, `CLAUDE.md`) : la fiche sort seule, l'interrupteur à pied s'enfonce seul, le cordon se tend seul. La scène et le ralenti sont une reconstitution (`sources`).

**L'histoire des nombres.** Accroche : l'étincelle déjà là (`pull` 1,4, `arc` 1, `flick` qui court à 1000/s). Promesse : le même instant au ralenti, puis figé (`flick` tenu) sur « lequel ? ». Scène : on reprend avant (`pull` 0, `run` 1), la fiche glisse (0,5), la coupe montre le contact qui se réduit (0,6 → 1,05) jusqu'au point. Autopsie : intemporelle, la fiche enfoncée (`pull` 0), l'éclaté, la coupe, le point. Principe : le point fond, l'arc, il s'éteint au zéro. Repos : le moteur aux rayons X. Acte 3 : le ralenti extrême du point jusqu'à l'arc, nourri par la bobine, éteint au zéro (`wear` 1). Fin : l'appareil éteint, la fiche sortie sans arc, la prise noircie (`soot`). La boucle rend `FIRST`.

**`flick`, l'horloge de l'événement** (ms de l'histoire) : l'arc, les étincelles, les gouttes et l'en-tête la lisent. **Monte-la toujours en `"none"`** : 1000/s en temps réel, 20 à 60/s au ralenti, tenue = arrêt sur image. **L'arc s'éteint quand `flick` passe un multiple de 10** (`ZERO_MS`) : cale la rampe pour que ce passage tombe sur le mot (« s'annule » 35,32 ; « s'éteint » 50,44), et `arc` → 0 en 0,08 s à cet instant. Après une coupe, remets `flick` avec la coupe.

**L'en-tête** (main.js, rien à faire) : « Branché », « Un point » (signal, `pull` 0,6 → 1,1), « Arc » (signal, `arc` > 0,3), « Coupé » (`pull` ≥ 1,9), « Éteint » (`run` 0, fiche dedans) ; « Courant » en % de la crête, lu sur `flick`. **La courbe du courant** (`wave` 0 → 1, `#wave`, zone haute) : principe 33,9 → 35,5 et climax 48,8 → 50,9 ; le point de la courbe passe à zéro quand `flick` passe un multiple de 10.

**La grille de rétention (0 → 25 s).** Image 1 : le sujet bouge (l'étincelle, les gouttes, la fiche qui sort) — mouvement de la première demi-seconde visé ≥ 4. **Le titre-choc tient la zone haute jusqu'à ≈ 4,1 s** : la prise est cadrée **sous lui** (y 800–1450), aucune étiquette dans 436–790 avant 4,1 s. De 10 à 25 s, un changement toutes les 2 à 3 s (relevés dans chaque section), aucune plage lente de 2 s. `D.punch` : un par phrase au plus, sur son mot-clé, jamais sur une coupe ni l'image 0 : `étincelle` 1,48 · `pas` 3,12 · `arrêter` 5,27 · `lequel` 9,32 · `point` 14,98 · `là` 16,42 · `pince` 20,88 · `borne` 23,20 · `point` 27,12 · `arc` 33,24 · `bobine` 39,00 · `explose` 44,32 · `allume` 45,76 · `éteint` 50,44 · (fin) `prise` 54,82 · `noir` 62,86.

**« Alors… on l'ouvre. »** seul dans son plan (acte2.js) : coupe à `toopen` 17,29 (avant « Alors » 17,41) sur **la prise entière, fiche enfoncée**, pleine, de trois quarts, sur la tache de soleil, le salon reculé, **presque immobile pendant « Alors… on »** ; **l'éclaté s'ouvre sur « l'ouvre »** (`explode` 18,19), ni avant ni 0,3 s après — exigence de Merwan du 08/12 : c'est LE plan le plus soigné du film. La cascade est dans `explodeOf` (chaque pièce part en `power3.out` à son tour) : le tween global est **linéaire**, `st(t.explode, 1.3, { explode: 1 }, "none")` → fiche 18,19 · plaque 18,29 · enjoliveur 18,40 · volet 18,50 · **pinces 18,61** · socle 18,71 · bornes 18,81 · support 18,92 ; tout est posé à ≈ 19,5. Les pièces sortent **sur l'axe de la fiche** (+z), de l'extérieur vers le cœur. La caméra recule et tourne de 10° au plus (`VIEW.whole` → `VIEW.exploded`, 18,05 → 19,9, `sine.inOut`). Lisible à 270 px dès ouvre +0,4 ; **les pinces, le cœur, sont les plus éclairées**. Planche de contrôle de 8 instants (17,9 → 20,7) à côté des ouvertures du 064 et du 073.

**Le chiffre géant** (`keyFigure`, `@kit/blocks.js`) — **un seul** : la voix ne dit qu'un nombre. Seul dans la zone haute, le sujet cadré dessous (y 800–1160), sorti avant la coupe :

| Fichier | Repère | Valeur | Unité (en lettres) | Kicker | Ton | Source |
| --- | --- | --- | --- | --- | --- | --- |
| acte2b.js | `principe:cent` 35,75 → `at` 35,62 (`count` 0,4), `hideAt` ≤ 36,80 | 100 | fois par seconde | Le courant s'annule | veille | 50 Hz : deux passages par zéro par période (calcul [O], `sources`) |

**Les étiquettes XL** (`index.html`, cachées à 0 par main.js, montrées par leur acte avec `D.chip`, un ou deux mots) : acte1 `chip-aspi` (Il tourne / Aspirateur, ink), `chip-point` (Tout le courant / Un point, signal) ; acte2 `chip-alveole` (Les deux / Alvéoles, ink), `chip-pince` (À ressort / Pince, veille), `chip-broche` (Ta fiche / Broche, ink), `chip-borne` (Le câble du mur / Borne, ink), `chip-point` de nouveau ; acte2b `chip-arc` (Le métal saute / Arc, signal), `chip-bobine` (Le moteur / Bobine, veille). Les callouts de l'éclaté (`co.add({ title })`) sont permis aussi, en XL (62 px) : **jamais deux sur la même pièce, jamais l'une sur l'autre, jamais dans la zone haute pendant le chiffre géant, la courbe ou le titre-choc.**

**Anti-parasites.** Une coupe se pose 0,1 à 0,15 s **avant** sa phrase, dans le souffle ; plus d'un quart de tour en une seconde est une coupe ; `dof` aux seules poses `CLOSE` (≤ 8) ; la caméra ne traverse ni la plaque, ni la fiche, ni l'aspirateur (elle traverse le mur coupé seulement avec `half` 1). Un plan rend les nombres qu'il a montés (`half`, `explode`, `see`, `coil`, `flow`, `wave`) avant sa coupe, ou la coupe les remet (`STAGED`, `BENCHED`). `pull` ne saute pas dans un plan (sauf sur une coupe) ; `arc` ne s'allume jamais sans `burst` ou `melt` ≥ 0,8 juste avant ; `fs` 12–16 sur la prise, 120–200 sur le salon (l'ombre suit).

**Sons** : la grille `sfx` est dans `episode.json` (dans les souffles) ; le `monteur-son` pose ensuite les sons du sujet (`075-aspirateur` — tenu, **bus `fx`** —, `075-fiche-sort`, `075-arc-debranche`, `075-moteur-coupe`, `075-interrupteur`). Les actes ne touchent pas à `sfx`.

**La boucle** : fin.js revient sur `POSE0` et `FIRST` (`D.loop`, `rewind` 72,12) ; la dernière image est la première (l'étincelle qui jaillit).

## acte1.js

**01 MENACE, 0 → 17,29** (`toopen`). Trois beats, dix phrases. Entrée : `FIRST`, `POSE0`. Sortie : à 17,1 s, la coupe macro sur le point (`VIEW.point`, `half` 1, `pull` 1,05, `heat` 0,6) — acte2 coupe à 17,29 sur la prise entière (rien n'est hérité).

| Instants | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 0 → 2,4 | « Tu débranches : une *étincelle*. » | `POSE0` : la fiche de profil sort (`pull` 1,4 → 1,9 en 2 s), l'étincelle jaillit de l'écart, gouttes (`flick` 0 → 2400, `"none"`), la caméra glisse déjà (`glide`, à vérifier à 0,3 et 0,7 s) ; punch `étincelle` 1,48 | prise + fiche ≈ 45 % sous le titre-choc |
| 2,4 → 3,6 | « Mais ta prise n'est +pas+ cassée. » | l'arc s'éteint (`arc` → 0 à 2,45, `flick` = 2450 : un zéro), la fiche continue de sortir ; la plaque intacte, nette dans la lumière rasante ; punch `pas` 3,12 | idem, la plaque en premier |
| 3,9 → 5,7 | « C'est ton courant qui refuse de s'+arrêter+. » | coupe 3,95 (le titre-choc est parti à ≈ 4,1) : **candidate C** (la fente, macro) à `pull` 1,2 : le même instant **au ralenti** (`flick` 20/s), l'arc qui tient et s'étire entre broche et pince | l'écart et l'arc ≈ 60 % |
| 6,2 → 7,5 | « Sauf qu'il ronge ta prise. » | une goutte arrachée part (`spray`), le noir gagne le bord de l'alvéole (`soot` 0 → 0,3 sur « ronge » 6,72) | idem |
| 7,9 → 9,6 | « Un geste l'en empêche… *lequel* ? » | **arrêt sur image** : `flick` tenu à 8,4 (les gouttes et l'arc figés dans l'air), la caméra seule glisse lentement ; punch `lequel` 9,32 | idem |
| 10,3 → 11,4 | « Ton aspirateur tourne. » | coupe 10,28 : `VIEW.room` (`STAGED`, `run` 1, `pull` 0, `arc` 0, `fs` 160) — l'aspirateur plein sur le parquet, son cordon le long de la plinthe jusqu'à la prise ; `chip-aspi` 10,5 → 11,7 | l'aspirateur ≈ 40 %, la prise lisible au fond |
| 11,7 → 12,7 | « Ta fiche glisse. » | coupe 11,68 : `VIEW.plug` (`fs` 14), `pull` 0 → 0,5 sur « glisse » | prise + fiche ≈ 65 % |
| 12,9 → 15,1 | « Le contact rétrécit… jusqu'à un point. » | coupe 12,90 : `VIEW.point` en coupe (`half` 1, `room` 0,5) : la plage de contact (signal sombre) se réduit, `pull` 0,6 → 1,05 de 13,1 à 15,0, `heat` 0,6 sur « point » 14,98 ; `chip-point` 15,0 → 16,6 ; punch `point` | la broche et la lèvre ≈ 70 % |
| 15,5 → 16,5 | « Tout le courant passe *là*. » | `flow` 0 → 1 (les impulsions veille convergent dans le point), la caméra resserre ; punch `là` 16,42 ; `flow` → 0 avant 17,25 | le point au centre |

Changements 10 → 17 s : 10,28 · 11,68 · 12,26 (glisse) · 12,90 · 14,98 · 15,57 · 16,42 : aucune plage lente de 2 s.

## acte2.js

**02 AUTOPSIE, 17,29 → 27,6** (`ouvre`, `eclate`). **L'ouverture : la planche de contrôle (8 instants, 17,9 → 20,7) avant tout le reste.** Entrée : la coupe `toopen` 17,29. Sortie : à 27,6, `VIEW.point` en coupe, `pull` 1,05, `heat` 0,6, `explode` 0, `half` 1 — acte2b continue dans le même plan (pas de coupe sur « Pourquoi ? »).

| Instants | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 17,29 → 18,19 | « Alors… on » | coupe `VIEW.whole` (`BENCHED`, `pull` 0, `half` 0, `explode` 0, `arc` 0, `heat` 0, `melt` 0, `flow` 0) : la prise entière, fiche enfoncée, de trois quarts, sur la tache de soleil ; **presque immobile** | prise + fiche ≈ 60 % |
| 18,19 → 19,5 | « l'ouvre. » | **la cascade** (haut commun) ; la caméra recule vers `VIEW.exploded` (18,05 → 19,9) | l'éclaté ≈ 70 % |
| 19,36 → 20,4 | « Derrière les deux alvéoles, » | l'enjoliveur éclaté : les deux trous du puits ; `chip-alveole` (ancre `A.alveole`) 20,0 → 20,8 | idem |
| 20,6 → 21,6 | « une +pince+ à ressort » | glisse vers `VIEW.heart` (20,5 → 21,5) ; `half` 0 → 1 (20,7 → 21,2) : les pinces éclatées coupées, leur ressort ; `chip-pince` (ancre `A.contact`) 20,9 → 22,1 ; punch `pince` 20,88 | les pinces ≈ 60 % |
| 21,6 → 22,5 | « serre chaque broche. » | **la cascade à l'envers** : `explode` 1 → 0 (21,6 → 22,3, `sine.inOut`) — la fiche revient s'enfoncer, sa broche entre dans la pince **qui s'ouvre et la serre** ; coupe à 21,62 sur `VIEW.seated` (coupe) ou glisse si le cadre tient ; `chip-broche` 22,2 → 22,8 | la broche dans la pince ≈ 65 % |
| 22,8 → 24,6 | « Puis la borne, qui tient le câble du mur. » | glisse vers `VIEW.terminal` (22,75 → 23,6) : la borne, son levier, le conducteur du câble serré dedans, la boîte et le mur coupés ; `chip-borne` 23,2 → 24,7 ; punch `borne` 23,20 | la borne et le câble ≈ 55 % |
| 24,9 → 26,2 | « Et entre broche et pince… » | glisse vers `VIEW.point` (24,85 → 25,9) ; `pull` 0 → 0,7 | broche + lèvre ≈ 70 % |
| 26,5 → 27,2 | « le dernier *point*. » | `pull` 0,7 → 1,05 (26,5 → 27,1), `heat` 0 → 0,6 sur « point » 27,12 ; `chip-point` 26,7 → 27,6 ; punch `point` 27,12 | le point au centre |

## acte2b.js

**02 AUTOPSIE, 27,6 → 41,03** (`principe`, `repos`). Entrée : `VIEW.point` en coupe, `pull` 1,05, `heat` 0,6 (pas de coupe). Sortie : à 40,9, `VIEW.coil` (`see` 1, `coil` 1, `flow` 1) — acte3 coupe à `tozero` 41,03.

| Instants | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 27,9 → 28,2 | « Pourquoi ? » | le point, tenu ; la caméra repart (6 à 10° d'`az`) | le point au centre |
| 28,6 → 30,1 | « Ton courant ne s'arrête pas sur commande. » | `pull` 1,05 → 1,1 : la broche recule, le point tient ; `flow` 0 → 1 (le courant qui pousse dans la broche) ; `melt` 0 → 0,4 (le point fond) | broche + lèvre ≈ 70 % |
| 30,4 → 32,6 | « Donc il saute l'écart en emportant du métal, » | `melt` → 1 (le pont), `burst` 0 → 1 → 0 (31,0 → 31,4), `arc` 0 → 1 (31,1), `spray` 0,8 (les gouttes partent sur « métal » 32,16) ; `flick` 30/s | l'arc ≈ 50 % |
| 32,9 → 33,5 | « c'est un +arc+. » | `chip-arc` 33,24 → 33,85 ; punch `arc` 33,24 | idem |
| 33,9 → 35,4 | « Il s'éteint quand le courant s'annule, » | glisse vers `VIEW.pointLow` (sujet sous 800) ; `wave` 0 → 1 (33,9 → 34,1) ; `flick` cale un multiple de 10 sur 35,32 : `arc` → 0 là ; `wave` → 0 à 35,40–35,55 | l'arc sous la courbe |
| 35,6 → 36,6 | « cent fois par seconde. » | **chiffre géant 100** (tableau du haut commun) ; dessous, le point refroidit (`heat` → 0,2), la broche reculée | le point sous le chiffre |
| 36,95 → 38,5 | « Mais ton aspirateur a un moteur. » | coupe 36,95 : `VIEW.vacXray` (`room` 0,5, `run` 1, `see` 0 → 1 en 0,5 s, `half` 0, `flow` 0, `wave` 0, `fs` 60) : la coque passe aux rayons X, le moteur plein dedans | l'aspirateur ≈ 65 % |
| 38,8 → 40,7 | « Sa +bobine+ refuse que le courant s'arrête. » | glisse vers `VIEW.coil` (38,7 → 39,8) ; `coil` 0 → 1 sur « bobine » 39,00 ; `chip-bobine` 39,0 → 40,6 ; `flow` 0 → 1 sur « refuse » (les impulsions partent dans le cordon vers la prise) ; punch `bobine` 39,00 | le moteur ≈ 60 % |

**Rayons X : ici seulement** (`see`), 36,95 → 41,03 ; rendus à 0 par la coupe d'acte3.

## acte3.js

**03 RÉPONSE, 41,03 → 51,37** (`zero`, `reponse`). Entrée : coupe `tozero` 41,03. Sortie : à 51,2, la coupe `VIEW.point` en coupe, `arc` 0, `wear` 1, `heat` 0,2, la fumée qui retombe — fin.js coupe à `toverdict` 51,37.

| Instants | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 41,03 → 42,0 | « Ta fiche s'écarte. » | coupe `VIEW.point` (`STAGED` + `half` 1, `room` 0,5, `run` 1, `pull` 0,8, `heat` 0, `melt` 0, `arc` 0, `see` 0, `coil` 0, `flow` 0, `flick` 0) : le contact plein ; `pull` 0,8 → 1,05 ; **ralenti extrême** (`flick` 5/s) | broche + lèvre ≈ 75 % |
| 42,3 → 43,0 | « Le point fond. » | `heat` 0 → 1, `melt` 0 → 0,4 | le point au centre, très près |
| 43,4 → 43,9 | « S'étire. » | `pull` 1,05 → 1,12, `melt` → 1 : le pont de métal liquide s'étire | idem |
| 44,3 → 44,9 | « *Explose*. » | `burst` 0 → 1 (44,32) → 0,4 ; `jolt` ; punch `explose` 44,32 | idem |
| 45,4 → 46,2 | « L'arc s'+allume+. » | **LE CLIMAX, sans coupe sur le contact** : `arc` 0 → 1,2 (45,71), `spray` 1, `flick` 40/s ; la caméra encaisse (`jolt`) puis recule vers `VIEW.climax` (l'arc remplit le cadre) — ou, si la planche le dit plus fort, **une coupe à 45,30** sur `VIEW.climaxWide` (la prise dans le salon en contre-jour, la lumière de l'arc portée sur le mur et la plinthe) puis retour à `VIEW.climax` à 46,45 ; punch `allume` 45,76 | l'arc ≥ 60 % |
| 46,5 → 47,4 | « Ta bobine le nourrit. » | `flow` 1 : les impulsions veille arrivent par la broche et **nourrissent l'arc** (`arc` 1,2 → 1,5) | idem |
| 47,6 → 48,6 | « Il arrache du métal. » | `spray` 1, gouttes ; `wear` 0 → 0,7 (la lèvre se creuse, noircit) | idem |
| 48,9 → 49,8 | « Le courant s'annule… » | `wave` 0 → 1 (48,8), glisse sous la zone haute (`VIEW.pointLow`) ; `flick` cale un multiple de 10 sur 50,44 | l'arc sous la courbe |
| 50,1 → 50,8 | « l'arc s'+éteint+. » | `arc` 1,5 → 0 en 0,08 s à 50,44 ; `heat` → 0,2, `wear` → 1, `flow` → 0 ; noir, la broche fume à peine ; `wave` → 0 à 50,9 ; punch `éteint` 50,44 | le point au centre |

Le climax est le plan le plus grand, le plus mobile et le plus éclairé du film (point 7) : à comparer à la première image sur la même planche.

## fin.js

**51,37 → 73,1** (`chute`, `comment`, `like`, `abo`, `boucle`). Entrée : coupe `toverdict` 51,37. Sortie : `FIRST` et `POSE0` (`D.loop`, `rewind` 72,12).

| Instants | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 51,37 → 55,1 | « Le piège : l'étincelle vient de ton appareil allumé, pas de ta prise. » | coupe `VIEW.wide` (`STAGED`, `run` 0, `pull` 9 : la fiche pend au sol, `fs` 180) : le salon calme, l'aspirateur s'est tu ; `retitle` « L'étincelle vient de » : **Ta prise** barré (`strikeAt` 54,34 « pas »), **Ton appareil** (veille) ; `D.verdict(54,34)` ; `hideAt` ≤ 55,15 ; punch `prise` 54,82 | le salon, l'aspirateur et la prise lisibles |
| 55,2 → 56,3 | « C'est ta prise qui paie. » | coupe 55,20 : `VIEW.crater` (`room` 0,3, `explode` 1, `half` 1, `wear` 1) : la pince sortie de l'éclaté, le cratère noirci | la pince ≈ 60 % |
| 57,1 → 58,8 | « Ce geste ? Éteins l'appareil, » | coupe `tocta` 57,13 : `VIEW.pedal` (`STAGED`, `run` 1, `pull` 0, `wear` 0) ; `pedal` 0 → 1 sur « Éteins » 58,06, `run` 1 → 0 (58,1 → 58,9) | l'aspirateur ≈ 55 % |
| 58,9 → 59,6 | « puis débranche. » | coupe 58,92 : `VIEW.plug` (`run` 0) : `pull` 0 → 9 franchement (59,2 → 59,7), **aucun arc** | prise + fiche ≈ 65 % |
| 60,0 → 63,1 | « En commentaire, autour de tes prises… propre ou noir ? » | coupe 59,95 : `VIEW.duo` (`pull` 9, `soot` 1) : les deux postes côte à côte, A noirci, B propre ; `duelCall` (`from` 61,70, `aAt` 62,22 « propre » veille, `bAt` 62,86 « noir » signal, `to` 63,58) — jamais la réponse tapée ; punch `noir` 62,86 | les deux postes ≈ 70 % |
| 63,7 → 65,8 | « Like pour ton ami qui tire le câble. » | coupe 63,75 : `VIEW.tug` (`pull` 0, `soot` 0) ; `tug` 0 → 1 sur « tire » 65,20 (le cordon se plie net au manchon, la fiche bascule, coincée) ; `likeCall` | fiche + cordon ≈ 60 % |
| 66,0 → 71,3 | « Abonne-toi : prochain dossier… et l'eau ne change pas. » | coupe 66,0 : orbite lente du salon au soir (`VIEW.wide` → az −10, `run` 0), rien du sujet ne revient ; `nextFile` (`showAt` 66,91, `factAt` 67,76, `hideAt` 71,0, rail 66,2 → 71,0) : « Le mitigeur thermostatique », « Quelqu'un tire la chasse. Ta douche ne change pas. » | le salon |
| 71,39 → 73,1 | « En sortant de ta douche… » | coupe `toloop` 71,39 vers la pose d'accroche reculée (`POSE0`, d × 1,3, `STAGED`, `run` 1, `pull` 0,4) ; `D.loop` : retour à `POSE0` et `FIRST` (l'étincelle rejaillit) | prise + fiche |

## Les candidates de la première image

Quatre, sur décors finis et habillés, à 0,04 s, **avec l'en-tête et le titre-choc** (`npm run look -- 075 --file .cache/planches/075/image0.json --out .cache/planches/075/image0.jpg --cols 4`), à côté de `docs/standard/064-planche.jpg`. État : `FIRST` (`pull` 1,4, `arc` 1, `spray` 0,6, `melt` 1, `run` 1) sauf mention. « Éclairé » : mesuré sur bouchons (sans valeur sur le vrai décor, à remesurer).

| | A · Le long de la plinthe | B · La face au soleil | C · La fente | D · La coupe |
| --- | --- | --- | --- | --- |
| 1 · événement en cours | ✓ l'étincelle, les gouttes | ✓ | ✓ l'arc qui sort de l'écart | ✓ l'arc dedans |
| 2 · perspective basse | ✓ au ras du parquet, la plinthe file | ½ (el 6 ; −4 possible) | ✓ | ½ |
| 3 · la menace derrière | ✓ l'aspirateur qui tourne au point de fuite | ✗ le mur | ✗ | ✗ |
| 4 · forme reconnue, vue jamais vue, ≥ 40 % | ✓ la fiche de profil au ras de la plinthe, ≈ 45 % | ½ vue connue, ≈ 65 % | ✓ l'écart d'un centimètre, ≈ 60 % | ½ une coupe ne se reconnaît pas en ⅓ s |
| 5 · le système déjà là | ✓ la prise | ✓ | ✓ | ✓ |
| 6 · bouge par son sujet | ✓ la fiche sort | ✓ | ✓ | ✓ |
| éclairé ≥ 25 % (bouchons) | **17–22 % : à risque** — il faut la prise dans la tache de soleil | 44 % — **plein sur son halo** | 65 % — **plein sur son halo** | 49 % |

Ma préférence : **A**, si le vrai décor passe 25 % (sinon **B** à el −4). `POSE0` est A.

Poses prêtes (`essais.json`) :
```json
[
 {"at":0.04,"label":"A plinthe","pose":{"tx":8,"ty":20,"tz":6,"d":52,"az":-74,"el":-3,"fov":40,"shift":-150,"side":0,"roll":0,"dof":0}},
 {"at":0.04,"label":"B face","pose":{"tx":0,"ty":20,"tz":2.5,"d":40,"az":-38,"el":-4,"fov":34,"shift":-150,"side":0,"roll":0,"dof":0}},
 {"at":0.04,"label":"C fente","pose":{"tx":-0.5,"ty":20,"tz":1.5,"d":18,"az":-30,"el":4,"fov":34,"shift":-150,"side":0,"roll":0,"dof":8}},
 {"at":0.04,"label":"D coupe","pose":{"tx":-0.95,"ty":20,"tz":-1,"d":14,"az":-70,"el":8,"fov":32,"shift":-150,"side":0,"roll":0,"dof":8},"state":{"half":1,"room":0.6}}
]
```
Réserve : **E · contre-jour** (`{"tx":-14,"ty":20,"tz":8,"d":58,"az":80,"el":-2,"fov":40,"shift":-150,"side":160}`) — la porte-fenêtre au point de fuite, la prise à droite : à éviter sous les boutons de TikTok (x > 905) si `side` ne la ramène pas.
