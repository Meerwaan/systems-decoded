# 074 · habillage.js — journal du décorateur

Agent `decorateur`, 13/12. Décor habillé : `habitacle.js` (la rue, l'habitacle) ; `portiere.js` et `levevitre.js` non touchés (le héros et le système). Planches : `.cache/planches/074/habillage/` — **`avant-apres.jpg`** (mêmes 8 instants, avant en haut, après en bas : 0.04, 12.0, 16.0, 17.2, 17.6, 30.5, 43.9, 61.5), zooms `zoom1…4.jpg`, `sans65.jpg`.

## Décidé avant d'écrire

- Le lieu est plein et peint (standard 064) : l'habillage aussi est plein et mat (pas de verre ni de traits du catalogue, qui jureraient dans une voiture peinte), plus sombre et plus calme que la porte, aucune quatrième couleur, aucun texte.
- La rue a déjà ses façades, ses arbres, son soleil : ce qui manquait, c'est l'air (rien ne flotte dans le contre-jour), la vie derrière la glace pendant l'autopsie (la vitre arrière montre une façade à l'ombre, aplat bleu-vert de 16 à 31 s) et une trace de famille dans l'habitacle.
- Une voiture qui passe : aucun plan du film ne regarde la chaussée (la vitre héros donne sur le trottoir de droite et la place) ; écartée, coût sans image.

## Les touches (quatre)

1. **Pollen dans le soleil bas**, dehors, entre le flanc droit et le soleil (`makeMotes`, 260 traînées, blanc chaud du soleil) : l'air de fin de journée en contre-jour. Suit `sun`. Image 0 et climax au soleil (43,9).
2. **Poussière dans le rayon** au-dessus de la banquette, là où tombe le soleil des vitres de droite. Suit `sun` × la lumière de `cabin` ; coupée avec `strip` (autopsie : rien ne flotte devant la porte nue). Le like (61,5).
3. **Trois fenêtres allumées** dans la façade à l'ombre derrière à droite (calées sur la trame du premier immeuble de `habitacle.js` : z 320, x 560, une fenêtre par carreau de 320 × 300 cm), chaudes, rideaux tirés : un soir, quelqu'un est rentré. Fixes. C'est la seule vie que la vitre arrière montre pendant « Alors… on l'ouvre » (16,0, 17,2).
4. **Un ourson en peluche** laissé sur la place du milieu de la banquette, à côté de celle de l'enfant : une voiture de famille en un coup d'œil. Suit `cabin` ; coupé avec `strip`. Le like (61,5).

Les mottes ont un fondu de près (`nearFade`, patch local du shader de `makeMotes` dans `habillage.js`) : une motte à quelques centimètres de l'objectif serait un disque blanc.

## Essais

- p1 : rehausseur + ourson sur la place gauche : hors de tous les plans (le like est un portrait serré de ± 29 cm autour de l'enfant) ; retiré. Ourson sur la plage arrière : pile devant l'objectif à 65 s (abo) ; déplacé sur la place du milieu (x 8, z 70).
- Fenêtres à 0,78 : brun terne, pas « allumé » ; 1,5 : un panneau orange qui tire l'œil derrière la glace héros ; gardé 1,1.
- Pollen 1,1–2,8 : invisible ; 2,2–5,5, `uAmount` 0,8 : se devine à 540 px, à peine à 270.

## Accroche dans le décor (trois lignes, posées)

`habitacle.js` : l'import de `dressHabitacle` ; `const dress = dressHabitacle(); group.add(dress.group);` après `group.name` ; `dress.update(p, time, px);` en tête de `update` (à la place de `void time; void px;`).

## À changer ailleurs

1. **Un disque blanc** sur la banquette / le plancher dans le plan de l'abonnement (65,0 s, orbite `{ d: 200, az: 160 }` de `fin.js`) : il est là **sans l'habillage** (`sans65.jpg`) — un éclat du décor (soleil de shader, `glint`, ou tache de `BOUNCE`) vu de trop près. À trouver par le retoucheur avant le brouillon ; `qa` le prendra pour une lumière parasite.
2. Toujours ouvert (`check`) : contraste `nav span` à 66,6 s (index.html), 3 avertissements.

## Pas au niveau

- L'image 0 ne gagne presque rien : le pollen se devine à peine à 270 px. Elle ne recule pas (76 % éclairé avant et après), mais la rue n'y a pas plus de vie qu'avant.
- La poussière de la banquette se lit en points plus qu'en traînées (la caméra du like est fixe).
- La fenêtre allumée la plus proche est un grand rectangle net au-dessus de la glace à 16,0 : vrai, mais il attire l'œil un instant ; à surveiller sur la planche de « on l'ouvre ».

Images lues : 10 (avant, après ×2, zooms ×4, sans65, porte-074, 064-planche).
