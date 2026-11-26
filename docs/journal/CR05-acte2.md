# CR05 · acte2.js — journal (t1 → t3, `tot1` 29,82 → `tot4` 59,90)

## Monté (22/11)

| plan | repères | image |
| --- | --- | --- |
| A | `tot1` → `t1:Ton` | coupe : l'A330 au-dessus de Toronto, **bas, arrière-gauche** (`around([-900,-100,0], 15000, 70, 8)`, pas `VIEW.decollage` el 22 : il se lisait en piqué, la queue coupée — p1) ; la grille de lumières file jusqu'à l'horizon ; `alt` 250 → 700, `pitch` 9, le train rentre à 30,6 ; un seul `path` de 12° autour de la queue. Étiquettes « Toronto » (un point du sol juste sous l'avion dans le cadre) et « → Lisbonne » (`piste.A.lisbon`, le bout de sa ligne, sur l'horizon). ≈ 85 % |
| B | `t1:Ton` → `t1:Le` | coupe (raccord : la nacelle droite) : la maquette sur ses roues au sol du studio, de face-droite et **d'en dessous** (`around([-320,-400,-940], 2000, -150, -12)`) ; SUR « changé » les capots se lèvent (`cowl` 0 → 1). « Moteur droit · changé ». ≈ 80 % |
| C | `t1:Le` → `t1:On` | coupe (un tuyau → le livret qui disait comment les monter) : `VIEW.bulletin` ; « Bulletin » SUR « bulletin » ; SUR « pas ouvert » la bande rouge (`cross`) et la tranche rouge (`culprit` 3, `fault`). ≈ 85 % |
| D | `t1:On` → `tot2` | coupe : les deux tuyaux montés, collés (`VIEW.tuyaux`), sol du studio ; punch « mémoire » (relâché avant `tot2`) |
| E | `tot2` → `t2:La` | **le même cadre fond dans la nuit** (`cut` avec `fade: 0.3`) ; le flexible tremble (`rub` 0,5), « Hydraulique · ancien modèle » ; SUR « frotte » `rub` 1 ; « Carburant · nouveau modèle » ; usure `crack` 0,4 ; SUR « fissure » `crack` 1, `fault` 1, cercle `feutre` sur `A.crack`, punch, une goutte. ≈ 90 % |
| F | `t2:La` → `tot3` | le même `path` recule de la fissure à la nacelle de profil droit (`around([-60,-470,-960], 2400, -178, -7, { shift: -300 })`, sous la jauge) : la traînée rouge file vers l'arrière (`leak` → 1) ; la jauge revient (2,5 vert), la barre rouge monte à 12,4 de « monte » à « heure », le 5ᵉ cran SUR « cinq » (13). ≈ 75 % |
| G | `tot3` → `tot4` | coupe : `VIEW.ecran`, FOB 12 200 → 12 100 qui roule, `chip-perdu` ; « Et ton écran ? » poussée sur l'écran du haut (`around(AT.ewd, 64, 60, 10)`) ; SUR « alarme » la zone vide cernée de rouge (`culprit` 5), cercle sur `A.warn`, « Alarme fuite · aucune » (rouge) ; le rouge s'éteint, SUR « message » « ADV » blanc, « ADV · un seul message » ; on descend sur la page carburant (`VIEW.ailes`, `shift` −220 : sinon le FOB passe sous l'horloge) : l'aile gauche pleine, la droite à moitié ; « Déséquilibre » SUR le mot, punch |

Rend la main à `tot4` : les étiquettes sont sorties à 59,72 ; le dernier `path` se pose à 59,88 sur la page carburant.

## Planches (`.cache/planches/CR05/acte2/`)

- p1 (8) : Toronto en piqué et coupé ; nacelle trop près (capots illisibles) ; bulletin, tuyaux, fissure, écrans, alarme : bons ; recul de la fuite : la nacelle derrière la jauge.
- p2 (8) : décollage bas arrière-gauche (A2) gardé ; nacelle d'en dessous (B1) gardée ; recul `shift` −300 : la nacelle sous la jauge ; « ADV » se lit ; page carburant : le FOB sous l'horloge → `shift` −220.
- p3 (8) : tout tient ; le fondu studio → nuit sur le même cadre se lit ; couverture essayée (ci-dessous) ; le trait de « Toronto » tombait au bas du cadre → point déplacé.
- p4 (1) : « Toronto » et « → Lisbonne » en place.
- **Images lues : 25.**

## Un cran en dessous (franchement)

- **B, 34,3 → 35,6** : la nacelle ouverte d'en dessous se lit comme « un moteur ouvert », mais les deux tuyaux sous le cœur sont petits ; les roues du train au premier plan chargent le bas.
- **E, 41,3 → 45,9** : de si près, le flexible tressé se lit très bien, le tube de carburant (lisse, clair) moins : on comprend « deux tuyaux qui se touchent » surtout grâce aux deux étiquettes. Une grosse lueur ambre (la chambre, floutée) occupe le haut du cadre.
- **F** : sous la nacelle, la moitié basse du cadre est sombre (la mer très loin).

## Couverture proposée

Repère `ouvres` + 0,8 (≈ 64,0, t4), pose `VIEW.fuite` (`around([-200,-200,-300], 9000, -60, 55, { fov: 34 })`, el 55), état nuit : `wingcut` 1, `bodycut` 1, `xfeed` 1, `pumpsR` 0, `fuelL` 7, `fuelR` 4, `crack` 1, `leak` 1, `culprit` 2, `fault` 1, `ok` 1, `engL` 1, `engR` 1 (p3, dernière vignette) : les ailes ouvertes vertes, la caisse centrale et la vanne, la traînée rouge derrière la nacelle droite. L'avion déborde un peu le cadre (le nez en bas à droite).

## Sons (pour le `monteur-son`)

- 30,6 → 31,9 : le train qui rentre (un clac sourd à ≈ 31,9, fin du geste).
- 34,26 → 35,3 : les capots qui se lèvent (le souffle après « changé » ≈ 34,5).
- 38,02 → 38,5 : le feutre qui barre le bulletin (dans le souffle après « ouvert… », ≈ 38,6).
- 40,03 : le fondu studio → nuit, l'ambiance du vol qui monte.
- 40,2 → 45,9 : le flexible qui frotte (un cliquetis qui s'accélère sur « frotte » 42,98).
- 45,94 → 46,5 : la fissure (vapeur, sifflement : `CR05-*`), dans le souffle après « fissure ».
- 47,4 → 49,9 : les crans de la jauge (cinq petits « tic », le dernier ≈ 49,7 dans le souffle après « cinq »).
- 55,46 : le cadre rouge de l'alarme absente ; 57,70 : « ADV » qui paraît (un bip doux, dans le souffle ≈ 58,1).

## À changer ailleurs

`npm run check -- CR05` échoue sur la jauge (index.html, pas sur l'acte) pendant la fuite, 47,55 → 50,95 :
- `content_overlap #j-m25 > b inside #j-note "2,5"` : le chiffre « 2,5 » de la marque (top 250 → 278 dans la jauge) chevauche la note (top 270). `episodes/CR05-air-transat/index.html` ligne 42 : `#j-note { position: absolute; left: 0; top: 270px; …` → `top: 292px;`
- `content_overlap #j-val inside #j-unit "0,1"` : la boîte du chiffre (88 px, interligne 1,1) mord sur l'unité. Ligne 26 : `#j-val { display: block; font: 800 88px/1.1 var(--mono); }` → `#j-val { display: block; font: 800 88px/1.25 var(--mono); }` (l'unité descend de 13 px ; la barre, à 168, reste dessous).

## Retouche du 22/11 (retoucheur, d'après le qa du brouillon et la relecture à 270 px)

Instants réels : `t1:Ton` 33,18 · `changé` 34,26 · `t1:Le` 35,74 · `frotte` 42,98 · `fissure` 45,94 · `t2:La` 46,86 · `cinq` 49,66 · `tot3` 51,10 · `écran` 54,82 · `alarme` 55,46 · `message` 57,70 · `déséquilibre` 58,95.

| défaut | correction | vérifié à |
| --- | --- | --- |
| images parasites 43,17 → 45,73 + lueur ambre floue en haut des tuyaux | E : `engR: 0` à la coupe `tot2` (la bande de la chambre, ses tirets qui courent et le reflet blanc sur l'écrou disparaissent : ils ne servent pas au plan) ; `engR: 1` revient à la coupe de F ; tremblement du flexible 0,5 / 1 → 0,35 / 0,55 (9,3 Hz dans avion.js : à pleine amplitude et à 63 de distance, il sautait d'une image à l'autre) ; la poussée ne descend plus sous 0,85 × `TUY.d` | 43,17 · 44,30 · 44,33 · 44,37 · 45,9 (planches d, g) : plus de lueur, images consécutives continues |
| image parasite 36,17 | **non trouvée** : 36,13 · 36,17 · 36,18 · 36,19 · 36,20 · 36,23 continues sur la planche (rien ne change à cette taille : ni caméra, ni lumière ; l'étiquette « Bulletin » finit d'apparaître là). Rien touché dans C | planches a, c |
| heurté 46,7 | coupe à `t2:La` − 0,14 (la fissure → la nacelle `MID`, `dof` 0 : l'ancien `path` traînait aussi le flou du gros plan sur le plan large), puis un recul lent `MID` 1 000 → `WIDE` 1 600 ; le `punch` de « fissure » relâché avant la coupe (`hold` 0,14, `down` 0,45) | 46,70 · 46,73 · 46,75 · 48,5 |
| heurté 55,1 | coupe à `écran` − 0,14 (les deux écrans → l'écran du haut, `EWD` × 1,2), poussée lente jusqu'à `alarme` | 54,66 · 54,70 · 55,2 |
| heurté 58,6 | coupe à `déséquilibre` − 0,14 (l'écran du haut → la page carburant) ; le `punch` de « déséquilibre » retiré (jamais sur une coupe) ; pose de sortie à 59,88 inchangée | 58,79 · 58,83 · 58,9 |
| B 34,3 → 35,6 confus | après « changé », poussée sur le cœur ouvert et ses deux tuyaux : 2 000 → 1 560 (`changé`) → 750, visée sur les tuyaux, la caméra remonte (el −13 → +8) | 34,6 · 35,5 (planche e) |
| E tube de carburant moins lisible | la caméra passe sous les deux tuyaux (el −36 → −62) : flexible tressé et tube lisse côte à côte, le tube n'est plus caché ni sur fond ambre | 41,5 · 43,17 · 44,33 · 45,9 |
| F 50–51 bas vide | `WIDE` 2 400 → 1 600, cible `[-120,-470,-960]`, `shift` −330 : la nacelle et sa traînée tiennent 760 → 1 330 px sous la jauge | 50,5 |

Faible encore : B à 35,5, une roue du train reste au bas gauche du cadre et les tuyaux sur la boîte restent fins (le gros plan des tuyaux est le plan D, 38,9) ; F à 46,73, la bande ambre de la chambre (nette, `engR` 1) prend la droite du cadre. `npm run check -- CR05` passe. Planches : `.cache/planches/CR05/retouche-acte2/` (avant-reperes, a → g). **Images lues : 8.**

## Retouche du 22/11 (2) — l'image parasite de 36,17 (retoucheur)

| défaut | correction | vérifié à |
| --- | --- | --- |
| image parasite 36,17 (image 1085 du brouillon, les deux brouillons) | **la 3D n'y est pour rien** : 1085 − moyenne(1084, 1086) = 0,0 au centre, sur le bulletin et sur les bords du milieu, aucun décalage de cadre (0, 0) ; seule la bande sous y ≈ 1 200 est plus claire, de 0 à +38 jusqu'en bas, sur toute la largeur : le dégradé bas de `#vignette` (0 à 60 %, 0,9 à 100 %) manque sur cette seule image. La 3D rendue seule (sans le DOM), en direct comme en flux (une image sur trois depuis 2, GPU et SwiftShader), est identique et continue de 1082 à 1088. Dans le DOM, de 1084 à 1085 une seule chose change : le texte de l'étiquette « Bulletin » (`span.co__in`) passe de l'opacité 0 à 0,069 et GSAP (`force3D` « auto ») bascule son `transform` en `translate3d` — un nouveau calque composé ; la capture de HyperFrames a perdu le calque de la vignette sur cette image-là. Correction : l'étiquette entre avec le plan, `Math.max(t.le − 0.1, t.bulletin − 0.26)` = 35,64 : le point 0,04 après la coupe, le trait, le titre sur « bulletin » (le texte paraît à 35,90, image 1077) ; plus rien de l'étiquette ne commence entre 36,1 et 36,2 (de 1078 à 1086 elle ne fait que finir son fondu, déjà en calque) | 35,57 · 35,63 · 35,70 · 35,90 · 36,13 · 36,17 · 36,20 · 37,5 (planche `look.jpg`) ; images du DOM 1066 → 1086 relevées par script |

À voir sur le prochain brouillon : 36,13 → 36,23 et 35,87 → 35,93 (la nouvelle entrée du texte). Si la vignette saute encore à l'entrée d'un texte, la cause est dans le kit (ci-dessous), pas dans l'acte. `npm run check -- CR05` passe. Planches et scripts : `.cache/planches/CR05/retouche-36/` (f1080 → f1090 : images du MP4, `cmp.jpg`, `look.jpg`). **Images lues : 2.**

### À changer ailleurs

- `kit/lib/overlay.js` l. 331 (`createCallouts` → `show`) : `tl.fromTo(inner, { opacity: 0, x: align === "start" ? -20 : 20 }, { opacity: 1, x: 0, duration: 0.32, ease: "power3.out" }, at + 0.26);` → ajouter `force3D: false` dans le second objet : le texte d'une étiquette ne crée plus de calque composé en apparaissant (la cause de l'image 1085).
- Ou, plus large, `kit/brand.css` l. 52 : `#vignette {` → `#vignette { will-change: transform;` (la vignette garde son propre calque, quoi qu'il apparaisse au-dessus).
