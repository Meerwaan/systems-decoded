# 075 · acte2b.js — journal (principe, repos ; 27,6 → 41,03)

2026-12-13. Planches : `.cache/planches/075/acte2b/` (a1, b1, a2 : 8 chacune ; a3 : 2). **26 images lues.**

## Lu
recette-agents, recette-actes, regles-image, standard-064, 075-actes-maj (Go § 2), 075-actes (haut, acte2, acte2b, couture acte3), world.js, main.js (en-tête), index.html (étiquettes), plan.js (PULL, SECTION, PLUG, VAC, ZERO_MS), prise.js (ancres, arc sur `flick`, `flow` × (1 − 0,88 arc)), salon.js (`see`, `coil`, `flow`, ancres A.coil), journaux prise / salon / acte2, API direct.js (`cut`, `path`, `punch`, `chip`/`follow`), overlay.js (`createCallouts`).

## Monté
| Instants | Plan |
| --- | --- |
| 27,60 | coupe invisible : `VIEW.point` et l'état exact rendu par acte2 (BENCHED, `run` 0,1, `half` 1, `pull` 1,05, `heat` 0,6, lumière L_CUT) ; `path` qui part d'un arrêt |
| 27,9 → 30,1 | « Pourquoi ? Ton courant… » : recul et profil (d 5 → 8,5, az −74 → −84) : la broche nickel entière qui entre dans les lèvres laiton de la pince, le point au centre ; deux callouts XL `co.add` : **Pince** (veille, ancre `A.lip`, x 150 y 600) et **Broche** (encre, ancre posée sur la broche gauche près de sa pointe, x 930 y 700, aligné à droite), 27,9 → 30,1 ; `flow` 0 → 1 (le courant dans la broche), `pull` 1,05 → 1,09 (le point tient : l'en-tête dit « Un point »), `melt` → 0,4, `heat` → 0,9 |
| 30,44 → 32,6 | « Donc il saute l'écart en emportant du métal » : `melt` → 1, `pull` → 1,15, `burst` sur « saute », `arc` 1 (seul néon ; `flow` ramené à 0,4), `melt` → 0, `spray` 0,8 jusqu'à « métal » ; caméra d 7 → 6,2, az −76 → −70 |
| 33,24 | « c'est un arc » : punch `arc` (pas d'étiquette : deux au plus, l'en-tête dit « Arc » en signal) |
| 33,72 → 35,4 | « Il s'éteint quand le courant s'annule » : glisse vers `VIEW.pointLow` (sujet sous 800) ; `wave` 0 → 1 ; `flick` 93 → 100 à 5 ms/s : le point de la courbe monte à la crête puis redescend à zéro sur « s'annule » (35,26), `arc` → 0 en 0,08 s, `flow` → 0, `wave` sorti à 35,42 |
| 35,45 → 36,65 | « cent fois par seconde » : **chiffre géant 100** (veille, « Le courant s'annule », compte de 35,45 à 35,70) ; dessous la pince et la broche reculée, le point refroidit (`heat` 0,2) |
| 36,95 | coupe `VIEW.vacXray` : l'aspirateur plein, peint, qui tourne (`room` 0,5, `run` 1, fs 60, `flick` qui reprend : « Courant » respire) |
| 37,86 → 38,36 | « …a un moteur » : la coque passe aux rayons X sur « moteur », le moteur plein dedans ; `path` qui s'approche (d 130 → 96 → 42 → 38, az −34 → −18) |
| 38,88 → 40,7 | « Sa bobine refuse que le courant s'arrête » : `coil` 1 sur « bobine », `chip-bobine` (ancre A.coil, au-dessus du stator), punch `bobine`, `flow` 1 sur « refuse » ; rayons X tenus jusqu'à la coupe d'acte3 |

Rendu à acte3 à 41,03 : `VIEW.coil` (d 38 az −18), `see` 1, `coil` 1, `flow` 1 ; acte3 coupe avec STAGED (tout revient au plein).

## Ce qui a raté et pourquoi
- `principe:Il` attrape le « il » de « Donc il saute » (30,76) : `path` refusait l'ordre des clés → `t.il = s'éteint − 0,16`.
- `principe:cent` tombait à ≈ 35,2 : le chiffre géant entrait sur la courbe (a2, 35,2 et 35,4) → `t.cent = fois − 0,13`. `keyFigure` **compte jusqu'à `at`** (il se pose à `at`) : le compte part à `at − count`.
- La coque qui se refermait sur « s'arrête » (40,5 → 41) mettait la caméra, à d 38 du moteur, derrière un flou opaque (b1, 40,9) : retiré ; le retour au plein est la coupe d'acte3.
- `flow` revient entier quand l'arc s'éteint (prise.js : × (1 − 0,88 arc)) : une tache verte sous le chiffre (a1, 36,0) → `flow` 0 au zéro.
- `chip-pince` / `chip-broche` NON réutilisées : `follow` vaut pour tout le film, le dernier poussé gagne — mes positions auraient déplacé celles d'acte2. D'où les callouts (`co.add`), qui ont en plus un trait vers la pièce.

## Un cran en dessous (dit franchement)
- 31,3 : le `burst` fait une boule blanche qui couvre le tiers du cadre 0,4 s (dessin du décor, pas une image parasite).
- 32,4 → 34,7 : la broche, très claire, occupe toute la moitié basse ; les lèvres de la pince sont coupées au bord gauche ; on lit l'arc, moins la pince.
- 38,15 : le moteur dans la coque de verre ne fait que ≈ 35 % de la largeur (il grossit ensuite) ; 39,3 → 41 : un grand arc de verre (bord de la coque / roue) traverse le bas du cadre.
- Non revus : 33,7 → 34,2 (le glissé vers `pointLow` sous la courbe) et 35,45 → 35,7 (le compte du chiffre après la correction des instants).

## Sons (pour le monteur-son)
- 30,95 le pont explose et l'arc s'allume : c'est sur un mot (« saute ») ; un crépitement d'arc tenu, bus `fx`, 31,1 → 35,26, et les gouttes ponctuées dans le souffle 32,52 → 32,92 (après « métal »).
- 35,26 l'arc s'éteint net (fin de « s'annule ») : la coupure du crépitement, puis un `click` dans le souffle 35,32 → 35,75.
- 36,95 coupe sur l'aspirateur : `hit` dans le souffle 36,6 → 37,06, puis le ronflement `075-aspirateur` (bus `fx`) jusqu'à 41,03.
- 37,9 → 38,4 la coque qui passe aux rayons X : un `swish` doux dans le souffle 38,44 → 38,84.
- 39,0 la bobine s'allume : `click` dans le souffle 39,32 → 39,44.

## À changer ailleurs
- `main.js` (l. 56) : après l'arc, la broche décollée (`pull` 1,15 → 1,22) l'en-tête dit « Branché 0 % » (a2, 35,4 et 36,3) — `else if (w.pull >= PULL.alveole) word = "Coupé";` → `else if (w.pull >= PULL.part) word = "Coupé";` (à vérifier sur l'image 0 et l'acte 1 : l'arc y est allumé, « Arc » passe avant).

## Couverture
Celle d'acte2 (l'éclaté au soleil) ; rien de mieux ici.
