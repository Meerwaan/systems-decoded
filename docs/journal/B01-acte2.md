# B01 · acte2.js — journal

09/12. « Alors… on l'ouvre » → fin du principe (`toopen` 18,82 → coupe d'acte2b à `repos` −0,12 ≈ 42,71).

## Lu
recette-agents, recette-actes, regles-image, standard-064, B01-actes (haut, acte2, chiffre géant), B01-actes-maj, world.js, main.js, index.html (étiquettes), journaux model / voiture / habillage / etat, API de direct.js et blocks.js, 017 acte2 (forme).

## Monté
- `toopen` : coupe sur le booster entier, sur l'aile, de trois quarts par-dessus (az −48, **el 28** : sous el ≈ 20 le soleil bas brûle son dessus satiné en blanc — planche o1), d 95, bas dans la bande (place au-dessus pour la coque). État complet (`STAGED` + pinces posées, givre 1, tableau éteint, volts 12,4). Le `clock` n'est PAS écrit : il garde la valeur où l'acte 1 l'a laissé (−56,2 lu à l'image), figé jusqu'à acte2b.
- « Alors… » : quasi immobile (`path` parti de l'arrêt, d × 1,05, az −1,5°, l'image descend de 30 px).
- `explode` (« l'ouvre ») : `explode` 0 → 1 en 1,6 s `power2.out` → avec les fenêtres de model.js, les pièces partent à +0, 0,22, 0,30, 0,38, 0,46 s (coque, boîtier, carte, porte, cellules). La caméra mène la coque : OPEN_LEAD (d 120, shift 40) à +0,45, puis l'éclaté entier (d 130, az −52, el 29) à +1,5.
- Un seul `path` de l'éclaté aux cellules : SMART (el 30) sur « mesure » (`probe` 1, LED verte, étiquette MESURE), carte puis porte (`VIEW.gate` du décor ; LA PORTE), cellules (el 24) qui s'allument sur « cœur », LITHIUM.
- `principe` −0,12 : coupe sur les deux packs (`VIEW.principle`, ty 90) ; goulets 0 → 1 de « freine » à « résistance » ; recul (d 300, ty 101) sous le chiffre géant « + de 400 ampères » (`keyFigure`, signal, sorti à `froide` −0,2) ; `rush` 0,5 puis 1 ; glissement au goulet plomb (PLOMB), volts 12,4 → 4,2 et punch sur « s'effondre » ; glissement au goulet lithium sur « bien moins » ; volts revient à 12,4 juste avant la coupe.
- Étiquettes : place fixe en zone haute (96, 470) pendant les trajets ; chacune sortie avant la suivante et avant la coupe. Seul le chiffre géant occupe la zone haute de 36,29 à 37,48.

## Planches (`.cache/planches/B01/acte2/`)
- o1 (8, poses de VIEW) : dessus du booster brûlé à el 16, booster plus large que le cadre à d 70, coque qui sort par le haut dès +0,16 s, cellules coupées par le bord.
- o2 (8, quatre azimuts fermé/ouvert) : az −48 el 28 retenu (éclaté en losange : coque en haut, cellules à gauche, carte et porte sur le bac, boîtier à droite) ; plus de brûlure au-dessus d'el 24.
- r1 (8, la suite) : étiquettes posées sur le sujet (→ place fixe en zone haute) ; chiffre géant sur les packs (→ recul) ; goulet plomb caché par la pince rouge (→ el 34) ; cellules brûlées au bout (→ el 24).
- c1 (2) : coque dans l'en-tête à +0,22 s (→ caméra qui mène, shift baissé), chiffre encore sur les goulets (→ d 300, ty 101).
- Budget d'images atteint (26). Après c1, **vérifié par mesure de pixels seulement** (sharp, `band.cjs`, `rgb.cjs`) : la coque ne monte plus au-dessus de y ≈ 450 (en-tête 236–410) ; sous le chiffre, la bande 640–800 est noire et le sujet est sous 800 ; le plan lithium à d 75 était un voile vert sur tout le cadre (G ≈ 170) → d 120 (G ≈ 130, encore teinté).
- Planches laissées pour le chef, NON lues par moi : `ouverture.jpg` (8 instants, `explode` −0,3 → +2,5, fichier `ouverture.json`) et `suite.jpg` (22,6 · 26,4 · 29,5 · 31,0 · 36,8 · 40,4 · 42,2 · 42,6).

## Un cran en dessous (franchement)
- Le cœur (les cellules) n'est pas la pièce la plus éclairée de l'éclaté : éteintes jusqu'à « cœur » (27,96), elles ne s'allument qu'à leur mot.
- 42,0 → 42,7 (« Le lithium, bien moins ») : le flot vert du goulet large teinte encore tout le cadre ; pas revu à l'œil. Si c'est un voile, baisser `rush` à ≈ 0,7 sur ce plan ou reculer encore.
- 36,3 → 37,5 (chiffre géant, d 300) et 39,7 → 41 (goulet plomb, d 92, el 34) : cadrages corrigés au calcul, pas revus à l'œil.
- Le câble rouge traverse l'éclaté en diagonale (c'est le vrai câble ; il charge le cadre).

## Couverture proposée
Repère `eclate:lithium` (29,32) ; pose `{ "tx": -18, "ty": 100.2, "tz": 84, "d": 125, "az": -48, "el": 28, "fov": 30, "shift": 150, "side": 0, "roll": 0, "drift": 0, "dof": 0 }` (vue en o2) ; état `{ "explode": 1, "cells": 1, "led": 1, "probe": 1, "gate": 1, "live": 1, "frost": 1, "mood": 0, "fx": -18, "fy": 92.2, "fz": 84, "fs": 30 }` : l'éclaté entier au soleil, cellules vertes, LED verte, porte ouverte.

## Sons (pour le monteur-son ; tous dans les souffles)
- 19,76 + 0,22 / 0,30 / 0,38 / 0,46 : le clic de chaque pièce qui se sépare (boîtier, carte, porte, cellules) ; la coque à 19,76 même est sur « l'ouvre » : la décaler au souffle (≈ 20,10).
- 22,40 → souffle après « mesure » : un petit bip/scan (LED verte, `probe`).
- 27,96 → souffle après « cœur » : un ting doux (les cellules s'allument).
- ≈ 30,37 : la coupe du principe (`hit` dans le souffle avant « Pourquoi »).
- 36,29 : le chiffre géant posé (souffle après « ampères »).
- 40,28 → souffle après « s'effondre » : une chute (le voltmètre plonge), avec le punch.
- ≈ 42,0 → 42,4 : le flot vert qui passe (souffle doux, bus `fx`).

## À changer ailleurs
- `episodes/B01-booster/index.html` : rien — les quatre étiquettes de l'acte (`chip-mesure`, `chip-porte`, `chip-lithium`, `chip-plomb`) servent. (« LE RELAIS · ALTERNATEUR », visible en haut à gauche sur o1, a disparu des planches suivantes : réglé ailleurs.)

## Retouche du 09/12 (« Alors… on l'ouvre », toopen → eclate + 0,5 s ; seul `acte2.js`, couture d'entrée : même az/el, même état)
- Booster trop petit à « Alors… » → `OPEN` d 95 → 66, shift 100 → 60 (`OPEN_HOLD` shift 40) : le booster entier, plein, de trois quarts, ≈ 80 % de la largeur, dégradé satiné lisible → vérifié à 19,46 et 19,76.
- Cascade peu lisible, cellules qui sortent petites en bas à gauche → la caméra recule et tourne autour du grand axe pendant l'éclaté : `OPEN_LEAD` (az −62, d 100, el 29, shift 5) à +0,3, `EXPLODED` (az −86, el 27, d 116, shift 50) à +1,3. L'éclaté s'empile dans la hauteur du cadre : coque, carte + boîtier, bac, cellules en bas → vérifié à +0,45, +0,8, +1,5.
- Câble rouge en travers de l'éclaté → à az −86, il entre par la gauche et finit au boîtier (« sur le câble ») sans barrer les pièces (az −48 à −75 : il passait entre bac et carte, planches e1–e3) → vérifié à +0,8, +1,5.
- Coque contre l'en-tête à +0,25 (o1) → recul avancé à +0,3, shift 5 → vérifié à 20,01.
- Planches : `.cache/planches/B01/retouche/` e1–e3 (poses), o1, o2, `ouverture-vs-064.jpg` (o2 au-dessus du 064).
- À voir sur le brouillon : `npm run camera` mesure 163 °/s dans la seconde 21 (avant : 129) — la plongée az −86 → −36, d 116 → 40, vers `SMART` en ≈ 1 s. Si `qa` la dit heurtée : couper sur « câble » (21,2) de l'éclaté à `SMART` au lieu de glisser (hors de cette retouche). Le boîtier recouvre un coin de la carte à +1,5 ; les cellules frôlent la ligne de sous-titres (≈ y 1400).

## Retouche du 09/12, seconde (retoucheur ; planches `.cache/planches/B01/retouche/` v1–v4, `avant-apres-1.jpg`, `avant-apres-2.jpg`)
- (6) 21 s, plongée éclaté → SMART à 163 °/s → coupe sur « câble » (`cable` −0,12) vers SMART0 (SMART d × 1,3), poussée jusqu'à SMART ; `explode` finit pile sur la coupe (1,36 s), l'état de la coupe le confirme (`explode` 1) → vérifié à 21,3 ; `npm run camera` : seconde 21 à 29 °/s.
- (7) heurts 27,1 / 38,7 / 41,4 → trois coupes : « au fond » (`eclate:fond` −0,36) vers CELLS0 (CELLS d × 1,2) ; « la tienne » (`principe:tienne` −0,12) vers NECK_LEAD0 (d 104 → 92) ; « Le lithium » (`principe:lithium` −0,2) vers NECK_LI0 (d 130 → 120 → 110). Étiquettes LA PORTE et PLOMB sorties avant leur coupe → vérifié à 27,0, 38,5, 41,3.
- (8) 32,5 « toute batterie freine son » → PRIN de face `{ tx −30, ty 96, tz 60, d 150, az −90, el 20, shift 100 }` : les deux packs sur la baie sombre, sans les pièces de l'éclaté derrière ; PRIN_LOW en découle (az −98) → vérifié à 32,5, 36,6. Les packs restent moyens (batterie en bas à gauche, cellules en haut à droite).
- (8) 36,4 chiffre géant qui chevauche un texte → non corrigé ici : c'est le cadre de ligne de `.fig__v` qui recouvre le `kicker` du même bloc (même ℹ sur 065 et HS08) — voir « À changer ailleurs ».
- À voir sur le brouillon : `qa` aux trois nouvelles coupes ; 30,4–32,3 s reste une plage fixe (`npm run camera`), hors liste ; 23 s (SMART → GATE_WIDE, 45 °/s) et 20 s (54 °/s, l'éclaté) à surveiller.

### À changer ailleurs
- `kit/brand.css` (ou `kit/lib/blocks.js`, `keyFigure`) : le `kicker` et la valeur d'un chiffre géant se chevauchent pour `check` (ℹ content_overlap « div.kicker.fig__k inside b.fig__v », B01 36,4 s, 065 38,04 s, HS08 26,48 s) — donner au `.fig__k` sa propre ligne au-dessus du cadre de `.fig__v` (marge basse ≥ l'interligne de la valeur), ou poser `data-layout-allow-overlap` sur `.fig` si c'est voulu.
