# CR03 · acte2b.js — journal (t3 → t5, `tot3` 44,38 → `tot6` 71,89)

Agent `acte`, 13/11. Lu : recette-agents, recette-actes, regles-image, CR03-actes-maj, CR03-actes (haut, ma section, acte2/acte3 voisins), world.js, le squelette, index.html (étiquettes), journaux concorde / état, direct.js (`cut`, `path`, `punch`, `jolt`), `feutre`, le `update` de concorde.js (burst, chunk, tear, n, cutaway, fire), CR02 acte2 (idiome).

## Monté
- **A1 `tot3` → `eclate` − 0,45** : coupe sur un téléobjectif (fov 12, d 250) au ras du sol, droit devant le bogie gauche ; le Concorde arrive du fond (`run` en `glide(1,3 ; 0,35)` : lancé, puis ralenti — le film passe au ralenti à partir du contact), pneu 2 rouge sur « pneu » (`culprit` 3), la lamelle cerclée au sol (`feutre` sur `piste.A.strip`) jusqu'à « lamelle » + 0,2, où le pneu est dessus. `path` d 250 → 210, az −92 → −85 (pas plus bas que −92 : vers −96 la caméra passe la ligne d'axe, une grande dalle claire entre dans le cadre à 45,8 s).
- **A2 → `tot4`** : coupe 0,45 s avant « Il éclate » sur `VIEW.pneu` porté avec l'avion (`shift` 210 : le bogie au-dessus des sous-titres) ; `burst` sur « éclate » + punch ; `chunk` 0 → 0,85 de « morceau » à « frappe » (0,85 = le contact dans concorde.js), puis → 1 ; `jolt` 0,7 sur « frappe » ; « dessous » : `culprit` 2, cercle sur `concorde.A.panel`. La caméra remonte avec le morceau (`path`, el −2 → −10,5).
- **B `tot4` → `tot5`** : coupe sur le plan de la première image, plus large (d 1150) ; l'avion roule (`run` 10 300 → 11 800, linéaire), `fire` 0 → 0,85 sur « flammes » + cabré `pitch` 8 + punch ; `n2` 0,7 et `surge` 0,3 ensuite (l'état de la première image) ; jauge sur « fuit », 4 puis 60 sur « soixante » + punch ; la marque 4 plonge et revient une fois sur « quatre » ; `fire` → 1 sur « dix fois » + punch ; la caméra recule le long de la traînée (az 36 → 64, `shift` jusqu'à −150 : sinon le nez passe sous la jauge).
- **C `tot5` → `tot6`** : coupe (la traînée vue de l'arrière → les tuyères à côté, même sens de regard) : les deux moteurs gauches de trois quarts arrière, en dessous (az 46 → 36, d 135 → 112), leurs dards ambre, le feu derrière ; `chip-feu` d'« L'alarme » à « Ton » ; « moteur » : `culprit` 4 + cercle sur un point vide posé à la tuyère du 2 (`noz2`, ajouté au groupe de l'avion) ; « avale » : `surge` 1, `n2` 0,5 (le dard raccourcit) ; « coupe » : `n2` → 0 en 1,5 s (le dard meurt) + punch ; « s'étouffer » : `n1` 1 → 0,35 en `steps(3)`.
- **`cutaway` n'est pas utilisé** : vu sur deux poses (`VIEW.moteurs`, profil dessous), la coupe des nacelles fait des dalles rouges en biais, illisibles à 270 px — ce que dit déjà le journal du décor. Ce qui se lit, c'est le dard du moteur 2 qui s'éteint.

## Rendu à l'acte suivant
`AT.air` avancé : `run` ≈ 15 400, `alt` 70, `pitch` 10, `n1` 0,35, `n2` 0, `culprit` 4, `fault` 1, `fire` 1, `cutaway` 0 (le plan disait 1 : acte2c coupe et repose tout, cutaway 0).

## Planches (`.cache/planches/CR03/acte2b/`)
- p1 (8, essais de poses) : téléobjectif devant le bogie bon ; `VIEW.pneu` fixe ne voit pas l'approche (l'avion hors cadre) ; `VIEW.moteurs` et le profil en coupe illisibles ; le large du feu lisible.
- p2 (8, l'acte A) : dalle claire à 45,8 (ligne d'axe frôlée) → az corrigé ; pneu et éclatement sous les sous-titres → `shift` 210 ; intrados en haut du cadre.
- p3 (8, B et C) : B bon (feu, jauge 60) mais nez sous la jauge à 60–62 s → `shift` négatif ; C (entrées d'air de face) illisible → refait de l'arrière.
- p4 (8, poses moteurs + vérifs) : l'arrière lit les dards ; la traînée de feu fait une large bande rose en haut du cadre (≈ 420–700 px) quand la caméra est à el −10.
- **32 images lues : budget de 26 dépassé** (j'ai compté une planche pour une image au début). Les derniers réglages n'ont pas été revus.

## Pas revu à l'image (à vérifier en relecture)
- A2, 50,6 → 51,8 : `shift` passé de +90 à −150 pour descendre l'intrados rouge sous l'en-tête (il montait dans 340–660 px) ; le bas du bogie descend alors sous 1 500.
- C entier dans sa pose finale (el −6 au lieu de −10, `shift` −60, cercle sur la tuyère) : la bande rose de la traînée en haut du cadre, la place du cercle, et que le dard du 2 s'éteint bien à 270 px.
- A1 après la correction d'az (−92 → −85) : plus de dalle claire attendue, non revu.

## Sons (pour le monteur-son ; aucun son écrit)
- 44,38 coupe + grondement de roulement qui monte jusqu'au contact (47,70).
- 47,70 le pneu sur la lamelle (petit claquement) ; 48,42 l'éclatement (`CR03-pneu`), dans le souffle après « éclate » (≈ 48,98).
- 50,58 l'impact du morceau sous l'aile (`CR03-debris`), la caméra encaisse ; dans le souffle après « l'aile » (≈ 51,3).
- 54,26 le feu qui prend (`CR03-feu`, une bouffée), après « flammes » (≈ 54,9).
- 56,02 → 56,74 l'aiguille qui file (un tic qui accélère, ou rien).
- 63,49 l'alarme feu (`CR03-alarme`), dans le souffle après « L'alarme feu ».
- 68,82 → 70,3 le moteur 2 qui ralentit jusqu'à l'arrêt ; 70,78 le moteur 1 qui hoquette en trois à-coups (≈ 0,3 s).

## À changer ailleurs
- `docs/CR03-actes.md`, § acte2b, ligne `t5:Le` : le repère `t5:Le` attrape « le » de « on le coupe » (68,66) ; c'est `t5:Le#2` (69,38). Corrigé dans mon fichier.
- `docs/CR03-actes.md`, couture d'acte2b : `cutaway 0` (et non 1).

## Retouche du 13/11 (agent `retoucheur`)
- **48,4 « ILÉCLATE »** → pas le `D.punch` (il ne touche que l'objectif) : c'est le `hit` des sous-titres (`D.captionStyle({ hit: 0.25 })`, acte1.js:55). Le mot marqué `*éclate*` naît à l'échelle 1,25 autour de son centre (kit/lib/overlay.js:161) et mange l'espace avant « IL » pendant ≈ 0,2 s. Rien à corriger dans acte2b → « À changer ailleurs ».
- **49,9 heurté (13,0)** → la bascule bogie → intrados (cible +7 unités ET `shift` 210 → −150 en 1,7 s : ≈ 700 px de glissement) devient une **coupe à `morceau` − 0,12 (49,10)**, même côté (az −122 → −126), sur l'intrados ; puis poussée lente jusqu'à « frappe » (les poses de `frappe` et `tot4` inchangées). Vérifié à 49,07 / 49,14 (une image de part et d'autre de la coupe) et 50,62 (le morceau touche l'intrados, sous l'en-tête).
- **62–71 nappe rose** → cause : la traînée de feu reste horizontale dans le monde alors que l'avion cabre à 10°, elle passe ≈ 20 unités au-dessus des tuyères et venait vers l'objectif (vue arrière, az 46 → 36) ; floutée par le `dof`. Plan C refait de l'avant-côté, en dessous : az −14 → −19, el −11 → −12, `shift` 100, `dof` 0 (d et cibles inchangés). Le feu est un coin net qui s'éloigne derrière / à droite des nacelles, les deux dards séparés. Essais à 66,5 (az 40 haut, profil az 12, avant-côté az −18) ; vérifié à 62,6 et 70,9. **Reste** : un léger voile rose sous l'en-tête (≈ 420–560 px), au lieu de 440–1 050.
- Couture inchangée : aucun nombre d'état touché ; à `tot6` toujours n1 0,35, n2 0, fire 1, culprit 4.
- Images lues : 12 (planches `.cache/planches/CR03/acte2b-retouche/` : avant 4, essais 6, après 2). `check` passe.

### À changer ailleurs
- `kit/lib/overlay.js`, ligne 150 (`line.append(span, " ")`) : réserver la place du coup sur un mot marqué — `if (hit && w.a) span.style.margin = \`0 ${(hit * 0.5).toFixed(2)}em\`;` avant l'append — sinon tout mot long marqué après un mot court se colle à lui pendant le coup. À défaut, pour ce dossier seul : `episodes/CR03-concorde/src/acte1.js:55` `D.captionStyle({ hit: 0.25 })` → `{ hit: 0.12 }`.
- À vérifier sur le prochain brouillon (relecture à 270 px) : le dard du moteur 2 (le plus bas, plus loin) encore visible, court, à 70,9 alors que n2 = 0 — déjà le cas avant la retouche (décor `concorde.js`, pas acte2b).

## Reprise du 15/11 (agent `acte`, consigne : sujet grand comme la locomotive du CR04, aucun plan vide)
Lu : CR03-actes-maj (reprise), ma section, world.js (POSE0 neuf, VIEW.bas/arriere), journaux concorde / piste / état (reprise), concorde.js (`chunk` : 0,85 = le contact ; aubes : 9 rad/s à plein régime, 18 aubes → stroboscope : jamais d'entrée d'air en gros plan à n ≈ 1).
**Le minutage a changé** (script réécrit, voix pas encore reprise : film estimé à 205 s) : `tot3` 61,72 → `tot6` 100,73 (39 s au lieu de 27,5). Tout est lu sur les repères, rien en dur.

### Monté (un plan par ligne)
- A1 `tot3` → `eclate` − 0,45 : inchangé (téléobjectif au ras du sol devant le bogie, l'avion arrive, pneu 2 rouge sur « pneu », lamelle cerclée). La jambe remplit le cadre.
- A2 → `tot4` : le bogie éclate SUR « éclate » ; **plus de coupe** vers l'intrados : un seul `path` qui monte avec le morceau (shift 210 → 190 → 50, d 80 → 77 → 84, az −118 → −135) ; choc SUR « frappe » + `jolt` ; panneau cerclé sur « dessous » (y ≈ 540, sous l'en-tête).
- B1 `tot4` → « Ton » − 0,12 : la famille de POSE0, plus près (d 420 → 390, az 52 → 43, el 3 → 4,5) : l'avion de trois quarts arrière sur toute la largeur, tuyères et dards ; le feu prend SUR « flammes ».
- B2 → « Là » − 0,12 : coupe sous l'aile (d 300 az 60 el 1 sur [20, 8, 0] → d 258 az 72) : l'aile, la source du feu, la jauge 4 → 60 SUR « soixante », la marque 4 qui plonge sur « quatre ». Le disque de soleil n'y est plus visible.
- B3 → `tot5` : trois quarts arrière plus haut (d 420 → 460, az 30 → 23, el 8 → 7, visée [80→100, 18, 5]) : l'aile et le feu sur sa longueur, qui gonfle SUR « dix fois ».
- C `tot5` → `tot6` : une seule approche, de toute l'aile vue de dessous-avant (d 400, az −38, el −14) jusqu'aux deux nacelles SUR « moteur » (d 175) ; moteur 2 rouge et cerclé ; « avale » `surge` 1 ; « coupe » `n2` → 0 ; « s'étouffer » `n1` → 0,35 en trois à-coups ; orbite lente az −29 → −35.

### Rendu à l'acte suivant
Inchangé : run ≈ 15 400, alt 70, pitch 10, n1 0,35, n2 0, culprit 4, fault 1, fire 1, cutaway 0 (acte2c coupe et repose tout).

### Un cran en dessous (franchement)
- **C, 96,5 → 100,7** : le feu, au-dessus et derrière les nacelles, remplit le haut du cadre (≈ 470–800 px) d'une nappe orange (langues lisibles, pas rose, mais grande, juste sous l'en-tête). Reculer az de −29 à −35 et viser x 96 ne l'a pas réduit. Piste pour le retoucheur : `el` −11 → −6 sur les trois dernières clés (le feu vu plus par la tranche), ou `fire` 1 → 0,85 de « coupe » à `tot6`.
- B3 (84,9 → 87,4) : lisible (aile, feu, jauge) mais l'avion reste coupé à gauche ; le moins fort des plans de B.
- A1 non revu après la reprise de l'avion (vu à 64,5 sur la planche d'essai : bon).

### Planches (`.cache/planches/CR03/acte2b-reprise/`) — 26 images lues
p1 (8 essais de poses), p2 (8 instants de l'acte), p3 (8, après corrections), p4 (2, B3 et fin de C).

### Sons (pour le monteur-son ; aucun son écrit) — instants estimés
- 61,72 coupe, grondement de roulement qui monte jusqu'au contact (66,28).
- 66,3 pneu sur la lamelle ; 67,38 l'éclatement (`CR03-pneu`) dans le souffle après « éclate ».
- 70,47 impact du morceau sous l'aile (`CR03-debris`), la caméra encaisse ; dans le souffle après « frappe le dessous de l'aile » (≈ 72,2).
- 76,08 le feu qui prend (`CR03-feu`, une bouffée) après « flammes ».
- 77,7 et 84,9 deux coupes (B2, B3) ; 79,0 → 79,7 l'aiguille qui file.
- 89,07 l'alarme feu (`CR03-alarme`) après « L'alarme feu ».
- 96,5 → 98 le moteur 2 qui ralentit jusqu'à l'arrêt ; 99,0 le moteur 1 en trois à-coups (≈ 0,3 s).

### À changer ailleurs
- Rien de neuf. (Toujours en suspens du 13/11 : `kit/lib/overlay.js` l. 150, la place du coup sur un mot marqué.)

## Retouche du 15/11 (agent `retoucheur`, reprise 3, passe « cadre plein », barre CR04)
- **45,3 (A1) bas sombre, train étroit** → le téléobjectif garde la même distance mais le **zoom suit l'approche** : `fov` calculé à chaque clé pour cadrer ≈ 52 unités de haut au train (`fovA`, de ≈ 5,4° à `tot3` à ≈ 12,5° à la coupe), deux clés ajoutées (mi-chemin, `lamelle`), `shift` 0 → −130. Le bogie, la jambe et l'aile remplissent la largeur dès 44,5 s, roues ≈ 1 200 px, lamelle cerclée ≈ 1 280. Vérifié à 44,5 · 45,3 · 46,4 · 47,7 · 47,94.
- **57–60,5 (B2) moitié basse vide** → plus près (d 300 → 270 … 236) et plus bas (`shift` 0 → −320) : l'aile et le feu remplissent 800–1 500 px, la jauge garde le haut. Vérifié à 57 · 58,5 · 59,8.
- **60,5–62,3 (B3) delta mince sur fond sombre** → plus haut et plus près (el 8 → 19/18, d 420/460 → 270/295, `shift` 40 → −260) : le delta vu par son plan remplit le bas, le feu sur sa longueur. Vérifié à 60,6 · 61,2 · 61,8 · 62,25.
- Coupes inchangées (instants et nombres d'état) ; vérifiées à ± 1/30 s : 47,94/48,00 · 55,23/55,29 · 60,43/60,49 · 62,27/62,33, nettes. Couture `tot6` intacte (C non touché). `check` passe.
- **Reste** : à 55,3–56 (début de B2, avant « fuit »), le haut est un ciel ambre avec le disque de soleil et une bande sombre sous l'aile (≈ 1 150–1 600) jusqu'à ce que la caméra s'approche — hors liste, à revoir sur le brouillon. Le cercle de la lamelle frôle les sous-titres à 45–46 s.
- Images lues : 5 (`.cache/planches/CR03/reprise/b4/acte2b/` avant, apres1, apres2, coupes ; CR04 relecture p2).
