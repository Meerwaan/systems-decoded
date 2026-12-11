# 074 · La vitre anti-pincement — le plan des actes

Voix réelle 70,5 s (turbo), instants lus sur `npm run script -- 074` et la table des mots (`audio/vo.json`). Contrat : `src/plan.js`, `src/world.js` (`FIRST`, `POSE0`, `VIEW`, `BENCHED`, `STAGED`), `docs/074-decors.md`. Chaque agent lit ce haut commun et **sa** section (`grep -n "^## " docs/074-actes.md`).

## Le haut commun

- **La barre : `docs/standard-064.md`** (huit points) et `docs/recette-actes.md` (la barre, l'ouverture, ce qui s'affiche, la grille). Le héros est **la portière peinte et sa glace**, ≥ 60 % de la largeur quand on la montre ; le soleil bas est **derrière la glace** vu de l'intérieur (az −60 … −130) : le contre-jour du film. Rayons X (`xray`) seulement pour voir dedans, une ou deux phrases ; l'autopsie se fait **garniture déposée** (`card` 0) : le lève-vitre plein dans la porte nue. Néon : un élément par plan (`litMotor`, `litECU`, `listen`, `litSwitch`, `lit2` en veille ; `pinch`, `wrist`, la barre au-dessus de la référence en signal).
- **La grille de rétention** (`docs/recette-actes.md` → « La grille ») : 0 → 0,5 s, **le sujet bouge** (la glace monte dans le doigt) ; 0,5 → 10 s une démonstration par phrase ; **10 → 25 s, un changement toutes les 2 à 3 s, aucune plage lente de 2 s** (scène, « on l'ouvre », l'éclaté nommé) ; chaque porte d'acte est une coupe ou un changement franc d'échelle. Le titre-choc (`hookTitle`) tient la zone haute jusqu'à ≈ 4,5 s : rien d'autre n'y entre avant, le sujet est cadré dessous (y > 800).
- **Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe ni sur l'image 0) : `coincé` 0,76 · `moteur` 5,12 · `poignet` 14,66 · `calculateur` 23,52 · `courant` 29,48 · `poignet` 36,84 · `monte` 41,08 · `redescend` 44,88 · `pas` 46,58 · `bouton` 50,70. `D.captionStyle({ hit: 0.25 })` une fois (acte1).
- **« Alors… on l'ouvre. »** (15,82 → 17,04) seule dans son plan : coupe à `tobench` 15,70 sur la portière entière (`VIEW.whole`, `BENCHED`), presque immobile ; **la première pièce part sur « ouvre » (`explode` 16,72)**, cascade sur l'axe de montage vers l'habitacle (garniture, film, calculateur, moteur, réducteur, tambour ; la glace monte hors de ses rails), `power3.out` déjà dans `explodeOf`, la caméra recule et tourne lentement (`sine.inOut`) jusqu'à `VIEW.exploded` ; toutes les pièces dans 440–1160 ; planche de 8 instants de 15,4 à 19,2 s comparée au 064 (`docs/recette-actes.md` → « L'ouverture »).
- **L'état et le chrono** : l'en-tête lit `gap` (« Écart », en cm : l'horloge de l'histoire, 0 sur « Zéro ») et `amps`/`ref` (« Force », 0 → 100 N). Les actes bougent `gap` comme un chrono : 1,2 → 0 sur « coincé », s'ouvre sur « redescend » ; 20 → 3 sur « monte vers son poignet » ; tenu pendant l'autopsie ; 2,5 → 0 sur « Zéro » ; s'ouvre sur « redescend ». `glass` et `gap` restent cohérents : le contact au poignet est `glassAt(WRIST_LOW)` ≈ 0,855, au doigt `glassAt(PINCH_LOW)` ≈ 0,9.
- **Le mécanisme suit la voix** : tout ce qui tourne suit `glass` (le décor) ; `rpm` dit le flou et le sens. Un ralentissement se voit au rotor (`rpm` qui baisse) **et** à la barre (`amps` qui monte), pas à la seule glace.
- **La boucle** : la dernière image est `POSE0` / `FIRST` (la glace qui monte dans ton doigt, contre-jour). `fin.js` revient sur `FIRST` (tous ses nombres) à `toloop` 68,20 et `D.loop` ramène la caméra à `rewind` 69,07.
- **Anti-parasites** : la glace et la peinture reflètent un panorama (`env`) — un reflet du soleil pile dans l'objectif se repère sur la planche autour de chaque clé de caméra (038) ; le disque du soleil ne traverse jamais l'image vite ; ce que la caméra frôle (dossiers des sièges avant, montant central) est **invisible** (`strip` 1 pour toute caméra au-delà de l'habitacle, jamais une caméra dans un siège) ; un quart de tour en une seconde est une coupe ; une coupe se pose quelques images **avant** sa phrase, dans le souffle (table ci-dessous). Personne n'est blessé : le doigt et le poignet passent au signal, ils ne se déforment pas au-delà d'un pli.
- **Les souffles** (pour les coupes et les sons, fin du mot → début du suivant) : 1,08–1,72 · 2,92–3,44 · 4,52–5,07 · 6,04–6,72 · 8,20–8,71 · 9,32–10,07 · 10,42–10,82 · 12,34–12,66 · 13,14–13,61 · 14,98–15,82 · 16,16–16,60 · 17,04–17,99 · 22,16–22,68 · 24,16–24,53 · 25,36–26,01 · 29,72–30,16 · 32,68–33,07 · 34,92–35,20 · 36,20–36,57 · 37,16–37,56 · 37,80–38,24 · 39,00–39,36 · 40,28–40,63 · 41,40–41,91 · 42,72–43,08 · 44,16–44,44 · 45,28–45,90 · 47,58–47,94 · 50,94–51,65 · 52,14–52,61 · 54,46–54,82 · 56,54–56,93 · 57,50–57,95 · 60,14–60,97 · 62,76–63,15 · 67,72–68,32.
- **Les repères** (`episode.json → cues`, vérifiés) : choc 0,76 · tobench 15,70 · explode 16,72 · toprincipe 25,89 · cent 31,00 · dix 32,28 · tozero 37,44 · inverse 43,76 · trigger 44,18 (l'inversion, dans le souffle) · toverdict 45,78 · pas 46,58 · verdict 50,70 · tocta 51,53 · qtire 58,89 · qpousse 59,70 · toloop 68,20 · rewind 69,07.
- **Exactitude** : rien sur la glace (« elle ne sent pas ton doigt ») ; le calculateur écoute **le courant** du moteur ; aucun chiffre que la voix ne dit pas (ni distance de recul, ni ms, ni vitesse) ; la chute ne montre **jamais la vitre conducteur**.
- Les squelettes (`src/acte*.js`, `fin.js`) bâtissent et posent les états clés : à réécrire, pas à compléter.

## Les chiffres géants (`keyFigure`, trois)

| Repère | Valeur | Unité | Kicker | Ton | Source | Plan sous lui |
| --- | --- | --- | --- | --- | --- | --- |
| `cent` 31,00 (à 30,85, `hideAt` 31,83 : sorti avant le suivant) | 100 | newtons | Elle recule avant | veille | UN R21 5.8.3.1.1, FMVSS 118 S5.1 | `VIEW.principleLow` : la glace, le kettlebell, la jauge à la limite (y 800–1160) |
| `dix` 32,28 (à 32,13, `hideAt` 32,95) | ≈ 10 | kilos | Soit environ | ink | calcul 100 / 9,81 | le même plan : le kettlebell pendu au bord de la glace |
| `zero` 37,56 (à 37,44, `hideAt` 39,05 : sorti avant la coupe de 39,25) | 0 | centimètre | Entre la glace et son poignet | signal | la scène reconstituée (l'horloge du film) | `VIEW.wrist` abaissé (`shift` ≈ −170) : le poignet et le bord de la glace sous le chiffre |

## acte1.js

01 MENACE — accroche, promesse, scene ; **0 → 15,70** (15 phrases de mots, trois beats). Entrée : `POSE0` / `FIRST` (ta porte, `slot` 0). Sortie : coupe à `tobench` 15,70 (acte2), état quelconque (acte2 pose `BENCHED`).

| Instant | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 0 → 0,76 | « Ton doigt est coincé. » | Candidate retenue (A par défaut) : la glace **monte déjà** dans ton index recourbé contre la coulisse, le soleil derrière ; `glass` 0,86 → 0,905, `pinch` 0,3 → 1 et `gap` 1,2 → 0 sur « coincé », `amps` → 0,95 (Force ≈ 90 N) ; poussée de caméra (`glide`), punch sur « coincé » | la main et le bord de la glace ≈ 50 %, y 800–1160 sous le titre |
| 1,72 → 2,92 | « Ta vitre redescend toute seule. » | sur « redescend » 2,20 : la glace s'arrête net (`rpm` 0) puis repart vers le bas (`rpm` −0,9, `glass` → 0,6 à 3,4), le doigt libéré (`pinch` 0, `gap` → 12) ; la caméra suit le bord qui descend | la glace ≈ 70 % |
| 3,44 → 4,52 | « Mais elle ne sent pas ton doigt. » | le bord de la glace **nu**, en gros plan (`VIEW.pinch`, CLOSE) : rien dessus, rien dans le joint | le bord ≈ 80 % |
| 5,07 → 6,04 | « Son moteur t'a senti. » | la caméra descend le long de la glace jusqu'au moteur au fond de la porte (`VIEW.motorIn`, `xray` 0 → 0,8, `litMotor` 1 sur « moteur ») ; `chip-moteur` | la porte ≈ 70 %, le moteur vert au centre |
| 6,72 → 9,32 | « Sauf que tout dépend de ton autre doigt : celui du bouton. » | coupe à ≈ 8,6 (souffle 8,20–8,71) sur `VIEW.switch` : l'interrupteur de trois quarts, ton index dessus (`handAt` 1, `xray` 0) ; il le tire au premier cran (`press` 0,5) sur « bouton » 9,08 ; `chip-bouton` | l'accoudoir et l'interrupteur ≈ 60 % |
| 10,07 → 13,14 | « Derrière, ton enfant s'agenouille sur son bouton, bras dehors. » | coupe à ≈ 9,95 sur `VIEW.kid` (`slot` 1, `STAGED`, `kid` 1) : la banquette, l'enfant assis ; « s'agenouille » 11,26 `kneel` → 1 ; « bouton » 12,14 le genou enfonce (`press` 1), la glace se met à monter ; « bras dehors » 12,66 `arm` → 1 | l'enfant et la portière ≈ 70 % |
| 13,61 → 14,98 | « La glace monte vers son poignet. » | coupe à ≈ 13,5 sur `VIEW.wrist` : le bord de la glace qui monte vers le poignet, `gap` 20 → 3 ; sur « poignet » 14,66 `wrist` 0,6 et la porte passe aux rayons X (`xray` 0,7 : le lève-vitre qui tire) en reculant ; `chip-poignet` | le poignet et la glace ≈ 60 %, puis la porte entière |

Couture : l'acte 2 coupe à 15,70 sur la porte arrière entière, garniture posée, `kid` 0 (la glace reste là où l'acte 1 l'a laissée, ≈ 0,8).

## acte2.js

02 AUTOPSIE (1/2) — ouvre, eclate ; **15,70 → 25,89**. Entrée : coupe sur `VIEW.whole`, `BENCHED` (`slot` 1, `cabin` 0,35, `strip` 1), `card` 1, `explode` 0, `xray` 0, `glass` ≈ 0,8. Sortie : à 25,89 l'acte 2b coupe ; laisser `card` 0, `explode` 0, `litECU` 1, `listen` 1.

| Instant | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 15,70 → 16,60 | « Alors… » | la portière entière, peinte, de trois quarts depuis l'avant de l'habitacle, sur son halo ; une respiration de poussée | ≈ 65 % |
| 16,72 → 18,0 | « …on l'ouvre. » | **l'éclaté sur « ouvre »** (`explode` 0 → 1 en ≈ 1,4 s, `none` : la forme est dans `explodeOf`) ; recul et quart de tour lent jusqu'à `VIEW.exploded` ; callouts XL au fil de la voix seulement | toutes les pièces dans 440–1160 |
| 17,99 → 20,00 | « Dans la porte, un moteur et sa vis sans fin… » | glisse vers `VIEW.motor` (CLOSE) ; à ≈ 18,5 la pile se referme (`explode` → 0 en 1,2 s, `card` 0 : la garniture reste déposée) ; `rpm` 0,8 : la vis sans fin entraîne la roue ; callouts « Moteur » 18,84, « Vis sans fin » 19,44 | le moteur ≈ 50 % |
| 20,32 → 22,16 | « …enroulent un câble, qui hisse la glace. » | `VIEW.cable` : le tambour enroule, le câble file sur les rails, le chariot hisse la glace (`glass` 0,4 → 0,95) ; callouts « Câble » 20,76, « Glace » 21,84 | la porte nue ≈ 70 % |
| 22,68 → 24,16 | « Le cœur… le calculateur : » | glisse vers `VIEW.ecu` (CLOSE) ; « calculateur » 23,52 : couvercle levé (un petit `explode` local n'existe pas : le décor montre la carte par sa matière), `litECU` 1 — la pièce la plus éclairée du cadre ; `chip-coeur` | le boîtier ≈ 55 % |
| 24,53 → 25,36 | « il écoute le moteur. » | `listen` 1 : les impulsions courent du moteur au calculateur ; la caméra recule pour avoir les deux dans le cadre | moteur + calculateur ≈ 60 % |

## acte2b.js

02 AUTOPSIE (2/2) — principe, repos ; **25,89 → 37,44**. Entrée : coupe sur `VIEW.principle` (`BENCHED`, `card` 0, `gauge` 1, `glass` 0,3, `ref` 0,45, `amps` 0,45). Sortie : à 37,44 l'acte 3 coupe ; l'acte 2b finit sur l'enfant (`STAGED`, `slot` 1, `kid` 1, `kneel` 1, `arm` 1, `glass` juste sous le poignet, `gap` ≈ 1).

| Instant | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 26,01 → 26,92 | « Plus la glace est freinée, » | la glace monte, le kettlebell accroché à son bord (`kg` 1) : elle ralentit (`rpm` 0,8 → 0,4) | la porte nue ≈ 65 % |
| 27,24 → 28,12 | « plus le moteur force, » | `VIEW.gaugeClose` (CLOSE) : le rotor ralentit, la barre passe la ligne verte (`amps` 0,45 → 0,75) | moteur + jauge ≈ 55 % |
| 28,36 → 29,72 | « donc plus il tire de courant. » | la barre monte encore, en signal (`amps` → 0,92) ; punch sur « courant » ; `chip-courant` | jauge ≈ 40 % |
| 30,16 → 31,56 | « Et elle recule avant cent newtons : » | `VIEW.principleLow` : la barre touche le trait de la limite (`amps` 1) et la glace recule (`rpm` −1, `glass` ↓) ; **chiffre géant 100 newtons** | sujet y 800–1160 |
| 31,83 → 32,68 | « environ dix kilos. » | **chiffre géant ≈ 10 kilos**, le kettlebell sous lui | idem |
| 33,07 → 34,92 | « Le calculateur apprend l'effort normal. » | `kg` 0 ; la glace monte à vide, la barre suit sa ligne verte ; du givre prend sur la coulisse (`frost` 0 → 1) : la barre monte un peu et **la ligne verte remonte avec elle** (`ref` 0,45 → 0,55) | porte + jauge ≈ 65 % |
| 35,20 → 37,16 | « Donc l'effort en trop… c'est un poignet. » | coupe à ≈ 36,40 (souffle 36,20–36,57) sur `VIEW.wrist` (`STAGED`, l'enfant) : la glace à deux doigts du poignet (`gap` 2,5 → 1), `wrist` 0,5 sur « poignet » | poignet + glace ≈ 60 % |

## acte3.js

03 RÉPONSE — zero, reponse ; **37,44 → 45,78**. Entrée : coupe à `tozero` sur le poignet (`VIEW.wrist` abaissé). Sortie : la chute coupe à 45,78 ; laisser `glass` ≈ 0,3, `rpm` 0, `wrist` 0. **Le climax est le plan le plus fort du film** (point 7) : le plus grand, le plus mobile, le plus éclairé — le soleil derrière la porte ouverte.

| Instant | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 37,56 → 37,80 | « Zéro. » | **chiffre géant 0 centimètre** ; `gap` 0 ; le bord de la glace sous le poignet | sujet sous le chiffre |
| 38,24 → 39,00 | « La glace touche. » | la glace touche (`glass` = `glassAt(WRIST_LOW)`), le poignet appuyé contre le joint, `wrist` 1 | ≈ 60 % |
| 39,36 → 40,28 | « Le moteur ralentit : » | coupe à ≈ 39,25 sur `VIEW.climax` (`card` 0, `gauge` 1, `cabin` 1, `sun` 1, `strip` 1, l'enfant encore là au-dessus) : le rotor ralentit (`rpm` 0,8 → 0,2) | la porte entière ≈ 75 % |
| 40,63 → 41,40 | « son courant monte. » | la barre franchit la ligne verte et monte en rouge (`amps` → 0,95) ; `chip-limite` | idem |
| 41,91 → 42,72 | « Il passe la limite. » | la barre passe le trait (`amps` 1,02) ; poussée de caméra | idem |
| 43,08 → 44,16 | « Le calculateur inverse. » | l'éclair du calculateur (`litECU` 1,6 sur « inverse » 43,76) ; le moteur s'arrête net | idem |
| 44,18 → 45,28 | « La glace redescend. » | `trigger` 44,18 : le rotor repart à l'envers (`rpm` −1), câble et tambour à l'envers, **la glace redescend sur toute la hauteur** ; la caméra monte avec le bord jusqu'à la fenêtre : le poignet libre ressort (`wrist` 0, `arm` → 0,6) ; `gap` → 18 | la porte et la fenêtre ≈ 80 % |

## fin.js

Chute, ce qui est dû, like, abonnement, boucle ; **45,78 → 70,53**. Entrée : coupe sur `VIEW.pair` (`STAGED`, `strip` 1). **Ici la portière héros revient à l'avant (`slot` 0) : à gauche de l'image (az −96), elle recule sur l'obstacle ; à droite, la portière simple (`glass2`, `lit2`) ne monte que bouton tenu.** Jamais la vitre conducteur.

| Instant | Voix | Image | Part du cadre |
| --- | --- | --- | --- |
| 45,90 → 47,58 | « La loi n'oblige pas ta vitre à reculer. » | les deux portières côte à côte ; `retitle` (« Côté passagers, la loi impose » : « Le recul » barré sur « pas » 46,58) | les deux portes ≈ 85 % |
| 47,94 → 49,58 | « Côté passagers, c'est reculer… » | « Recul ou bouton » s'écrit à ≈ 48,2 ; à gauche la glace monte seule, touche la tige (`rod` 1) et recule, `xray` 0,4 et `litECU` 1 (le calculateur vert dans la porte) | idem |
| 49,86 → 50,94 | « …ou te faire tenir le bouton. » | à droite, la glace (`glass2`) ne monte que tant que l'interrupteur est tenu (`lit2` 1) et s'arrête quand il est lâché ; sur « bouton » 50,70 `D.verdict` | idem |
| 51,65 → 54,46 | « Ton autre doigt ? Tenu, tu lâches : elle s'arrête. » | coupe à 51,53 sur `VIEW.switch` (`slot` 0, `handAt` 1) : « Tenu » 52,61 `press` 0,5, la glace monte au rythme du doigt ; « lâches » 53,34 `press` 0 ; « s'arrête » 54,06 net | l'interrupteur et la glace au-dessus ≈ 60 % |
| 54,82 → 56,54 | « D'un coup, tu comptes sur son recul. » | « coup » 55,07 `press` 1 : la glace monte seule ; la caméra remonte avec elle, la tige (`rod` 1), elle la touche et recule sur « recul » 56,26 | glace + tige ≈ 60 % |
| 56,93 → 60,14 | « En commentaire : ton bouton, tu le tires… ou tu le pousses ? » | `duelCall` (Tirer 58,89 / Pousser 59,70, `to` 60,67) ; l'interrupteur au repos sous le panneau, orbite lente | sujet y > 800 |
| 60,97 → 62,76 | « Like : pour les parents de petits passagers. » | coupe à 60,85 sur `VIEW.bench` : l'enfant assis, vitres baissées, le parent dans le rétroviseur ; `likeCall` | ≈ 70 % |
| 63,15 → 67,72 | « Abonne-toi : prochain dossier, l'étincelle quand tu débranches. Ta prise n'est pas cassée. » | `nextFile` (075) ; l'habitacle au soleil, orbite lente ; plus rien du sujet ne revient (aucune glace qui bouge) | — |
| 68,32 → 69,76 | « Ce soir, dans ta voiture… » | `toloop` 68,20 : `FIRST` et `POSE0` (un peu plus loin), `D.loop` à `rewind` 69,07 | = première image |

## Les candidates de la première image

Fichier prêt : **`.cache/planches/074/candidates.json`** (poses et états complets, `npm run look -- 074 --file .cache/planches/074/candidates.json --out .cache/planches/074/<toi>/candidates.jpg --cols 4`). À tirer **sur les décors finis et habillés**, à côté de `docs/standard/064-planche.jpg` ; les « éclairé » des bouchons (A 39 %, B 14 %, C 26 %, D 18 %) ne valent rien (gris sur gris, ciel noir). Notes sur les six points : 1 événement · 2 perspective basse · 3 menace derrière · 4 forme reconnue ≥ 40 % · 5 système déjà là · 6 bouge par son sujet.

| | Ce qu'on voit | 1 | 2 | 3 | 4 | 5 | 6 | éclairé (attendu) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A · Contre-jour bas** (`POSE0`) | ta main, l'index recourbé sur le bord de la glace qui monte, la coulisse noire, **le soleil derrière la glace** ; sujet plein sur le halo du ciel | ✓ | ✓ (el −22) | ✓ le bord de la glace sous le doigt | ✓ ≈ 50 % | ✗ le moteur hors cadre (seul l'interrupteur peut entrer en bas) | ✓ la glace monte | haut : main et garniture claires sur ciel chaud (≥ 35 %) |
| **B · Le long de la porte** | contre-plongée depuis le pied de la porte : le pied en verre (`xray` 0,45) et le moteur **vert** au premier plan, la garniture, la fenêtre et ta main en haut contre le soleil | ✓ | ✓✓ (el −30) | ✓ | ~ la main petite (≈ 20 %), la porte ≈ 70 % | ✓ | ✓ | moyen : le pied de porte en verre est sombre (≈ 25 %) |
| **C · Le fil du verre** | dans le plan de la glace, depuis l'arrière : le bord de la glace en lame qui monte dans le doigt, le soleil en face | ✓ | ✓ | ✓✓ | ✓ ≈ 45 % | ✗ | ✓ | haut si le soleil est dans le cadre (≈ 30 %) |
| **D · Dehors, les doigts** | sur le trottoir, bas : la portière peinte au soleil, **tes doigts recourbés par-dessus la glace** (la forme que tout le monde reconnaît), la peau en verre au pied (`xray` 0,4) et le moteur vert | ✓ | ✓ | ~ le danger se lit à l'intérieur | ✓ la portière ≈ 70 % | ✓ | ✓ | haut : peinture au soleil (≥ 35 %) |

Deux où le sujet est plein sur son halo : **A** et **D**. À l'œil des bouchons, A et D devant ; B si le moteur doit être là dès l'image 0. La planche finale tranche (celle qui coche le moins sort) ; `POSE0` et `cover.cam` suivent la gagnante.
