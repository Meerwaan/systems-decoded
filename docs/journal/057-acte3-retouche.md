# 057 · Machine à laver — retouche de `acte3.js` (22/11/2026)

Agent neuf. Liste fermée : qa du brouillon `renders/057-machine-a-laver-draft.mp4` + relecture du chef. Coutures gardées : la coupe d'entrée à 48,07 (pose DRUM et état) n'a pas bougé ; à 61,93 la caméra arrive sur la même pose qu'avant (`ty 44, tz 6, d 560, az −116, el 18, fov 30, shift 60, side 0`), même état (knock 0, bolt 1, litBolts 0…).

Méthode : la pointe de la flèche (à 62 cm du centre du tambour) et les boulons projetés à l'image, calculés image par image avec le `pathCurve` du kit (script de travail hors du dépôt), puis vus sur une planche.

## Défaut → correction → vérifié à

1. **Heurté 48,3 s (15,4)** → sous `SPIN.smear` (200 tr/min) c'est le tambour percé qui tourne en gros plan, et ses trous papillotent. `rpm` part de la coupe (48,07) en `power2.out` sur 0,9 s : 200 tr/min dépassés en deux images, le tambour est lisse. Le compteur de l'en-tête monte toujours depuis 0, sans saut. → Pas d'image pour ça (un `look` ne montre pas le papillotement) : à lire au prochain `qa`.
2. **Heurté 50,6 s (24,3, le pire du film)** → le recul d 141 → 330 en 1,2 s est supprimé. Le gros plan pousse lentement (d 150 → 141 → 136) pendant que la boule se forme. Puis une **coupe à 50,82**, trois images avant « Il », sur la cuve dans sa carrosserie (`PULL`, d 470, `side` 60), et ce plan dérive lentement jusqu'à la coupe du climax (d 465 → 440, `side` 60 → −20). → `npm run camera` : seconde 50 à 6 °/s (avant : 72), seconde 51 à 19 (avant : 49).
3. **Flèche dans la colonne des boutons à 51,6 / dans l'en-tête à 53,5** → réglé par le même plan large : pointe calculée entre x 71 et 875, et à y ≥ 446 sur tout 51,12 → 55,95 (punch compris). → planche : 51,4 (pointe ≈ x 865), 53,5 (pointe sous l'en-tête), 55,6 (pointe ≈ x 80, dans le cadre).
4. **Heurté 57,9 s (14,4)** → le plan de la libération s'ouvre immobile (`path(…, { from: "stop" })`). Il tient pendant la chute (d 300 → 312 jusqu'à 58,64), puis recule à vitesse régulière jusqu'à la même pose finale. `knock` 1 → 0,3 pendant que les boulons sortent (57,76 → 58,56) : les boulons sont portés par la carrosserie, ils ne sautent plus au sol. → `camera` : seconde 58 à 9 °/s (avant : 49) ; 59–61 à 23–28.
5. **58,0–58,5 : chute hors du cadre** → `FREE0` visé plus bas, qui regarde vers le sol (ty 34, el 18, d 300, shift 125, side 40) : têtes à y ≈ 500 → 960, carrelage à y ≈ 1 110 → 1 225, au-dessus des sous-titres. `bolt` en deux temps : sortie 0 → 0,754 en 0,45 s, puis chute 0,754 → 1 en 0,5 s, linéaire. Chaque boulon tombe en ⅓ s, en accélérant ; ils touchent le sol à 58,55, 58,63 et 58,71. `litBolts` s'éteint après (58,71). `chip-oubli-d` passe entre les têtes du haut et celle du bas (−366, 33). → planche : 57,9 et 58,15 (têtes, étiquette), 58,45 (un boulon en l'air), 58,75 (au sol, lisible), 59,7 (`chip-ressorts-d` en place).

`npm run check -- 057` passe. 8 images lues.

## Reste à voir au prochain brouillon
- Au `qa`, les trois heurtés (48,3, 50,6, 57,9) ; nouvelle coupe à 50,82 (caméra seule, aucun nombre remis).
- 57,9 : le dos de la cuve, très grand, monte jusque sous l'en-tête (déjà le cas à d 200 ; non retouché, hors liste).
- La flèche du climax (55,95 → 57,71) n'a pas été revue (hors liste).

## À changer ailleurs
- `episode.json → sfx` (monteur-son, facultatif) : les boulons touchent le carrelage à `reponse:cuve+0.31`, `+0.39` et `+0.47` (58,55 / 58,63 / 58,71). Le seul son posé là est `ressort.wav` à `reponse:cuve+0.36`.
