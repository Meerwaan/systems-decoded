# 087 · Le grille-pain — les décors

Contrat : `episodes/087-grille-pain/src/plan.js` (cotes, courses, ouverture) et `world.js` (`FIRST`, `VIEW`, `apply`). Chaque fichier existe en **bouchon qui tourne**, avec son API définitive : tu refais le corps, jamais les exports, les signatures ni les nombres lus. **Lis ce haut, puis ta section seule.**

**Quatre agents en parallèle** : 1 · `grillepain.js` (le héros ET le mécanisme, un seul agent) — 2 · `personne.js` puis `cuisine.js` — 3 · `tranche.js` — 4 · `second.js`, `fiches.js`, `poele.js`.

## Le haut commun

- **L'histoire en une image** : ton grille-pain fume, la tranche est coincée ; est-ce que le courant est coupé ? Dedans, une pièce de la commande a un peu de jeu, et c'est elle qui écarte les contacts.
- **C'est la demande d'un abonné** : voir l'intérieur. Des pièces de métal **pleines, grandes, claires, posées, avec reflet et ombre**. Rayons X : une seule phrase du film (`xray`, 13 → 15 s). Partout ailleurs, on voit dedans par une **coupe franche** (`coupe`) ou par l'éclaté.
- **La barre** : `docs/standard-064.md`, `docs/standard/064-planche.jpg` à côté de ta planche, à 270 px. Point de départ : `.cache/planches/087/architecte/p4.jpg` et `p5.jpg` (bouchons) : on ne descend pas en dessous.
- **Repère** : origine sur le plan de travail, sous le grille-pain ; y 0 = le plan ; mur à z −30 ; caméra côté +z. az 0 regarde le long flanc, **az +90 la face du levier (+x)**. Le mécanisme se filme entre az 30 et 80 ; la fenêtre est derrière à gauche à partir d'az 56.
- **La lumière** : la clé du plateau EST le soleil (de −x, +y, +z). Le flanc est éclairé, la face du levier est à l'ombre douce. Un jeu fixe de lampes, jamais recréé : la clé, l'appoint de la fenêtre (`cuisine.js`), les fils de chaque appareil (`grillepain.js`, un par `buildEntrailles`), le poêle. On règle l'intensité, on ne bascule jamais `visible` d'une lampe (recompilation).
- **Couleurs** : crème et acier pour le tien ; **signal = les fils qui chauffent**, vert `veille` = l'aimant alimenté (et l'arc du temps), rien d'autre n'émet. Au plus un élément lumineux par plan.
- **L'autopsie se joue dans la même cuisine**, un ton plus bas (`room` 0,42) : pas d'établi, pas de grille au sol.
- `update` est appelée seize fois par image : pas d'allocation, pas de `Math.random`, tout vient de `p` et de `time`.
- **Interdits** : aucun couteau ni fourchette, nulle part ; aucune main près de la fente ; personne en gros plan ni coupé par le cadre ; aucune flamme sur le pain ; aucune marque ; aucune cote affichée ; lueur des fils **mourante** (`fils` 0,18) dans l'accroche et la scène, jamais vive ; aucun texte « de 1 à 6 » autour du bouton.
- **Regarder** : `npm run look -- 087 --file <essais.json> --out .cache/planches/087/<ton fichier>/x.jpg --cols 4`. Les squelettes d'actes donnent déjà les plans : un instant sans `pose` suffit ; `"state": { … }` force un nombre. Si le build casse ailleurs, attends trente secondes. Personne ne lance `voice` ni `sons`.

## grillepain.js

**À construire : LE héros, et tout ce qu'il a dedans.** Exports : `buildEntrailles() → { group, parts, A, light, mats, update(n) }` (tout l'intérieur, sans coque : `second.js` s'en sert), `buildGrillePain() → { group, A, lights, update(p, time, px) }`, `metal(color, o)`, `wall(o)`, `lid(o)`. Deux instances de `buildEntrailles` vivent dans la scène : chacune a ses matières.

**L'extérieur** : un grille-pain que tout le monde a eu, deux fentes, **émail crème**, arêtes et épaules bien rondes (le bouchon a un toit plat et des angles vifs : c'est le premier travail), plaque de dessus et jonc chromés, pieds noirs, la face du levier avec sa coulisse, le levier noir, le bouton de dorure chromé. Reflet long sur l'épaule, dégradé du crème au gris sur le flanc : c'est la carlingue du 064. Les fentes ont une vraie lèvre et un fond : on y descend (4,9 s).

**Le mécanisme** (derrière la face, de la cloison x 6 à x 13,6 ; ses vraies liaisons sont dans `plan.js`) :
- **Trois états séparés, jamais un seul** : `levier` (la pièce du levier : bouton, étrier en C, plaque d'acier, doigt), `chariot` (collier, platine, deux bras sous les fentes), `contact` (la lame du haut). 1 en bas ou fermé, 0 en haut ou ouvert.
- **Le jeu** (`PLAY`) : l'étrier en C entoure le collier du chariot. Il peut monter de ≈ 1 cm avant de le toucher. Chariot bloqué (`STUCK`), l'étrier remonte seul (`FREE`), son doigt quitte la lame, la lame s'ouvre. **Ce vide entre l'étrier et le collier doit se voir** à 270 px dans `VIEW.climax` et `VIEW.meca` : collier nettement plus clair que l'étrier, ou l'inverse.
- **Aimant** : bobine de cuivre (vraies spires, fil verni), étrier et noyau d'acier ; la plaque d'acier pend sous le bras du levier et se colle à `levier` 1. `aimant` 0 → 1 : le courant court dans les spires, en vert, lentement. Le bouchon a trois anneaux néon : à remplacer.
- **Ressort** autour de la tige : il s'écrase à `levier` 1, se détend à 0. Le bouchon l'étire en échelle et le fil s'aplatit en rouleau : garde la section du fil (hélice recalculée au shader ou par sommets).
- **Contacts** : deux lames de laiton, deux grains, un bloc noir ; la lame du haut fléchit, elle ne pivote pas comme une porte. LE plan du film : arêtes nettes, reflet qui glisse, ombre d'une lame sur l'autre.
- **Fils** : ruban plat enroulé sur la plaque de mica (translucide, un peu nacrée), trois plaques. `fils` 0 = gris métal · 0,18 = rouge sombre qui meurt · 1 = orange franc, plus vif au milieu qu'au bord, qui éclaire le pain et la chambre. En baissant, il passe du rouge au gris, sans clignoter.
- **Grilles** (deux par fente), carte (petite, discrète, vert très sombre), cloison, fond, **tiroir à miettes** plein de miettes.
- `courant` 0 → 1 : une tête de lumière part des contacts, longe la carte, traverse la cloison et entre dans les fils (le bouchon ne dessine rien). `dore` 0 → 1 tourne le bouton ; `arc` montre autour l'arc vert du temps, qui s'allonge avec lui. `hi…` : la pièce nommée s'éclaire (lumière d'encre, pas de néon) et **les autres baissent d'un ton** (à faire).

**L'ouverture** (`explode`, `EXPLODE` et `explodeOf` dans `plan.js`) : coque vers le haut, face, levier, chariot, ressort et tige vers +x, aimant et contacts, plaques et grilles en z, tiroir par −x ; la tranche ne bouge pas. **C'est le plan le plus soigné du film** : planche dédiée 16,2 · 16,4 · 16,55 · 16,7 · 16,85 · 17,0 · 17,2 · 17,4, à côté du 064. Aucune pièce n'en cache une autre dans `VIEW.exploded` ; la face ne doit pas passer devant le levier. Les pièces se tiennent à leur hauteur de montage, leur ombre au sol les suit. À `explode` 0 et 0,01, la même image. D'autres courses te paraissent meilleures ? Écris-les dans ton journal sous « À changer ailleurs » (l'ordre, lui, ne change pas).

**`coupe` 1** : la moitié avant de la coque et la face du levier enlevées net, tranche de tôle claire ; le mécanisme en place, posé sur son fond. **`xray`** 0 → 1 : la coque devient verre, les fils et la tranche restent pleins.

**Images à réussir** : 0,04 et 2,3 (émail, chrome) · 5,6 et 6,9 (dans la fente) · 14,2 (`xray`) · 15,6 (entier, calme : le plus beau portrait) · l'ouverture · 18,3 (levier et chariot) · 20,0 et 25,2 (aimant, plaque qui se colle) · 26,7 (le ressort gagne) · 21,3 (ressort) · 21,9 (contacts) · 22,8 (fils) · 28,4 (bouton) · 30,5 et 31,4 (cycle normal) · 34,4 · 36,8 (la plaque se décolle) · **40,55 · 40,75 · 41,3 (le climax)** · 47,3.

## personne.js

**À construire : quelqu'un, entier.** `buildPersonne() → { group, A: { main, tete }, update(p, time) }`. Un adulte au réveil, 1,72 m, pull ou robe de chambre, pantalon souple, pieds nus ou chaussettes, cheveux en bataille ; debout devant le tiroir à couverts (`WHO.at`), face au mur, vu de profil arrière, **à contre-jour devant la fenêtre**. Toujours entier dans le cadre, tête et pieds.

- `who` 1 : `geste` 0 → 1, le bras se lève vers le tiroir **fermé** (`WHO.hand.over`) ; il s'arrête net sur « Stop », puis recule un peu. `who` 2 : la main pousse le tiroir, elle suit `tiroir` (`DRAWER.out`). Le tiroir ne s'ouvre jamais dans un plan où l'on verrait dedans ; **aucun couvert dessiné**.
- Le bouchon est fait de capsules. Le modèle à suivre : `080-porte-lave-linge/src/enfant.js` (squelette et peaux continues sculptées par champ de distance) : reprends sa méthode avec des proportions d'adulte ; ni œuf, ni quille, ni pâte à modeler. Visage dans l'ombre, jamais détaillé. Liseré de soleil sur l'épaule, les cheveux et le bras ; le bas du corps se détache des façades sombres.
- Un poids qui bascule quand le bras part, un souffle lent : elle n'est jamais une statue.
- **Images à réussir** : 7,9 et 8,4 (le bras part) · 10,3 et 11,0 (il s'arrête, il recule) · 54,0 et 55,8 (le tiroir se ferme).

## cuisine.js

**Presque finie** : c'est la cuisine du 071, recopiée et changée (carreaux ardoise, façades sombres pour que le crème et la fumée ressortent, plan de chêne, fenêtre élargie, tiroir mobile). `buildCuisine() → { group, A: { window, placard, tiroir }, update(p, time, px) }`, lit `room`, `sun`, `tiroir`. **Ne la remodélise pas**, finis-la, après `personne.js` :
- le plan de chêne plus clair et moins orange au ras du regard, un reflet doux sous le grille-pain ; la vraie tache de soleil avec ses croisillons ;
- le matin : dehors, un ciel pâle et bas ; un placard au-dessus (y 56) dont le dessous se lit quand la fumée le touche ;
- l'habillage du 071 (tasse, basilic, pot, torchon) est importé **provisoirement** : à remplacer par un petit-déjeuner (bol, confiture, planche et pain entamé **sans couteau**, torchon), jamais derrière le grille-pain vu d'az 40 à 70, jamais devant la prise A ni la prise B, rien sur x 15 → 80 en avant de z −10 (la fiche et le second appareil s'y posent) ;
- `room` 0,42 : la pièce recule, mais reste un lieu.
- **Images à réussir** : 0,04 · 8,2 · 12,4 (dessous du placard) · 15,6 · 49,2 · 54,8.

## tranche.js

**À construire : la tranche qui tient tout le film, et sa fumée.** `buildTranche() → { group, A: { haut, bord, fumee }, update(p, time, px) }`.

- **La tienne** (`slice` 1) : tranche de pain de campagne, trop haute, trop épaisse, **de travers** (`SLICE.tilt`), coin côté fenêtre qui dépasse. Mie alvéolée, croûte irrégulière, **bord supérieur noirci** qui vire au charbon et mange la mie avec `char` (0,7 = bord noir, mie brune ; 1 = noire aux deux tiers) ; quelques points rouges très faibles au bord, jamais une flamme. On la reconnaît à 270 px, à l'endroit, comme dans l'éclaté où elle reste seule debout.
- `tremble` : elle vibre sous le ressort dès l'image 1 (petits à-coups, un amorti, pas un sinus régulier). `strain` 0 → 1 : elle **se tord** contre les grilles (flexion réelle, une fissure, trois miettes qui tombent).
- `slice` 2 : sortie, à plat sur le plan (`SLICE.side`). `thin` 1 : la tranche dorée d'un cycle normal, fine, appétissante ; elle suit `chariot`.
- **La fumée** : le bouchon fait des points flous. Il faut un corps : une colonne grise qui sort du bord noirci, s'enroule, s'éclaire à contre-jour côté fenêtre, frappe le dessous du placard (y 56) et **s'étale** (`nappe` 0 → 1, un front qui avance et roule au bord). `fumee` 0 → 1. Pistes : la fumée de `082/src/feu.js` et `salon.js`, celle de `081/src/tourelle.js`. Elle passe derrière le titre-choc sans le voiler et ne cache jamais le mécanisme ; dans l'autopsie, un filet.
- `chariot` porte la tranche (`sliceY`, `thinY` dans `plan.js`). En `explode`, elle ne bouge pas : l'état la tient.
- **Images à réussir** : 0,04 · 1,3 · 2,6 · 4,6 (elle bouge dès la première image) · 5,6 et 6,9 (dans la fente) · 11,9 et 12,7 (la nappe) · 17,2 · 31,4 (dorée) · 32,4 (la tienne) · 38,0 et 38,9 (elle se tord) · 47,3 (posée à côté) · 61,3.

## second.js

**À construire : un AUTRE grille-pain, reconnu comme autre en un tiers de seconde.** `buildSecond() → { group, A, lights, update(p, time, px) }`, à `B_AT` (47 cm à droite). Carré, acier brossé et noir, bouton rond, d'une autre époque que le tien ; toujours **ouvert en coupe** à l'avant : on voit ses deux lames **restées fermées** et ses fils rouges. L'intérieur est `buildEntrailles` de `grillepain.js` (importé, il s'améliore tout seul) : tu fais la coque, le levier, sa tranche coincée.

- Lit `second` (là ou pas) et `fils2` (0 éteint → 1 rouge). Ses contacts ne s'ouvrent jamais : c'est sa fiche qui l'éteint.
- Le levier noir du tien ne doit pas s'y retrouver : masque `parts.levier` du bouton ou habille-le (écris la ligne si `grillepain.js` doit te donner une option).
- **Images à réussir** : 41,9 et 42,9 (lames fermées, fils rouges, étiquette au-dessus) · 44,3 (il s'éteint) · 48,8 (à côté du tien : l'un gris, l'autre rouge).

## fiches.js

**À construire : les deux cordons, les deux fiches, les deux prises.** `buildFiches() → { group, A: { ficheA, ficheB, priseA, priseB }, update(p, time) }`. Prise française (deux trous et la broche de terre, puits rond), fiche moulée à deux broches, vraie retenue de cordon, câble gainé souple.

- `plugA`, `plugB` : 0 dans le mur · 0,4 sortie droit devant, **ses deux broches visibles** · 1 couchée sur le plan (`PLUG_OUT`). **Personne ne la tient** : le cordon se tend, la fiche résiste, vient d'un coup, le cordon retombe. Ce geste doit se lire sans main.
- `courant2` : le courant vu dans le cordon du second, qui **se retire** de la prise vers l'appareil quand la fiche sort.
- Le bouchon reconstruit un tube à chaque pas (allocation) : un nombre fixe d'anneaux déplacés. Les anneaux de finition font du moiré sur la fiche noire (52,6) : `userData.finish = false`.
- **Images à réussir** : 9,3 (le cordon jusqu'au mur) · 43,8 · 43,95 · 44,3 (la fiche sort, l'appareil rouge derrière) · 50,1 (les deux) · 52,4 et 53,1 (la prise seule ; à côté, puis dedans) · 55,8 (posée, bien visible).

## poele.js

**À construire : l'annonce, quatre secondes derrière un panneau.** `buildPoele() → { group, A: { vitre, reservoir }, lights, update(p, time) }`, `feu` 0 → 1. Un poêle à granulés dans un salon sombre : corps peint anthracite, vitre, petite flamme vive dans son creuset, **réservoir fermé, plein de granulés, distinct du foyer**, vu par un flanc coupé. L'image ne montre pas ce qui les sépare. Le bouchon a déjà le sol, le mur, le corps, les granulés ; la flamme en cônes est à refaire (la reprise d'une flamme de `082/src/feu.js` suffit). Ni explosion, ni braise dehors. `A.vitre` : la lueur qui, à la coupe, devient celle des fils dans la fente.
- **Images à réussir** : 58,0 · 59,5 · 60,9.
