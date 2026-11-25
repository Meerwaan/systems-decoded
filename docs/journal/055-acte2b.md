# 055 · Roulette du dentiste — journal de `acte2b.js` (30,31 → 43,99)

21/11. Agent `acte`, fichier `episodes/055-roulette-dentiste/src/acte2b.js`. Planches : `.cache/planches/055/acte2b/` (p1 à p5, 26 images lues, avec en-tête et zones TikTok).

## Les instants (voix réelle)
`toprincipe` 30,31 · « vite » –31,00 · « L'air » 31,48 · « pousse » 31,80 · « roue » 32,16 · « billes » 33,12–33,32 · « presque » 33,72 · « freine » –34,76 · « Plus » 35,16 · « vingt » 35,48 · « Mais » 37,36 · « force » 38,44–38,60 · coupe repos 38,87 · « L'eau » 38,99 · « l'air » 40,48 · « sien » –41,16 · « Et » 41,52 · « là » –41,80 · `topedalc` 42,04 · « dentiste » 42,28 · « appuie » 42,84 · « pédale » 43,40–43,72 · `tozero` 43,99.

## Ce qui est monté (quatre coupes : 30,31 · 31,36 · 38,87 · 42,04)
1. 30,31 « Pourquoi si vite ? » : établi, la tête **assemblée vue à travers** (`explode` 0, `skin` 0 : le boîtier en verre), de près et d'en haut (`WHY`, d 70 → 63, el 22, dof) : la turbine en flou cerclée de vert entre ses deux roulements, l'en-tête à 400 000.
2. 31,36 (souffle après « vite ») coupe plus bas et plus large (`RUN`, az −56, el 6, d 96) : la roue **au repos** (l'en-tête tombe à 0 : « on repart du repos »), la tête de l'air descend le col (`air` 0,9 → 1 sur « pousse »), `chip-air-b` sur `A.airHead`. Sur « pousse » la roue démarre (`turn` 0 → 2,6, power2.in), le flou la prend vers 32,6 (`spin` 0,16), puis `spin` monte jusqu'à 1 à la fin de « freine » (power2.out) : **l'en-tête compte jusqu'à 400 000 pendant « presque rien ne la freine »** — c'est la démonstration. `litRotor` + `chip-turbine-b` sur « roue », `litBearings` + `chip-billes-b` sur « billes ». Orbite az −56 → −44 → −32.
3. « Plus de vingt fois… » : recul par rapport (d 64 → 125, shift −80) posé à 35,00, la tête sous le panneau ; `#f1` 35,00 → 37,20 ; la barre Turbine part de la longueur de la Formule 1 et s'allonge sur « vingt » (1,1 s).
4. « Mais elle n'a presque pas de force » : la caméra descend l'axe (`BLK`, d 125, az −14) ; le bloc d'émail monte (sine.inOut) et touche la pointe sur « force » ; `litBur` ; `chip-email-b` (le bloc nommé, sinon on ne sait pas ce qu'il est) ; sur « force » `spin` → 0,04 en 0,2 s : **les augets réapparaissent et tournent lentement** (la roue cale presque, l'en-tête tombe à 16 000) ; punch « force » relâché avant la coupe.
5. 38,87 « L'eau attend dans son tuyau, l'air dans le sien » : profil, manche en verre (`PROF0` tx 54 → `PROF1` tx 4) : la caméra descend les deux conduits jusqu'à la tête ; l'eau veille immobile en bas, l'air encre au-dessus ; **chaque étiquette roule sur son conduit** (ancre qui suit le point du conduit sous la visée de la caméra : `window.SD.stage.cam.tx`), « Eau » dessous, « Air » dessus. « Et là… » : la tête en verre, l'eau qui plonge vers la couronne, l'air vers la roue, jamais mêlés ; `litNozzles` 0,8.
6. 42,04 cabinet (`VIEW.pedal`, az −38 → −30, d 245 → 228) : la botte descend sur le plateau (`foot` 0,35 → 1 de « dentiste » à « appuie »), `chip-dentiste-b` sur la botte, le plateau bascule sur « appuie », l'air part (`air` → 0,08 seulement : plus haut, sa tête monte la colonne sous l'en-tête), `chip-pedale-b` sur « pédale », punch relâché à 43,88.

### Écarts au plan
- Principe sur la tête **assemblée en verre** (pas l'éclaté) : « une roue légère sur billes » se voit — la roue entre ses deux roulements — et la couture d'entrée (acte2 rend `explode` 0) ne rouvre pas l'éclaté sans geste.
- Une coupe de plus (31,36) pour repartir du repos : changement franc (az 22°, el 18°, d × 1,5).
- Le calage : `spin` 0,04 au lieu de 0,35 — au-dessus de 0,13 le flou est le même (`blur = smooth(0.05, 0.13, spin)`), 0,35 ne se voyait que dans l'en-tête.
- `air` 0,08 au lieu de 0,35 en fin d'acte (voir 6).
- Les barres `#f1` : la classe `.bar` du kit (`brand.css` l. 178 : absolue, 46 px, veille) écrasait la mise en page — corrigé dans l'acte (style en ligne au montage), à corriger dans `index.html` (ci-dessous).

## Couture rendue à `acte3`
Cabinet, pose `{ ...VIEW.pedal, az: -30, d: 228 }`, état `press` 1, `foot` 1, `air` 0,08, `calm` 0,3, `room` 1, `mood` 0 ; sur l'établi (invisible) `spin` 0, `skin` 0, `water` 1, `litNozzles` 0,8.

## Planches
- p1 (8) : `WHY` trop près (la tête déborde, le bouton sous l'en-tête) ; `#f1` cassé (les barres réduites à un carré vert) ; le reste bon (repos de la roue, flou, billes, bloc, calage lisible).
- p2 (6) : « Air » posé sur le conduit d'eau, « Et là » tête coupée au bord gauche, « Dentiste » sous l'en-tête, la tête de l'air qui monte la colonne jusqu'à l'en-tête.
- p3 (6) : tout corrigé. p4 (4) : coupe repos, « Air » au principe, « Dentiste », couverture d'acte2 à d 120.
- p5 (2) : à 35,3 le bouton passait encore sous le panneau (recul pas fini) → recul avancé (34,10 → 35,00), **non revu en image** (budget atteint) ; « Émail » à 38,1 bon. `check` avait vu « Émail » sur les sous-titres à 37,97 → étiquette remontée, `check` propre.

## Poses qui cadrent
- `WHY` `{ tx 0, ty BY+16, d 70, az -28, el 22, shift 40, dof 8 }` · `RUN` `{ tx 9, ty BY+17, d 96, az -56, el 6, shift 120 }` · `F1P` `{ tx 0, ty BY+16, d 125, az -24, el 10, shift -80 }` (tête sous un panneau) · `BLK` `{ tx 0, ty BY+7, d 125, az -14, el 6, shift 100 }` (roue en haut, pointe et bloc en bas) · `PROF1` `{ tx 4, ty BY+18, d 105, az -28, el 6, shift 110 }` (tête en verre, les deux conduits qui y entrent séparés).

## Pas encore au niveau
- 35,0–35,4 : le recul avancé n'a pas été revu en image.
- 38,9–40,3 : le manche seul en diagonale, sans la tête : on lit deux tuyaux étiquetés, pas encore « la roulette » (la tête n'arrive qu'à 41,5).
- 32,2–34,8 : beaucoup de vert (liserés de la roue et des roulements + verre) ; à 270 px on lit une masse verte, la roue blanche au centre.
- 30,6 : un éclat blanc à l'arrivée de l'air (bord droit du boîtier).

## Sons (pour le `monteur-son` : ce qui bouge, dans les souffles)
- 30,31 coupe (souffle 29,76 → 30,43).
- 31,36 coupe, la roue au repos (souffle 31,00 → 31,48).
- 32,0 → 32,9 la roue démarre et monte en régime (sifflement qui monte ; souffles 32,76 → 32,96 et 33,32 → 33,72 : y finir).
- 34,10 → 35,00 recul (souffle 34,76 → 35,16).
- 35,48 la barre Turbine s'allonge (sur « vingt » : son à 36,92 → 37,36, ou rien).
- 38,44 la pointe touche le bloc, la roue cale (son dans le souffle 38,60 → 38,99 : un « tock » sec, puis la coupe 38,87).
- 41,16 → 41,52 la caméra arrive sur la tête (souffle).
- 42,04 coupe vers le cabinet (souffle 41,80 → 42,16).
- 43,08 → 43,16 le plateau bascule (clic dans le souffle 43,08 → 43,16, très court ; sinon 43,72 → 43,99), l'air part (souffle d'air 43,72 → 43,99).

## À changer ailleurs
- `episodes/055-roulette-dentiste/index.html`, ligne 28 : remplacer le début de la règle par `.bar { position: static; width: auto; bottom: auto; background: none; display: grid; …` (la classe `.bar` du kit, `kit/brand.css` l. 178, est absolue, large de 46 px et verte : sans cela les deux barres de `#f1` se réduisent à un carré vert en haut à gauche). L'acte le corrige déjà au montage (style en ligne) ; la ligne d'`index.html` le rend propre.
- `docs/055-actes.md` § acte2b.js, couture de sortie : `air` 0,08 (pas 0,35).
