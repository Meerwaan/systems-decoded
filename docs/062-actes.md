# 062 · Appel au 112 — le plan des actes

Voix enregistrée, **89,27 s** (`npm run script -- 062` : tous les repères ci-dessous y sont vérifiés mot à mot). Quatre fichiers : `acte1.js` (0 → `tobench` 17,94), `acte2.js` (17,94 → `tozero` 44,94), `acte3.js` (44,94 → `toverdict` 61,46), `fin.js` (61,46 → 89,27). Onze phrases à l'acte 2 : pas d'`acte2b`. Lis ce haut, puis **ta section seulement**. Contrat : `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`, `ROOMED`), `src/main.js` (l'en-tête), `docs/062-decors.md` (ce que fait chaque nombre).

## Ce qui vaut pour tous

- **La grille de rétention** (`docs/recette-actes.md`) : 0 → 0,5 s le sujet bouge (la roue, la brume, l'écran qui s'allume) ; 10 → 25 s, la scène est une deuxième accroche : un changement toutes les 2 à 3 s, aucune plage lente de 2 s ; une coupe ou un changement d'échelle à chaque porte d'acte. Recette classique (pas le plan-séquence du 038) mais aucune plage figée : chaque `shot` change d'angle.
- **Le titre-choc** (`hookTitle` « APPEL AU 112 : / MAUVAIS BOUTON ») tient la zone haute de 0 à ≈ 2,9 s : **rien d'autre n'y entre avant 3,2 s** ; le sujet est cadré dessous (y 800–1160).
- **Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe, jamais à moins d'1 s d'un autre) : `choc` (toit, 1,08), `bouton` (8,60), `rien` (15,26), `message` (26,28), `metres` (37,48), `coupee` (46,89), `seul` (50,08), `trigger` (part, 54,19 — c'est un `jolt`), `verdict` (62,82), `whatsapp` (68,14).
- **« Alors… on l'ouvre. »** (18,06 → 19,28) seul dans son plan : coupe vers le banc à `tobench` (17,94, dans le souffle avant « Alors ») ; le téléphone entier sur son halo, l'écran « 112 » ; **l'éclaté s'ouvre SUR « on » (`explode`, 18,84)**. Le son l'entoure de silence (`hush`) : rien ne bouge d'autre.
- **Les chiffres géants** (`keyFigure`, `@kit/blocks.js`) — trois, seuls dans la zone haute, sujet dessous, sortis avant la coupe (« 112 » ne l'est pas : il s'écrit sur l'écran du téléphone, en grand) :

  | repère | valeur | unité, kicker, ton | source | plan dessous |
  | --- | --- | --- | --- | --- |
  | `k20` (3,60) | 20, `count: 0.4` | « secondes », kicker « Au plus », `veille` ; `hideAt` 5,75 | EENA, FAQ AML 2018 [P] | le recul vers VIEW.wide : le fossé et l'onde qui monte |
  | `k14` (34,77) | 14, `count: 0.5` | « kilomètres », kicker « Lituanie · l'antenne », `signal` ; `hideAt` 36,25 | EENA, 112 Day 2017 [P] | VIEW.top, le disque qui avale tout |
  | `k6` (37,17) | 6, `count: 0` | « mètres », kicker « Le téléphone », `veille` ; `hideAt` `torepos` − 0,05 | EENA, 112 Day 2017 [P] | VIEW.top, le disque qui s'effondre en cercle |

- **L'en-tête** (`main.js`) : l'horloge est `search` (« 0:20 », la fenêtre AML) : tenue à 20 jusqu'à `cherche` (17,02), puis **20 → 19 en `"none"` jusqu'à `tobench`**, tenue à 19 pendant l'autopsie, **19 → 9 de `tozero` à `trigger`**, figée à 9 ensuite (illustratif, `sources` le dit). Second compteur `pos` : 0 « Inconnue » (signal) jusqu'à `cherche`, 1 « Recherche » de `cherche` à `trigger`, 2 « Envoyée » (veille) sur « part ». Ces valeurs sont les coutures.
- **Les étiquettes XL** (`data-labels="xl"`, `D.chip`) : un ou deux mots ; jamais l'une sur l'autre ni sur le téléphone ; elles existent toutes dans `index.html` (acte 1 : `chip-toi`, `chip-ou`, `chip-antenne`, `chip-secours` ; acte 2 : `chip-satellites`, `chip-wifi`, `chip-processeur`, `chip-message`, `chip-zone`, `chip-telephone`, `chip-systeme`, `chip-android`, `chip-iphone` ; acte 3 : `chip-loc`, `chip-wifioff`, `chip-fosse`). Les bouchons des actes les cachent à 0 (`opacity: 0`) : garde cette ligne pour celles que tu ne montres pas.
- **Anti-parasites** : rien de clair ne traverse l'en-tête ; ce que la caméra frôle est invisible (les traits de la voiture de verre en gros plan sur le téléphone) ; un quart de tour en une seconde est une coupe ; une montée ou une plongée entre le fossé et VIEW.top se fait **par rapport** (`shot(at, durée, pose, ease, fromD)`), jamais en centimètres ; `mood` franc (1 la nuit, 0 sur le banc, **0 au relâchement sur « savent », 60,24**) ; `dof` seulement dans les poses qui étalent `CLOSE`.
- **La boucle** : la dernière image est la première (`POSE0`, `FIRST` : `screen` 0,2, `calling` 0, `wheel` 0,6) ; « Et toi, la nuit où… » redescend vers le fossé, l'écran sur le point de s'allumer.
- **Ce qui ne se montre pas** : aucun SMS dans une appli Messages ; le cercle des secours ne se resserre pas jusqu'à un point ; aucun appel WhatsApp qui aboutit ; aucun logo ni marque ; aucune distance affichée sur la maquette ; personne de blessé.
- **Ce que l'image ne tient pas du `voir`** (dit à celui qui orchestre) : le « pouce suspendu » au-dessus des deux boutons au commentaire (le banc n'a pas de main : la question passe par `duelCall` et les deux boutons) ; « le disque se resserre cercle après cercle » à la réponse (corrigé par la contre-vérification : le cercle s'affiche d'un coup) ; le « plan bas, voiture pleine » de l'accroche : la voiture reste de verre, sur sa brume éclairée (règle des grands objets), seul le téléphone est plein.

## acte1.js

**De 0 à `tobench` (17,94).** Part de `POSE0` et `FIRST` sans coupe. **Deux coupes** (la salle des secours, puis l'écran) ; toute la scène en un mouvement. Sort sur VIEW.phoneGrass, état `STAGED` + `calling` 1, `search` 19, `pos` 1.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| 0 → 1,08 | (image 0) | POSE0 : la voiture sur le toit sur sa brume éclairée, la roue qui tourne (`wheel` en `"none"`, ≈ 1 tour/s, tout l'acte), les nappes qui dérivent ; **l'écran s'allume sur « 112 »** (`screen` 0,2 → 1, `calling` 0 → 1, 0,1 → 0,5 s) ; le titre-choc en haut | voiture ≈ 45 % de la largeur, y 800–1160 |
| `choc` 1,08 | « Ta voiture est sur le toit. » | punch sur « toit » ; la caméra glisse au ras de l'herbe vers le téléphone | voiture 45 % |
| 1,80 → `place` 3,00 | « Ton téléphone parle à ta place. » | le téléphone gagne le premier plan ; sur « place », **l'onde verte part de l'écran vers le ciel** (`send` 0 → 0,12) | téléphone ≥ 150 px |
| `k20` 3,60 → 5,56 | « Vingt secondes au plus pour te trouver. » | **chiffre géant 20** ; `search` 20 (armé) ; **long recul par rapport** de VIEW.phoneGrass vers VIEW.wide en suivant l'onde (`send` 0,12 → 0,45 au sommet de l'antenne à 6,3), `sky` 1 | fossé dessous, puis l'antenne au-dessus |
| `secours` 6,36 | « Et le dire aux secours. » | l'onde file vers la ville (`send` → 1) ; **coupe à 6,75** (souffle 6,68 → 7,39) sur VIEW.room, `ROOMED` sans zone : l'écran de carte encore vide ; `chip-secours` 6,8 → 7,3 | écran 50 % |
| 7,39 → `bouton` 8,60 | « Sauf si tu appuies sur le mauvais bouton. » | **coupe à 7,30** sur VIEW.phoneGrass (écran `buttons` 1 : les deux boutons verts) ; sur « bouton » `wrong` 1, punch | écran 40 % |
| `sonne` 9,86 → `bas` 10,78 | « Tu es sonné, la tête en bas. » | du téléphone on recule dans la voiture de verre (VIEW.inside) : toi tête en bas dans ta ceinture ; `chip-toi` 9,9 → 11,2 | toi ≥ 200 px |
| `vide` 11,82 | « La route est vide. » | on remonte au-dessus de la voiture jusqu'au talus (VIEW.road) : la route vide dans la brume, aucun phare | route 60 % |
| 12,30 → `tape112` 12,66 | « Tu fais le cent douze. » | on plonge vers ta main (VIEW.phoneGrass) : `reach` 1, `dial` 1, `taps` 1, 2, 3 sur « fais », « le », « cent douze » (12,42 / 12,54 / 12,66) | écran ≥ 30 %, « 112 » lisible |
| `demande` 13,74 | « On te demande où tu es… » | `calling` 1 ; `chip-ou` (zone haute) 13,6 → 14,95 | |
| `rien` 15,26 | « tu n'en sais rien. » | **montée par rapport** de VIEW.phoneGrass à VIEW.top (14,95 → 15,6, `high` 0 → 1) : le fossé n'est qu'un point noir ; punch | campagne 100 %, aucun repère |
| 15,86 → `cherche` 17,02 | « Ton téléphone, lui, cherche. » | redescente par rapport vers le téléphone (15,7 → 16,9, `high` → 0) ; l'écran pulse veille ; `search` part (20 → 19), `pos` 1 sur « cherche » | téléphone 40 % à `tobench` |

## acte2.js

**De `tobench` (17,94) à `tozero` (44,94).** Entre par `benchCut(D, { at: t.tobench, set: SET.BENCH, view: VIEW.bench, origin: HOME, state: BENCHED })` ; `search` 19, `pos` 1 tenus. Sort sur le banc, téléphone fermé, écran « 112 » tapé.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| `tobench` 17,94 → `explode` 18,84 | « Alors… on l'ouvre. » | le téléphone entier sur son halo, de trois quarts, l'écran « 112 » ; éclaté SUR « on » (0,9 s, `power2.out`) ; recul lent vers VIEW.exploded | téléphone 45 %, puis la rangée 70 % |
| 20,23 → `recepteurs` 21,28 | « Derrière l'écran, deux récepteurs : » | glissement vers VIEW.receivers (CLOSE) : la carte mère, les deux pièces claires | carte 60 % |
| `satellites` 22,72 | « l'un écoute les satellites, » | `gnss` 1 : le trait monte ; `chip-satellites` ; la caméra suit le trait vers VIEW.benchSky (les deux petits satellites) | |
| `bornes` 23,92 | « l'autre les bornes Wi-Fi autour. » | `wifi` 1 : les cercles vers les trois bornes ; `chip-wifi` | rangée + accessoires |
| 25,24 → `bout` 25,56 | « Et au bout… » | redescente sur la carte : `fuse` 0 → 1, les deux traits se fondent dans le processeur ; `chip-processeur` | carte 55 % |
| `message` 26,28 → `ecrit` 27,08 | « un message que tu n'as pas écrit. » | `packet` 0,2 → 0,6 (il glisse à l'antenne) ; `chip-message` « Le cœur » ; punch ; puis `packet` → 1 (il part vers le haut, la caméra le suit) | paquet net, ≥ 40 px |
| `totop` 27,90 → 28,02 | « Pourquoi ça marche ? » | **coupe** sur VIEW.top (`SET.SCENE`, `high` 1) : raccord sur le paquet qui sortait par le haut ; la campagne de nuit | |
| 29,08 → `zone` 30,68 | « L'antenne sait juste que tu es dans sa zone. » | `zone` 0 → 1 : le disque signal avale villages, bois, fossé ; `chip-zone` | disque 80 % |
| 31,20 → `ouIl` 32,47 | « Ton téléphone, lui, sait où il est. » | `dot` 1 : le point vert, minuscule et net ; `chip-telephone` | |
| `lituanie` 33,40 → `k14` 34,77 | « En Lituanie : l'antenne, à quatorze kilomètres près. » | **chiffre géant 14** ; le disque respire | disque dessous |
| `k6` 37,17 → `metres` 37,48 | « Le téléphone, à six mètres. » | **chiffre géant 6** ; sur « mètres », `shrink` 0 → 1 (0,5 s) : le disque s'effondre en petit cercle ; la caméra plonge un peu (par rapport) ; punch | cercle au centre |
| `torepos` 37,99 → `application` 38,72 | « Ce n'est pas une application : » | coupe au banc (VIEW.twins, `BENCHED`, `explode` 0, `screen` 0, `xray` 1) : aucune icône | téléphone 35 % |
| `systeme` 39,64 | « c'est dans le système, » | `sleep` 1 : la lueur qui respire dans la carte ; `chip-systeme` | |
| `android` 40,44 → `iphone` 40,92 | « Android comme iPhone. » | `twins` 1 : les deux jumeaux de verre, la même lueur ; `chip-android` (gauche), `chip-iphone` (droite) | trois téléphones 70 % |
| `dort` 41,88 → `chiffres` 43,08 | « Il dort, et attend trois chiffres. » | `twins` 0 ; poussée lente sur l'écran : `screen` 0,4, `dial` 1, trois touches en attente | écran 40 % |
| 43,76 → `taper` 44,36 | « Ceux que tu viens de taper. » | `taps` 0 → 3 sur l'écran, « 112 » s'allume | |

## acte3.js

**De `tozero` (44,94) à `toverdict` (61,46).** En coupes, un plan par souffle. Entre par `cut(t.tozero, SET.BENCH, VIEW.exploded, { ...BENCHED, explode: 1, calling: 1, gnss: 0, wifi: 0, locOff: 0, wifiOff: 0 })` ; `search` 19 → 9 de `tozero` à `trigger` en `"none"`.

| instant | phrase | ce qu'on voit | part du cadre |
| --- | --- | --- | --- |
| `tozero` 44,94 → `passe` 45,28 | « L'appel passe. » | le téléphone ré-éclaté en grand, l'écran « 112 » au liseré veille | rangée 70 % |
| `coupee` 46,89 | « Ta localisation était coupée. » | coupe serrée (VIEW.receivers) : l'icône barrée signal au-dessus du récepteur satellites (`locOff` 1), `chip-loc` ; punch | carte 60 % |
| `aussi` 47,92 | « Ton Wi-Fi aussi. » | `wifiOff` 1 au-dessus du sien ; `chip-wifioff` | |
| `rallume` 49,16 | « Ton téléphone rallume tout. » | les barres tremblent ; les deux récepteurs se réveillent faiblement | |
| `seul` 50,08 | « Seul. » | d'un coup : `locOff`, `wifiOff` → 0, `gnss`, `wifi` → 1 ; punch | |
| ≈ 50,85 → `seek` 51,20 | « Il cherche. » | **coupe** (souffle 50,28 → 51,09) sur VIEW.wide (`STAGED`, `sky` 1) : la nuit, le fossé, les fermes, l'antenne | fossé + antenne dans un cadre |
| `sats` 52,00 | « Les satellites. » | `beamSat` 0 → 1 : le trait monte du fossé | |
| `bornes2` 52,88 | « Les bornes. » | `beamWifi` 0 → 1 : les cercles vers les fermes | |
| `trigger` 54,19 → 55,44 | « Et le message part, sans un mot de toi. » | **le moment fort sans coupe** : `send` 0 → 0,45 (au sommet de l'antenne vers 55,0) → 1 (vers la ville, 55,9) ; `jolt` ; `pos` 2, `search` figé à 9 | fossé → antenne |
| `tosecours` 55,92 → `cercle` 57,12 | « Chez les secours, un cercle s'affiche sur la carte… » | coupe VIEW.room (`ROOMED` : l'écran, le disque flou) ; **sur « cercle » `ring` 1 d'un coup**, le disque s'efface ; poussée vers VIEW.map | écran 60 % |
| `fosse` 59,28 | « autour de ton fossé. » | `chip-fosse` sur le cercle | |
| `savent` 60,24 | « Ils savent où te chercher. » | coupe (59,7, souffle 59,52 → 59,96) sur VIEW.roadBack : les gyrophares viennent sur la route vide (`rescue` 0 → 0,6) ; **`mood` 0 sur « savent »** | route 60 % |

## fin.js

**De `toverdict` (61,46) à la fin.** Chute → commentaire → like → abonnement → boucle.

| instant | phrase | ce qu'on voit |
| --- | --- | --- |
| `toverdict` → `verdict` 62,82 | « Voilà son secret : ce n'est pas l'antenne qui te trouve. » | coupe au cadre de l'accroche (VIEW.hook, `STAGED`, `calling` 1, `mood` 0), figé ; `retitle` (« L'antenne », barré sur `verdict`) ; `cell` 0 (sa lumière rouge s'éteint au loin, si elle est dans le cadre) |
| `leurdit` 65,58 | « C'est ton téléphone qui leur dit où. » | swap « Ton téléphone » (65,1) ; l'écran s'allume veille ; `D.verdict(t.verdict)` |
| `tocta` 66,41 → `aucun` 70,22 | « Et le mauvais bouton ? Celui de WhatsApp : par là, pas de cent douze, aucun message. » | coupe au banc, VIEW.screen : les deux boutons (`buttons` 1) ; sur « WhatsApp » `wrong` 1 ; rien ne part (`gnss` 0, `packet` 0) |
| `commentaire` 71,42 → `duelB` 75,10 | « En commentaire : sous ton pouce, le bouton vert, c'est le téléphone… ou WhatsApp ? » | `duelCall` (A « Téléphone » sur `duelA` 74,06, B « WhatsApp » sur `duelB` 75,10, `toneA` veille, `toneB` signal) ; une orbite lente sur l'écran |
| `like` 76,04 → `routes` 79,08 | « Like : pour celui qui rentre seul, la nuit, par les petites routes. » | coupe VIEW.like (`STAGED`, `flip` 0, `drive` 0 → 40, `sleep` 1) : la voiture seule dans la brume, le téléphone qui veille sur le siège ; `likeCall` |
| `abo` 79,77 → 86,44 | « Abonne-toi : prochain dossier, le distributeur de billets… » | `nextFile` (063) ; la caméra s'élève au-dessus de la route dans la nuit |
| `toloop` 86,99 → `rewind` 87,92 | « Et toi, la nuit où… » | `D.loop` : retour à POSE0, `FIRST` (`flip` 1, l'écran à 0,2) |

## Les candidates de la première image

Quatre, toutes à `at` 0,04, état `FIRST`. Poses à coller dans un `essais.json` ; **réglées sur bouchons** (`.cache/planches/062/architecte/p2.jpg`, `p3.jpg`), à recaler sur les vrais décors. **La barre des 25 % « éclairé »** : sur bouchons, la voiture de verre seule donne 4 à 17 % ; elle se gagne par **la brume éclairée par les phares** (`fosse.js`) et **l'écran du téléphone** (`telephone.js`). Deux candidates ont le sujet plein sur son halo : **B** (le téléphone, plein, son écran) et **D** (le téléphone et ta main sur l'herbe éclairée).

| | pose | 1 en cours | 2 basse | 3 menace derrière | 4 forme, 40 % | 5 système là | 6 bouge par le sujet | éclairé (attendu) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A · les phares vers nous** | `{ "tx": -60, "ty": 30, "tz": 60, "d": 1500, "az": -38, "el": 2, "fov": 40, "shift": -150, "side": 40 }` | ● roue, écran | ● | ● la route vide derrière, dans la brume | ● 45 %, roues en l'air | ◐ le téléphone petit | ● roue, nappes, écran | 25–35 % si les faisceaux éclairent la brume vers nous |
| **B · le téléphone au premier plan** | `{ "tx": -110, "ty": 20, "tz": 20, "d": 260, "az": -58, "el": 6, "fov": 56, "shift": -120 }` | ● | ● | ◐ toi tête en bas derrière | ◐ la voiture coupée par le cadre | ● 20 %, « 112 » lisible | ● l'écran qui s'allume | ≥ 30 % (29 % sur bouchon) |
| **C · la roue dans le vide** | `{ "tx": -20, "ty": 90, "tz": -60, "d": 1100, "az": -130, "el": -6, "fov": 44, "shift": -150 }` | ● | ● contre-plongée | ● les phares dans la brume au loin | ● 50 % | ◐ | ● la roue | < 20 % sans halo derrière : à risque |
| **D · de dessous, ta main** | `{ "tx": -100, "ty": 40, "tz": 0, "d": 420, "az": -88, "el": -8, "fov": 52, "shift": -160 }` | ● | ● au ras de l'herbe | ● la voiture retournée au-dessus | ● 55 % | ● ta main sur le téléphone | ◐ l'herbe, l'écran | 25–30 % si l'herbe prend la lumière de l'écran |

Préférence de l'architecte : **A**, puis B. A coche les six points si la brume tient la barre ; B est la plus sûre sur la barre.
