# 081 · acte2b.js — journal

## Monté (22,10 → 36,66)
- 22,10 `principe` − 0,18, `follow` 1, ta voiture seule qui accélère (230 → 141 m) : l'onde seule arrive, large (`chip-onde`) ; sur « ton écho » il part du nez (`chip-echo`), `tight` 0 → 1 jusqu'à « approche » pendant que la caméra passe devant le nez.
- 25,85 `radar` − 0,2, de profil, à 25 m/s (90 km/h) : l'onde large au-dessus, l'écho dessous ; `tight` 0,1 → 1 de « 90 » à « 4 000 » ; chiffres géants 90, puis +4 000, avec « exemple : radar à 24 GHz ».
- 30,39 `repos` − 0,13, de derrière, entre les voies : un cadre et un ruban par voiture, la ligne se trace devant elles sur « invisible » (`chip-ligne`), sans coupe jusqu'à 36,66.
- Seuil, même mouvement : la caméra passe entre les deux voitures vers la ligne, la tourelle au fond, vitre noire. `followCall` sur `suis`.

## Écarts au plan
- Repos et seuil filmés de derrière et non en `VIEW.plunge` (de face) : de face la tourelle ne pouvait pas être dans le cadre et les rubans étaient minces.
- `tight` repart de 0,1 à la coupe de 25,85 : le tassement se voit une deuxième fois, avec le chiffre.

## Raté puis corrigé
- De derrière et de haut, azimut −10 : sa voiture sortait à droite, les sous-titres couvraient la tienne.
- Profil : au-delà de x −1300 ou de y 190, la glissière centrale revient devant la voiture (`STEP_OUT` de voie.js).

## Sons
- 23,1 l'écho part ; 23,1 → 25,1 fronts qui se resserrent ; 27,3 et 28,4 les chiffres ; 31,0 les cadres se serrent ; 32,6 → 33,0 la ligne se trace ; 35,4 → 36,6 passage entre les deux voitures.

## À changer ailleurs
- Rien.

## Planches
`.cache/planches/081/acte2b/` a (essais) à f. 44 vignettes tirées, au-dessus des 26 prévues.
