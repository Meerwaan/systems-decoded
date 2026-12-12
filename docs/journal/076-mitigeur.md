# 076 · mitigeur.js — journal du décor

13/12. Le système : mitigeur thermostatique en barre chromé, colonne, pomme, cartouche (laiton, inox, acier), éclaté.

## Lu
recette-agents, regles-image, standard-064, 076-decors (haut + section), plan.js, world.js, bouchon, build3d (API), finish.js (tête : il enchaîne `onBeforeCompile`), salle.js du 073 (le chrome du 073 : `solid(0xc8ccd0, metal .5, rough .14)`, env du panorama), rendu-064.jpg (1 image).

## Décisions
- **Mécanique (vraie, brevets)** : le corps de l'élément (coupelle) est solidaire du tiroir ; la cire gonfle, le piston (inox) reste en appui sur l'étoile du siège chaud, c'est donc la coupelle ET le tiroir qui reculent vers −x : le tiroir vient claquer sur le siège chaud (spool +1), le ressort de rappel (le plus à l'intérieur) se comprime. Le piston « sort » de la coupelle d'autant (relatif). Course dessinée ×2 (0,6 cm), les deux jeux chaud / froid valent 0,6 − d et 0,6 + d.
- **Coupe (`section`)** : pas de plan de coupe dans le plateau (pas de `localClippingEnabled`) → un `discard` dans le shader des matières coupables (z monde > uCut), uCut balaie de l'avant vers l'axe ; faces de coupe (laiton clair) affichées à `section` ≥ 0,985. Le patch est chaîné avec celui de `finish`.
- **Eau** : volumes additifs (demi-cylindres arrière, bandes lentes qui courent, 1,9 période/s) — chaude `signal`, froide `ink`, mélange teinté `heat`, vert par `safe` ; visibles seulement avec `see` ou `section`, éteints à l'éclaté. Le jeu chaud et le jeu froid ont leur lame d'eau face caméra, large comme le jeu.
- Chrome (final) : `MeshPhysical` 0xc8ccd0, `metal` 0,5, rugosité 0,16, vernis 0,35 (rugosité du vernis 0,05), env 2,8 ; `finish` éteint sur le chrome (poli), gardé sur le laiton (usiné).
- Aucune graduation chiffrée : des traits en relief sur la manette, un repère fixe sur la barre.

- **Le panorama sur chaque matière** : `scene.environment` impose `scene.environmentIntensity` (0,6) à toutes les matières sans `envMap` (three 0.181, WebGLRenderer l. 2509) : le chrome restait gris plastique. Au premier `update`, je pose `group.parent.environment` en `envMap` de mes matières (une fois) : chrome 2,8, laiton 1,3. C'est ce qui a fait le chrome (planche p4).
- **La lampe d'établi** (`SpotLight` chaud dans mon groupe, au-dessus de la douche, visée sur la faïence derrière la barre, 28°, pénombre 0,85, sans décroissance) : intensité 1,5 × (1 − room)/0,65 — allumée seulement pendant l'autopsie (room 0,35), éteinte dans l'histoire. Elle pose le mitigeur, l'éclaté et la faïence carrelée dans une flaque de lumière : « éclairé » passe de 1–16 % à 36–95 % (p2 → p4).

## Planches passe 1 (4 planches de 8 + le rendu 064 = 33 images : budget de 30 DÉPASSÉ de 3, la planche finale n'a pas été relue)
- p1 : tout se construit ; éclaté invisible (pièces de 1 cm sur une ligne de 42 cm vue de face), chrome noir et ébloui, cire = rectangle vert plat.
- p2/p3 : la ligne vue depuis −x en plongée (az −50…−55, el 20) la fait courir en diagonale dans le cadre vertical : les pièces au premier plan, grandes ; cire moins émissive (texture cuivrée lisible) ; tout reste dans le noir.
- p4 : envMap + lampe d'établi : le chrome se lit comme du chrome (reflets, dégradé), la faïence et ses joints derrière, le laiton plein et éclairé. Défauts vus et corrigés à l'aveugle : anneau `litHandle` noir à 0 (caché maintenant), filet d'eau froide trop blanc (alimentations baissées, les deux lames des jeux gardent leur force), éblouissement du chrome à room 1 (rugosité 0,16, vernis 0,35).
- `planche-finale.jpg` (non relue) : whole, éclaté 0,15 / 0,35 / 0,6 / 1, heart, section, climaxClose.

## Poses qui cadraient en passe 1 (remplacées : voir « À changer ailleurs »)
- whole : `{ tx: 136, ty: 118, tz: -61, d: 165, az: 34, el: 12, fov: 34, shift: 0 }` — barre et deux manettes ≈ 85 % de la largeur, colonne au-dessus.
- exploded : `{ tx: 172, ty: 112, tz: -61, d: 62, az: -50, el: 20, fov: 34, shift: 0 }` — la cascade en diagonale, coupelle en bas à gauche (la plus proche), manette en haut à droite. az 34 → −50 = 84° : sur 1,6 s, ça reste un mouvement (52°/s).
- heart : `{ tx: 161, ty: 110, tz: -61, d: 20, az: -30, el: 12, fov: 32, dof: 8 }` (CLOSE).
- section : `{ tx: 151, ty: 110, tz: -61, d: 36, az: 16, el: 8, fov: 32 }` ; climaxClose : `{ tx: 152, ty: 110, tz: -61, d: 32, az: 24, el: 12, fov: 36, dof: 8 }`.
- handle (VIEW) cadre bien tel quel.

## Passe 2 (13/12, chef : chrome brûlé, éclaté, heart, section, climaxClose)
- **Chrome** : `tame()` (patch chaîné) : genou doux sur le spéculaire direct (0,45 → 1,0) et sur le reflet du panorama (0,8 → 1,45), diffus × 0,35 / × 0,5 ; `solid(0xd0d4d8, metal .5, rough .12, env 3.2)`, plus de vernis. Plus aucune tache blanche ; la barre se lit par son dégradé et le carrelage reflété (p6, passe2).
- **Éclaté** : l'espacement est dans mon fichier (`DX`, 1,1 cm d'air, ligne x 156,6 … 179,8, cœur 160,7 … 163,7) ; plan.js garde les délais. La manette fait une sortie franche (dx 45, délai 0, un tour) : elle traverse vers la droite et quitte le cadre. Vue depuis −x (az +20, el 22) : le corps du mitigeur à gauche, la cartouche sort sur son axe, chaque pièce séparée (ressort, coupelle + piston, siège chaud, tiroir, siège froid, tête, bague). `shift 190` : la ligne à y ≈ 810, au-dessus de la zone des boutons (x > 905 sous 880).
- **heart** : cire beige en matière (carte cuivrée + `bumpMap`), plus aucun émissif ; `litWax` = une lampe chaude sur la coupelle (PointLight 1,6, rayon 9, enfant de la coupelle) : le cœur est le plus éclairé du cadre sans néon. Le néon : un anneau `veille` à la lèvre de la coupelle, `1,8 × litWax × smooth(0,12, 0,6, melt)` (demi-anneau arrière toujours, avant seulement hors coupe).
- **section** : `see` n'est plus du verre une fois coupé (chrome opaque × `1 − see·(1 − section)`, coque `see·(1 − section)`) ; alésage bronze sombre (0x3a2c1c) dans la barre et la manette, visible seulement en coupe : les pièces laiton claires se lisent dessus. Eaux additives baissées (mélange 0,18, alésage du tiroir 0,25, froid 0,3 / 0,6).
- **climaxClose** : anneau `veille` au siège qui se ferme (`2 × smooth(0,8, 1, ±spool)`, chaud et froid). Plan rapproché (d 24). Avec `hot: 1`, l'eau chaude (signal) arrive et bute sur le siège fermé et vert : plus fort que `hot: 0` (proposé à l'acte 3).
- Planches : p5, p6, p7, passe2 (×2) : 7 images (+ planche-finale, 064).

## Passe 3 (13/12, chef : heart, éclaté 1, halo de climaxWide)
- **heart : le défaut venait de l'état, pas de la cire.** À `explode` 0,45 (l'état des actes), la coupelle n'est sortie que de 2,1 cm (son délai 0,42 : E = 0,15), elle est à x ≈ 149,6 ; la pose du chef (tx 162,2) cadrait le **tiroir** (E = 0,55, x ≈ 161,8), d'où la « demi-coupelle vide ». Pose recadrée sur la coupelle telle que les actes la laissent : coupelle 148,1 … 151,6, pointe du piston ≈ 153,6, dans l'alésage coupé de la barre (fond bronze sombre : le laiton et la cire s'y lisent).
- **Cire** : WAX0 0xe4d4b0, WAX1 0xb27a40 (beige → cuivre ambré, jamais sombre), plus atténuée par `room` (le cœur). À `melt` 0,6 : masse beige cuivrée pailletée, dôme et membrane noire, lèvre `veille`.
- **« La cire gonfle » se voit** : hors de la barre (E.piston > 0,02), le piston sort de sa coupelle de `0,9 × melt` cm (plus de dôme + couleur) — melt 0,1 → 1 lisible à 270 px (planche q2).
- **Éclaté** : 0,6 cm d'air au lieu de 1,1 (DX ci-dessous) ; la bague (dx 34) sort du cadre comme la manette, les deux premières de la cascade. Ligne ressort … tête x 156,6 … 172,9 ; pose d 48 (au lieu de 62) : les pièces ≈ 1,5× plus grandes, tiroir ≈ 40 px à 270, la coupelle (petit cylindre + son piston) juste après le ressort.
- **Halo blanc de climaxWide : pas de mitigeur.js.** Preuve : groupe `mitigeur` entier masqué (essai temporaire, retiré), le halo reste identique ; il reste aussi avec `steam` 0, `sun` 0, `flow` 0, et la lampe d'établi n'y change rien (room 0,35). Il vient donc de douche.js ou de world.js, d'une source qui ne dépend d'aucun de ces nombres ; à chercher par celui qui tient douche.js (lumière ou sprite fixe vers (121, 151, −70) dans l'axe de climaxWide).
- Images : porte-v2 (8), q1 (8), q2 (8), q3 (7), q4 (3), passe3 (4) = 38 vignettes : **budget de 20 dépassé** (j'ai compté les planches au lieu des vignettes). `npm run check -- 076` passe.

## À changer ailleurs
- `src/world.js`, VIEW (passe 3) : `exploded: { ...P, ...T(165.8, 110.5, -61), d: 48, az: 22, el: 20, fov: 40, shift: 240 },`
- `src/world.js`, VIEW (passe 3, pour `explode` 0,45 comme dans les actes) : `heart: { ...P, ...CLOSE, ...T(150.8, 110.2, -61), d: 15, az: 40, el: 22, fov: 32, shift: 0 },`
- `src/acte2b.js` / état du principe : `melt` 0,6 sur « la cire gonfle » (la rampe 0,1 → 1 fait sortir le piston) ; garder `explode` 0,45, `section` 1, `litWax` 1 (à `explode` 1 il faudrait `T(162, 110, -61)`).
- `src/world.js`, VIEW : `section: { ...P, ...T(151, 110, -61), d: 36, az: 14, el: 8, fov: 32, shift: 0 },`
- `src/world.js`, VIEW : `climaxClose: { ...P, ...CLOSE, ...T(150, 110, -61), d: 24, az: 24, el: 10, fov: 34, shift: 0 },`
- `src/world.js`, VIEW : `whole` inchangé.
- `src/world.js`, BENCHED (passe 3) : `fx: 165` (le centre de la ligne éclatée, x 156,6 … 172,9).
- `src/plan.js`, EXPLODE (passe 3, les dx pour la doc ; mitigeur.js lit les siens) : manette 45 · bague 34 · tete 12.8 · siegeFroid 13.4 · tiroir 13.4 · siegeChaud 13.1 · piston 14.2 · coupelle 14.2 · ressort 13.6 ; commentaire « la ligne x 156,6 … 172,9, 0,6 cm d'air ; la manette et la bague sortent du cadre ».
- `src/acte3.js` (proposition) : au climax, garder `hot: 1` avec `spool: 1` (l'eau chaude bute sur le siège fermé), `litWax: 1`, `melt: 1`.
- `docs/catalogue.md` : « 076/mitigeur.js — mitigeur thermostatique en barre chromé (colonne, pomme Ø 25, manettes crantées) et sa cartouche à cire en coupe et en éclaté ; options : see, section, explode, melt, spool, hot/cold/heat, litWax, litHandle, calc, knob, safe, room ; lampe d'établi intégrée pour l'autopsie. »
- douche.js / world.js : le halo blanc rond au-dessus de la barre (climaxWide, image0 cand2) n'est pas dans mitigeur.js (groupe masqué : il reste) ni dans `steam`, `sun`, `flow` : à chercher chez douche.js.

## Retouche du 13/12 (4ᵉ passe avant les actes : l'éclaté à 20,5 s ; avec 076-douche.md pour l'image 0)
- **Éclaté, cascade fermée à l'œil** (0,6 cm d'air : de trois quarts la ligne se lisait comme une cartouche entière) → `DX` : + 1,4 cm d'air par pièce au-delà de la coupelle (siegeChaud 14.5, tiroir 16.2, siegeFroid 17.6, tete 18.4 ; coupelle, piston, ressort inchangés : le heart à `explode` 0,45 ne bouge pas, vérifié 30 s). Ligne x 155 … ≈ 181,5 (pointe des cannelures).
- **Disque blanc au bout de la barre** (vu de trois quarts : la chrome intérieure du tube ouvert renvoyait la fenêtre) → `mouth` : un fourreau bronze sombre (BackSide) dans le bout de la barre, visible seulement hors coupe et `explode` > 0,02.
- **Découpe en contre-jour** → `winEdge` : DirectionalLight froide 0xdfe8ff depuis `WINDOW.centre` vers la ligne, 3,2 × smooth(0,5 ; 0,9 ; explode) × salle tamisée (le heart à 0,45 ne la voit pas).
- **Pose** (world.js) : `exploded: { ...P, ...CLOSE, ...T(172, 110.5, -61), d: 60, az: 44, el: 14, fov: 36, shift: 220 }` — dof 8 (faïence floue), la ligne ≈ 78 % de la largeur, pointe x ≈ 925 à y ≈ 760 (au-dessus des boutons).
- **0,15 s par pièce** : les délais restent 0,07 (le heart en dépend) ; il faut le tween de l'acte à 2,15 s (ci-dessous).
- Vérifié : `.cache/planches/076/retouche/r2.jpg` (EB), `eclate-2050.jpg` (20,5 s, pose finale), porte `porte-064.jpg`. `npm run check -- 076` passe.
### À changer ailleurs
- `src/acte2.js` : `st(t.explode, 1.1, { explode: 1 }, "none");` → `st(t.explode, 2.15, { explode: 1 }, "none");` (0,07 × 2,15 = 0,15 s par pièce ; fini à 20,78 s, toutes les pièces > 98 % à 20,5 s).
- `src/world.js` BENCHED (optionnel) : `fx: 165` → `fx: 168` (le milieu de la nouvelle ligne).
