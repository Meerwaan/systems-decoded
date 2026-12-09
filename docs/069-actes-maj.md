# 069 : ce que les décors ont changé (à lire avant ton acte, après ta section de docs/069-actes.md)

1. **POSE0 = F2d** (choisie sur planche, 69 % éclairé avec l'en-tête) : C1 et la course de cuivre dans le mur aux rayons X, vus en enfilade, le front (150) qui arrive vers C1. acte1 : on part de là (le front file 150 → 186 sur « cogne », C1 blanchit, le tube saute), puis on recule sur « Personne n'y touche » vers la pièce (`wide`/`room` : la machine au soleil, la fenêtre) — l'ancienne « poussée d 230 → 200 sur la pose A » n'existe plus.
2. **`jolt` n'a pas de mémoire** : chaque coup = l'acte monte `jolt` à 1 puis le redescend (amorti 0,3–0,5 s). Saut 1,3 cm à C1 ; rien sous 0,4. Au-dessus de 0,4, poussière de plâtre (buanderie).
3. **« on l'ouvre »** : `explode` démarre sur le MOT « ouvre » (`t.explode` = `ouvre:ouvre` 20,96), plus sur « on ». model.js décale déjà les pièces (chapeau, ressort, piston + joints, écrou ; corps et té fixes). Caméra `whole` (d 38) → `exploded` (d 50), sans tourner. Plan le plus soigné du film (exigence de Merwan).
4. **acte2 à 24,6 → 25,7** : `explode` 1 → **0** et `inside` 0 → 1 ensemble (le tween d'`inside` est l'eau qui entre) ; pas 0,35.
5. **acte3** : le front atteint le piston à `front` 72, y reste et suit le piston ; tenir `front` ≥ 72 avant `trigger` 59,27 ; climax `system` d 24, az −30, el 14.
6. **Poses refaites dans `VIEW`** : `run` (le front de face, d 45, az −75), `valve` (d 30), `whole`, `exploded`, `pistonBench`, `airBench`, `system` (d 26), `compare` (depuis +x, az 80, side 60). Les poses du plan d'origine pour celles-là sont caduques.
7. **`cut` > 0,02 remplace le vrai flexible** : on entre dans la coupe sur une coupe de montage, jamais en fondu.
8. Habillage (bidon, panier, évacuation) : visible seulement dans `wide` et `room`. La machine du voisin est en miroir.
