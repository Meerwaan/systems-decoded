# 058 · Hors-jeu — le plan de mise en scène

**La voix est enregistrée** (une prise, `eleven_v4_turbo`, **96,4 s**) : le minutage est RÉEL. Tout instant se lit dans le script — un repère d'`episode.json` (`cues` : 25, vérifiés mot à mot sur la table) ou `D.times({ nom: "beat:mot" })` — **jamais un nombre de secondes en dur**. Les secondes ci-dessous servent à te repérer (`npm run script -- 058`). Lis ce haut commun, puis **ta seule section** (`grep -n "^## " docs/058-actes.md`). Les actes sont aujourd'hui des squelettes qui construisent : à réécrire en entier.

## Ce qu'on a le droit d'affirmer
- Euro 2024, Allemagne-Danemark : un but refusé parce qu'un coéquipier dépassait **d'une pointe de pied** au moment où le ballon est joué. **Aucun nom, aucun maillot, aucun club, aucun logo, aucune interface de diffusion** ; « Euro 2024 » n'est qu'à la voix et dans `chip-euro`. Le contact sur le ballon est un pied générique (le vrai geste n'est pas sourcé).
- **Le capteur ne voit aucun joueur** : il date le contact. Jamais une image où le ballon « regarde » un pied (aucun trait du ballon vers l'orteil). Ce sont les caméras qui suivent les joueurs.
- **Aucune distance de ce cas** (ni « 3 cm », ni « au centimètre », ni précision de la machine) ; les seuls chiffres à l'image sont ceux que dit la voix : 500, 50, 16 cm (« environ »), 10, 22, 29, 5 cm (« environ »), 2024. Jamais « 10 caméras » à l'image (la voix ne les compte pas), jamais de délai de décision.
- « Un humain : l'arbitre vidéo vérifie, l'arbitre décide » : la cabine est générique (son lieu n'est pas dit) ; personne n'est désigné comme fautif.

## L'en-tête et l'horloge de l'histoire
- **`clock`** = secondes de l'histoire, **0 = le contact du passeur** (l'instant que juge la loi). Les joueurs et le ballon en sont des fonctions (`plan.js` : `toeAt`, `ballAt`) : figer `clock` fige le stade, le faire reculer le rembobine. **Tu ne bouges que `clock`** : l'en-tête suit (« T−1,234 s » signal avant le contact, « T 0,000 s » veille dessus, ink après) et compte les mesures du capteur (« Mesures », 500 par seconde depuis T−4 s).
- Dans le stade, l'histoire est **au ralenti** (≈ 3 à 14 s de film pour 1 s d'histoire, en `"none"`) : un stade immobile, c'est un match arrêté. Repères : le contact à 0, ta frappe à 0,9 (`T.strike`), le filet à 1,6 (`T.goal`). Sur l'établi, `clock` garde sa valeur (le stade n'est pas dessiné) : l'acte 2 le fait courir de 0 à 1 sur « cinq cents fois par seconde » (le compteur monte de 500), puis le remet à 0.

## Ce que tout acte respecte
- **Chaque phrase a sa démonstration**, sur le mot ; **tout ce que dit la voix est à l'image, chaque élément du cadre porte une étiquette simple** (Merwan, 15/11 — les étiquettes sont dans `index.html`, cachées tant qu'un acte ne les fait pas entrer : `D.chip(id, ancre, dx, dy, de, à)`). Une seule étiquette fixe à la fois en zone haute ; une étiquette accrochée à un joueur le suit.
- **Un acte commence par une coupe** à pose complète et état complet (`{ ...STAGED, clock: … }`, `{ ...BENCHED }`, `BOOTHED`) ; il rend la main à l'instant où le suivant coupe ; rien ne déborde. L'acte 1 part de `POSE0` et `FIRST`.
- **Chaque coupe est un raccord** (forme, objet, mouvement), posée quelques images avant sa phrase (les repères `to…` sont à −0,12). Le moment fort (le contact, la ligne qui tombe) se voit **en entier, sans coupe dessus**.
- **Zones** : en-tête 236–410 · zone haute 436–790 · sujet 440–1160, à gauche du centre s'il descend sous 880 · sous-titres 1248–1488 · rien sous 1600 ni sous les boutons (x > 905, y 880–1760). Planches **avec** l'en-tête.
- Mouvements longs `sine.inOut` ; plongée ou recul par rapport (`shot(…, fromD)`) ; plus d'un quart de tour en une seconde est une coupe ; la caméra traverse le verre (tribunes, joueurs de loin), **jamais un joueur de près** (un figurant frôlé = une image parasite), jamais le ballon.
- **La lumière suit le sujet** : `fx, fy, fz`, `fs` ≈ 60 le ballon, 150 un soulier, 400 un joueur, 1 500 la ligne de défense, 5 000 le stade. **Couleurs** : `mood` 1 dans le stade jusqu'à « But refusé », 0 sur l'établi et à partir de la chute ; jamais à mi-chemin plus d'une demi-seconde.
- **Optique** : `dof` sur les seuls gros plans (`VIEW.pass`, `sensor`, `kick`, `toe`, `ref`, qui étalent `CLOSE`) ; toute autre pose dit `dof: 0`.
- **Un nombre de l'état ne porte jamais le nom d'une propriété de GSAP** : la liste de `FIRST` est fermée. S'il t'en manque un, « À changer ailleurs ».
- Toi et les joueurs, de près, êtes de verre ; jamais la main seule ; personne n'est blessé.

## La grille de rétention qui s'applique (`docs/recette-actes.md`)
- **0 → 0,5 s** : le ballon quitte le soulier et file, les joueurs courent — le sujet bouge, la caméra n'est pas seule à bouger ; le sujet reste dans le cadre (vérifier 0,3 et 0,7 s).
- **Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe ni à moins d'une seconde d'un autre) : « annule » (1,80, repère `choc`), « comptait » (5,32), « part » (16,26), « capteur » (25,04), « souvent » (40,24), « marquer » (48,60), « marques » (55,76), « refusé » (65,72), « aucun » (68,98). `D.captionStyle({ hit: 0.25 })` une fois (acte 1).
- **10 → 25 s, la deuxième accroche** : un changement toutes les 2 à 3 s, aucune plage lente de 2 s.
- **« Alors… on l'ouvre. »** est seul dans son plan, temps arrêté (`clock` figé à 0, le capteur qui luit), dans le quasi-silence de la grille ; **l'éclaté s'ouvre SUR « on »** (repère `explode`, 18,12).
- **La boucle** : la dernière image est la première (`D.loop` revient sur `POSE0` et `FIRST`) ; « Et au prochain match, » retombe sur « Tu marques ».

## Ce qui fait des images parasites ici (à regarder d'abord)
Le motif du ballon qui tourne (rotation tenue lente au ralenti) ; les cônes des caméras (des traits, jamais un volume plein : au bouchon ils noient l'image en vert) ; la ligne vue en rasant (son rideau bas, ≤ 3) ; la foule et les projecteurs (jamais un clignotement) ; les rayures de la pelouse traversées vite ; un joueur frôlé pendant un trajet ; le filet qui se gonfle.

## Les étiquettes (`index.html`)
01 : `chip-capteur` · `chip-orteil` (signal) · `chip-mate` · `chip-toi` · `chip-passeur` · `chip-ligne` (veille) · `chip-defense` · `chip-but` (veille) · `chip-marge` · `chip-refuse` (signal) · `chip-machine` (veille) · `chip-humain`. 02 : `chip-enveloppe` · `chip-vessie` · `chip-suspension` · `chip-inertiel` (« 500 fois par seconde ») · `chip-instant` · `chip-camera` (« 50 images par seconde ») · `chip-image1` · `chip-image2` · `chip-16` (signal) · `chip-dix`. 03 : `chip-cameras` · `chip-squelette` (« 29 points ») · `chip-joueurs` · `chip-euro` (« Euro 2024 · 29 juin / Allemagne–Danemark ») · `chip-contact` · `chip-fige` · `chip-second` · `chip-pointe` (signal). Fin : `retitle` (« Le capteur » : « Voit l'orteil » barré → « Date le contact »), `chip-var`, `chip-arbitre`, `chip-oreillette`, `chip-5cm`, `#duel` (« Tu les rends » / « Jamais »), `#net` (like), `#next` (059, le canon à neige).

## acte1.js — 01 MENACE (0 → `tobench` 17,98)

Deux coupes au plus. Entrée : `POSE0`, `FIRST` (`clock` 0,02). Sortie : `VIEW.pass` à `clock` 0, le ballon contre le soulier du passeur, `squash` ≈ 0,4, `xray` 0,6, `heart` ≈ 1,2, `mood` 1 — l'acte 2 coupe depuis cette image exacte (`benchCut`).

| Instant | Voix | Image | Sujet / part du cadre |
| --- | --- | --- | --- |
| 0 → 1,20 | (souffle) « Tu marques. » (0,26–0,72) | `POSE0` : au ras de l'herbe derrière le ballon qui quitte le soulier du passeur (`squash` 0,6 → 0 en 0,4 s), `clock` 0,02 → ≈ 0,1 (ralenti ≈ ×14), la ligne et la défense qui courent derrière, le capteur allumé dans le ballon de verre (`chip-capteur`, petit) | le ballon ≈ 40 % de la largeur, à gauche, y ≈ 1 080 |
| 1,20 (coupe sur la forme : du ballon au soulier) | « Un orteil te l'annule. » (0,84–2,12) | `VIEW.toeGoal` : derrière le soulier de ton coéquipier, sa pointe sur la ligne ; sur **« annule »** (`choc`) `toe` 0 → 1, `D.punch`, `chip-orteil` | le soulier ≈ 35 %, en bas à gauche ; la ligne en travers |
| 2,48–3,48 | « Et ce n'est même pas le tien. » | la caméra se lève le long de la jambe de ton coéquipier (`chip-mate`), puis te trouve, en arrière à gauche (`chip-toi`) — un seul mouvement | le coéquipier ≈ 30 % de la hauteur |
| 3,87–5,64 | « Avec l'ancienne marge, ce but comptait. » | redescente au ras du soulier ; `band` 0 → 1 sur « marge » (4,44 ; `chip-marge`) : la pointe passe sous la bande (`toe` 1 → 0) ; `clock` → 1,7 : au fond, ta frappe, le filet se gonfle sur **« comptait »** (`chip-but` veille sur `A.net`, `D.punch`) | soulier + but dans le même cadre |
| 6,18–6,76 | « Mais qui l'a refusé : » | `band` 1 → 0 d'un coup (6,2) : la pointe ressort, `toe` 1 (signal) ; `chip-but` sort, `chip-refuse` | idem |
| 7,13–8,44 | « la machine… ou un humain ? » | la caméra se lève au-dessus du but : sur « machine » les caméras du bord du toit (`cams` 0,25 → 1, `chip-machine` sur `A.cams[6]`), sur « humain » l'arbitre devant à droite (`chip-humain`) — face à face dans un cadre | caméra du toit en haut, arbitre en bas à droite |
| 9,02 `toscene` (coupe : rembobinage) | « Le ballon arrive. » (9,14–9,78) | `clock` −2 (en-tête T−2,000 signal) ; au ras de l'herbe, le ballon qui roule vers le passeur (`chip-passeur`) | le ballon ≈ 15 %, le passeur debout |
| 10,18–11,46 | « Devant, la ligne de défense. » | la caméra glisse vers la ligne : `VIEW.defence`, quatre défenseurs alignés, `line` 1 `sweep` 0,6 (elle les suit), `chip-defense` | la ligne en travers, les défenseurs ≈ 40 % de la hauteur |
| 11,78–13,06 | « Ton coéquipier est à sa hauteur. » | on longe la ligne jusqu'à lui, à côté de l'avant-dernier défenseur (`chip-mate`) | deux joueurs côte à côte |
| 13,38–15,14 | « Ta tâche : dire s'il la dépasse… » | au ras des deux souliers sur la ligne (`VIEW.toe` élargi, `dof` 0) : les pointes passent et repassent la ligne à chaque foulée | les deux souliers ≈ 50 % |
| 15,58–16,50 | « pile quand le ballon part. » | retour au ballon : `clock` atteint 0 sur **« part »** (16,26 ; `D.punch`) — le soulier touche, le ballon s'écrase, T 0,000 veille | |
| 16,50 → 17,98 | « Alors… » (17,34) | `VIEW.pass` tenu, `clock` 0 figé, le capteur respire (`heart` 1,2 → 1,6) — rien d'autre ne bouge | le ballon ≈ 60 % |

Mouvement : `clock` de −2 à 0 sur toute la scène en `"none"` (ralenti ≈ ×3,6). La scène est UN trajet (`D.path`) du ballon à la ligne, au coéquipier, aux souliers, et retour au ballon.

## acte2.js — 02 AUTOPSIE, l'établi (`tobench` 17,98 → `torepos` 40,80)

Entrée : `benchCut(D, { at: tobench, set: SET.BENCH, view: VIEW.pass, origin: HOME, state: { ...BENCHED, xray: 0.6, heart: 1.4 } })` — la même image, l'établi monte dessous. Sortie : n'importe quelle pose de l'établi ; l'acte 3 coupe dans le stade.

| Instant | Voix | Image | Sujet / part du cadre |
| --- | --- | --- | --- |
| 18,12 `explode` | « …on l'ouvre. » | `explode` 0 → 0,6 SUR « on », `xray` → 0 ; recul vers `VIEW.exploded` | le ballon éclaté ≈ 70 % |
| 19,59–20,64 | « Le pied frappe l'enveloppe. » | `kicker` 1, `kick` 0 → 1 sur « frappe » (19,92) : le soulier frappe un panneau, `explode` 0,6 → 1 sous le choc ; `chip-enveloppe` (puis `chip-vessie` sur la coque dessous) | éclaté + jambe du tireur à gauche |
| 21,01–23,12 | « Tout le ballon accélère, jusqu'en son centre. » | `wave` 0 → 0,7 de « accélère » (21,52) à « centre » (22,88) : le front traverse panneaux et vessie, le capteur s'embrase | |
| 23,48–25,92 | « Et là, suspendu… le capteur inertiel. » | `VIEW.sensor` (flou) ; « suspendu » (24,24) `chip-suspension` sur les filins ; « capteur » (25,04) `heart` 2,2, `D.punch`, `chip-inertiel` | le capteur ≈ 25 %, ses filins jusqu'aux bords |
| 26,36–28,88 | « Il mesure chaque mouvement, 500 fois par seconde. » | `trace` 1, `stream` 1 : la trace défile au-dessus ; sur « cinq cents » (27,80) `clock` 0 → 1 en `"none"` jusqu'à 28,88 : le compteur de l'en-tête monte de 500 | trace + capteur |
| 29,61–29,96 | « Pourquoi lui ? » | la trace s'arrête (`stream` 0) ; le ballon se referme (`explode` → 0, 0,8 s), `clock` → 0 | |
| 30,44–32,20 | « La règle juge l'instant de la passe. » | `VIEW.kick` (flou) : le soulier sur le ballon entier (`kick` 1, `squash` 0,5), T 0,000 veille, `chip-instant` | soulier + ballon ≈ 50 % |
| 32,60–34,68 | « Les caméras filment 50 images par seconde : » | `kicker` 0, `lab` 1 : la caméra sur son mât, son cône (`chip-camera`) ; la caméra glisse vers le stroboscope ; `frames` 0 → 0,5 sur « images » : image 1 (`chip-image1`) | caméra en haut, coureur en bas |
| 35,16–38,36 | « entre deux, un attaquant lancé avance d'environ 16 centimètres. » | `VIEW.strobe` ; « deux » (35,32) `frames` → 1 : image 2 (`chip-image2`) ; « seize » (37,56) la flèche signal entre les deux pointes, `chip-16` | les deux pointes et la ligne ≈ 70 % de la largeur |
| 38,72–40,52 | « Le capteur mesure 10 fois plus souvent. » | `ticks` 0 → 1 de « dix » (39,72) à « souvent » (40,52), `D.punch` sur « souvent », `chip-dix` ; un trait tombe pile sur la ligne | |

## acte3.js — « Sous le toit » → « But refusé » (`torepos` 40,80 → `toverdict` 66,65)

Le stade, en coupes à partir de `tozero`. Entrée : `cut(torepos, SET.STADE, …, { ...STAGED, clock: -3.5, mood: 0 })`. Sortie : à `toverdict`, la fin coupe.

| Instant | Voix | Image | Sujet / part du cadre |
| --- | --- | --- | --- |
| 40,80 → 43,24 | « Sous le toit, les caméras suivent les 22 joueurs. » | du ballon qui roule au loin, la caméra se lève vers le bord du toit (`VIEW.roof`) : « caméras » (41,72) `cams` 0 → 1, `chip-cameras` ; les cônes descendent sur les joueurs ; « 22 joueurs » (42,52) `chip-joueurs` | une caméra ≥ 100 px, les cônes jusqu'au terrain |
| 43,60–45,56 | « Chacun devient un squelette de 29 points. » | `VIEW.skeletons` : `skel` 0 → 1, `bodies` → 0,3 sur « squelette » (44,36), `chip-squelette` | trois ou quatre joueurs ≈ 40 % de la hauteur |
| 46,00–47,24 | « Le capteur attend le choc. » | jusqu'au ballon qui roule vers le passeur, `xray` 0,7, son capteur qui respire (`chip-capteur`) | le ballon ≈ 30 % |
| 47,60–48,84 | « Et là… tu vas marquer. » | toi qui t'élances derrière (`chip-toi`), `D.punch` sur « marquer » | |
| 49,34 `tozero` | « Euro 2024, Allemagne-Danemark. » | coupe (`impact` de la grille) : plan large bas du stade, `mood` 1, `chip-euro` en zone haute ; `clock` −1,2 → 0 (« touché », 52,16) | le stade, la ligne de défense au centre |
| 51,60–52,36 | « Le ballon est touché. » | au ras du soulier du passeur (`VIEW.pass` élargi) : le contact se voit en entier, sans coupe | |
| 52,84–55,16 | « Au centre du ballon, le capteur date le contact. » | `clock` 0 → 0,15 (presque figé), on entre dans le ballon (`xray` 0,9) : `wave`, le capteur s'embrase, `trace` 1, `spike` 1 sur « date » (54,44), `chip-contact` sur `A.peak` | le ballon ≈ 60 % |
| 55,56–56,04 | « Tu marques. » | `clock` 0,15 → 1,7 vite : le ballon file vers toi, ta frappe, le filet se gonfle (`goal`, 55,76 ; `D.punch`) | |
| 56,79–57,92 `trigger` | « L'image du contact se fige. » | sur « fige » (57,67) : `clock` 1,7 → 0 en 0,6 s — tout le stade se rembobine — et s'arrête ; T 0,000 veille ; `chip-fige` | |
| 58,37–59,76 | « 22 squelettes, à l'arrêt. » | `VIEW.wide` : `skel` 1, `bodies` 0,25 — les 22 figés (pose à prendre dans le journal de `stade.js`) | au moins vingt squelettes lisibles |
| 60,24–62,24 `fall` | « Une ligne tombe sur l'avant-dernier adversaire. » | `VIEW.fall` : « tombe » (60,72) `line` 0 → 1 (le rideau descend), « avant-dernier » (61,12) `second` 1, `chip-second` ; `sweep` 0 → 1 (61,6 → 62,6) d'une touche à l'autre | le défenseur ≈ 35 % de la hauteur |
| 62,64–64,88 `pointe` | « Ton coéquipier la dépasse… d'une pointe de pied. » | coupe sur `VIEW.toe` (62,5) : le long de la ligne, sa pointe au-delà ; « pointe » (64,40) `toe` 1, `chip-pointe` | le soulier ≈ 45 % |
| 65,48–66,08 `refuse` | « But refusé. » | `chip-refuse`, `D.punch` sur « refusé » ; on tient | |

## fin.js — chute, ce qui est dû, like, prochain dossier, boucle (`toverdict` 66,65 → 96,4)

Entrée : `cut(toverdict, SET.STADE, …)` sur le cadre de l'accroche figé (`clock` 0). Ordre : chute → commentaire → like → prochain dossier → boucle.

| Instant | Voix | Image | Sujet / part du cadre |
| --- | --- | --- | --- |
| 66,77–69,58 `verdict` | « Voilà son secret : le capteur ne voit aucun joueur. » | le cadre de `POSE0`, figé, `mood` 0 ; sur « aucun » (68,98) `bodies` et `skel` → 0 : les joueurs s'éteignent autour du ballon, le capteur reste seul allumé (`xray` 0,8) ; `retitle` montré à 66,9, barré à `verdict` ; `D.verdict` | le ballon ≈ 40 % |
| 69,90–70,78 | « Pas même cet orteil. » | le point signal de l'orteil (resté seul au loin) s'éteint (`toe` → 0) | |
| 71,22–73,10 | « Il sent un contact… et donne l'heure. » | « contact » (71,74) `wave` + `spike` : l'éclair au centre ; « l'heure » (72,86) `retitle` « Date le contact », l'horloge de l'en-tête pulse T 0,000 | |
| 73,85 `tocta` → 75,82 | « Alors, qui l'a refusé ? Un humain : » | la rime avec la promesse : la caméra du toit et l'arbitre face à face (`cams` 1) ; « humain » `chip-humain` | |
| 76,18–77,42 `var` | « l'arbitre vidéo vérifie, » | coupe `SET.BOOTH`, `VIEW.booth` : `slide` 0 → 1, la ligne de son écran glisse et passe en veille ; `chip-var` | l'arbitre vidéo et son écran ≈ 60 % |
| 77,77–78,62 `decide` | « l'arbitre décide. » | coupe `VIEW.ref` : `refEar` 0 → 1, `chip-arbitre` (puis `chip-oreillette`) | l'arbitre ≈ 50 % de la hauteur |
| 79,00–81,58 `old` | « L'ancien système laissait environ 5 centimètres à l'attaquant. » | coupe `VIEW.toe` : `band` 0 → 1 sur « cinq » (80,46), la pointe passe dessous (`toe` → 0), `chip-5cm` | le soulier ≈ 45 % |
| 82,10–84,38 | « En commentaire : tu les rends… ou jamais ? » | même cadre, `duelCall` (`aAt` `rends` 83,42 ; `bAt` `jamais` 84,14 ; jusqu'à `tolike` − 0,1) — le film ne répond pas | |
| 85,04 `tolike` | « Like : pour ton pote qui crie au vol à chaque hors-jeu. » | `VIEW.stadium` : `clock` 2 → 4,5, les squelettes recourent ; orbite lente et continue ; `likeCall` (« like » 85,16) | |
| 88,13 `toabo` | « Abonne-toi : prochain dossier, le canon à neige. Par air sec, il fait neiger… à 2 degrés au-dessus de zéro. » | l'orbite continue ; `nextFile` (« prochain » 89,14, le fait à ≈ 91,3), rail jusqu'à `abo$` | |
| 94,67 `toloop` → 96,4 | « Et au prochain match, » | coupe près de `POSE0` (`{ ...FIRST }`), `D.loop` jusqu'à `rewind` : dernière image = première | |

## La première image — quatre candidates (planche avant les actes)

Notées sur les six points de `docs/recette-agents.md` (1 événement en cours · 2 perspective basse · 3 menace derrière le sujet · 4 forme reconnue, ≥ 40 % · 5 système déjà là · 6 bouge par son sujet). Toutes à `"at": 0.02`, état `FIRST` sauf indiqué. Vues sur bouchons : les joueurs y sont debout, la ligne invisible au ras de l'herbe (son rideau bas manque) — **à retirer sur les vrais décors**.

- **A · Derrière le ballon** (= `POSE0`) — 6/6 si la ligne se lit : le ballon quitte le soulier (1), à 15 cm de l'herbe (2), la ligne et la défense derrière lui, l'orteil s'allume sur « annule » (3), le ballon à 39 % (4), le capteur allumé dedans (5), il file et se détend (6). Risque : le ballon cache les joueurs derrière lui (`side` 120 les dégage).
  `{ "at": 0.02, "label": "A", "pose": { "tx": -660, "ty": 24, "tz": 630, "d": 125, "az": -100, "el": -4, "fov": 44, "shift": -90, "side": 120, "roll": 0, "drift": 0, "dof": 0 } }`
- **B · Contre-plongée sous la frappe** — 5/6 : (1) (2) (4) (5 : le capteur, et les caméras du toit dans le ciel) (6) ; manque (3), aucune ligne dans le cadre.
  `{ "at": 0.02, "label": "B", "pose": { "tx": -660, "ty": 40, "tz": 630, "d": 80, "az": -110, "el": -12, "fov": 54, "shift": -200, "side": 0, "roll": 0, "drift": 0, "dof": 0 } }`
- **C · L'orteil devant** — 5/6 : la pointe signal sur la ligne au premier plan, le ballon qui part au fond (1) (2) (4 : un soulier vu du ras de l'herbe) (5 : la ligne) (6) ; (3) manque — la menace est le sujet lui-même, et l'image donne la réponse avant la question.
  `{ "at": 0.02, "label": "C", "pose": { "tx": 4, "ty": 8, "tz": 10, "d": 70, "az": 120, "el": 3, "fov": 44, "shift": -250, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": { "toe": 1 } }`
- **D · Au ras de la ligne, large** — 5/6 : (1) (2) (3) (5) (6) ; (4) manque, le ballon et les joueurs petits.
  `{ "at": 0.02, "label": "D", "pose": { "tx": -300, "ty": 60, "tz": 300, "d": 520, "az": -75, "el": 2, "fov": 50, "shift": -120, "side": 0, "roll": 0, "drift": 0, "dof": 0 }, "state": { "toe": 1 } }`

Vérifier la candidate retenue à 0,3 et 0,7 s (le ballon reste dans le cadre) et avec l'en-tête.
