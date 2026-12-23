# E04 — La cafetière italienne (éclaté) — journal de l'agent `eclate`

21/12. Planche brouillon, sans voix, aucun crédit. Rien dans `renders/`.

## Choix
- **Objet** : moka 3 tasses, huit pans, 13 pièces Sculta (`detail.sculta`), axe Z ; valve et bec à gauche (−X), anse à droite. Marque coulée sur le pan avant du socle (`--cap 0.34`), sous la coupe (z < 1,5) : elle reste.
- **Mécanisme de la valve** : une bille sur son siège, un ressort, un bouton creux. La pression pousse la bille contre le ressort ; de l'extérieur, le bouton s'enfonce contre le même ressort (le geste de vérification).
- **Image 0** : quatre candidates (`E04_CAND` A à D) ; A retenue, resserrée : valve face à l'objectif, anse visible, carrelage vert bouteille (le premier, clair, noyait l'aluminium), feu de gaz.
- **« Peut exploser »** arrive après « Café trop tassé : la sortie se bouche » et « Coincée aussi ? » : les deux conditions cumulées.
- **Couverture** : quatre titres, trois instants. « Ta cafetière italienne / peut *exploser* ? » sur la coupe à 16,9 s (chambre rouge), plus forte à 170 px que l'éclaté gris de 3,6 s.

## Reconstitué, agrandi
- **Reconstitué, aucune cote trouvée** : valve (dimensions et dessin intérieur), tube, filetages, colonne, bossage. Aucune de ces cotes n'est affichée.
- **Agrandi ou accéléré** : la valve d'environ un tiers, les courses de la bille et du bouton, le tartre, le tremblement ; la chauffe dure quelques secondes. Rouge du gaz et flèches : annotations.

## Pièges
- `BASE` n'a ni aluminium ni café moulu : ajoutés dans `eclate.py`. L'aluminium s'appelle `laiton_alu`, parce que `cut_shader` ne hachure que les matières dont le nom commence par « laiton », puis ses couleurs de coupe sont remplacées (`recolor`).
- Les salissures de `surface_detail` (réglées pour le laiton) tachaient l'aluminium : baissées.
- Sculta : pas de `<` dans une compréhension ; les trous sont écrits en liste.
- Sons : aigus à 4,8 LU sous la piste au premier montage ; passe-bas à 4,5 kHz sur `doux-tic` et `doux-cliquet`, 2,8 kHz sur la fermeture.

## À changer ailleurs
- `kit/blender/sdb/eclate.py → BASE` : ajouter `alu` et `cafe` ; `cut_shader` : hachurer une matière par un drapeau (`section: (r, g, b)`) au lieu de `key.startswith("laiton")`.
- `kit/blender/sdb/eclate.py → surface_detail()` : un argument pour l'amplitude des salissures (0,16 en dur).
- `kit/blender/sdb/eclate.py → studio()` : baisser aussi la HDRI pendant le lieu (fait ici par clés sur le fond du monde).

## Reprise du 23/12 : l'accident à l'image 0
- Avant : la moka au repos sur le gaz, le soir ; rien n'arrivait. Maintenant : le joint crache vapeur et café, le café coule sur la flamme qui vire à l'orange, la cafetière tremble, en plein jour (section « 5 bis » de `blender/eclate.py`). Voix inchangée, aucun crédit.
- Quatre images 0 comparées (`E04_CAND` A à D) : A gardée, la seule où la silhouette entière de la moka se reconnaît avec la valve, le joint et la flamme.
- `hook.enjeu` : « Ta moka peut *exploser*. » (la voix le dit à 15 s). Couverture : l'image 0.
- Seules les images 0 à 46 et 612 à 659 sont refaites ; raccord vérifié (54 dB et plus aux jonctions). `check` : prêt.
- Limite : la voix existante fait entrer dans la coupe à 5,9 s, pas avant 5 s.
- Version d'avant : `.cache/garantie/` (film, couverture, images, dossier).
