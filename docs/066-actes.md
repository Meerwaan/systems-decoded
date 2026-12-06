# 066 · Pneus hiver — le plan de mise en scène

Quatre fichiers, un agent chacun : `acte1.js` (0 → `tobench` 20,92), `acte2.js` (→ `tozero` 46,79), `acte3.js` (→ `toverdict` 61,29), `fin.js` (→ 88,53). Lis ce haut commun, puis **ta seule section** (`grep -n "^## " docs/066-actes.md`). Contrat : `src/plan.js`, `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`, `SET`, `KMH`) ; décors : `docs/066-decors.md` et leurs journaux (`docs/journal/066-route.md`, `066-pneu.md`, `066-contact.md` : les poses recalées y sont). Recette : `docs/recette-actes.md`. Instants : `npm run script -- 066` (voix enregistrée, 88,5 s).

## La scène, et ce qu'on a le droit d'affirmer

Un matin gelé, une petite route de montagne, neige tassée, un passage piéton. **Un essai** : deux voitures identiques freinent côte à côte de 50 km/h — la tienne (voie de gauche, pneus été, liserés signal), l'autre (voie de droite, pneus hiver, liserés veille). L'autre s'arrête au bord des bandes ; toi, tu passes encore à ≈ 30 km/h, tu glisses sur le passage où quelqu'un traverse, il te faut encore ≈ 20 m. Une seule source d'essai (`sources`) : les chiffres sont dits « dans un essai », ronds. **Sur la route, le film est ralenti** : positions et vitesses suivent la voix, pas la physique. Personne n'est touché (le temps s'arrête dans la scène ; dans la réponse, le piéton passe devant le capot arrêté). Les lamelles : **seules celles de la zone de contact** s'ouvrent, dessinées plus larges qu'en vrai. Sept degrés = « repère des fabricants », jamais une loi. Le pictogramme ne promet rien sur la glace. Aucune marque.

## L'en-tête

Grand chiffre : **ta vitesse** (`kmh`), signal quand tu roules et que l'autre est arrêtée, veille dès que tes pneus sont des hiver (`gripMine` ≥ 0,5). Second compteur « Hiver » : la vitesse de l'autre (`kmhOther`, veille). Les actes écrivent `kmh` / `kmhOther` **sur les mots** : 50 au départ (« Tu freines à cinquante »), l'autre à 0 sur « Arrêtée », toi à 30 sur « trente » ; dans la réponse, 50 sur « cinquante » puis 0 sur « t'arrêtes ». Sur l'établi ils restent figés (le temps est arrêté).

## Ce que tout acte respecte

- **Chaque phrase a sa démonstration, sur le mot.** Un acte commence par une coupe à pose complète et état complet (`{ ...STAGED, … }` sur la route, `{ ...BENCHED, … }` sur l'établi) ; l'acte 1 part de `POSE0` / `FIRST`. Rien ne déborde : étiquette, chiffre géant, titre ont fini de sortir avant la coupe suivante.
- **Chaque coupe est un raccord** (forme, objet, mouvement), posée quelques images avant sa phrase (les repères `to…` sont 0,12 s avant). Les raccords de ce film : le pneu avant gauche de l'autre (`VIEW.tyreRoad`) → le pneu de l'établi (`VIEW.whole`, même cadre) ; le profil d'un pavé → le profil de la roue qui roule (même `az` −90) ; ton pneu vu de côté au ras du sol → la coupe de la zone de contact (`az` −90) et retour.
- **Plan-séquence** : ce n'est pas la règle (pilote 038) ; mais aucune plage lente de 2 s entre 10 et 25 s, et les plans calmes bougent (orbite lente). Mouvements `sine.inOut`, plongées et reculs par rapport (`shot(at, durée, pose, ease, fromD)`), un quart de tour en une seconde est une coupe.
- **Zones** : en-tête 236–410 · zone haute 436–790 : UNE chose à la fois (chiffre géant, étiquette ou panneau) · sujet 440–1160, à gauche du centre s'il descend sous 880 · sous-titres 1248–1488 · rien d'important sous 1600 ni sous les boutons (x > 905, y 880–1760). Planches **avec** l'en-tête.
- **Couleurs** : `mood` 1 sur la route dans la menace et jusqu'à « t'arrêtes » (59,52), 0 sur l'établi et après. Jamais à mi-chemin plus d'une demi-seconde. `gripMine` franc (un passage de 0,2 s sur « hiver »).
- La lumière suit le sujet : `fx, fy, fz` sur lui, `fs` sa taille (≈ 900 deux voitures, ≈ 300 une voiture, ≈ 60 un pneu, ≈ 12 un pavé, ≈ 5 la gomme ; `SIZE` 40 sur l'établi entier).
- `dof` : les seules poses qui étalent `CLOSE` (gros plans : `mineTyre`, `contact`, `strip`, `block`, `core`, `pair`, `section`, `flank`) ; toute autre pose `dof: 0`.
- Toi et le piéton êtes de verre, jamais en gros plan. **Un nombre de l'état ne porte jamais le nom d'une propriété de GSAP** : la liste de `FIRST` est fermée ; s'il t'en manque un, « À changer ailleurs ».

## La rétention (grille du 21/10)

- 0 → 0,5 s : la gerbe, les roues, les voitures qui avancent : ça bouge par le sujet dès l'image 1. Le mot-choc est « continue » (`choc` 2,20) : `D.punch` dessus, et rien d'autre ne frappe avant.
- 10 → 25 s, la deuxième accroche : un changement toutes les 2 à 3 s (la remontée vers le plan large 12,6 ; « glisses » 14,8 ; le piéton 16,2 ; la règle et le « + 20 » 17,6 ; la plongée vers le pneu 18,6 ; la coupe 20,9 ; l'éclaté 21,8 ; la neige 23,0).
- **Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe, jamais deux à moins d'une seconde) : *continue* (2,20), *symbole* (10,68), *traverse* (16,18), +gomme+ (30,80), +souple+ (39,80), *freines* (46,28), +mordent+ (55,72), *pas* (63,18), +gomme+ (66,54). `D.captionStyle({ hit: 0.25 })` une fois (acte 1).
- **« Alors… on l'ouvre » seul dans son plan** : la coupe vers l'établi tombe AVANT « Alors » (`tobench` 20,92) ; « Alors… » se dit sur le pneu entier, immobile sur son halo ; **l'éclaté s'ouvre sur « on »** (`explode` 21,76). Le son la tient dans un quasi-silence (`aspiration`, `hush` : déjà dans `sfx`).
- **La boucle** : la dernière image est la première (`D.loop`) — tire les deux côte à côte.
- Anti-parasites : la sculpture des pneus qui tournent se fond (jamais de traits fins qui défilent) ; flocons et gerbe en traînées ; la règle au sol et les bandes ne sont pas traversées vite ; un objet clair ne monte pas derrière l'en-tête.

## Ce qui s'affiche

**Les chiffres géants** (`keyFigure`, `@kit/blocks.js`, cinq, un à la fois, le sujet cadré dessous, y ≈ 800–1160) :

| repère | valeur | unité (en toutes lettres) | kicker | ton | source | sortie |
| --- | --- | --- | --- | --- | --- | --- |
| `accroche:50` −0,15 (0,61), `count` 0 | 50 | kilomètres-heure | Tu freines à | ink | la scène (`sources`) | 2,75 |
| `promesse:30` −0,15 (8,40), `from` 50 | 30 | kilomètres-heure | Tu roules encore à | signal | calcul sur l'essai (`sources`) | 9,95 |
| `scene:20` −0,15 (17,63), `prefix` « + » | 20 | mètres | Il te faut encore | signal | essai Autobild (`sources`) | 19,60 |
| `principe:7` −0,15 (37,21), `count` 0 | 7 | degrés | Repère des fabricants | ink | Michelin (`sources`) | 38,95 |
| `toroad` (58,28), `from` 0 | 30 | mètres | Arrêtée en | veille | essai Autobild (`sources`) | 60,95 |

**Les étiquettes** (dans `index.html`, invisibles tant qu'un acte ne les fait pas entrer — `D.chip`) : `chip-ete` (Ta voiture / Pneus été, signal) · `chip-hiver` (L'autre / Pneus hiver, veille) · `chip-pieton` (Piéton, encre) · `chip-dur` (Gomme été / Durcie, signal) · `chip-souple` (Gomme hiver / Souple, veille) · `chip-tienne` (Ta voiture / Pneus hiver, veille) · `#retitle` (Ce qui arrête ta voiture : « Tes freins » barré → « Ta gomme ») · `#duel` (Chez toi ? « Le flocon » ou « Rien ») · `#net` (le like) · `#next` (067 · « Toute voiture neuve doit freiner sans toi. ») · les `.rail`. Les pièces se nomment avec `co.add` (XL, un ou deux mots) : « Bande » (petit mot : de roulement), « Pavés », « Rainures », « Lamelles », « Gomme » (petit mot : le cœur), « Flocon » (petit mot : trois pics).

## La première image — quatre candidates

À tirer sur le VRAI décor de `route.js` (après les décors, avant les actes) : `npm run look -- 066 --file .cache/planches/066/architecte/essais-premiere-image.json --out .cache/planches/066/premiere-image.jpg --cols 4` (chaque candidate à 0,04 et 0,6 s, état `FIRST`). Celui qui orchestre choisit, colle `POSE0` (et ce qui change de `FIRST`) dans `world.js`. Mesuré sur bouchons (sol gris uni : à remesurer, la neige du vrai décor changera tout) : a 45 %, b 45 %, c 55 %, d 88 % « éclairé ».

| | pose | événement | perspective basse | menace derrière | forme reconnue, 40 % | système là | bouge par le sujet | plein sur halo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **a · les bandes** | `VIEW.bands` : au ras des bandes, face aux deux voitures qui arrivent | oui (freinage, gerbe) | oui | non (le passage est devant le sujet, pas derrière) | une voiture de face au ras du sol, mais ≈ 15 % chacune sur bouchon : à rapprocher | oui (les liserés verts) | oui | non (verre) |
| **b · la roue** (`POSE0` provisoire) | derrière-gauche de TON pneu avant, au ras de la neige, regard vers l'avant | oui (la gerbe) | oui | oui : les bandes du passage devant, les traces signal | un pneu vu d'où on ne le voit jamais, ≈ 35 % (à 40 %) | oui (l'autre et ses pneus verts au-delà, à travers ta voiture de verre) | oui (la roue, la gerbe, la neige qui défile) | **oui** (pneu plein sur la neige éclairée, la clé de dos) |
| **c · l'autre roue** | entre les deux voies, derrière le pneu avant gauche de l'autre, regard vers l'avant | oui (elle pique du nez) | oui | oui (ta voiture qui passe, ses traces) | un pneu, ≈ 30 % | **c'est lui** | oui | **oui** |
| **d · la carte** | 3/4 arrière haut : le passage, les deux voitures, leurs traces | oui | non | oui (les bandes au bout) | la scène entière, voitures petites | oui, petit | oui | non |

Poses prêtes à coller (identiques au fichier d'essais) :
```
a { tx: -40, ty: 55, tz: 900, d: 650, az: -170, el: -1, fov: 30, shift: 110, side: 0, roll: 0, drift: 0, dof: 0 }
b { tx: -230, ty: 32, tz: 990, d: 330, az: -30, el: 3, fov: 40, shift: 120, side: 0, roll: 0, drift: 0, dof: 0 }
c { tx: 70, ty: 32, tz: 990, d: 380, az: -15, el: 4, fov: 40, shift: 120, side: 0, roll: 0, drift: 0, dof: 0 }
d { tx: -40, ty: 0, tz: 500, d: 3000, az: -35, el: 30, fov: 36, shift: 80, side: 0, roll: 0, drift: 0, dof: 0 }
```
Mon choix sur bouchons : **b**, puis c (les deux où le sujet est plein, sur son halo). (a) ne passe que si la voiture tient 40 % (plus près, plus long foyer).

---

## acte1.js

**01 · MENACE — 0 → `tobench` 20,92.** Part de `POSE0` et `FIRST` (les deux voitures freinent déjà, à `STOP.start` 9 m du bord, feux stop, nez plongé, ta gerbe), sans coupe ; UN mouvement si possible, deux coupes au plus. Rend la main sur `VIEW.tyreRoad` (l'autre arrêtée, `other` 0 ; toi figé sur le passage, `mine` ≈ −1,5 ; le piéton dans ta voie, `walk` ≈ 0,33 ; la règle `rulerA` 0 → `rulerB` −19).

| instants | la voix | l'image | sujet dans le cadre |
| --- | --- | --- | --- |
| 0 → 1,16 | « Tu freines à cinquante » | `POSE0` ; la caméra suit ta roue (ou c'est la roue qui fait la rampe : `glide`, vérifié à 0,3 et 0,7 s) ; `kmh` 50. **Chiffre géant 50** (0,61 → 2,75) | ton pneu ≥ 35 % de la largeur |
| 1,61 → 2,44 | « ta voiture *continue* » | `D.punch` sur « continue » (2,20) ; la gerbe redouble | id. |
| 2,92 → 4,28 | « Pneus été, sur la neige. » | `chip-ete` sur `A.mineFL` (3,32 → 4,6) | ton pneu, le liseré rouge |
| 4,76 → 5,40 | « En pneus hiver ? » | la caméra laisse voir l'autre au-delà ; `chip-hiver` sur `A.otherFL` (5,08 → 6,6) | les deux voitures, l'autre ≥ 25 % |
| 5,96 → 6,28 | « +Arrêtée+. » | `arret` : `other` → 0 pile au bord des bandes (posé sur le mot, `sine.out` depuis 0,3), `kmhOther` → 0, `dipOther` rebondit à 0 en 0,4 s ; `mine` ≈ 0,5 (tu arrives à la ligne) | id. |
| 6,91 → 9,23 | « Dans un essai, tu roules encore à trente. » | `kmh` 50 → 30 sur « trente » ; la caméra longe ta voiture vers son pneu avant (vers `VIEW.mineTyre`, recalé à ta position) ; `mine` 0,5 → 0 ; **chiffre géant 30** (8,40 → 9,95) | ta voiture → ton pneu |
| 9,23 → 11,80 | « La différence ? Un seul *symbole*, sur tes pneus. » | sur `VIEW.mineTyre` ; sur « symbole » (10,68) `markMine` 0 → 1 en 0,3 s, `D.punch` | ton pneu ≥ 45 %, le cadre lisible |
| 12,56 → 14,58 | « Elle s'est arrêtée au bord du passage piéton. » | `markMine` → 0 ; la caméra recule et monte par rapport vers `VIEW.scene` (12,4 → 14,6) : l'autre au ras des bandes | la scène : passage + deux voitures ≥ 70 % |
| 14,69 → 15,70 | « Tu glisses dessus… » | `mine` 0 → −1,5 (`power1.out`), `skid` 1 : tu entres sur les bandes | id. |
| 15,78 → 16,98 | « et quelqu'un *traverse*. » | `pieton` (16,18) : `walker` 0 → 1 (0,25 s), `walk` 0,2 → 0,33 ; `chip-pieton` ; `D.punch` ; **le temps s'arrête** à 17,0 (`mine`, `walk`, `kmh` figés ; la gerbe retombe) | le piéton devant ton capot, lisible |
| 17,06 → 18,50 | « Il te faut encore vingt mètres. » | `ruler` 0 → 1 de `rulerA` 0 à `rulerB` −19 (17,4 → 18,5) ; `chip-pieton` sorti avant 17,4 ; **chiffre géant + 20** (17,63 → 19,60) | la règle entière dans le cadre |
| 18,58 → 20,26 | « Ce qui te manque tient dans un +pneu+. » | plongée par rapport de `VIEW.scene` vers `VIEW.tyreRoad` (18,5 → 20,4) : le pneu avant gauche de l'autre ; `fs` → 60 | le pneu ≈ 55 % |
| 20,26 → 20,92 | *(souffle, l'aspiration)* | tenu, presque immobile (`drift`) | id. |

Couture de sortie : pose `VIEW.tyreRoad`, état ci-dessus, `mood` 1.

## acte2.js

**02 · AUTOPSIE — `tobench` 20,92 → `tozero` 46,79.** Tout sur l'établi (`SET.BENCH`, `mood` 0). Entrée : `cut(t.tobench, SET.BENCH, VIEW.whole, BENCHED)` — même cadre que `VIEW.tyreRoad`. Sortie : la roue qui roule, `clamp` 1, `VIEW.rolling` resserré sur le bas de la roue. Onze phrases : si la section dépasse ton budget, coupe à `principe` (acte2b), demande-le dans ton message.

| instants | la voix | l'image | sujet |
| --- | --- | --- | --- |
| 20,92 → 21,6 | « Alors… » | le pneu entier, immobile sur son halo, de 3/4 | pneu ≈ 55 % |
| 21,76 → 22,16 | « on l'ouvre. » | `explode` 0 → 1 SUR « on » (0,6 s, `power3.out`) ; la caméra recule vers `VIEW.exploded` (21,7 → 22,7) | l'éclaté ≈ 70 % |
| 23,04 → 24,96 | « Un pneu hiver touche la neige par sa bande de roulement : » | `slab` 0 → 1 (23,0 → 23,5) : la neige sous la bande ; `litTread` 1 sur « bande » (24,64) ; `co.add` « Bande » ; la caméra descend vers `VIEW.contact` (23,4 → 25,4). **La couverture** se tire à `eclate:roulement` (24,96) : `explode` 1, `litTread` 1, `slab` 1 y sont | la bande sur la neige |
| 25,63 → 26,76 | « des pavés, entre des rainures. » | `strip` 1 et `tyre` → 0 en fondu (25,3 → 25,7, sans saut : même place) ; `spread` 0 → 1 (25,72 → 26,3) ; « Pavés » (25,7) et « Rainures » (26,76) dans le même cadre (`VIEW.strip`) | la bande ≈ 70 % |
| 27,44 → 28,72 | « Les pavés sont fendus de fines +lamelles+. » | `solo` 0 → 1 (27,4 → 28,0), caméra vers `VIEW.block` ; `litSipes` 1 et « Lamelles » sur le mot (28,72) | le pavé ≈ 50 % |
| 29,36 → 30,80 | « Et au cœur… son mélange de +gomme+. » | `core` 0 → 1 sur « cœur » (29,64), caméra vers `VIEW.core` ; « Gomme » (petit mot : le cœur) et `D.punch` sur « gomme » (30,80) | le cube ≈ 35 % |
| 31,70 → 32,40 | « Pourquoi il mord ? » | `strip`, `solo`, `core` → 0 ; `pair` 0 → 1 (31,5 → 32,3) ; la caméra glisse vers le profil `VIEW.pair` | les deux pavés ≈ 60 % |
| 32,82 → 34,88 | « Pour freiner, une gomme doit épouser le sol. » | `squeeze` 0 → 1 sur « épouser » (34,20, 0,5 s) : les deux se moulent | id. |
| 35,24 → 36,72 | « Le froid durcit celle d'un pneu été : » | `temp` 1 → 0 sur « froid » (35,40 → 36,2) ; `cold` 0 → 1 sur « durcit » (35,76, 0,4 s) ; `chip-dur` (36,0 → 37,0) | id. ; le jour sous le pavé d'été lisible |
| 37,13 → 38,28 | « sous sept degrés, disent les fabricants. » | **chiffre géant 7 degrés** (37,21 → 38,95), rien d'autre en zone haute | id. |
| 39,08 → 39,80 | « Celle-ci reste +souple+. » | `slip` 0 → 1 (38,6 → 40,0) : l'été glisse ; `chip-souple` sur le vert (39,7 → 40,4) ; `D.punch` | id. |
| 40,52 → 41,64 | « Personne ne le commande. » | **coupe** (raccord de profil : `az` −90 des deux côtés) : `VIEW.rolling`, `tyre` 1, `rim` 1, `slab` 1, `pair` 0 ; `rolled` avance d'un pas régulier (« none », ≈ 0,5 m par seconde de film : la sculpture ne scintille pas) | la roue ≈ 60 % |
| 41,72 → 45,48 | « À chaque tour, ses lamelles s'ouvrent au contact de la neige… puis se referment. » | `sipes` 0 → 1 sur « lamelles » (42,6) : en bas, chaque pavé s'ouvre en entrant et se referme en sortant ; la caméra se rapproche du bas de la roue (d → ≈ 170) et y glisse | le bas de la roue |
| 45,59 → 46,52 | « Et là, tu *freines*. » | `clamp` 0 → 1 sur « freines » (46,28, 0,15 s), `rolled` ralentit ; `D.punch` ; `mood` reste 0 | id. |

Couture de sortie : rien à rendre, l'acte 3 coupe.

## acte3.js

**03 · RÉPONSE — `tozero` 46,79 → `toverdict` 61,29.** En coupes, une par souffle. Entrée : `cut(t.tozero, SET.ROAD, POSE0, { ...STAGED, mine: 3, other: 3, kmh: 0, kmhOther: 0, lamps: 0, skid: 0, dipMine: 0, dipOther: 0, gripMine: 0, walker: 0, ruler: 0 })` puis le rembobinage. Sortie : ta voiture arrêtée au bord, `mood` 0.

| instants | la voix | l'image | sujet |
| --- | --- | --- | --- |
| 46,79 → 47,60 | « On rejoue. » | **rembobinage** : `mine`, `other` 3 → 9 (`STOP.start`, `power2.out`, 0,6 s), `kmh`, `kmhOther` 0 → 50 : les deux voitures repartent en arrière dans le plan de l'accroche | les deux voitures |
| 47,68 → 48,84 | « Cinquante à l'heure. Même neige. » | elles reviennent vers nous sans freiner (`mine`, `other` 9 → 8 : le cadre de `POSE0`), la caméra glisse au ras des bandes | id. |
| 49,48 → 50,65 | « Cette fois, tu es en pneus +hiver+. » | `gripMine` 0 → 1 sur « hiver » (50,65, 0,2 s) : tes quatre liserés passent au vert ; `chip-tienne` (50,6 → 51,4) ; le grand chiffre de l'en-tête passe veille | ton pneu ≥ 30 % |
| 51,51 → 51,92 | « Tu freines. » | `lamps` 1, `dipMine`, `dipOther` 1 ; les deux voitures freinent ; la caméra au ras de ton pneu, **de côté** (`az` ≈ −90) pour le raccord | ton pneu |
| `tocoupe` 52,24 → 53,68 | « Le pneu écrase la neige. » | **coupe** sur l'établi : `VIEW.section`, `{ ...BENCHED, slab: 1, cutaway: 1 }`, `rolled` avance lentement ; `press` 0 → 1 sur « écrase » (52,80, 0,35 s) | la zone de contact ≈ 70 % |
| `trigger` 54,03 → 56,08 | « Ses lamelles s'ouvrent : des arêtes qui +mordent+. » | `sipes` 0 → 1 et `lean` 0 → 1 sur « s'ouvrent » (54,44, 0,25 s) ; `D.punch` sur « mordent » (55,72) | id. |
| 56,48 → 57,92 | « La gomme épouse chaque bosse. » | `hug` 0 → 1 sur « épouse » (56,96, 0,4 s) ; la caméra glisse le long de l'empreinte | id. |
| `toroad` 58,28 → 60,56 | « Trente mètres… et tu t'arrêtes au bord du +passage+. » | **coupe** sur la route : `VIEW.stop`, ta voiture arrive (`mine` 2,5 → 0, `sine.out`, posée sur `halt` 59,52), `kmh` → 0, `other` 0 à côté, `walker` 1, `walk` 0,45 → 0,75 (il passe devant ton capot), `ruler` 1 de 30 à 0 ; **chiffre géant 30 mètres** (58,28 → 60,95) ; `mood` 1 → 0 sur `halt` ; `dipMine` rebondit | ta voiture + le piéton ≈ 60 % |

La règle au sol prend la couleur de tes pneus (`gripMine`) : veille ici.

## fin.js

**Chute, commentaire, like, prochain dossier, boucle — `toverdict` 61,29 → 88,53.** Entrée : `cut(t.toverdict, SET.ROAD, VIEW.chute, { ...STAGED, mine: 0, other: 0, kmh: 0, kmhOther: 0, gripMine: 1, discs: 1, shell: 0.6, mood: 0 })`. Sortie : `D.loop` vers `POSE0` / `FIRST`.

| instants | la voix | l'image | sujet |
| --- | --- | --- | --- |
| 61,41 → 62,06 | « Voilà son secret : » | ta voiture arrêtée de 3/4 haut, ses quatre disques rouges ; `retitle` (61,5) « Tes freins » ; orbite lente | la voiture ≈ 60 % |
| 62,49 → 63,90 | « tes freins n'arrêtent *pas* ta voiture. » | barre sur « pas » (`verdict` 63,18), `D.verdict` (le nom du compte s'allume) ; `discs` 1 → 0 (63,2, 0,3 s) | id. |
| 64,11 → 65,34 | « Ils freinent tes roues. » | `discs` → 0,8 sur « freinent » (64,30) : chaque disque serre SA roue | id. |
| 65,45 → 67,26 | « Ta voiture, c'est ta +gomme+ qui l'arrête. » | `discs` → 0 ; `patches` 0 → 1 sur « gomme » (66,54) : quatre taches vertes sous la voiture ; `retitle` passe à « Ta gomme » (66,49) ; `D.punch` ; titre sorti à 67,5 | les quatre taches lisibles |
| `tocta` 67,94 → 69,26 | « Et ce symbole, sur tes pneus ? » | **coupe** sur l'établi : `VIEW.flank`, `{ ...BENCHED, frame: 1 }` (le cadre vide de la promesse) | le flanc ≈ 60 % |
| 69,98 → 71,70 | « Un flocon dans une montagne à trois pics : » | `mark` 0 → 1 sur « flocon » (70,26, 0,4 s) ; « Flocon » (petit mot : trois pics) | le pictogramme ≥ 150 px |
| 72,22 → 73,42 | « le seul qui compte pour la loi Montagne. » | la caméra recule vers `VIEW.duel` (72,2 → 74,6) | id. |
| 74,36 → 76,86 | « En +commentaire+ : chez toi, le flocon… ou *rien* ? » | `twin` 0 → 1 (74,2 → 74,8) : le flanc lisse, liseré rouge, derrière ; `duelCall` (`from` 75,4, `aAt` `comment:flocon#2` 76,06 veille, `bAt` `comment:rien` 76,86 signal, `to` 77,5) — **le film ne répond pas** | les deux flancs |
| `like` 77,80 → 80,44 | « +Like+ : pour celui qui part au ski en pneus *été*. » | **coupe** sur la route : ta voiture repart du passage et prend la montée (`mine` 0 → −15, `kmh` 0 → 30), pneus verts ; `likeCall` (77,8 → 80,56, `label: (n) => `${n} skieurs``) | ta voiture ≈ 40 % |
| `abo` 80,52 → 86,12 | « +Abonne-toi+ : prochain dossier… » | sans coupe : orbite lente, ta voiture monte vers la station (`mine` −15 → −45, `VIEW.climb`) ; `nextFile` (`showAt` 81,31, `factAt` 82,0, `hideAt` 85,9) | la route qui monte |
| `toloop` 86,28 → 88,53 | « D'ici là, sur la neige… » | **coupe** haut au-dessus du passage (`VIEW.map`, `{ ...STAGED, mine: 14, other: 14, lamps: 0, walker: 0, ruler: 0 }`) ; la caméra redescend au ras de la neige ; `D.loop({ at: t.toloop, rewindAt: t.rewind, fromD })` : la dernière image = `POSE0` / `FIRST` | les deux voitures qui arrivent |
