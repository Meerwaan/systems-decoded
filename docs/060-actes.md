# 060 · Heures creuses — le plan de mise en scène

**La voix est enregistrée** (une prise, `eleven_v4_turbo`, **91,73 s**) : le minutage est RÉEL. Tout instant se lit dans le script — un repère d'`episode.json` (`cues` : 30, vérifiés un par un sur la table des mots) ou `D.times({ nom: "beat:mot" })` (`#2` pour la deuxième occurrence : `comment:auto#2`) — **jamais un nombre de secondes en dur**. Les secondes ci-dessous servent à se repérer (`npm run script -- 060`). Cinq fichiers, cinq agents : `acte1.js` (0 → `tobench` 18,97), `acte2.js` (→ `toprincipe` 30,61), `acte2b.js` (→ `tozero` 46,21), `acte3.js` (→ `toverdict` 63,85), `fin.js` (→ 91,73) — aujourd'hui des squelettes qui construisent, à réécrire en entier. Forme : `episodes/017-irm/src/acte*.js` ; fin : `kit/template/src/fin.js` ; outils : `kit/lib/direct.js`, `kit/lib/blocks.js`. Les poses qui cadrent seront dans les journaux des décors (`docs/journal/060-model.md`, `060-couloir.md`, `060-reseau.md`) et dans `docs/060-actes-maj.md` : pars d'elles ; `VIEW` est réglé sur des bouchons.

## La scène, et ce qu'on a le droit d'affirmer
Midi pile, l'hiver (un scénario : `sources` le dit). Le calendrier du Linky entre dans une plage d'heures creuses : son contact sec se ferme, la bobine du contacteur tire, ses deux contacts claquent, la ligne 20 A alimente la résistance du ballon. Enedis écrit ce calendrier à distance ; dès décembre il déplace celui de 9,3 millions de foyers, peu à peu. Hiver 2022 : à midi, les contacts secs ne se fermaient plus, les contacteurs restaient au repos, la chauffe partait la nuit — 2,4 GW de moins à 12 h 30.
- **À ne montrer ni dire** : une coupure (aucun ballon qui refroidit, aucun tableau qui « coupe », la France ne s'éteint jamais en noir) ; « le Linky coupe ton chauffe-eau » (c'est le contacteur qui ferme la puissance) ; « 20 A qui circulent » (c'est le calibre de la ligne : « ligne 20 ampères ») ; un nombre de ballons ; « 12:00 = ton changement » comme un fait général (l'en-tête est l'heure de l'histoire) ; une facture ; « tu choisis tes horaires ». Aucune main, personne.
- Les étiquettes : `index.html` porte `chip-commande` (Le petit courant / Commande, veille), `chip-repos` (Contacteurs / Au repos, veille), `chip-nuit` (La chauffe / Passe à la nuit, veille), `chip-auto` (Manette / Auto, veille), `chip-pleines` (Marche forcée / Heures pleines, signal) — cachés tant qu'un acte ne les amène pas ; `#retitle` (Heures creuses : « Seulement la nuit » barré → « Le réseau choisit ») ; `#duel` (Ta manette ? Auto · Marche forcée) ; `#next` (061 : « Son test : un seul cycle. La vraie alerte en fait trois. »). Les pièces se nomment avec `co.add`, un ou deux mots, sans chiffre : « Contact sec », « Disjoncteur » (petit mot « 2 ampères »), « Contacteur » (« jour-nuit »), « Contacts », « Bobine », « Linky », « Ballon », « Résistance », « Manette ». `data-labels="xl"` : étiquettes XL.

## L'en-tête : l'heure de l'histoire (main.js — tu ne l'écris jamais, tu bouges les nombres)
- **`hour`** → l'horloge (`12` = 12:00:00 ; au-delà de 24, elle reboucle). 12:00:00 dès l'image 0 (le contacteur ferme parce que les heures creuses commencent), tenue pendant la promesse, qui court en temps réel à partir de « pile » (10,82) ; tenue sur l'établi ; le repos peut lui faire faire un tour de jour (l'aiguille du cadran suit) ; 2022 : 11:59:50 → 12:00:00 sur `reponse:pile` → 12:30:00 sur « midi et demi ».
- **`hc`** → « Heures creuses » (veille, 1) / « pleines » (encre, 0). **`archive`** 1 → le titre de l'en-tête lit « Hiver 2022 » (de `tozero` à `toverdict`). Après `toloop`, tout lit `FIRST`.

## Ce que tout acte respecte
- **Chaque phrase a sa démonstration, sur le mot.** Un acte commence par une coupe dont la pose est complète et l'état dit tout (`{ ...STAGED, … }`, `{ ...BENCHED, … }`, `{ ...MAPPED, … }`, `ROOFED`), sauf l'acte 1 (`POSE0`, `FIRST`). Il rend la main à l'instant où le suivant coupe ; rien ne déborde (étiquettes, chiffres sortis avant la coupe).
- **Chaque coupe est un raccord** (même pièce à la même place : `benchCut` ; même mouvement qui continue ; même forme : l'anneau du cadran → la France). Les repères `to…` sont posés 0,12 à 0,3 s avant leur phrase, dans le souffle.
- **La grille** : 0 → 0,5 s, les contacts claquent dès l'image 1 et le son du contacteur part à 0,10 s, avant le premier mot (0,33) ; la caméra bouge dès l'image 1. **Le titre-choc occupe la zone haute jusqu'à 2,92 s** (sortie 2,68 → 2,92) : rien d'autre dedans avant (ni étiquette, ni chiffre, ni Linky). 10 → 25 s : un changement toutes les 2 à 3 s, aucune plage lente de 2 s. « Alors… on l'ouvre. » **seul dans son plan** : la coupe vers l'établi tombe à `tobench` (18,97), AVANT « Alors… » (19,09), dans le quasi-silence (`hush`) ; **l'éclaté s'ouvre SUR « on »** (`explode` 19,88). Porte de l'acte 3 : coupe et coup dans le souffle (`tozero` 46,21).
- **Les mots qui frappent** (`D.punch(t, 0.06)`, un par phrase au plus, jamais sur une coupe ni à moins d'une seconde d'un autre) : *clac* 1,32 · *mot* 9,56 · *chauffer* 12,30 · +obéir+ 17,73 · +bobine+ 29,60 · +chauffe-eau+ 38,28 · *réécrit* 45,72 · *coupures* 48,64 · *repos* 56,56 · +moins+ 63,12 · *plus* 65,98 (le barré) · *tableau* 82,36. `D.captionStyle({ hit: 0.25 })` une fois (acte 1).
- **`mood`** : 1 (signal) dans l'acte 1 ; 0 sur l'établi et toute l'autopsie ; 1 de `tozero` à « restent au repos » (`trigger` 56,56) où il tombe à 0 (le système gagne) ; 0 dans la fin. Jamais à mi-chemin plus d'une demi-seconde. Le halo du contacteur est veille quoi qu'il arrive.
- **Zones** : en-tête 236–410 · zone haute 436–790 (une chose à la fois : titre-choc, chiffre géant, étiquette ou panneau) · sujet 440–1160, à gauche du centre s'il descend sous 880 (boutons de TikTok x > 905 de 880 à 1760) · cartes d'accroche 1186–1542, sous-titres 1248–1488 · rien d'important sous 1600. Planches AVEC l'en-tête.
- Mouvements longs `sine.inOut`, reculs et plongées par rapport (`shot(at, durée, pose, ease, fromD)`) ; plus d'un quart de tour en une seconde = coupe ; la caméra traverse le verre (murs, cuve), jamais le contacteur, le Linky ni le 2 A. La rangée de modules se traverse lentement (motif rayé). `dof` aux seuls gros plans (`CLOSE`), toute autre pose dit `dof: 0`. **Plan-séquence** (pilote 038) : pas la règle ici, mais pas de « coupe + poussée de 10 % » — chaque plan bouge.
- La lumière suit le sujet : `fx fy fz` autour de lui, `fs` ≈ 40 le contacteur, 60 le tableau, 150 le ballon, 400 la chaîne, `SIZE` (14) l'établi, ≈ 12 000 la France. Un nombre de l'état ne porte jamais le nom d'une propriété de GSAP : la liste de `FIRST` est fermée ; s'il t'en manque un, « À changer ailleurs ».
- **La boucle** : la dernière phrase « Et pendant qu'elle hurle… » retombe sur « Ton tableau électrique fait clac » ; **la dernière image est la première** (`D.loop` ramène `FIRST` et `POSE0` : contacts à mi-course, bobine qui tire, résistance à 0,12).
- 26 images lues au plus. Journal : `docs/journal/060-<ton fichier>.md`. Planches et `essais.json` dans `.cache/planches/060/<ton fichier>/`, jamais dans `renders/`.

## Les chiffres géants (`keyFigure`, quatre, seuls dans la zone haute, sujet cadré dessous y 800–1160)

| repère | valeur | unité (en lettres) | kicker | ton | source | le plan dessous |
| --- | --- | --- | --- | --- | --- | --- |
| `k93` − 0,15 (5,25) → sortie ≤ 8,40 | 9,3 (`decimals` 1) | millions de foyers | Dès décembre | signal | Enedis, 10/11/2026 [P] | la France, les points qui basculent en veille (`moved`) |
| `k20` − 0,15 (37,21) → ≤ 38,70 | 20 | ampères | La ligne du ballon | ink | Hager ETS221B, Choisir, Selectra [S] | la tête épaisse qui court la ligne 20 A vers le ballon |
| `k43` − 0,15 (57,45) → ≤ la coupe suivante | 4,3 (`decimals` 1) | millions de foyers | Hiver 2022 | veille | Enedis, 16/11/2022 [P] | le recul à travers les rangées de tableaux au repos |
| `k24` − 0,15 (61,74) → ≤ 63,61 | 2,4 (`decimals` 1) | gigawatts de moins | À midi et demi | veille | Enedis, 16/11/2022 [P] | la courbe dont le pic s'abaisse (`drop`) |

« 2 ampères » et « 8 heures » ne sont pas des chiffres géants (le 2 A se nomme en étiquette, les huit cases du cadran montrent le 8).

---

## `acte1.js` — 01 · MENACE (0 → `tobench` 18,97)

Part de `POSE0` et `FIRST` (le contacteur à mi-course, bobine alimentée, coques de verre, halo veille, résistance à 0,12, `mood` 1, `hour` 12, `hc` 1). Deux coupes au plus. Finit sur `VIEW.cjn` à la maison, contacteur fermé et allumé.

| repère | la voix | l'image (part du cadre du sujet) |
| --- | --- | --- |
| 0 → 1,64 | « Ton tableau électrique fait *clac*. » | **dès l'image 1** : `shut` → 1 (≈ 0,1 s, `power3.in`), `clack` 0 → 1 → 0 (0,12 → 0,30) ; `power` 0,08 → 1 (la tête épaisse part, 0,1 → 1,0) ; `hot` 0,12 → 1 (0,2 → 1,6) ; la caméra pousse dès l'image 1 (par rapport, d 80 → ≈ 66, az −66 → −68 (à −61 la résistance passe derrière le contacteur : ne pas tourner vers −60), `glide(3, 0.5)` si le contacteur reste dans le cadre à 0,3 et 0,7 s). Contacteur ≈ 30 % de la largeur, y 840–1160 ; la résistance orange à gauche derrière le mur. Punch sur *clac* (1,32) |
| 2,12 → 2,92 | « Personne n'y a *touché*. » | même plan, `convect` 0 → 0,6 ; aucune main. Le titre-choc sort (2,68 → 2,92) |
| 3,40 → 4,12 | « C'est +Enedis+. » | **le recul** (par rapport, sine.inOut) : le contacteur s'éloigne, le Linky entre en bas à gauche, son fil fin vers le tableau (`cmd` 1, `litLinky` 0 → 1 sur « Enedis » 3,64) ; Linky + tableau ≈ 50 % |
| 4,52 → 8,28 | « Dès décembre, 9,3 millions de foyers changent peu à peu d'heures creuses. » | **coupe 1** (4,40, raccord mouvement : le recul continue) vers la France (`MAPPED`, `VIEW.france`, la caméra recule encore) ; chiffre géant 9,3 (5,25) ; sur « changent » (7,00) `moved` 0 → 1 en ≈ 1,3 s, des vagues veille (« peu à peu ») ; la France ≈ 70 % de la largeur sous le chiffre |
| 8,75 → 9,72 | « Ta manette a le dernier *mot*. » | **coupe 2** (8,62) : `VIEW.knob` (`CLOSE`), la manette au milieu (`knob` 0), `litKnob` 1 ; l'état remis : `STAGED` + `xray` 0,7, contacts ouverts, `hot` 0 (l'instant de midi va se rejouer) ; manette ≈ 35 % ; punch sur *mot* (9,56) |
| 10,50 → 11,14 | « Midi pile. » | la caméra quitte la manette (vers `dof` 0) ; sur « pile » (10,82) l'horloge court (`hour` en temps réel), `dry` 1, `cmd` 1, `coil` 1, `shut` → 1 + `clack` (le contacteur claque, on le voit de près — son son dans le souffle 11,14 → 11,54) |
| 11,54 → 12,66 | « Ton ballon se met à *chauffer*. » | la caméra suit la tête épaisse (`power` 0 → 1, 11,5 → 12,3) le long de `LINE20` : dans le mur, au plafond, jusqu'au capot (`D.path`, trois clés) ; sur « chauffer » (12,30) `hot` 0 → 1, `convect` 1 ; `VIEW.element` : la résistance ≈ 40 % |
| 13,02 → 15,22 | « Et ce qu'Enedis allume… il peut l'éteindre. » | sur la cuve ; sur « l'éteindre » (14,71) le geste inverse en éclair : `hot` 1 → 0 et `power` 1 → 0 en 0,15 s, tenu 0,3 s, puis revient (le ballon n'est jamais « coupé » longtemps ni froid) |
| 15,62 → 18,18 | « Trouve, dans ton tableau, la pièce qui vient d'+obéir+. » | retour le long de la ligne jusqu'au tableau (sans s'arrêter) ; `scan` 0 → 1 (16,4 → 17,7) : les modules s'allument un à un de l'emplacement 8 vers le contacteur, qui reste allumé (`litContacts` 1, `halo` 1) ; arrivée sur `VIEW.cjn` (contacteur ≈ 30 %) ; punch sur +obéir+ (17,73). Une tâche pour le spectateur |
| 18,18 → 18,97 | *(souffle, l'aspiration)* | le temps s'arrête (`hour` tenu) ; la caméra glisse à peine vers `VIEW.cjn`. **Couture** : HOME, `VIEW.cjn`, `STAGED` + `shut` 1 `coil` 1 `dry` 1 `cmd` 1 `power` 1 `hot` 1 `halo` 1 `xray` 0,7 |

## `acte2.js` — 02 · AUTOPSIE (`tobench` 18,97 → `toprincipe` 30,61)

| repère | la voix | l'image |
| --- | --- | --- |
| 18,97 → 19,88 | « Alors… » | **`benchCut`** depuis `VIEW.cjn` (`origin: HOME`) vers l'établi, `BENCHED` : le contacteur seul sur son halo à la même place de l'image, le Linky au-dessus ; `mood` 0 ; presque immobile, une dérive lente. `setAct(2)` sur « ouvre » |
| 19,88 → 21,30 | « …on l'ouvre. » | **SUR « on »** (`explode` 19,88) : `explode` 0 → 1 (≈ 1,2 s, `power2.out`) — le capot du Linky s'ôte, les deux coques du contacteur s'écartent ; la caméra recule par rapport vers `VIEW.exploded` (la chaîne ≈ 60 % de la hauteur, sous « Système Décodé ») |
| 21,34 → 24,00 | « Dans ton Linky, un relais : le contact sec. » | `litLinky` sur « Linky » (21,68) ; sur « relais » (22,40) glisse vers `VIEW.dry` ; **sur « sec » (23,60) `dry` 0 → 1** (le relais se ferme), étiquette « Contact sec » ; relais ≈ 25 % |
| 24,40 → 25,92 | « Un disjoncteur de 2 ampères. » | le long du fil fin jusqu'au 2 A (`VIEW.brk`), `litBrk` sur « disjoncteur » (24,56), étiquette « Disjoncteur » / « 2 ampères » |
| 26,28 → 28,32 | « Le contacteur jour-nuit, ses deux contacts… » | `VIEW.contacts` : étiquette « Contacteur » (26,40) ; sur « deux contacts » (27,72) `litContacts` 1 et un petit geste des ponts (`shut` 0 → 0,4 → 0) — les deux dans UN cadre |
| 28,68 → 30,00 | « …et au cœur, une +bobine+. » | sur « cœur » (28,88) `heart` 0 → 1, `litCoil` 1 ; `VIEW.coil` (`CLOSE`) : la bobine seule ≈ 35 % sur son halo veille ; étiquette « Bobine » ; punch sur +bobine+ (29,60) |
| 30,00 → 30,61 | *(souffle)* | orbite lente autour de la bobine. **Couture** : BENCH, `VIEW.coil`, `explode` 1, `heart` 1 |

**Couverture de grille** (à proposer) : `eclate$` (30,00), `explode` 1, `litCoil` 1, `coil` 1 — `cover` d'`episode.json` (pose déjà écrite : `el` 30, `shift` −520).

## `acte2b.js` — le principe et le repos (`toprincipe` 30,61 → `tozero` 46,21)

| repère | la voix | l'image |
| --- | --- | --- |
| 30,61 → 31,52 | « Pourquoi ça marche ? » | **coupe** à la maison (raccord : la bobine de l'établi → la même bobine dans son contacteur, même place : un `benchCut` à l'envers, `origin` HOME) ; `STAGED` + `xray` 1, `shell` 0,3, tout éteint (contacts ouverts) ; `mood` 0 |
| 31,80 → 33,56 | « Un petit courant en commande un gros. » | recul vers le Linky et le tableau : sur « petit » (31,96) `dry` 1 puis `cmd` 0 → 1 (le filet veille court 2 A → contact sec → bobine, ≈ 1,2 s), `chip-commande` ; sur « gros » (33,32) le cadre montre aussi la ligne 20 A, sombre et épaisse, qui attend |
| 34,00 → 35,64 | « Le compteur ne commande que la bobine. » | serré sur le contacteur : le filet entre dans la bobine ; sur « bobine » (35,32) `coil` 0 → 1 (son champ) ; le contact du Linky n'a vu passer que le filet |
| 36,00 → 38,60 | « Et la bobine ferme la ligne de 20 ampères : le +chauffe-eau+. » | sur « ferme » (36,68) `shut` 0 → 1 + `clack` ; la tête épaisse (`power`) part du contacteur et la caméra la suit le long de la ligne (`D.path`) ; chiffre géant 20 (37,21), la ligne sous lui ; sur « chauffe-eau » (38,28) `hot` 0 → 1 : la résistance |
| 38,94 → 41,80 | « Ton compteur suit un calendrier : 8 heures creuses par jour. » | **coupe** (`repos` − 0,12) à l'établi, `BENCHED` : le Linky au-dessus du contacteur au repos ; `VIEW.dial` : le cadran, ses huit cases ; `hour` fait un tour de jour (12 → 36, ≈ 2,5 s) : quand l'aiguille passe les cases, `shut` 1 en dessous (et `hc` 1), dehors 0 — le calendrier commande |
| 42,12 → 43,40 | « +Enedis+ le fixe, pas toi. » | la caméra monte le long du câble d'arrivée du Linky vers le haut du cadre (le réseau) ; `litLinky` |
| 43,84 → 46,12 | « Et quand le réseau a besoin de toi… il le *réécrit*. » | `downlink` 0 → 1 (43,9 → 45,4) : l'impulsion descend jusqu'au compteur ; **sur « réécrit » (45,72) `plage` 0 → 1 en 0,3 s** (les cases se recomposent d'un coup) ; punch. **Couture** : BENCH, `VIEW.dial`, `plage` 1, `mood` 0 |

## `acte3.js` — 03 · RÉPONSE (`tozero` 46,21 → `toverdict` 63,85)

En coupes, un plan par souffle, lisible en une demi-seconde. `archive` 1, `mood` 1 jusqu'à `trigger`.

| repère | la voix | l'image |
| --- | --- | --- |
| 46,21 → 47,60 | « Hiver 2022. » | **coupe** (raccord de forme : l'anneau du cadran → la France) `MAPPED`, `archive` 1, `hour` 11:59:50 qui court ; `setAct(3)` ; la France ≈ 70 % de la largeur |
| 47,84 → 49,08 | « Le réseau craint des *coupures*. » | `VIEW.curve`, bas sur la carte : `curve` 0 → 0,4, la courbe monte vers la ligne rouge ; punch sur *coupures* (48,64). Aucune coupure à l'image |
| 49,44 → 51,96 | « À midi, des millions de ballons chauffent en heures creuses. » | sur « ballons » (50,76) `heat` 0 → 1 (la France signal, depuis Paris) ; `curve` → 0,5, le pic touche la ligne rouge |
| 52,56 → 53,20 | « Midi pile. » | `hour` 12:00:00 sur « pile » (52,88) ; `wave` 0 → 1 : l'anneau part de Paris, et derrière lui les points reviennent à l'encre (la France reste dessinée) |
| 53,56 → 55,12 | « Les contacts secs ne se ferment plus. » | **coupe** (53,44) à la maison, `VIEW.dry`-maison (le Linky, `xray`) : midi au cadran, la case est creuse, mais le relais reste ouvert (`dry` 0, `litDry` veille) |
| 55,52 → 56,88 | « Les contacteurs restent au *repos*. » | **coupe** (55,40) serrée sur le contacteur (`VIEW.contacts` à la maison) : `coil` 0, ponts écartés ; `chip-repos` ; **sur « repos » (`trigger` 56,56) `mood` 1 → 0** ; coup dans le souffle (56,92) |
| 57,36 → 60,32 | « Chez 4,3 millions de foyers, la chauffe passe à la nuit. » | **recul** (par rapport) depuis le contacteur à travers les rangées de tableaux (`rows` 0 → 1, `shell` → 0), tous au repos ; chiffre géant 4,3 (57,45), sorti avant 59,9 ; sur « nuit » (60,12) **coupe** vers la France, `hour` 23:00 (la nuit), `heat` 0 → 1 : une vague d'orange la nuit venue |
| 60,76 → 63,28 | « À midi et demi : 2,4 gigawatts de +moins+. » | **coupe** (60,64) `VIEW.curve` : `hour` 12:30:00, `heat` 0, `curve` 0,5 → 0,6, `drop` 0 → 1 (le pic s'abaisse, l'ancien en fantôme) ; chiffre géant 2,4 (61,74), sorti ≤ 63,61 ; punch sur +moins+ (63,12). **Couture** : MAP, `VIEW.curve`, `drop` 1 |

## `fin.js` — chute, ce qui est dû, like, prochain dossier, boucle (`toverdict` 63,85 → 91,73)

| repère | la voix | l'image |
| --- | --- | --- |
| 63,85 → 66,94 | « Voilà son secret : heures creuses ne veut *plus* dire seulement la nuit. » | **coupe** à l'établi `VIEW.dial` (`BENCHED`, `archive` 0, `hour` 12, `plage` 0) ; `retitle` (show 64,07 « Seulement la nuit », strike sur « plus » 65,98) ; `D.verdict(65,98)` |
| 67,22 → 69,66 | « Ça veut dire : celles que le +réseau+ choisit pour toi. » | swap sur « celles » (68,04) → « Le réseau choisit » ; `plage` 0 → 1 lent (67,3 → 69,3) : une case quitte la nuit et se pose sur midi, l'aiguille sur midi ; retitle sorti à 69,91 |
| 70,33 → 71,18 | « Et ce dernier mot ? » | **coupe** `VIEW.knob` à la maison (`STAGED`, `halo` 1, `xray` 0,7), `litKnob` |
| 71,66 → 73,58 | « Sur auto, ton ballon suit le compteur. » | `knob` 0 ; la chaîne auto en un geste : `dry` → `cmd` → `coil` → `shut` ; `chip-auto` |
| 73,94 → 76,14 | « En marche forcée, il chauffe aussi en heures pleines. » | sur « forcée » (74,22) `knob` 0 → 1, `dry` `cmd` `coil` 0 mais `shut` reste 1 ; `hc` 0 (l'en-tête : pleines) ; `chip-pleines` sur « pleines » (75,90), sorti ≤ 76,1 ; `hot` 1 |
| 76,53 → 79,50 | « En commentaire : ta manette, auto… ou marche forcée ? » | `duelCall` (from 76,12, `aAt` `auto2` 78,42, `bAt` `forcee2` 79,26, to 79,90, veille / signal) ; la manette s'arrête entre les deux (`knob` 0,5), `hc` revient à 1. Le film ne répond pas |
| 80,08 → 82,60 | « +Like+ : pour quelqu'un qui n'a jamais regardé son *tableau*. » | **coupe** `VIEW.board` en contre-plongée, toute la rangée (`scan` 1, `halo` 1) ; `likeCall` ; orbite lente |
| 82,93 → 89,48 | « Abonne-toi : prochain dossier, la sirène du premier mercredi. Son test : un seul cycle. La vraie alerte en fait *trois*. » | **coupe** au toit (`ROOFED`, `VIEW.siren`) ; `nextFile` (show 83,71, fact 84,56, hide 89,57, rails 83,15 → 89,63) ; sur « cycle » (87,80) `cycles` 0 → 1 ; sur « vraie alerte » (88,36) → 3. Rien du sujet ne revient |
| 89,95 → 91,73 | « Et pendant qu'elle hurle… » | **coupe** sous le tableau (`toloop`) ; `D.loop({ at: toloop, rewindAt: rewind 90,64 })` : la dernière image = `POSE0` + `FIRST`, tirée côte à côte avec la première |

---

## La première image — quatre candidates

Fichier prêt pour la planche : `.cache/planches/060/premiere-image.json` (les quatre à 0,04 s, puis les mêmes à 0,6 s, contacts fermés et résistance chaude). Notes sur **bouchons** (volumes gris, halo-disque provisoire : le pourcentage « éclairé » se relit sur les vrais décors). Les six points : 1 événement en cours · 2 perspective basse · 3 menace derrière · 4 forme reconnue sur 40 % · 5 système déjà là · 6 bouge par son sujet.

- **(a) « Le claquement »** — `POSE0` provisoire : `{ "tx": -189, "ty": 165, "tz": 4, "d": 80, "az": -66, "el": -8, "fov": 30, "shift": -40, "side": -150, "roll": 0, "drift": 0.2, "dof": 0 }`. Trois quarts gauche, au ras du bas du coffret : le contacteur plein sur son halo, coques de verre, la rangée qui fuit à droite ; derrière le mur, à gauche, la résistance qui rougit. 1 ✓ (les ponts claquent) · 2 ✓ · 3 ✓ (la résistance derrière, à gauche) · 4 ½ (le tableau se reconnaît ; le contacteur seul ≈ 30 % : un module ne peut pas faire 40 % sans monter dans la zone du titre) · 5 ✓ · 6 ✓. **Éclairé 32–34 %** sur bouchon. Plein sur son halo.
- **(b) « Le rang »** — `{ "tx": -183, "ty": 164, "tz": 4, "d": 120, "az": -58, "el": -12, "fov": 30, "shift": -40, "side": -80, "roll": 0, "drift": 0.3, "dof": 0 }`. Plus large, plus bas : tout le coffret en contre-plongée, le contacteur plus clair que ses voisins. 1 ✓ · 2 ✓ · 3 ½ (sur bouchon à az −52, la résistance était cachée par le coffret ; −58 à vérifier) · 4 ✓ (« un tableau électrique » en un tiers de seconde) · 5 ✓ · 6 ✓. **Éclairé 28 %** sur bouchon. Plein sur son halo.
- **(c) « Les contacts »** — `{ "tx": -189, "ty": 165, "tz": 3.5, "d": 32, "az": -72, "el": -9, "fov": 30, "shift": -30, "side": -160, "roll": 0, "drift": 0.3, "dof": 8 }`. Le mécanisme de près par la coque de verre : la bobine, l'armature, les ponts qui claquent et leur éclat ; la résistance réduite à une lueur hors champ. 1 ✓ · 2 ✓ · 3 ✗ (hors champ) · 4 ✗ (de près, on ne reconnaît pas un contacteur) · 5 ✓ · 6 ✓. **Éclairé 50 %** sur bouchon (le halo remplit le cadre). Plein.
- **(d) « Le placard »** — `{ "tx": -149, "ty": 165, "tz": -40, "d": 300, "az": -48, "el": -14, "fov": 46, "shift": -40, "side": 60, "roll": 0, "drift": 0.3, "dof": 0 }`. Le couloir de nuit au grand angle, la porte du placard ouverte, le tableau qui s'allume, le Linky en bas, la résistance qui rougit à droite au fond. 1 ✓ · 2 ✓ · 3 ✓ · 4 ✗ (le tableau petit) · 5 ✓ · 6 ½. **Éclairé 16 %** sur bouchon : sous la barre, aux rayons X surtout.
