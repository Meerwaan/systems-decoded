# 057 · cuisine.js — journal de l'agent décor

Consigne : le lieu ET son habillage (pas de décorateur) contre le bouchon de l'architecte. `047/cuisine.js` importé et enveloppé, jamais modifié. Premier soir chez toi : la cuisine le soir, les cartons, le carrelage et ses traces, le plan de travail qui tremble, toi en verre ; rien devant la machine ni sur elle ; chaque élément porte une étiquette (ancres).

## Lu
recette-agents, regles-image, 057-decors (haut + section cuisine), catalogue (047/cuisine), 057 plan.js, world.js (VIEW, apply, FIRST), 047 cuisine.js (tête, plan de travail, update), 009 floor (uPool), kit build3d (glass, asShell, edgesOf, fatLine, glow, anchor), figure (makeFigure), atmo (makePool), 057-actes (usage de walk / knock / open).

## Décisions
- Les traces sont DERRIÈRE les pieds avant (la machine avance vers +z) : de la place d'origine du pied (s = 0) à sa place actuelle (s = walk), en suivant la même rotation que `model.js` (`-s · WALK.turn`), donc légèrement courbes. Vue de face, elles passent sous la carrosserie de verre. « Du pied vers l'objectif » n'est pas possible sans mentir sur le sens de la marche.
- Trace = caoutchouc : un ruban qui MASQUE la grille (mélange normal, alpha 0,85) avec un gris d'encre faible et des stries dans le sens de la marche : sombre sur la flaque de lumière, gris terne sur le noir.
- La lampe : une ampoule nue sur son fil (appartement neuf, pas encore de lustre), au plafond (y 236, la hauteur des murs du 009), au-dessus du carrelage devant la machine ; son rond de lumière (encre) sur le carrelage.
- Le verre d'eau posé sur le plan de travail (côté droit, en retrait) : il saute et penche avec le plan, l'eau bascule.

## Construit (src/cuisine.js, ≈ 560 l.)
- 047 importé tel quel (`tap drain litres hand you rinse` à 0) ; son plan de travail au-dessus de la machine (`BoxGeometry` 64 × 4 × 62, enfant direct de son groupe) et son panneau de bout trouvés à l'exécution et secoués ; le sol du 009 (`uPool`) nourri par la lampe : la machine posée sur un halo.
- Six cartons de verre (corps sans dessus, arêtes, quatre rabats, ruban sur la couture et sur les deux bouts, flèches « haut » sur la face +z). `open` : cartons 1, 2, 3, 5 s'ouvrent l'un après l'autre (retards 0 / 0,12 / 0,24 / 0,34 ; grands rabats puis petits) ; dedans, montent : une lampe de table (1), une poêle (2), deux posters roulés (3).
- Toi : `makeFigure` en coquille, `ghost(true)`, une main à la bouche (inquiet), son ombre ; à `YOU`.
- Traces : un ruban par pied avant sur le chemin exact de `model.js`, coupé à `walk` dans le shader ; cœur sombre qui masque la grille, liseré clair des deux côtés.
- Le soir : ampoule nue basse sur son fil (y 198, fil depuis 236), halo doux, rond de lumière (encre) sur le carrelage devant la machine.
- Le verre d'eau sur le plan (x 19, z −4) : saute avec le plan, penche, l'eau bascule à contre-temps.

## Nombres de l'état
room (tout), night (verre ×(1−0,72n), cartons ×(1−0,5n), ampoule ×(1−0,35n), rond ×(1−0,6n)), you, boxes, open, marks, walk (longueur des traces ; même chemin que la carrosserie), knock (le plan monte de 0,6 cm au sommet des sauts de la carrosserie, `KNOCK.hz` et même phase que `model.js` ; panneau ×0,5 ; verre +0,45 cm et ±4°).

## Ancres (A)
you, boxes (haut de la pile), box (carton au sol à droite), worktop (bord avant du plan), tiles (0, 0, 60), mark (DÉBUT de la trace du pied avant droit : là où le pied était — fixe, l'étiquette ne court pas), lamp (l'ampoule), cup (le verre), sink (celui du 047). De quoi étiqueter chaque élément.

## Planches (30 images lues : p1 8, p2 8, p3 4, p4 4, p5 4, p6 2)
- p1 : traces invisibles (sombre sur sombre), sol noir ; `wide` d'origine : toi au bord droit, l'ampoule dans l'en-tête.
- p2 : rond de lumière + pool du sol : les carreaux se lisent de près ; trois `wide` essayés (az −22, az −30 fov 52, az +24). az +24 met toi DEVANT la pile, trop grand : écarté.
- p3/p4 : traces lisibles d'en haut (el ≥ 20) ; ouverture des cartons lisible ; `back` propre (ni tache ni dalle).
- p5 : dans l'accroche, le carton 4 (−96, 150) est PILE entre l'objectif et la machine (du sol au bas du hublot, en verre) → à déplacer (ci-dessous). Depuis la caméra de l'accroche (y ≈ 5 cm) le sol est une ligne : aucune trace ne peut s'y lire.
- p6 : ampoule à 198 : sous l'en-tête dans le `wide` proposé, hors cadre dans l'accroche et `rise`.

## Poses qui cadrent
- wide (toi entre les cartons, machine sous le plan, halo au sol) : `{ ...P, tx: 40, ty: 78, tz: 60, d: 600, az: -30, el: 2, fov: 50, shift: 40 }`
- calm (cartons ouverts, toi à droite, machine à gauche) : `{ ...P, tx: 50, ty: 60, tz: 50, d: 560, az: -26, el: 9, fov: 40, shift: 60 }`
- tiles (les deux traces derrière les pieds, « avance sur le carrelage ») : `{ ...P, tx: 4, ty: 10, tz: 38, d: 240, az: -34, el: 24, fov: 34, shift: 0 }` (ajouter `walk` à tz si la machine a beaucoup marché)
- hook, rise, back : ceux de l'architecte tiennent (la pile de cartons lisible à droite dans l'accroche, l'ampoule hors cadre).

## Pas encore au niveau (franchement)
- Les traces sont vraies donc petites (4 cm dans l'accroche, 18 au plus) : elles ne se lisent qu'en plongée (el ≥ 20), jamais dans l'accroche au ras du sol.
- Le tremblement du plan (0,6 cm) et le verre qui saute ne se voient qu'en mouvement : non vérifiés en vidéo.
- Cartons ouverts = beaucoup de traits (rabats) : `calm` est chargé ; les objets qui dépassent ne se lisent que de près.
- Dans le `wide` d'origine (az −24, d 700), l'ampoule tombe vers y ≈ 350 (en-tête) : faible, mais à surveiller au contrôle de contraste si on le garde.

## À changer ailleurs
- `episodes/057-machine-a-laver/src/plan.js`, BOXES, 5ᵉ carton : `[-96, 150, 46, 40, 38, 20, 0],` → `[-170, 130, 46, 40, 38, 20, 0],` (il est devant la machine dans l'accroche).
- `world.js`, VIEW : `wide: { ...P, tx: 40, ty: 78, tz: 60, d: 600, az: -30, el: 2, fov: 50, shift: 40 },`
- `world.js`, VIEW : `calm: { ...P, tx: 50, ty: 60, tz: 50, d: 560, az: -26, el: 9, fov: 40, shift: 60 },`
- `world.js`, VIEW (nouvelle, pour « Elle avance sur le carrelage… ») : `tiles: { ...P, tx: 4, ty: 10, tz: 38, d: 240, az: -34, el: 24, fov: 34, shift: 0 },`
- `docs/catalogue.md`, ligne `047/cuisine` voisine : « **Cuisine du premier soir** `057/cuisine.js` — la cuisine du 047 enveloppée (rien de modifié), cartons de déménagement qui s'ouvrent (`open`), toi debout entre eux, traces de pieds sur le carrelage (`walk`), plan de travail qui tremble et verre d'eau (`knock`), ampoule nue basse et son rond de lumière (`night`). »

`npm run check -- 057` : passe (l'avertissement de contraste à 24,6 s est sur la nav de l'en-tête, pas sur la scène).
