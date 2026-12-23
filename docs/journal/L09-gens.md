# L09 · gens.js — journal

- Méthode du 087 reprise et étendue : 31 os (demi-os au coude, au genou, à la hanche ; bout du pied), chaque vêtement est la peau d'un champ de distance. Treize coupes, dix coiffes, treize habits + `chaud`.
- Une seule maille, une seule matière, un appel de dessin par personne. Trois finesses choisies par la distance (près ≈ 50-60 k triangles, à moins de 3,6 m ; milieu ≈ 18 k ; loin ≈ 7 k au-delà de 11,5 m). Rien ne se fabrique au chargement : la forme naît la première fois que quelqu'un est VU, puis elle est partagée par habit.
- Banc isolé : `.cache/planches/L09/gens/banc.mjs` (`node …/banc.mjs essais.json sortie.png 2 960`), sans les autres décors.
- Ratés corrigés : col en étoile (trop fin pour la maille → sa propre peau) ; pantalon qui perçait la veste ; trous aux fesses (blocs de maille sautés) ; masque de 1876 en cône pâle : on y lisait tout autre chose qu'un caleçon → laine grise à côtes, crâne rond, la cheville qui pend sur l'oreille.
- Trouvés à la sonde (`sonde.mjs` : bords ouverts, normales, poids, temps) : un NaN sur les cols de chemise (éclat blanc), la boîte de maillage qui coupait les fesses. Corrigés. Sonde repassée sur cinq coupes (blouson, uniforme, tee, veste, sweat), deux finesses : 0 normale fausse, 0 poids faux. Les huit autres coupes n'ont été vues qu'en image.
- Temps de fabrication d'un habit, une seule fois : 0,4 à 0,85 s de près, 0,1 à 0,2 s au milieu. La première image où quelqu'un paraît est donc plus lente ; les suivantes non.

## Ce qui a changé de sens
- `mainG` / `mainD` : le creux de la main (ce qu'elle tient), pas le poignet. Portée 64 cm depuis l'épaule ; au-delà le bras reste tendu vers le point.
- Clés facultatives d'une pose : `bassin` [tangage, roulis, tour], `poingG/D` 0 → 1, `pointeG/D` (pied, degrés, pointe en bas ; `null` = trouvé seul). Une pose s'écrit `{ ...POSES.debout, … }`.
- Les hanches descendent seules si une jambe est trop courte : un pied posé ne décolle pas.
- `marche(phase)` : le groupe avance de `4 × pas` cm par phase (136 pour `pas` 34, 88 pour `pas` 22), sinon le pied patine. Phase 0 = le talon gauche touche.
- `creuse` : à genoux, dos à plat, sous 84 cm (galerie de Nice 90 ; Fortaleza 75 avec l'échelle 0,9). L'ancienne pose crevait le plafond.
- `seed` 0 = le corps de référence, 175 cm juste. `taille` < 0,9 = un enfant (tête plus grosse).
- `vie(P, time, seed)` (en plus) : la même pose qui respire. À mettre sur quiconque attend plus d'une seconde.
- `chaud` (habit en plus) : la silhouette thermique d'`infra`, matière comprise.
- `habit(name)` ne fait rien (comme le bouchon ; personne ne l'appelle).

## À changer ailleurs
1. `boite.js`, l'homme chaud : remplacer `const chaud = makePersonne({ habit: "client" }), feu = new THREE.ShaderMaterial({ … });` et `chaud.group.traverse((o) => { if (o.isMesh) { o.material = feu; o.castShadow = false; } });` par la seule ligne
   `const chaud = makePersonne({ habit: "chaud" });` (garder `chaud.group.position…`, `rotation`, `group.add`). Sans cela, `feu` écrase la matière thermique : un homme orange uni, figé en pose de repos.
2. `londres.js`, le vigile : `marche(N.lVigile * 4)` → `marche(N.lVigile * 3.53)` (480 cm / 136) ; le doyen (`* 3`, `pas: 22`, 260 cm) → `* 2.95`.
3. `anvers.js`, le propriétaire : `marche(N.aProprio * 2.5)` → `marche(N.aProprio * 1.4)` (190 cm de trajet), et `rotation.y` -110° → -72° : il marche de travers.
4. `histoire.js`, les masques : `marche(time * 0.9 + …)` patine ; lier la phase au trajet (`marche(N.hEntree * 1.54 + i * 0.3)`, 209 cm), `rotation.y` -130° → -107° (le sens du trajet). Et choisir une entrée ou une caméra qui les prenne de trois quarts face : dans `VIEW.north` on les voit de dos, et de dos on ne voit ni les trous ni la cheville qui pend.
5. `salle.js` : `staff` de dos ou de trois quarts dos dans le plan qui les montre ; `POSES.crie` se lit mieux de dos. La main de `ton` (`POSES.ouvre`) tombe sur le bord de la porte pour `ton` ≥ 0,7 ; avant, la porte est trop loin (82 cm).

## Pas au niveau
- Une tête de face en plein jour reste une tête sans yeux (creux doux, nez, mâchoire) : à garder de dos, à contre-jour, sous une visière, ou à plus de 5 m.
- Fermeture éclair et bandes claires un peu floues à moins de 2 m. Pas de lacets lisibles.
- Mains liées (`attache`) : la corde est à faire dans `histoire.js` (ancres `A.mainG`, `A.mainD`).
- `VIEW.north` vu avec le bouchon d'`histoire.js` seulement (sombre, de dos) ; à revoir avec le vrai décor. Le geste en mouvement n'a pas été vu en vidéo, six temps de marche en images fixes seulement.
- Trous des yeux du masque affinés après la dernière planche (maille 1,1 au lieu de 1,6 à moyenne distance) : construit, pas revu en image.
- Images lues : 39 vignettes en 8 planches, plus 2 planches de référence (au-dessus des 30 prévues).

## Catalogue
`gens.js` (L09) — fabrique de personnes habillées, entières, sans visage : 13 habits + thermique, `seed`, `taille`, poses nommées, marche sans patinage ; un appel de dessin, 7 à 60 k triangles selon la distance. `makeElephant()` : éléphant d'Afrique, 3 m, 15 os.
