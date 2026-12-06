# 066 · lieu.js (+ lumière de l'établi dans world.js) — journal

Passe DA « standard 064 », 07/12. Consigne : remplacer la grille dans le noir de l'établi par un vrai lieu de neige (sol tassé avec matière, horizon de montagne, ciel en dôme) et une source qui a un endroit ; ne toucher qu'aux matières, à la lumière, au lieu ; l'API de l'état et les VIEW restent valides.

## Fait
- `src/lieu.js` (neuf) : `buildLieu()` → `{ group, sun, U, update(S) }`. Champ de neige (disque 300 m, reçoit les ombres ; matière dans les normales : congères, rides de vent, grain fondus avant 4 px ; la trace du pneu derrière lui, ses pavés imprimés ; deux vieilles ornières à droite ; fond qui se fond dans la brume de l'horizon). Dôme (idiome 064 col.js) : haut sombre, bande d'air, halo du soleil, trois chaînes enneigées éclairées côté soleil. Soleil bas = `DirectionalLight` à ombres longues.
- `world.js` : lieu ajouté à l'établi, sol-grille et flaque verte de `makeBench` cachés ; sur l'établi, la clé du plateau devient une lumière de ciel (0,7), hémisphère ciel/rebond de neige, rim ×0,35 ; la route retrouve ses valeurs à chaque image. `pool` et `grid` restent dans l'état (API) mais ne dessinent plus rien.

## Planches
- avant : .cache/planches/066/lieu/avant.jpg (grille noire, lumière plate).
- essais soleil (sun1.jpg) : az −62 / −20 / +18 (vrai contre-jour). +18 : halo qui brûle le pneu, flanc dans le noir ; −20 : flanc trop sombre à 70 s ; retenu **az −45, el 11** = trois-quarts contre-jour à 23 s (ombre longue vers la caméra, à gauche), lumière rasante sur le flanc à 70–74 s (dégradé lisible, marquage lisible).
- p2/p3 : neige crème trop chaude → albédo neutre (`SNOW`, ink tiré vers un blanc neutre) ; montagnes « en boîtes » (bascule éclairé/ombre trop franche, crêtes trop larges) → crêtes ridgées au carré, 5 octaves, pentes plus douces.
- bande blanche derrière le principe (36 s) : ce n'est pas le reflet du studio (envMap coupé quand même : roughness 1, envMapIntensity 0) mais le champ éclairé vu au ras du sol (caméra à 10 cm) : le thermomètre blanc s'y perdait → `uDim` : le champ passe à l'ombre d'un nuage (×0,45) tant que `pair` est montré (règle du 005 : le décor s'éteint derrière pour laisser lire). p6 : lisible.
- `POOL` : l'établi est dans une trouée de soleil (r 3,2 m), le champ au-delà à 0,36 et fondu dans la brume (2 600 cm).
- check (p7) : passe. ⚠ contraste de la nav de l'en-tête à 44,27 s (une seule fois : avertissement) : le flanc du pneu, maintenant éclairé, passe derrière l'en-tête dans le gros plan « au contact de la neige ».
- final : .cache/planches/066/lieu/066-lieu-avant-apres-064.jpg (avant / après / 064, 6 instants).

## Ce que fait chaque nombre chez moi
- `slab` : le champ s'enfonce de 2,5 cm sous la plaque (comme l'ancien sol) ; `rolled` : relief, trace et ornières glissent en +z avec ceux de contact.js ; `tyre` : ombre de contact sous le pneu et sa trace derrière lui ; `twin` : ombre de contact sous le jumeau (z 95) ; `pair` : le champ passe à l'ombre. `pool`, `grid` : ne dessinent plus rien (gardés dans l'état). Essais seulement : `sunAz`, `sunEl` dans `state`.

## Poses
Aucune VIEW changée. La plus belle : `whole` (21,5 s, « Alors… ») — le pneu sombre sur la neige, son ombre longue, sa trace qui file au fond.

## Pas encore au niveau
- Le soleil se devine (ombres longues, flanc éclairé) mais ne se voit dans aucune des six poses : le cadre 9:16 à fov 32 ne fait que ±9° de large, et le mettre dans le champ à 23 s met le flanc dans le noir.
- Image claire, « high-key » : lisible à 270 px (pneu sombre sur neige blanche), mais moins de noirs profonds que le 064.
- Raccord route → établi (≈ 21 s) : la route est un matin sombre, l'établi un soleil bas ; même pneu, même cadre, lumière différente.
- 54 s : la moitié haute est le pneu coupé, gris uni (pneu.js).

## À changer ailleurs
- `src/route.js` (si son agent veut que la lumière raccorde à la coupe de 21 s) : `import { SUN } from "./lieu.js";` et poser sa lumière / son halo de ciel à `SUN.az`, `SUN.el`.
- `docs/066-actes.md` : sur l'établi, `pool` et `grid` ne dessinent plus rien (le sol est un champ de neige, lieu.js).
- `docs/catalogue.md` : « 066 lieu.js — champ de neige tassée au soleil bas (ombres longues, trace de pneu, ornières, trouée de soleil) + dôme de montagnes enneigées ; options `SUN`, `LIGHT`, `POOL` ; à poser sous tout établi « dehors, en hiver » ; world.js du 066 montre le branchement (lumières du plateau rendues à l'autre décor). »
