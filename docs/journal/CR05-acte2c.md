# CR05 · acte2c.js — journal (02 LE DÉFAUT : defaut → t7, `toverdict` 88,70 → `toissue` 107,84)

Agent acte, 22/11. Lu : recette-agents, recette-actes, regles-image, CR05-actes (haut + ma section + voisins), CR05-actes-maj, world.js,
main.js, index.html, API direct.js / reconstitution.js (`feutre`) / overlay.js (`co.add`), journaux avion, cockpit, piste, acte2 ;
la forme : `acte2.js` du CR05 (même monde). Planches : `.cache/planches/CR05/acte2c/` (p1 à p4).

## Monté

| plan | repères | image |
| --- | --- | --- |
| A | `toverdict` → `defaut:Mais` | coupe sur la page de procédure seule (`VIEW.page`, d × 1,3, shift −100 : la page ≈ 70 %, la zone haute = le sol sombre, où se lisent les étiquettes) ; 02 LE DÉFAUT ; SUR « prévenait » la note rougit (`culprit` 4), cercle de feutre autour de tout l'encadré ; « Note · fuite possible ? » (rouge) puis « → Procédure fuite », une à la fois en zone haute. `path` lent, 18° d'az. |
| B | `defaut:Mais` → `defaut:Et#2` | le même `path` se resserre sur la page, punch `verdict` « mémoire » (relâché à 94,46) ; **coupe** à `montage` − 0,42 (94,48) sur le bulletin seul (même sol, même dérive vers le bas du sol), lumière sur lui ; SUR « montage » la bande rouge le barre (`cross`, `culprit` 3) ; « Bulletin · pas ouvert ». |
| C | `defaut:Et#2` − 0,14 → `tot7` | coupe la nuit : l'avion d'au-dessus, **arrière-gauche** (`around([-200,-200,-300], 9000, 40, 55)`, pas `VIEW.fuite` az −60 : de là l'aile gauche partait à droite et l'étiquette barrait le cadre) — l'aile gauche à gauche, la vanne au centre, la nacelle droite et sa traînée rouge à droite : le cadre se lit dans le sens du carburant. Vanne rouge (`culprit` 2), `ok` 1 (le carburant des réservoirs vert), SUR « filait » `fuelL` 7 → 1,2 ; cercle sur la vanne ; « Aile gauche », puis « Fuite » (rouge, sur `A.jet`). ≈ 100 % |
| D | `tot7` → `t7:tu` | coupe : derrière et au-dessus, l'avion incliné (`bank` 25) ≈ 50 % en haut à droite ; la ligne de plané ambre (`glide` 1) plonge vers l'île en bas à gauche : « trop haut » se lit sans le son. « Lajes », « Trop haut ». `around([-3000,-4000,0], 22000, 66, 34, { fov: 40, shift: 150 })`, `ahead` 0,2. |
| E | `t7:tu` − 0,07 → `quarante` | coupe : la boucle vue d'en haut (`around([0,0,12000], 128000, 90 − 360·orbit, 85, { fov: 26, shift: 120 })`) — la caméra tourne AVEC le monde (`shot` et `st(orbit)` même durée, même `sine.inOut`) : la mer et l'île restent fixes, l'avion fait son tour complet autour du cercle ambre. |
| F | `quarante` → `t7:Roues` − 0,12 | coupe au ras de la piste (`VIEW.seuil`) : l'avion descend (`alt` 150 → 0), les feux filent (`ahead` 0,05 → −0,05) ; « Lajes » ; `chip-vitesse` ; il touche à `rebondis` − 0,24 (jolt), rebondit SUR « rebondis » (`alt` 80, `pitch` 6) et retombe à 105,90, dans le même plan. |
| G | `t7:Roues` − 0,12 → `toissue` | coupe sur le train gauche, un peu d'au-dessus (el 12, shift −80) : roues bloquées qui glissent ; SUR « bloquées » un peu de fumée ; SUR « lâchent » les pneus s'écrasent en rouge (`tires` 1), punch (relâché à 107,78) ; « Roues bloquées », puis « Pneus » (rouge). |

Rend la main à `toissue` : la dernière étiquette sort à 107,58 + 0,24. État rendu : CIEL nuit, `alt` 0, `ahead` −0,1, `tires` 1,
`gear` 1, `rat` 1, `ok` 1, `runway` 1, `dawn` 0,15, moteurs 0, carburant 0, `xfeed` 1, `culprit` 0 ; caméra ≈ `around([150,-500,530],
1580, −7, 13, { fov: 30, shift: −80 })` (l'acte 3 coupe sur `VIEW.arret` avec son propre état).

## Planches
- p1 (8) : page trop pleine, étiquettes sur le papier clair (illisibles), cercle rouge sur l'encadré rouge ; paire de documents au
  recul sous l'en-tête ; `VIEW.fuite` illisible côté sens ; `VIEW.tour` : l'île cachée derrière l'avion, et `orbit` 0 → 0,08
  l'envoyait hors cadre ; la boucle de dessus (el 56) : l'avion hors de son cercle.
- p2 (8, candidates) : C az 40 retenu, `ok` 1 (le carburant vert se lit) ; D « derrière haut » retenu (ligne de plané + île) ;
  E à el 35 : l'avion flotte loin au-dessus de son cercle → vue d'aplomb, longue focale ; F et G bons.
- p3 (8) : A, C, D bons ; B : le glissement page → bulletin mettait « mémoire » sur le sol vide entre les feuilles → coupe.
- p4 (2) : C en fin de plan, G.
- **Images lues : 26.**

## Un cran en dessous (franchement)
- **E, 99,86 → 101,60** : l'avion ≈ 15 % de la largeur (le cercle doit tenir dans le 9:16) ; l'arc volé ne se distingue pas du
  fantôme à 270 px ; l'île reste sous l'en-tête. Le tour complet se lit, l'avion est petit.
- **C, 96,50 → 98,2** : la baisse de l'aile gauche se lit mal de dessus (la face verte du carburant reste ; seule sa hauteur baisse).
- **A** : une barre sombre (un élément du poste) au bord gauche de la page ; « → Procédure fuite » touche le coin du papier.
- **B** : coupe au lieu du `path` du plan ; le plan du bulletin dure ≈ 1 s. B après correction, F après le recalage du toucher
  (105,02) : pas revus (budget d'images épuisé).
- **G** : les jambes du train montent derrière l'en-tête (le contrôle de contraste passe : 62/62).
- Pas vu de faisceau « code-barres » dans la vue de dos (D) ; la mer s'y lit comme des traînées.

## Couverture proposée
Repère `defaut:filait` (96,50), pose `around([-200, -200, -300], 9000, 40, 55, { fov: 34 })` (el 55), état nuit : `wingcut` 1,
`bodycut` 1, `xfeed` 1, `pumpsR` 0, `fuelL` 7, `fuelR` 4, `crack` 1, `leak` 1, `culprit` 2, `fault` 1, `ok` 1, `engL` 1, `engR` 1 —
les deux ailes ouvertes et leur carburant vert, la vanne rouge au centre, la traînée rouge derrière la nacelle droite (p2 C2, p3 C).

## Sons (pour le `monteur-son`, tous dans des souffles)
- 88,70 : la coupe sur la page, porte de l'acte 02 (coup dans le souffle après « procédure ? », ≈ 89,5).
- 90,34 → 90,8 : la note qui rougit et le feutre qui l'entoure (crissement, souffle ≈ 91,6 entre « possible » et « prends »).
- 94,18 : punch « mémoire » (coup ≈ 94,45, avant « comme » 94,62) ; 94,48 : la coupe sur le bulletin.
- 94,90 → 95,35 : la bande de feutre qui barre le bulletin (souffle ≈ 95,45).
- 95,52 : retour dans la nuit (le vol) ; 96,5 → 98,0 : le carburant qui file (`CR05-fuite-carburant`, souffle ≈ 96,9).
- 98,24 : clac 06:38 (grille) ; 99,86 : coupe sur la boucle, un souffle d'air (≈ 99,8, après « haut ») ; la boucle 99,9 → 101,6.
- 101,66 : clac 06:45 (grille).
- 105,02 : le toucher dur (`CR05-toucher-dur`, dans le souffle après « nœuds ») ; 105,90 : la retombée (souffle après « rebondis »).
- 106,0 → 107,8 : les pneus bloqués (`CR05-pneus-bloques`, souffle ≈ 106,7) ; 107,34 : l'éclatement (souffle ≈ 107,7).

## À changer ailleurs
- `episodes/CR05-air-transat/src/avion.js` l. 884–885 (le carburant des ailes) : la baisse ne se lit que par la hauteur ; pour
  qu'elle se voie de dessus, faire aussi reculer le carburant du saumon vers l'emplanture avec `uFill` (comme la page carburant de
  l'ECAM) ou foncer sa face verte avec `uFill`. Facultatif : le plan C tient sans.

## Retouche du 22/11 (retoucheur, liste fermée de 5)
- **E, la boucle (99,86 → 101,66)** : l'avion ≈ 15 % de dessus → une **chasse de derrière et au-dessus qui garde le cap du monde**
  (`around([0,-4000,0], 26000, AZ0 110 − 360·orbit, 46, { fov 42, shift 70 })`, `shot` et `st(orbit)` même durée, linéaires) : la mer
  et l'île ne tournent pas, elles glissent ; l'avion ≈ 55-65 % vire au-dessus de l'île (visible à droite, hors en-tête, jusqu'à ≈ 100,6),
  l'arc parcouru s'allume sous lui, le reste du cercle en fantôme. **`orbit` 0 → 0,3 seulement** (lacet ≈ 62°/s) : un tour entier en
  1,7 s faisait toupie dans toute vue où l'avion est grand (testé : de dessus, de côté, fixe au monde, chasse fixe à l'avion — p1, p2, p4) ;
  le cercle fantôme dit « complet », la coupe sur 06:45 le ferme. Vérifié p6 à 99,90 / 100,55 / 101,20 / 101,59 / 101,62.
- **C, 96,5** : la baisse du carburant (quelques cm dans l'aile) ne se lit d'aucun angle, même plus bas (p2 el 28 : 7 t et 1,3 t
  identiques) → pose gardée, étiquette coupée en deux : « Aile gauche » (aile → filait), puis « ≈ 5 t / en 18 min » (rouge, filait →
  fuite#3) — faits p. 57, « [O, calcul] » de `docs/faits/CR05-air-transat.md` (05:36 → 05:54, ≈ 18,9 t/h). Vérifié p3 à 97,40.
- **B, le bulletin** : coupe avancée à `verdict` − 0,16 (94,02, avant « mémoire » : « de mémoire, comme au montage », les deux faits
  sans document) → le bulletin tient **1,50 s** (94,02 → 95,52) ; le punch passe de « mémoire » à « montage », avec la bande rouge
  (relâché à 95,16) ; « Bulletin · pas ouvert » dès 94,26. Le `path` de la page finit à 94,00. Vérifié p3 (94,10, 95,10), p5 (93,98 / 94,04).
- **G, le train** : `around(GEAR_AT, 1900, −15, 14, { fov 30, shift −170 })` : l'aile et les jambes sous y 410, les pneus au milieu.
  Vérifié p2 (candidates), p3 (106,95), p6 (107,30).
- **F, le toucher (105,02)** : revu p3 et p6 — roues sur la piste au seuil, « ≈ 200 nœuds » ; rien à changer.
- `check` passe (63/63 contraste ; l'avertissement « canvas au bord » 26 → 130 s n'est pas propre à cet acte).
- Faible encore : l'arc parcouru, en fin de E, passe dans la bande des sous-titres (≈ 1 340-1 480) ; la distinction parcouru / fantôme
  se lit mieux à 100,8-101,2 qu'à 101,6. Le carburant vert reste « plein » à l'image : seule l'étiquette dit la baisse.
- Sons (monteur-son) : la coupe sur le bulletin est désormais à **94,02** (plus 94,48) ; le punch à **94,90** (« montage »), plus 94,18.
- À changer ailleurs : `episodes/CR05-air-transat/src/avion.js` l. 884-885 (inchangé depuis le journal d'origine) — pour que la baisse se
  voie, faire reculer le carburant du saumon vers l'emplanture avec `uFill`, ou foncer sa face verte ; alors l'étiquette « ≈ 5 t » peut rester.
- Planches : `.cache/planches/CR05/retouche-acte2c/` p1 → p6. **Images lues : 6.**
