# E02 — L'enrouleur de ceinture (éclaté) — journal de l'agent `eclate`

21/12. Planches et essais hors de `renders/` : `C:\Users\merwa.ORDI-MERWAN\AppData\Local\Temp\claude\s\259445984270\scratchpad\e02\`.

## Choix
- **Modèle** : chaîne « sangle seule » du brevet US 4 135 682 (bâti en U, bobine, roue à rochet, spirale d'un côté ; couronne à dents intérieures, petit cliquet dans son guide, disque d'inertie, verrou pivotant de l'autre). La commande du verrou (ergot du verrou dans une fente du bras de la couronne) est reprise du principe du brevet US 4 522 350 (ergot 82, fente 80) : reconstitué, dit dans `sources`.
- **Axes** : X = l'axe de la bobine (mécanisme à −x, ressort à +x), Z le haut, −Y la caméra. Tirer la sangle = tourner dans le sens des aiguilles d'une montre vu du mécanisme.
- **Cotes** (cm, choix de modélisation sauf la sangle de 4,7) : roue Ø 5,8 à 16 dents, couronne Ø 4,9 à 18 dents, disque Ø 3,4, joues 0,2 ; un à-coup = 54° = 1,9 cm de sangle.
- **Tout suit une seule courbe** (`PH` / `state(t)` dans `blender/eclate.py`) : l'angle de la bobine donne le retard du disque (38°), la sortie du cliquet, le cran de la couronne (16°), la chute du verrou et le défilement de la sangle. Trois à-coups : image 0, ② (ralenti), la réponse (vraie vitesse). Deux tours sur la boucle, soit un nombre entier de motifs de tissage.
- **Pas de coupe en quart** : le capot s'envole à l'ouverture et ne revient qu'à la fin ; le mécanisme est déjà visible de face. `coupe.coques` = le capot seulement parce que la commande exige une coque (ses deux morceaux restent cachés).
- **Le ressort** : maillage Sculta, enroulé par des clés de forme calculées (18 pas de 30°). La sangle est un tissu fait dans Blender (il défile), comme l'eau du pilote.
- **Couleurs** : disque laiton, couronne blanche, petit cliquet orange, verrou vert ; un repère vert sur le disque, un sur la bobine : une seule ligne quand le disque suit, le second passe orange et un secteur orange se creuse entre eux quand il est en retard.
- **Marque** frappée au bas de la joue, côté mécanisme : au bord bas des gros plans ② et ③.

## Avancement
- **Image 0** : quatre candidates (A trois quarts, B plus basse et plus de face, C à hauteur, D rasante côté capot, focale 20 mm). D retenue : la vitre au soir et la sangle qui redescend avec sa languette et la boucle à bouton rouge entrent dans le cadre, l'objet fait 60 % de la largeur. Un premier jet (montant rouge sombre, sans languette) ne disait pas « voiture ».
- **Bugs corrigés** : le bras de la couronne traversait l'axe du verrou (axe raccourci, il passe devant) ; pendant la fermeture, le disque sortait à gauche du cadre (l'orbite partait trop tôt).
- **Couverture** : quatre titres rendus et lus à 170 px : « Ta ceinture / *bloque* à temps ? » (retenu : l'enjeu tient dans « à temps », le mot cherché seul sur sa ligne, le plus gros), « Au choc, ta / ceinture *bloque* ? » (dit l'accident, mais coupe « ta / ceinture »), « Ta ceinture / va-t-elle *bloquer* ? », « Ta ceinture te / *retient* vraiment ? ». La sangle fond en haut pendant l'éclaté : la couverture détoure l'image et la coupait net.
- **Brouillon sans voix** : `E02-draft.mp4` dans le dossier d'essais, rendu AVANT les derniers réglages (sortie du capot plus lente, fermeture et orbites recalées, sangle qui fond en haut). La boucle de l'image se raccorde (l'écart image 659 → 0 est celui de deux images voisines). Son : −27,3 LUFS, crête −3,6 dBTP, aucun son sans événement ; pas écouté.
- **check** : 0 ✗ ; 5 ⚠ hors de mon cadre (voix, piste, film, couverture, légendes dans `renders/`).

## Pas au niveau, franchement
- L'habitacle se lit par la languette, la boucle rouge et la vitre ; ni siège ni volant dans le cadre. Le bas (sous le texte) est une tôle grise sans détail.
- Au moment ③, le bras de la couronne cache le milieu du verrou : on voit sa pointe dans les dents à gauche et son axe à droite.
- ① : l'orbite vers le ressort prend 1 s sans texte (5,05 → 5,75 s), le mouvement seul la remplit.
- La sangle est tirée sans main ; la languette avance moins que la sangle ne sort (0,45) pour rester dans le cadre.

## À changer ailleurs
- `scripts/eclate.mjs → coupe()` : exige `coupe.coques`. Un éclaté dont le mécanisme se voit sans coupe en quart doit pouvoir écrire `"coques": []` (compiler `detail.glb` seul, sans dos ni avant).
- `kit/eclate/etiquettes.html → init` : un bloc `reponse` sans `sub` plante (« Cannot read properties of undefined (reading 'text') ») ; le rendre facultatif.
- `kit/blender/sdb/eclate.py → camera()` : toujours pas d'argument `lens` ; la conversion `pose()` / `lens_at()` est recopiée de l'E01.
- `kit/blender/sdb/eclate.py → BASE` : les matières `signal`, `rouge`, `vert`, `tole`, `capot` sont ajoutées ici par le dossier ; utiles à d'autres objets.

## Siège à l'image 0 (21/12, orchestrateur)

- Siège avant (dossier, bords, appuie-tête sur ses deux tiges) à droite, sur le ciel du soir ; portière et cadre de vitre retirés. Candidate `E` : cadre élargi (h 37, sujet en x 330), l'enrouleur fait ≈ 44 % de la largeur. Position : `E02_ST`.
- La sangle de retour descend jusqu'au bas du cadre ; le ciel est agrandi ; les poses à 1,0 et 21,0 s sont élargies (h 25).
- Textes : « vers » le pare-brise ; « En moins de *5 cm* ».

## Voix et film final (21/12)

- La prise d'Eric (21,8 s) est jouée entière, en une tranche (`de` 0, `a` 21,78, `pose` 0,1) : découpée phrase par phrase, trois coupes tombaient dans la parole (« sort. Le », « suit. D'un », « suit. D'un »).
- Fermeture retardée (le ressort en dernier, 4,75 s), à-coup de la réponse à 19,60, capot à 19,95 ; repère ③ sur l'axe du verrou.
- Film final : 31 min de rendu ; `check` « ✓ prêt ». Un premier rendu s'est arrêté à 55 s (code 15, cause inconnue).
- Faible : ③ apparaît tard dans la carte (≈ 0,5 s), le bras de la couronne cache le milieu du verrou, pas de volant à l'image 0.
