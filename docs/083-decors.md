# 083 · La chaise de bureau — les décors

Contrat : `episodes/083-chaise-de-bureau/src/plan.js` (cotes, mécanisme, ouverture, raccords), `world.js` (`FIRST`, `VIEW`, `apply`). Chaque fichier existe en **bouchon qui tourne**, avec son API définitive : tu améliores le corps, jamais les exports, les signatures ni les nombres lus. **Lis ce haut, puis ta section seule.**

Quatre fichiers en parallèle : `chaise.js`, `verin.js`, `personne.js`, `chambre.js`. `outils.js` (matières, lampes, textures du 082, `fader`, `between`) est fini : on l'importe, personne n'y touche.

## Le haut commun

- **L'histoire en une image** : quelqu'un, assis à son bureau le soir de Noël, s'enfonce tout seul avec sa chaise ; tout se joue dans le tube sous l'assise.
- **UN seul lieu pour tout le film** (sauf la rue de l'annonce) : la chaise ne change jamais de repère. L'autopsie est la même chaise, au même endroit : `nuit` éteint la pièce, `xray` met la chaise et la personne en verre, `coupe` ouvre le tube, `eclate` ouvre tout.
- **Repère** : origine au sol, sous l'axe de la colonne ; centimètres ; la chaise et la personne regardent vers −z (bureau, écran, fenêtre), le sapin est au fond à droite. az 0 = le dos ; −35 = trois quarts dos ; **−90 = profil, la personne regarde à gauche** ; `el` négatif regarde vers le haut. La lumière clé vient de −x, +y, +z.
- **`descente` est la seule variable de la descente** : 0 haut → 1 bas, 18 cm. Assise (`assiseY`), tube (`tubeBas`, `tubeHaut`), bassin de la personne et gaz passé sous le piston (`gazDessous`) en sortent, tous de `plan.js`. Personne ne recalcule une hauteur à soi. **`gaz` est la seule variable du gaz** : la surpression en haut (0 égal → 1 le haut te porte). `elan` : le retard du corps, −0,35 → 1.
- **LE MÉCANISME, sans discussion** : le fourreau est fixe dans le pied ; la **tige et le piston ne bougent JAMAIS**, pas même dans l'éclaté ; le tube et l'assise coulissent autour. La valve est en **HAUT** du tube. **Rien ne sort du tube**, aucune bulle, aucun jet, aucune fumée dehors.
- **La barre** : `docs/standard-064.md`, planche `docs/standard/064-planche.jpg` à côté de la tienne, à 270 px. Départ : `.cache/planches/083/architecte/p2.jpg`, `r2.jpg`, `r3.jpg` (tes bouchons) ; on ne descend pas en dessous.
- **Couleurs** : ambre des lampes, vert `veille` = **le gaz qui te porte et la valve**, signal = le gaz sur « exploser » et le joint usé ; le reste est éclairé, pas lumineux. Tapis, murs, tissus : gris chauds, bruns, encre.
- **Une seule lampe porte l'ombre** (`KEY`). Les cinq lampes de `chambre.js` sont le seul jeu du film : on n'en ajoute pas, on ne bascule jamais `visible` d'une lampe.
- `update` est appelée seize fois par image : pas d'allocation, pas de `Math.random` ; tout vient de `p` et de `time`. Budget ≈ 45 ms par image au `look`.
- Chaque groupe qui s'efface a **ses propres matières** (`fader(groupe)` : 1 plein → 0 parti).
- **Interdits** : aucune explosion, aucun éclat, aucun outil, aucune chaise démontée ; jamais un membre sans corps ; ni main ni tête en gros plan ; aucune cote affichée sauf la tige ; aucun nom de marque.
- **Regarder** : `npm run -s look -- 083 --file <essais.json> --out .cache/planches/083/<ton fichier>/x.jpg --cols 4`. Les actes sont en squelettes : un instant sans `pose` montre déjà son plan. `"state": { … }` force un nombre. **Jamais `voice` ni `sons`.**

## chaise.js

**À construire : LE héros.** `buildChaise() → { group, lift, A: { manette, assise, pied, castor }, update(p, time, px) }`. Le bouchon a les bonnes places : garde-les (assise 58,5 → 40,5 ; plaque au sommet du tube ; manette à droite, x 31, sous l'assise ; dossier vers +z).

- **Une chaise de gamer reconnue en un tiers de seconde**, pleine et peinte : dossier baquet à épaules (deux ouvertures de sangle), appuie-tête, coussin lombaire, bourrelets latéraux, similicuir **noir et crème** à surpiqûres franches et passepoil, accoudoirs réglables, plaque et mécanisme sous l'assise. Le crème doit prendre la lumière : c'est lui qui la détache du fond. Ni logo, ni lettre.
- **Le dessous est un plan du film** (image 1, climax) : coque du dessous d'assise, nervures, vis, plaque de tôle, ressort de bascule, tige de la manette. Aujourd'hui une boîte.
- **Le piètement** : cinq branches alu galbées, moulures, et **cinq vraies roulettes doubles** (capot, moyeu, gomme, axe), tenues à 30 cm de l'objectif : la branche 0 pointe vers az −35, vers la caméra. Contact au sol et ombre.
- **La colonne n'est pas à toi** : fourreau, tube, valve, tige, piston sont dans `verin.js`, fermés comme ouverts (un seul propriétaire, aucune surface confondue). Laisse libre un cylindre de rayon 3,3 de y 5 à la plaque.
- `personne` : la mousse s'écrase de ≈ 1,5 cm sous quelqu'un ; `elan` : le dossier et les accoudoirs prennent 1 à 2° de jeu, jamais plus. `manette` 1 : le bras se lève de 12°, autour de son axe.
- `xray` 0 → 1 : assise, dossier, accoudoirs, pied deviennent **verre** (`glass` + `asShell`, `edge` 0,4, arêtes fines), pas du plastique translucide : le bouchon baisse l'opacité, c'est un voile gris. Changement propre en 0,7 s, dans les deux sens.
- `eclate` (linéaire, 1,3 s) : `PIECES.assise` puis `PIECES.mecanisme` montent le long de l'axe. À 0 et 0,01, la même image.
- **Images à réussir** : 0,04 et 1,0 (accroche) · les candidates 1, 2 et 4 de `docs/083-premiere-image.json` (dessous et roulettes en gros) · 13,2 (« Alors… », pleine, sur son halo) · 13,45 · 13,8 · 14,45 (ouverture) · 41,3 et 41,8 (climax) · 54,3 (like).

## verin.js

**À construire : la colonne, fermée et ouverte.** `buildVerin() → { group, A: { piston, joint, tige, tigeBas, tube, valve, haut, bas }, update(p, time, px) }`. Le principe du bouchon est le bon (moitiés de tube, gaz en points au GPU) : finis-le, ne le refais pas.

- **Fermée** (`coupe` 0) : c'est le tube que la première image montre : fourreau peint anthracite satiné, bague, **tube chromé** qui prend un long reflet et rentre dans le fourreau. On doit voir qu'il s'enfonce : quelques micro-rayures et une trace de graisse qui descendent avec lui.
- **Ouverte** (`coupe` 1) : vraie coupe d'atelier tournée vers `CUT` (az −38 ; filmée entre −66 et −4). Tranches de métal **crème, nettes, épaisses**, liseré ; intérieur sombre ; tige et piston **entiers**, usinés, avec leur reflet. Aujourd'hui les moitiés s'effacent par transparence : fais-les **partir** (elles s'ouvrent ou s'effacent par un plan de coupe qui descend), en 0,7 s, dans les deux sens.
- **De bas en haut** : palier au fond du pied (la tige y est tenue, un écrou, un circlip : c'est la preuve de « fixée en bas »), tige d'un centimètre, bague de guidage au bas du tube, chambre basse, **piston** avec son **joint** noir dans une gorge, chambre haute, **valve** (clapet conique, siège, pointeau vert qui dépasse en haut et que la manette pousse), cône dans la plaque. Entre la paroi et le cylindre intérieur : le **canal** (r 1,9 → 2,1), avec deux trous en haut et en bas.
- **Le gaz** : points serrés, petits, nets, qui frémissent. `gaz` 1 : le haut **serré et vert**, le bas pâle ; `gaz` 0 : **même densité, même couleur** des deux côtés. Dose le vert : aujourd'hui, à 34,6, le haut fait un néon ; on doit voir des points. `rouge` 1 : signal.
- **Le passage** : il suit `gazDessous(descente)`, rien d'autre. Valve ouverte : par le canal. Valve fermée : **par le bord du piston**, `usure` 0 → 1 y ouvre un vrai jour (joint aminci, ébréché, un peu décollé d'un côté, celui de `A.joint`) où les points défilent en file, sans traînée.
- `fleches` : deux flèches vertes le long du tube, celle du haut plus longue, 0 → 1 en poussant ; plates et sobres, dans notre trait.
- `hi…` : la pièce nommée s'éclaire (lumière d'encre), les autres baissent d'un ton. Une à la fois.
- **L'ouverture** : `PIECES` donne les courses (valve, tube, demi-tube, bague, joint, demi-fourreau). Le tube reste plein de gaz, la tige et le piston restent debout. **Le plan le plus soigné du film** : planche dédiée 13,2 · 13,35 · 13,5 · 13,65 · 13,85 · 14,1 · 14,35 · 14,55, à côté du 064. Sans traînée floue (faiblesse du 082) : si une pièce file, étale sa course, ne la raccourcis pas. Tu peux proposer d'autres nombres sous « À changer ailleurs ».
- **Images à réussir** : l'ouverture · 1,0 (fermée, sous l'assise) · 7,8 = 12,37 (raccord A) · 14,9 (piston) · 17,2 et 18,4 (tige, son attache) · 20,6 (le tube monte autour) · 22,6 (la tige prend de la place) · 25,83 = 27,53 (B) · 29,2 (la valve se ferme) · 30,93 = 34,6 (C) · 36,4 et 38,0 (le bord usé, le gaz qui passe) · 41,5 (le tube ouvert dans la chaise pleine) · 43,2 (tout est dessous).

## personne.js

**À construire : quelqu'un de crédible.** `buildPersonne() → { group, A: { tete, menton, cul }, update(p, time, px) }`. Le bouchon est un mannequin aux bonnes places : mains sur le bureau (`MAINS`), pieds au sol, bassin sur `assiseY(descente) + 8`. **Tout le film tient à lui : s'il est « pâte à modeler », le film est raté.**

- **Entier, habillé** : sweat à capuche épais (capuche posée sur les épaules, plis aux coudes et à la taille, bord-côte, poches), jean, baskets ; **casque audio sur des cheveux longs ou mi-longs** (masse en mèches, pas une calotte). Le visage n'est jamais montré : trois quarts dos ou profil dans l'ombre ; peau mate, oreille sous le casque, ni œil ni bouche. Âge et genre indécis, proportions justes (assis, tête à 82 cm au-dessus du bassin).
- **Des surfaces continues** : pas de boules aux articulations, pas de capsules : manches et jambes en gaines lissées (sections le long de l'os, un pli qui se creuse du côté fermé). Les mains : petites, posées sur la souris et le clavier, doigts groupés ; jamais en gros plan.
- **Il RÉAGIT, c'est l'accident** : `elan` 1 : le siège s'est dérobé : bassin décollé de 2 à 3 cm, épaules qui montent aux oreilles, coudes qui s'ouvrent, tête qui rentre puis part un peu en arrière, cheveux, capuche et cordons **en retard vers le haut**, talons qui se lèvent. `elan` −0,35 : il s'écrase : épaules basses, menton qui pique, cheveux qui retombent. Les cheveux et la capuche ont un retard de plus que le corps (une fonction de `elan`, pas d'horloge).
- Les mains **restent sur le bureau** quand l'assise descend : ce sont elles qui ouvrent les bras et remontent les épaules ; les pieds restent au sol : les genoux montent.
- `debout` 1 → 0 : il s'assoit (debout devant la chaise, bassin qui recule, buste qui se penche) ; une vraie trajectoire, pas une translation. `geste` 1 : la main droite quitte le bureau et va à la manette (x 33, y assise − 5, z 3), le bras le long de l'accoudoir **par l'extérieur**.
- `xray` 1 : silhouette de **verre** continue (`glass` + `asShell`), à peine là ; `personne` 0 → 1 la fait apparaître (30,0 : quelqu'un s'assoit sur le tube).
- **Images à réussir** : 0,0 · 0,1 · 0,3 · 0,6 · 1,0 · 1,5 (la chute, planche dédiée au cadre de `POSE0`, et à celui de la candidate 4) · 10,5 (profil, le bureau qui monte vers le menton) · 41,3 · 41,6 · 41,9 (climax) · 47,5 (il remonte l'assise à la manette) · 52,5 (profil, la question) · 53,4 · 53,9 (il se rassoit).

## chambre.js

**À construire : le lieu, la rue, et TOUTES les lumières.** `buildChambre() → { chambre, rue, rig, A, update(p, time, px), light(stage, p, time) }`. La lumière du bouchon marche déjà (éclairé 32 à 50 %) : c'est ton point de départ, garde le mur ambré derrière le profil.

- **La chambre-bureau** : bureau de bois avec câbles, grand écran allumé (une image abstraite, douce : des fenêtres d'interface sans texte ni logo, pas un rectangle blanc ; il est la deuxième source du film, il fait le contre-jour de la personne), clavier, souris, tasse, lampe ; étagère de livres, lit défait, tapis rond, prise et multiprise, chaussons, un cadre, une guirlande au mur. Tout ce qui est au ras du sol compte : la caméra y est. Rien entre l'objectif et la chaise pour az −96 → −20.
- **Le sapin** est celui du 082, importé tel quel (`buildSapin().vert`, vert, guirlande allumée) : déjà en place, il ne se remodélise pas. S'il pèse trop (`look` en ms), baisse ce que tu peux par ses nombres, pas par une copie.
- **La fenêtre sur la rue** : nuit, façades, lampadaire, un peu de neige sur l'appui ; mêmes éléments que `rue`, vus de haut. La boucle part d'elle (59,88) et recule dans la pièce : ce trajet doit rester propre (`VIEW.fenetre` → `POSE0`).
- **`nuit` ≥ 0,5** : la pièce disparaît, le même parquet dans une poche de lumière chaude, un halo derrière la colonne où que soit la caméra. Aujourd'hui le parquet est trop présent et vire au violet à droite : assombris-le hors d'un cercle de 60 cm, garde une ombre portée douce.
- `trait` : un trait vert fin, vu de profil, à la hauteur de l'assise pour `traitY`, avec deux petits repères : la question (« elle tient… ou elle descend ? ») se lit dessus. Il ne traverse pas le corps.
- **`rue`** (repère à elle, 55,41 → 59,88, sous le panneau : le sujet est entre y 800 et 1160) : **au premier plan, dans l'entrée, la clé** sur un meuble (petite lampe, `cle`) ; par la porte ouverte ou la fenêtre, la rue la nuit et **une voiture vide, de face**, pleine, sombre, dont les phares s'allument sur `phares` (0 → 1, sur « démarre »), un peu de buée à l'échappement. Bouchon très brut. **Ne rien montrer du procédé** : ni personne, ni boîtier, ni antenne, ni onde. Pas de calandre ni de logo reconnaissables. Une voiture existante peut s'importer si elle est pleine et tient à 270 px (`docs/catalogue.md` → « Route ») ; sinon, une silhouette soignée dans la lumière du lampadaire.
- **La lumière (`light`)** : `lampe` 1 le soir ; `ecran` ; les deux premières secondes sont **les plus claires du film** : personne, dossier et assise ≥ 25 % (visé 45 %) ; le dessous de l'assise et la colonne débouchés par `SOL`. Une ombre portée franche sous la chaise : elle descend avec elle, c'est ce qui rend la chute visible.
- **Images à réussir** : les quatre candidates (`docs/083-premiere-image.json`) · 5,0 (passage de la pièce au halo) · 13,2 (halo) · 10,5 · 41,5 · 48,8 · 54,3 · 57,3 et 58,7 (rue) · 60,3 et 61,0 (la boucle).
