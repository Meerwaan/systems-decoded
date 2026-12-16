# 079 · retoucheur, passe 3 — journal (15/12)

Liste fermée de la passe 3 (1 a·b·c, 2, 3). Fichiers touchés : `src/acte1.js`, `src/ballon.js`, `src/fin.js`, `src/world.js`. Ni `FIRST`, ni `POSE0`, ni `episode.json`, ni la voix. Point vert 28,6, fond noir du climax, autres plans : non touchés. Planches : `.cache/planches/079/retouche3/` (p1 à p4, apres). `check` passe (les deux mêmes ⚠ qu'avant). `camera` : 2 % quasi fixe, aucune plage ≥ 1 s, 25 coupes (21 avant).

Mouvement mesuré comme `qa` (|Δ| moyen, copie grise 72 × 128) sur des `snap` à 30 i/s, sans rendu. Le même calcul sur l'ancien brouillon donne 1,0 pour la première demi-seconde et 1,1 · 2,4 · 0,7 · 3,4 de 7 à 10 s.

## Retouche du 15/12 (passe 3)

| défaut | correction | vérifié à |
| --- | --- | --- |
| 1a · 9,2 ballon surexposé | `acte1.js` : « Cette nuit » s'ouvre sur le chauffe-eau entier (`NIGHT_IN` = cadre `TANK`, d 310 → 218), ampoule `bulb` 0,3 jusqu'à 10,40 (rendue à 1 sur la coupe suivante). L'émail est blanc, ses bords plus sombres, le haut moins brûlé | 9,2 (p1, p2, apres) ; 9,45 (p3) |
| 1b · relance 7 → 11 s | `acte1.js` : un plan toutes les 0,65 à 0,95 s, chacun sur ses mots. 6,68 bout sec (poussée et arc plus rapides) · 7,40 « s'il ne goutte jamais ? » : la croûte vue de l'autre côté, plus serrée, en arc (`DRY_B`, d ≥ 15 : l'entonnoir ne disparaît pas dans le plan) · 8,25 la pause : le groupe en gros plan, poussée rapide (`GROUP_HELD`) · 8,91 « Cette nuit » : le ballon entier · 9,62 « il chauffe » : sous le pied, du côté de l'image 0, le voyant s'allume (`HEAT_FOOT`) · 10,40 « L'eau gonfle » : dans la cuve aux rayons X (`SWELL`) · 11,34 colonne chaude (sans changement). `chip-chauffe` sort à 10,27, avant la coupe | mouvement 7 : 2,8 · 8 : 3,2 · 9 : 2,9 · 10 : 4,6 ; pics seulement sur les coupes (7,40 · 8,27 · 8,93 · 9,63 · 10,40) ; 7,7 · 8,6 · 9,45 · 9,85 (p3) |
| 1c · première demi-seconde | `acte1.js` : la perle va de 0,05 à 0,82 en 0,42 s ; la caméra part d'un arrêt (`from: "rest"` : 0,04 ne change pas) et pousse en tournant (az 15 → 27, d 56 → 47) ; coupe sur le macro du bout du tuyau à 0,42 au lieu de 0,80 (la perle y arrive). La goutte gonfle toujours sur « goutte » (0,92), tombe et touche comme avant | demi-seconde : 4,4 ; 0,3 · 0,46 (p1, p3) |
| 2 · main au levier | `ballon.js` : `makeArm` reçoit `oppose` (le pouce tourné vers l'index) et un repère `itip` ; `pinch` / `pinchToward` placent une pince latérale : la pulpe du pouce sur le bout de la manette, le côté de l'index replié dessous, les autres doigts repliés, l'avant-bras qui arrive de l'avant droit. La main suit l'angle de la manette (`handRig.rotation.z`). `fin.js` : la main arrive en 0,5 s (pince faite à 54,08), la manette se lève sur « soulève » (54,16 → 54,56), l'eau part à 54,52 | 54,3 · 54,6 (p2 : la manette levée dans la pince) ; 55,6 (p2, apres) |
| 3 · 61,5 deux mains, entonnoir dans les sous-titres | `ballon.js` : la même pince tient le bouchon par sa base, la pointe vers la bouche, l'avant-bras qui sort à droite : une seule main. Le bouchon vient d'en dessous, un peu à droite (`plugDir`). Pendant le like, l'entonnoir (`world.js`, `plug` > 0,001) et l'évacuation PVC (`ballon.js`) sont cachés ; le like coupe sur `plug` 0,002 (rien n'apparaît ni ne disparaît dans le plan) et `drip` 0 (pas de couronne en l'air). `fin.js` : `PLUG` el 22, shift 120 : la bouche monte sous le panneau du like, le dessus pâle du meuble remonte derrière la main. Fond derrière les sous-titres à 61,55 : gris moyen 50, 0,2 % de clair (avant : 81 et 27 %) | 61,0 · 61,2 · 61,6 · 62,0 (p1, p2) ; 61,5 (p4, cadre final) |

## À revoir sur le prochain brouillon

- 7 → 9 s : sur la vitesse composite de `camera`, l'arc serré autour de la croûte mesure 114 et 106 °/s (orbite à d 19 : déplacement + rotation). La vue elle-même tourne d'environ 55 °/s, sous le quart de tour. À regarder en mouvement : si c'est heurté, réduire les deux `az` de `DRY` / `DRY_B` (le mouvement reste au-dessus de 2,5 à la seconde 7 avec un tiers en moins, de justesse).
- Mouvement mesuré sur des PNG ; l'encodage du brouillon lisse un peu. La seconde 7 (2,8) et la seconde 9 (2,9) sont les plus justes : relancer `qa --file` sur le brouillon.
- 9,2 : le ballon a son modelé, mais il reste la masse la plus claire du cadre. Si ce n'est pas assez, baisser `bulb` (0,3 → 0,2) dans la coupe `tonight`.
- 0,42 → 1,30 : le macro (bout du tuyau, entonnoir en grand en bas) dure 0,88 s au lieu de 0,50 ; « éclairé » 19 % à 0,46, comme avant à 0,95.
- 54 → 56 : une pince latérale (pouce sur le dessus, côté de l'index dessous). Vue à 270 px, elle tient ; à regarder en pleine taille sur le brouillon.
- 61 → 62 : il n'y a plus d'entonnoir ni d'évacuation dans le plan du like (cachés seulement là) ; la bouche est juste sous le panneau.

## À changer ailleurs

- `docs/079-actes-maj.md` point 2 : le raccord sur la goutte se fait à 0,42 (plus 0,80) ; le premier plan dure 0,42 s.
- `episode.json` → `sfx` : si un son est calé sur la coupe 0,80 ou sur celles de 7 à 11 s, ces coupes sont maintenant à 0,42 · 7,40 · 8,25 · 8,91 · 9,62 · 10,40 (la goutte touche toujours ≈ 1,26 ; le voyant s'allume toujours à 9,72).

Images lues : 30 (porte 3, p1 12, p2 6, p3 5, apres 3, p4 1). `apres.jpg` a été rendue une deuxième fois après le dernier recadrage du like (61,5) et n'a pas été relue : son 61,5 est le cadre de p4, ses 9,2 et 55,6 n'ont pas changé.
