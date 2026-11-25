# 053 · Carte sans contact — le plan des actes

Quatre fichiers, un agent chacun, en parallèle : `acte1.js`, `acte2.js`, `acte3.js`, `fin.js` (`episodes/053-carte-sans-contact/src/`). Ils existent en squelettes qui construisent : chacun se réécrit EN ENTIER. Le contrat : `world.js` (`FIRST`, `POSE0`, `VIEW`, `BENCHED`, `STAGED`) et `plan.js` ; les décors : `docs/053-decors.md` et leurs journaux. Voix réelle (90,9 s) : tous les instants ci-dessous viennent de la table mot à mot (`gen/episode.data.js`), et chaque instant s'écrit par un repère de `episode.json` → `cues` (déjà posés, vérifiés : `choc pile inconnu repond prendre toscene bonde plaque dedans tape descend arret carte rien tobench explode nopile fil bobine module coeur puce toprincipe osciller millions bouge courant nourrit torepos dort premiere environ dix tozero ecrase trois traverse sallume toreponse eveille dicte emettre trigger acoups paye rame tienne toverdict verdict trottoir presque toucher tocta euros code banque commentaire etui nue tolike liketram toabo prochain demolition tour kilos effondre toloop rewind`), ou `beat:mot` / `beat$`.

## L'histoire et ce qu'on a le droit de montrer
Un tram bondé, un sac plaqué contre ta hanche, dedans un terminal de paiement au montant déjà tapé (scénario d'après Montpellier 2021, `sources` le dit). À 10 cm rien ; une secousse, 3 cm : le champ traverse ta poche, ta bobine s'allume, la puce s'éveille, le terminal dicte le montant, la carte répond **sans émettre** — elle freine le champ du terminal par à-coups, que le terminal lit comme des bits. Payé. **À ne jamais montrer** : la carte qui émet des anneaux ; deux cartes qui répondent ; la puce ailleurs que dans le module ; un nombre de spires ; « 50 € » comme un total (c'est **par paiement**, le code revient) ; un montant lisible sur l'écran (masqué) ; un nombre de victimes, une durée réelle.

## L'en-tête : la question de la carte
Grand chiffre : **l'écart carte → terminal**, `gap`, en cm (« le terminal est à dix », « trois centimètres ») — encre au-delà de la portée, **signal dès qu'il est à portée** (≤ `reach`) ; « — cm » quand le sac est loin (`gap` ≥ 30) ou parti (`leave`). Second compteur : **Portée ≈ 4 cm** (Service-Public), veille, fixe. `main.js` les lit : rien à faire dans les actes, sinon tenir `gap` juste.

## La grille de rétention qui s'applique (`docs/recette-actes.md`)
- **0 → 0,5 s** : l'image bouge dès l'image 1 **par son sujet** — les anneaux du champ avancent, la lumière court dans la bobine, la rue défile derrière ; un son avant le premier mot (`sig-dossier`).
- **0,5 → 10 s** : chaque phrase a sa démonstration ; `D.punch` sur « paie » (0,68), « pile » (3,64), « répond » (6,52) — un par phrase, jamais sur une coupe.
- **10 → 25 s** : la scène est une deuxième accroche — un changement toutes les 2 à 3 s, aucune plage lente de 2 s : bondé (9,1) · le sac (10,8) · la main qui tape (12,4) · le plan de ligne (14,8) · ta poche (15,7) · « Alors… » (18,2) · l'éclaté (19,0) · pile (20,6) · la bobine (21,4 → 23,0) · le module (24,3). Le son a sa grille (`sfx`, dans les souffles) : ne pose pas de geste qui la contredise.
- **Portes d'acte** : une coupe ou un changement franc d'échelle (`tobench` 18,86, `tozero` 43,92, `toverdict` 60,81).
- **Fin** : `duelCall` (« Dans un étui » / « Nue »), jamais la réponse tapée à la place du spectateur.

## Les mots qui frappent (un par phrase au plus, `D.punch`, jamais sur une coupe)
« paie » 0,68 · « pile » 3,64 · « répond » 6,52 · « rien » 17,18 · « bobine » 22,96 · « puce » 26,32 · « millions » 30,12 · « dix » 43,32 · « Secousse » 44,04 · « trois » 46,60 · « freine » 55,04 · « Payé » 56,88 · « tienne » 59,92 · « toucher » 65,94.

## « Alors… on l'ouvre » et l'éclaté
Seul dans son plan : « Alors… » (18,22) sur ta poche, la rame qui s'éteint (`shell`, `crowd`, `stranger`, `bag` → bas), le temps arrêté (`run` tenu) ; **coupe à `tobench` 18,86** sur l'établi (la carte seule, recto en haut, de trois quarts : raccord de forme sur la carte) ; **`explode` 0 → 1 SUR « on » (19,00)**, 1,2 s, `power2.inOut`. Rien d'autre ne bouge pendant la phrase.

## La boucle
La dernière phrase « Pendant ce temps, dans le tram… » retombe sur « Ta carte paie. » : à `toloop` 88,59 coupe dans le tram, état de `FIRST` (sac écrasé, `gap` 3, anneaux qui pulsent, `you` 0,35) ; `D.loop({ at: toloop, rewindAt: rewind, … })` ramène la caméra sur `POSE0`. **La dernière image est la première** : tire-les côte à côte.

## Ce que tout acte respecte
- **Un acte commence par une coupe** à pose complète et à état complet (`{ ...STAGED, … }`, `{ ...BENCHED, … }`) ; il rend la main à l'instant où le suivant coupe ; rien ne déborde (une étiquette a fini de sortir avant la coupe). L'acte 1 part de `POSE0` / `FIRST`, sans coupe.
- **Chaque coupe est un raccord** (la carte, la paire, le geste) et se pose quelques images avant sa phrase (les repères `to…` sont 0,12 s avant).
- **Le tram roule** tant qu'il n'est pas à l'arrêt : `run` croît en ligne droite (`"none"`, ≈ 3 m par seconde de film) ; il se tient pendant « Alors… », l'établi et la chute ; une coupe dans le tram le reprend où il en était.
- **La caméra** : mouvements longs en `sine.inOut`, reculs et plongées par rapport (`shot(at, durée, pose, ease, fromD)`) ; un quart de tour en une seconde est une coupe ; la caméra traverse le verre (toi, le sac, la rame), jamais la carte ni le terminal. `D.path` n'est pas imposé (pilote du 038) : ce film garde la recette, mais aucune plage immobile de plus de 2 s.
- **La part du cadre** : chaque plan dit ci-dessous combien de la largeur tient le sujet ; « on distingue tout » à 270 px.
- **Zones** : en-tête 236–410 · zone haute 436–790 (UNE étiquette fixe à la fois, au dixième de seconde) · sujet 440–1160 · sous-titres 1248–1488 · rien sous 1600 ni sous les boutons (x > 905, y 880–1760). Vérifie AVEC l'en-tête (sans `--bare`).
- **Couleurs** : `mood` 1 dans le tram jusqu'à « toucher » (65,94), 0 sur l'établi et après ; jamais à mi-chemin plus d'une demi-seconde ; `fieldTone` passe à 1 sur « toucher ».
- **Tout ce que dit la voix est à l'image, tout élément du cadre a son étiquette** (Merwan, 15/11) : les étiquettes existent dans `index.html` (liste ci-dessous) ; s'il en manque une, « À changer ailleurs ». Étiquettes en capitales, aucune unité à symbole (« 4 centimètres », pas « 4 cm » ; l'en-tête, lui, dit « cm »).
- **Anti-parasites** : les anneaux et les tirets qui courent avancent d'au plus 1/7 de leur période par image ; la caméra ne frôle pas un anneau lumineux en mouvement rapide ; une lueur ne clignote pas (l'inversion du champ est lente, l'« emballement » est un flou) ; ta main de verre n'est jamais en très gros plan.
- **Un nombre de l'état ne porte jamais le nom d'une propriété de GSAP** ; la liste de `FIRST` est fermée : s'il en manque un, « À changer ailleurs ». 26 images lues au plus ; journal `docs/journal/053-<ton fichier>.md` ; planches dans `.cache/planches/053/<toi>/`.

## Les étiquettes (dans `index.html`, invisibles tant qu'un acte ne les fait pas entrer)
Veille : `chip-carte` (Ta carte) · `chip-bobine` (Un fil qui fait le tour / La bobine) · `chip-module` (Huit contacts / Le module doré) · `chip-puce` (Au cœur / La puce) · `chip-bob-c` (Ta carte / Ta bobine) · `chip-courant` (Le champ bouge / Un courant naît) · `chip-quatre` (Elle répond / À environ 4 centimètres) · `chip-allume` · `chip-eveil` · `chip-emet` (Ta carte / N'émet rien) · `chip-tienne` · `chip-code` · `chip-banque`. Encre : `chip-toi` · `chip-tram` · `chip-pile` (Pile / Aucune) · `chip-nopile` (Entre les couches / Pas de pile) · `chip-dort` · `chip-premiere` · `chip-dix` (Le terminal / À 10 centimètres) · `chip-cinquante` (Sans code / 50 € par paiement) · `chip-osc` (Champ magnétique · 13,56 mégahertz / `#osc-v` : 13 560 000 fois par seconde — un `D.readout("osc-v", …)` peut le faire compter). Signal : `chip-tpe` (Dans le sac / Un terminal) · `chip-sac` (Un inconnu / Son sac) · `chip-montant` (Montant / Masqué) · `chip-arret` (Prochain arrêt / Il descend) · `chip-champ` (Du terminal / Le champ) · `chip-bob-t` (Le terminal / Sa bobine) · `chip-trois` · `chip-tissu` · `chip-dicte` · `chip-acoups` (Elle freine son champ / Par à-coups · lus comme des bits) · `chip-paye` · `chip-lecteur` (Depuis le quai / Trop loin). `#retitle` (Son secret : « Depuis le trottoir » barré → « Presque au contact »), `#duel` (Ta carte ? Dans un étui / Nue), `#net` (like), `#next` (054, « Une tour de 95 mètres. 800 kilos d'explosif. »), `#rail-like`, `#rail-comment`, `#rail-follow`.

---

## `acte1.js` — 01 MENACE (0 → `tobench` 18,86)

Part de `POSE0` et `FIRST` (sac écrasé `gap` 3, `press` 1, `typing` 1, `screen` 1, `field` 1, `cardSee` 0,6, `you` 0,35, `run` qui croît). **Un seul mouvement, deux coupes au plus** : `toscene` (8,99) et `topocket` (≈ 15,66). Finit sur `VIEW.pocket`, la carte éteinte.

| instant | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| 0 → 0,92 | « Ta carte *paie*. » | `POSE0` : à travers toi, ta carte de trois quarts, le terminal juste derrière ; dès l'image 1 les anneaux signal avancent, `coil` 0 → 1 (0 → 0,9 s, la lumière court du bord vers le centre), `chip` 0,08 → 1 ; sur « paie » (0,68) `screen` 1 → 2 (la coche veille) et `D.punch` ; la caméra pousse un peu | carte 40 % |
| 1,16 → 2,68 | « Sans sortir de ta +poche+. » | léger recul (d × 1,35, par rapport) : la poche de verre autour de la carte apparaît (`pocket` déjà 1), la carte n'a pas bougé ; `chip-carte` entre à 1,3 | carte 30 %, poche 45 % |
| 3,16 → 3,88 | « Elle n'a pas de pile. » | la caméra tourne autour de la carte (vers `VIEW.orbit`, ≈ 40° en 2 s) ; `cardSee` → 1 : dedans un fil et une puce, rien d'autre ; `chip-pile` sur « pile » (3,64), punch | carte 45 % |
| 4,36 → 5,72 | « Le terminal d'un inconnu l'allume… » | on remonte le long de l'axe vers le terminal dans le sac (vers `VIEW.bagUp`), la main gantée dessus ; `chip-tpe` sur « terminal » (4,64) ; sur « l'allume » (5,36) `chip-champ`, les anneaux touchent la carte, `coil` repart 0 → 1 | terminal + carte 50 % |
| 6,16 → 6,84 | « …et elle lui +répond+. » | sur « répond » (6,52) `dip` 0 → 0,3 : le champ se creuse par trois à-coups AU TERMINAL (rien ne sort de la carte), punch | idem |
| 7,47 → 8,20 | « Combien il peut te *prendre* ? » | glisse sur l'écran (vers `VIEW.screen`, à travers toi et la carte) : `digits` 1 → 2 (les chiffres masqués défilent), `chip-montant` | écran 45 % |
| `toscene` 8,99 | — | **coupe 1** (raccord : du terminal à la rame) : `VIEW.wide`, `{ ...STAGED, gap: 40, press: 0, typing: 0, screen: 1, coil: 0, chip: 0.08, cardSee: 0.3, you: 1 }` | rame entière |
| 9,11 → 9,70 | « Tram bondé. » | la rame à hauteur de hanche, serrée ; la rue défile ; `chip-toi` sur toi (9,3) | rame 100 %, toi 25 % |
| 10,26 → 11,54 | « Un sac se plaque contre toi. » | sur « plaque » (10,82) : `gap` 40 → 10, `press` 0 → 0,5 (0,5 s, `power2.out`), l'inconnu penche sur toi ; la caméra s'approche de ta hanche ; `chip-sac` | toi + inconnu 60 % |
| 11,91 → 13,86 | « Dedans, son terminal, montant tapé. » | la caméra entre dans le sac de verre (vers `VIEW.bagUp`) : le terminal plein, la main gantée tape (`typing` 0 → 1 de 12,4 à 13,8), les chiffres masqués se remplissent ; `chip-tpe` | terminal 35 % |
| 14,34 → 15,30 | « Il descend au prochain arrêt. » | la caméra lève les yeux, lentement (≤ 50° en 1 s), vers le plan de ligne au-dessus de la porte (`VIEW.lineMap`) : `nextStop` 0 → 1 sur « prochain » (14,82), `chip-arret` | plan de ligne 60 % |
| ≈ 15,66 → 17,30 | « Ta carte… ne te demandera *rien*. » | **coupe 2** (raccord : du plan de ligne à ta poche) : `VIEW.pocket`, la carte sombre (`coil` 0, `chip` 0,08), les anneaux qui meurent avant elle (`gap` 10) ; `chip-carte` sur « carte » (16,02) ; punch sur « rien » (17,18) | carte 35 % |
| 17,30 → 18,86 | (souffle) « Alors… » (18,22) | la caméra pousse lentement sur la carte ; `run` tenu dès 17,5 ; à 18,22 la rame s'éteint autour (`shell` 0,2, `crowd` 0, `stranger` 0,15, `bag` 0,15, `you` 0,1, `field` 0) : la carte seule | carte 45 % |

**Couture de sortie** : `VIEW.pocket` poussé, `gap` 10, `press` 0,5, `coil` 0, `chip` 0,08, `cardSee` 0,3, `mood` 1. L'acte 2 coupe sur l'établi.

## `acte2.js` — 02 AUTOPSIE (`tobench` 18,86 → `tozero` 43,92)

Commence par la coupe sur l'établi. L'éclaté, la bobine, le module, la puce ; le principe sur l'établi (le terminal au-dessus de la carte) ; le repos de retour dans le tram (deuxième coupe). 13 phrases avec « on l'ouvre ».

| instant | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| `tobench` 18,86 | « …on l'ouvre. » | **coupe** : `VIEW.benchWhole`, `{ ...BENCHED, gap: 10 }` — la carte seule, recto en haut, de trois quarts, sur son halo ; **`explode` 0 → 1 sur « on » (19,00)**, 1,2 s ; la caméra recule vers `VIEW.exploded` | carte 70 % |
| 20,31 → 20,72 | « Pas de pile. » | l'éclaté entier : cinq feuilles, rien entre elles ; `chip-nopile` sur « pile » (20,60) | éclaté 75 % |
| 21,20 → 23,36 | « Un fil fait le tour de la carte : la *bobine*. » | `coil` 0 → 1 de « fil » (21,36) à « carte » (22,64) : la tête de lumière fait le tour ; la caméra la suit le long du bord (vers `VIEW.coilClose`) ; `litCoil` ; `chip-bobine` sur « bobine » (22,96), punch | coin de l'inlay 60 % |
| 23,80 → 24,96 | « Elle nourrit le module doré… » | `flow` 0 → 1 : les tirets courent jusqu'au module ; glisse vers `VIEW.moduleClose`, `litModule`, `chip-module` sur « module » (24,32) | module 35 % |
| 25,32 → 26,64 | « …et au cœur, la *puce*. » | `VIEW.chipClose` : la puce seule sous le module levé, `chip` 0,08 → 1 sur « puce » (26,32), `litChip`, `chip-puce`, punch ; **couverture à 26,64** | puce 20 %, sur son halo |
| `toprincipe` 27,19 | — | **coupe** (raccord : la puce allumée → la carte entière sous le terminal) : `VIEW.pair`, `{ ...BENCHED, explode: 0, term: 1, termSee: 1, field: 1, gap: 3, cardSee: 1, chip: 0.08 }` — de profil, deux bobines face à face ; `chip-bob-t` (27,4) puis `chip-bob-c` (27,9) | paire 75 % |
| 27,31 → 29,16 | « Le terminal fait osciller un champ magnétique » | sur « osciller » (28,04) le champ s'allume et s'inverse lentement (une inversion par seconde) ; `chip-osc` sur « magnétique » (28,68) | idem |
| 29,51 → 31,24 | « plus de 13 *millions* de fois par seconde. » | `wave` + 25 cycles en `power2.in` de 29,5 à 31,2 : ça s'emballe jusqu'au flou ; `#osc-v` compte jusqu'à 13 560 000 sur « seconde » (30,92) ; punch sur « millions » (30,12) ; puis le champ revient à sa lenteur (`wave` tenu) | idem |
| 31,71 → 34,12 | « Et un champ qui bouge fait naître un courant dans ta bobine. » | sur « courant » (33,24) `flow` 0 → 1 et `coil` 0 → 1 dans la bobine de la carte ; la caméra glisse vers la bobine de la carte (el 8) ; `chip-courant` | bobine de la carte 60 % |
| 34,52 → 35,88 | « Ce courant nourrit ta puce. » | les tirets arrivent au module, `chip` → 1 sur « puce » (35,56), `chip-puce` | carte 60 % |
| `torepos` 36,16 | — | **coupe** (raccord : la carte allumée → la même carte éteinte dans ta poche) : `VIEW.pocket`, `{ ...STAGED, gap: 10, press: 0.5, typing: 1, cardSee: 0.6 }`, `run` qui reprend | carte 35 % |
| 36,28 → 38,28 | « Loin d'un terminal, ta carte dort. » | la carte sombre, sa veilleuse (`chip` 0,08) ; derrière, les anneaux meurent avant elle ; `chip-dort` sur « dort » (37,92) | idem |
| 38,55 → 39,80 | « Elle ne parle jamais la première. » | la caméra glisse vers le profil (`VIEW.profile`) : seuls les anneaux du terminal avancent, la carte se tait ; `chip-premiere` sur « première » (39,48) | paire + sac 70 % |
| 40,08 → 41,96 | « Elle ne répond qu'à environ 4 centimètres. » | `ruler` 0 → 1 (40,1) ; la marque 4 s'allume veille sur « 4 » (41,21), le champ meurt pile là ; `chip-quatre` | règle 60 % |
| 42,32 → 43,64 | « Le terminal est à *10*. » | la marque de la carte à 10 ; l'écart vide entre 4 et 10 se lit ; `chip-dix` sur « 10 » (43,32), punch | idem |

**Couture d'entrée** : `{ ...BENCHED, gap: 10 }` sur `VIEW.benchWhole`. **De sortie** : `VIEW.profile`, `gap` 10, `press` 0,5, `ruler` 1, `mood` 1 (le tram).

## `acte3.js` — 03 RÉPONSE (`tozero` 43,92 → `toverdict` 60,81)

En coupes, un plan par souffle. 12 phrases. Le moment fort (« Elle freine le champ ») se voit en entier, sans coupe dessus.

| instant | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| `tozero` 43,92 | — | **coupe** (raccord : la paire au repos → la même, plus large) : `VIEW.profile` (d ≈ 60 : le sac, ta hanche, l'inconnu penché), `{ ...STAGED, gap: 10, press: 0.5, typing: 1, ruler: 1 }` | toi + sac 60 % |
| 44,04 → 44,52 | « *Secousse*. » | `brake` 0 → 1 (0,25 s) → 0,3 ; `jolt` ; tout le monde penche | idem |
| 44,88 → 46,20 | « Le sac s'écrase contre toi. » | `gap` 10 → 3 et `press` → 1 de « sac » (45,00) à « toi » (46,04), `power2.in` ; l'en-tête passe au signal à 4 | idem |
| 46,60 → 47,32 | « *3* centimètres. » | même plan resserré sur la règle (vers `VIEW.macro`) : la carte à 3, dans la portée ; `chip-trois`, punch | règle 60 % |
| 47,68 → 48,92 | « Le champ traverse ta poche. » | les anneaux passent le tissu de la poche et atteignent la carte ; `chip-tissu` sur « traverse » (48,08) | poche + paire 70 % |
| 49,20 → 50,04 | « Ta bobine s'allume. » | `coil` 0 → 1 spire après spire de « bobine » (49,32) ; `chip-allume` | carte 50 % |
| `toreponse` 50,43 | « Ta puce s'éveille. » | **coupe** (raccord : la bobine → le module) : près du module, à travers toi (`VIEW.pocket` resserré, d ≈ 16, `CLOSE`) ; `chip` → 1 sur « puce » (50,64), `chip-eveil` | module 30 % |
| 51,72 → 53,12 | « Le terminal dicte le montant. » | **coupe** : `VIEW.macro`, les deux bobines ; `pulse` 0 → 1 de « dicte » (52,32) à 53,1 : le train d'impulsions court jusqu'à la carte ; `chip-dicte` | paire 75 % |
| 53,47 → 54,64 | « Elle répond sans émettre. » | même plan : la carte ne lance rien (aucun anneau) ; `chip-emet` sur « émettre » (54,24) | idem |
| 54,92 → 55,68 | « Elle *freine* le champ. » | **`trigger` 54,99** : `dip` 0 → 0,5 — le champ se creuse par à-coups nets à la bobine du terminal, la bobine de la carte pulse avec ; la caméra continue d'approcher, `jolt` 0,3 à 55,05 ; punch sur « freine » | paire 80 % |
| 55,96 → 56,40 | « Par à-coups. » | `dip` → 1 : les bits lus s'alignent à côté de la bobine du terminal ; `chip-acoups` sur « Par » (55,96) | idem |
| 56,88 → 57,12 | « *Payé*. » | `screen` → 2 (la coche veille) ; `chip-paye`, punch | écran + paire |
| 57,56 → 60,24 | « Dans la rame, une seule carte s'allume : la *tienne*. » | **recul d'un coup** (coupe à ≈ 57,45 sur `VIEW.rame`) : `cards` 1, vingt poches, vingt cartes sombres, la tienne seule allumée (`coil` 1, `chip` 1) ; la caméra descend lentement vers elle ; `chip-tienne` sur « tienne » (59,92), punch | rame 100 %, ta carte ≥ 12 px |

**Couture d'entrée** : `VIEW.profile`, `gap` 10. **De sortie** : `VIEW.rame`, `gap` 3, `press` 1, `coil` 1, `chip` 1, `screen` 2, `dip` 1, `mood` 1.

## `fin.js` — chute, ce qui est dû, like, prochain dossier, boucle (`toverdict` 60,81 → 90,87)

| instant | la voix | l'image | part du cadre |
| --- | --- | --- | --- |
| `toverdict` 60,81 | « Voilà son secret : » | **coupe** au cadre de l'accroche (`POSE0`), figé (`run` tenu), `quay` 1 (le tram à l'arrêt) ; `#retitle` « Depuis le trottoir » à 61,0 | carte 40 % |
| 61,95 → 63,34 | « on ne te vole pas depuis le trottoir. » | **`verdict` 62,46** : le trait barre « Depuis le trottoir », `D.verdict` (le nom du compte s'allume) ; la caméra tourne vers la vitre (vers `VIEW.quay`) : le passant sur le quai lève son lecteur (`passant` 1, `reader` 1), son champ meurt à 4 cm, bien avant la vitre ; `chip-lecteur` sur « trottoir » (62,90) | quai + toi 100 % |
| 63,70 → 66,14 | « Pour que ta carte réponde, il faut presque la *toucher*. » | **coupe** (≈ 63,55) sur `VIEW.macro` : `gap` 3 → 1,5 ; `#retitle` → « Presque au contact » sur « presque » (65,42) ; sur « toucher » (65,94) `fieldTone` 1 et `mood` 0 : le champ veille ne vit que dans l'écart, tout s'éclaire en vert | paire 80 % |
| `tocta` 66,89 → 72,0 | « Combien il peut te prendre ? 50 euros par paiement, et ton code revient vite. Ta banque doit te rembourser. » | **coupe** (raccord : la paire → l'écran du terminal, `VIEW.screen`, `gap` 3, `screen` 2) ; une étiquette à la fois en zone haute : `chip-cinquante` sur « euros » (68,54) → `chip-code` sur « code » (69,74) → `chip-banque` sur « banque » (70,86) | écran 45 % |
| 72,21 → 75,18 | « En commentaire : ta carte, dans un étui… ou nue ? » | orbite lente autour de ta poche (`VIEW.pocket` élargi) ; `duelCall` : `from` 72,0, `aAt` `etui` 74,22, `bAt` `nue` 75,02, `to` 75,95 | carte 35 % |
| `tolike` 76,13 → 78,76 | « Like : pour ton ami qui prend le tram, carte en poche. » | **coupe** `VIEW.door` : `quay` 1, `doors` 0 → 1 (76,3 → 77,0), `leave` 0 → 1 (76,5 → 79,0) : l'inconnu descend avec son sac ; dans la rame toutes les cartes sombres (`cards` 1, ta `coil` 0, `chip` 0,08) ; `likeCall` de 76,25 à 78,88 | rame + porte 100 % |
| `toabo` 79,09 → 88,04 | « Abonne-toi : prochain dossier, la démolition… sur place. » | orbite lente et continue autour de la porte qui se referme (`doors` → 0 vers 84) et de la rame qui repart (`run` reprend) ; `nextFile` : `showAt` 79,95, `factAt` 80,8, `hideAt` 88,21, chevrons de 79,31 à 88,19 — plus rien du sujet ne revient | rame 100 % |
| `toloop` 88,59 → 90,87 | « Pendant ce temps, dans le tram… » | **coupe** dans le tram, état de `FIRST` (sac écrasé `gap` 3, `press` 1, `typing` 1, `screen` 1, `coil` 0, `chip` 0,08, `you` 0,35, `cardSee` 0,6, `fieldTone` 0, `mood` 1, `leave` 0, `doors` 0, `quay` 0, `passant` 0, `reader` 0, `cards` 0) ; `D.loop({ at: toloop, rewindAt: rewind (89,12), fromD })` : la caméra revient sur `POSE0` ; les anneaux recommencent à pulser vers la poche | carte 40 % |

**Couture d'entrée** : coupe sur `POSE0` avec `{ ...STAGED, gap: 3, press: 1, typing: 1, coil: 1, chip: 1, screen: 2, quay: 1, you: 0.35 }`. **De sortie** : la dernière image = la première (`D.commit` prévient si un nombre n'est pas revenu).

---

## La première image — quatre candidates

« Ta carte paie. » La première image montre ta carte en train de payer au fond de ta poche, le terminal de l'inconnu juste derrière. Tirées sur bouchons par l'architecte (planche `.cache/planches/053/architecte/p4.jpg`) : conventions vérifiées (recto vers ta cuisse, terminal derrière, anneaux qui traversent la carte), mais **à retirer sur les vrais décors** (après décorateur), en planche AVEC l'en-tête ; celui qui orchestre choisit et colle `POSE0` dans `world.js` avant les actes. État commun : `FIRST` à 0,04 s (anneaux, `coil` 0,5, `chip` 1).

| | candidate | 1 événement en cours | 2 perspective basse | 3 menace derrière | 4 forme reconnue, vue d'où on ne la voit jamais, 40 % | 5 le système déjà là | 6 bouge par son sujet | total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **b** | **« à travers toi »** (`POSE0` provisoire) : de ta hanche gauche, à travers ton corps de verre — ta carte de trois quarts, son module, la bobine qui s'allume ; le terminal juste derrière, ses anneaux signal qui la traversent | ✓ | ½ (el −8) | ✓✓ | ✓ (l'intérieur de ta poche ; ≈ 30 % sur bouchon à d 42 → d 34) | ✓ | ✓ | **5,5** |
| a | « la hanche » : devant ton genou droit, bas — la carte rasante, par la tranche ; le terminal derrière à gauche | ✓ | ✓ (el −26) | ✓ | ½ (la carte se lit comme une lame) | ✓ | ✓ | 5,5 |
| c | « sous la poche » : entre tes genoux, contre-plongée raide ; le plafond et ses barres au-dessus | ✓ | ✓✓ (el −62) | ✗ (le terminal pend devant la carte) | ½ | ✓ | ✓ | 4 |
| d | « l'allée » : de derrière toi, le long de la rame, à hauteur de hanche ; ta poche au premier plan, la foule qui file vers le fond | ✓ | ✓ (les barres fuient) | ½ | ✗ (la carte < 10 %) | ✓ | ✓ (la rue défile, les corps tanguent) | 4 |

Recommandée : **b**, à resserrer (d ≈ 34) et à durcir en perspective (el −14) si la poche le permet ; **a** en second. Le risque de b : ton corps de verre au premier plan (`you` 0,35 : assez pour dire « toi », pas assez pour voiler).

Poses prêtes à coller (`essais.json`) :

```json
[
  { "at": 0.04, "label": "b a travers toi", "pose": { "tx": -224, "ty": 85, "tz": 34.5, "d": 34, "az": -166, "el": -8, "fov": 46, "shift": 150, "side": 0, "roll": 0, "dof": 0 } },
  { "at": 0.04, "label": "a hanche", "pose": { "tx": -224, "ty": 84, "tz": 34, "d": 32, "az": 106, "el": -26, "fov": 40, "shift": 150, "side": 0, "roll": 0, "dof": 0 }, "state": { "you": 1 } },
  { "at": 0.04, "label": "c sous la poche", "pose": { "tx": -224, "ty": 86, "tz": 34.5, "d": 44, "az": 131, "el": -62, "fov": 50, "shift": 120, "side": 0, "roll": 0, "dof": 0 }, "state": { "you": 1 } },
  { "at": 0.04, "label": "d allee", "pose": { "tx": -224, "ty": 88, "tz": 35, "d": 116, "az": -72, "el": -3, "fov": 50, "shift": 140, "side": 0, "roll": 0, "dof": 0 }, "state": { "you": 1 } }
]
```
