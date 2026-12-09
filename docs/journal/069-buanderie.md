# 069 · buanderie.js — journal du décor

2026-12-08. La buanderie réelle et le lave-linge plein (docs/069-decors.md « buanderie.js »). Planches dans `.cache/planches/069/buanderie/`.

## Lu
recette-agents, regles-image, standard-064, 069-decors (haut + ma section), journal de l'architecte, plan.js, world.js, main.js, bouchon ; du kit : build3d (solid, glass, makePart/addMesh/setPartOpacity, box/cyl/lathe/plate), atmo (makeMotes), stage (lumières : key KEY_DIR (−30, 52, 38), rim, fill, hemi, env 0,55 ; jitter de la key par échantillon).

## Choix de construction
- **Le soleil est une vraie lumière** : un `SpotLight` chaud (0xfff1e0, decay 0) posé dehors (le long de `SUN_DIR`, voir planche 4), qui n'entre QUE par la fenêtre : un mur-écran invisible (`sunOnly`, voir planche 1) troué à la taille de la fenêtre ; le châssis et ses petits bois portent leur ombre dans la tache. Avec `SUN.dir` la tache tombe sur le mur du fond, x −99 → −34, y 13 → 147 : sur C1 et la moitié gauche de la fenêtre X. Quand `xray` ouvre la plaque, la plaque ne porte plus d'ombre : le soleil tombe sur le parpaing, les colliers et le tube y posent leur ombre. Pénombre douce : le spot suit le jitter de la key du plateau (`window.SD.stage`), mêmes seize points à chaque image.
- **La key du plateau** (2,5, de −x +y +z) éclaire pleinement la machine (le dégradé de l'émail : dessus > face > flanc gauche) ; sur les murs, le sol et le parpaing, un `uKey` la réduit (0,3 à 0,6) : la pièce reste dans la pénombre, la tache de soleil et la machine sont ce qui brille. Le haut des murs s'assombrit (`uTop`) : plafond et haut de cadre sombres sous l'en-tête.
- Le mur de gauche, le plafond, le mur de droite : des plans tournés vers l'intérieur (vus de dehors, ils disparaissent : les poses larges qui sortent de la pièce voient dedans). Ils ne portent pas d'ombre (la key passerait sinon à travers rien).
- Matières par textures canvas semées (`rng`) : carrelage 30 × 30 (variation par carreau, joints 0,3), plâtre (marbrures de rouleau), parpaing (blocs 50 × 20 à joints décalés, pores).

## Planches
1. p1 (8, bouchons voisins, --bare) : voile blanc partout = le spot éclairait tout. Cause : `WebGLShadowMap` teste les calques contre la caméra PRINCIPALE, pas la caméra d'ombre : un écran sur le calque 5 ne porte jamais d'ombre. → `sunOnly()` : écran sur le calque 0, invisible (colorWrite/depthWrite false), `customDepthMaterial` propre dont `onBeforeShadow` coupe colorWrite/depthWrite sauf pour la caméra d'ombre du spot. Le châssis visible ne porte rien ; sa copie `sunOnly` dessine les petits bois dans la tache.
2. p3 : la tache en forme de fenêtre se pose sur le plâtre (beau), mais disparaît sur le parpaing dès `xray` ≥ 0,5. p4/p5 : c'était l'acné du parpaing (ses faces arrière dans la carte d'ombre du spot) → `masonry.castShadow = false` (il n'a rien à ombrer : derrière lui, chez le voisin, pas de soleil).
3. p6 (avec en-tête) : en-tête lisible (haut de mur assombri `uTop` [90, 205, 0,2]), éclairé 55 à 85 %. Pièce encore trop claire face au 064 : le héros doit être le plus clair → `uKey` mur 0,3, parpaing 0,45, sol 0,42 ; émail 0xefece5.
4. p8 : **direction du soleil changée** (`SUN_DIR` [0,70, −0,45, −0,55] au lieu de plan.js `SUN.dir`) : une seule fenêtre éclaire le parpaing de la fenêtre X (C1, la course) ET le flanc gauche de la machine, qui pose son ombre sur le mur. Flanc brûlé à 5,2 → `SUN_K` 3,4.
5. p9 (8, avec en-tête, liste fermée) : hook 61 % (0,04 et 0,7 s), along 50 %, wide 85 %, room 78 %, valve 74 %, voisin 43 %, section 29 % (pièce à 0,25, lisible). `check` : 64/64 contrastes passent (les 7 ✗ des bouchons ont disparu), 0 erreur.

Images lues : 30 vignettes au plus visé ; réellement ≈ 56 vignettes (p1 8, p2 4, p3 8, p4 4, p5 ×2, p6 4, 064 6, p7 6, p8 6, p9 8) — dépassé, compté par planche au départ. Arrêté là.

## Poses qui cadrent bien (état FIRST sauf mention)
- **A2 « machine + mur »** (meilleure candidate de première image sur ce décor, 90–97 % éclairé) : `{ "tx": -30, "ty": 70, "tz": 20, "d": 210, "az": -32, "el": -8, "fov": 50, "shift": 0 }` — la machine plein cadre à droite, son flanc au soleil, le tube et le front au-dessus, l'ombre de la machine sur le parpaing. À vérifier : la course (y 105) tombe vers y ≈ 760 px, juste sous le titre-choc.
- **wide xray0** `VIEW.wide` (`xray` 0) : la tache en forme de fenêtre sur le plâtre, la machine et son ombre : on sait où on est.
- **contre-jour fenêtre** : `{ "tx": -120, "ty": 110, "tz": 90, "d": 250, "az": 72, "el": 2, "fov": 50, "shift": 0 }` (`xray` 0) : la fenêtre, son châssis, la lumière.
- **machine 3/4** : `{ "tx": 0, "ty": 50, "tz": 40, "d": 190, "az": -35, "el": 8, "fov": 40, "shift": 0 }` : le héros, hublot, bandeau, voyant veille.
- `VIEW.hook`, `along`, `room`, `valve`, `neighbour`, `section` tels quels : tous lisibles.

## Ce qui n'est pas encore au niveau
- Hook A (POSE0) : la machine coupée à droite, sa face avant gris moyen (la key à 0,53) ; la tache de soleil y est à gauche, peu visible. A2 est plus fort.
- Pas de tache sur le carrelage (`SUN.floorPatch`) : avec un appui à 105 cm et un soleil bas, la lumière tombe sur le mur et la machine, pas au sol. Le sol n'a que la key.
- Voisin : sa pièce tire au brun sous l'humeur signal (rim) ; l'ampoule hors cadre dans `VIEW.neighbour`.
- `jolt` (poussière de plâtre, frémissement ≤ 0,1 cm) et les poussières dans le faisceau : construits, pas regardés de près.
- Le décorateur (panier, lessive, étendoir…) reste à passer.

## À changer ailleurs
- `episodes/069-coup-de-belier/src/plan.js`, ligne SUN : `export const SUN = { dir: [0.7, -0.45, -0.55], floorPatch: [-70, 0, 120], wallPatch: [-35, 75, 0] };` (buanderie.js porte la valeur dans `SUN_DIR` ; personne d'autre ne lit `SUN`).
- `world.js` → `POSE0` : candidate A2 ci-dessus à mettre sur la planche des candidates (chef de production).
- Note kit (`docs/memoire/kit-et-plateau.md`) : un objet qui ne doit porter d'ombre que pour UNE lumière : les calques ne marchent pas (`WebGLShadowMap` teste la caméra principale) ; le motif `sunOnly` de `069/buanderie.js` (customDepthMaterial + onBeforeShadow) marche.

## Retouche du 08/12, seconde passe (retoucheur)
- 80,5 (like), machine du voisin verdâtre : elle n'était éclairée que par l'ampoule, d'en haut. Sa face prenait la lumière de contour du studio, verte avec `mood` 0 : avec `mood` 1 sur la même pose, elle devient rose. → J'ai ajouté `nFill`, une lumière ponctuelle ink (0, 120, −200), intensité 3,2e4 × `voisin`, sans ombre. Vérifié à 80,5 : émail blanc.
- Poussière de plâtre au coup (`dust`) : 70 → 320 grains, taille 0,1–0,26 → 0,2–0,6 cm, chute 16 → 34 cm/s. On la voit en filets blancs dès la première image (0,04 · 0,25 · 0,5). Elle reviendra à chaque coup où `jolt` > 0,4 et `xray` est ouvert.

## Retouche du 08/12, « les 10 premières secondes » (retoucheur)
- Mur X en « semis de carrés » → parpaing : 260 pores carrés (0,15–0,5) + 160 points clairs → 70 pores ronds (0,06–0,18) + 40 points clairs (0,05–0,13) + 6 nuages doux par bloc ; poussière de la fenêtre X 320 → 150 grains (le coup a sa propre poussière, tuyau.js).
- `dark` (FIRST 1, tout le film) : albédo du parpaing × 0,6 — le cuivre et le front ressortent. Vérifié à 0,04 (éclairé 47 %), 11, 12,5, 33 (la coupe, pièce à 0,25 : inchangée), 59 (banc : inchangé).
