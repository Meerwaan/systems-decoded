# Le format « éclaté » (Enn)

Né le 17/12/2026, à la demande de Merwan : « un truc de 20-30 secondes grand max qui prend un objet… il s'ouvre et il se referme, en mode tiens, c'est ça… des petits écrits genre schéma scientifique… et un vrai fonctionnement ». Il en a besoin chaque jour, sur TikTok **et** sur YouTube Shorts : l'assistant de YouTube Studio lui dit que ses vidéos sont trop longues, et sa chaîne plafonne à environ 1 400 vues.

Ce format, c'est **la vitrine** du compte. Il ne doit jamais « faire court ». Merwan : « je peux t'hypnotiser avec un schéma 3D tellement bien fait que tu vas dire : c'est dingue, je m'abonne ». La barre reste le 064 et le rendu schéma validé du 079 (« ça tue »).

**L'animation d'abord** (Merwan, 17/12, nuit) : « on se concentre que sur l'animation… que ça soit beau, que ça soit hypnotique… tellement c'est satisfaisant ». L'en-tête du dossier, le titre et les étiquettes ne sont **pas** la DA de ce format : elle viendra plus tard, à part. En attendant, `eclate.json → "habillage": false` sort le fond, la 3D et le son, rien d'autre (la page `overlay/etiquettes.html` ne sert plus qu'au fond).

Ce qu'il apprend : **comment l'objet est fait, et comment il marche**. Pour en savoir plus, le spectateur le demande en commentaire, et l'objet devient un dossier (puis, s'il le mérite, un long).

## Ce qui le distingue d'un dossier

| | Dossier (court de 20 h) | Éclaté |
| --- | --- | --- |
| Durée | 60 à 65 s | **20 à 25 s, en boucle parfaite** |
| Voix | Eric, ElevenLabs | **aucune** : zéro crédit |
| Histoire | quelqu'un, un danger, un chrono | **l'objet seul**, sans mise en situation |
| Texte | sous-titres mot à mot | **un titre-choc**, puis **une étiquette de schéma par étape** |
| Musique | aucune | **ajoutée dans l'appli** au moment de poster (TikTok, Shorts) |
| Fin | chute, commentaire, like, abonnement, boucle | la réponse au titre, puis le retour sur la première image (aucun appel à l'action dans l'image) |

## Qui fait quoi

- **Sculta** modélise les pièces (cotes réelles, en cm) et les coupes : la pièce entière, plus `dos_<pièce>` (ce qui reste après la coupe en quart) et `av_<pièce>` (le quart avant). Un objet neuf se modélise toujours dans Sculta (Merwan, 17/12). Fichiers : `episodes/<ep>/sculta/*.sculta` → `*.glb`.
- **Blender** se charge de la lumière, de la caméra, des matières et de l'animation, sans rien modéliser : `episodes/<ep>/blender/eclate.py`, qui part de celui de l'E01.
- **La page** `episodes/<ep>/overlay/etiquettes.html` pose le fond (halo), l'en-tête, le titre-choc, les étiquettes qui suivent les pièces (Blender les projette image par image : `anchors.json`) et le chiffre géant.
- **Le son** se tire de la banque `kit/sons/` (`eclate.json → sons`) : il vient des mouvements, jamais d'une musique.
- **`eclate.json`** est le seul script du film. Il donne les instants, le titre, les étiquettes, les chiffres, les sons, les sources et les textes de publication. L'image, les étiquettes et le son lisent ces mêmes instants.

```
npm run eclate -- E01 planche --draft --zones --at 0,2.4,4,7.4 [--out …]   des instants côte à côte (zones TikTok)
npm run eclate -- E01 film --draft                                         le film en brouillon (≈ 4 min)
npm run eclate -- E01 film                                                 le film final (renders/E01-<slug>.mp4)
```

## Le découpage (E01, 22 s)

1. **0 → 1,7 s : le titre-choc et l'objet fermé**, de trois quarts et en contre-plongée. Un événement est déjà en cours : sur l'E01, une goutte tombe à l'image 0. Le titre est la promesse : le mot que les gens cherchent, un *mot* en signal, et un enjeu (danger, bruit qui inquiète, panne, argent). Exemple : « Sous ton chauffe-eau, / ce bloc *goutte*. Normal ? »
2. **1,55 s : l'ouverture en cascade**, le gimmick. Les pièces partent le long de leurs axes de montage, de l'extérieur vers le cœur, sur le son `sig-ouverture`. L'éclaté reste serré (`SPREAD` ≈ 0,6) pour que l'objet reste grand. Une pièce cachée dans le corps (une cartouche, par exemple) sort à côté de l'axe, sinon on ne la voit jamais.
3. **≈ 3 → 4,9 s : la carte**. Les trois organes sont nommés, trois étiquettes au plus, un mot chacune. C'est la composition de l'objet.
4. **Il se referme en coupe** : les pièces reviennent, puis le quart avant glisse vers l'objectif et s'efface.
5. **Une étape par organe, 3 à 4 s chacune**. L'étiquette donne son nom, puis ce qu'il fait en cinq mots au plus. Le mouvement est réel (quart de tour, disque qui recule, ressort qui cède), agrandi s'il le faut, et `sources` le dit. L'eau est en vert ; la pression qui monte et l'eau qui voudrait revenir sont en rouge.
6. **Un chiffre géant au plus** (sur l'E01, « 7 bars »), seul dans la zone haute, l'objet décalé à droite.
7. **La réponse au titre** (sur l'E01, « Cette goutte / la preuve qu'il marche »). Le nom du compte s'allume en vert à ce moment-là.
8. **La fermeture et la boucle** : le quart revient, la caméra rejoint la pose de l'image 0, le titre revient, une nouvelle goutte se forme. La dernière image est la première.

**Aucune plage morte** : rien à l'écran ne reste sans texte ni mouvement neuf plus de 1,5 s. Le premier brouillon de l'E01 durait 24 s et laissait 2,4 s vides avant la boucle : il a été ramené à 22 s.

## Le mouvement : ce qui rend l'ouverture satisfaisante

- **Le dévissage est vrai** : une pièce filetée tourne sur son axe (sens inverse des aiguilles d'une montre vue de dehors) et le filet la fait sortir au rythme du pas (agrandi : 0,55 cm par tour). Puis le filet lâche, elle s'envole, et sa rotation s'éteint doucement (`SPIN`, `W0`, `TAU`). Au retour, elle revient jusqu'au début du filet, se revisse et s'arrête serrée.
- **Pas plus de 30° par image sur une pièce à six pans** (W0 ≤ 1,6 tour/s) : au-delà, l'écrou semble tourner à l'envers.
- **L'ordre** : la manette se lève d'abord, lentement ; les pièces filetées se dévissent sur place ; tout s'envole ensuite en cascade, de l'extérieur vers le cœur. L'envol part vite et finit par un long atterrissage doux (`ease_out` ⁴, 1 s). Au retour, le cœur rentre en premier, la colonne haute de la soupape avant la ligne du tuyau, la manette en dernier, et tout est en place avant la coupe.
- **L'éclaté respire** : pendant qu'il tient, il s'ouvre encore de 6 % (`BREATH`). La caméra tourne d'environ 30° autour de lui, en commençant par le bout du tuyau : les couches glissent les unes sur les autres.
- **Le studio tourne** une fois sur la durée de la boucle (rotation de la HDRI) : les reflets balaient le laiton même quand l'objet est immobile, et la boucle se referme sur elle-même.
- Le flou de mouvement de Cycles est activé (obturateur 0,5).

## L'image

- **Le fond** est un halo chaud derrière le sujet, avec des bords qui tombent au noir. Il est posé par la page, et le rendu Blender est transparent. Le laiton (clair) se détache dessus.
- **La lumière** : la HDRI `studio_small_08` à 0,5 pour les reflets, une clé chaude en haut à gauche, un contre-jour derrière et une douce par-dessous. Le laiton a une rugosité de 0,30 : il est franc sans éblouir.
- **Le rendu schéma** (recette du 079) :
  - quand un organe est nommé, les autres passent en bronze sombre, et le corps seulement à moitié ;
  - les faces coupées sont couleur craie, mates, jamais assombries ;
  - une pièce qui se confond avec la craie change de matière (le disque du clapet est noir).
- **Le flou de champ** ne sert qu'aux gros plans (f-stop = 0,6 × la hauteur de cadre en cm, f/8 au moins).
- **La caméra** fait un seul mouvement, sans coupe, de pose en pose, avec un léger tournoiement périodique sur la durée de la boucle : l'image n'est jamais figée, et la boucle se raccorde.
- **Le cadrage, sans habillage** : l'objet est centré (x 520, y 880 à 900). L'éclaté est vu depuis le bout du tuyau, pour que la ligne horizontale parte en profondeur et que l'objet tienne dans la largeur du 9:16 (écart resserré en x : `SPREAD` = 0,7 / 0,8 / 0,8).
- **Les zones TikTok** (quand l'habillage reviendra) :
  - au-dessus de y 420, rien que l'en-tête, avec un voile sombre dessous ;
  - le titre et le chiffre géant entre 452 et 790 ;
  - l'objet entre 700 et 1 250, décalé à gauche quand il descend sous 880 (les boutons sont au-delà de x 905) ;
  - les étiquettes des gros plans en bas à gauche (88, 1 250), avec un trait craie qui monte à la pièce.
- **Avant le film**, une planche `--draft --zones` est relue à 270 px avec les yeux de quelqu'un qui n'a jamais vu l'objet : une seule chose à comprendre par instant.

## La boucle, sans couture

- La caméra : la pose de fin est celle de l'image 0, et le tournoiement est un sinus de la durée.
- Les pointillés de l'eau parcourent un nombre entier de pointillés sur la durée (`tm`), sur une courbe linéaire.
- La goutte de l'image 0 se forme pendant la dernière seconde et 1/5 (`goutte_boucle`).
- Le titre est entier à l'image 0 et revient à partir de `hookIn`.
- Le son : `sig-boucle` finit pile sur la dernière image ; aucun autre son après la fermeture.

## Le son

Il y a douze sons au plus, tous ponctuels, tirés de la banque :
- la goutte ;
- `sig-ouverture` sur la cascade ;
- `pieces-glissent` quand l'objet se referme ;
- `clic-mecanisme` sur le quart de tour ;
- `verrou` quand le clapet claque ;
- `ressort` quand la soupape cède ;
- `sig-boucle` dans la dernière seconde.

L'ensemble est porté à −16 LUFS, en deux passes. La musique s'ajoute dans l'appli ; baisser alors le son original à environ 60 %, sans le couper (les déclics font partie du schéma).

## Publier

- **TikTok et YouTube Shorts**, en plus du film de 20 h, jamais à sa place.
- **Légende** : le mot cherché en tête, ce que montre la vidéo, puis la question à deux camps.
- **Cinq hashtags** d'objet et de métier (`eclate.json → post`).
- **Épinglé** : un geste vrai et utile, puis la question.
- Merwan choisit le son tendance au moment de poster.
- **Le prochain éclaté** se prend dans les objets déjà modélisés, ou dans un objet que les commentaires demandent.

## Coût de l'E01

Le pilote, son outillage compris, a pris une nuit. Les suivants repartent de :
- `eclate.py` : seuls changent les pièces, les axes d'éclatement, les organes et les instants ;
- `eclate.json` ;
- la page et la commande, telles quelles.

Rendu final : 660 images Cycles à 64 échantillons sur la RTX 3080. Voix : 0 crédit.

## Ce qu'il a dit de la première version sans habillage (17/12, nuit), et ce qui a répondu

> « C'est trop lumineux, et on n'arrive pas à comprendre ce que c'est dès 00:00 : si on ne s'y connaît pas, on ne trouvera pas. Les anims sont pas mal, mais on peut mieux faire : plus réaliste, plus hypnotisant, plus satisfaisant. »

- **Reconnu dès 00:00** : la première seconde (et la dernière) montre l'objet **à sa vraie place**. Pour l'E01 : sous le ballon blanc, avec le cuivre, l'arrivée au ballon, l'entonnoir sous l'embout et le mur sombre d'une cave. La goutte tombe dans l'entonnoir. Ensuite la pièce s'efface : ses matières passent en transparent et ses lumières (ampoule, fenêtre) s'éteignent entre 0,9 et 1,5 s. L'objet reste seul et s'ouvre. À 20,5 s, la pièce revient et la caméra recule jusqu'à l'image 0. Sans habillage, c'est le lieu qui dit ce qu'est l'objet.
- **Plus sombre** :
  - vue AgX, look « Medium High Contrast », exposition −0,15 ;
  - HDRI à 0,24, clé à 34, contre-jour à 46 (c'est lui qui détache le laiton du noir), dessous à 3, bloom à 0,025 ;
  - dans la cave : mur à 0,045, émail à 0,42, ampoule à 5 W, fenêtre à 12 W. La première version, trop claire (ampoule à 14 W, fenêtre à 50 W, mur à 0,15), brûlait le mur et le ballon.
- **Plus réaliste** :
  - **les faces coupées** sont dans le métal de la pièce, usiné, plus pâle et satiné, au lieu de la craie mate qui éblouissait ;
  - **l'eau** est une vraie eau : transmission, IOR 1,33, une faible lueur de sa teinte (froide vert d'eau, chaude ambre), et des bulles qui avancent avec le courant. Quand le robinet se ferme, elles s'arrêtent net : la distance parcourue par l'eau, `tm`, est une clé qui reste plate tant que l'eau ne bouge pas.
- **Plus satisfaisant** :
  - **la caméra suit un chemin d'Hermite** qui passe par chaque pose sans s'y arrêter. Les tangentes viennent des poses voisines, et la boucle se referme sur elle-même. Avant, elle freinait à chaque pose.
  - **les ressorts libérés** s'allongent et rebondissent (oscillation amortie à 3 Hz) ; ils sont comprimés au retour ;
  - **flou de profondeur façon macro** sur les gros plans (f-stop = 0,3 × hauteur du cadre, f/5,6 au moins).
- **Piège** : quand une pièce entière s'efface (ballon, tuyaux à l'intérieur, écrous), les couches transparentes s'empilent. Au-delà de `transparent_max_bounces`, Cycles peint du noir. On le règle à 64, et on cache le décor dès qu'il est entièrement transparent.
