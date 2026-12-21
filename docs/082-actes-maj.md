# 082 : ce que les décors ont changé (à lire AVANT docs/082-actes.md, ceci l'emporte)
1. Première image fixée (D4) : `POSE0` recule, l'arbre entier se reconnaît sous le titre, vert, le feu dans son tiers bas (`burn` 0,25, `dry` 0,25, `lamp` 0,6). `VIEW.low` (voisin) = même cadre : l'arbre ET sa pièce se lisent. Planche : `.cache/planches/082/chef/image1.jpg`.
2. Le salon est au soir `dry` 0,25 (vert) ; il ne brunit que dans `repos` (0 → 0,85) et au labo. Un feu ne se voit que sur un arbre dont la silhouette reste lisible : garde toujours un bord de l'arbre et un bout du lieu dans le cadre, jamais une nappe orange plein cadre (2,9 s et 9,1 s sur bouchons étaient trop près).
3. `VIEW` recalées : `hall`, `garland`, `exploded`, `wood`, `bough`, `needle`, `cut`. `PIECES` d'origine compensées dans `coupe.js` : ne pas y toucher.
4. `burn` va jusqu'à 2 dans `feu.js` (1 → 2 : le feu retombe, carcasse à braises) ; `sapin.js` à vérifier au-delà de 1.
5. Couloir : caméra à x ≤ 62 ; rester sur la porte jusqu'à « dehors » ; `leave` linéaire ; quatre personnes entières de dos.
6. `days` : nuit à 0, 1/3, 2/3, 1. `bench` et `out` basculent à 0,5 : seulement sur une coupe.
7. fin.js : « sa coupe se bouche » se voit à `el` 28 à 34 ; `mark` 1 et `water` entre 0,1 et 0,9 font verser l'arrosoir.
8. Mouvement : `npm run -s camera -- 082` ≤ 10 % d'image quasi fixe, aucune plage fixe de 1,5 s ; la caméra ne s'arrête jamais.
9. Fini et beau : grand cadre du labo à 38,2 s, feu en volume, arbre noir dedans. L'image ne descend plus en dessous.
