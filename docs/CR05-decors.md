# CR05 · Air Transat 236 — les décors

**Cinquième « Compte à rebours ».** DA « le noir chaud » (`docs/reconstitution.md`, `kit/lib/reconstitution.js`) : maquettes d'**argile satinée** (`clay`, `clayEdges`), **jamais de verre aux rayons X** ; la pièce en défaut peinte en rouge (`alarm` + `setAlarm`), ce qui marche en vert (`safe`/`setOk`), ambre = le temps, la chaleur, les lignes de route. Faits : `docs/faits/CR05-air-transat.md` (§ 4, § 11 « À ne pas dire ») et `docs/faits/CR05-contre-verification.md`.

**La leçon du CR03 (« affreux »), la règle n° 1 de ce film** : jamais un petit avion dans un grand ciel noir, jamais un fond plat avec une pièce minuscule au milieu. **Chaque image de ta liste fait remplir le cadre au sujet** (avion, nacelle, tuyaux, écran, bouton, page). Dans le ciel, l'avion entier se regarde **d'au-dessus** (el 30 à 60) : derrière lui la mer et la couche de nuages, pas le vide. **Exigence du 15/11** : tout ce que dit la voix est à l'image, et **chaque élément du cadre porte une étiquette simple** — les actes les posent (`co.add`) sur **tes ancres** (`A`) : donne-les toutes, au bon endroit.

**Le contrat** (`episodes/CR05-air-transat/src/`) : `plan.js` (sans import : tout ce qui est où, en cm, à l'échelle VRAIE pour l'avion et le poste), `world.js` (`FIRST` : la liste fermée des nombres ; `placeOf` ; `VIEW`, provisoires, posées sur bouchons ; `apply`). Repère de l'avion (celui du 023) : **nez vers −x, haut +y, flanc GAUCHE vers +z** ; az 0 regarde le flanc +z, az −90 le nez, 180 le flanc droit. Moteur **gauche** (+z, n° 1) : le deuxième à s'éteindre (06:26), le proche ; moteur **droit** (−z, n° 2) : celui qui fuit, éteint à 06:13. Chaque bouchon est à remplacer **en entier**, en gardant son API (exports, signature d'`update`, ancres). Tu ne touches ni à `world.js`, ni à `plan.js`, ni aux actes : un manque s'écrit sous « À changer ailleurs » dans ton journal `docs/journal/CR05-<fichier>.md`. Planches dans `.cache/planches/CR05/<fichier>/`, **30 images lues au plus**. Pour poser une image : `npm run look -- CR05 --file essais.json --out …` avec `"state"` (les nombres de `FIRST`) et `"pose"` (`around(cible, d, az, el)` de `world.js`, ou tx ty tz d az el fov shift). Donne dans ton journal **la pose qui cadre le mieux chaque image de ta liste** : le chef recale `VIEW` dessus.

Trois agents, **deux à la fois** : `avion.js` d'abord avec `cockpit.js`, puis `piste.js` (il a besoin de l'avion pour juger ses plans d'ensemble). Pas de décorateur : `habillage.js` (copie du 023) est à `piste.js`.

---

## avion.js — l'A330 en argile, son carburant, sa nacelle droite ouverte

**Ce qu'il réutilise** : **copie** `episodes/023-eolienne-de-secours/src/avion.js` (l'original ne bouge pas) — c'est déjà l'A330-200 d'Air Transat 236, à l'échelle : la peau lissée (`skin`, `section`), les ailes en flèche et leurs winglets (`lifting`, `foil`), la dérive, le stabilisateur, les deux nacelles accrochées comme sur un A330 (`ENG`), le train, la soute de l'éolienne. **Retire** : le monde (mer, dôme, île, piste → `piste.js`), l'appel à `dressAvion` (→ `piste.js`), le verre (`glass`, `asShell`), les trois circuits hydrauliques, les gouvernes allumées, les têtes des 306, le « toi » de verre. Lis son en-tête et `grep -n "^function\|^export"`, puis les seules fonctions que tu gardes. Pour l'éolienne : la forme de `023/src/model.js` (en-tête seulement : trappe, bras, ressort, hélice bipale), **refaite en argile** dans ce fichier, plus simple (une soixantaine de lignes).

**Ce qu'il construit** (tout en argile, trois valeurs de gris, arêtes claires `clayEdges`) :
- **L'avion** : fuselage, ailes, dérive, stabilisateur, nacelles, hublots (une rangée par flanc, allumés ambre pâle avec `cabin`), portes dessinées (plan.js `DOORS`), train qui sort (`gear`), pneus qui se bloquent, fument et s'aplatissent (`tires` : leur matière est un `alarm()` allumé par `tires`, rouge = l'incident).
- **Les moteurs** (`engL`, `engR`) : en marche, la soufflante en flou (un disque), la tuyère qui rougeoie **ambre chaud** ; à 0, froide, la soufflante qui tourne lentement en moulinet (par `time`, jamais d'à-coup) ; la fraction est le ralentissement : **c'est ce qui bouge dès l'image 1**.
- **Le carburant** (illustratif, plan.js `TANKS`, `XFEED`, `LINES`) : un réservoir par aile, dans le caisson entre les longerons, de `TANKS.from` à `TANKS.to` ; **`wingcut`** soulève les panneaux de peau **dessus ET dessous** au droit des réservoirs (vus d'au-dessus comme d'en dessous) ; le carburant est un volume plein dont la hauteur suit les tonnes (`fuelL`, `fuelR` / `TANKS.cap`), **vert veille quand `ok`** (`safe`), argile clair sinon ; vides et `culprit` 6 : leur contour rouge (`alarm`). Les **lignes d'alimentation** (le long du longeron avant, de la pompe à `TANKS.pump` jusqu'au mât du moteur) et la **ligne de crossfeed** à travers le caisson central avec sa **vanne** (`XFEED`, un papillon qui tourne de 90° avec `xfeed`, lisible : un repère qui pivote) ; **`bodycut`** ouvre le dessus du caisson central sur elles. **Les écoulements** se déduisent de l'état (rien à piloter de plus) : un réservoir nourrit son moteur quand il a du carburant, que le moteur tourne et (à droite) que `pumpsR` est à 1 ; la vanne ouverte, **le réservoir GAUCHE nourrit aussi le moteur droit**. Des tirets veille courent le long des lignes, par `time` (`LINES.dash`). `culprit` 2 : la vanne **et** la ligne de crossfeed jusqu'au moteur droit en rouge ; `depuis` les guérit (`heal`).
- **La nacelle droite ouverte** (`cowl`, plan.js `CORE`, `PIPES`) : ses capots se lèvent et s'effacent ; dedans, le cœur (carter, **chambre de combustion** qui rougeoie ambre tant que `engR` tourne, un filet de carburant vert qui y entre), le boîtier d'accessoires et **les deux tuyaux de l'histoire**, côte à côte, collés : le **tube carburant** rigide (« nouveau modèle ») vers la pompe haute pression, et le **flexible hydraulique** tressé (« ancien modèle ») avec son **coude à 90° et son écrou**. `rub` : le flexible tremble contre le tube (par `time`, amplitude `rub`) ; `crack` : traces d'usure puis **fissure en L** qui s'ouvre (`culprit` 1 : les deux tuyaux en rouge, la fissure plus vive) ; `leak` : le carburant qui gicle de la fissure puis **traîne derrière la nacelle**, en rouge (`alarm`), d'une goutte à un jet. Échelle vraie (tubes de 2 à 4 cm) : le gros plan est à d ≈ 100 cm, la caméra peut entrer dans la nacelle ouverte.
- **L'éolienne** (`rat`) : la trappe s'ouvre, le bras descend, l'hélice tourne (par `time`) avec un voile **veille** — elle garde les commandes : c'est ce qui marche.
- **La silhouette** (`look`) : au hublot droit au-dessus de l'aile (plan.js `LOOKOUT`), une silhouette d'argile **sans visage** (kit `makeFigure` en argile, ou un volume simple) qui se penche vers l'aile ; le hublot éclairé.

**L'API** : `buildAvion() → { group, A, update(S, time, px) }` ; `group` porte l'avion, que `pitch` (cabré +) et `bank` (aile GAUCHE basse +) font tourner (le bouchon : `body.rotation.set(bank, 0, pitch, "XZY")`) ; `piste.js` y accroche les toboggans. **Ancres** (`A`, à garder toutes, dans le repère qui tourne avec l'avion) : `engL engR fanL fanR tankL tankR xfeed lineX pipes fuelTube hydHose elbow crack jet chamber rat ratDoor gearL window nose tail`. **Nombres lus** : `engL engR fuelL fuelR xfeed pumpsR wingcut bodycut cowl rub crack leak gear tires rat cabin look pitch bank culprit fault ok depuis`, et `time`.

**Les images à réussir** (liste fermée ; poses de `VIEW`, provisoires, à recaler) :
1. **Les quatre candidates de la première image** (06:26, `FIRST` : `engL` 0,35 → 0, `crack` 1, `wingcut` 0,6, `culprit` 6 à 0,6, `xfeed` 1) : (a) `VIEW.hook` sous l'aile gauche, la nacelle ≈ 50 % et sa soufflante qui ralentit, le réservoir vide rouge dans l'aile ouverte, la nacelle droite noire au-delà · (b) `VIEW.face` la soufflante de face basse · (c) `VIEW.tuyere` la tuyère qui s'éteint · (d) `VIEW.ventreHook` plongée sur l'aile gauche (sous elle la mer : à juger avec `piste.js`).
2. `VIEW.dessus` (studio, `site` 0, `alt` 120) : la maquette vue de dessus, ailes et centre ouverts, pleine de vert ; puis `fuelR` qui baisse, la vanne qui s'ouvre, les tirets de l'aile gauche vers les **deux** moteurs ; l'avion ≈ 100 % de la largeur.
3. `VIEW.vanne` : la vanne seule, fermée puis ouverte — **son état se lit sans légende**.
4. `VIEW.coeur` (studio, `cowl` 1, `engR` 1) : le cœur droit, la chambre qui brûle, le filet vert qui y entre ; sous la jauge de la page (zone haute).
5. `VIEW.nacelle` (studio, l'avion sur ses roues, `alt` 0, `gear` 1) : les capots qui se lèvent sur les deux tuyaux.
6. `VIEW.tuyaux` : les deux tuyaux ≈ 90 % du cadre — `rub`, puis `crack` 0 → 1, puis `leak` ; on lit « deux tuyaux qui se touchent », puis « une fissure », puis « un jet ».
7. `VIEW.fuite` (nuit, d'au-dessus, `wingcut` 1, `bodycut` 1, `xfeed` 1, `pumpsR` 0, `leak` 1, `culprit` 2) : le carburant de l'aile gauche traverse la vanne, file au moteur droit et ressort par la fissure ; **l'aile droite ne se vide pas par la vanne** (elle est déjà vide par la fuite).
8. `VIEW.avion` / `VIEW.virage` : l'avion entier d'au-dessus, incliné (`bank` 22), plein cadre.
9. `VIEW.droite` : la nacelle droite de face, sa lueur qui meurt (`engR` 1 → 0).
10. `VIEW.ventre` : l'éolienne qui sort et tourne.
11. `VIEW.hublot` : le hublot éclairé, la silhouette penchée, l'aile noire, la traînée rouge derrière la nacelle — visible pour toi, pas pour elle.
12. `VIEW.pneus` : le train principal, roues bloquées, pneus qui fument et s'aplatissent.

**Propre à ce dossier** : la fuite **ne se voyait pas** de la cabine (« no signs of a fuel leak ») — la traînée rouge n'est là que pour le spectateur, aucune lumière ne l'éclaire depuis le hublot. **Pas de flammes en vol** (il n'y a pas eu de feu). Les deux tuyaux sont **chacun conformes à leur standard** : c'est leur mélange qui est en faute, pas une pièce cassée à la fabrication.

---

## cockpit.js — le poste, ses deux écrans, le bouton, les deux documents

**Ce qu'il réutilise** : rien tel quel. Pour la disposition d'un poste d'Airbus dans ce même repère, lis l'en-tête de `episodes/031-tcas/src/cockpit.js` (verre : à refaire en argile). Pour un écran dessiné en direct, une `CanvasTexture` (précédents : `grep -ln CanvasTexture episodes/*/src/*.js`, `kit/lib/details.js`).

**Ce qu'il construit** (`SET.POSTE`, son propre lieu, **à l'échelle vraie**, plan.js `DECK`, `ECAM`, `OVERHEAD`, `DOCS`) : un poste d'A330 **en diorama** sur le sol chaud : planche de bord (six écrans ; seuls les **deux du centre**, empilés, vivent), auvent, pylône central et ses manettes, deux sièges **vides**, le panneau du plafond incliné avec le **panneau carburant** (une rangée de boutons-poussoirs). Le côté pilote vers +x : la caméra le voit de az 40 à 90.
- **Les deux écrans ECAM** (`ecam`), dessinés dans une `CanvasTexture` (≥ 512 px de côté chacun), **redessinés seulement quand une valeur affichée change**, polices du compte (JetBrains Mono, attendre `document.fonts.ready`), couleurs : vert veille pour les valeurs normales, blanc pour les libellés et l'ADV, ambre pour l'alerte de `depuis`, rouge seulement pour la pièce en défaut. **Haut (E/WD)** : les deux moteurs (deux arcs et leur aiguille, d'après `engL`, `engR`), la **zone des alarmes VIDE** (en 2001, aucune alarme fuite : `culprit` 5 la cerne de rouge), la ligne des mémos où **« ADV » blanc clignote** (≈ 1 Hz, par `time`, `adv`) ; avec `caution`, **« FUEL FU/FOB DISCREPANCY »** en ambre dans la zone des alarmes. **Bas (SD, page carburant)** : les deux ailes et leur remplissage **sans chiffres** (d'après `fuelL`, `fuelR`), la ligne centrale et le **symbole de la vanne de crossfeed** (en ligne = fermée, en travers = ouverte, d'après `xfeed`), les deux moteurs qu'elle nourrit, et **« FOB » en kg** (d'après `fob` en tonnes, arrondi à 100 kg) : **le seul chiffre de l'écran**, en grand (≥ 1/8 de la largeur de l'écran : il se lit à 270 px).
- **Le panneau carburant du plafond** : le bouton **WING X FEED** dont le voyant « ON » s'allume (blanc chaud) dès que `xfeed` > 0,05 ; les boutons des pompes droites dont « OFF » s'allume quand `pumpsR` = 0.
- **Les deux documents**, posés sur le sol devant le poste (plan.js `DOCS`) : le **« bulletin »**, un livret fermé (couverture grise, un bandeau de titre en traits illisibles), et `cross` qui trace **une bande rouge** en travers (0 → 1, comme un trait de feutre) ; la **page de procédure** (`page`) : une feuille, un bandeau de titre, des lignes illisibles et **un encadré** — la note (`culprit` 4 l'allume en rouge). **Aucun texte réel** sur les documents (les étiquettes des actes disent « bulletin », « procédure », « note : fuite ? »).

**L'API** : `buildCockpit() → { group, A, update(S, time, px) }`. **Ancres** : `ewd sd memo warn fob valveSym tankL tankR engL engR xbtn pumpsR overhead bulletin page note`. **Nombres lus** : `ecam fob adv caution xfeed pumpsR fuelL fuelR engL engR bulletin cross page culprit fault ok depuis`, et `time`.

**Les images à réussir** :
1. `VIEW.ecran` : les deux écrans ≈ 85 % de la hauteur, de trois quarts léger (jamais de face) : FOB 12 200 qui baisse ; la zone des alarmes vide (puis cernée de rouge) ; « ADV » qui clignote ; la page carburant et l'écart entre les deux ailes.
2. `VIEW.memo` : la ligne des mémos et « ADV », très près.
3. `VIEW.plafond` : le panneau carburant vu d'en dessous, le bouton crossfeed qui s'allume « ON », les pompes droites « OFF ».
4. La page carburant quand la vanne s'ouvre (le symbole bascule) et quand les chiffres défilent (t5).
5. `depuis` : la lumière blanchit (`depuis` 1), « FUEL FU/FOB DISCREPANCY » s'écrit en ambre.
6. `VIEW.docs` : les deux documents ≈ 80 %, le bulletin barré de rouge, la note de la page cerclée.

**Propre à ce dossier** : à l'écran, **« ADV », jamais « DÉSÉQUILIBRE »** écrit (contre-vérification § 3). Le seul chiffre est le FOB, aux heures du rapport (plan.js `FUEL`) ; la répartition entre les ailes ne s'écrit pas. Personne dans les sièges, aucune main sur le bouton : il s'allume seul.

---

## piste.js — le monde de l'avion (et habillage.js)

**Ce qu'il réutilise** : de `023/avion.js`, **la mer** (lue par ses crêtes, jamais une dalle grise, ancrée sur l'île pour glisser avec `ahead`), **le dôme**, **l'île** (plateau et courbes de niveau), **la piste et ses lampes** ; et `src/habillage.js` (**déjà copié** du 023 dans ce dossier, à toi) : étoiles, couche de nuages en rues, villages de Terceira (les rangées de sièges : retire-les, la cabine est opaque). Tout en **noir chaud** : mer et ciel brun-noir, crêtes et nuages à peine ambrés, lampes ambre.

**Ce qu'il construit** (plan.js `ALT`, `ISLAND`, `SKY`, `TORONTO`, `LOOP`, `TRUCKS`, `DOORS`) — une **maquette à l'échelle du sujet**, aucune longueur affichée :
- **`site`** : 0 le studio (tout caché sauf les toboggans : le sol chaud du studio est celui de `world.js`) · 1 **Toronto** : une plaine de lumières de ville ambre (rues en grille, quelques axes) et la piste de départ sous les roues · 2 **l'Atlantique** : mer, nuages, étoiles, Terceira et la piste de Lajes devant (`ahead`).
- **La loi du monde** (`world.js placeOf`, à appliquer telle quelle) : le groupe tourne de `yaw` autour de +y et se déplace de (x, 0, z) ; dedans, le sol (le dessus de la piste) à `ground`, le seuil à `threshold`.
- **Les lignes ambre** (rubans lumineux, `makeRibbon` ou équivalent) : `glide` — la ligne de plané, du nez de l'avion jusqu'à la lumière de l'île (`A.light`), tracée 0 → 1 ; `route` — un trait droit « vers Lisbonne » qui pâlit et un trait qui **s'infléchit vers la droite (−z)** « vers les Açores » ; la **boucle du 360°** tracée sur la mer à mesure que `orbit` avance.
- **La piste de Lajes** : ses feux allumés (`runway`) et **qui clignotent** (allumés à la demande de l'avion, rapport p. 8, 61 : une pulsation lente par `time`) ; la barre de seuil.
- **Les camions de pompiers** (`trucks`) : quatre engins d'aéroport en argile (cabine, caisse, lance sur le toit) autour de l'avion arrêté, gyrophares **ambre** qui tournent.
- **Les toboggans** (`slides`) : aux quatre portes **gauches** (`DOORS`), accrochés à `plane` (le groupe de l'avion), qui se gonflent 0 → 1 jusqu'au sol de la piste ; argile claire.
- `dawn` (≤ 0,3 à l'atterrissage, avant le lever du jour) : une bande chaude basse sur l'horizon.

**L'API** : `buildPiste({ plane }) → { group, A, update(S, place, time, px) }`. **Ancres** : `island threshold runway light loop toronto truck slide` (dans le monde qui bouge : les actes les relisent par `getWorldPosition`). **Nombres lus** : `site alt ahead orbit dawn glide route runway trucks slides depuis`, `place` (de `placeOf`), et `time`.

**Les images à réussir** :
1. `VIEW.decollage` (Toronto, `alt` 250, `pitch` 9, `gear` 1 → 0) : l'avion qui monte au-dessus des lumières, de trois quarts arrière ; la ville **remplit le bas du cadre**.
2. `VIEW.avion` / `VIEW.virage` / `VIEW.fuite` (nuit) : sous l'avion, la mer et les nuages **donnent de la matière à tout le fond** — jamais un aplat noir.
3. La promesse : la ligne de plané ambre jusqu'à l'île, au loin (`glide`).
4. t5 : la route qui s'infléchit vers les Açores (`route`).
5. `VIEW.tour` (`orbit` 0 → 1, `ahead` 0,4, `alt` ≈ 4 000) : l'avion au premier plan, l'île et sa piste qui clignote derrière, la boucle sur la mer.
6. `VIEW.seuil` (`alt` 15 → 0) : au ras de la piste, l'avion qui passe le seuil, les feux qui filent.
7. `VIEW.arret` (`alt` 0, `ahead` −0,3, `trucks` 1, `slides` 1, `dawn` 0,2) : l'avion arrêté, les camions autour, les toboggans — l'île remplit le fond.

**Propre à ce dossier** : la boucle du 360° est **près de la piste, au-dessus de la mer**, pas au-dessus de l'île (≈ 8 milles du seuil). Personne n'est montré de près à l'évacuation (des toboggans, pas de silhouettes qui glissent). L'île vue de l'avion : Terceira est plus longue que large (est-ouest).
