# 057 · acte2b.js — retouche du 22/11

Liste fermée du chef (brouillon `renders/057-machine-a-laver-draft.mp4`). Coutures intactes : entrée 33,01 (`D.cut` FACE), sortie 48,07 (pose et état inchangés). Caméra non touchée.

| Défaut | Correction | Vérifié à |
| --- | --- | --- |
| 1. `chip-500-c` sur le coin de la dalle (37,7 → 38,4), et coupée au bord gauche pendant le panoramique | place fixe sous le poids : `chip(…, null, 96, 930, …)` (plus d'ancre `A.weight500`) | 37,9 · 38,3 : sous le poids et la flèche, entière, rien dessous |
| 2. `chip-23-c` sur la cuve (34,2 → 35,6) | sous la cuve, au-dessus des sous-titres : `(150, 1170)` (bas 1 234 < 1 248) | 34,6 · 35,4 : sur le sol sombre, cuve dégagée |
| 3. Boulons tombés (points rouges) sous la machine au repos (41,1 → 45,9) | `D.tl.set(world.hero.parts.bolts.scale, 1e-4)` à `torepos`, remis à 1 sur la coupe arrière (`leaveRest`) : les deux réglages tombent pile sur des coupes | 42,5 (pleine résolution : 0 pixel rouge, seuls les pieds), 45,3 ; 46,95 : les trois boulons revenus à l'arrière |
| 4. `chip-bloquee-c` ≈ 0,5 s | de `plus` − 0,75 (le souffle après « soir », jamais avant la coupe arrière + 0,25) à `tozero` − 0,12 (disparue pile sur la coupe de l'acte 3) : ≈ 1,1 s | 46,95 (elle entre), 47,9 (lue) |
| 5. Poids de 500 kg (fonte 0x5d656e) | rien à changer : gris ardoise bordé de traits clairs sur la grille sombre, l'anneau et la plaque se lisent à 270 px et en plein cadre | 37,9 (planche et recadrage pleine résolution) |

Planches : `.cache/planches/057/retouche-acte2b/` (`avant.png`, `apres.png`, `zoom.png`).
`npm run check -- 057` : passe (0 erreur). `npm run camera -- 057` : aucune plage fixe entre 33 et 48 s.

## À voir sur le prochain brouillon
- `chip-bloquee-c` entre pendant « Mais ce soir… » encore affiché en sous-titre : à juger au rythme réel.

## À changer ailleurs
Rien.
