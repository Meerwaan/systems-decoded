# 053 · `src/tram.js` — journal du décor

Agent decor, 20/11. Fichier : `episodes/053-carte-sans-contact/src/tram.js` (≈ 60 Ko), API du bouchon gardée telle quelle (`buildTram() → { group, A, update(p, time, px) }`, mêmes ancres, même orientation de `A.card`, `A.term`, `A.reader`). Planches : `.cache/planches/053/tram/` (a, dbg, b, c, d).

## Ce qui est construit

- **Le module** (12 m) aux rayons X : parois et plafond en plans de verre sans reflet de softbox (un plan s'allumerait d'un bloc : voile blanc vu sur la planche a), cadres en **tubes de lumière jamais plus fins que 1,9 px** (`rods`, idiome des tubes de `L03/cabine.js`) : bas de caisse, plancher, allège, linteau, toit, trumeaux tous les ≈ 165 cm, jambages des portes, intercirculations aux deux bouts avec leurs soufflets qui s'éteignent. Barres verticales (`TRAM.poles` + la tienne, voir plus bas), mains courantes du plafond et barres de jambage des portes : tubes de verre. Sièges en bout : contours. Plancher : une grille (25 cm) qui fond avant de devenir plus fine que ses pixels. Plafond : deux bandeaux de lumière (quads, encre 0,55).
- **Tout ce verre et ces traits fondent dans le noir avant l'en-tête** : un fondu sur la hauteur d'écran (`uTop` = NDC 0,34 → 0,55, plancher 0,03), et près de l'objectif (`uNear`, par matière). Contraste : `check` passe 69/69 (le bouchon échouait à 5,0 et 45,4 s).
- **Deux portes doubles** sur la paroi +z, vantaux de verre + cadres + fenêtre + joint, qui coulissent vers l'extérieur (`doors`).
- **Le plan de ligne** au-dessus de la première porte : plaque sombre pleine, tracé, sept arrêts (passés pâles, à venir en anneau), « ici » (point blanc + flèche vers le bas) qui glisse avec `arrive`, **l'arrêt suivant en signal qui respire** (période 1,7 s, anneau + halo + onde lente) avec `nextStop`. Le plan se lit de +x vers −x (de gauche à droite vu de l'intérieur) : l'arrêt suivant est à −x de « ici ».
- **La rue** des deux côtés, périodique sur 72 m, enroulée dans le vertex shader par `run` (pièce par pièce, fondue avant de sauter) : réverbères tous les 15 m (cœur de lumière + traîne), deux rangs de façades en traits (arêtes, étages), fenêtres allumées éparses (encre 0,1–0,3). Bordures de trottoir fixes. Les seize sous-images du plateau la floutent.
- **Le quai** (`quay`) : dalle de verre, grille de 50 cm sur le dessus, arête du quai en trait ; il arrive de +x et s'arrête (`x = 1800·(1−q)²`). Le passant est dessus et glisse avec lui.
- **La foule** : 18 corps de verre (16 debout, 2 assis sur les sièges +x), semés (`CROWD.seed`), cuits en UN maillage (une coquille) avec deux poses par corps (droit / penché vers +x de 5 à 10°), mélangées par `brake` dans le vertex shader, plus un léger roulis propre à chacun (`uTime`, phase semée). Mains : à la barre la plus proche, ou à la main courante au-dessus, ou sur une sangle de sac, une poche, rien. Placement : hors de six couloirs de caméra (`CORRIDORS` : wide, aisle −72 et −90, quay, door, ta sortie, devant ta hanche jusqu'à x −110), hors du vestibule de la première porte, à 50 cm les uns des autres. Plus terne que toi et l'inconnu (rim 0,22 contre 0,36 / 0,34).
- **Les cartes des autres** (`cards`) : une par poche (avant droite / gauche, arrière, sur la cuisse des assis) et une dans la poche arrière de l'inconnu = 19 + la tienne = « vingt poches, vingt cartes ». Petites, sombres, **arête encre de deux pixels quelle que soit la distance** (shader sur les UV) : de loin, chacune devient un petit point encre ; la tienne seule est verte (planche b, « rame cards » : on la trouve d'un coup d'œil).
- **Toi** : verre, près de la porte, face à +x, **les deux mains sur une barre de vestibule** (−200, 2) devant toi à gauche — la main droite est loin de la poche. Penche vers l'avant avec `brake` (les mains restent sur la barre), roule un peu avec `press`. Ton verre s'éteint quand il approche de l'objectif (`uNear` 6 → 62 cm) : sur les gros plans la carte pleine gagne.
- **Ta poche** : une poche de jean en verre autour de la carte (forme découpée, ouverture en biais), son contour cousu en traits et deux surpiqûres en tirets.
- **L'inconnu** : verre, à ta droite ; plus près avec `press` (et penché sur toi), plus loin tant que le sac est loin (`gap` > 10 : +0,75 cm par cm). Main droite : pendante sac loin, à la main courante dès qu'il se colle à toi (`gap` 32 → 14). **Main gauche gantée** (une moufle de verre plus brillante, l'index tendu, le pouce, la manchette) : tenue derrière le terminal ; pendant `typing` elle passe par-dessus et tape quatre touches des deux rangées du bas (pics à `typing` = (i + 0,35)/4 ; touches [rang, colonne] : [2,0] [3,1] [2,2] [3,1]). Sa carte dans sa poche arrière. `leave` : il se tourne vers la porte, marche (jambes qui alternent), sort, monte sur le quai et part vers −x.
- **Le sac** : verre arrondi (34 × 26 × 13), ouverture et coutures en traits, bandoulière en quatre segments (sac → poitrine → épaule droite → dos → sac) recalculés à chaque image. Il entoure le terminal : sa paroi est entre le terminal et toi (`min(0,45·gap, 3 + 1,6·main dedans)` cm devant la face) ; `press` l'écrase (−38 % d'épaisseur, +7 % de largeur) ; `leave` le fait passer de ta hanche à la sienne (il tourne avec lui), `A.term` suit dedans.
- **Le passant** : verre, sur le quai, apparaît (`passant` 0 → 0,35) puis lève le lecteur à la vitre de la main gauche (0,3 → 1) ; `A.reader` est dans sa main.

## Les nombres de l'état, chez moi

`shell` tout le module, la rue, le plan · `crowd` la foule (et ses cartes) · `you` ton verre · `pocket` la poche · `stranger` l'inconnu et son gant · `bag` le sac et sa bandoulière · `cards` les 19 autres cartes · `run` la rue (m) · `brake` la foule penche (morph), toi et l'inconnu aussi · `gap` le terminal (et le sac, et la distance de l'inconnu, et sa main droite) · `press` le sac écrasé, l'inconnu collé et penché · `typing` la main gantée devant les touches, quatre frappes · `leave` la sortie · `doors` les vantaux · `quay` le quai qui arrive (fondu 0 → 0,3) · `passant` le passant puis son bras · `nextStop` la respiration de l'arrêt suivant · `arrive` « ici » qui glisse.

## Poses (vérifiées sur planche)

- **(b) « à travers toi »** = `POSE0` tel quel : la carte et le terminal derrière, le sac en contour. La rue ne se voit presque pas derrière : l'image est à la carte et au terminal.
- **(d) « l'allée »** : à az −72 la caméra est à 4 cm de la barre (−330, 70) de `plan.js` → voile blanc plein cadre. **À az −90 elle marche** (allée de verre qui file vers le fond, foule des deux côtés, sac au centre) : `{ tx: -224, ty: 88, tz: 35, d: 116, az: -90, el: -3, fov: 50, shift: 140 }` (carte petite, comme l'architecte l'avait noté).
- **Tram bondé** : `VIEW.wide` tel quel (gap 40 puis 10) : la foule serrée, le sac et le terminal au centre, la grille.
- **Le sac et la main** : `VIEW.bagUp` (el 20) met la carte devant la main : on ne voit pas le gant. Mieux, vérifié : `{ tx: -222, ty: 86, tz: 42, d: 46, az: 150, el: 40, fov: 34, shift: 120 }` — la main gantée passe sur le clavier.
- **Le plan de ligne** : à `VIEW.lineMap` (tx = centre du plan, d 100) l'arrêt suivant tombe au bord droit du cadre. Vérifié : `{ tx: -258, ty: 215, tz: 115, d: 120, az: 174, el: -17, fov: 34, shift: 60 }` (« ici » à gauche, l'arrêt suivant à droite).
- **La rame d'en haut** : `VIEW.rame` tel quel : les cartes en petits rectangles encre, la tienne verte.
- **Le quai** : `VIEW.quay` tel quel : à travers la vitre, le passant en verre, le lecteur levé.
- **Les portes** : `VIEW.door` cadre la sortie jusqu'à `leave` ≈ 0,6 ; à 1 l'inconnu est en (−290, 30, 246), hors cadre à gauche. Pour le garder : viser `tx -265, ty 100, tz 150`, d 360.
- **La secousse** : de face (az 101) le penché va vers l'objectif et ne se lit pas ; à d 110 la caméra tombe sur la barre (−120, 40). **Vérifié (planche e)** : de ton côté gauche, `{ tx: -226, ty: 100, tz: 48, d: 150, az: -160, el: 8, fov: 40, shift: 130 }` — le sac de verre écrasé contre ta hanche, le terminal et ta carte dedans, ton corps de verre autour : « le sac s'écrase contre toi » se lit ; le penché, lui, reste discret à cette distance.

Images lues : 30 (planches a 8, dbg 2, b 8, c 8, d 2, e 2). `npm run check -- 053` passe (contraste 69/69).

## Ce qui n'est pas au niveau

- Les gros plans de profil (`VIEW.profile`, `macro`) sont dominés par le terminal plein et la carte : mon verre y est éteint par la distance (voulu), mais je n'ai pas pu juger « la poche, le tissu, le sac » à 270 px dans ces poses-là (budget d'images).
- La main gantée se lit (pose bagUp el 40), mais reste du verre sur un terminal plein : un éclairage d'un acte (`litCoilT` ou un `chip`) l'aidera.
- Le premier acte (b) : la rue derrière la carte est presque invisible (elle est cachée par le terminal et le sac) ; le mouvement de l'image 1 vient des anneaux du terminal, pas de la rue.

## À changer ailleurs

- `src/plan.js` → `TRAM.poles` : ajouter `[-200, 2]` (la barre de vestibule que tu tiens des deux mains ; `tram.js` l'ajoute déjà s'il ne la trouve pas — aucune barre de `plan.js` n'est à portée de bras de `YOU`).
- `src/world.js` → `VIEW.aisle` : `az: -90` (au lieu de −72 : la caméra est dans la barre (−330, 70)).
- `src/world.js` → `VIEW.bagUp` : `{ ...P, tx: PX + 2, ty: PY + 2, tz: PZ + 9, d: 46, az: 150, el: 40, fov: 34, shift: 120 }`.
- `src/world.js` → `VIEW.lineMap` : `{ ...P, tx: TRAM.lineMap.x - 8, ty: TRAM.lineMap.y - 1, tz: TRAM.lineMap.z - 1, d: 120, az: 174, el: -17, fov: 34, shift: 60 }`.
- `src/world.js` → `VIEW.door` : `tx: TRAM.doors[0].x - 15, tz: 150, d: 360` (l'inconnu reste dans le cadre jusqu'au bout de `leave`).
- `terminal.js` (pour l'accord des frappes) : le doigt touche à `typing` = 0,09 · 0,34 · 0,59 · 0,84 les touches [rang, col] [2,0] [3,1] [2,2] [3,1] ; une touche qui s'enfonce à ces instants-là tombe sous le doigt.
- Suggestion (pas indispensable) : `QUAY.y` 30 met le quai 30 cm au-dessus du plancher d'un tram à plancher bas (l'inconnu monte une marche) ; un quai à niveau serait `QUAY.y: 0`, `PASSANT.at[1]: 0`, `PASSANT.reader[1]: 115`. `tram.js` lit `plan.js` et suit.
