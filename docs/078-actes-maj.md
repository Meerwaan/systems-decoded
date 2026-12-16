# 078 — ce que les décors ont changé (à lire avant docs/078-actes.md)

1. **Image 0 = candidate A** (POV volant, déjà `POSE0`, 69 % éclairé) : les balais balaient dès l'image 1, la brosse tourne derrière le verre, la veille du capteur sous le rétroviseur.
2. **Capteur (capteur.js, journal docs/journal/078-capteur.md « Ce que lit l'état »)** : poses `sensor`, `exploded`, `explodedClose`, `board`, `coupe`, `coupeLow` remplacées dans `VIEW`, `promesse` ajoutée (d 28 : à d 60 le capteur n'est qu'un timbre).
3. **L'ouverture** : `explode` 0 → 1 en 1,1 s, ease `"none"` (la cascade et ses retards sont dans capteur.js) ; fermeture 1 → 0 en 0,6 s, `"none"`. La caméra **pousse** de `VIEW.exploded` (d 46) vers `VIEW.explodedClose` (d 39, az −74) en `sine.out` 1,2 s depuis « ouvre » : ≈ 65 % de la largeur en fin de cascade, à vérifier sur la planche de l'ouverture (si une pièce sort, garder d 39 et resserrer d 46 → 44).
4. **Pendant l'autopsie** (BENCHED) : `wet` ≤ 0,25 et `flood` 0 (le fond reste calme), sauf sur « noient ».
5. `alive` n'agit que si `bay` > 0,6 ; `bay` < 0,6 allume les trois projecteurs d'autopsie de capteur.js. `seen` jamais sous 0,3.
6. **Voiture** : plaque sans caractères et sigle de calandre masqués (voiture.js) ; mains et `skim` faibles au journal docs/journal/078-voiture.md (plans de mains courts). `skim` ne montre pas le capteur : pose de dehors qui le montre `T(0, 132, -55), d: 55, az: 178, el: 35, fov: 40`.
7. **Climax** : `VIEW.climax` tient (bras, brosse, gerbes) ; la mousse à `foam` 1 fait encore des pâtés beiges — une retouche de décor passera après les actes, composez sans compter sur elle (`foam` ≤ 0,7 si possible).
8. **Habillage** (habillage.js) : bornes d'aspiration sur le parvis, visibles dans `pov` (la chute) en contre-jour ; rien sur la voiture.
