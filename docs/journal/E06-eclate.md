# E06 — Le ferme-porte : journal de l'éclaté (21/12)

## Ce qui est fait
- **Pièces** (`sculta/detail.sculta`, écrit par un générateur puis relu) : corps 24,5 × 4,6 × 6 cm, piston Ø 32 mm à crémaillère, pignon 12 dents (rayon primitif 1 cm, développante calculée ; engrènement vérifié à douze positions : aucune pénétration), ressort, bille, vis pointeau, deux bouchons à joints, bras à compas.
- **La coupe est une vue de dessus** (plan z = 0), la seule où l'engrènement se lit. La commande `coupe` ne sait retirer que « y < 0 et z > z » : tout le modèle est décalé de 6 cm vers −y dans Sculta, et `blender/eclate.py` le ramène au chargement. La classe `Dessus` remplace `cut_shader` (plan z, hachures sur toutes les matières).
- **Une seule horloge** : `theta(t)`, l'angle de la porte. `arm(t)` résout le compas (bras 25 et 27 cm) ; l'angle du bras donne la rotation du pignon, qui donne la course du piston (1 cm × angle ; 2,9 cm au plus), qui donne la longueur du ressort et la vitesse des perles d'huile. L'image 660 est l'image 0, position et vitesse.
- **Le lieu** : montage sur le dormant, côté opposé aux charnières. Le corps ne bouge pas avec la porte, le bras passe dessous : il ne cache jamais la coupe.
- **Première image** : quatre candidates (`E06_CAND=A|B|C|D`), B retenue : vue d'en dessous de trois quarts, le corps à 52 % de la largeur, le bras, la porte verte qui se referme, la fente de jour sur la rue, l'autocollant « doigts pincés » (géométrie plate) sous le corps. La rue est claire en haut, sombre en bas : le titre se lit dessus.
- **Boucle** : dernière pose = première, focale ramenée à 18 mm dès 21,25 s pour que l'autocollant ne passe pas sur le titre ; la porte retombe dans le même mouvement (26°, −8,5°/s).
- **Textes** : lignes raccourcies pour tenir dans 790 px (`check` : rien hors zone sur 660 images). La vis a deux blocs (« L'huile n'a que ce trou. », puis « On serre la vis » / « La porte ralentit. »).
- **Voix** : 10 lignes, 275 caractères parlés ; non enregistrée.
- **Couverture** : quatre titres jugés à 150 px, « Ta porte / *claque* ? » retenu (le plus gros, le mot cherché). Essai : scratchpad `e06/couverture.png`, rien dans `renders/`.
- **Son** : 13 gestes + l'air du hall, `doux-toc-grave` à la place de `063-cassette` ; aigus 31,4 LU sous la piste, −27,2 LUFS.

## Reste faible
- La couverture montre un boîtier gris : sans le bras ni la porte, l'objet n'est pas reconnu au premier coup d'œil à 150 px. À juger par l'orchestrateur ; on pourrait prendre une image du lieu (voir E05).
- Au gros plan (11,8 → 16 s) le coin inférieur du corps remonte près du sur-titre ; on lit encore, mais c'est serré.
- Le bras s'efface au-delà de 9 cm de l'axe pendant la coupe (dit dans `sources`) : un bout de barre flotte encore au-dessus du corps à 17–19 s.
- La porte se rouvre (17,3 → 18,6 s) pendant la réponse : un deuxième passage, à juger en mouvement.

## À changer ailleurs
- `scripts/eclate.mjs → coupe()` : accepter une coupe horizontale entière (`coupe.plan: "z"` : retirer z > z sur toute la profondeur). Ici le modèle est décalé de 6 cm vers −y pour que « y < 0 et z > 0 » prenne toute la moitié haute.
- `kit/blender/sdb/eclate.py → cut_shader()` : le plan de coupe et les hachures par matière (`SECT`) en paramètres ; ici une sous-classe `Dessus` le remplace.
- `kit/blender/sdb/eclate.py → camera()` : l'argument `lens` (`pose()` / `LENS_K` recopiés une fois de plus, déjà demandé par l'E01, l'E03 et l'E05).
- `kit/blender/sdb/eclate.py → cut()` : un `lift` (les moitiés hautes qui montent et s'effacent) et une coque coupée plus tôt que les autres (ici le corps à 1,55 s, les organes à 5 s), réécrits à la main dans l'épisode.

## Relecture de l'orchestrateur (21/12)
- ② « Tu lâches, il est poussé » → « Tu lâches : il revient. » (une première réécriture plus longue débordait au-delà de x 878).
- Bras : effacé tout entier de 16,9 à 20,2 s (`w_` dans `blender/eclate.py`) ; son bout flottait au-dessus du corps pendant la réponse. Vérifié à 16,7 · 17,6 · 19,4 · 20,4 · 20,8 s.
- Couverture : l'éclaté de 3,75 s est gardé ; la coupe de 6,6 s, essayée, montre un bout de bras.
- `check` : rien de bloquant, 4 ⚠ qui dépendent de la voix ou du film. `lot` : 425 caractères, ≈ 213 crédits.

## En pause (redémarrage de Claude) — où on en est
Demandé par la conversation du planning : couverture dans le lieu, image 0 qui se lise comme une porte.
- **Fait, pas encore rendu ni vu** :
  - `blender/eclate.py` : le vantail a maintenant une vitre (verre `P_verre`, x XG+13 → XD−13, z −70 → ZT−11, au nu de la face), des parcloses, un seul panneau mouluré en bas, une barre de tirage inox côté serrure (z −118 → −40). L'autocollant reste là où il était (sur la vitre, maintenant).
  - `overlay/etiquettes.html` : copie de la page du kit, chemin de `brand.css` corrigé, plus le bloc « couverture plein cadre » de l'E05 (rien d'autre ne change).
- **Reste à faire, dans l'ordre** (GPU libre seulement, jamais pendant un autre rendu) :
  1. `npm run eclate -- E06 planche --draft --zones --at 0,0.3,0.9,21.6 --out <scratchpad>` : vérifier que la porte se lit en un tiers de seconde à 270 px, que le boîtier reste grand, que la vitre ne cache rien et ne rend pas l'image trop claire sous le titre.
  2. `npm run eclate -- E06 cover --at 0 --out <scratchpad>/cov0.png`, titre « Ta porte / *claque* ? », jugé à 150 px à côté de la couverture à 3,75 s ; si elle gagne : `eclate.json → cover.at: 0`.
  3. `npm run eclate -- E06 check`, puis renvoyer la couverture et l'image 0 à la conversation du planning.
