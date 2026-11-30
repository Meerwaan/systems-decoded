# 060 · `src/model.js` — le contacteur jour-nuit (journal de l'agent décor)

## Lu
`recette-agents.md`, `regles-image.md`, `060-decors.md` (haut + section model.js), `plan.js`, `world.js`, le bouchon, la tête et la coque du disjoncteur du 016 (`model.js` : profil modulaire, `shellHalf`, `glassOf`, `printed("C16")` sur la demi-coque lointaine), `build3d.js` (matières, `outlined`, `asShell`, `setPartOpacity`), la planche de l'architecte `p2.jpg` (bouchons : (a) 32 % éclairé avec le disque plein du bouchon).

## Parti pris (avant d'écrire)
- Le mécanisme se lit de profil depuis −x, en trois masses claires sur le halo : **la bobine** (bobinage clair strié, axe vertical, sur sa culasse en U), **l'armature** au-dessus (un entrefer de 0,6 cm, liberté : réel ≈ 3 mm, qui se ferme quand la bobine tire : la bande de halo entre les deux disparaît), **le porte-contacts** sombre qui porte **les deux ponts** argent côte à côte (pôle 1, pôle 2), face à leurs quatre plots fixes (course 0,6 cm aussi).
- Ressort de rappel à l'avant (dans le nez), sous la patte de l'armature ; la manette (levier dans un dôme fendu, trois crans gravés en relief sur la joue −x) a une came qui, à `knob` 1, appuie sur le doigt de la patte : contacts fermés bobine éteinte.
- Bornes : en haut T1 · A2 · T3, en bas T2 · A1 · T4 (T4 à z 3,3 : là où part la ligne 20 A de `couloir.js` ; `CMD.B` finit sur A1).
- Le halo : une nappe veille dégradée (cœur + corps elliptique) sur le fond du tableau, z −0,4 sous la base du contacteur, dessinée avant les coques de verre (renderOrder 1).

## Avancement

## Avancement

### Reprise (27/11, 23 h 15 — nouvel agent, fichier repris tel quel)
- Le fichier de 834 lignes se parse ; l'agent d'origine a tiré `p1-hook`, `p1-views`, `p2-hook`, `p2-zoom` (20 h 17–20 h 19) sans noter de verdict. Je repars de planches neuves.
- Demandes du chef : (1) le halo ne recouvre plus la résistance à l'accroche (vue ≈ 370 px à gauche du contacteur) ; (2) image 0 : le contacteur plein et éclairé, en contre-plongée, qui claque seul, **pas de fil de fer aux rayons X**.
- Calcul (POSE0 d 80 az −66, puis d 66 az −68) : la visée de la résistance traverse le plan du halo (z −0,4) à x ≈ −8,7 puis −10 (repère du contacteur), juste à l'arête gauche du coffret (−8). La visée du contacteur, elle, le traverse à x ≈ +8,8 (à `VIEW.cjn` : +4,3) : le halo « derrière le contacteur » est à DROITE de son pied. → halo recentré à x +6, coupé en douceur entre x −2,5 et −7,5 (rien à gauche du coffret).
- **Planche r1** (8 images ; accroche ×3, macro, `VIEW.cjn`, manette 1, établi, éclaté) : la résistance est franche (orange, plus de jaune-vert) ; éclairé 25–26 % à l'accroche (limite), 39 % à la fin de la poussée (d 66, az −68), 30 % macro. Le contacteur se lit (bobine claire, éclats sur les ponts) mais son verre dessine un fil de fer. **L'éclaté rate** : la chaîne fait 44 cm de haut, le haut du Linky passe derrière l'en-tête, le contacteur ouvert fait ≈ 40 px sur 270. La manette 1 se lit (levier vert relevé) dans un cadre encombré ; la poignée du 2 A, claire sous la lumière signal, tire l'œil à droite.
- Décisions : (1) **écorché** au lieu du verre : à `xray` ≤ 0,75 la demi-coque proche s'en va sans verre ni trait, la lointaine reste pleine (son dedans gris moyen) — le contacteur est plein, ouvert du côté caméra ; le verre (et ses traits fins) n'arrive qu'entre 0,75 et 1 (le principe, `xray` 1). (2) éclaté resserré : Linky +9 (au lieu de 14,5), 2 A +11,5. (3) halo plus haut (ry 12), corps 0,6, coupé entre −6,5 et −2 (marge sur la résistance).
- **Planche r2** (8) : l'écorché marche — à l'accroche le contacteur est un module plein, ouvert côté caméra, la bobine claire au milieu, plus de fil de fer ; éclairé 26–27 % (limite). **Ce qui mange le halo à gauche du contacteur : le rail du 016** (`wall.js` l. 697, x −196,5 → −163,5 : 6,6 cm de barre sombre à gauche du contacteur, devant le halo) → « À changer ailleurs ». Bobine seule (`heart`) : très bien (≈ 35 %, verte, seule). Relais éclaté, `dry` 1 : se lit (boîte verte). Éclaté d 128 : le Linky sous l'en-tête, mais le contacteur ouvert reste un petit tas. Manette −1 / 0 à az −36 : l'écart se lit mal (levier vu de face) et la poignée du 2 A, claire, tire l'œil.
- Décisions : halo plus grand (rx 19, ry 13, son cœur fixé à 3,4 cm) pour remplir le fond du coffret derrière la rangée (les modules s'y découpent en ombres, le contacteur ouvert est le seul clair) ; écarts de l'éclaté du contacteur plus grands (coques ±4,2, contacts fixes +2,4, manette +3,6, armature +3, ponts +6,2) ; manette filmée de profil (az −68), le 2 A caché derrière le contacteur.
- **Planche r3** (8) : accroche 27 % (le halo plus grand gagne peu : à droite, la rangée le cache, à gauche, la coupe et le rail) ; poussée d 66 az −68 : 40 %, la résistance orange franche. `VIEW.cjn` : le contacteur ouvert sur un grand halo, la rangée en ombres. **Manette de profil (az −68)** : −1 / 0 / 1 se lisent à l'inclinaison du levier vert, le 2 A caché. Éclaté d 120 : trop grand (le Linky touche l'en-tête, le bas du contacteur sous 1600). Couverture d 130 `shift` −520 : la chaîne coupée en bas.
- **Planche r4** (4) : éclaté d 140 : tient (sous l'en-tête, au-dessus de 1600), mais le contacteur ouvert reste petit en bas, le 2 A et ses nervures encombrent `VIEW.contacts` (juste derrière les ponts). Cadran `plage` 1, 3 h : très lisible (anneau, cases veille, aiguille). Couverture d 170 `shift` −300 : la chaîne entière, la bobine luit en bas.
- Décision : dans l'éclaté, le 2 A sort **à droite** du contacteur (x 9,5, y +4) au lieu de monter au-dessus ; le Linky ne monte plus que de 3 (sa base à 15, au-dessus des ponts à 13,65) : la chaîne fait 33 cm au lieu de 38,5, la caméra peut s'approcher, et les ponts n'ont plus rien derrière eux.
- **Planche r5** (2 ; 30 images lues au total sur cette reprise) : éclaté d 118 — la chaîne entière sous l'en-tête et au-dessus de 1600, le 2 A à droite du contacteur ouvert, qui grandit d'un sixième. `VIEW.contacts` éclaté : les deux ponts verts seuls sur du noir (plus rien derrière eux) ; le bornier du Linky, sombre, occupe le quart haut. `npm run check -- 060` passe.

## Ce que font les nombres (état final)
`bench` Linky au-dessus, fils courts, cache-bornes ôté · `xray` 0 → 0,5 la demi-coque proche s'en va (écorché, ni verre ni trait), 0,75 → 1 la lointaine passe au verre et les deux verres prennent leurs traits fins (0,35) · `shut` armature et ponts descendent de 0,6 (ressort comprimé) · `coil` bobinage qui luit faiblement + trois anneaux de champ qui montent vers l'armature (0,5 tour/s) · `clack` quatre boules blanc chaud aux contacts (×2,2, taille 0,3 → 1,6) · `knob` levier −34° / 0 / +34°, sa came ferme les ponts à 1, le cran actif luit · `dry` la lame du relais tourne de 18° sur son contact, voyant veille · `cmd` tête veille sur CMD.A (0 → 0,45) puis CMD.B, ce qui est passé reste allumé ; la lame du relais luit quand la tête l'a passée · `halo` nappe veille sur le fond du coffret (centre x +6, rx 19, ry 13, cœur 3,4 cm), coupée entre x −6,5 et −2 (rien à gauche du coffret ni sur la résistance) · `explode` coques ±4,2, contacts fixes +2,4 x, manette +3,6 z, armature +3, ponts +6,2, ressort, 2 A à (9,5 ; +4), Linky +3, son capot +5,5 z, son relais −1,6 y +4,6 z · `heart` tout sauf la bobine à 0,25, la bobine monte de 1,6 sur une lueur veille, le 2 A passe au verre · `plage` trois cases glissent de la nuit (3–5 h) à midi (11–13 h) · `hour` l'aiguille · `downlink` un anneau de lumière descend le câble d'arrivée · `power` les ponts et les lames prennent l'encre quand ils sont fermés · `lit*` la pièce nommée luit veille · `mood` lu, jamais une teinte.

## Poses qui cadrent (vérifiées, sauf mention)
- Accroche : `POSE0` tel quel → poussée d 66, az −68 (éclairé 27 % à 0,04 s, 40 % à 0,6 s). Macro `VIEW.hookMacro` : tel quel (30 %, éclats nets).
- `VIEW.cjn`, `VIEW.whole`, `VIEW.dial` : tels quels.
- `knob: { ...P, ...CLOSE, tx: HX, ty: HY + 5.6, tz: HZ + 6.7, d: 24, az: -68, el: 6, fov: 30, shift: 40 }` (de profil : −1 / 0 / 1 se lisent à l'inclinaison).
- `exploded: { ...P, tx: 4, ty: 17, tz: 3, d: 118, az: -38, el: 16, fov: 30, shift: -30, side: 20 }`
- `contacts: { ...P, ...CLOSE, tx: 0.3, ty: 13, tz: 2.5, d: 30, az: -52, el: 14, fov: 30, shift: 30 }` (à `explode` 1)
- `coil: { ...P, ...CLOSE, tx: 0, ty: 5, tz: 3, d: 34, az: -58, el: 12, fov: 30, shift: 60 }` (à `heart` 1 ; vérifiée avec l'ancien écart des coques)
- `dry: { ...P, ...CLOSE, tx: 2.7, ty: 16.9, tz: 6.5, d: 36, az: -30, el: 10, fov: 30, shift: 60 }` (à `explode` 1 ; cadrage vérifié avec le Linky à +9, recalé de −6 en y — non revue)
- `brk: { ...P, ...CLOSE, tx: 9.5, ty: 8.25, tz: 3.5, d: 36, az: -60, el: 12, fov: 30, shift: 60 }` (à `explode` 1 — calculée, non revue)
- Couverture : `"cam": { "tx": 4, "ty": 17, "tz": 3, "d": 155, "az": -38, "el": 30, "shift": -300, "side": 0, "fov": 30, "roll": 0 }` (déduite de l'essai d 170 sur l'ancienne chaîne de 38,5 cm — non revue).

## Ce qui n'est pas au niveau
- Éclairé 27 % à l'image 0 : au-dessus de la barre, sans marge. La rangée cache le halo à droite ; à gauche, une barre sombre (le rail du 016, sans doute) le cache aussi.
- L'éclaté reste dominé par le Linky : le contacteur ouvert y fait ≈ 60 px sur 270. Il s'ouvre, mais ses pièces ne se nomment que dans les gros plans.
- Dans `VIEW.knob`, les trois crans gravés ne se voient pas à 270 px : c'est l'inclinaison du levier (vert quand il est nommé) qui dit la position.

## À changer ailleurs
- `world.js` · `VIEW` : remplacer `knob`, `exploded`, `contacts`, `coil`, `dry`, `brk` par les lignes ci-dessus.
- `episode.json` · `cover.cam` : la ligne ci-dessus.
- `couloir.js` (à vérifier sur une image) : la barre sombre à gauche du contacteur à l'accroche, devant le halo, est vraisemblablement le rail du 016 (`wall.js` l. 697, `fittings`, x −196,5 → −163,5). Après `buildWall`, raccourcir son bout gauche jusqu'à x ≈ −191 : `rail.scale.x = 27.5 / 33; rail.position.x += 2.75;`. Gain attendu : quelques points d'« éclairé » à l'image 0, et le contacteur seul à son bout de rangée.
- `docs/060-actes.md` : à `xray` 0,7, le contacteur est un **écorché** (demi-coque proche ôtée, lointaine pleine), plus des coques de verre ; à `xray` 1 (le principe), les deux coques sont de verre. Les poses `contacts`, `dry`, `brk` sont faites pour `explode` 1.
