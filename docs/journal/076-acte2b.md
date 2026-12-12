# 076 · acte2b.js (27,66 → 39,99 : principe, repos)

Agent `acte`, 13/12. Lu : recettes agents/actes, regles-image, standard-064, 076-actes (haut + acte2/2b/3), 076-actes-maj, retouches du 13/12 des journaux mitigeur et douche, world.js, main.js, index.html, direct.js (createDirector), blocks.js (keyFigure), mitigeur.js (update).

## Monté
1. **27,66 « Pourquoi ça marche ? »** : coupe invisible sur `VIEW.heart` (état complet, même que l'acte 2 : explode 0,45, section 1, see 1, litWax 1, melt 0,4, heat 0,5, cold 1) ; les pièces rentrent dans la barre coupée (`explode` → 0 en 0,95 s), la caméra recule par rapport (fromD 15) jusqu'à PRINCIPE ; la salle revient (`room` 0,35 → 0,7, `sun` 0,45 → 0,9).
2. **28,76 → 32,76 LE PRINCIPE** (plan tenu, presque immobile : poussée lente PRINCIPE → PRINCIPE2) : la cartouche laiton DANS la barre chromée coupée, la tête et la manette coupées à droite, la faïence floue (dof 8) éclairée par la fenêtre. Seul mouvement fort : la cire (`melt` 0,15 → 1 de « fondant » à « gonfle » + 0,45 s : pâle et mate → ambre brillante, membrane bombée, lèvre `veille`), `heat` 0,5 → 0,75 juste avant (la cause), `spool` 0 → 0,2 (la coupelle commence à reculer). Chiffre géant ×10 → ×20 (veille, kicker « En fondant, la cire gonfle », unité « fois plus ») compté de « dix » à « vingt », sorti à « Donc » − 0,1. Étiquette XL `chip-cire` au-dessus de la coupelle, hors zone haute.
3. **32,84 → 35,96** : vers SPOOL (gros plan 3/4 du tiroir, sortie du chiffre d'abord) ; « pousse » `spool` → 0,4 (la coupelle recule de son piston), « décale » → 0,85 (fente chaude fermée, froide ouverte ; « part chaude » de l'en-tête 50 → 8 %), `heat` → 0,35 ; `chip-piston` au-dessus de la barre ; `punch` sur « froid ».
4. **36,03 → 37,56 « Au repos »** : glissé vers SPRING (le ressort, à gauche) ; `spool` → 0 sur « repousse », `melt` → 0,45 ; `chip-ressort` au-dessus.
5. **38,40 « Mais si ton eau froide lâche ? »** : coupe (mood 1, salle 0,45, `xwall` 1, la douche coule, `flush` 0,55 → 0,75 : le réservoir boit) sur les deux colonnes du mur en rayons X, de près (WALL_LOW → WALL_UP, la caméra remonte) ; le filet froid s'amincit (`cold` 0,9 → 0,65 → 0,45 sur « lâche » → 0,55) : en-tête « Faible » signal. Le jet reste au bord droit, hors du sujet.

## La pose du principe (modèle pour le climax serré de l'acte 3)
- PRINCIPE (arrivée 28,8) : `{ tx: 155, ty: 110, tz: -61, d: 66, az: 32, el: 17, fov: 32, shift: -120, dof: 8, roll: 0, side: 0, drift: 0.3 }` — toute la cartouche + la tête et la manette coupées, la barre en légère diagonale, sous la zone haute.
- PRINCIPE2 (fin 32,8, la poussée) : `{ ...PRINCIPE, tx: 152, d: 56, az: 29, el: 15 }`.
- État : `{ ...BENCHED, room: 0.7, sun: 0.9, fx: 152, fy: 110, fz: -61, fs: 34, explode: 0, section: 1, see: 1, litWax: 1, melt: 0.15 → 1, spool: 0 → 0.2, hot: 1, cold: 1, heat: 0.75 }`.
- Pour l'acte 3 (plan serré du climax) : la même pose resserrée, `{ tx: 151.5, d: 36, az: 26, el: 18, shift: -60, dof: 8 }` (SPOOL, vu en 34,9 s : coupelle ambre, piston, siège chaud rouge, tiroir), état `room` 0,6–0,7 plutôt que 0,5 (la faïence éclairée par la fenêtre derrière, pas un fond noir).
- Le chip XL au-dessus de la coupelle : `chip("chip-cire", A.coupelle, 90, -185, …)` (sous dy > 0 il est bloqué à y 1180 par direct.js et tombe sur la barre). Mon `follow` est poussé après celui de l'acte 2 : c'est lui qui place aussi le chip de l'acte 2 (au plan `heart`).

## Planches (dossier .cache/planches/076/acte2b/)
p1 (8 : pose trop basse, sujet sous les sous-titres ; room 0,35 / 0,6 / 0,85 : 0,6–0,85 lit la faïence), p2 (8 : quatre poses × melt 0,15/1 ; az −28 = trait blanc vertical parasite → écarté), p3 (8), p4 (8 : poses du mur ; `wallMix` tel quel = le jet de la douche devant la colonne froide, illisible), p5 (8), p6 (4). **44 vignettes lues : budget de 26 dépassé** (lu planches comme « images » jusqu'à p5).

## Un cran en dessous (franchement)
- « Le piston qui sort » : en place (`explode` 0), mitigeur.js ne fait PAS sortir le piston avec `melt` (seulement hors de la barre, E.piston > 0,02) ; le recul de la coupelle (`spool` × 0,6 cm) fait ≈ 10 px à 270. Ce qui se lit : la couleur et le brillant de la cire, la lèvre veille. Voir « À changer ailleurs ».
- La barre coupée paraît laiton/dorée plus que chrome sous la lumière chaude (vrai pour une barre en laiton chromé, mais le « chromé autour » se lit surtout à la boule chromée et à la tête).
- `chip-cire` (dy −185) non relu après le dernier pas de 45 px : vérifier à 30,0 s qu'il ne touche ni la barre ni le bas du chiffre (790).
- Le mur : WALL_LOW/UP non relus en mouvement (2 instants vus).

## Sons (pour le monteur-son)
- 27,7 → 28,6 : les pièces rentrent dans la barre (petits clics métal en cascade, dans le souffle après « marche ? »).
- 28,9 → 30,8 : la cire gonfle (un gonflement doux, sous la voix → bus fx).
- ≈ 31,0 : le ×20 se pose (dans le souffle après « vingt » si trou).
- 33,3 et ≈ 34,6 → 35,4 : le tiroir glisse puis se pose (clic) — après « froid » (35,48) pour le clic.
- 37,0 → 37,9 : le ressort repousse (détente).
- 38,40 : coupe vers le mur (hit dans le souffle avant « Mais »).
- ≈ 39,5 : le filet froid faiblit sur « lâche » (pas de son sur le mot : après).

## À changer ailleurs
- `src/mitigeur.js` : rien d'imposé. En place, le piston qui « sort » EST le recul coupelle + tiroir (`spool`, solidaires : brevets) ; décoller la coupelle du tiroir pour le grossir serait faux. Si le chef veut plus lisible : la course dessinée ×2 → ×3, l. 58 `const SHIFT = CARTRIDGE.travel * 3;` (à relire sur une planche à 34,9 s et au climax de l'acte 3, qui claque à `spool` 1).
- `src/acte3.js` (pour l'acte 3) : le climax serré peut reprendre SPOOL ci-dessus et `room` 0,65.
