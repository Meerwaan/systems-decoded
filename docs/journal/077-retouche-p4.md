# 077 — Retouche, passe 4 (17/12)

Liste fermée du chef (« on perd en qualité… on devient paresseux »). Planches dans le scratchpad de session (a1, c1–c7, h1, o1–o2, v1–v4), 23 images lues.

## Retouche du 17/12

**1. « À changer ailleurs » des deux journaux, appliqués à la lettre**
- chargeur : `plan.js` EXPLODE (run 0,36, at/grow/off du journal) ; bloc `Object.assign(EXPLODE…)` et crochet `DREAD_TEST` retirés de `chargeur.js` (`P.dread || 0`) ; `dread` dans `world.js` (FIRST, BENCHED, CP, apply) ; six poses VIEW remplacées ; `dread` sur « feu » dans `acte1.js` et `dread: 0` au cut de la main ; `acte2.js` : ouverture 0,95 s, FAN_W/FAN, BRIDGE_IN 15,4, BRIDGE 13,1, TRANSISTOR_IN d 14, BARS 13, HEART 9,5, HEART2 10,3, `dread: 0` au cut toopen.
- Écarts, vus à la planche : WHOLE2 `d 27, az −34, el 44` au lieu de `d 25, el 32` (à el 32 la coque arrière traversait « ON L'OUVRE » en bloc flou à 17,4) ; FAN_W `side −15` au lieu de −35 (le transistor passait x 905 à 18,1). Vérifié à 17,1 · 17,45 · 17,8 · 18,3.
- chambre : POSE0 et l'accroche refaits (point 2), PILLOW reculé (d 175, shift −260), mains à un quart (point 3).

**2. L'accroche montre le lieu** — POSE0 `{ tx 14.9, ty 26.3, tz 8, d 40, az −98.5, el −21, fov 50 }` : caméra au ras du parquet contre le mur (−22, 12, 2,5), côté fenêtre, en contre-plongée le long de la plinthe ; le chargeur ≈ 30 % de la largeur à gauche, la table de chevet ouverte et le bord du lit éclairé derrière. Éclairé 26 % (0,04), 25 % (0,6). Glisse vers az −104 (le chargeur va vers le centre) ; la boucle arrive de az −93 (`BACK`) dans le même sens. 1,22 « À côté de ton lit » : BED refait en plan large côté fenêtre (d 205, side 200) : la lampe sur sa table, la tête sur l'oreiller contre sa lueur, la couette, le câble du chargeur en bas. Vérifié à 0,04 · 0,6 · 1,15 · 1,7 · 2,0 · 2,6 · 75,0 · 75,6 · 75,9.

**3. Les gens** — mains : fov 32, d 70–74, vues côté fenêtre, lampe derrière, image poussée à droite (`side −220/−240`) : l'avant-bras sort par le bord droit (côté du lit), sa boule de fin hors cadre. HAND2 d 70 ; GRIP d 74, az −60 (l'avant-bras sort par le haut, vers le lit). Vérifié à 8,5 · 9,5 · 58 · 62. Dormeuse : 1,7–2,6 et 14–14,5, tête entière, ≈ 1/5.

**4. Ouverture et transistor** — `punch` de « découpe » retiré ; TRANSISTOR visé entre transistor et transformateur (`T(1.6, 21.6, 5.6), d 14, az −40, el 24`) : les impulsions vertes vont de la patte au primaire dans le cadre. Vérifié à 20,45 · 20,9 · 21,4.

**5.** `npm run camera -- 077` ✓ : 1 % quasi fixe, aucune plage fixe ≥ 1 s, 26 coupes. `npm run check -- 077` passe (contraste ⚠ du nav de l'en-tête à 21,11 s, 4,44:1).

**Encore un cran sous le 064, franchement :**
- 0,04 : on voit un lieu (table, bord du lit) mais il est sombre et brun ; le chargeur fait ≈ 30 % de la largeur, pas 40 ; la dormeuse n'est pas lisible depuis la plinthe (le plateau de la table la cache).
- 1,7–2,6 et 14,5 : l'abat-jour brûle sous le titre-choc ; la tête est une silhouette sombre, lisible comme « quelqu'un au lit » mais pas plus.
- 8,5, 9,5, 58 : la main en `touch` 0/1 est paume en l'air, doigts écartés : on dirait une main de mannequin qui mendie, pas une main qui hésite.
- 20,45–20,9 : la languette du transistor est toujours brûlée, sans `punch` : c'est la lumière `qKey`.

**À changer ailleurs :**
- `chargeur.js` l. 889 : `qKey.intensity = 1.1 * …` → ≈ 0,5 (la languette brûle à 20,45 dans TRANSISTOR_IN, d 14 az −48).
- `chambre.js` l. 922 : la peau de l'avant-bras (`taper(…, 42)`, jusqu'à −42) dépasse la manche (−41,5) : probablement la boule de peau vue en haut à droite à 8,5 et 58 dans les cadrages plus larges (hypothèse, non isolée) ; raccourcir la peau à 40 ou allonger la manche à 44.
- `chambre.js` `GEST[0]` et `GEST[1]` : `back: [0, -1, …]` met la paume vers le haut ; une main qui hésite au-dessus d'un chargeur a le dos en haut (`back: [0, 1, …]`).
- `chambre.js` l. 1290 : la lampe sature sous le titre-choc à 1,7–2,6 ; `shadeOut` ≈ 0,7 × dans les plans larges, ou un `lamp` < 1 permis sans éteindre la pièce.
