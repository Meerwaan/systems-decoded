# 087 · Le grille-pain — le plan des actes

Voix réelle 63,47 s, **figée** (`npm run script -- 087`) : ne lance jamais `voice` ni `sons`. Contrat : `src/world.js`. Lis ce haut, puis **ta** section et les coutures voisines. Les actes existent en squelettes qui tournent (coupes, poses, état) : tu les réécris. S'il existe, `docs/087-actes-maj.md` l'emporte sur ceci.

## Le haut commun

- **L'histoire en une image** : le temps est écoulé, la tranche coince ; le courant est-il coupé ? Le film garde la réponse jusqu'à « s'ouvrent ».
- **La caméra ne s'arrête jamais** : `D.path` dans chaque plan, départ et arrivée lancés, une clé toutes les 0,8 à 2 s. `npm run camera -- 087` ✗ au-delà de 10 % d'image quasi fixe ou d'une plage de 1,5 s. Les squelettes sont à 1 %, aucune plage fixe ; pics à calmer : 99 °/s à 17 s, 112 °/s à 22 s.
- **Une coupe se pose dans un souffle, avant sa phrase**, par repère (`D.times`). Elle dit **tout** son état : `{ ...STAGED, … }` (l'histoire), `{ ...BENCHED, … }` (l'autopsie, même cuisine plus basse), avec `...HELD` (tout tenu en bas, courant mis) ou `...JAMMED` (temps écoulé, contacts ouverts, déjà dans les deux).
- **Souffles mesurés sur `voix.wav`** (−42 dB) : 1,45–1,55 · 2,81–2,98 · 3,65–3,85 · 4,84–4,99 · 7,53–7,69 · 8,49–8,68 · 9,50–9,94 · 11,20–11,33 · 14,53–15,20 · 16,79–17,31 · 18,97–19,10 · 21,41–21,58 · 22,95–23,31 · 24,58–24,72 · 25,35–25,53 · 26,21–26,34 · 26,92–27,05 · 28,74–28,90 · 31,52–31,67 · 32,58–32,72 · 33,97–34,07 · 34,68–34,79 · 35,39–35,56 · 35,99–36,14 · 36,93–37,06 · 38,04–38,18 · 39,15–39,52 · 41,56–41,68 · 43,31–43,45 · 44,26–44,72 · 46,34–46,46 · 47,53–48,08 · 48,56–48,74 · 49,47–49,63 · 50,35–50,52 · 51,27–51,40 · 52,59–52,74 · 53,30–53,76 · 56,48–56,66 · 57,48–57,65 · 58,64–58,78 · 59,76–59,87 · 60,86–61,22 · 62,88–fin.
- **« Alors… on l'ouvre. » est seule dans son plan** : `tobench` 15,10, l'éclaté sur `explode` = `ouvre:ouvre` 16,27.
- **Trois nombres, trois sens** : `levier`, `chariot`, `contact`. En cycle normal, levier et chariot montent ensemble. **Coincé : `chariot` reste à `STUCK`, `levier` va seul à `FREE`, `contact` passe à 0.** Jamais `contact` 1 avec `levier` ≤ `FREE`, jamais `contact` 0 avec `levier` 1.
- **La même tranche noircie et fumante** est à l'image, ou au fond du plan, pendant toute l'autopsie ; elle ne laisse sa place à la dorée que pour « Normalement… ton pain monte ».
- **Fils** : `fils` ≤ 0,2 à l'accroche et dans la scène ; vifs seulement pendant l'autopsie et l'instant d'avant le climax.
- **Mots qui frappent** (`D.punch`, un par phrase, jamais sur une coupe) : `fume` 0,92 · `encore` 4,39 · `600` 6,78 · `Stop` (la coupe suffit) · `tension` 14,28 · `lâche` 26,57 · `coince` 32,14 · `résiste` 38,75 (`jolt`) · `s'ouvrent` 40,65 · `débranches` 43,84 · `pas` 45,80.
- **Une seule chose dans la zone haute** (436–790) : titre-choc pendant l'accroche, puis chiffre, étiquette ou panneau ; sorti avant la coupe. Étiquettes (index.html, XL) : `chip-levier chip-chariot chip-aimant chip-ressort chip-contacts chip-fils` · `chip-dorure` · `chip-ouverts chip-autre`.
- **L'en-tête** (main.js, rien à faire) : T+8 s qui court depuis la fin du temps, tenu à T+23 pendant l'autopsie, **0 sur « Zéro »**. Second compteur, la question du film : Courant · Coupé ? → Coupé → Encore là → Coupé → Selon le modèle → Débranché.
- **Fait** : aucun couteau, aucune main près de la fente, personne coupée par le cadre ; aucune flamme sur le pain ; ne jamais étiqueter « sans danger » ; « Ici » = ce montage, jamais « toujours » ; ni « CSC », ni marque, ni brevet à l'écran.
- `D.captionStyle({ hit: 0.25 })` est déjà dans acte1. Poses de `VIEW` **réglées sur des bouchons** : pars de celles que rendent les journaux des décors.

## Le chiffre géant (`keyFigure`, un seul)

| Repère | Valeur | Unité | Au-dessus | Ton | Sortie | Source | Le plan dessous |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `promesse:600` −0,12 (6,66), `count` 0,3 | 600 | degrés | Ces fils peuvent dépasser | signal | 7,34 | Electrical Safety First | la tranche dans la fente et les fils, sous y 800 |

La voix ne dit aucun autre nombre : on n'en invente pas. Le reste de la lecture sans le son passe par les étiquettes, le compteur « Courant » et les panneaux.

## acte1.js

01 MENACE ; **0 → 15,10** (`tobench`). Entrée : `POSE0` et `FIRST`, sans coupe.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 0 → 4,93 | « Ton grille-pain *fume*. Ta tartine est coincée. Temps écoulé… elle fume *encore*. » | `POSE0`, trois quarts bas, la fenêtre derrière : la tranche tremble et la fumée monte dès l'image 1 ; on avance en tournant jusqu'à la tranche de travers sur `coincée` 2,32 ; sur `temps` le levier resté en bas est dans le cadre ; sur `encore` on monte avec la fumée. Un seul mouvement | grille-pain 65 → 95 % |
| 4,93 → 7,60 | « Dedans, des fils peuvent dépasser 600 degrés. » | **coupe 4,93** : `VIEW.slot`, on plonge dans la fente, la tranche pincée par ses grilles, le ruban rouge sombre de chaque côté ; **600** | fente ≈ 90 %, sous y 800 |
| 7,60 → 8,62 | « Tu cherches un *couteau*. » | **coupe 7,60** : `VIEW.room` : quelqu'un, **entier**, à contre-jour ; son bras part vers le tiroir à couverts **fermé** (`who` 1, `geste` 0,25 → 0,7) ; le grille-pain fume à droite | la personne ≈ 60 % de la hauteur |
| 8,62 → 10,07 | « Le courant est *coupé* ? » | **coupe 8,62** : on suit le cordon, du grille-pain à la fiche, dans le mur ; on arrive sur elle à `coupé` 9,18 et on continue d'approcher | fiche ≈ 35 %, puis 50 % |
| 10,07 → 11,33 | « *Stop*. N'y mets rien. » | **coupe 10,07** : même plan que la personne, plus près, elle toujours entière ; le bras **s'arrête net** sur `Stop` 10,25, recule sur `rien` 10,98 ; le tiroir n'a pas bougé | ≈ 65 % de la hauteur |
| 11,33 → 12,88 | « La fumée touche le placard. » | **coupe 11,33** : `VIEW.smoke`, d'en bas : la colonne frappe le dessous du placard et s'étale (`nappe` 0,4 → 1 sur `placard` 12,25) | fumée ≈ 80 % |
| 12,88 → 15,10 | « Ces fils sont peut-être sous *tension*. » | **coupe 12,88** : la coque devient verre (`xray` 0 → 1 en 0,35 s), les fils rouge sombre de chaque côté de la tranche ; on approche ; dans le souffle 14,53 → 15,08, la coque redevient pleine | grille-pain ≈ 85 % |

**Couture** : le grille-pain plein, au centre, az ≈ 50 ; acte2 coupe à 15,10 au même endroit du cadre, la pièce plus sombre autour.

## acte2.js

02 AUTOPSIE — ouvre, eclate ; **15,10 → 23,22**. **Le plan le plus soigné du film, et la demande de l'abonné** : planche dédiée de 8 instants (15,97 → 18,8) à côté de `docs/standard/064-planche.jpg` avant de monter la suite. Un seul plan, sans coupe.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 15,10 → 16,27 | « Alors… » | **coupe 15,10** : `VIEW.whole`, `BENCHED` : entier, plein, calme, un filet de fumée ; dérive lente, jamais nulle ; aucune étiquette | ≈ 85 % |
| 16,27 → 17,38 | « on l'ouvre. » | `explode` 0 → 1 en 1,15 s, `none` (la cascade est dans `plan.js`) : la coque monte, la face part, puis levier, chariot, ressort, aimant, contacts, plaques et fils, grilles, tiroir à miettes ; **la tranche reste, immobile, au milieu** ; la caméra recule jusqu'à `VIEW.exploded`. Le levier remonte (`levier`, `chariot` 0) pendant que tout s'écarte | l'ensemble ≈ 90 %, la coque sort par le haut |
| 17,38 → 19,2 | « Ton levier descend le chariot du pain. » | on arrive sur le levier ; `descend` 17,91 → 18,6 : le levier descend et **emporte le chariot** ; `contact` se ferme en bas de course. **La face ne passe jamais devant** (reste à az 30 → 40) | levier et chariot ≈ 70 % |
| 19,2 → 21,5 | « Souvent, un +aimant+ le retient, contre un ressort. » | `aimant` 19,84 : la bobine s'alimente, la plaque est collée ; on glisse sur le ressort écrasé, `ressort` 21,08 : il vibre sans pouvoir remonter | la pièce nommée ≥ 45 % |
| 21,5 → 23,22 | « Des contacts allument les *fils*. » | les deux lames qui se touchent ; `allument` 22,26 : `courant` part du grain et court vers les fils ; on le suit (sans dépasser 70 °/s) ; `fils` 0 → 1 : ils rougissent de chaque côté de la tranche noire, qui les cache à moitié | contacts ≈ 60 %, puis plaques ≈ 80 % |

**Couture** : du rouge plein cadre autour de la tranche ; acte2b coupe à 23,22 sur la bobine de cuivre.

## acte2b.js

02 AUTOPSIE — principe, repos, **seuil** ; **23,22 → 35,59** (`tozero`).

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 23,22 → 27,01 | « Du courant dans une bobine : c'est un +aimant+. Sans courant, elle *lâche*. » | **coupe 23,22** : `VIEW.aimant`, la bobine et sa plaque d'acier **un peu au-dessus** (`levier` 0,86) ; `courant` 23,54 : le vert court dans les spires ; `aimant` 25,07 : la plaque claque dessus ; `sans` 25,71 : le vert s'éteint ; `lâche` 26,57 : la plaque se décolle, **le ressort se détend en grand**, la caméra recule avec lui ; la tranche fume au fond | bobine ≈ 60 %, puis tige et ressort ≈ 80 % de la hauteur utile |
| 27,01 → 28,98 | « Et ton bouton de dorure décide *quand*. » | **coupe 27,01** : `VIEW.dial` ; le bouton tourne, l'arc vert s'allonge jusqu'à `quand` (`dore` 0,15 → 0,9, `arc` 1) ; `chip-dorure` ; aucun chiffre, aucune durée | bouton ≈ 55 % |
| 28,98 → 31,66 | « Normalement, les contacts s'ouvrent, ton pain monte. » | **coupe 28,98** : appareil assemblé, `coupe` 1, `HELD`, tranche dorée (`thin` 1, `slice` 0, `fumee` 0) ; `s'ouvrent` 30,20 : l'étrier prend son jeu, les lames s'écartent, les fils meurent ; `monte` 31,28 : la tranche dorée jaillit | ≈ 90 % |
| 31,66 → 32,8 | « Le tien *coince*. » | **coupe 31,66, même cadre** : la tienne, noire, de travers (`HELD`, `strain` 0,5, `tremble` 1) | ≈ 90 % |
| 32,8 → 35,59 | « Si tu veux voir ce qui coupe… +abonne-toi+, on y retourne. » | **LE SEUIL, sans coupe** : la caméra descend le long de la tranche coincée jusqu'aux contacts **encore fermés**, le ressort vibre, la fumée monte ; `abonne` 34,21 : `followCall` (nom du compte, chevrons `#rail-seuil`) ; sur `retourne` elle recule déjà vers la pose de « Zéro ». Aucun panneau, aucune étiquette, aucun arrêt | tranche ≈ 80 %, puis mécanisme ≈ 90 % |

**Couture** : le mécanisme en place, coupé, courant mis, az 66 ; acte3 coupe à 35,59 un peu plus à droite, la pièce plus claire.

## acte3.js

03 RÉPONSE ; **35,59 → 44,74**. **Le climax doit être le plan le plus fort du film.** Une coupe à l'entrée, **un seul plan jusqu'à 41,69**, puis une coupe vers le second appareil et un seul plan.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 35,59 → 37,06 | « *Zéro*. L'aimant lâche. » | **coupe 35,59** : `HELD`, `coupe` 1, `room` 0,7 ; `l'aimant` 36,22 : le vert s'éteint ; `lâche` 36,58 : la plaque se décolle d'un rien (`levier` 0,97) | aimant et étrier ≈ 80 % |
| 37,06 → 39,3 | « Le ressort pousse. Ta tartine *résiste*. » | on monte avec la poussée : `pousse` 37,69 : `levier` et `chariot` → `STUCK`, et ça bloque ; la tranche se tord contre les grilles (`strain` 1), miettes, `jolt` sur `résiste` 38,75. `contact` reste à 1 | tranche et grilles ≈ 90 % |
| 39,3 → 41,69 | « Ici, les contacts +s'ouvrent+ quand même. » | **LE CLIMAX, sans coupe** : on redescend d'un trait sur les deux lames (`VIEW.climax` à 40,55) ; `trigger` 40,60 : **le chariot ne bouge pas**, l'étrier du levier remonte seul de son jeu (`levier` → `FREE`), la lame s'écarte plein cadre ; derrière, les fils passent du rouge au gris (`fils` 1 → 0) ; `chip-ouverts`. L'étrier qui monte et le collier immobile sont **dans le même cadre** | les deux lames ≈ 95 % |
| 41,69 → 43,38 | « Certains modèles peuvent chauffer *encore*. » | **coupe 41,69** (souffle) : l'autre grille-pain (`second` 1, `slice` 0) : carré, acier ; ses lames **toujours collées**, ses fils rouges ; `chip-autre` ; `courant2` 1 | ≈ 90 % |
| 43,38 → 44,74 | « Alors tu +débranches+. » | **sans coupe**, on file vers SA fiche ; `débranches` 43,84 : le cordon se tend, la fiche sort (`plugB` 0,4), sans main ; le courant se retire du cordon, ses fils s'éteignent derrière elle | fiche ≈ 50 %, l'appareil derrière |

**Couture** : une fiche sortie, broches visibles, un appareil gris derrière ; fin.js coupe à 44,74 sur le tien, en pleine lumière.

## fin.js

**44,74 → 63,47**.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 44,74 → 48,07 | « Ton grille-pain ne lance *pas* ton pain. Son +aimant+ le lâche. » | **coupe 44,74** : pleine lumière (`room` 1), `coupe` 1, tranche dorée en bas, la tienne, noire, posée à côté (`slice` 2) ; `retitle` « Il lance ton pain » barré sur `pas` → « Un aimant le lâche » ; `D.verdict(pas)` ; `lâche` 47,13 : la plaque se décolle, le ressort se détend, le pain monte. C'est une démonstration : ne montre pas la prise | ≈ 85 %, sous le titre |
| 48,07 → 50,44 | « Le courant ? Selon le modèle. Laisse refroidir. » | **coupe 48,07** : `VIEW.both` : le tien aux fils gris, l'autre aux fils rouges ; sur `laisse` 49,70 **les deux fiches sortent**, le rouge meurt, la fumée s'éteint | les deux ≈ 90 % |
| 50,44 → 53,69 | « En +commentaire+ : le tien, débranché… ou *branché* ? » | **coupe 50,44** : `VIEW.socket`, sous le panneau : la prise, la fiche à côté (`plugA` 0,4) ; `duelCall` ; `débranché` 52,12 ; `branché` 53,01 : elle entre (`plugA` 0). Le film ne répond pas | prise et fiche ≈ 75 % |
| 53,69 → 56,57 | « +Like+, et envoie ça à celui qui pêche sa tartine au *couteau*. » | **coupe 53,69** : la personne, **entière**, repousse le tiroir à couverts et le ferme (`who` 2, `tiroir` 0,9 → 0 ; **rien ne se voit dedans**) ; au premier plan à droite, le grille-pain froid, sa fiche sur le plan (`plugA` 1) ; `likeCall` | personne ≈ 50 % de la hauteur, tête sous le panneau |
| 56,57 → 61,18 | « Prochain dossier : le poêle à granulés. Feu et bois, enfermés *ensemble*. » | **coupe 56,57** : `SET.POELE` ; on tourne autour, la flamme et le réservoir **fermé** dans le même cadre ; `nextFile` ; on finit sur la vitre, plein cadre, sa lueur au centre | ≈ 75 %, sous le panneau |
| 61,18 → 63,47 | « Et ce matin, dans ta cuisine… » | **coupe 61,18, raccord de lueur** : la vitre du poêle devient la fente aux fils mourants ; on recule sans s'arrêter jusqu'à `POSE0` : la dernière image est la première | fente ≈ 90 % → `POSE0` |

## La première image : quatre candidates

Vues sur bouchons (`.cache/planches/087/architecte/p3.jpg`) ; à refaire sur les décors finis, avant les actes. Six points : 1 événement · 2 perspective · 3 menace derrière · 4 forme ≥ 40 % · 5 le système visible (levier, bouton) · 6 bouge par son sujet.

| | Éclairé | 1 | 2 | 3 | 4 | 5 | 6 | Remarque |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A** trois quarts, carreaux derrière | 46 % | oui | oui | la fumée se détache bien | oui, 85 % | oui | oui | la fumée la plus lisible ; la fenêtre n'y est pas |
| **B** (proche de `POSE0` actuelle) contre la fenêtre | 70 % (`POSE0` : 61 %) | oui | oui, la plus basse | fumée à contre-jour, à tenir contre la fenêtre claire | oui, 70 % | **oui, levier et bouton de face** | oui | la seule qui montre soleil, lieu et levier ; favorite |
| **C** le long flanc | 49 % | oui | la plus plate | oui | oui, 95 % | levier de profil | oui | la tranche se voit entière, de face |
| **D** plus haut, sur la fente | 32 % | oui | non, plongée | la colonne naît au centre | oui | hors cadre à demi | oui | la tranche coincée la plus claire ; ressemble à une fiche produit |

```json
[
 { "at": 0.04, "label": "A", "pose": { "tx": 1, "ty": 17, "tz": 0, "d": 74, "az": 56, "el": -3, "fov": 46, "shift": -60, "side": 0 } },
 { "at": 0.04, "label": "B", "pose": { "tx": 1, "ty": 17, "tz": 0, "d": 72, "az": 66, "el": -2, "fov": 50, "shift": -70, "side": -20 } },
 { "at": 0.04, "label": "C", "pose": { "tx": 0, "ty": 17, "tz": 2, "d": 70, "az": 24, "el": -6, "fov": 48, "shift": -60, "side": 0 } },
 { "at": 0.04, "label": "D", "pose": { "tx": -1, "ty": 20, "tz": 2, "d": 62, "az": 44, "el": 10, "fov": 50, "shift": -120, "side": 0 } }
]
```

La tranche a été rallongée depuis cette planche : elle dépasse davantage. Le titre-choc occupe y 500 → 780 : la tranche doit rester sous lui, la fumée passe derrière. Si `POSE0` change, la première clé d'acte1 et la boucle suivent d'elles-mêmes (elles partent de `POSE0`).
