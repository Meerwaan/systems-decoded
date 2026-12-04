# 061 — ce que les décors ont changé (à lire avant d'écrire un acte)

- Image 0 retenue : candidate A, POSE0 `shift` −120 (36 % éclairé). Les trajets des pigeons sont posés dans ce cadre (`HOOKCAM` de ville.js).
- `VIEW` recollé : `roofs`, `street`, `under`, `school`, `order`, `whole`, `exploded`, `cabBench`, `pair` changés ; nouvelles poses `door`, `noon`, `rotorBelow` (le rotor vu d'en dessous, `pair` 1, el −40 : le meilleur plan du rotor en ville, à « zéro » et à la relance).
- Sirène : sous `spin` 0,25 le disque ne tourne que par `turns` (tweener `turns` pour montrer les trous qui accélèrent) ; `power` à 0,1 = éclat du contacteur, partir vers 1 tout de suite. Sur le banc l'armoire est en (−125, 0, −52) ; `CAP`, `HORNS` de plan.js ne sont plus lus.
- Panache : `plume` 0,5 colonne, 0,75 tête au-dessus du toit, 1 hors cadre ; `murk` coûte 42 ms/image : ne pas le tenir longtemps. L'usine et le feu disparaissent au-delà de `day` 0,5.
- Ville : `crowd` exige `day` ≥ 0,5 ; `home` porte 0,22–0,42, toi dedans 0,8, claque 0,82–0,94 ; plongée `street` : tu fais ≈ 80 px, vérifier ta lisibilité.
- Plan d'ensemble sur le banc sombre (18 %) : préférer `exploded` et `pair` aux plans larges sur le banc.
