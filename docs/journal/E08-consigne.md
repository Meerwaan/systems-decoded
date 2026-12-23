# E08, le détendeur de gaz : la consigne de l'agent `eclate`

> **REPRISE DU 23/12 — cette section passe avant tout ce qui suit** (sortie le 28/12, 22 h). Il ARRIVE quelque chose à quelqu'un : un accident engagé à l'image 0, compris sans texte avant 1,5 s ; dans le mécanisme avant 5 s ; le mécanisme répond à CET accident ; dénouement visible avant 20 s ; boucle sur l'accident. Jamais un membre sans corps : on montre la conséquence. Plein jour, couleurs franches.
>
> **L'accident** : l'été, au jardin, quelqu'un s'est pris les pieds dans le tuyau du barbecue. Image 0 : en plein soleil, le tuyau vient de s'arracher de la tétine du détendeur et fouette l'air, le gaz jaillit (filets orange, repère de schéma), le barbecue derrière, sa flamme encore là. Au premier plan, le détendeur sur sa bouteille, 40 % de la largeur au moins. Personne à l'image ou une silhouette entière au fond, jamais un pied seul.
> **Le mécanisme l'empêche** : c'est un détendeur DE SÉCURITÉ, à bouton. Plus rien ne retient le gaz à la sortie, la pression s'effondre, le petit clapet de sécurité se plaque et ferme. Le chiffre à garder : 6 bars dans la bouteille (propane, de plus que l'air, à 15 °C).
> **Le dénouement, avant 20 s** : le jet s'arrête net, le tuyau retombe, le passage est au vert. Puis le bouton : « il a coupé, on rebranche, on réarme » — jamais sans avoir remis le tuyau.
> **Faits** : `docs/faits/E08-detendeur-de-gaz.md`, § 2 (« détendeur de sécurité »), plus l'extrait de notice relevé le 23/12 par recherche, PDF non lu en entier (https://media.castorama.fr/is/content/Castorama/3464499500057_prd_FR_CFpdf) : la sécurité coupe automatiquement l'arrivée du gaz en cas de sectionnement ou de débranchement du raccordement, puis se réarme au bouton. **L'intérieur de cette sécurité n'est décrit par aucune source lue** : l'image le RECONSTITUE et `sources` le dit ; la voix dit seulement qu'il coupe. Ne pas dire que tous les détendeurs le font : « S'il a ce bouton, il coupe. » Ne pas dire non plus qu'il détecte une petite fuite.
> **Voix, base à ajuster (≈ 45 mots)** : « [tense] Le tuyau s'arrache. Le gaz sort. » · « [conversational, curious] Dans la bouteille : six bars. Ce disque les retient. » · « Le tuyau part : la pression s'effondre… et ce clapet se ferme. » · « [firm, matter-of-fact] Plus de gaz. S'il a ce bouton, il coupe tout seul. » · « [conversational, curious] Il a dix ans ? Change-le. » · « [calm] Le tuyau s'arrache, »
> À écrire dans `eclate.json → accident` : `quoi`, `chez`, `reponse`, `comment`, puis les instants `compris`, `dedans`, `denouement`, `boucle`. Le crépuscule, l'image 0 et la table des textes ci-dessous sont **remplacés** ; la sécurité, l'objet, les couleurs du gaz et « Déjà appris » restent valables. Exemple d'ouverture : `episodes/E04-cafetiere-italienne/blender/eclate.py`, section « 5 bis ».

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
