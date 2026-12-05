# 063 · facade.js — journal

Agent décor, 01/12. Contrat : `docs/063-decors.md` § facade.js. Planches : `.cache/planches/063/facade/`.

## Plan de construction
- Façade pleine : cadre en quatre barres (tôle sombre), panneau intérieur découpé en 12 fragments (grille 3 × 4 aux sommets décalés, bords en dents : un pavage exact), chacun une plaque épaisse avec une lèvre pliée ; capuche (plaque + joues) ; écran (verre sombre, lueur ink basse) qui se brise en éclats clairs ; clavier (12 touches qui volent) ; fente à carte ; fente à billets (lèvre, volet).
- `burst` : 0 → 0,08 la façade se fend (joints qui s'ouvrent, le flash dans les fentes) ; à 0,08 le départ ; vol balistique en secondes (s = (burst − 0,08) × 2), atterrissage calculé, glissade, la pièce se couche à plat ; cadre tordu (barre du haut rabattue).
- `flash` : une lumière à un endroit (cœur + traîne, `makeGlow` de L06) derrière la façade ; deux lumières ponctuelles signal (dans la cavité, puis au trou une fois les plaques parties) qui éclairent les fragments par l'arrière et le trottoir ; étincelles du souffle.
- Coffre : verre `asShell` (paroi extérieure et intérieure), arêtes ink, porte à l'arrière (charnières, volant), rails des quatre cassettes ; la tête (module de distribution) en verre, rouleaux et courroies en traits.

## Fait / raté

- Planche 1 (bouchons voisins) : la mécanique marche ; écran caché derrière son cadre clair (corrigé : écran devant), plaques trop sombres (gris remontés), pièces trop rapides (atterrissaient hors du trottoir : vitesses 190–320 cm/s, elles se posent à 1–2,5 m de la façade).
- Planche 2 : au repos, la façade se lit comme un distributeur (capuche, écran, fente à carte, clavier, fente à billets) ; `burst` 0,05 : les joints s'ouvrent en signal, rien ne part (image 5 du contrat) ; posées à plat avec leur lèvre pliée (`burst` 1).
- Planche 3-4 : la lueur du trou couvrait les plaques (halo « mouth » passé derrière, z 1, et baissé) ; la rotation monte sur 0,12 s (`spun`) : à `burst` 0,12 (image 0 figée) les plaques gardent encore la disposition du distributeur, les éclats d'écran et les touches partent devant, la capuche s'arrache vers le haut — ça se lit.
- Planche 5 (avec HUD) : façade entière en pose A, lisible d'un coup (éclairé 36 %) ; A à `burst` 0,12 : éclairé 80 %. Coffre après l'éclatement (VIEW.vault) : 62 %.
- `npm run check -- 063` : build et lint passent ; échec sur le contraste de la barre d'actes (`header > nav`) à 26,08 s et 46,95 s — instants d'actes encore en bouchon, pas vérifié que c'est la façade derrière.
- Images lues : 32 (dépassement de 2, arrêt des planches).

## Poses qui cadrent
- A (POSE0) tient telle quelle : `{ tx: -6, ty: 100, tz: 0, d: 340, az: -35, el: -12, fov: 42, shift: -190 }` — éclairé 80 % (burst 0,12, flash 0,8). La capuche et l'écran passent sous le titre-choc (zone 436–790) : le titre reste lisible sur la vignette, mais le haut de la façade est derrière lui.
- C2 (alternative à C, plus de façade dans le cadre) : `{ tx: -15, ty: 100, tz: -15, d: 260, az: -48, el: -10, fov: 40, shift: -170 }` — éclairé 84 %, cassettes pleines à gauche, le cadre et le flash à droite.
- hookWide, pour voir les pièces se poser (l'actuel les envoie sous le cadre) : `{ ...P, tx: 0, ty: 90, tz: 120, d: 540, az: -38, el: -3, fov: 40, shift: -60 }`.
- La façade entière, en gros (ce qui se fend) : `{ ...P, tx: 0, ty: 115, tz: 0, d: 260, az: -35, el: -6, fov: 32, shift: 0 }`.
- VIEW.vault tient (cassettes et coffre lisibles, avant comme après l'éclatement).

## Pas encore au niveau
- L'image 0 animée (l'acte 1 en bouchon pousse `burst` 0,12 → 0,4 en 1,2 s `power2.out`) floute fort les plaques : à 0,47 burst/s au départ, une plaque fait ≈ 8 cm par image. Un départ plus doux (`sine.out`, ou 1,8 s) garde le distributeur reconnaissable sur la première demi-seconde.
- Les plaques prennent une teinte bleu-gris (lumière de remplissage du plateau) plutôt qu'un gris neutre.
- Pas vu avec les vrais décors voisins (station, cassette en bouchon pendant mes planches).

## À changer ailleurs
- `world.js`, VIEW.hookWide : `hookWide: { ...P, tx: 0, ty: 90, tz: 120, d: 540, az: -38, el: -3, fov: 40, shift: -60 },`
- `acte1.js` (pour l'agent de l'acte, suggestion) : l'accroche `st(0, 1.8, { burst: 0.4, flash: 0.2, smoke: 0.7 }, "sine.out");` au lieu de `1.2 … "power2.out"`.

## Retouche du 01/12

- **Défaut** : bande blanche laiteuse en haut du cadre quand on vise la cassette-héros (VIEW.slot, VIEW.climax ; acte1 16,9 → 19,34).
- **Diagnostic** (planches `.cache/planches/063/retouche/f*.png`) : DEUX sources. (1) La coque de verre du coffre (`safeGlass` + `safeIn`) : la retirer enlève la bande du haut à 18,2 s. (2) À la vraie pose VIEW.slot (d 95), tout le cadre reste laiteux même coque retirée, `smoke` 0 et `vault` 0 (tête éteinte, cassettes cachées) : un grand verre quadrillé du décor de `station.js` (il disparaît avec `shell` 0, qui cache tout le groupe station). Ce n'est pas facade.js.
- **Correction (facade.js)** : `nearFade(mat, half, near = 95)` greffé sur les deux verres du coffre avant `asShell` : toute la coque s'efface quand l'objectif approche à moins de 95 cm de la boîte (distance de l'objectif à la boîte, dans le repère du maillage), revient entière à 145 cm. VIEW.slot est à ≈ 33 cm, VIEW.climax ≈ 51 : coque partie ; VIEW.vault ≈ 159, SAFE0–2 plus loin : intacts. Les arêtes ink, rails et porte restent et dessinent le coffre de près. Écarté : un fondu par fragment (VIEW.vault a les mêmes distances de fragments) et un fondu des faces plates rasantes (sans effet visible).
- **Vérifié à** 12,75 · 17,3 · 18,2 · 18,2 + 1/30 · 19,2 · VIEW.vault (planche `facade-apres4.png`) : VIEW.vault inchangé et lisible ; aux instants du film la bande reste en grande partie : à 18,2 / 19,2 l'objectif est encore à plus de 145 cm du coffre (travelling depuis SAFE2), et le reste du voile vient de la station.
- **Reste à voir** sur le prochain brouillon : le voile de `station.js` aux poses VIEW.slot / VIEW.climax et dans le travelling SAFE2 → slot.

### À changer ailleurs
- `station.js` : le verre quadrillé (`glassMats` / `walkGrid`, ligne `for (let i = 0; i < glassMats.length; i++) glassMats[i].uniforms.uAmount.value = gain;`) qui voile tout le cadre à VIEW.slot : lui donner le même `uNear` que les halos (ligne 87), ou l'éteindre quand l'objectif est dans le coffre.
- `acte1.js` / `world.js` (si la bande du coffre doit partir aussi pendant le travelling) : `nearFade` de facade.js accepte un `near` plus grand, mais au-delà de ≈ 110 cm il mord sur VIEW.vault (159 cm) ; mieux vaut couper sur VIEW.slot que d'y glisser depuis SAFE2.
