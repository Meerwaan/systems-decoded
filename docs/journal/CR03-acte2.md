# CR03 · acte2.js — journal de l'acte (`toreservoir` 21,18 → `tot3` 44,38)

Agent `acte`, 13/11. Lu : recette-agents, recette-actes, regles-image, recette-compte-a-rebours, CR03-actes-maj puis CR03-actes (haut + ma section + coutures), world.js, main.js, plan.js (têtes), API direct.js / reconstitution.js (`feutre`), journaux concorde / piste / architecte / état, acte2.js du CR02 (forme). Mots : `audio/vo.json` → `takeWords`, repères `episode.json` → `cues`.

## Ce qui est monté (trois lieux, chacun UNE coupe + UN `D.path` lancé)
- **A · `toreservoir` → `tot1`** — coupe (l'avion vu d'en haut → vu d'en dessous) : l'avion en l'air (`DESS` = run 16 000, **alt 1 400** — à 420 la caméra d'en dessous passait sous le sol —, pitch 6), delta vu d'en dessous (`el` −55, d 1 200 : l'avion entier, ≈ 75 % de la largeur). Orbite lente ; « ailes » `ok` 1 (réservoirs verts) ; « roues » cercle `feutre-a2-tank5` sur `concorde.A.tank5` ; « Six » la plongée vers le 5 (az 20 → −67, d 1 050 → 120, la lumière se resserre fs 200 → 70) ; « percé » `culprit` 2 `fault` 1 + `leak` 0,08 (le filet), punch ; « pire » la jauge, l'aiguille à 4 sur `quatre1`, punch ; « seconde » la marque ; « Retiens » la caméra continue de serrer ; jauge éteinte à `tot1` − 0,12.
- **B · `tot1` → `tot2`** — coupe (l'avion d'en dessous → l'avion au seuil, trois quarts arrière gauche, `side` 90 pour sortir les tuyères droites de la colonne des boutons) : « Top » `n1…n4` 0,3 → 1 (les quatre tuyères s'allument), punch, `run` 0 → 600 (`power1.in`) ; `chip-bord` ; « Sur la piste » la course : la caméra monte (d 2 400, el 20) en visant la lamelle 8 300 plus loin, puis plonge dessus (d 17 sur « lamelle », az 70 : de derrière, la lamelle en travers) ; « titane » rouge + cercle `feutre-a2-strip`, punch ; « 43 » → « centimètres » `ruler` 0 → 1.
- **C · `tot2` → `tot3`** — coupe (la lamelle au sol → la ligne au sol) : **écart voulu avec la table** — la barre de freinage est là dès la coupe (`stop` 1, verte : elle finit avant le bout) et la caméra roule avec l'avion, de derrière à gauche ; le train avant sur la ligne SUR « V1 » et, par construction (`plan.js` STOP), le bout de la barre passe le bout de la piste au même instant : **elle vire au rouge d'elle-même sur le mot**, comme au principe ; punch « V1 » ; « non-retour » la caméra monte derrière lui, la barre rouge jusqu'au bout de la piste. (La table disait `stop` 0 → 1 sur « non-retour » : la barre aurait poussé verte puis viré rouge en 0,4 s, un vert de passage.)

## Planches (`.cache/planches/CR03/acte2/`, a–d) — 30 images lues pour 26 : budget dépassé, dit franchement
- a (8) : A première version — l'avion coupé au bord droit, presque de chant ; le gros plan dominé par le train. → alt 1 400, el −55, plongée vers l'avant du réservoir.
- b (8) : A refait — l'avion entier vu d'en dessous, réservoirs verts lisibles, cercle autour du 5 près des roues ; « percé » : le 5 rouge en haut, le train dessous, un filet clair (fin à 270 px). B « Top » de profil avant : tuyères hors cadre → refait. La course : un flou de traits de piste (1,3 s) ; la lamelle à 37,69 et la règle rouge cerclée à 39,44 : nettes.
- c (8) : B trois quarts arrière : mieux mais l'avion débordait à droite ; C première version (caméra en avant de la ligne) : à « non-retour » la barre rouge était DERRIÈRE la caméra. → refait de derrière.
- d (6) : « Top » et « 109 » : l'avion entier de trois quarts arrière, les quatre tuyères allumées (≈ 75 %) ; C de derrière : barre verte + ligne V1 à la coupe, **mais l'avion n'entrait qu'à « V1 »** (2,5 s de lignes seules) ; à V1 le nez et le train avant sur la ligne, barre rouge : lisible ; à « non-retour » barres rouges sans l'avion. → la caméra suit désormais l'avion dès la coupe et vise l'avion (et non 300 devant) à « non-retour ». **Cette dernière version de C et le `side` 90 de B ne sont pas vérifiés à l'image** (budget épuisé).

## Plans un cran en dessous
- `reservoir:percé` → `retiens` (27 → 30 s) : le filet de 1979 est un trait fin clair, lisible en plein écran, fragile à 270 px ; le train gauche prend beaucoup de place.
- `t1:Sur` + 0,3 → + 1,3 : la course est un flou de traits de piste (vitesse lisible, sujet absent pendant ≈ 1 s) ; surveiller le scintillement des bandes au `qa`.
- C entier (`tot2` → `tot3`) : refait sans planche — à tirer en relecture (40,0 · 41,5 · 42,55 · 44,0).

## Sons (pour le monteur-son ; je n'en écris aucun)
- 21,18 coupe vers le dessous (souffle avant « Et ») ; « ailes » → les réservoirs s'allument (petit `click` dans le souffle après « roues », 23,44–23,60).
- « percé » 26,86 : une goutte / fuite fine (`CR03-fuite`) dans le souffle 26,88–26,99.
- « quatre » 28,32 : l'aiguille qui monte (tic) ; « seconde » : la marque 4 qui s'allume.
- « Top » 32,10 : les quatre réacteurs en post-combustion (montée de grondement après « Top », 32,00–32,12 est court : la monter sous « tu mets les gaz » en fond, pas en attaque).
- La course 34,9 → 37,5 : un `swish` long (plongée) dans le souffle avant « lamelle » ; « titane » 38,06 : le cercle de feutre.
- « V1 » 42,50 : la barre qui vire au rouge (un `hit` dans le souffle 42,56–42,67, avant « Le point »).

## Couture rendue à l'acte 2b
Piste, `run` ≈ 6 700 (roule ≈ 270/s), `v1` 1, `stop` 1 (rouge), `ruler` 1, `culprit` 0, `fault` 0, `n1…n4` 1, `gear` 1, `ok` 0, `mark` 1 (jauge cachée, `gauge` 0).

## Couverture proposée
Repère `t1:centimètres+0.4` ; pose `{ tx: STRIP.at[0], ty: 0.4, tz: STRIP.at[2], d: 20, az: 58, el: 28, fov: 30, shift: 40 }` ; état piste, `culprit` 1, `fault` 1, `ruler` 1, lumière `lit([STRIP.at[0], 0.4, STRIP.at[2]], 22)` — la lamelle rouge qui luit, sa règle, sur l'ambre (vue à 39,44 s). (Le dossier a déjà `cover` sur le réservoir, `defaut$` : à départager sur la planche de couverture.)

## À changer ailleurs
- Rien d'obligatoire. `docs/CR03-actes.md` § acte2, ligne `tot2` : « `stop` 1 dès la coupe (verte), elle vire au rouge d'elle-même SUR « V1 » » au lieu de « `stop` 0 … `stop` 1 sur non-retour » (fait ici).

`npm run check -- CR03` : passe (0 erreur ; ⚠ canvas au bord et ℹ `#hud-tag` à 91,44 s, hors de mon acte).

## Retouche du 13/11 (agent `retoucheur`, sur le brouillon `renders/CR03-concorde-draft.mp4`)
- **13 images parasites 37,63 → 38,97 et 39,5** (B, pas C : la lamelle) — la plongée d 2 400 → 17 se posait sur la lamelle vue rasante (el 24) : le fond de piste lointain, flou, changeait de forme d'une image à l'autre. → plus de montée-plongée : **coupe à `t1:Sur` − 0,1** sur la lamelle vue d'en haut (az 74, **el 52**, d 34, `dof` 0 : aucune piste lointaine dans le cadre), poussée lente d 34 → 22 sur « lamelle » → 20. Lumière posée par la coupe (rayon 60), resserrée à 22 sur « lamelle ». **Vérifié** à 38,20 · 38,233 · 38,267 (trois images consécutives continues, fond lisse).
- **Heurtés 35,1 · 37,8 · 39,7** — 35,1 et 37,8 étaient la montée puis l'arrivée de la plongée : remplacées par la coupe et la poussée. 39,7 : la caméra est quasi fixe, le feutre se retire à 39,75. **Vérifié** sur images consécutives 35,067/35,1 · 37,767/37,8/37,833 · 39,667/39,7/39,733 : continues. `npm run camera` : 34 → 39 s entre 6 et 31 °/s.
- **Plage lente 21,5 → 24** — **coupe sur « ailes »** (− 0,1) vers l'aile gauche (`WING` : d 660, az 18, el −50, `side` 70), les réservoirs s'allument sur la coupe, puis l'avancée vers le réservoir 5. `camera` : 21 → 23 s à 10–13 °/s. **Vérifié** à 22,7 · 24,6.
- **27 → 30 : un sujet** — la caméra ne serre plus (d 270 → 236 au lieu de 185 → 120), les réservoirs verts s'éteignent sur « percé » (`ok` 0), le réservoir 5 rouge et son filet passent sous la jauge (`shift` −130). **Vérifié** à 28,0 · 29,9.
- Au passage : le `run` de B ne court plus jusqu'à `tot3` (il chevauchait le `run` posé par la coupe de C) ; il s'arrête à `tot2`. Couture rendue à l'acte 2b inchangée (posée par C).
- Images lues : 4 planches (12 retouche max). `npm run check -- CR03` : passe.
- Reste à voir au prochain brouillon (`qa`) : 34,8 → 39,9 (la lamelle) ; à 22,6 l'extrémité de l'aile frôle le bord droit.

## Retouche du 13/11, deuxième passe (agent `retoucheur`, brouillon 2)
- **23 images parasites 36,37 → 38,47 (l'aplat ambre qui change de luminosité)** — cause : le tween `fs` 60 → 22 (`t.sur` → `t.lamelle`). Le halo du sol de la reconstitution (`floorPool`) est à y = 0,001125 · `fs` : il traversait l'asphalte (0,03) vers `fs` ≈ 27, d'où l'alternance clair / sombre. → **une seule lumière pour tout le plan, posée par la coupe : `lit(lamelle, 45)`**, le tween supprimé (halo à 0,05 : au-dessus de l'asphalte, sous la peinture 0,08). **Vérifié** à 35,0 · 37,567 · 37,600 · 37,633 · 38,467 · 38,5 : même luminosité, images consécutives continues.
- **La lamelle minuscule** → coupe à d 16 (az 72, el 48), poussée lente 14,6 sur « lamelle » → 14 → 13,8 : la lamelle fait ≈ 48 % de la largeur ; la règle et ses graduations se lisent (essai à 39,3). **La peinture de piste n'entre pas** : la lamelle est sur la trace du pneu 2 (`STRIP` z 17,5), à 17,5 unités de l'axe, dans un vide entre deux tirets ; à 50 % de largeur le cadre fait ≈ 4 unités, et de loin (d 40 à 50, quatre essais) l'axe ne se lit pas non plus sur l'aplat ambre.
- **Heurté 42,5** (« V1 ») — la caméra passait de d 380 à 1 000 entre « V1 » et « non-retour » (≈ 1,1 s) puis ralentissait : recul réparti jusqu'à `tot3` (d 760 sur « non-retour », 1 400 à `tot3`, inchangé). Couture à l'acte 2b inchangée. **Vérifié** à 42,467 / 42,5 : continu. Non mesuré au `qa` (brouillon à refaire).
- Heurté 38,5 : plus de variation de lumière à cet instant ; reste le `punch` de « titane » (38,06) et le feutre — à relire au `qa`.
- Images lues : 3 planches. À changer ailleurs : pour la peinture autour de la lamelle, `plan.js` `STRIP.at` → placer la lamelle à côté d'un tiret de l'axe (z ≈ 4 à 6, x entre −8 905 et −8 755), ce qui déplace aussi la trace du pneu 2 : décision de l'orchestrateur, pas de cette retouche.

## Reprise du 15/11 (agent `acte`, fichier réécrit en entier ; planches `.cache/planches/CR03/acte2r/` r1 à r4)

Consigne : sujet GRAND (barre : la locomotive du CR04), aucun plan vide ocre ou noir, aucun fond plat ; ne pas refaire la lamelle vue de haut sur l'aplat ambre (images parasites 36–39 s). Lu : CR03-actes-maj, CR03-actes (haut + ma section), world.js, journaux concorde / piste / réservoir (reprise), API direct.js.

**Attention, minutage** : `episode.json` (abo, boucle) a changé de texte → `audio/vo.json` ne correspond plus → TOUT le film tourne sur le minutage ESTIMÉ (205 s ; `toreservoir` 28,69 au lieu de 21,18). Mon acte n'écrit que des repères : il se recalera seul sur la vraie voix. Les secondes de mes planches et de `camera` sont des secondes estimées.

### Ce qui est monté (trois lieux, une coupe + un `D.path` chacun)
- **A · `toreservoir` → `tot1`** — fini l'avion en l'air vu d'en dessous sur ciel noir (r1 a). L'avion **au seuil, au sol** (`run` 0 : son repère local = le monde), la caméra à hauteur des roues, à gauche, sous l'aile : le fuselage en haut du cadre, l'intrados en travers, le bogie gauche en premier plan, la lueur ambre de l'horizon derrière. Orbite continue az 4 → 47, d 140 → 78, el −5 → −9 (caméra toujours ≥ 2,6 au-dessus du sol). « ailes » `ok` 1 (les baies vertes à travers l'intrados) ; « roues » cercle sur `concorde.A.tank5` ; « Six » `chip-six` ; « percé » le 5 rouge, `ok` 0, `leak` 0,08 (le filet blanc jusqu'au sol, bien lisible de près), punch ; « pire » la jauge, « 4 » l'aiguille, punch, « seconde » la marque. Lumière `fs` 130 constante (aucune flaque qui saute).
- **B · `tot1` → `tot2`** — coupe sur le même avion, derrière lui, bas (az 81 → 64, d 320 → 330) : la dérive, le delta, les quatre tuyères ; « Top » `n` 0,3 → 1, punch, `run` 0 → 600 (`power1.in`), la caméra le suit. **« Sur » − 0,1 : coupe sur la lamelle au ras du bitume**, de côté (az −87 → −68, el 6 → 7, d 13 → 10,6, `shift` −150 : l'horizon, sa lueur et la ligne de bord dans le cadre, le Concorde au bout de la piste en point lumineux). **`fs` 12 tout le plan** : la flaque du sol est sous l'asphalte (y = 0,001125 · fs < 0,03), plus d'aplat ambre ; la lamelle claire sur le bitume sombre (≈ 55 % de la largeur). « titane » rouge + cercle + punch ; « 43 » → « centimètres » la règle.
- **C · `tot2` → `tot3`** — coupe sur le train avant, devant lui et bas à gauche, la caméra roule avec lui (clés toutes les ≈ 1,3 s sur `on(runC(t), …)`) : le fuselage en haut sur toute la largeur, la jambe de train avant, la ligne V1 lumineuse ; le train avant sur la ligne SUR « V1 » (`run` 6 200), la barre vire au rouge d'elle-même, punch ; « non-retour » la caméra monte un peu et recule (el 14, d 260). `fs` 60 constant.

### Planches (26 images lues sur 26)
- r1 (8) : candidates. Avion en l'air vu d'en dessous = ciel noir (rejeté) ; sous l'aile au sol = riche (gardé) ; tuyères de derrière = bon ; lamelle `fs` 45 = aplat jaune (rejeté) ; V1 de devant = grand.
- r2 (8) : l'acte monté. « percé » et « seconde » : le 5 rouge, le filet, le bogie, la jauge — bons. « Top » : quatre tuyères allumées, dérive, ciel ambre — bon. Lamelle avec `fs` 400 : aplat jaune → refait. « Et » / « roues » : intrados vu trop à plat (baies vertes = un trait) → caméra plus basse et plus près.
- r3 (8) : sous l'aile d 140 el −5 et d 110 el −7 (les baies vertes lisibles) ; lamelle `fs` 12 / 20 / 400 : 12 sans aplat ; V1 `fs` 120 / 60.
- r4 (2) : lamelle grise à `lamelle1` + 0,3 (éclairée, sur bitume sombre) ; « non-retour » (fuselage, train avant passé, barre rouge).
- Non revus à l'image après retouche : les az élargis de A (4 → 47), de B (81 → 64) et de la lamelle (−87 → −68) — `npm run camera` : plus aucune plage fixe dans l'acte.

### Plans un cran en dessous
- `t1:Sur` → `tot2` (la lamelle) : lisible et propre, mais sobre — une barre claire sur un bitume sombre ; le grain de l'asphalte ne se lit pas à 270 px ; le Concorde au loin n'est qu'un point. Caméra lente (≈ 4 °/s).
- `t2:non` → `tot3` : la barre rouge couvre la moitié basse du cadre en une nappe rouge-orange (c'est le sens : la piste devant lui est perdue, mais c'est un aplat).
- `toreservoir` → `reservoir:ailes` : la moitié basse est du sol sombre sous l'avion ; les baies vertes sont une bande, pas des cellules.
- C roule à 270 / s au ras du sol : surveiller au `qa` le défilement du balisage (images parasites possibles 40–44 s réelles).

### Sons (pour le monteur-son)
- `toreservoir` : la coupe sous l'aile (souffle avant « Et »). « ailes » → les baies s'allument (`click` dans le souffle après « roues »). « percé » : la goutte (`CR03-fuite`) dans le souffle qui suit. `quatre1` : l'aiguille ; « seconde » : la marque.
- `top` : les quatre post-combustions s'allument (grondement qui monte après « Top »). « Sur » : coupe sèche sur la lamelle. « titane » : le cercle (`hit` dans le souffle). « 43 → centimètres » : la règle qui se déroule.
- `tot2` : le roulement (avion qui passe près). « V1 » : la barre vire au rouge (`hit` dans le souffle avant « Le point »).

### Couture rendue à l'acte 2b
Piste, `run` ≈ 6 710 (≈ 270 / s), `v1` 1, `stop` 1, `ruler` 1, `culprit` 0, `fault` 0, `n1…n4` 1, `gear` 1, `ok` 0, `mark` 1 (jauge cachée), `fs` 60.

### Couverture
Rien dans mon acte ne tient à `el` ≥ 28 (tout se joue au ras du sol). Proposition : garder `cover` sur le réservoir — `VIEW.couverture` avec `el` 28, état `hit dent wave bulge` 1, `tear` 0,55, `gush` 1, `culprit` 2, `fault` 1, `kero` 1 (repère `defaut$`) — non tirée par moi.

### À changer ailleurs
- `audio/vo.json` / la voix : `abo` et `boucle` réécrits dans `episode.json` → le film entier est en minutage estimé tant que la voix n'est pas réenregistrée (ou `abo`/`boucle` repris seuls avec `--retake`).

## Retouche du 15/11 (agent `retoucheur`, minutage réel `voPartiel` ; planches `.cache/planches/CR03/acte2-retouche/` p1 à p3)
- **22,5–25 s, plage lente** → A : vraie poussée sous l'aile sur « roues » (nouvelle clé `t.roues` : cible sur le réservoir 5, d 108 → 84, az 16 → 26), puis d 76 → 60 et az 33 → 54 jusqu'à `tot1` (A0 et la coupe intactes). Vérifié à 22,8 / 23,8 / 24,9 : la roue et le bogie viennent au premier plan, la vue change à chaque mot.
- **≈ 36 s, lamelle petite** → longue focale : fov 10, d 27 → 25,5, az −90,6 → −89,6 (dans l'axe : le Concorde reste dans le cadre), el 3 → 3,2, cible sur la lamelle (ty 0,08), `shift` −200. La lamelle ≈ 80 % de la largeur à y ≈ 1 160 (biseau et cintrage lisibles), la piste tassée derrière jusqu'à l'horizon, le Concorde de face sur l'horizon qui grandit (`run` 600 + 720/s au lieu de 430/s : ≈ 2,5 → 1,4 km). Cercle `feutre-a2-strip` 560 × 260 → 920 × 220. Vérifié à 35,4 / 36 / 37,6 / 39,6 (avec `shift` −120 ; −200 ensuite = même image descendue de 80 px, pour sortir le Concorde du compte à rebours du HUD).
- **40–43 s, nappe verte puis rouge** → C : `stop` 0 à la coupe `tot2` (la barre d'arrêt, 120 de large, `fill` 0,2, faisait l'aplat vue d'aussi bas) ; reste la ligne V1 ambre, nette, qui passe sous le train avant sur « V1 ». Vérifié à 40,6 / 42,6 / 43,8. La couture vers 2b ne change pas (sa coupe pose `stop` 0).
- Encore à voir au brouillon : le sol entre la lamelle et l'horizon reste uni (aucun marquage lisible à cette focale) ; la lueur ambre du sol en bas à droite à 43,8 (le `fs` 60, pas la barre).
- 13 vignettes lues (budget 12 : une de trop).

## Retouche du 15/11 — passe « cadre plein » (agent `retoucheur` ; planches `.cache/planches/CR03/acte2-cadre/` e1, e2, v1, v2)
- **21,5 s, fuselage en bande haute, bas vide** → A0 serré sur le train gauche (cible [−6, 8, 18], d 60, az 14, el −5, `shift` −150) : la jambe et les roues remplissent la moitié basse, l'intrados et le fuselage au-dessus ; « ailes » d 80 `shift` −70, « roues » inchangé (`shift` 0). **Vérifié** à 21,233 / 21,267 (continu), 21,5, 22,86, 23,72.
- **35,8–38,2 s, lamelle fine sur l'ocre, Concorde point à l'horizon** → gros plan : fov 30, d 7,2 → 6,4, az −58 → −54, el 12 → 13,5, `shift` −210 ; la lamelle de trois quarts ≈ 75 % de la largeur entre y ≈ 1 000 et 1 250, dessus, épaisseur, cintrage et biseau lisibles, le Concorde hors cadre, la ligne de bord et la lueur sous le HUD. Feutre 920 × 330. **Vérifié** à 37,54 / 37,567 (continu), 38,36 (rouge cerclé), 39,44 (règle graduée). Essais rejetés : vue en travers au téléobjectif (lamelle de chant sur un aplat ocre).
- **40,6–42,9 s, petit train avant, bas vide** + **heurté 42,3 (14,3)** → C0 plus long foyer, plus bas, plus de face (fov 22, d 160, az −70, el 3, `shift` −160, cible `NG` y 6) : le fuselage sur toute la largeur en haut, le train avant et le bogie gauche grands au milieu, moins de piste qui défile ; un seul mouvement linéaire `tot2 → tot3` (az −70 → −60, el 3 → 6, d 160 → 190) : plus de recul brusque après « V1 ». **Vérifié à l'image** à 40,6, 42,3 / 42,333 (continu), 43,8. **Le score heurté n'est pas mesuré** (brouillon à refaire, `qa`).
- Instants de la voix et coupes inchangés ; couture vers 2b inchangée (posée par sa coupe). `npm run check -- CR03` : passe. Images lues : 6 (deux planches d'avant, e1, e2, v1, v2).
