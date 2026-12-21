# E08, le détendeur de gaz : la consigne de l'agent `eclate`

Dossier `episodes/E08-detendeur-de-gaz` (déjà créé). Faits : `docs/faits/E08-detendeur-de-gaz.md` (lire « À ne pas dire », « Géométrie pour la 3D » et le complément de la fin). Sortie dimanche 27/12, 22 h. Barre : `docs/standard/eclate-pilote-planche.jpg` et `renders/E02-enrouleur-ceinture.mp4`.

## Sécurité, avant tout
- Le capot est **serti** : il se lève droit, d'un bloc, sans vis, sans outil, sans dévissage. Aucune vis de réglage, aucun geste de main. L'écrou reste en prise sur le robinet ou part droit : pas de geste de desserrage.
- Rien à l'écran ni dans les légendes n'explique d'ouvrir, régler, contourner. L'épinglé dit : on ne l'ouvre pas, on le remplace. Aucune marque.
- On ne montre ni ne dit « chalumeau » ni ce que ferait une flamme sans lui : non sourcé.

## L'objet (propane, 37 mbar)
Un disque plat horizontal en alliage gris (Ø ≈ 7 cm), monté en ligne : à gauche l'écrou de laiton sur le robinet de la bouteille, à droite la tétine et son tuyau. Dedans, de haut en bas : capot serti avec un petit évent, ressort, membrane noire (avec sa coupelle et sa tige), levier coudé sur son axe, clapet contre un siège au petit trou, chambre basse. Quand la membrane monte, le bras long du levier monte et le bras court pousse le clapet contre le siège. Course agrandie (le dire dans `sources`), géométrie reconstituée (le dire aussi). Matières qui se séparent au premier coup d'œil : corps gris clair, laiton (écrou, siège, clapet), membrane sombre mais liserée ou sur chambre claire, levier franc.

## Couleurs du gaz
Avant le clapet : *signal*, dense, serré. Après : +veille+, clairsemé. C'est cette différence qui fait comprendre le film sans le son. Un petit brûleur au bout du tuyau, en traits craie dans les étapes, avec sa flamme qui s'éteint et se rallume : on voit la cause (tu fermes, tu rouvres) et l'effet.

## Image 0
Dehors, au crépuscule : le haut d'une bouteille de gaz peinte (sans marque), son robinet à volant, le détendeur au premier plan (≥ 40 % de la largeur, de trois quarts), son tuyau qui part vers un brûleur allumé, flamme vive juste derrière, bien reconnaissable. Bouteille + flamme + disque compris en une seconde à 270 px, sujet éclairé. Quatre candidates, une retenue. La flamme bouge dès l'image 1.

## Textes et voix (à garder, sauf ligne qui ne tient pas dans son créneau : ≈ 3 mots/s)
| Moment | Écran | Voix |
| --- | --- | --- |
| accroche | kicker « Sur ta bouteille de propane » · « Ce disque / retient *6 bars*. » · sub « Et ta flamme, elle reçoit quoi ? » | [curious] Ce disque retient six bars. Et ta flamme, elle reçoit quoi ? |
| carte | « Le détendeur de gaz » ① Clapet ② Membrane ③ Ressort | [conversational, curious] Clapet, membrane, ressort. |
| ① | « Le gaz pousse : *6 bars*. » puis « Il n'en passe qu'un +filet+. » | [tense] Le gaz pousse. … Il n'en passe qu'un filet. |
| ② | « Tu fermes le feu : elle monte… » puis « …et +coupe+ le gaz. » | [conversational, curious] Tu fermes le feu : elle monte… et coupe le gaz. |
| ③ | « Tu rallumes : il la repousse. » puis « Le gaz +repasse+. » | Tu rallumes : il la repousse. Le gaz repasse. |
| réponse | kicker « À 15 °C » · « Ta flamme reçoit / +160 fois moins+. » · sub « Il a dix ans ? Change-le. » | [firm, matter-of-fact] Ta flamme reçoit cent soixante fois moins. Il a dix ans ? Change-le. |
| boucle | l'accroche revient | [calm] Sur ta bouteille de propane, |

« monte » tombe sur la membrane qui monte, « coupe » sur le clapet qui touche, « repousse » sur le ressort. « Dix ans » est un conseil de fabricant, pas une loi.
Couverture, pistes à juger à 170 px de large : « Ta bouteille / de *gaz* : 6 bars » · « Ce qui retient / ton *gaz* » · « Ton détendeur / a *10 ans* ? ». Question du commentaire : « Sur ton détendeur, tu lis une date… ou rien ? » Légende : le mot cherché « détendeur de gaz » en tête.

## Déjà appris sur E01 à E05 (à réussir du premier coup)
- Chaque pièce de la carte reste nommée au moins une seconde. Aucun texte, trait ou bulle sur un autre ; aucune bulle hors cadre, même sur une image (`check` le voit, pas la planche).
- Rien de nommé dans x > 905 entre y 880 et 1760, ni au-dessus de y 300.
- `cut_shader` ne hachure que les matières dont le nom commence par « laiton » : voir `recolor` et `laiton_alu` dans l'E04, `hatch()` dans l'E03. Focale : la fonction `pose()` / `lens_at()` de l'E02.
- Une matière sombre se lit sur du gris moyen avec un liseré froid (E03). Un trop gros écart entre deux poses fait dépasser la caméra : ajouter une pose.
- Un bloc `reponse` sans `sub` plante.
- La marque coulée se lit, au bord des gros plans, jamais coupée.
- Aigus des sons ≥ 12 LU sous le fond : passe-bas sur `doux-tic`, `doux-cliquet`.

## Machine
Une seule carte graphique, partagée avec d'autres sessions : avant chaque planche, vérifier qu'aucun `blender.exe` ne tourne (`tasklist`), attendre sinon, ne jamais tuer un processus qui n'est pas le tien. Une planche à la fois. Commandes courtes : petites planches, peu d'instants, brouillon ; en parallèle seulement ce qui n'utilise pas la carte.
Planches dans `C:/Users/merwa.ORDI-MERWAN/AppData/Local/Temp/claude/s/230581049725/scratchpad/e08/`. Journal : `docs/journal/E08-eclate.md`.
