# E05 — L'extincteur (éclaté) — journal de l'agent `eclate`

21/12. Eau pulvérisée, 6 L, pression permanente. Planches : `C:/Users/merwa.ORDI-MERWAN/AppData/Local/Temp/claude/s/022515426430/scratchpad/E05` (`planche-finale.jpg`, `cands.jpg`, `covs.jpg`, `p4` à `p6.jpg`).

## Choix
- **Axes** : poignée vers +x, flexible vers −x, z = 0 en haut du goulot. H ≈ 55, Ø 16. Toute la moitié avant est coupée (`z: 3`, `x: -9`) ; le bas avant de la robinetterie reste (`dos_bossage`, caché hors de la coupe) parce qu'il porte le cadran.
- **Image 0** : quatre candidates (A de face, B depuis la droite, C basse 20 mm, D un peu plus haute 28 mm). **D** : fauteuil, corbeille à papier en feu, parquet, cadre au mur, l'extincteur à ≈ 57 % de la largeur. Flammes : cinq cartes, bruit qui monte, temps continu à travers la couture.
- **Ouverture** : la tête seule (goupille, scellé, levier, poignée, bouchon vissé, siège, soupape, ressort ; cadran dévissé de côté). La cuve ne bouge pas et passe au noir sous l'épaule : la tête ressort, les textes se lisent.
- **Gestes** : anneau d'un quart de tour, scellé qui cède, goupille qui sort — et rien ne part ; levier −8,5°, soupape −4 mm ; l'eau file dans le tube, le niveau baisse, l'aiguille quitte le vert, le flexible se lève, pluie fine ; retour inverse pour la boucle.
- **Marque** : sur la joue avant de la poignée (`--cap 0.42`) et en grand sur le socle (`--cap 1.25`), deux pièces que la coupe n'ouvre pas.
- **Couverture** : quatre titres rendus. « Ton extincteur / face au *feu* ? » retenu. Écartés : « Extincteur : / et si ça *brûle* ? » (vague), « Ton extincteur / *marche* encore ? » (le plus fort, mais le film n'y répond pas), « Extincteur : tu / tires… et *après* ? » (coupe de ligne bancale).

## Reconstitué, agrandi, étiré
Dans `eclate.json → sources` : intérieur de la robinetterie reconstitué ; robinetterie, cadran et paroi agrandis ; montée et jet étalés sur 3 s ; baisse du niveau accélérée ; laiton = choix d'image (Gefix : aluminium).

## Pas au niveau
- La couverture ne montre pas le lieu (voir « À changer ailleurs »).
- Entre 13,4 et 14,3 s la caméra plonge de 40 cm en moins d'une seconde : flou voulu, à juger en mouvement (aucun film rendu ici).
- Le levier et la poignée sortent du cadre à droite dans les gros plans.
- Le flexible se lève seul (pas de main) : à juger en mouvement.

## À changer ailleurs
- `kit/eclate/etiquettes.html → window.cover` (et `couverture()` dans `scripts/eclate.mjs`) : quand la boîte alpha couvre toute l'image (un instant avec le lieu), l'image est réduite dans un rectangle à bords francs. La poser plein cadre, avec un dégradé vers le noir sous y ≈ 1 200. L'E05 prendrait alors `cover.at: 0`.
- `kit/blender/sdb/eclate.py → camera()` : l'argument `lens` déjà demandé par l'E01 (la fonction `pose()` est recopiée ici une fois de plus).

## Après la voix (21/12, orchestrateur)
- Voix : 95 crédits. Textes calés en `voix:`, caméra du plongeon ralentie (13,7 → 14,65 s).
- 9,3 → 11,1 s : trois vagues orange descendent sur l'eau (« le gaz pousse ») ; repère de schéma, dit dans `sources`.
- Couverture : image 0 en plein cadre, avec le feu. `overlay/etiquettes.html` est une copie de la page du kit ; n'y changent que la couverture plein cadre, l'encre des sur-titres et le chemin de `brand.css`. À reporter dans le kit (`window.cover`) pour les suivants, puis supprimer la copie.
- Carte des organes : bulles ② et ③ déplacées, caméra remontée à la fermeture (le cadran passait sur le titre).

## Reprise du 23/12 : l'accident à l'image 0
- Avant : une corbeille en feu, l'extincteur posé devant. Maintenant : le fauteuil brûle, la goupille est déjà en train de sortir, et rien ne part (la phrase d'Eric). Voix inchangée, aucun crédit.
- Quatre images 0 comparées (`E05_CAND` A à D) : A gardée, le fauteuil entier en flammes et l'extincteur entier. Un premier essai en plein jour rendait le feu terne (« carton ») : flamme refaite (dégradé de chaleur, contour net), pièce en demi-jour.
- La caméra garde le feu dans le cadre jusqu'à 1,3 s. `hook.enjeu` : « Le feu monte. Rien ne *sort*. »
- Images 0 à 85 et 569 à 659 refaites ; `check` : prêt.
- Limite : la voix existante fait entrer dans la coupe à 5,55 s, pas avant 5 s. Version d'avant : `.cache/garantie/`.
