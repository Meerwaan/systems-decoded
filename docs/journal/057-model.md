# 057 · Machine à laver — journal du décor `model.js`

2026-11-21. Agent `decor`, fichier `episodes/057-machine-a-laver/src/model.js` (le système : la machine entière).

## Lu
recette-agents, regles-image, `057-decors.md` (haut + § model.js), journal de l'architecte, `plan.js`, `world.js`, le bouchon, `build3d.js` (API), 047 `cuve.js` (idiome du verre d'une machine : `asShell` 21, ordre de la cuisine 24).

## Fait (52 Ko : une écriture, puis corrections par script)
API du bouchon gardée telle quelle (export, `update(p, time, px)`, nombres lus, `parts`, `A`). Rien d'alloué dans `update` (couleurs recalculées seulement quand un `lit*` change ; `ex` et `setArrow` hors de `update`). Textures fabriquées dans le fichier, semées (pas de `Math.random`) : trous du tambour (mipmappés), béton (nuages, granulats, pores), point de lumière.
- Carrosserie aux rayons X (`glass` + `asShell` 21) : caisse arrondie, joints fins (dessus, bandeau, plinthe, trappe du filtre, panneau arrière, ses trois trous, ses vis), hublot (anneau `lathe` + verre bombé où se reflète la boîte à lumière, coque 19), poignée, charnières, bandeau (bouton et son repère, afficheur, trois touches), quatre pieds pleins (patin, tige, contre-écrou).
- Ensemble suspendu plein, trois gris : cuve plastique en deux moitiés jointes par une bride et quatorze goujons (couture), moyeu et six nervures au dos, pattes des ressorts et des amortisseurs, bossages des boulons ; soufflet plissé ; tambour inox perforé, fond embouti, lèvre brillante, trois aubes ; linge en dix paquets ; béton : dalle en selle (dessous creusé au rayon de la cuve) + anneau en C ouvert en bas, gris clair mat, pores, arêtes cassées, deux lamages ; quatre longs boulons ; deux ressorts hélicoïdaux (11 spires, lisibles) et leurs pattes sous le dessus ; deux amortisseurs télescopiques et leurs pattes sur le socle.
- Trois boulons de transport (tête hexagonale signal émissive, rondelle, tige de 10 cm, entretoise claire), caches.
`npm run check -- 057` passe (0 erreur).

## Ce que fait chaque nombre ici
- `cab` fondu de la carrosserie, du hublot, du bandeau, des pieds (0 sur l'établi). `walk` avance +z et tourne (WALK.turn) ; `knock` bonds (KNOCK.hop, demi-sinus : un choc à chaque retombée), roulis, un peu de tangage.
- `sway` balancement de l'ensemble suspendu ; ressorts (s'étirent) et amortisseurs (la tige coulisse) suivent à chaque image ; ancres `springL/R`, `damperL/R` au milieu de chaque jambe.
- `rpm` ≥ 200 : l'inox perforé devient un cylindre lisse (les trous ne tournent jamais : pas de scintillement). `drum` (tours) fait tourner aubes, linge et flèche (stroboscope). `clump` 0 couronne de dix paquets encre → 1 boule signal (ancre `laundry`). `pull` longueur de la flèche (32 cm, glow 1,5, dessinée par-dessus tout).
- `through` : cinq chemins signal (trois boulons → panneau arrière → arêtes → les quatre pieds ; un cinquième jusqu'au coin cabossé), une tête lumineuse puis la trace ; de 0,62 à 0,92 les arêtes et le verre de la carrosserie virent au signal, les pieds s'allument. `soak` : quatre têtes veille qui partent de la cuve et meurent dans ressorts et amortisseurs (+ lueur veille des ressorts en cloche).
- `bolt` : 0 vissés ; 0,5 tiges sorties de ≈ 6 cm (l'entretoise claire fait lire la tige) ; 0,82 → 1 ils tombent et se couchent sur le carrelage derrière la machine (décalés de 0,04 l'un après l'autre). `caps` : bouchons qui sortent (échelle + fondu). `litBolts` : têtes émissives + le point rouge qui se lit À TRAVERS la machine (sprite sans test de profondeur), éteint dès que le boulon sort.
- `dent` : plis signal sur les deux faces, l'arête du coin pliée, trois éclats qui tombent au sol à 0,3 / 0,5 / 0,7 et y restent.
- `skin` 0 : cuve de verre (coque 14), ses arêtes restent à 35 %. `hang` ressorts et amortisseurs. `solo` : tout en fantôme (0,15) sauf le béton ; linge et flèche au carré (0,02 : la boule rouge ne vole plus l'œil).
- `explode` (établi seul), échelonné : dalle +26 en y, ses boulons +48 (au-dessus d'elle) ; anneau en C +40 z / −8 y, ses boulons +58 devant lui ; moitié avant de la cuve +22 z, arrière −20 ; soufflet +27 ; tambour et linge au centre.
- `twin` : cuve jumelle sans béton (mêmes géométries, ses matières, verre selon `skin`), sa boule et sa flèche. `shove` : le coup le long de la direction de la boule (`drum`) — la nôtre 3 cm / 1°, la jumelle 10 cm / 6°, retour seul. `weight` : chute accélérée jusqu'à 0,78, écrasement amorti, s'enfonce de 0,5 cm, ombre au sol, anneau de tassement fugitif.
- `litWeights` : arêtes du béton du sombre au veille (pleines dès 0,38), souffle veille sur le béton à 1. `litSprings`, `litTub` (arêtes + teinte du verre), `litDrum`, `litCab` (arêtes veille, verre teinté à 55 %).

## Planches (30 images lues sur 30)
1. `p1` (8, bare) : la machine se lit ; béton « terrazzo » trop moucheté → pores et granulats divisés par trois ; tambour lissé trop sombre → acier plus clair, moins métallique ; pieds signal trop forts à `through` 1 → 0,5 / 0,18.
2. `p2` (8, bare) : établi très lisible (`compare`, `weight`, `face`) ; `rise` trop grand ; `heart` doit cadrer les deux blocs.
3. `p3` (8, avec en-tête) : `drum` excellent (le hublot plein, la boule, la flèche) ; `climax` à `through` 1 : toute la carrosserie signal ; `foot` (az +28) illisible (l'intérieur vu à travers le coin) ; `rear` voit les tiges en bout ; `exploded` : dalle sous l'en-tête ; en `solo`, la boule rouge fantôme distrait → corrigé.
4. `p4` (6) : `rise`, `rear` (az −122, tiges en travers), `back` (boulons tombés, caches), `heart`, `exploded`, `foot` (az −26) lus.

## Poses (À changer ailleurs → world.js, VIEW)
Vues telles quelles sur le vrai décor et gardées : `hook` (POSE0), `back`, `wide`, `free`. Les autres ci-dessous : la valeur vue est dans le commentaire ; la ligne décale d'un cran (`shift` ou `d`) ce que la dernière planche montrait, sans être revue.
```js
  rise: { ...P, tx: 0, ty: 56, tz: 4, d: 420, az: -40, el: 8, fov: 34, shift: 150 }, // vue à d 390 / shift 130 : pieds à ≈ 1 300
  foot: { ...P, ...CLOSE, tx: 14, ty: 14, tz: 30, d: 190, az: -26, el: 5, fov: 34, shift: 30 }, // vue (walk 8 ajouté à tz) : bas du hublot, coin plié, éclats sur le carrelage
  rest: { ...P, tx: 0, ty: 44, tz: 0, d: 500, az: -40, el: 14, fov: 30, shift: 90 }, // vue à shift 60 (un peu basse)
  rear: { ...P, ...CLOSE, tx: 0, ty: 46, tz: -26, d: 240, az: -122, el: 8, fov: 34, shift: 70 }, // vue : à −158 les tiges sont vues en bout
  drum: { ...P, ...CLOSE, tx: 0, ty: 46, tz: 12, d: 150, az: -12, el: 4, fov: 32, shift: 60 }, // vue à shift 20 (le bas du hublot dans les sous-titres)
  climax: { ...P, tx: 2, ty: 40, tz: 12, d: 280, az: -30, el: -9, fov: 52, shift: 60 }, // vue (walk 10 ajouté à tz)
  calm: { ...P, tx: 10, ty: 58, tz: 20, d: 580, az: -28, el: 10, fov: 34, shift: 80 }, // vue à d 640 / shift 60 (machine petite)
  whole: { ...P, tx: 0, ty: 29, tz: 0, d: 300, az: -36, el: 12, fov: 30, shift: 180 }, // vue à shift 200 (un peu haute)
  exploded: { ...P, tx: 0, ty: 50, tz: 14, d: 520, az: -34, el: 16, fov: 30, shift: 30 }, // vue à d 500 / shift 60 : les boulons du haut frôlaient l'en-tête
  heart: { ...P, ...CLOSE, tx: 0, ty: 42, tz: 6, d: 290, az: -36, el: 18, fov: 30, shift: 175 }, // explode 0, solo 1 ; vue à d 270 / shift 150 (un peu basse)
  face: { ...P, tx: 0, ty: 29, tz: 0, d: 300, az: -12, el: 6, fov: 30, shift: 160 }, // vue à shift 180 (la dalle à ≈ 360)
  weight: { ...P, tx: -30, ty: 24, tz: 8, d: 450, az: -18, el: 8, fov: 30, shift: 180 }, // vue à d 500 / shift 190 (petit)
  compare: { ...P, tx: 45, ty: 28, tz: 0, d: 490, az: -14, el: 10, fov: 30, shift: 180 }, // vue à d 540 / shift 190 (petit)
```
États qui vont avec : `drum` → rpm 1 400, clump 1, pull 1, drum ≈ 0,15 ; `face` / `compare` → skin 0, clump 1, pull 1, drum 0,25 (flèche vers +x) ; `weight` → drum 0,75 (la flèche pointe le poids) ; `rear` → bolt 0,5, litBolts 1 ; `free` → bolt 0,93 → 1, sway 1, soak, litCab 1 ; `climax` → knock 1, through 1, dent 1, clump 1, pull 1.

## Pas encore au niveau (dit franchement)
- `foot` se lit (coin plié signal, éclats sur le carrelage, bas du hublot) mais l'intérieur de la machine se voit à travers le coin de verre : c'est le plan le plus faible.
- Dans la scène (mood 1), la cuve sombre prend une teinte brune : de dos (`back`, `rear`), c'est un disque sombre sur fond sombre bordé de traits — les têtes rouges le sauvent ; `litTub` 0,3 l'aiderait.
- Les caches (`caps`) sont petits et sombres : à 270 px, on voit surtout que les têtes rouges ont disparu.
- Dans l'éclaté, les boulons de l'anneau et le soufflet sont petits.
- Le coin cabossé est dessiné (plis, arête pliée), pas déformé dans le verre.

## À changer ailleurs
1. `episodes/057-machine-a-laver/src/world.js`, `VIEW` : remplacer les 13 lignes ci-dessus (même clé) ; `hook`, `back`, `wide`, `inside`, `free` inchangées.
2. `docs/catalogue.md`, la fiche `057/model.js` (aujourd'hui « buildModel() · à décrire ») : « **model** `057/model.js` — lave-linge frontal 60 cm : carrosserie aux rayons X (hublot bombé, bandeau), ensemble suspendu plein (cuve en deux moitiés, tambour perforé / lissé au-delà de 200 tr/min, linge couronne → boule, contrepoids en béton dessus et devant + boulons, ressorts, amortisseurs), trois boulons de transport ; marche, coups, balancement, coup qui traverse / encaissé, coin cabossé ; établi : éclaté, `solo` béton, jumelle sans béton, poids de 500 kg. `buildSystem()` ; VIEW : hook rise back rear foot drum rest free whole exploded heart face weight compare. »
