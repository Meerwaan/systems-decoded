# 076 · Le mitigeur thermostatique — les actes

Architecte, 13/12. Voix réelle **68,9 s** (`npm run script -- 076`). Cinq fichiers : `acte1.js` (0 → 17,64), `acte2.js` (17,64 → 27,66), `acte2b.js` (27,66 → 39,99), `acte3.js` (39,99 → 48,82), `fin.js` (48,82 → 68,87). Lis ce haut commun, puis **ta section seulement** (`grep -n "^## " docs/076-actes.md`).

## Haut commun

- **La barre** : `docs/standard-064.md` et `.cache/planches/073/v6/rendu-064.jpg`. Le héros (le mitigeur chromé, la cartouche en laiton) **plein, 60 à 75 % de la largeur** ; une vraie lumière (le soleil bas par la fenêtre, contre-jour sur la vapeur) ; un vrai lieu (la salle de bains du 073). Néon seulement sur l'eau chaude / froide qui change ; rayons X (`xwall`, `see`) une ou deux phrases, puis retour au plein. Le climax (acte 3) est le plan le plus fort du film.
- **La grille de rétention** (`docs/recette-actes.md` → « La grille ») : 0 → 0,5 s le sujet bouge (la vapeur, le jet, la main) et reste dans le cadre ; 10 → 25 s, un changement toutes les 2 à 3 s, **aucune plage lente de 2 s** ; un plan par souffle à l'acte 3 ; les portes d'acte sont des coupes.
- **Le titre-choc** (`hookTitle`, « Ta douche / peut te *brûler* ») tient la zone haute jusqu'à ≈ 4,4 s (fin de l'accroche, 4,68) : **le sujet est cadré dessous** (y 800 → 1160), aucune étiquette ni chiffre au-dessus de 790 avant 4,7 s.
- **Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe, jamais sur l'image 0) : `brûler` 2,32 · `gripper` 9,28 · `manette` 16,50 · `laiton` 20,76 · `cire` (eclate) 26,88 · `froid` 35,48 · (« Zéro » est une coupe : pas de punch) · `ferme` 46,80 · `pas` 49,58 · `calcaire` 53,94.
- **« Alors… on l'ouvre. »** seule dans son plan : sur « Alors… » (17,76 → 18,11), le mitigeur **entier, plein, de trois quarts, presque immobile** (`VIEW.whole`) ; **la manette décolle sur « l'ouvre » (repère `explode`, 18,63)**, la cascade suit l'axe du corps (+x), de l'extérieur vers le cœur, 1,1 s, sans rebond, la caméra recule doucement vers `VIEW.exploded`. Planche dédiée de 8 instants (−0,3 → +2,5 s) comparée au 064 avant le brouillon (`docs/recette-actes.md` → « L'ouverture »).
- **La boucle** : la dernière image est la première (`D.loop`, `FIRST`, `POSE0`) ; « Et au réveil… » retombe sur « Quelqu'un tire la chasse ».
- **Anti-parasites** : une coupe se pose quelques images **avant** sa phrase, pose complète, état complet (rien d'hérité) ; plus d'un quart de tour en une seconde est une coupe ; ce que la caméra frôle est invisible ; un chiffre géant ou un panneau a fini de sortir avant la coupe suivante ; étiquettes XL (`data-labels="xl"`), un ou deux mots, jamais l'une sur l'autre ni sur le sujet ; `dof` aux seuls gros plans (`CLOSE`).
- **Exactitude** (`docs/faits/076-contre-verification.md`) : **aucun thermomètre, aucune température affichée pendant la chasse** — le seul 60 est le chiffre géant « Ton ballon » ; la scène dit « peut » : l'image montre le chaud qui **gagne du terrain** (part chaude 50 → ≈ 70 %), pas une brûlure certaine ; jamais de bandeau « même sans eau froide » ; pas d'étiquette « chaud à gauche ».
- **L'en-tête** (`main.js`, rien à faire dans les actes) : l'horloge lit `cold` en mots (« Froide » / « Faible » signal / « Coupée » signal) ; « Part chaude » lit `hot`, `cold`, `spool` (50 % au repos, 100 % à « Zéro », 0 % vert quand le tiroir a fermé le chaud). **Bouge les nombres, l'en-tête suit** : `cold` ≥ 0,85 hors de la scène et de l'acte 3, sinon l'horloge dit « Faible ».
- **Les nombres** (liste fermée, `world.js` → `FIRST`) : lieu `room sun flush xwall cold hot heat flow steam kid reach safe` ; système `see section explode melt spool litWax litHandle calc knob` ; lumière `fx fy fz fs mood gel`. `flush` est un cycle (0,5 → 0,95 : le réservoir **boit**) : rampe-le. `BENCHED` = l'autopsie dans la salle assombrie, `STAGED` = le récit.
- **Les poses** (`VIEW`) sont **provisoires**, réglées sur bouchons : relis les journaux des décors (`docs/journal/076-douche.md`, `076-mitigeur.md`) avant de cadrer ; une pose meilleure s'écrit dans ton fichier, pas dans `world.js`.
- **Le son** se monte après les actes (`monteur-son`) : ne touche pas `sfx`.

### Les chiffres géants (`keyFigure`, quatre)

| Repère | Valeur | Unité | Kicker | Ton | Source | Plan sous lui |
| --- | --- | --- | --- | --- | --- | --- |
| `promesse:60` − 0,15 (5,45) → 7,28 | 60 | degrés | Ton ballon | signal | ballon vers 55-60 °C, ordre de grandeur ; INSPQ | `kidLow` : la main sous le jet, en dessous de 800 |
| `promesse:seconde` − 0,16 (7,40) → 8,36 | 1 (`count` 0) | seconde | Un enfant brûlé en | signal | INSPQ (Feldman 1983) | `kidLow`, la main retirée |
| `principe:10` − 0,15 (30,25) → 32,70 | 20, `from` 10, `prefix` « × » | plus qu'un liquide | En fondant, la cire gonfle | veille | brevet EP1875073 | `sectionLow` : la coupelle qui gonfle |
| `tozero` (39,99) → 41,95 | 0 (`count` 0) | eau froide | Coupée | signal | hypothèse de la voix | `wallMix` plus bas (`shift` −190) : le filet froid qui s'arrête |

Un chiffre dit n'est jamais affiché deux fois (pas d'étiquette « 60 °C »). La « part chaude » de l'en-tête n'est pas une température.

## acte1.js

**01 MENACE, 0 → 17,64** (accroche, promesse, scene). Entrée : `POSE0` / `FIRST` (la douche coule, vapeur 0,65, la main sous le jet, le WC en pleine chasse `flush` 0,22, le mur en rayons X à 0,5). Sortie : `VIEW.handle`, serré sur la manette, `litHandle` 1 ; l'acte 2 coupe à 17,64.

| Instant (mots) | Ce qui se passe | Plan, part du cadre |
| --- | --- | --- |
| 0 → 1,24 « Quelqu'un tire la chasse » | le WC chasse derrière la paroi (`flush` 0,22 → 0,4), la vapeur monte, les filets du jet bougent dès l'image 1 ; une poussée lente (`glide` si le sujet reste dans le cadre à 0,3 et 0,7 s) | `POSE0` → d −20 ; le jet + la main + la vapeur ≈ 45 % de la largeur, sous le titre |
| 1,77 → 2,68 « ta douche peut **brûler** » | sur « brûler » (2,32) : la vapeur gonfle (`steam` 1), **la main recule d'un coup** (`reach` 0 en 0,18 s, `power3.out`) ; `D.punch` | même plan |
| 3,24 → 4,68 « Sauf si un bloc de **cire** veille » | sur « cire » (4,16) : la bague de la manette s'allume (`litHandle` 1), la vapeur retombe (0,5), la main revient (`reach` 0,7) | même plan, la manette ≈ 10 % mais nette |
| 5,14 → 7,96 « Ton ballon à soixante degrés brûle un enfant en une seconde » | chiffres géants 60 puis 1 seconde ; la main approche le jet, se retire sur « seconde » | coupe 5,0 → `kidLow` (la main ≈ 35 %, sous 800) |
| 8,50 → 9,64 « Mais ce bloc peut se **gripper** » | sur « bloc » (8,76) la caméra plonge à travers la manette (`see` 0 → 1, `room` 0,5) jusqu'à la cartouche ; sur « gripper » (9,28) la croûte blanche monte sur le tiroir (`calc` 0 → 1) et il tressaute sans bouger (`spool` ±0,1 bloqué) | `handle` → `section` (la cartouche ≈ 65 %) ; une coupe si plus d'un quart de tour |
| 10,32 → 13,54 « Le réservoir **boit** ton eau froide, et le chaud peut gagner » | coupe 10,2 → `wallWC` (`xwall` 1, `room` 0,45, `calc` 0, `see` 0, `flush` 0,55 → 0,8) : le réservoir boit, le filet froid maigrit (`cold` 1 → 0,45) ; un seul travelling le long du tuyau froid jusqu'à `wallMix` (≈ 12,4) : la colonne chaude gonfle, `heat` 0,55 → 0,85 ; étiquettes `chip-reservoir` (11,06), `chip-froide` (11,5), `chip-chaude` (12,5) | le mur ≈ 80 % de la largeur ; le réservoir puis les colonnes, lisibles à 270 px |
| 13,62 → 15,22 « Sous le jet, ton enfant » | coupe 13,5 → `kid` (`xwall` 0, `room` 1, `steam` 0,85, `reach` 1) | la main + le jet ≈ 50 % |
| 15,36 → 16,90 « Ta seule chance : la **manette** » | poussée vers `handle`, `chip-manette` sur « manette » (16,5) | la manette ≈ 60 % ; `dof` (CLOSE) |

## acte2.js

**02 AUTOPSIE, 17,64 → 27,66** (ouvre, eclate). Entrée : coupe à `tobench` (17,64) sur `VIEW.whole`, état `BENCHED` (`room` 0,35, la douche coupée, `xwall` 0). Sortie : `VIEW.heart`, `explode` 0,45, `section` 1, `litWax` 1 ; l'acte 2b enchaîne sur la même coupelle.

| Instant | Ce qui se passe | Plan, part du cadre |
| --- | --- | --- |
| 17,64 → 18,51 « Alors… » | le mitigeur entier, plein, presque immobile (`drift` faible) | `whole` : le mitigeur ≈ 65 % |
| 18,63 « l'ouvre » | la manette se dévisse et sort, cascade `explode` 0 → 1 en 1,1 s (`none` : la cascade est dans `explodeOf`) ; recul `sine.inOut` vers `exploded` (arrivé ≈ 20,0) | la ligne ≈ 75 % ; aucune pièce hors de 440–1160 |
| 19,91 → 21,44 « La cartouche, en **laiton** » | `chip-cartouche` sur « laiton » (20,76), la ligne tourne d'un huitième | `exploded` |
| 21,60 → 24,08 « Entre le chaud et le froid, un tiroir qui dose » | les pièces se resserrent (`explode` 1 → 0,45) : le tiroir entre ses deux sièges ; `section` 1 : l'eau chaude (`hot`) entre par un siège, la froide par l'autre ; sur « dose » (23,48) le tiroir va-et-vient (`spool` ±0,4) ; `chip-tiroir` (23,0) | plan sur le tiroir ≈ 60 % |
| 24,13 → 27,44 « Et dans ton mélange… le cœur : une coupelle de **cire** » | on suit l'eau mélangée (teinte `heat` 0,5) jusqu'à la coupelle ; sur « cœur » (25,52) `VIEW.heart`, sur « coupelle » (26,37) `litWax` 1, `chip-cire` | `heart` : la coupelle ≈ 60 %, la plus éclairée |

## acte2b.js

**02 AUTOPSIE, suite, 27,66 → 39,99** (principe, repos). Entrée : la coupelle (`heart`), `explode` 0,45. Sortie : `VIEW.wallMix` sur le tuyau froid qui tremble ; l'acte 3 coupe à 39,99.

| Instant | Ce qui se passe | Plan, part du cadre |
| --- | --- | --- |
| 27,78 → 28,52 « Pourquoi ça marche ? » | les pièces rentrent dans le corps (`explode` 0,45 → 0), raccord de mouvement vers la cartouche en place, `section` 1, `see` 1, `melt` 0,1 | `heart` → `sectionLow` |
| 28,76 → 32,76 « En fondant, la cire gonfle dix à vingt fois plus qu'un liquide ordinaire » | `melt` 0,1 → 1 de « fondant » (28,92) à « gonfle » (30,36) : mate → brillante, la membrane bombe ; chiffre géant ×10 → ×20 | `sectionLow` : la cartouche sous 800, ≈ 65 % |
| 32,84 → 35,96 « Donc elle pousse un piston, qui décale le tiroir vers le **froid** » | sur « pousse » (33,32) le piston sort, le tiroir glisse (`spool` 0 → 0,7) ; la fente chaude se rétrécit, la froide s'ouvre (`hot`/`cold` dans la cartouche) ; `chip-piston` (33,64) | `section` (le chiffre est sorti à 32,70) |
| 36,03 → 37,56 « Au repos, un ressort repousse le piston » | `see` 1, `section` 0 : la cartouche refermée vue à travers le chrome ; `spool` 0,7 → 0, `melt` 1 → 0,45 ; le ressort respire (`spool` ±0,1 lent) ; `chip-ressort` (36,88) | `section` reculé (d ≈ 75) |
| 38,52 → 39,88 « Mais si ton eau froide **lâche** ? » | coupe 38,4 → `wallMix` (`xwall` 1, `room` 0,45, `see` 0) ; on remonte le tuyau froid, le filet froid tremble (`cold` 0,6 ± 0,1) | le mur ≈ 80 % |

## acte3.js

**03 RÉPONSE, 39,99 → 48,82** (zero, reponse). En coupes, un plan par souffle. Entrée : coupe à `tozero`. Sortie : `climaxWide`, la douche arrêtée, `mood` 0 ; la fin coupe à 48,82.

| Instant | Ce qui se passe | Plan, part du cadre |
| --- | --- | --- |
| 39,99 → 40,60 « Zéro » | coupe → `wallMix` bas (`shift` −190), `xwall` 1 ; sur « Zéro » le filet froid **s'arrête net** (`cold` 0,5 → 0 en 0,12 s) ; chiffre géant 0 ; `jolt` | le mur sous 800 |
| 40,71 → 42,04 « Ton eau froide est coupée » | seule la colonne chaude coule (`hot` 1, `heat` → 1) | même plan, travelling vers le mitigeur |
| 42,12 → 43,00 « Reste le chaud » | coupe 41,98 → `kid` : le jet fume, la main dessous (`steam` 0,95, `reach` 1, `xwall` 0) | la main + le jet ≈ 50 % |
| 43,34 → 44,48 « Alors la cire gonfle » | coupe 43,22 → `climaxClose` (`section` 1, `see` 1, `room` 0,5) ; `melt` 0,4 → 1 à vue | la cartouche **plein cadre** (≈ 75 %) |
| 44,53 → 46,08 « Le piston pousse le tiroir » | `spool` 0 → 0,8 | même plan, la caméra suit le tiroir |
| 46,16 → 47,28 « le chaud se **ferme** » | `trigger` (46,75) : `spool` → 1 d'un coup, **claque** sur le siège chaud, `hot` 0 ; `jolt`, `blip` (#flash ≤ 0,08) | même plan |
| 47,39 → 48,56 « Ta douche s'arrête » | coupe 47,25 → `climaxWide` : le jet s'effondre en gouttes (`flow` 1 → 0), la vapeur retombe (`steam` 0,2), la main est sauve (`reach` 0,6) ; `mood` 0 sur « s'arrête » (47,88) | le plan **le plus grand** du film, contre-jour |

## fin.js

**Chute, comment, like, abo, boucle — 48,82 → 68,87.** L'ordre est figé (chute → ce qui est dû et le commentaire → like → prochain → boucle). Sortie : `POSE0` / `FIRST` (`D.loop`).

| Instant | Ce qui se passe | Plan |
| --- | --- | --- |
| 48,82 → 52,30 chute « Il ne regarde **pas** ton eau chaude. Il mesure l'eau qui te touche. » | `retitle` (Ce qu'il mesure : L'eau chaude → Ton eau) ; sur « pas » (49,58) l'entrée chaude s'éteint en gris (`hot` 0) et `D.verdict` ; sur « l'eau » (51,10) le chemin s'allume en vert (`safe` 0 → 1) de la coupelle (`see` 1) à la pomme, au jet, à la main | `path` : le mitigeur et la douche ≈ 70 %, sous le titre |
| 52,85 → 57,02 « Ce qui le grippe ? Le **calcaire**. Ce soir, tourne ta manette d'un bout à l'autre. » | `handle` + `see` 1 : la croûte sur le tiroir (`calc` 1) ; sur « tourne » (55,34) la manette va d'une butée à l'autre (`knob` 0 → 1 → 0,5) | `handle` |
| 57,10 → 59,82 « En commentaire : elle glisse… ou accroche ? » | `duelCall` : « Elle glisse » sur 58,14 (veille), « Elle accroche » sur 58,99 (signal) ; jamais la réponse tapée | `handle` reculé |
| 60,27 → 62,35 like « pour celui qui tire la chasse » | coupe 60,15 → `calm` : la douche tranquille, le WC qui chasse derrière la paroi (`flush` 0 → 0,5), `steam` 0,2 ; `likeCall` | `calm` |
| 62,49 → 67,23 abo | le panneau du 077 (`nextFile`) sur la salle large et calme ; rien du sujet ne revient | `calm`, d 330, `shift` −110 |
| 67,39 → fin « Et au réveil… » | coupe → un peu plus loin que `POSE0`, `FIRST` ; `D.loop` | la première image |

Le `voir` de l'abo (une chambre, un chargeur au pied du lit) n'a pas de décor : le panneau et ses chevrons le portent. Le `voir` du commentaire (« une main tourne la manette ») : pas de main d'adulte modélisée, la manette tourne seule en gros plan.

## Les candidates de la première image

Quatre, sur bouchons le 13/12 (`.cache/planches/076/architecte/p1.jpg`, `p2.jpg`) ; **à retirer sur le vrai décor habillé**, à côté de `docs/standard/064-planche.jpg`. « Éclairé » mesuré sur bouchons (murs gris clairs : ne vaut rien tant que le décor n'est pas là). Six points : 1 événement en cours · 2 perspective basse · 3 menace derrière · 4 forme reconnue, 40 % · 5 système petit mais lisible · 6 bouge par son sujet.

| | Ce qu'on voit | 1 | 2 | 3 | 4 | 5 | 6 | Éclairé (bouchons) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A** contre-plongée (POSE0) | dans la douche, bas, vers la fenêtre : jet et vapeur en contre-jour, la main dessous, le WC qui chasse derrière la paroi | ✓ | ✓ | ✓ | ~ (la pomme sous le titre ?) | ✓ | ✓ | 28 % |
| **B** main, paroi, WC | à hauteur de la main : la main sous le jet au premier plan, la paroi embuée, le WC derrière | ✓ | ✓ | ✓ | ✓ | ~ | ✓ | 33 % |
| **C** le mitigeur héros | le mitigeur chromé plein ≈ 60 %, sur la faïence, le jet et la vapeur derrière, la main qui entre | ✓ | ~ | ~ | ✓ | ✓ (c'est lui) | ✓ | 58 % — **plein, sur son halo** |
| **D** large côté fenêtre | toute la salle : le WC qui chasse au premier plan, la paroi, la douche qui fume, le soleil sur le receveur | ✓ | ~ | ✓ | ✓ | ~ | ✓ | 53 % — **plein, sous le soleil** |

```json
[
 {"at":0.04,"label":"A contre-plongée","pose":{"tx":140,"ty":118,"tz":-40,"d":150,"az":58,"el":-26,"fov":46,"shift":-170,"side":0,"roll":0,"drift":0,"dof":0}},
 {"at":0.04,"label":"B main, paroi, WC","pose":{"tx":128,"ty":105,"tz":-40,"d":110,"az":62,"el":4,"fov":44,"shift":-120,"side":0,"roll":0,"drift":0,"dof":0}},
 {"at":0.04,"label":"C mitigeur héros","pose":{"tx":140,"ty":112,"tz":-55,"d":120,"az":24,"el":6,"fov":36,"shift":-170,"side":0,"roll":0,"drift":0,"dof":0}},
 {"at":0.04,"label":"D large côté fenêtre","pose":{"tx":110,"ty":90,"tz":-35,"d":300,"az":-55,"el":6,"fov":40,"shift":-120,"side":0,"roll":0,"drift":0,"dof":0}},
 {"at":0.04,"label":"E main, paroi, WC, fenêtre","pose":{"tx":112,"ty":96,"tz":-30,"d":175,"az":66,"el":-6,"fov":46,"shift":-180,"side":0,"roll":0,"drift":0,"dof":0}}
]
```

Mon choix provisoire : **A** (c'est le `voir` du scénariste et le contre-jour sur la vapeur est l'image la plus « 064 ») si, sur le vrai décor, elle passe 25 % ; sinon **C**. La planche des quatre se refait après les décors et l'habillage, avec les mêmes états (`FIRST`).
