# 060 · `src/reseau.js` — journal du décor « le réseau »

Agent `decor`, 27/11. Dossier temporaire : `.cache/planches/060/reseau/`.

## Choix

- **La France** : `buildMap` du L02 importé tel quel, on n'en garde que le contour (ses 2 900 postes et ses liens sont masqués : ce sont des postes, pas des foyers, et leur ordre part du poste du L02, pas de Paris). Les foyers sont un nuage à moi (≈ 15 000 points, semés, plus denses dans les villes), contour du L02 recopié (non exporté) pour le semis et pour un masque « terre ». Un point n'a jamais qu'une couleur : `moved` (veille, par plaques d'ouest en est = « peu à peu »), `heat` (signal, depuis Paris avec du désordre), `wave` (l'anneau veille depuis Paris ; derrière lui, la chauffe repasse à l'encre, rien ne s'éteint en noir).
- **La courbe** : un seul plan dressé à `CURVE.z`, tout dessiné dans le shader (courbe 4 px, ligne rouge, fantôme, écart veille, trait de 12 h 30, tête du tracé) — largeurs en pixels, aucune allocation.
- **Les rangées** : coffrets de verre instanciés (arêtes au `fwidth`, fondues quand le coffret devient petit), bande de modules pleine (texture mipmappée : de loin, elle se fond en gris), et le repère du contacteur au repos en point veille sombre qui prend le relais de loin.
- **La sirène** : faîtage et tuiles en lignes, mât, moteur, carter à huit lumières, rotor plein qui tourne avec `cycles` ; le son en bandes concentriques (une bande par cycle, qui monte et redescend).

## Avancement

- 20 h 13 → 20 h 19 (agent d'origine, coupé à 20 h 20) : cinq planches (`.cache/planches/060/reseau/060-reseau-1…5.jpg`, essais `e1…e5.json`). La France, `moved`, `heat`, `wave`, la courbe (tracé, ligne rouge, pic abaissé) et la sirène tenues dès la planche 2 ; les poses resserrées planches 3 à 5.
- 23 h 15 (reprise, agent neuf) : fichier vérifié et fini, pas réécrit.
  - **Rangées** : la face des modules s'éclaire d'elle-même (carte émissive sRGB : modules gris à 0,42 de leur teinte, repère du contacteur au repos en veille sombre 40/128/88), car loin des lampes du plateau la rangée était noire ; arêtes des coffrets 0,72 → 0,55 (le verre s'efface, les modules pleins se lisent) ; points du repère au repos 0,7 → 0,85. Planche 6 : les coffrets proches se lisent (cadre + barre de modules), les lointains deviennent des points veille sombres — « tous au repos ».
  - **Sirène** : `cycles` va jusqu'à 4 — de 3 à 4, les anneaux du troisième cycle continuent de s'éloigner et s'éteignent avant le bord du quad (planche 7 : 3,5 et 3,9, aucun bord carré) : la fin du plan ne fige pas. Le rotor tourne avec l'enveloppe du son (il monte en régime et ralentit à chaque cycle, immobile entre deux), au lieu de `cycles × 9`.
  - `update` : la boucle `for…of` sur les contours (un itérateur par appel) devient une boucle indexée. Rien d'autre n'alloue (uniformes, une rotation, `setPartOpacity` qui sort tout de suite si rien ne change).
  - `npm run check -- 060` passe (0 erreur).

## Les nombres de l'état, chez moi

- `france` : contour du L02 (opacité) + foyers (`uAmount`) ; 0 → tout invisible.
- `moved` : chaque foyer passe en veille quand `moved` atteint sa plaque (64 plaques, ≈ ouest → est, avec du désordre) ; un sursaut de taille au passage.
- `heat` : chaque foyer passe au signal selon sa distance à Paris (74 %) + du désordre (26 %).
- `wave` : l'anneau veille part de Paris (`r = 1,1 × wave`, en fraction de la plus grande distance) ; derrière lui, `heat` est effacé (encre, ou veille si déplacé) ; la bande éclaire la terre, à peine la mer ; à 1, l'anneau est sorti.
- `curve` : la courbe tracée de 11 h (0) à 14 h (1), 12 h 30 = 0,5 ; la bosse de midi monte de 0,31 à 0,44 et longe la ligne rouge de ≈ 0,42 à 0,5 (rouge là où elle touche) ; la plume en tête.
- `drop` : la bosse perd 80 % ; l'ancienne reste en fantôme d'encre, l'écart se remplit de veille, un trait veille marque 12 h 30. `A.peak` suit.
- `rows` : coffrets et modules naissent du plus proche au plus loin (`aOrder`), ≈ 2 300 tableaux ; le couloir (colonne x 0, y 0, z ≥ 0 des rangées) est dégagé pour le recul.
- `siren` : sirène, toit, halo (0 → 1) ; `cycles` : 0 muet · 1 un cycle (un anneau net + sa bande) · 3 trois · 3 → 4 les derniers s'éloignent et s'éteignent.

## Poses qui cadrent (vues sur planches, en-tête et zones TikTok dessinés)

- **France** (planches 2 à 4) : `{ tx: -160, ty: 0, tz: 0, d: 75700, az: -8, el: 30, fov: 38, shift: -20, side: 95, drift: 0 }` — la France ≈ 64 % de la largeur, y ≈ 828–1180 (la Corse ≈ 1140), à gauche du centre, sous la zone haute (chiffre géant 9,3). `moved` 0,5 et `heat` 1 se lisent à 270 px ; `wave` 0,5 aussi.
- **Courbe** (planches 4 et 5) : `{ tx: -2300, ty: 2400, tz: 600, d: 44000, az: -12, el: 9, fov: 34, shift: -20, drift: 0 }` — la ligne rouge à y ≈ 800 (juste sous le chiffre géant 2,4), le pic de 12 h 30 vers x ≈ 700 ; la plume à `curve` 0,6 vers x ≈ 830 (calculé), à gauche des boutons. La France dessous, vue rasante, en bande (signal si `heat`).
- **Rangées** (planches 4 et 6) : arrivée `{ tx: -189, ty: 165, tz: 4, d: 3800, az: -6, el: 3, fov: 40, shift: 0 }` (visée = le contacteur, emplacement −1) ; recul par rapport depuis le contacteur, az ramené de −36 vers −6 pendant que `d` est encore sous ≈ 300 (on recule dans la colonne dégagée). À d 1500, az −10, `rows` 0,7 : bon instant intermédiaire. La pose de l'architecte (az −24, el 12) donne un semis sans rangs : moins lisible.
- **Sirène** (planches 2, 3, 7) : `{ tx: 0, ty: 300, tz: 0, d: 880, az: -36, el: -6, fov: 32, shift: -120, side: 40 }` — tête vers y ≈ 1070 ; à `cycles` 3,5 les anneaux vont de x ≈ 180 à 980 avec `side` 0 : `side` 40 les sort des boutons. Plan large (le faîtage se lit) : `{ tx: 0, ty: 170, tz: 0, d: 1700, az: -36, el: 5, fov: 32, shift: -60 }`.

## Ce qui n'est pas au niveau

- **Les rangées** restent le plan le plus faible : des milliers de petits coffrets en perspective (un champ de cadres qui converge), lisibles comme « beaucoup de tableaux » mais pas comme un immeuble ; éclairé 12–13 %. Le recul et le chiffre géant 4,3 le portent ; ce n'est pas une première image.
- Courbe : la France dessous, vue rasante, est une bande un peu confuse (le sujet est la courbe, ça tient).

## À changer ailleurs

`world.js` · `VIEW` (remplacer les quatre lignes) :
```
  rows: { ...P, tx: BOARD.at[0] - 9, ty: BOARD.at[1], tz: 4, d: 3800, az: -6, el: 3, fov: 40, shift: 0 },
  france: { ...P, tx: -160, ty: 0, tz: 0, d: 75700, az: -8, el: 30, fov: 38, shift: -20, side: 95, drift: 0 },
  curve: { ...P, tx: -2300, ty: 2400, tz: CURVE.z, d: 44000, az: -12, el: 9, fov: 34, shift: -20, drift: 0 },
  siren: { ...P, tx: SIREN.at[0], ty: SIREN.at[1] + 300, tz: SIREN.at[2], d: 880, az: -36, el: -6, fov: 32, shift: -120, side: 40 },
```
`world.js` · `FIRST`, la ligne de `cycles` :
```
  cycles: 0, //     its sound: 0 silent · 0 → 1 one cycle (a wave of rings) · → 3 three cycles · 3 → 4 the last rings travel out and die
```
`docs/060-actes.md`, ligne 108 (pour `fin.js`) : après « *trois* », `cycles` 3 → 3,8 jusqu'à la coupe (les anneaux s'éloignent, le plan ne fige pas).

## Pour le catalogue

`060-heures-creuses/src/reseau.js` · `buildReseau()` : la France en foyers (≈ 15 000 points semés, villes denses) — `moved` (veille, par plaques ouest → est), `heat` (signal depuis Paris), `wave` (anneau veille depuis Paris qui efface la chauffe) ; une courbe de charge dressée sur la carte, tout dans un shader (ligne rouge, pic abaissé, fantôme, écart) ; des rangées de tableaux au repos en instances ; une sirène électromécanique sur un faîtage et ses cycles d'anneaux.

Images lues (reprise) : 28 vignettes (planches 2 à 5 de l'agent d'origine : 22 ; planches 6 et 7 : 6).
