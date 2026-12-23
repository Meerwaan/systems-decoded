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

# Reprise du 23/12 — il ARRIVE quelque chose (consigne : docs/journal/E06-consigne.md)
Dossier de travail : `C:/Users/merwa.ORDI-MERWAN/AppData/Local/Temp/claude/s/417650236350/scratchpad/e06/` (avant : `eclate-v1.py`, `eclate-v1.json`, `overlay-v1/`).

## L'image 0 : sept candidates, sans texte, à 270 px (`image0-candidates-270px.png`, de gauche à droite)
| | cadre | instant du choc | sac | verdict |
| --- | --- | --- | --- | --- |
| A | trois quarts gauche, 112 cm, 9,5 mm | +0,1 s | 69 cm de la charnière | se lit « un sac devant une porte » : rien n'est cassé |
| B | très de côté, 100 cm | +0,13 s | 69 | le jour de la porte se lit, le boîtier sort du cadre |
| C | presque de face, 100 cm | juste avant le contact | 69 | porte et boîtier parfaits, mais le sac est intact |
| D | plus loin, plus à niveau, 12,5 mm | +0,1 s | 66 | le sac trop petit, le boîtier coupé |
| E | de face trois quarts, 94 cm | +0,23 s | 69, plié, lait qui gicle | l'accident se lit d'un coup ; le boîtier est sous la barre de recherche |
| F | trois quarts gauche, 92 cm | +0,23 s | idem | baguettes confondues, boîtier coupé |
| **G** | **celui de E, 8,5 mm, plus en contre-plongée** | **+0,2 s** | idem | **retenue** : la force de E, et le boîtier visible (y ≈ 233) avec son bras |

Ce qui a fait la différence n'est pas le cadre, c'est l'instant (0,2 s après le contact, pas au contact) et ce qui se casse : le sac plié aux deux tiers, la baguette cassée net, le lait.

## Le titre-choc : six en concurrence (sur-titre commun : « La porte de ton immeuble »)
1. **« Elle claque comme ça ? » — retenu** : quatre mots, le mot cherché, une question à laquelle chacun répond, et la boucle se dit toute seule (« La porte de ton immeuble, elle claque comme ça ? »).
2. « Elle claque sur tes courses ? » (la réserve) : redit l'image au lieu d'y ajouter ; l'enjeu le dit déjà en dessous.
3. « Rien ne la freine » : juste, mais ni question ni mot cherché.
4. « Ce boîtier l'a laissée claquer » : spoile le coupable avant que la caméra y monte.
5. « 60 kilos dans tes courses » : le chiffre n'est pas celui de cette porte ; gardé en ligne d'enjeu.
6. « Elle va te claquer dessus » : promet un blessé qu'on ne montre pas.

Couverture : « Ta porte / *claque* ? » sur l'image 0 (plein cadre).

## Ce qui est fait (23/12)
- **Horloge** : 0 → 1,4 s l'accident ; la caméra monte au boîtier (1 → 2 s) ; le corps s'ouvre à 1,9 s, la coupe est ouverte à 4,35 s ; claquement 1 à 5,0 s (vue large), claquement 2 à 8,0 s (au petit trou), vis serrée 10 → 11 s, retour freiné dès 11,3 s ; le lieu revient à 15,05 s ; la porte touche le sac intact à 18,2 s ; elle se rouvre à 19,6 s et frappe à 21,8 s (l'image 660 est l'image 0, position et vitesse).
- **Le sac est une fonction de l'angle de la porte** (`bagpt`, `quash`) : intact à 24°, plié à 13°. Le même objet sert à l'accident et au dénouement.
- **Oranges, demi-baguette, lait** : trajectoires calculées (gravité, sol, vantail), départ à −0,2 s.
- **Caméra** : poses échantillonnées tous les 0,1 s (focale 8,5 → 50 mm), le boîtier grossit d'un seul mouvement.
- **Vis** : −1 trop ouverte (pointe hors du col), +1 serrée.
- `overlay/` de l'épisode retiré : la page du kit sait maintenant faire la couverture plein cadre et la ligne d'enjeu.
- Lait essayé en grosses gouttes (des cailloux), en filets de perles (du riz), en metaballs (le flou de mouvement casse) : gardé en brume fine et flaque.

## Reste faible
- La porte se rouvre toute seule de 19,6 à 20,7 s : personne ne la pousse. À juger en mouvement.
- Le vantail pousse le sac vers la caméra : le jour de la porte et le sac plié portent la lecture, pas le trajet de la porte.
- Le boîtier est à y ≈ 233 à l'image 0, au ras de la barre de recherche ; il fait 11 % de la largeur.
- Aucun film rendu : ni la boucle ni la caméra ne sont mesurées.

## Retouche du 23/12 : l'ouverture et la boucle (avant : `…/scratchpad/e06/eclate-v2-avant-retouche.py`, sorties : `…/scratchpad/e06r/`)
- **Trop petit** → neuf cadrages en brouillon (K1 à K9, fonction `eye` : position de l'œil, lacet, tangage, focale), retenu **K8** : œil à 5 cm du sol, 49 cm devant, 21° vers le haut, 7,6 mm. Oranges, lait et poireaux vont de x ≈ 80 à 930 (79 % de la largeur), le sac seul fait 49 %, le sol commence à y ≈ 1255. Boîtier visible à y ≈ 75, donc sous la barre de recherche : la caméra y monte juste après, clés inchangées.
- **Pâte à modeler** → deux filets de Delaunay sur le sac déplié (`BIG` : les plis, rangées décalées qui entrent et sortent ; `fine` : posé pile sur ces facettes, à peine froissé), ombrage plat, papier de 1 mm, bord cranté, fibres mates. Écrasé = accordéon ; dos plat contre le vantail. Toujours fonction de `quash`.
- **Poireaux dans le papier** → `stand` prend maintenant (pied, bouche) et l'origine de l'objet EST à la bouche du sac : rien ne peut sortir ailleurs que par le haut, quel que soit l'écrasement. Vaut aussi pour les baguettes et la brique.
- **Entailles** → creusées dans la croûte (`loaf`, attribut `grigne` lu par la matière), mie dorée fondue, croûte bosselée et cuite par taches.
- **Lait** → une brique LAIT éclatée (`bec` = son ouverture), onze jets balistiques (`jet_verts`, une clé de forme par image) qui s'amincissent et se cassent, 58 gouttes au lieu de 230, dont 13 grosses, étirées dans le sens du vol. Essayé et retiré : une nappe de lait autour du bec (une fleur de lotus, puis du tissu).
- Oranges et demi-baguette : vitesse verticale inchangée (instants de chute tenus), plus sur les côtés, moins vers l'objectif, qui est tout près.
- Vérifié à 0 / 0,4 / 0,8 / 18,6 / 21,8 / 22 s ; l'image 660 a la pose de l'image 0 (elle porte le flou du geste, l'image 0 non ; le film s'arrête à 659).
- **Reste** : à 0,8 s la caméra qui monte brouille beaucoup le sac et la flaque ; les plis du bas du sac gardent un air d'origami ; le tiers bas est toujours du carrelage, sous le titre ; tache de lumière du rebond sur le bas du vantail (0,8 s et 21,8 s) ; mouvement jamais vu en film.
