# 053 · Carte sans contact — les décors

Trois fichiers, un agent chacun, en parallèle : `episodes/053-carte-sans-contact/src/carte.js` (le système : ta carte), `src/terminal.js` (le terminal de l'inconnu, sa bobine, SON CHAMP, la règle) et `src/tram.js` (la rame aux rayons X, les gens, le sac, le quai). Tous trois existent en **bouchon** : le film se construit (`npm run check -- 053`), on remplace le fichier en entier en gardant exactement ce qu'il rend. Le contrat : `src/plan.js` (où tout se tient, sans import) et `src/world.js` (`FIRST`, `VIEW`, `BENCHED` / `STAGED`, `apply`). Recette commune : `docs/recette-agents.md`. Le plan de mise en scène : `docs/053-actes.md` (son haut et les lignes qui te concernent). Planches dans `.cache/planches/053/<ton fichier>/`, jamais dans `renders/`.

**Pourquoi pas le TGV du 021.** C'est la seule rame du catalogue, mais c'est un Duplex à deux niveaux de 200 m, ses passagers sont des « sucettes », et tous nos plans sont à hauteur de hanche dans UN module bondé, debout, barres et portes : on ne le reprend pas. `tram.js` est un intérieur de tram neuf, **simple** (un module de 12 m), et ses gens sont faits avec `kit/lib/figure.js`.

**Le repère du tram** (`plan.js`) : origine au sol au milieu du module, **+x le sens de marche**, **+z le côté des portes et du quai**, y en haut. Tu te tiens près de la première porte, face à +x : **ta droite est +z**. L'inconnu est à ta droite, face à +x aussi ; son sac pend à sa hanche gauche, plaqué contre ta hanche droite. **Azimut vérifié sur bouchon** (`kit/lib/stage.js` : caméra = cible + d·(sin az·cos el, sin el, cos az·cos el)) : az 0 regarde depuis +z (les portes vues du quai), az −90 depuis −x (de l'arrière du tram), az 90 depuis +x (de face), az ±180 depuis −z (ton côté gauche).

**La paire.** La carte et le terminal se font face sur UN axe `n` (de la carte vers le terminal) : +z dans le tram, +y sur l'établi. `gap` (état) est la distance carte → face du terminal, en cm : 40 sac loin · **10 au repos** (« le terminal est à dix ») · **3 à zéro** (« trois centimètres »). Le champ vit `reach` = 4 cm hors de la face (« environ quatre centimètres », Service-Public). Dans le tram, la carte a son **recto (le module) tourné vers ta cuisse** (−z) : c'est ce qu'on voit depuis ton côté, à travers toi, avec le terminal juste derrière (vérifié sur bouchon) ; sur l'établi, recto en haut, le terminal au-dessus, face en bas.

**Couleurs** : signal = la menace (le terminal de l'inconnu et SON champ, « Payé », l'écart quand il est à portée) ; veille = le système vivant (ta bobine qui s'allume, le courant, la puce éveillée, la portée sur la règle, la seule carte allumée dans la rame ; à la chute, le champ lui-même passe veille, `fieldTone`) ; ink = le reste. **La carte n'émet jamais d'anneaux** : elle freine le champ du terminal, qu'on voit se creuser **au niveau de la bobine du terminal**. La puce est **dans** le module doré. Aucun nombre de spires. Personne n'est blessé.

---

## `src/carte.js` — ta carte (le système, plein)

**Ce qu'il construit**, à l'échelle vraie (`plan.js` → `CARD` : 8,56 × 5,398 × 0,076 cm, coins r 0,318), repère de la carte : origine au centre, long côté x, recto (+z). C'est **la pièce-héros du film** : elle remplit 40 % de la largeur dès la première image, elle s'éclate en un cadre vertical, on y suit un fil.

- **Les feuilles** (`CARD.layers`, du verso au recto) : verso, cœur imprimé, **l'inlay** (la feuille qui porte la bobine), cœur imprimé recto, film recto. Trois valeurs de gris (le PVC sombre, les cœurs plus clairs, l'inlay le plus clair : c'est sur lui que tout se passe), arêtes fines, chants visibles. Recto **sans marque ni logo** (pas le symbole des ondes non plus) : la puce dorée suffit à dire « carte bancaire » en un tiers de seconde. Bords arrondis (`plate()` sur un rectangle arrondi, ou `roundedBox` de `006-defibrillateur/src/model.js`, en import).
- **La bobine** : un fil qui fait le tour de la carte près du bord, dans l'inlay (`CARD.coil` : retrait 0,32, 3 à 4 spires DESSINÉES, jamais comptées), ses deux bouts qui rejoignent le module. Elle doit se lire à 270 px sur l'éclaté : trait ≥ 1,8 px quelle que soit la distance (`fatLine`, largeur en pixels), cuivre sombre au repos.
- **Le module doré** (`CARD.module`, à sa place ISO, un peu à gauche du centre, au recto) : huit plages de contact en or peu métallique (`metal` ≤ 0,5), séparées par leurs sillons — le seul doré du film. **La puce** dessous (`CARD.chip`), noire, minuscule, posée dans la résine au dos du module : sur l'éclaté, le module monte et la laisse voir.
- **Ce qui n'est pas un objet, dessiné veille sur son conducteur** : la lumière qui parcourt la bobine spire après spire (`coil`, une tête de lumière qui avance du bord vers le centre, pas un fil qui s'allume d'un coup) ; le courant, des tirets clairs qui courent le long du fil jusqu'au module (`flow`, ≤ 1/7 de période par image) ; la puce qui s'éveille (`chip` : une lumière qui a un endroit, 0,08 = une veilleuse à peine) ; à la réponse, la bobine qui **pulse par à-coups nets** (`dip` : le même motif de bits que le terminal, synchrone) — jamais un anneau qui sort de la carte.
- **`see`** : le recto et les cœurs passent au verre (le PVC reste lisible par ses arêtes) pour qu'on voie la bobine et le dos du module à travers, dans la poche (accroche : 0,6).

**Réutiliser** : l'idiome d'une carte électronique et de sa puce, `006-defibrillateur/src/model.js` (en lecture : `grep -n "^export"` puis la fonction utile) ; `017-irm/src/model.js` pour `lit…`, `explode`, les ancres. Rien à recopier en bloc.

**API à rendre** (exactement) : `export function buildCard()` → `{ root, parts, A, update(p, time, px) }`.
- `root` : un `THREE.Group`, re-parenté par `world.js` entre la poche (`tram.A.card`) et l'établi.
- `parts` : `{ back, coreBack, inlay, coreFront, front, module, chip }`, chacune avec SES matières (`setPartOpacity`).
- `A` (ancres, qui suivent l'éclaté) : `centre`, `coil` (le côté droit de la bobine), `module`, `chip`, `edge` (le milieu du bord haut).
- `update(p, time, px)`, seize fois par image, sans allocation. `p` :

| nombre | ce que tu en fais |
| --- | --- |
| `explode` | 0 assemblée → 1 éclatée le long de +z (sur l'établi : vers le haut), `CARD.explode` : les feuilles s'écartent, le module monte le plus haut, la puce reste à mi-hauteur, visible ; UN cadre vertical vu de `VIEW.exploded` |
| `see` | 0 opaque → 1 recto et cœurs de verre, la bobine et le dos du module visibles à travers |
| `coil` | 0 → 1 : la lumière veille parcourt la bobine, spire après spire, du bord vers le centre ; à 1 toute la bobine luit (doucement : ≤ 2,5) |
| `flow` | 0–1 : le courant, tirets veille qui courent le long de la bobine jusqu'au module |
| `chip` | la puce : 0,08 endormie (veilleuse) → 1 éveillée (une lumière qui a un endroit, un cœur et une petite traîne) |
| `pulse` | la commande du terminal arrive : la bobine reçoit un train d'impulsions (petites vagues de lumière qui la parcourent), 0 → 1 sa progression |
| `dip` | LA RÉPONSE : 0 → 1 la progression dans le même motif de bits que le terminal (8 à 12 bits, motif fixe, semé) — la bobine baisse net à chaque « 1 » ; jamais d'anneau émis |
| `litCoil`, `litModule`, `litChip` | la pièce que la voix nomme luit faiblement (contour veille) |

**Images à réussir** (liste fermée — poses de départ dans `world.js` → `VIEW`, à remplacer par les tiennes dans ton journal) :
1. **Dans la poche, de trois quarts, à travers toi** (`VIEW.hook`, `see` 0,6, `coil` 0,5, `chip` 1) : on reconnaît une carte bancaire (le module doré) en un tiers de seconde, la bobine verte à moitié parcourue, la puce allumée — sur 40 % de la largeur.
2. La carte entière sur son halo (`VIEW.benchWhole`) : recto, module, chants, sans légende.
3. **L'éclaté** (`VIEW.exploded`, `explode` 1) : cinq feuilles, le module en haut, la puce visible, rien entre les feuilles (« pas de pile ») ; tout sous l'en-tête.
4. **La bobine** (`VIEW.coilClose`, `coil` 0,4 puis 1) : la tête de lumière sur le bord, les spires lisibles une à une à 270 px.
5. **Le module** (`VIEW.moduleClose`, `litModule` 1, `flow` 1) : les huit plages, le courant qui y arrive.
6. **La puce** (`VIEW.chipClose`, `chip` 0,08 puis 1) : minuscule, seule sur son halo, elle s'éveille.
7. **La réponse** (`VIEW.macro` dans le tram, `coil` 1, `dip` 0,5) : la bobine qui pulse par à-coups, sans rien émettre.
8. La couverture (`cover` d'`episode.json` : `eclate$`, `el` 30, `shift` −430) : l'éclaté, la bobine et la puce allumées.

**Propre au dossier** : la contre-vérification dit « la puce est dans le module doré, pas un élément séparé au centre » et « aucun nombre de spires » ; l'image ne montre jamais la carte qui émet. La couverture est sur l'éclaté : soigne les chants et le doré.

---

## `src/terminal.js` — le terminal de l'inconnu, sa bobine, son champ, la règle

**Ce qu'il construit** (`plan.js` → `TERMINAL`, `PAIR`), repère du terminal : origine au **centre de sa bobine sans contact**, sur sa face ; la face regarde +z (le champ sort vers +z, vers la carte) ; long côté y (l'écran autour de l'origine, le clavier en dessous, −y) ; le corps derrière (−z). `world.js` le construit **deux fois** : le terminal de l'inconnu (dans le sac, puis sur l'établi) et le lecteur du passant sur le quai (`reader: true`, la chute).

- **Le terminal, plein** : un TPE portable générique, **sans marque** (≈ 7,8 × 17 × 4,6 cm), coque sombre arrondie, l'écran (`TERMINAL.screen`), douze touches grises (jamais de touches rouge / jaune / verte : trois couleurs seulement), la fente du ticket en haut. **L'écran** : 0 éteint · 1 allumé encre, le montant **masqué** (des tirets / des points qui se remplissent avec `typing`, qui défilent quand `digits` > 1) · 2 payé (veille, une coche). Idiome des afficheurs : les sept segments de `050-induction/src/model.js`.
- **Sa bobine** (`TERMINAL.coil`) : une boucle rectangulaire sous la face, autour de l'écran ; pleine, nommée au principe (`lit`). `see` passe la coque au verre et laisse la bobine pleine dedans (l'établi : « deux bobines face à face »).
- **LE CHAMP** (le phénomène du film) : des boucles de champ qui sortent de la face et y reviennent, plus des anneaux qui avancent vers +z et **meurent à `reach`** (4 cm) — on doit voir où il s'arrête. Il oscille **au ralenti** : ≈ une inversion par seconde (le sens des tirets qui courent sur les boucles s'inverse), `wave` ajoute de la phase (les actes le poussent pour « treize millions de fois par seconde » : ça s'emballe jusqu'au flou, puis se calme). Idiome : le champ de `050-induction/src/model.js` (boucles autour de l'enroulement, inversion lente) — recopie et adapte, ne l'importe pas. Couleur `tone` : 0 signal, 1 veille, tenue franche. **La commande** (`pulse`) : un train d'impulsions plus claires qui court de la face jusqu'à `gap`. **La réponse** (`dip`) : le champ et la bobine du terminal **se creusent par à-coups nets**, au niveau de SA bobine (contre-vérification), et à côté de la bobine les bits lus apparaissent un à un (une rangée de petits traits 0/1, encre, ≥ 6 px à 270 px), même motif semé que la carte. Là où le champ touche la carte (`gap` < `reach`), il s'éclaire un peu.
- **La règle** (`ruler`) : graduée de 0 (la face) à 10 cm le long de +z, à `TERMINAL.ruler.side` de la bobine (−x local : vers la caméra de `VIEW.profile` dans le tram, à gauche sur l'établi), un trait par centimètre, plus long à 5 et 10 ; **la portée marquée à 4** (veille) ; **la carte marquée à `gap`** (encre, signal quand `gap` ≤ `reach`). Lisible à 270 px dans `VIEW.profile` : les traits sont épais, pas de chiffres dessinés (les étiquettes HTML disent « 4 », « 10 », « 3 »).

**API à rendre** (exactement) : `export function buildTerminal({ reader = false } = {})` → `{ root, parts, A, update(p, time, px) }`.
- `root` : re-parenté par `world.js` (`tram.A.term`, l'établi ; le lecteur : `tram.A.reader`). `reader: true` : un lecteur à main plus simple si tu veux (même API, même champ), sans règle.
- `parts` : `{ body, screen, keys, coil, field, ruler }`, chacune avec SES matières.
- `A` : `coil` (l'origine), `screen`, `keypad`, `top`, `ruler0`, `limit` (la règle à `reach`), `card` (la règle à `gap` : **mets à jour sa position**).
- `update(p, time, px)`. `p` :

| nombre | ce que tu en fais |
| --- | --- |
| `term` | le terminal montré (0–1) |
| `see` | 0 coque pleine → 1 coque de verre, la bobine pleine dedans |
| `screen` | 0 éteint · 1 encre, montant masqué · 2 payé (veille, une coche) |
| `digits` | 0 → 1 les chiffres masqués tapés ; > 1 : ils défilent (« combien il peut te prendre ? ») |
| `typing` | 0 → 1 : quatre touches s'enfoncent l'une après l'autre (le doigt de l'inconnu est dans `tram.js`, il vise `A.keypad`) |
| `field` | le champ : boucles et anneaux (0–1) |
| `reach` | cm : où il meurt (la marque de la règle) |
| `wave` | phase ajoutée à l'oscillation lente, en cycles |
| `tone` | 0 signal → 1 veille (franc) |
| `pulse` | 0 → 1 : le train d'impulsions de la commande, de la face jusqu'à `gap` |
| `dip` | 0 → 1 : la réponse — le champ se creuse par à-coups à la bobine du terminal, les bits lus s'alignent |
| `ruler` | la règle (0–1) |
| `gap` | cm : où est la carte (la marque de la règle, l'endroit où le champ s'éclaire s'il l'atteint) |
| `lit` | la bobine du terminal nommée, contour veille faible |

**Images à réussir** (liste fermée) :
1. **Dans le sac, derrière ta carte** (`VIEW.hook`, `field` 1, `screen` 1 → 2) : le terminal lisible comme un terminal de paiement, ses anneaux signal qui traversent la carte.
2. **L'écran** (`VIEW.screen`, `gap` 10, `digits` 1,5) : le montant masqué qui défile, lisible à 270 px.
3. **Le principe** (`VIEW.pair` sur l'établi, `see` 1, `gap` 3, `wave` qui monte) : deux bobines face à face, le champ entre elles, son inversion lisible ; puis à `wave` rapide, le flou qui « s'emballe ».
4. **Le repos** (`VIEW.profile` dans le tram, `gap` 10, `ruler` 1) : le champ qui meurt à 4, la carte à 10, l'écart vide entre les deux.
5. **Zéro** (`VIEW.profile` puis `VIEW.macro`, `gap` 3) : le champ qui atteint la carte.
6. **La réponse** (`VIEW.macro`, `pulse` 1 puis `dip` 0,3 / 0,7) : les impulsions qui partent, puis les creux nets à la bobine du terminal et les bits qui s'alignent.
7. **Le lecteur du passant** (`VIEW.quay`, `reader` 1) : son champ mort bien avant la vitre.
8. **La chute** (`VIEW.macro`, `gap` 1,5, `tone` 1) : le champ veille qui ne vit que dans l'écart.

**Propre au dossier** : le champ est le seul « phénomène » du film : il doit être beau et vrai à la fois (fermé sur lui-même, plus dense près de la bobine, mort à 4 cm) ; une lueur qui clignote vite se lit comme un défaut — l'inversion est lente, l'« emballement » est un flou, pas un stroboscope.

---

## `src/tram.js` — la rame aux rayons X, les gens, le sac, le quai

**Ce qu'il construit** (`plan.js` → `TRAM`, `YOU`, `POCKET`, `STRANGER`, `BAG`, `CROWD`, `QUAY`, `PASSANT`), à l'échelle vraie, **aux rayons X** : coque de verre (`glass` + `asShell`), traits fins, pas de sol plein (une grille) ; plein dedans, seulement ce que `world.js` accroche à tes ancres (la carte, le terminal, le lecteur).

- **Un module de tram à plancher bas** (12 m) : parois, grandes vitres, plafond et ses bandeaux de lumière, deux portes doubles coulissantes sur la paroi +z (`doors`), les barres verticales et les mains courantes du plafond (verre, arêtes, les poignées), quelques sièges en bout ; **le plan de ligne au-dessus de la première porte** (`TRAM.lineMap` : une bande, sept arrêts, le repère « ici », l'arrêt suivant qui respire avec `nextStop`, le repère qui glisse avec `arrive`). Dehors, par les vitres : la rue qui défile (`run`, périodique : poteaux, façades en traits, quelques lumières), puis **le quai** côté +z quand le tram s'arrête (`quay`).
- **Les gens, de verre** (`makeFigure`) : **toi** (près de la porte, face à +x, une main sur la main courante — **jamais la main droite pendante près de la poche** : sur bouchon elle cache la carte), **l'inconnu** à ta droite (main gantée, `hands: "flat"`, plongée dans son sac, qui tape avec `typing` en visant `A.keypad` du terminal : la position du terminal est `A.term`), **18 passagers** debout serrés (`CROWD`, semé, poses variées, mains aux barres), **le passant** sur le quai (la chute) qui lève un lecteur vers la vitre (`A.reader`). Chaque passager a **une carte dans une poche**, petite, sombre, ses arêtes encre (`cards` : montrées) — « vingt poches, vingt cartes ». Aucune ne s'allume : seule la tienne (le vrai `carte.js`) luit. Les gens penchent quand le tram freine (`brake`, vers +x, sangles qui balancent) ; personne devant le sujet ni sur le trajet de la caméra.
- **Ta poche** : un contour de poche de jean, de verre, coutures en traits, autour de la carte (`pocket`), sur ta cuisse droite.
- **Le sac**, de verre (`BAG`), plaqué contre ta hanche droite ; il suit la paire : le terminal est à `POCKET + n·gap + rise`, le sac autour, sa paroi entre le terminal et toi ; `press` l'écrase contre toi (forme, l'inconnu qui s'appuie), `leave` l'emporte avec l'inconnu par la porte jusque sur le quai (le terminal suit : il est accroché à `A.term`).
- **`you`** : ton corps de verre à `you` près de 0 quand la caméra regarde à travers toi (l'accroche) : la poche et la carte restent ; à 1 de loin.

**Réutiliser** : `kit/lib/figure.js` (`makeFigure`, `reach`, `leg`, `lean`, `hold` ; idiome de foule placée : `006-defibrillateur/src/hall.js`) ; une coque de verre et ses vitres : `006/src/hall.js` ou `004-differentiel/src/room.js` ; le TGV du 021 n'est PAS repris. L'habillage (affiches, sangles, signalétique, lumières de la rue) viendra du décorateur après toi : construis le lieu, pas sa décoration.

**API à rendre** (exactement) : `export function buildTram()` → `{ group, A, update(p, time, px) }`.
- `A` (Object3D, repère du tram) : `card` (le centre de la carte dans ta poche, **orienté** : son +z local regarde −z monde, vers ta cuisse) · `term` (le centre de la bobine du terminal dans le sac, à `POCKET + n·gap + (0, rise, 0)`, **orienté** : son +z local regarde −z monde, vers la carte ; il bouge avec `gap`, `press`, `leave`) · `reader` (le lecteur dans la main du passant, sa face vers −z, la vitre) · `hip`, `head` (toi), `stranger` (sa tête), `hand` (sa main gantée), `bag` · `lineMap`, `nextStop`, `door`, `window`.
- `update(p, time, px)`. `p` :

| nombre | ce que tu en fais |
| --- | --- |
| `shell` | les rayons X de la rame (0–1) |
| `crowd`, `you`, `stranger`, `bag`, `pocket` | chacun s'efface seul (0–1) ; `you` bas = la caméra te traverse |
| `cards` | les cartes des autres, une par poche, sombres (0–1) |
| `run` | mètres parcourus : la rue défile (périodique) ; tenu, le tram est arrêté |
| `brake` | les corps penchent vers +x, les sangles balancent (0–1 ; une secousse = 0 → 1 → 0,3 en une demi-seconde) |
| `gap` | cm : la paire — le terminal (`A.term`) et le sac autour |
| `press` | 0 sac pendant · 0,5 plaqué · 1 écrasé, l'inconnu appuyé sur toi |
| `typing` | 0 → 1 : le doigt ganté tape quatre fois sur le clavier du terminal |
| `leave` | 0 → 1 : l'inconnu sort par la première porte avec son sac, jusque sur le quai |
| `doors` | les portes coulissent (0–1) |
| `quay` | le quai côté +z ; la rue ne défile plus (0–1) |
| `passant` | le passant sur le quai, son lecteur levé vers la vitre (0–1) |
| `nextStop` | l'arrêt suivant du plan de ligne qui respire (lent) |
| `arrive` | le repère du plan de ligne glisse vers l'arrêt suivant (0–1) |

**Images à réussir** (liste fermée) :
1. **Les quatre candidates de la première image** (`docs/053-actes.md` → « La première image ») sur le vrai décor : tire-les toutes, en planche AVEC l'en-tête — la (d) a mis la caméra dans un bouchon de foule : place la foule pour qu'elle ait son allée.
2. **« Tram bondé »** (`VIEW.wide`, `gap` 40 puis 10) : la rame à hauteur de hanche, les gens serrés, la rue qui défile, toi et le sac lisibles.
3. **Le sac et la main** (`VIEW.bagUp`, `typing` 0 → 1) : la main gantée dans le sac de verre, le terminal plein dedans.
4. **Le plan de ligne** (`VIEW.lineMap`, `nextStop` 1) : l'arrêt suivant qui respire, lisible à 270 px.
5. **Le profil de la paire** (`VIEW.profile`, `gap` 10 puis 3, `press` 0,5 puis 1) : la poche, le tissu, le sac, rien devant (ta main !).
6. **La secousse** (`VIEW.profile` plus large, `brake` 1) : tout le monde penche, le sac s'écrase.
7. **La rame d'en haut** (`VIEW.rame`, `cards` 1) : vingt poches, vingt cartes sombres, une seule allumée (la tienne) — elle doit se trouver en un coup d'œil.
8. **Le quai** (`VIEW.quay`, `quay` 1, `passant` 1, `reader` 1) puis **les portes** (`VIEW.door`, `doors` 1, `leave` 0 → 1) : l'inconnu descend avec son sac.

**Propre au dossier** : tout passe à hauteur de hanche et à quelques centimètres de ta poche — le décor doit tenir de près (la poche, le sac, la main gantée) autant que de loin ; rien de clair ne monte derrière l'en-tête (barres et bandeaux de plafond se fondent dans le noir avant d'y arriver : `npm run check` a échoué sur le contraste du bouchon à 5,0 et 45,4 s).
