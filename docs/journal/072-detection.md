# 072 · Feu rouge — journal de `detection.js`

2026-12-10. Le système plein : plaque d'enrobé, saignée, mastic, boucle de cuivre, queue, chambre, fourreau, armoire, carte détecteur (le cœur), contrôleur ; le courant, le champ, les tourbillons, la trace.

## Lu
recette-agents, regles-image, standard-064, 072-decors (haut + ma section), recette-actes § L'ouverture, plan.js, world.js, bouchon, tête de carrefour.js (API `asphaltMaterial`), build3d (API), softGlow du 064, script (beats + `voir`).

## Décisions
- **Ordre de l'éclaté** : le plan.js donnait `wear 80 / wire 45` (le fil SOUS la couche d'enrobé). Vu d'en haut (el 22°), la dalle de 260 × 320 cachait tout le fil. Retenu l'ordre physique du montage : mastic en haut (125), le fil sorti de sa saignée (85), la couche d'enrobé (42) qui le portait, la base qui reste (0). Cascade : mastic → l'enrobé monte en portant le fil dans sa saignée → le fil sort seul → la queue suit (elle reste accrochée au coin du fil et redescend vers la bordure). Le fichier lit `EXPLODE` si son ordre est celui-là, sinon ses propres valeurs.
- **Une seule trace**, deux places selon `cut` : `cut` ≥ 0,5 → au-dessus de la coupe (le principe, le climax) ; sinon → dans l'armoire, au-dessus de la carte. `A.trace` suit. C'est un schéma : une onde (veille) qui se resserre avec `sense`, une jauge en bas (signal sous le seuil, veille au-delà) et le trait de seuil (ink).
- **Le champ** : les vraies lignes de deux courants opposés (cercles d'Apollonius, excentrés vers l'extérieur), six par côté, dans le plan de la coupe ; tassés sous le métal par une compression douce sous `eddyY` (dans le shader, rien d'alloué).
- **Les tourbillons** ∝ `sense` × `field` (sinon ils s'allumeraient sous la voiture de l'accroche, où `sense` vaut 1,15).

## Construit
- Plaque en deux moitiés (coupe à `SECTION.z`) : couche de roulement (dessus = `asphaltMaterial()` de carrefour, flancs sciés en texture d'enrobé semée), couche de base (grave, plus grosse et plus brune), terre dessous (face de coupe) et fond du trou ; saignée noire ouverte, mastic noir brillant en bourrelet (coins sciés à 45°), fil de 3 tours isolés, lumière veille du fil et à travers le mastic (shader : lueur, tirets alternatifs du courant, tête d'impulsion). Contour de la plaque qui n'apparaît que quand le lieu s'éteint ou qu'elle s'ouvre (au repos, invisible dans la rue).
- Coupe : vides des saignées, âmes de cuivre en section qui pulsent avec le courant ; anneaux du champ (cercles d'Apollonius, 6 par côté) tassés sous `eddyY` dans le shader ; tourbillons horizontaux (12 sous un plancher, 4 petits sur la ligne du vélo quand `eddyY` > 30).
- Queue (se plie en suivant le fil à l'éclaté, sommets réécrits en place), chambre béton + tampon fonte à fleur du trottoir (nervures), épissure et mou de câble, fourreau PVC à coudes larges, câble d'alimentation jusqu'à la borne de la carte. Impulsion `link` : tête + traînée + tout le trajet en veille faible.
- Armoire : socle béton, caisse gris clair, porte, charnières, serrure, poignée, deux grilles à lames, plaque nue ; coque X (verre + arêtes) ; dedans : platine, bornier sur rail, goulotte, 6 relais, panier de 3 cartes, **la carte détecteur** (poignées, 2 LED, 2 molettes, prise de borne, liseré veille, halo, lumière), **le contrôleur** (châssis, barre de délai ink qui se vide, lampe « vert », ouïes), le bus carte → contrôleur (`notify`), lampe d'armoire (∝ `cab`).
- Trace : un seul panneau (shader : onde veille qui se resserre avec `sense`, jauge signal → veille au seuil, trait de seuil ink), au-dessus de la coupe si `cut` ≥ 0,5, sinon au-dessus de la carte.
- Lumière à moi : un projecteur doux sur la plaque (ombres) qui monte quand `place` baisse, déplacé côté carrefour pour la coupe ; lampe d'armoire ; lumière du cœur.

## Planches (32 vignettes lues : budget atteint)
1. p1 : projecteur 7 × trop fort (enrobé blanc) ; poses de l'architecte trop serrées pour un cadre vertical (la plaque de 2,6 m ne tient pas à d 560 / fov 34 : 1,9 m de large). Armoire X et coupe lisibles.
2. p2 : après réglage : cascade lisible (mastic noir en haut, fil vert, dalle), coupe juste (anneaux, tassés sous la voiture, tourbillons, onde serrée, jauge au-delà du seuil ; vélo : presque rien, jauge signal courte). Carte noyée de vert → lumière du cœur ÷ 5.
3. p3 : armoire pleine très crédible ; carte + contrôleur + bus lisibles ; coupe d'un seul côté excellente pour « le fil en section » ; route : la tête court mais le trajet ne se lisait pas → trajet faible en veille pendant `link` ; barre de délai trop petite → agrandie (non revue).
4. p4 (ouverture sur la frise du film, `explode` cue 20,32) : rien ne bouge avant « l'ouvre », la première pièce décolle dessus ; mais le mastic filait en flou à +0,08/+0,16 → fenêtres élargies (mastic 0–0,88, enrobé 0,15–0,94, fil 0,30–1 ; écarts 0,063 et 0,072 s sous le power3.out de l'acte). **Non revu après ce réglage.**

## Poses qui cadrent (essayées)
- `plug` : `aim([0, 0, 160], [-520, 330, 820], { fov: 34, shift: 60 })`
- `exploded` : `aim([0, 50, 160], [-560, 360, 860], { fov: 36, shift: 40 })` (toute la cascade dans 440–1160)
- `section` (les deux côtés) : `aim([0, 30, 160], [-90, 75, -480], { fov: 34, shift: 40 })`
- `sectionSide` (le fil en section, un côté, ses anneaux plein cadre) : `aim([75, 5, 160], [30, 35, -170], { fov: 34, shift: 30 })`
- `card` (carte + contrôleur + bus ; la trace touche le bord droit, reculer d'un rien) : `aim([392, 112, -470], [212, 145, -430], { fov: 34, shift: 0 })`
- `cabinet`, `route`, `under` de l'architecte : bons tels quels.

## Pas encore au niveau
- Ouverture : derrière la plaque, le mât du feu et l'armoire (pleins et éclairés) traversent le cadre : c'est `place` de carrefour.js qui doit les éteindre (aux planches, `place` 0,12 ne les assombrissait pas encore).
- `under` (dig 1) : l'enrobé en verre fait une plage claire un peu laiteuse ; lisible, pas beau.
- Barre de délai et lampe « vert » agrandies sans planche après.

## À changer ailleurs
- `episodes/072-feu-rouge/src/plan.js` : `export const EXPLODE = { mastic: 125, wire: 85, wear: 42, base: 0, lead: 30 }; // the cascade: mastic on top, the wire out of its groove, the course that held it` (detection.js lit déjà ces valeurs quand `wire` > `wear`).
- `episodes/072-feu-rouge/src/world.js`, `VIEW` : remplacer `plug`, `exploded`, `section`, `card` par les poses ci-dessus ; ajouter `sectionSide: aim([75, 5, 160], [30, 35, -170], { fov: 34, shift: 30 }),`.
- carrefour.js (agent du lieu) : `place` doit éteindre le mât héros et l'armoire n'est pas à lui (elle est à moi) : pour l'ouverture, cadrer de sorte qu'elle sorte du champ, ou me demander un `body` qui s'assombrit avec `place` (3 lignes).

## Retouche du 10/12 (retoucheur)
- Barre de délai et lampe du contrôleur qui brûlaient en blanc (28,5 ; 40,5) → `tempoMat` glow 2,2 → 0,75, `vertMat` 2,4 → 1,2, `vertHalo` 0,8 → 0,35 : la carte verte est la plus lumineuse. Vérifié à 28,5 et 40,5 (`r1`).
- Pour l'ouverture (défaut 1 de l'acte 2) : mastic plus brillant (rough 0,16, coat 1, coatRough 0,08) et un reflet ink (`fatLine`, 2,2 px) le long de la crête du bourrelet, opacité ∝ sa levée (0 au repos : l'acte 1 ne change pas). Vérifié 20,02 → 22,8 (`o7`).
