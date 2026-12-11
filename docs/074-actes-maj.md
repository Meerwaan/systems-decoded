# 074 — ce que les décors ont changé (à lire avant docs/074-actes.md)

1. **Première image** : `POSE0` = candidate A « contre-jour POV » (`T(76,126,-58)`, d 45, az −30, el −6, fov 50, shift −80 ; 72 % éclairé). L'index plié sur le bord de la glace, trait de soleil `glintYou` sur l'arête, liseré dès l'image 1. `FIRST.xray` = 0 (porte pleine).
2. **Autopsie** : `BENCHED` = cabin 0,55, sun 1, lumière sur l'entraînement (fx 66, fy 70, fz SLOT[1]+54, fs 55) ; un soleil rasant propre à l'autopsie (`uRake`, suit `cabin`). `xray` : fondu 0,3 → 0,5 (sous 0,3 la porte est pleine).
3. **L'ouverture** : la garniture part pleine sur « ouvre », hors cadre en 0,3 s puis cachée (plus de fondu ; `card` peut rester à 1) ; l'entraînement sort en escalier (`levevitre.js` XP), réglé sur `VIEW.exploded` (`T(52,72,64)`, d 122, az −118, el 12, shift 80) — ne pas changer cette pose sans rejouer `.cache/planches/074/ouvre.jpg`. `VIEW.explodedClose` n'est pas utilisée. Traînée claire d'une image à 16,85 : à surveiller au brouillon.
4. **Poses reprises** : `whole` (az −132), `switch`/`switchR` (d 26), `cable` (d 95), `principle` (ty 71), `principleLow` (`D_(1,52,78,70)`, d 230, el 30, shift −70 : kettlebell et jauge sous le chiffre géant), `kid`, `wrist`, `bench`, `climax` (ty 73, d 172) ; nouvelle `VIEW.climaxSun` (`T(72,96,54)`, d 95, az −44, el 10, fov 64, shift 90 : par-dessus l'épaule de l'enfant, soleil, poignet, porte ouverte). Le dossier de banquette disparaît quand `strip` ≥ 0,5 et `kid` ≥ 0,5.
5. **acte3.js** : la coupe à « ralentit » − 0,12 va déjà sur `VIEW.climaxSun` (`STAGED`, strip 1, kid/kneel/arm/wrist 1, card 0) avec un `shot` vers `{ d: 84, az: -41 }` jusqu'à `toverdict`. Le climax doit encore devenir le plan le plus fort (point 7) : le dos de l'enfant prend le tiers gauche, sa main frôle y 440.
6. **Les gens** : peints (peau, phalanges, ongles, vêtements) mais encore « figurine » en lumière directe (pinch, kid, wrist) ; ils tiennent en contre-jour. Aucun gros plan de main ou de bras plein face au soleil plus de ≈ 1 s ; `wrist` 1 vire le bras au saumon : le garder ≤ 0,6 sauf sur « poignet ».
7. **Habillage** : pollen dans le soleil, poussière au like (coupée quand `strip` > 0,5), trois fenêtres allumées en face, un ourson sur la banquette (suit `cabin`).
8. **À corriger dans fin.js** : un disque blanc parasite à 65,0 s (orbite `{ d: 200, az: 160 }`), présent même sans habillage.
9. **Chiffres** : l'en-tête « Force » se calcule depuis `amps`/`ref` ; la porte héros arrière a sa découpe d'arche (sauf ses jumeaux X-ray : un coin fantôme si `xray` sur `slot` 1).

## Passes 3 et 4 (13/12) : elles remplacent les points 3, 5, 6 et 8 ci-dessus

Ce qui a changé dans les décors est dans `docs/journal/074-retouche-p4.md`, à lire en premier : nouvelle pose de l'éclaté, cascade sur l'axe moteur à 0,15 s par pièce, calculateur effacé pendant l'éclaté, `VIEW.climax` sur la main de l'image 0. Le disque blanc de 65,0 et la traînée de 16,85 sont supprimés. Dans `portiere.js`, le panneau s'assombrit pendant l'éclaté. La planche validée est `.cache/planches/074/porte-064-v3.jpg` : ne reculer sur aucun de ses plans.

**Consignes de la session principale, au moment du go des actes.** Elles sont obligatoires.

1. **Climax 43.9 (acte3.js).** Au cadrage de la v3, la main fait griffe en pâte à modeler.
   - La main se cadre comme à 0.04, avec le même angle et la même échelle que `POSE0` : là, elle se lit comme une main.
   - Le gros plan se fait sur le BORD DE LA GLACE qui recule et sur le vert à l'arrêt. Les doigts sont en amorce floue au premier plan (`dof` permis sur ce gros plan).
   - Le vrai sujet du climax, c'est la glace qui redescend.
2. **Éclaté (acte2.js).**
   - Le dossier de siège sort du bas du cadre : cadrage, ou masquer la banquette pendant l'éclaté. Si cela demande un décor, mets-le en « À changer ailleurs ».
   - Le fantôme du calculateur qui s'efface vers 17.2 doit disparaître : l'effacer avant que l'éclaté soit à l'image.
3. **Principe 30.5 (acte2b.js).** Un seul sujet, le capteur ou le moteur, avec le chiffre géant au-dessus. Pas tout le panneau.
4. **Les trois points du retoucheur.**
   - Le remontage de 19.2 (28° en 1,6 s) s'adoucit, ou devient une coupe (acte2.js).
   - Le trait vert de 45.75 remonte hors des sous-titres (acte3.js).
   - L'enfant de 41.77 (`climaxSun`) sort du tiers gauche (acte3.js).
