# Le format « éclaté » (Enn)

Né le 17/12/2026, à la demande de Merwan : « un truc de 20-30 secondes grand max qui prend un objet… il s'ouvre et il se referme, en mode tiens, c'est ça… des petits écrits genre schéma scientifique… et un vrai fonctionnement ». Il en a besoin chaque jour, sur TikTok **et** sur YouTube Shorts : l'assistant de YouTube Studio lui dit que ses vidéos sont trop longues, et sa chaîne plafonne à environ 1 400 vues.

Ce format, c'est **la vitrine** du compte. Il ne doit jamais « faire court ». Merwan : « je peux t'hypnotiser avec un schéma 3D tellement bien fait que tu vas dire : c'est dingue, je m'abonne ». La barre reste le 064 et le rendu schéma validé du 079 (« ça tue »).

**L'animation d'abord** (Merwan, 17/12, nuit) : « on se concentre que sur l'animation… que ça soit beau, que ça soit hypnotique… tellement c'est satisfaisant ». L'en-tête du dossier n'est **pas** la DA de ce format (« pas besoin du dossier en haut, c'est qu'une animation »). Depuis le 18/12, l'éclaté a sa propre couche de textes, **la légende du schéma** (voir « Les textes » plus bas) : `eclate.json → "habillage": "textes"`. Avec `"habillage": false`, la commande sort le fond, la 3D et le son, sans aucun texte.

**Le pilote** (le groupe de sécurité, fait les 17-18/12 pour monter la chaîne) **ne sort pas** : c'est le sujet du dossier 079. Il porte le numéro d'essai **E90** (`episodes/E90-groupe-de-securite`, que le bureau ne place jamais au calendrier) ; partout ici, « le pilote », c'est lui. **Le premier éclaté publié est E01.**

Ce qu'il apprend : **comment l'objet est fait, et comment il marche**. Pour en savoir plus, le spectateur le demande en commentaire, et l'objet devient un dossier (puis, s'il le mérite, un long).

## Ce qui le distingue d'un dossier

| | Dossier (court de 20 h) | Éclaté |
| --- | --- | --- |
| Durée | 60 à 65 s | **20 à 25 s, en boucle parfaite** |
| Voix | Eric, ElevenLabs | **Eric aussi, depuis le 18/12** : il dit les lignes de l'écran, une requête (93 crédits sur le pilote) |
| Histoire | quelqu'un, un danger, un chrono | **l'objet seul**, sans mise en situation |
| Texte | sous-titres mot à mot | **un titre-choc**, puis **une légende par étape** (le nom de l'organe, une ligne qui dit ce qu'on voit) et une bulle numérotée sur la pièce |
| Musique | aucune | **ajoutée dans l'appli** au moment de poster (TikTok, Shorts) |
| Fin | chute, commentaire, like, abonnement, boucle | la réponse au titre, puis le retour sur la première image (aucun appel à l'action dans l'image) |

## Qui fait quoi

**La chaîne, pas à pas (qui lance quoi, les trois moments où Merwan dit oui ou non, les commandes) : `docs/chaine-eclate.md`.** Un éclaté neuf part du modèle (`npm run eclate -- new E01 <slug> "Nom"`, `kit/template-eclate`) et se fabrique par l'agent `eclate`, jusqu'à la planche, sans la voix.

- **Sculta** modélise les pièces (cotes réelles, en cm) et les coupes : la pièce entière, plus `dos_<pièce>` (ce qui reste après la coupe en quart) et `av_<pièce>` (le quart avant). Un objet neuf se modélise toujours dans Sculta (Merwan, 17/12). On n'écrit que `sculta/detail.sculta` : `npm run eclate -- <ep> coupe` écrit `dos.sculta` et `avant.sculta` depuis `eclate.json → coupe` et compile les trois `.glb` (Sculta est installé dans le projet : `npx sculta`).
- **Blender** se charge de la lumière, de la caméra, des matières et de l'animation, sans rien modéliser. Tout ce qui ne dépend pas de l'objet est dans **le moteur commun** `kit/blender/sdb/eclate.py` (depuis le 18/12) ; `episodes/<ep>/blender/eclate.py` ne garde que les organes, les pivots, l'éclatement, les gestes, le lieu et les poses de caméra (le pilote : de 770 à 260 lignes, images identiques).
- **La page** `kit/eclate/etiquettes.html`, la même pour tous les éclatés, pose le fond (halo), le titre-choc, la légende de chaque étape et les bulles de repère qui suivent les pièces (Blender les projette image par image : `anchors.json`). Tout ce qui change est dans `eclate.json → textes`. (Un éclaté qui aurait besoin de la sienne la met dans `episodes/<ep>/overlay/etiquettes.html` : elle passe avant celle du kit.)
- **Le son** se tire de la banque `kit/sons/` (`eclate.json → sons`) : il vient des mouvements, jamais d'une musique.
- **`eclate.json`** est le seul script du film. Il donne les instants, les textes à l'écran (`textes`), les sons, les sources et les textes de publication. L'image, les textes et le son lisent ces mêmes instants.

```
npm run eclate -- <ep> planche --draft --zones --at 0,2.4,4,7.4 [--out …]   des instants côte à côte (zones TikTok)
npm run eclate -- <ep> film --draft                                         le film en brouillon (≈ 4 min)
npm run eclate -- <ep> film                                                 le film final (renders/<ep>-<slug>.mp4), avec la voix
npm run eclate -- <ep> voix [--budget N]                                    la voix : chiffrée ; enregistrée seulement avec --budget, après l'accord de Merwan
npm run eclate -- <ep> film --sans-voix --out …                             la version sans voix (textes calés sur l'animation)
npm run eclate -- new E01 <slug> "Nom" · E01 coupe · lot E01 E02 · E01 tranches · E01 check   la chaîne outillée (docs/chaine-eclate.md)
```

## Le découpage (le pilote, 22 s)

1. **0 → 1,7 s : le titre-choc et l'objet fermé**, de trois quarts et en contre-plongée. Un événement est déjà en cours : sur le pilote, une goutte tombe à l'image 0. Le titre est la promesse : le mot que les gens cherchent, un *mot* en signal, et un enjeu (danger, bruit qui inquiète, panne, argent). Exemple : « Sous ton chauffe-eau, / ce bloc *goutte*. Normal ? »
   **Ça déraille à l'image 1** (depuis l'E03, 22/12 ; la même règle que les dossiers, `docs/recette-script.md` § 0) : l'événement en cours est **ce qui inquiète**, pas l'objet qui marche. L'E01 ouvrait sur une clé qui entre, l'E02 sur une ceinture au repos : 506 et 259 vues sur TikTok. La phrase s'écrit dans `eclate.json → derape` (« chez qui, et ce qui déraille »). Trois tests sur l'image 0, réduite à 270 px, **textes cachés** : on sait dire ce qui cloche ; ce qui cloche tranche avec ce qui l'entoure (la fuite de l'E03, vert pâle sur porcelaine blanche, ne se voyait pas ; teintée en bleu, oui) ; ça bouge, et le titre ne le recouvre pas avant 0,8 s (la caméra reste dessus, puis part).
   **L'enjeu dès l'image 0** : `hook.enjeu`, une ligne à la place de la sous-ligne, avec le chiffre qui inquiète et que la voix dira plus loin (« Jusqu'à *600 litres* par jour. ») ; elle s'efface quand la sous-ligne arrive et revient avec l'accroche.
2. **1,55 s : l'ouverture en cascade**, le gimmick. Les pièces partent le long de leurs axes de montage, de l'extérieur vers le cœur, sur le son `sig-ouverture`. L'éclaté reste serré (`SPREAD` ≈ 0,6) pour que l'objet reste grand. Une pièce cachée dans le corps (une cartouche, par exemple) sort à côté de l'axe, sinon on ne la voit jamais.
3. **≈ 3 → 4,6 s : la carte**. Le nom de l'objet, puis ses trois organes numérotés, un mot chacun, chaque numéro posé sur sa pièce. C'est la composition de l'objet.
4. **Il se referme en coupe** : les pièces reviennent, puis le quart avant glisse vers l'objectif et s'efface.
5. **Une étape par organe, 3 à 4 s chacune**. La légende donne son nom, puis ce qu'on voit, une ligne de cinq ou six mots à la fois. Le mouvement est réel (quart de tour, disque qui recule, ressort qui cède), agrandi s'il le faut, et `sources` le dit. L'eau est en vert ; la pression qui monte et l'eau qui voudrait revenir sont en rouge.
6. **Le chiffre qu'on retient** (sur le pilote, « 7 bars ») est dans la ligne, en couleur, au moment où il agit : « À *7 bars*, le ressort cède. »
7. **La réponse au titre** (sur le pilote, « Pendant la chauffe / Cette goutte, c'est *normal*. / La preuve qu'il te protège. »), une fois la goutte tombée.
8. **La fermeture et la boucle** : le quart revient, la caméra rejoint la pose de l'image 0, le titre revient, une nouvelle goutte se forme. La dernière image est la première.

**Aucune plage morte** : rien à l'écran ne reste sans texte ni mouvement neuf plus de 1,5 s. Le premier brouillon du pilote durait 24 s et laissait 2,4 s vides avant la boucle : il a été ramené à 22 s.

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
- **Les zones TikTok** : l'objet entre y 200 et 1 250 ; en dessous, la légende (voir « Les textes ») ; rien de lisible au-delà de x 880 entre y 880 et 1 760 (les boutons), ni sous y 1 600 (la légende de l'appli).
- **Avant le film**, une planche `--draft --zones` est relue à 270 px avec les yeux de quelqu'un qui n'a jamais vu l'objet : une seule chose à comprendre par instant.

## Les textes : la légende du schéma (18/12)

> « Il faut décrire ce qu'on voit : si on ne connaît pas, on ne sait pas ce qui se passe à l'écran. » Il veut que ce soit bien expliqué, que la boucle s'enchaîne (si on n'a pas compris au premier tour, on raccroche vite), et une accroche au début qui dit ce qu'on va te montrer. Pas de voix : « un petit truc écrit vite fait, ça sera plus simple ».

L'éclaté se lit comme **la légende d'un dessin technique** : l'animation devant, le texte dessous, sobre. Rien de l'habillage des dossiers (pas d'en-tête, pas de chrono, pas de chiffre géant, pas de nom du compte).

**Un seul endroit où lire**, en bas à gauche, sous l'objet :
- le bas du bloc est à y 1 584 (`--base: 336px`), son bord gauche à x 88 ;
- une ligne fait 790 px au plus (x ≤ 878) : elle reste hors des boutons ;
- l'objet est cadré au-dessus, entre y 200 et 1 250. Tout texte passe sur un fond de cave ou de halo, avec une ombre portée douce (`--sh`), jamais de cartouche.

**Ce qui s'affiche, dans l'ordre** (le pilote) :

| Moment | Ce qu'on lit | Forme |
| --- | --- | --- |
| Image 0 → l'ouverture | « Sous ton chauffe-eau » / « Ce bloc / *goutte*. » | l'accroche : une ligne de contexte (Barlow 700, 50 px, capitales espacées, à 80 %), puis deux lignes énormes (Barlow 800, 112 px), le mot qui inquiète en signal |
| Sur l'envol | « Normal ? Voilà comment il marche. » | la promesse (Barlow 700, 56 px), sous l'accroche, à la place qu'on lui a réservée ; elle part avec l'accroche quand les pièces se posent |
| La carte | « Le groupe de sécurité », puis ① Robinet ② Clapet ③ Soupape | le nom de l'objet, puis la nomenclature en cascade (Barlow 800, 66 px, une ligne toutes les 0,25 s) ; chaque numéro a sa bulle posée sur sa pièce |
| La coupe | « Vue en coupe » | une annotation de dessin, le temps que le quart avant s'efface |
| Une étape par organe | ① LE ROBINET → « L'eau +froide+ entre. » → « Un quart de tour : *coupée*. » | la bulle sur la pièce et le nom de l'organe (Barlow 700, 52 px), puis UNE ligne (Barlow 800, 74 px) qui dit ce qu'on voit ; deux ou trois lignes se succèdent, jamais deux à la fois |
| La réponse | « Pendant la chauffe » / « Cette goutte, / c'est +normal+. » / « La preuve qu'il te protège. » | comme l'accroche (104 px), une fois la goutte **tombée** : jamais sur la goutte qu'on regarde |
| La boucle | l'accroche remonte pendant que le lieu revient | la dernière image et la première portent le même texte |

**Les règles** :
- **Un organe, un nom, une ligne à la fois.** Une ligne de cinq ou six mots dit ce que fait la pièce à cet instant (« L'eau +passe+… », « …mais ne revient *jamais*. »). Elle tient au moins une seconde à l'écran, la réponse au moins deux.
- **Les couleurs suivent l'eau** : `+mot+` (veille) pour ce qui est froid, ce qui passe, ce qui est normal ; `*mot*` (signal) pour ce qui est chaud, la pression, ce qui inquiète. Un mot en couleur par ligne au plus. Le reste est en `ink`.
- **Barlow Condensed pour tout ce qui se lit** ; JetBrains Mono seulement dans les numéros des bulles.
- **Le chiffre qu'on retient est dans la phrase**, en signal, au moment où il agit (« À *7 bars*, le ressort cède. »).
- **Chaque ligne redit un fait sourcé** : `eclate.json → sources` dit d'où vient chacune. Une ligne vraie seulement dans un cas le dit (« Pendant la chauffe »).
- **Pas de sous-titre mot à mot** : la ligne entière arrive quand la voix commence à la dire.

**Les bulles de repère** : un rond de 60 px (bord `ink` de 3,5 px, fond sombre, numéro en mono 34 px), relié à sa pièce par un trait de 3 px qui part d'un point posé sur la pièce. La bulle suit la pièce image par image ; son écart (`decal`, en px) reste fixe, choisi pour tomber dans le noir à côté de la pièce et jamais sur une autre.

**Le mouvement des textes** : une ligne monte de 14 à 18 px en 0,28 s ; elle part sur place en 0,2 s (jamais en glissant vers le bas : elle franchirait y 1 600) ; deux lignes d'une même étape se relaient en 0,14 s. Le trait d'une bulle se dessine en 0,24 s depuis la pièce, la bulle s'ouvre 0,12 s après.

**Dans `eclate.json → textes`** :
- `hook` : `kicker`, `lines`, `enjeu` (une ligne, dès l'image 0), `sub` (`at`, `text`), `out` (l'accroche part), `in` (elle revient pour la boucle) ;
- `blocs` : une liste ; chaque bloc a `id`, `from`, `to`, et soit `titre` + `liste` (la carte : `n`, `nom`, `at`, `ancre`, `decal`), soit `tag` (annotation), soit `n` + `kicker` + `repere` (`ancre`, `decal`) + `phrases` (`at`, `text`) pour une étape, soit `reponse: true` + `kicker` + `lines` + `sub` ;
- avec la voix, chaque instant est en secondes : celui où Eric commence la ligne (voir « La voix ») ; sans voix (`textesSansVoix`), chaque instant (`from`, `to`, `at`, `in`, `out`) se lit sur un événement de l'animation, comme les sons (« `clapet_s_ouvre-0.3` », « `evacuation.fin+0.1` », « `ressort_libere:clapet_ressort+0.2` ») : `textes()` dans `scripts/eclate.mjs` les résout en secondes avant de les donner à la page. Un nom d'événement inconnu arrête le montage.
- Les ancres (`robinet`, `clapet`, `soupape`…) se déclarent dans `ANCH` de `blender/eclate.py` : une ancre = le centre de la boîte englobante des pièces nommées, projeté image par image (`anchors.json` : `[cx, cy, x0, y0, x1, y1]`).

**Avant d'envoyer** :
- une planche `--draft --zones` des moments clés, relue à 270 px : chaque vignette se comprend sans avoir vu les autres ;
- les boîtes de tous les textes sur toutes les images : rien au-delà de x 878, rien sous y 1 600 une fois entré — `npm run eclate -- <ep> check` les mesure (avec les plages mortes, les durées de lecture, le son et la boucle) ;
- le recouvrement des textes avec l'objet (alpha des étiquettes × alpha de la 3D) : seul le trait d'une bulle a le droit de toucher sa pièce ;
- le son du film avec textes est identique à celui sans textes (empreinte de l'audio décodé), et une image sans texte ne bouge pas (PSNR > 50 dB).

**Pièges** :
- la classe `.hook` existe déjà dans `kit/brand.css` (invisible par défaut) : l'accroche de l'éclaté s'appelle `.accroche` ;
- les ancres se projettent en 1 080 × 1 920 : le bloc `anchors` de `eclate.py` règle la résolution lui-même, parce que la mise en place du rendu vient après lui (sans ça, les bulles tombaient jusqu'à 240 px à côté) ;
- une largeur de texte se mesure une fois les polices chargées (`document.fonts.load`), sinon on mesure la police de secours ;
- la page s'écrit par script, jamais à la main avec l'outil d'écriture (il ouvre tout `index.html` dans le panneau de Merwan) ; elle ne change pas d'un éclaté à l'autre, seul `textes` change ;
- `film --keep3d --out <fichier>` monte le film ailleurs que dans `renders/`, pour le regarder avant qu'il prenne sa place.

## La voix (18/12)

> Après la version avec textes, Merwan voulait se rendre compte « si je mets une voix ou pas ». Verdict : « en vrai c'est légendaire avec la voix ».

**Eric dit les lignes de l'écran**, les mêmes mots, en UNE requête, avec les réglages des films (`eleven_v4_turbo`, stabilité 0,4, `language: "fr"`, seed 21). Une balise par ligne : `[curious]` pour l'accroche, `[conversational, curious]` pour les étapes, `[tense]` quand la pression monte, `[firm, matter-of-fact]` pour la réponse, `[calm]` pour la boucle.

- **Ce que dit la voix tient dans le temps de l'animation** : Eric dit environ trois mots par seconde sur des phrases courtes. On compte, créneau par créneau, avant d'enregistrer. Ce qui ne tient pas reste seulement écrit : sur le pilote, le nom de l'objet (pendant la liste « robinet, clapet, soupape ») et « Pendant la chauffe ».
- **Le mot qui compte tombe sur son événement** : « coupée » quand l'eau s'arrête, « jamais » quand le clapet claque, « cède » quand la soupape s'ouvre. Le mécanisme réagit sur le mot, jamais avant la phrase.
- **La boucle se dit** : la dernière ligne est le début de l'accroche, avec une virgule (« …Sous ton chauffe-eau, »), et la première image reprend sur « Ce bloc goutte. »
- **Les textes arrivent quand la voix les dit** (`textes`, en secondes). La version calée sur l'animation reste dans `textesSansVoix` (`film --sans-voix`).

**Dans `eclate.json → voix`** :
- `eric` (les réglages), `texte` (une ligne par moment, telle qu'elle part chez ElevenLabs), `prise` (`audio/voix.mp3`) et `alignement` (`audio/voix.json` : chaque lettre horodatée) ;
- `tranches` : la prise coupée dans ses silences, `de`/`a` en secondes dans la prise. Une tranche se pose soit par `pose` (l'instant où elle commence, en secondes ou sur un événement), soit par `mot` + `sur` (ce mot tombe sur cet événement : « coupée » sur `eau_s_arrete+0.137`). `tempo` resserre une tranche, ×1,12 au plus : au-delà, Eric ne sonne plus comme lui ;
- `mix` : les sons baissés (`sons_db` −4), puis encore d'environ 4 dB pendant qu'Eric parle (un compresseur commandé par la voix), le tout à −14 LUFS, crête −1,8 dBTP. Sur le pilote, la voix passe au moins 6 LU devant les sons, sauf à trois instants voulus : la goutte du début, l'ouverture, et le déclic du quart de tour sur « coupée ».

**L'ordre, pour un éclaté neuf** (`docs/chaine-eclate.md`) :
1. écrire `textes` et `voix.texte` ensemble, en comptant les mots de chaque créneau ; les `tranches` s'écrivent dès ce moment, sans une seconde : `{ "dit": "…" }` (les mots tels qu'Eric les dira), plus `pose` (secondes ou événement) ou `mot` + `sur` là où il faut ;
2. `npm run eclate -- lot E01 E02 …` donne le coût du jour de tout le lot (≈ 0,5 crédit par caractère annoncé en turbo ; le pilote a été facturé 93 crédits pour 211 annoncés) : **rien ne s'enregistre sans `--budget`, et `--budget` seulement après le oui de Merwan** ;
3. `voix --budget N` enregistre ; `eclate -- <ep> tranches` montre où tombe chaque tranche : la commande trouve chaque `dit` dans la prise et le coupe au point le plus calme du silence (l'alignement fait déborder un mot ponctué dans la pause : on ne coupe pas sur lui seul). Les instants des `textes` passent en `"voix:<premiers mots>"` ;
4. `film --draft`, `check`, une planche des moments où un mot tombe sur un événement, puis le film à Merwan.

**Le piège du 18/12** : un script de chiffrage écrit à la main a lu un `--budget` absent comme `NaN`, et `NaN < estimation` est faux : il a enregistré sans accord (93 crédits). `voix` vérifie deux fois avant d'envoyer quoi que ce soit (`--budget` présent, et un nombre qui couvre l'estimation). Ne jamais réécrire ce garde-fou : passer par la commande.

## La boucle, sans couture

- La caméra : la pose de fin est celle de l'image 0, et le tournoiement est un sinus de la durée.
- Les pointillés de l'eau parcourent un nombre entier de pointillés sur la durée (`tm`), sur une courbe linéaire.
- La goutte de l'image 0 se forme pendant la dernière seconde et 1/5 (`goutte_boucle`).
- Le titre est entier à l'image 0 et revient à partir de `textes.hook.in`, pendant que le lieu revient ; la promesse, elle, ne revient pas : la dernière image et la première portent le même texte.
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

L'ensemble est porté à −16 LUFS, en deux passes. Avec la voix, c'est le mélange qui donne le niveau (voir « La voix ») : −14 LUFS, comme un film de 20 h. La musique s'ajoute dans l'appli, assez bas pour que la voix passe devant ; ne jamais couper le son original (la voix et les déclics font partie du schéma).

## Le nom face au public : « On l'ouvre » (18/12)

« Éclaté » reste le nom de travail (dossiers `Enn`, `npm run eclate`). Face au public, le format s'appelle **« On l'ouvre »**, avec un numéro : « On l'ouvre · N°01 ».

- C'est la promesse que la bio fait déjà (« Tu demandes en commentaire, on l'ouvre. »), et le gimmick de chaque dossier (« Alors… on l'ouvre. ») : celui qui voit un « On l'ouvre » retrouve la phrase dans les films de 20 h, et inversement.
- Le nom n'existe qu'à un endroit : `kit/series.json → eclate.tag`. La couverture, les légendes et la ligne du format le lisent là.
- Il ne remplace pas « Alors… on l'ouvre » dans un dossier, qui reste dit une seule fois, mot pour mot.
- Sur TikTok et YouTube, les éclatés vont dans une playlist « On l'ouvre » (à créer une fois, à la main, dans l'appli).

## La marque coulée : contre les reposts (18/12)

Un éclaté n'a ni voix ni nom à l'écran : c'est le film le plus facile à voler. Notre nom est **coulé dans la pièce**, comme le nom d'un fondeur sur un corps de vanne : « SYSTÈME DÉCODÉ » en relief d'un millimètre, dans le laiton, en Barlow Condensed 700.

- **Pourquoi pas un filigrane** : la première version (une signature `@systemesdecodes` grise qui changeait de place derrière l'objet) a été refusée le 18/12 — Merwan : « ça fait pas pro du tout et ça gêne l'œil ». Elle reste dans le code, coupée (`eclate.json → "signature": true` la remettrait), et ne revient pas sans lui. Pas de logo dans un coin non plus : un coin se rogne.
- **Pourquoi coulée** : elle fait partie de l'objet. Elle tourne, s'éclaire et se coupe avec lui ; on ne l'enlève qu'en refaisant la 3D. Elle ne tire pas l'œil, elle se découvre : on la lit dans les gros plans de la coupe, et elle se voit dès que le corps est à l'image (6 instants sur 8 sur le pilote).
- **Où** : sur la pièce principale (le corps), face caméra, du côté qui **reste** après la coupe en quart (sur le pilote : z < 0, donc dans `dos_corps`), sur une partie cylindrique ou plane, loin des étiquettes. Capitales de 3 à 4 mm sur une pièce de 3 cm.
- **Comment** : `node scripts/marque.mjs "SYSTÈME DÉCODÉ" --cap 0.36 --depth 1.2` (`--cap` à l’échelle de la pièce : 0,36 sur une pièce de 3 cm, ≈ 0,26 sur la moitié de cylindre de 2,5 cm de l’E01) imprime le texte en `extrude2d()` pour Sculta, dans notre police (celle de Sculta n'a ni accents ni dessin à nous). Il se pose comme un `text3d()` : `rot`, `align`, puis `intersect` avec un tube d'un millimètre au-dessus de la surface pour qu'il épouse la pièce (voir `_marque` dans `episodes/E90-groupe-de-securite/sculta/detail.sculta`). Le même dans les trois fichiers (`detail`, `dos`, `avant`), puis on recompile les `.glb` **sans `--unit`** (`sculta eval --scene --out detail.glb detail.sculta`) : avec `--unit cm`, tout sort cent fois trop petit.
- **Tout marquage de la pièce passe par la même police** (le « 7 BAR » du pilote aussi) : deux polices sur une pièce, ça fait amateur.

**Si un repost passe quand même** : TikTok, Instagram et YouTube ont chacun un formulaire de signalement pour atteinte au droit d'auteur (le lien de notre vidéo, celui de la copie). Notre preuve, c'est la date de notre publication, puis les sources (`sculta/`, `blender/`, le cache des images) et l'historique git.

## La couverture (18/12)

`npm run eclate -- <ep> cover` → `renders/<ep>-couverture.png`, que le bureau montre dans « Publier ».

- **Toujours la même mise en page**, pour que la grille se lise comme une série et ne se confonde jamais avec un dossier (titre en haut chez eux, en bas ici) :
  - l'objet **grand ouvert** en haut, aussi grand qu'il tient entre y 250 et le titre, centré ; **ou l'image 0 en plein cadre** (`cover.at: 0`, depuis les E03 et E05), quand le lieu se reconnaît plus vite que le mécanisme : la page le fait toute seule dès que la 3D remplit l'image. Les deux se comparent à 170 px ;
  - en bas, « ● ON L'OUVRE · N°01 », puis le titre sur deux lignes (Barlow 800, 200 px au plus, réduit pour tenir dans 912 px).
- **Le titre n'est jamais le nom de l'objet seul.** Merwan, le 18/12, sur « Le groupe de sécurité » : « nul, ça donne pas du tout envie, et c'est trop imprécis ». Le titre est une promesse avec un enjeu, comme le titre-choc :
  - **précis** : un objet que tout le monde connaît (« ton chauffe-eau »), jamais un « il » ou « ce bloc » que seule une petite ligne explique ;
  - **un enjeu** : ce qui inquiète, ce qu'on entend, ce que ça coûte (« goutte ? ») ;
  - le mot que les gens cherchent, quatre à six mots, `*mot*` en signal (`+mot+` en veille) ;
  - il se juge à la taille de la grille (≈ 150 px de large), sur une planche de candidates. Le pilote : « Ton chauffe-eau / *goutte* ? », choisi parmi quatre ;
  - `kicker` ajoute une ligne de contexte au-dessus du titre, illisible dans la grille : elle ne doit jamais porter le sens.
- Tout tient dans le 3:4 du milieu (y 240 → 1 680), la part que montrent les grilles de TikTok et d'Instagram.
- `eclate.json → cover` : `at` (l'instant ou l'événement de l'image ; sur le pilote, 3,8 s), `title` (deux lignes ; sans lui, la commande prend le nom de l'objet et le signale ⚠), `kicker`, `max` (agrandissement maximal de l'objet, 1,15).
- L'image vient des images finales de la 3D. Pour essayer : `--at 4.2`, `--titre "Ton chauffe-eau|*goutte* ?"`, `--kicker "…"`, `--out` (ailleurs que dans `renders/`).

## Publier

- **TikTok et YouTube Shorts**, en plus du film de 20 h, jamais à sa place. Instagram aussi (Reels), avec la même couverture.
- **À 22 h**, deux heures après le film de 20 h (règle TikTok : deux sorties par soir au plus, deux heures entre elles). Un soir de Compte à rebours, l'éclaté passe au soir suivant. Le bureau le place seul et montre le stock d'éclatés prêts (`docs/memoire/publication.md`).
- `npm run eclate -- <ep> posts` écrit les textes de chaque plateforme et les vérifie ; le bureau les montre dans « Publier », à copier. Rien ne s'écrit tant qu'il reste un ✗.
  - **TikTok** : `post.caption` — le mot cherché en tête (`post.keyword`), ce que montre la vidéo, une ligne vide, puis la question fermée, à deux camps. Elle ne donne jamais la réponse du film (les mots en couleur du bloc `reponse`).
  - **Instagram** : la même légende, plus la ligne du format avant la question (« On l'ouvre · n°01 : le groupe de sécurité. »).
  - **YouTube Shorts** : `post.youtubeTitle` (100 caractères au plus, le mot cherché dedans), et en description la légende Instagram.
- **Cinq hashtags** d'objet et de métier (`eclate.json → post`) ; YouTube prend `#shorts` et les quatre premiers.
- **Épinglé** : un geste vrai et utile, puis la question (150 caractères au plus).
- Merwan choisit le son tendance au moment de poster.
- **Le prochain éclaté** se prend dans les objets déjà modélisés, ou dans un objet que les commentaires demandent.

## Coût du pilote

Le pilote, son outillage compris, a pris une nuit. Les suivants repartent du modèle `kit/template-eclate` (`eclate -- new`), qui tourne dès la première minute (une petite vanne de démonstration : coupe, planche, `check`), et du moteur commun : seuls changent les pièces, les axes d'éclatement, les organes, les gestes, le lieu, les poses de caméra et `eclate.json`. La page et la commande ne changent pas.

Rendu final : 660 images Cycles à 64 échantillons sur la RTX 3080. Voix : 93 crédits (Eric, turbo, 421 caractères).

## Ce qu'il a dit de la première version sans habillage (17/12, nuit), et ce qui a répondu

> « C'est trop lumineux, et on n'arrive pas à comprendre ce que c'est dès 00:00 : si on ne s'y connaît pas, on ne trouvera pas. Les anims sont pas mal, mais on peut mieux faire : plus réaliste, plus hypnotisant, plus satisfaisant. »

- **Reconnu dès 00:00** : la première seconde (et la dernière) montre l'objet **à sa vraie place**. Pour le pilote : sous le ballon blanc, avec le cuivre, l'arrivée au ballon, l'entonnoir sous l'embout et le mur sombre d'une cave. La goutte tombe dans l'entonnoir. Ensuite la pièce s'efface : ses matières passent en transparent et ses lumières (ampoule, fenêtre) s'éteignent entre 0,9 et 1,5 s. L'objet reste seul et s'ouvre. À 20,5 s, la pièce revient et la caméra recule jusqu'à l'image 0. Sans habillage, c'est le lieu qui dit ce qu'est l'objet.
- **Plus sombre** :
  - vue AgX, look « Medium High Contrast », exposition −0,15 ;
  - HDRI à 0,24, clé à 34, contre-jour à 46 (c'est lui qui détache le laiton du noir), dessous à 3, bloom à 0,025 ;
  - dans la cave : mur à 0,045, émail à 0,42, ampoule à 5 W, fenêtre à 12 W. La première version, trop claire (ampoule à 14 W, fenêtre à 50 W, mur à 0,15), brûlait le mur et le ballon.
- **Plus réaliste** :
  - **les faces coupées** : voir « Dans la coupe, chaque pièce se lit seule » plus bas. Une coupe en laiton pâle s'est fondue avec les pièces blanches, comme le 079 l'avait déjà appris ;
  - **l'eau** est une vraie eau : transmission, IOR 1,33, une faible lueur de sa teinte (froide vert d'eau, chaude ambre), et des bulles qui avancent avec le courant. Quand le robinet se ferme, elles s'arrêtent net : la distance parcourue par l'eau, `tm`, est une clé qui reste plate tant que l'eau ne bouge pas.
- **Plus satisfaisant** :
  - **la caméra suit un chemin d'Hermite** qui passe par chaque pose sans s'y arrêter. Les tangentes viennent des poses voisines, et la boucle se referme sur elle-même. Avant, elle freinait à chaque pose.
  - **les ressorts libérés** s'allongent et rebondissent (oscillation amortie à 3 Hz) ; ils sont comprimés au retour ;
  - **flou de profondeur façon macro** sur les gros plans (f-stop = 0,3 × hauteur du cadre, f/5,6 au moins).
- **Piège** : quand une pièce entière s'efface (ballon, tuyaux à l'intérieur, écrous), les couches transparentes s'empilent. Au-delà de `transparent_max_bounces`, Cycles peint du noir. On le règle à 64, et on cache le décor dès qu'il est entièrement transparent.

## Les détails (17/12, nuit : « les détails aussi sont super importants »)

- **Sur chaque pièce** (`surface_detail` dans `blender/eclate.py`) :
  - une rugosité jamais uniforme : des traces d'usinage d'environ 0,7 mm et des marques de doigts d'environ 1 cm ;
  - de la crasse au fond des filetages et des creux (une occlusion locale de 4 mm qui assombrit et brunit la teinte) ;
  - des arêtes arrondies au tiers de millimètre (nœud Bevel), qui accrochent un liseré de lumière ;
  - les faces coupées reçoivent les mêmes arêtes.
- **Dans le lieu** : ce qu'on trouve chez soi et qu'on n'invente pas.
  - Une bague bleue sur l'arrivée froide, une rouge sur la sortie chaude.
  - L'écrou sur la colonne, le jonc entre la cuve et le dôme, les deux vis du capot, le câble d'alimentation.
  - De la buée en perles sur le cuivre froid, parce qu'une cave est humide.
  - Un vrai mur en plâtre peint (texture scannée). Piège : un plan tourné doit avoir sa rotation appliquée, sinon la projection en boîte lit sa normale locale et le mur se raye à la verticale.
- **Le mécanisme vit** : le disque du clapet frémit dans le courant (6,5 Hz), et celui de la soupape vibre tant que l'eau passe (9 Hz), avec des amplitudes de l'ordre du dixième de millimètre.

## Le son se calcule sur l'animation

- La commande `blender … events 1` écrit dans `.cache/eclate/<ep>/son/` :
  - `events.json` : chaque événement à l'instant exact où le script l'anime (envol, dévissage, filet qui lâche, pose, serrage, butée du robinet, claquement du clapet, goutte, eau qui part et s'arrête…) ;
  - `motion.json` : la position, la rotation et l'échelle de chaque pièce, image par image.
- Un son s'accroche à un événement, jamais à un temps tapé à la main ; il est calé sur sa transitoire, pas sur le début de son fichier.
- Rien ne sonne sans une chose qui le produit à l'image.

## Dans la coupe, chaque pièce se lit seule (18/12, sur le téléphone de Merwan)

> « Il y a des pièces qui sont mises en avant mais on ne les voit pas : on dirait qu'elles sont toutes liées ensemble, parce que c'est trop blanc. »

Deux causes :
- la coupe du corps, en laiton pâle, avait la même valeur que les pièces blanches (sièges en PTFE, cartouche du clapet) et que la coupe de la bille ;
- les faces coupées ne s'éteignaient jamais : pendant que le clapet était mis en avant, la coupe du robinet restait blanche juste à côté.

Ce qui y répond (`cut_shader` dans `blender/eclate.py`) :
- **La coupe d'un corps en laiton est plus sombre que les pièces qu'il tient** (0,36 · 0,25 · 0,11), mate, et **hachurée à 45°**. Le sens des hachures s'inverse d'une pièce à sa voisine, comme sur un dessin technique.
- **Les pièces du dedans gardent leur matière dans la coupe** :
  - PTFE blanc ;
  - acier poli sombre et brillant pour la bille, jamais aussi blanc que le PTFE ;
  - caoutchouc noir.
- **Chaque coupe a son contour** : un liseré sombre d'environ 0,5 mm, là où la coupe rencontre les surfaces de sa propre pièce (un nœud Bevel comparé à la normale). Deux coupes qui se touchent ne font plus un seul bloc.
- **Une coupe s'éteint avec son organe.** Seule la coupe du corps reste toujours allumée : c'est le cadre.
- **Le blanc est à 0,66**, pas à 0,8 : sous AgX, 0,8 éblouit.
- **Le cuivre du lieu est vieilli** : plus sombre (0,5 · 0,27 · 0,16), satiné (rugosité 0,44 à 0,74), avec une oxydation brune et mate par plaques. Neuf, il faisait miroir sur les plans larges (« beaucoup trop brillant sur certains plans »).
- **Piège du montage** : `film` lit `eclate.json` et son code au lancement, puis monte le son 30 min plus tard avec ce qu'il a lu. Si la piste change pendant le rendu 3D, il faut refaire le montage avec `film --keep3d` (13 s) avant d'envoyer. Le résumé doit annoncer autant de sons que d'événements (« 59 sons tirés de 59 événements »).

## Le son doit être doux (18/12, au casque : « ça m'a détruit les oreilles… le but c'est que ce soit smooth »)

Ce qui agressait :
- les aigus au-dessus de 4 kHz pesaient presque autant que toute la piste (2,8 LU d'écart sur la piste entière) ;
- une piste poussée à −16 LUFS, dont le limiteur écrasait les chocs ;
- un sifflement de soupape tenu 2 s ;
- des frottements de vissage et de glissement sans filtre.

La règle :
- **Sortie chaude** (`eclate.json → ton`, filtrée sur trois tours de boucle, on garde celui du milieu) : +2 dB sous 160 Hz, −7 dB au-dessus de 3 kHz, rien au-dessus de 8,5 kHz.
- **−21 LUFS, crête −3 dBTP** (`loudness`, `crete_vraie`). Le limiteur ne doit presque jamais travailler : 2 dB au plus, à un seul instant. La musique, Merwan la pose dans l'appli.
- **Chaque frottement ou clic métallique a son passe-bas**, à 2,8–4,5 kHz. Un son tenu (sifflement, eau) passe à 2,6 kHz et sous −8 dB.
- **La mesure avant d'envoyer** : les aigus au-dessus de 4 kHz doivent être au moins 12 LU sous la piste entière (ici 17 LU), et aucune tranche de 0,1 s plus forte que −30 dB ne doit avoir ses aigus à moins de 8 dB du total.
- **L'écoute se fait au casque, à fort volume**, pas seulement sur le haut-parleur du téléphone.
- **Rien qui sonne « bizarre »** (18/12, deuxième écoute au casque). On mesure la rugosité : l'enveloppe du son qui bat entre 12 et 80 Hz, par fenêtres de 0,4 s. Ce qui battait :
  - un volume qui suit une vibration (6,5 Hz, 9 Hz), que l'oreille entend comme un trémolo rugueux ;
  - un glouglou de carburant écrêté utilisé comme eau ;
  - des vissages bouclés et transposés jusqu'à +6 demi-tons.

  La règle :
  - l'eau est un souffle régulier (`069-remplissage`, passe-bas 1,8 kHz) ;
  - un volume ne suit jamais une vibration ;
  - pas de boucle sur un frottement ;
  - transpositions limitées à −3 / +2 demi-tons.

  Après correction, la rugosité médiane est passée de 0,23 à 0,09.
- **La mise à niveau ne remonte pas les chocs** : sur une piste clairsemée, une cible LUFS fait monter tous les chocs dès que le fond baisse. On vise −23 LUFS, et c'est le limiteur qui dit si la cible est trop haute : s'il travaille plus que 1 dB, on baisse la cible ou le son en cause (ici, la goutte du départ).

## Le son d'un éclaté : simple, à la Zack D. Films (18/12)

> « On s'en fout si c'est pas les bruits les plus réalistes du monde, faut des bruits qui illustrent bien le mouvement… sans être désagréables… dès qu'il y a une découpe, hop, un son de découpe ; dès qu'un truc se dévisse, un petit son qui montre que ça se dévisse… faut basique. »

Il n'a pas aimé les sons réalistes de la banque : l'eau sonnait faux (« horrible »), le métal qui frotte n'était « pas cool ». Il a aimé la fin, qu'on a gardée : le déclic de la coupe qui se referme et l'ambiance de la cave.

- **Un geste, un petit son doux**, pris dans la famille « doux » de la banque (`node scripts/sons-doux.mjs` les synthétise : gratuit, réglable, doux par construction) :

  | geste | son |
  | --- | --- |
  | ça se dévisse ou se revisse | `doux-cliquet` |
  | ça s'envole | `doux-whoosh`, ou `doux-whoosh-long` pour l'éclatement |
  | tout revient | `doux-aspire` |
  | une petite pièce se pose | `doux-tic` (en cascade) |
  | une grosse pièce se pose, une pièce est serrée, une butée | `doux-toc` |
  | la coupe | `doux-decoupe` |
  | l'eau coule | `doux-bulles` (comme les bulles à l'image) |
  | une soupape cède | `doux-pssh` |
  | une goutte | `doux-plic` |
  | un ressort libéré | `doux-ressort` |
  | le lieu s'efface, ou la pression monte | `doux-souffle` |

- **Pas un son par pièce quand vingt pièces bougent** : un seul whoosh pour l'éclatement ; seule la cascade des poses garde un clic par pièce, parce qu'elle est satisfaisante.
- **Les silences restent** quand rien ne bouge (l'éclaté qui respire, par exemple).

### Ce qui reste après sa troisième écoute (18/12)

> « Les pops, c'est pas mal, ils sont bien calés, et ça fait pas trop : il faut juste ce qu'il faut, pas surcharger. » Les souffles : « on dirait du souffle dans le micro ».

- **Aucun son fait de bruit soufflé** : pas de whoosh, de souffle aspiré, de houle ni de « pssh ». La découpe est un « zip » tonal.
- **Juste ce qu'il faut** : on ne rajoute pas de son pour remplir. C'est le fond musical qui remplit.
- **Le fond musical** est notre musique, synthétisée (`node scripts/musique-fond.mjs <durée>` → `kit/sons/fond-doux-<durée>s.wav`).
  - Nappe ré · si m · sol · la sus, petite cloche avec écho, basse ronde.
  - Huit mesures réglées sur la durée du film, et une boucle exacte : trois tours calculés, celui du milieu gardé.
  - Il se pose par `eclate.json → fond` (`{ "id", "db" }`), sous tout le reste.
  - Seul, il mesure environ −40 LUFS, à peu près 21 dB sous le bruitage le plus fort (`fond.db` −31). À 13 dB sous les bruitages, Merwan l'a trouvé « beaucoup trop fort » (18/12).
- **Niveau** : −27,2 LUFS pour l'ensemble, crête −7 dBTP, limiteur au repos. Le bruitage le plus fort atteint −18,8 LUFS sur 400 ms. Quand on touche au fond, on règle `loudness` pour que ce chiffre ne bouge pas.
- **La boucle se vérifie** :
  - le saut entre le dernier échantillon et le premier doit égaler le saut moyen du film ;
  - la musique doit durer exactement la boucle (`soundtrack()` prévient sinon).

