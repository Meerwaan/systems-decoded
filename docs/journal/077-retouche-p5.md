# 077 — Retouche, passe 5 (17/12)

Consigne de l'orchestrateur : plus de mains ni de tête peintes à l'écran, l'accroche refaite, une image par phrase. Planches dans le scratchpad de session (`077/p5-a` à `p5-d`, `p5-final-vs-064.jpg`), 9 images lues.

## Retouche du 17/12

**1. Les mains disparaissent** : `chambre.js` force `hand.root.visible = false` (quoi que dise `reach`).
- 6,62–10,1 « débrancher / Lequel ? » : HAND et HAND2 sans main (`d 30, az −78, el 6` puis `d 30, az −40, el 14`). Sur « débrancher », `pull` 0 → 1,4 (un cran, les broches encore dans leurs trous) ; la coupe du téléphone remet `pull: 0`. Vérifié à 8,0 · 8,8 · 9,4.
- 55–62,3 « effleure-le… débranche-le… pareil » : HAND_A–D est une orbite sur le chargeur seul (`az −76 → −47`). « Tiède / Normal » est l'étiquette existante, `hot` 1 sur « chaud » (la coque vire au signal), « débranche-le » met `pull` à 1,6 ; GRIP (« pareil ») refait le même cran de profil. Les tweens `reach` et `touch` sont retirés. Vérifié à 58 · 59,6 · 61 · 62.

**2. La dormeuse** : `sleeper.pivot.visible = false` (tête, cou, épaule du t-shirt). Il reste l'oreiller creusé et la forme sous la couette. « Tu tends l'oreille » (13,48) devient PILLOW, un plan subjectif depuis le bord du lit, caméra ≈ (64, 51, 26), à travers le côté ouvert de la table de chevet : le chargeur au loin, petit, ses anneaux qui battent ; poussée d 71 → 66, fov 26. `wake` est retiré. Vérifié à 14,5.

**3. L'accroche** : POSE0 `{ tx 0.5, ty 21, tz 3, d 28, az −52, el −10, fov 34, shift −80 }`. Le chargeur fait ≈ 50 % de la largeur, entier, de trois quarts, en légère contre-plongée, sur sa plaque contre le mur sombre ; éclairé à 53 %. Poussée lente vers HOOK_END `{ d 26.5, az −47, el −9 }`. À 1,22, BED est plus haut (`el 8`) et passe à `lamp: 0.7` : la lampe ne brûle plus, l'oreiller est rayé par les bandes du lampadaire, on voit la couette, le téléphone et le câble. NEAR (2,8) remet `lamp: 1`. `chambre.js` : `shadeOut` passe de 1,1 à 0,45 × et `shadeIn` de 1,8 à 1,1 ×. BACK `{ d 30, az −58.7, el −11.3 }` : la boucle arrive dans le sens de la sortie. Vérifié à 0,04 · 1,3 · 1,6 · 2,8 · 75,96 (même cadre que 0,04, sans le titre-choc).

**4.** `npm run camera -- 077` ✓ : 0 % quasi fixe, aucune plage fixe, 26 coupes. La première version de HAND_A laissait une plage fixe 56,3–58,6 ; l'orbite a été élargie. `npm run check -- 077` passe (contraste ⚠ du nav à 21,11 s, 4,44:1, déjà là).

**Encore dessous, franchement :**
- 1,3 : le lit se lit comme « un lit la nuit », mais pas comme « quelqu'un dessous ». La couette est brun sombre et la bosse de l'épaule ne ressort pas. Le chargeur n'est pas dans ce cadre, seulement son câble.
- 14,5 : on ne voit pas l'oreiller au premier plan. Le dessus de la table bouche toute ligne de vue tirée depuis la hauteur de l'oreiller, et le plan se lit comme « le chargeur vu à travers la table de chevet ».
- 8,8 : à 270 px, le cran sorti se lit comme un écart de profil ; les broches elles-mêmes ne brillent pas. Avec le punch, le chargeur est haut à droite du cadre.
- 58–60 : la chaleur n'est que la teinte signal (`hot`) ; aucun air ne bouge au-dessus du boîtier, `chargeur.js` n'a pas cet effet.
- La teinte générale reste brune, plus chaude et moins contrastée que le 064.

**À changer ailleurs :**
- `chargeur.js` : un état `shimmer` (air qui ondule au-dessus de la coque, suivant `hot`) donnerait le « trop chaud » sans main.
- `chambre.js` `M.duvet` (0x8e8374) : une couette plus claire, ou un liseré `RIM_BED` sur la bosse de l'épaule, ferait lire la forme couchée à 1,3.
