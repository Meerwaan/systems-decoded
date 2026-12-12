# 074 — Retouche du brouillon (13/12), retoucheur unique

Liste fermée (6 points) après `renders/074-vitre-electrique-draft.mp4`. Fichiers touchés : `src/acte1.js`, `acte2.js`,
`acte3.js`, `fin.js`, `world.js` (pose `pair`), `habitacle.js` (épaisseur du trait vert), `portiere.js` (langue du panneau).
`episode.json` intouché : l'arrivée de la glace en bas au climax reste à 45,68 (`074-inversion` à 43,82, butée 45,77).
Planches dans `.cache/planches/074/rb/` (climax-1…3, fin-1, fin-2, forme, forme2, forme-bas, v1, v2, v3) et le livrable
`porte-074-v5.jpg` / `porte-064-v5.jpg`. 13 images lues. `check` : 0 erreur, contraste 69/69.

## Retouche du 13/12 — brouillon

1. **Climax 42,9 → 45,8** (`acte3.js`) → nouvelle pose `CLIMAX` : trois quarts bas et serré sur le BORD de la glace, 8 cm
   devant tes doigts (`T(77, 124, SLOT[1] + 32)`, d 30, az −78, el 7, fov 38, shift −400, side 120, roll 5, dof 8), puis
   poussée d 28,5 au mot « inverse » et 6° le long du bord (az −72, ty 123, roll 3) pendant qu'elle descend. La glace descend
   de 7 cm en `power2.in` de `trigger` à 45,68 (avant : `sine.inOut` dès « inverse ») : de plus en plus vite, la plus rapide
   juste avant la butée → flou de mouvement du trait. `habitacle.js` : `glintYou.scale.set(1 + 0.6 * v, …)` (l'option de
   l'acte 3). → vérifié 43,3 · 43,95 · 44,4 · 44,9 · 45,5 (`v2`, `v3`, `porte-074-v5`) : trait vert sur toute la largeur à
   y ≈ 860 à l'arrêt, ≈ 1090 à 45,5 (au-dessus des sous-titres), flou à 45,5 ; doigts en amorce floue au bord droit ; le
   soleil dans le cadre. Essais écartés (`climax-1`, `-2`) : caméra du côté du bras (la manche bleu nuit remplit le cadre),
   caméra au-dessus (le pavé, pas de soleil), az −68 (les doigts en gros plan). Pose de repli, plus contrastée mais sans
   soleil : `K` de `climax-3` (az −85, el 10).
2. **Chute 45,8 → 47,5** (`world.js`) → `pair: { ...P, ...T(74, 92, -10), d: 320, az: -116, el: 6, fov: 40, shift: -40 }`
   (`Pa` de `fin-2` : la piste de l'acte fin reculée et recentrée, les deux portières et leurs deux glaces) ; le `D.path` de
   `fin.js` inchangé. → vérifié 47,0 (`v3`, `porte-074-v5`).
3. **Like 60,85 et abo 63,15** (`fin.js`) → `BENCH` = `{ ...VIEW.bench, ...T(45, 100, 66), d 110, az −80, el 6, fov 50 }` :
   de la gauche de la cabine, un peu derrière l'enfant, son profil sur la fenêtre claire, le soleil au-delà (jamais de
   face) ; poussée d 97, az −89 ; l'abo recule lentement (d 128, az −86, el 10), pas d'orbite. → vérifié 61,6 (`fin-2` L1),
   64,5 (`v3`).
4. **Commentaire 51,5 → 60,8** (`fin.js`) → `COM` de profil (az −95, el 12, shift 160) : la manche entre par le bord droit à
   la hauteur de la main ; le `path` tourne de −90 à −72 (shift 150 → 140), plus de descente à shift −150. → vérifié 52,2 ·
   56,2 (`fin-2` V1), 53,0 · 60,5 (`v3`) : main à y ≈ 1140–1160, au-dessus des sous-titres.
5. **Forme sombre de l'éclaté** → c'est la **langue du panneau intérieur** sous l'entraînement (`portiere.js`, `HOLE` :
   u 40 → 66, y ≤ 52, et son bord embouti `HOLE_OUT`), vue d'en bas par la caméra de l'éclaté (`forme-bas`). Un panneau et
   un bord jumeaux à ouverture carrée (`panelSq`, `flangeSq`) la remplacent tant que `explode` > 0 (16,62 → 18,6 seulement).
   → vérifié 17,85 (`v2`, `porte-074-v5`) : le bas du cadre est noir.
6. **qa** :
   - 4,7 (`acte1.js`) : le point de passage `promesse − 0,5` retiré, un seul glissé porte → moteur, arrivé à `moteur + 0,4`.
     `camera` : seconde 4 de 45 à 33 °/s.
   - 20,4 (`acte2.js`) : le recul de d 47 à d 95 en 0,9 s devient une **coupe** sur « enroulent » (−0,1) puis une poussée
     d 95 → 91 ; seconde 20 de 83 à 5 °/s.
   - 25,1 (`acte2.js`) : le recul moteur + calculateur part 0,45 s plus tôt (`écoute − 0,7`), shift 60 → 40.
   - 18,5 (`acte2.js`) : le remontage `power2.in` → `sine.inOut` (il ne tape plus à pleine vitesse).
   - 7,0 → 9,5 (`acte1.js`) : **coupe** sur « doigt » (−0,1) vers l'interrupteur serré (`VIEW.switch` d 29), poussée lente,
     le doigt prend l'interrupteur sur le mot (`press` 0,15) puis le tire sur « bouton ». → vérifié 8,6 (`v2`).
   - Première demi-seconde : la montée de la glace dans le doigt part à 0,04 en `power1.out` (avant `power1.in` : immobile
     0,5 s). 0,04 inchangé (1,2 cm, 0 N, 72 % éclairé) ; 70,5 = 0,04.
   `camera` : plages fixes ≥ 1 s 35,4–36,4 et 51,6–55,1 (déjà là avant), 31 % d'image quasi fixe.

## À revoir au prochain brouillon
- Le climax en mouvement (43,0 → 45,8) : lisibilité à 270 px (fond de soleil laiteux, le trait vert seul tient le cadre),
  le flou du trait sur 45,3–45,68 ; si c'est trop laiteux, la pose `K` (`climax-3`).
- qa « heurté » à 4,7 · 18,5 · 20,4 · 25,1 et le mouvement de la première demi-seconde (mesures de qa, pas de `camera`).
- 8,5 : la coupe sur « doigt » (le doigt en grand en haut du cadre).
- 49 s : 42 °/s dans le trajet de la chute (`pair` → la portière héros), non signalé par qa avant, à regarder.
- 61,6 → 68 : l'enfant reste une silhouette sombre (le contre-jour est voulu) ; l'ours en bas du cadre.

## À changer ailleurs
- Rien d'obligatoire.

## Climax, deuxième passe (13/12) : deux variantes derrière un interrupteur
- `acte3.js` : `const CLIMAX = "bord";` (laissé sur « bord ») ou `"v4"`. Les deux : glace −7 cm en `power2.in` de
  `trigger` à 45,68 (son `074-inversion` inchangé à 43,82), poussée sur « inverse », même coupe de la chute à 45,78.
- « bord » : `BORD = { T(77, 126, SLOT[1] + 56), d 70, az −122, el −8, fov 28, shift −150, dof 8 }` (essais `rb/bord-1…3`,
  C3), poussée d 69 → 62 sur « inverse », puis la caméra suit le bord (ty 122, az −127). Le trait vert passe sur le
  pavillon et la façade sombres, le soleil de côté allume l'extrémité du bord, les doigts flous sont à gauche. Reste :
  la manche bleu nuit remplit la moitié basse, sous les sous-titres (sombre).
- « v4 » : `{ ...POSE0, tz + 104, dof 10, focus 1,7 }`, poussée d 44,5 → 41 sur « inverse », puis az −24, shift 80.
- `habitacle.js` : `glintYou.scale` z `1 + v` (le trait vert fait 60 cm à la porte arrière une fois allumé).
- Planches : `.cache/planches/074/climax-bord.jpg`, `climax-v4.jpg` (43,2 · 43,9 · 44,4 · 45,0 · 45,5). 7 images lues.
