# CR03 — fin.js (03 DEPUIS → la fin, `todepuis` 121,91 → 148,03)

## Lu
recette-agents, recette-actes, regles-image, CR03-actes-maj (vague 2 comprise), CR03-actes (haut, § acte3 à la couture, § fin, boucle), world.js, plan.js (RUNWAY, RUN, STOP, TRAJ), main.js (appel), index.html (chips, #duel, #next), direct.js (cut, path, punch, chip, loop, commit), blocks.js (duelCall, nextFile), journaux concorde / piste / reservoir / acte1, kit/template/src/fin.js, acte1.js (la loi de l'avion des premières images). Mots minutés : `audio/vo.json` → `takeWords` (décalés de +1,10 s sur depuis/comment, +1,40 s sur abo/boucle par rapport aux repères).

## Monté
- **121,91 coupe** (`todepuis`) : le réservoir tel qu'il a cédé (`BENCHED`), `VIEW.bay` reculé (d 600, shift 250 : le panneau tombé au sol entre dans le cadre) ; `depuis` 0 → 1 en 0,9 s : la lumière blanchit, grille et halo verts, le panneau rouge → vert. Path lent.
- **123,16 coupe dans le réservoir** (« réservoirs ») : le même réservoir intact (`tear bulge dent hit wave` 0, `depuis` 1), `VIEW.cede` bas dans le cadre (shift −130 : l'étiquette tient la zone haute). « Kevlar » 124,26 : `kevlar` 0 → 1, punch, `chip-kevlar` ; sa ligne « de nouveaux pneus » s'allume SUR « pneus » ; le même choc arrive (`hit` au contact sur « pneus », `dent` 1, `wave` 0 → 1, `bulge` 0,2) : la paroi tient.
- **125,90 coupe** (« Et à Roissy ») : la piste vue de haut, `depuis` 0 (dans l'ambiance verte, le lavis se perdait), `fs` 4 200 ; `inspect` 0 → 1 d'« inspections » à « jour » ; `chip-inspect`, `#tick-3` passe au vert SUR « 3 » (punch).
- **129,22 coupe** (`tocta`) : retour au jour, `depuis` 0 — l'avion en feu passé la lamelle (`run` 9 300 → ≈ 10 900, 260 /s), la ligne V1 derrière lui ; la caméra monte derrière lui ; la barre de freinage pousse devant lui et vire au rouge SUR « aucune » (son bout passe le bout de piste à cet instant, calculé) puis file au-delà ; punch « aucune ». `duelCall` (toneA, toneB null) sur ce plan.
- **135,52 coupe** (« Concorde qui revole ») : l'avion propre, `ok` 1, `depuis` 1 (lumière blanche, sol vert), il décolle SUR « revole » et monte (`alt` → ≈ 260) ; caméra en chasse, de l'avant-gauche bas à l'arrière-gauche, sans arrêt jusqu'à `toloop` ; le train rentre après « Abonne-toi » (il ne rentrait pas ce jour-là) ; `nextFile` par-dessus, l'avion sous le panneau.
- **145,96 coupe** (`toloop`) : `FIRST`, l'avion 580 avant sa place de l'image 0, qui roule à 290 /s (la vitesse de l'acte 1) ; caméra sur la même droite (d +29/s, az +2,2/s, el +0,29/s vers `POSE0`, la visée qui court comme `rear()` d'acte1) ; `D.loop({ ease: "none" })` : tout arrive linéairement sur `POSE0` / `FIRST`. `D.commit` ne signale rien (aucun « la dernière image n'est pas la première » dans le journal du check).

## Planches (`.cache/planches/CR03/fin/`, 26 images lues : budget épuisé)
- p1 (8) : réservoir trop haut sous l'étiquette ; barre rouge sans l'avion (visée trop loin devant) ; l'envol trop près (avion coupé).
- p2 (8) : recadrages OK ; **dernière / première côte à côte : même image** (le feu diffère, il dépend du temps ; le libellé « 01 L'HEURE » est allumé à la dernière et pas à la première — c'est `D.loop` → `setAct`, du kit).
- p3 (8) : panneau rouge → vert visible mais petit ; inspection noyée dans le vert de `depuis` → `depuis` 0 sur ce plan ; barre rouge ✓ (forte) ; envol et abo ✓.
- p4 (4) + p5 (2) : inspection en ambre, lumière resserrée : la piste vire au vert lisiblement à « 3 », mais l'image reste plate.

## Pas au niveau (dit franchement)
- **Inspection 125,90 → 129,22** : la piste entière d'en haut, baignée d'ambre ; le lavis vert se lit (bande verte à « 3 »), la camionnette jamais. Un cran en dessous. Piste pour le retoucheur : lavis plus fort dans `piste.js`, ou un plan bas qui suit le front vert.
- **121,91 → 123,16** : le panneau rouge → vert est petit (≈ 25 px à 270) ; le blanchiment se lit mieux que le panneau.
- **`chip-inspect`** tient sur une ligne et touche le bord droit (rogné par TikTok) : voir « À changer ailleurs ».
- Le plan BEA ne garde pas `depuis` 1 (le plan le demandait) : un avion en feu dans la lumière « corrigée » mélangeait les deux temps ; le blanc revient sur « le Concorde qui revole ».

## Sons (pour le monteur-son)
- 121,91 coupe ; 122,0 → 122,9 la lumière qui blanchit (montée claire, souffle après « 2001 »).
- 123,16 coupe ; 124,26 « Kevlar » : la doublure qui se pose (après le mot, ≈ 124,6).
- 124,72 → 125,06 le morceau de pneu qui monte, choc mat SUR la paroi qui tient (souffle après « changent », ≈ 125,6) — pas de déchirure.
- 125,90 coupe ; 126,7 → 128,9 le balayage de l'inspection ; 128,30 la coche verte (après « 3 », ≈ 128,5).
- 129,22 coupe : retour du feu (grondement) ; 130,6 → 131,8 la barre qui file et vire au rouge (souffle après « aucune », ≈ 131,5).
- 135,52 coupe ; ≈ 136,2 l'avion quitte le sol, réacteurs ; 139,6 → 141,0 le train qui rentre (après « Abonne-toi »).
- 145,96 coupe sur le feu ; jusqu'à la fin, le grondement de l'image 0.

## À changer ailleurs
- `episodes/CR03-concorde/index.html`, après la ligne `#chip-kevlar { … }` : `#chip-inspect { white-space: normal; flex-wrap: wrap; max-width: 820px; } #chip-inspect .ticks { flex-basis: 100%; }` (les coches sous le texte : l'étiquette ne touche plus le bord droit).

## Retouche du 13/11 (retoucheur, planches `.cache/planches/CR03/fin-retouche/p1-p4.jpg`, 4 images lues)
- **125,9 → 129,2 inspection noyée dans l'ambre** → le plan vu de très haut (d 11 000 → 14 600) remplacé par un plan bas juste devant la camionnette, regard vers l'est : `inspect` 0,30 → ≈ 0,365 linéaire (la camionnette à 420 /s, déjà en route à la coupe), caméra qui la suit d'un seul `shot` linéaire (offset [-330, 165, 70] → [-300, 155, 95], d ≈ 375, shift −120), lumière `lit` sur elle (fs 260) au lieu de la piste entière (fs 4 200). `depuis` reste 0. Vérifié à 126,0 · 127,467 / 127,5 / 127,533 · 128,9 · 129,18 : la camionnette se lit (≈ 35 px à 270), la piste derrière elle verte jusqu'à l'horizon, devant elle ambre ; trois images consécutives en continuité.
- **121,9 → 123,1 panneau rouge → vert petit** → la coupe d'entrée (`BAY`) inchangée ; la clé de fin du `path` pousse sur le panneau tombé (visée `W("reservoir", [-10, 1, 40])`, d 290, el 12, shift 120). Vérifié à 122,0 / 122,3 (rouge) · 122,6 / 122,7 (vert) · 123,1 (≈ 45 px à 270, le double d'avant).
- **Heurté à 131,1** → la clé `touche` (130,62) du `path` BEA retirée : le virage az 52 → 82 et le recul d 1 000 → 1 700 s'étalent sur 2,1 s (tocta → aucune) au lieu de 0,7 s. Vérifié à 129,6 · 130,2 · 130,7 · 131,1 · 131,5 · 132,0 : progression régulière. À confirmer par `qa` sur le prochain brouillon.
- `npm run check -- CR03` passe. Boucle, `POSE0` / `FIRST`, coupes d'entrée et de sortie inchangées.

## Reprise du 15/11 (fin.js réécrit ; planches `.cache/planches/CR03/fin-reprise/p1–p4.jpg`, 26 images lues : budget épuisé)
Lu : CR03-actes-maj (reprise), CR03-actes (haut, § fin), world.js, main.js, journaux reservoir / concorde / piste (reprise), CR04 fin.js (forme de la fin). Minutage : vrai jusqu'à `comment`, `abo` / `boucle` estimés (`voPartiel`) ; tout est lu sur les repères.

### Monté (un plan par ligne)
- 121,91 `todepuis` : réservoir 5 tel qu'il a cédé (`BENCHED`), bas (aim W[0,58,8], d 400, az −68, el 9 : l'extrados de chant, la cuvette, le panneau au sol) ; `depuis` 0 → 1 en 0,9 s ; path vers az −61 d 370.
- 123,14 (« réservoirs » −0,12) : coupe, le même réservoir intact, bas (`depuisR` d 330 az −36 el 8 shift −140) ; « Kevlar » `kevlar` 0 → 1 + punch + `chip-kevlar` ; « pneus » : `hit` 0 → 1 (le morceau quitte la roue, arrive SUR « pneus »), `dent` 0,7, `wave` 0 → 1, `bulge` 0,2 : la paroi tient. Path az −36 → −58.
- 125,90 (« Et » −0,12) : la camionnette d'inspection de près, vue de derrière (est), basse (d ≈ 125 → 105, az ≈ 78 → 71) : le lavis vert sous l'objectif et autour d'elle, la piste ambre devant vers l'horizon ; `inspect` 0,30 → 0,365 linéaire, lumière fs 70 sur elle ; `chip-inspect`, `#tick-3` vert SUR « 3 » + punch. La camionnette fait ≈ 60 % de la largeur (avant : ≈ 35 px).
- 129,22 `tocta` : le jour, l'avion en feu de trois quarts arrière bas (d 470 → 580, az 66 → 80 : jamais dans le soleil, az 47–65), `run` 9 300 → 260 /s ; la barre de freinage file devant lui et vire au rouge SUR « aucune » (punch), bande rouge jusqu'à l'horizon ; l'avion descend dans le cadre (shift → −120) pour le duel (`duelCall`, toneA/B null).
- 135,42 (« Concorde » −0,14) : l'avion propre, `ok` 1, `depuis` 0 (avec `depuis` 1 le ciel tourne au plat froid), de l'avant-gauche bas (az −65 → −45 → −13, d ≈ 790 → 1100) ; il décolle SUR « revole » (punch léger), profil plein cadre à la fin.
- 138,97 `toabo` : coupe, il monte et s'éloigne, trois quarts arrière un peu dessous (az 70 → 88, d 620 → 700, 50 → 74 sous lui), tuyères allumées sur le ciel chaud ; le train rentre (139,6 → 141,0) ; `nextFile` (fait sur `airbus`, punch).
- 149,26 (« Toi » −0,12) : coupe sur la boucle — « Lui, dix-neuf minutes » reste sur le panneau (l'Airbus). `FIRST`, l'avion 800 avant sa place (290 /s, `pitch` 0 → 2), caméra d +14/s, az −1,2/s, el −0,4/s depuis POSE0 ; `D.loop({ at: cL, rewindAt: cL, ease: "none" })` : tout arrive linéairement sur POSE0 / FIRST.

### Boucle
Dernière (152,0) / première (0) côte à côte (p3) : même image (caméra, avion, feu, fumée, soleil) ; seul le libellé « 01 L'HEURE » est allumé à la dernière (`D.loop` → `setAct`, kit). `npm run check` ne signale pas « la dernière image n'est pas la première ».

### Un cran en dessous (franchement)
- 121,9 → 125,9 réservoir : le sujet est une bande horizontale (la coupe d'aile) avec la roue coupée à gauche et un bas de cadre sombre (grille) ; la coupe 123,14 change peu d'angle (≈ 30°) : on lit surtout le réservoir qui redevient intact. Le panneau vert au sol reste petit.
- 125,9 → 129,2 : le lavis vert sous la camionnette se lit comme une lueur un peu laiteuse au bas du cadre ; la camionnette elle-même est une boîte (décor « générique »).
- 129,2 → 135,4 : le feu vu de trois quarts arrière garde des plages orange franches (le même feu que l'image 0).
- 147,46 → 149,26 : l'en-tête revient à 16:43:13 dès `toloop` (crHud lit ce repère) alors que l'image est encore sur l'abo → voir « À changer ailleurs ».
- Les réservoirs verts (`ok`) ne se voient pas sur l'avion qui revole (intrados jamais face à l'objectif à ces angles).

### Sons (pour le monteur-son)
- 121,91 coupe ; 122,0 → 122,9 la lumière qui blanchit, le rouge qui passe au vert (souffle après « 2001 »).
- 123,14 coupe ; ≈ 124,6 la doublure qui se pose (après « Kevlar ») ; 124,66 → 125,06 le morceau qui monte, choc mat qui ne déchire pas (souffle après « changent », ≈ 125,6).
- 125,90 coupe : moteur de la camionnette qui passe, gyrophare ; 128,45 la coche verte (après « 3 »).
- 129,22 coupe : retour du feu (grondement) ; 130,6 → 131,8 la barre qui file et vire au rouge (souffle après « aucune », ≈ 131,5).
- 135,42 coupe ; ≈ 136,3 l'avion quitte le sol (réacteurs, passage de gauche à droite) ; 138,97 coupe ; 139,6 → 141,0 le train qui rentre ; l'avion qui s'éloigne jusqu'à 149,2.
- 149,26 coupe sur le feu ; jusqu'à la fin, le grondement de l'image 0.

### À changer ailleurs
- `episodes/CR03-concorde/episode.json` → `cues` : `"toloop": "boucle:Toi-0.12"` (au lieu de `"boucle-0.12"`) — la coupe de la boucle tombe sur « Toi » ; l'en-tête (crHud, `loopAt` = toloop), `#hud-remain` (main.js) et le monteur-son se calent alors sur elle. Sans ce changement le film reste juste, l'en-tête revient 1,8 s trop tôt.
- `episodes/CR03-concorde/index.html` (panneau `#next`, comme celui du CR04) : `<div class="panel__h"><span>Prochain compte à rebours · 05</span><span>Classé</span></div>` et `<div id="next-fact"><span>Un Airbus sans carburant plane 19 minutes.</span></div>` (aujourd'hui « · 04 » et « Un train garé démarre tout seul. ») ; le commentaire au-dessus : `<!-- abo : le prochain compte à rebours (CR05, un Airbus sans carburant) ; la voix dit le fait, pas le nom : le titre reste caviardé -->`.

## Retouche du 15/11 (retoucheur, planches `.cache/planches/CR03/fin-retouche2/p1–p2.jpg`, 11 images lues)
- **121,9 → 123,1 coupe d'aile en bande, roue coupée à gauche** → A0 serré sur la section (visée W[-4, 80, 14], d 250 → 235, az −70 → −66, el 14 → 13, shift 0) : la baie remplit la largeur (y ≈ 400 → 1200), le trou et sa lèvre rouge à droite du centre, la roue entièrement hors champ. Vérifié à 122,4. Reste : le bas du cadre (sol) sombre sous la section sur ce plan.
- **123,1 → 125,9 même défaut** → B0 de l'autre côté (visée W[-20, 70, -30], d 330 → 312, az −60 → −55, el 10 → 9, shift 0, deux clés seulement) : la baie en haut (dès y ≈ 560, sous l'étiquette), la roue ENTIÈRE dessous jusqu'au bas du cadre, l'impact entre les deux ; la doublure Kevlar se lit (panneaux clairs). La coupe 123,14 change maintenant de côté (−66 → −60, visée de la roue). Vérifié à 124,0 · 124,8.
- **125,9 → 129,2 camionnette dans un lavis laiteux** → caméra DEVANT la camionnette (ouest), basse, regard vers l'est (`vanCam` [−118, 15, 44] → [−100, 17, 56]) : la cabine, le pare-brise, le gyrophare, les roues ; la piste ambre et ses feux sous l'objectif, le vert seulement derrière elle jusqu'à l'horizon. Vérifié à 126,5 · 128,6. Le lavis lui-même n'est pas touché (piste.js).
- **Heurté 124,7** → le morceau de pneu monte en 0,7 s `power1.in` (au lieu de 0,4 s `power2.in`), toujours au contact SUR « pneus » ; la clé de caméra sur « pneus » (changement de visée + virage) supprimée. À confirmer par `qa` sur le prochain brouillon.
- **Heurté 120,2** → non corrigé ici : 120,2 précède `todepuis` (121,91), c'est le plan roue d'`acte3.js` (« Et ça »).
- `npm run check -- CR03` passe. Coupes d'entrée (`todepuis`) et de sortie (`tocta`), boucle, `POSE0` / `FIRST` inchangées.

### À changer ailleurs
- `episodes/CR03-concorde/src/acte3.js` : le heurté à 120,2 (qa ≈ 10) est dans le dernier `path` de l'acte (clés avant `todepuis − 0.02`, ligne ≈ 124) — à confier au retoucheur d'acte3.
- `episodes/CR03-concorde/src/piste.js`, ligne `const washMat = bandMat(RECON.veille, { fill: 0.09, edge: 0.6, … })` : si le halo vert autour de la camionnette paraît encore laiteux sur le brouillon, `fill: 0.05, edge: 0.4`.
