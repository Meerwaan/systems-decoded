# 071 · ce que les décors ont changé (à lire avec docs/071-actes.md)

- POSE0 = candidate A2 : `{ tx -1, ty 15, d 95, az 64, el -3, fov 40, shift -95, side -70 }` (fenêtre en contre-jour derrière à gauche, tasse et basilic en silhouette, 85 % éclairé). Planche : .cache/planches/071/image0-v3.jpg.
- VIEW recalés par les décors : lid (d 70, az −38, el 10), exploded (d 215, az −34, el 30, shift 115 : le couvercle reste sous l'en-tête, le socle au-dessus de y 1160), heart (d 13, el 26), section (d 62, el 4), under / safety (el −8 : à el 4 la plaque cache tout).
- `inside` passe maintenant à la bouilloire (poignée en verre) : sans `inside`, le conduit, le disque et les contacts sont cachés par la poignée pleine.
- L'éclaté : le couvercle suit le corps et se pose 7 cm au-dessus du bord ; plaque et socle ne sont plus néon. **Le contrôleur (le cœur) reste une petite boîte grise** : acte2 l'allume (`litDisc`, `inside`) et pousse vers lui sur « le cœur » pour qu'il devienne la pièce la plus lisible (recette-actes « L'ouverture »).
- Lumière : contour blanc chaud 0xffe2c4 à 0,8 et appoint 0xfff0e0 (fini le vert, le saumon, le lilas). `mood` ne teinte plus rien en néon.
- Vapeur : jet du bec plus dense, penché vers la fenêtre ; à POSE0 le bec est derrière le corps, la vapeur reste douce — le panache net se lit dès scene (12,9 s).
- `leave` : le personnage n'est dans VIEW.room que jusqu'à ≈ 0,15 → faire aller `leave` de 0 à 0,25 pendant la phrase ; YOU.to z 60 (il passe derrière le pot à ustensiles sous 0,05).
- Plan de travail presque noir en caméra rasante (topMat) : ne pas poser un plan clé à el < 0 sur le plan de travail nu.
- `check` : 5 contrastes de la `nav` de l'en-tête (4,87 / 24,36 / 43,85 / 82,83 s : panache ou crédence claire derrière) → chaque acte règle les siens avec `#hud-shade`.

## Reprise de la question du commentaire (09/12, soir)

Nouvelle question (docs/equipe-tiktok/films-a-venir.md, bloc 071) : « En commentaire : ta bouilloire, tu la lances couvercle fermé… ou ouvert ? » — le début du beat `comment` ne change pas.

- `episode.json` : `comment.text`, `vo`, `voAlt` réécrits ; repères `clic` / `ou` remplacés par `qferme` (`comment:fermé`, l'accent fait qu'il n'attrape pas « ferme mal ») et `qouvert` (`comment:ouvert`) ; les deux sons du loquet suivent (`qferme+0.04`, `qouvert+0.05`).
- `src/fin.js` : le couvercle tombe sur « fermé », se rentrouvre (0,12 seulement) sur « ouvert » ; `duelCall` aAt `fermé` (veille), bAt `ouvert` (signal). L'ancien `comment:pas#2` n'existe plus.
- `index.html` : panneau du duel « Tu la lances couvercle… » · FERMÉ ou OUVERT.
- Le like (« pour celui qui laisse toujours le couvercle ouvert ») reste : il vise le camp « ouvert », c'est un rebond (un proche à taguer). À l'image, la question ne fait que rentrouvrir le couvercle ; c'est le like qui l'ouvre grand.
- `post.caption` (148 car.), `post.pinned` (145 car., fait des 100 °C gardé), `post.instagram`, fin de `post.youtube` : nouvelle question. Bloc 071 de `scripts/posts.mjs` aligné (le script n'a pas été lancé : il réécrit aussi 069, 070 et 072).
- Voix (09/12, 18 h, oui de Merwan) : 3 reprises, **291 crédits facturés** (661 annoncés). Montage auto : `comment` ET `like` pris dans la Reprise 5 (`comment~2`, direction `voAlt`) ; 27 mots, « ouvert » finit 0,27 s avant la coupe. Repères : `qferme` 76,25 s, `qouvert` 77,05 s ; film 89,4 s. Pas de `picks.json` : à écrire seulement si Merwan choisit une autre reprise dans la cabine.
- `check` passe (65/65 contrastes). Brouillon : `qa` ✓ voix calée 0 ms, −14,01 LUFS, aucune image parasite, heurté max 9,7 (65,1 s), oreille ✓, aucun son sur un mot. Planche de la fin : FERMÉ s'allume en vert, OUVERT en rouge sur leurs mots, couvercle fermé puis entrouvert, le like l'ouvre en grand. Rendu final : peut partir.
- 10/12, 22 h · rendu final `renders/071-bouilloire.mp4` : qa ✓ (voix 0 ms, −14,01 LUFS, aucune image parasite, heurté max 9,7, oreille ✓). Couverture refaite sur la règle du 068 : la première image (contre-jour, vapeur, bouillons), `cover.at` 0,6, `cam.shift` −430 — candidates A à D comparées, A retenue. Copie téléphone faite.
