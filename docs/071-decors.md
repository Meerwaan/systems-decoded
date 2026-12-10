# 071 · Bouilloire — les décors

Trois fichiers, trois agents en parallèle. Chacun lit « Commun aux trois » et **sa** section (`grep -n "^## " docs/071-decors.md`). Contrat : `episodes/071-bouilloire/src/plan.js` (cotes, axes, `EXPLODE`, `explodeOf`) et `src/world.js` (`FIRST`, `VIEW`, `apply`). Les bouchons gris de l'architecte construisent déjà, avec l'API définitive : on les remplace, on ne change ni les exports ni la signature d'`update`. Planches dans `.cache/planches/071/<fichier>/`.

## Commun aux trois

- **La barre : le 064** (`docs/standard-064.md`, planches `docs/standard/064-planche*.jpg`, à 270 px : on ne recule pas). Le héros est **la bouilloire, pleine et peinte** (laque blanc chaud `BODY.paint`, qui tourne au gris dans l'ombre comme le blanc de l'hélicoptère), **sous une vraie lumière qui a un endroit** : le soleil bas d'une fin d'après-midi d'hiver par **la fenêtre du mur de gauche (−x)** — c'est la clé du plateau (−x, +y, +z, blanc chaud). **Un vrai lieu** : une cuisine, plan de travail, crédence en carreaux métro, placards. **Le néon seulement pour ce qui change d'état** : le voyant de l'interrupteur (veille), le jet de vapeur qui atteint le disque (veille), le disque et la sécurité quand on les nomme (veille), le courant (veille) ; la vapeur perdue par le couvercle (`lost`, signal), la plaque et l'élément qui surchauffent (`hot`, signal). **Les rayons X seulement pour voir dedans** : le corps (`see`), la poignée et le contrôleur (`inside`), le temps d'une ou deux phrases ; puis on revient au plein.
- **Pas d'établi** : l'autopsie se fait dans la cuisine, qui recule (`room` 0,3) sans jamais devenir noire ni une grille.
- **Exactitude (contre-vérification)** : **le bec est ouvert, la vapeur en sort toujours aussi** (jamais un bec scellé, jamais « toute la vapeur passe par le conduit ») ; le disque est **dans le contrôleur au pied de la poignée, hors de l'eau** — jamais dans le socle posé sur le plan de travail ; « sous cent degrés » est le seul chiffre du disque, la sécurité est réglée « bien plus haut » (aucun chiffre, aucune graduation) ; « un bilame, ou un fusible » : on montre un bilame, sans marque ni texte. Rien n'affiche une cote. Bouilloire classique à bilame (pas d'écran, pas de réglage de température).
- **Échelle vraie** : bouilloire sans fil de 1,7 L, ≈ 25 cm sur son socle, plan de travail à 91 cm. Une seule maquette : la coupe du disque du principe (×8, `SECTION`).
- **Axes** (`plan.js`, vérifiés sur bouchons) : origine au centre du socle, sur le plan de travail ; le bec vers −x (la fenêtre), la poignée vers +x ; **az 0 regarde depuis +z** (la pièce), **az −90 depuis la fenêtre** (côté bec, au soleil), **az +90 côté poignée** ; contre-jour = az +30 … +70, bas. Le mur de gauche est à x = −120 : aucune pose n'y met la caméra.
- **L'éclaté** (`explode`) : chaque fichier déplace ses groupes avec `explodeOf(k, groupe)` et `EXPLODE` (`plan.js`) — couvercle +28, corps (cuve, poignée, conduit) +16, fond (plaque, élément, sécurité) +8, contrôleur (+8 en x, +3) ; le socle reste. Mêmes nombres partout : les pièces des trois fichiers bougent ensemble.
- `update(p, time, px)` est appelée seize fois par image : rien d'alloué, rien d'aléatoire hors `kit/lib/rng.js`, tout dépend de `time` et de `p`. Chaque pièce qui s'efface a ses matières. Code en anglais, journal en français (`docs/journal/071-<fichier>.md`).

## cuisine.js

**Neuf** (le catalogue n'a que des cuisines de verre — 009, 018, 047, 050 — qui feraient reculer la planche au 064). L'idiome du lieu plein et ensoleillé : `episodes/069-coup-de-belier/src/buanderie.js` (taches de soleil peintes, plâtre, fenêtre qui émet ; lire sa tête et ses fonctions de soleil, pas tout le fichier).

**À construire, plein et peint** (`plan.js` : `FLOOR`, `WORKTOP`, `WALL`, `LEFT`, `WINDOW`, `SUN`, `CABINETS`, `SOCKET`, `CORD`, `YOU`) :
- **Le plan de travail** : pierre ou quartz gris anthracite mat-satiné (rugosité ≈ 0,4 : le soleil y pose un reflet long et doux), chant arrondi, épaisseur 3,8. C'est le fond sombre sur lequel la bouilloire blanche se lit ; la **tache de soleil** (`SUN.worktopPatch`) passe sous et derrière elle et reçoit son ombre douce.
- **La crédence** (z = −30) : carreaux métro blanc cassé 15 × 7,5, biseautés, joints gris 0,25, de 0 à 62 ; la tache de soleil s'y pose en biais (`SUN.wallPatch`). Au-dessus, le mur peint.
- **La fenêtre** du mur de gauche (x = −120) : châssis blanc, vitre qui émet un blanc chaud (≤ 2,2), un ciel bas et doré derrière (pas de ville détaillée : le décorateur l'habillera), appui. C'est la source qu'on **voit** dans les plans en contre-jour (az +30 … +70) : sans elle, la vapeur ne s'allume pas.
- **Les placards** hauts (dessous à y 62, façades gris vert sourd mates, poignées barres) et bas (façades, plinthe), **le sol** (carrelage 45 × 45 gris chaud), **la prise** sur la crédence (`SOCKET`) et **le cordon** du socle jusqu'à elle (`CORD`).
- **Toi** (`YOU`, `kit/lib/figure.js`) : le personnage de verre, téléphone à l'oreille (un bloc plein sombre dans la main levée), qui traverse **au fond à droite** et sort par +x (`leave` 0 → 1). Jamais en gros plan, jamais devant la bouilloire.
- **`room`** : 1 la cuisine dans son soleil ; 0,3 le lieu qui recule (l'autopsie) — la fenêtre reste une lueur, la crédence se devine, jamais un noir vide. **`sun`** : la fenêtre et les taches (0 → 1).

**API** : `buildCuisine()` → `{ group, A, update(p, time, px) }` ; `p` : `room`, `sun`, `you`, `leave`, `mood`. Ancres `A` : `window`, `socket`, `you`.

**Images à réussir (liste fermée)** :
1. `POSE0` (contre-jour, az 44, el −3, d 124) : la fenêtre lumineuse derrière à gauche, la crédence qui se lit, le plan sombre avec sa tache de soleil, les placards qui ferment le haut.
2. `VIEW.sunlit` (az −38) : la cuisine derrière la bouilloire au soleil — crédence, prise et cordon, placards.
3. `VIEW.room` (`you` 1, `leave` 0,15 puis 0,8) : la cuisine entière, profonde, toi qui sors à droite sans cacher la bouilloire, la vapeur au fond près de la fenêtre.
4. `VIEW.whole` avec `room` 0,3, `sun` 0,4 : le même lieu, reculé, la bouilloire claire devant.
5. `VIEW.exploded` avec `room` 0,3 : rien du décor ne traverse les pièces éclatées (placards hauts à y 62 : le couvercle monte à ≈ 53).

**Propre au dossier** : la bouilloire est à 120 cm de la fenêtre, contre la crédence (z 0, crédence à −30) ; la vapeur monte vers le dessous des placards (y 62) : il doit être lisible quand elle s'y étale. Le soleil ne doit jamais blanchir la bouilloire : le dégradé du blanc au gris est l'image.

## bouilloire.js

**Neuf.** Le héros : une bouilloire électrique sans fil, la forme que tout le monde reconnaît en un tiers de seconde.

**À construire, plein et peint** (`plan.js` : `STAND`, `BODY`, `GAUGE`, `WATER`, `SPOUT`, `LID`, `HANDLE`, `ROCKER`) :
- **Le corps** : un tour (`BODY.profile`), laque blanc chaud (`solid` + `coat`, rugosité 0,3 : le soleil doit tourner sur son flanc du blanc au gris), le pied en anneau, un léger filet au bord. **Deux fenêtres de niveau** (`GAUGE`, de chaque côté de la poignée) en plastique fumé translucide, graduées MIN / MAX (des traits, aucun chiffre) : **l'eau et ses bouillons s'y voient sans rayons X**.
- **Le bec** (−x) : ouvert, son **filtre en grille** dans la gorge ; la vapeur en sort.
- **Le couvercle** à charnière côté poignée (`LID.hinge`), son bouton d'ouverture en haut de la poignée ; `lid` 0 fermé, 0,12 entrouvert (le bord avant soulevé d'≈ 1,3 cm), 1 grand ouvert (75°).
- **La poignée** (+x) : plastique gris anthracite satiné, l'enveloppe seulement (le conduit dedans est à controle.js) ; elle s'efface en verre avec `inside` (on doit voir le conduit à travers, le reste de la poignée garde ses arêtes).
- **L'interrupteur à bascule** et **son voyant** (`ROCKER`) au pied de la poignée, dehors : `rocker` 1 enfoncé, voyant veille ; 0 relevé, voyant éteint. Il **saute** (le levier de controle.js le pousse).
- **Le socle 360°** (`STAND`) : gris anthracite, sa broche centrale, le cordon qui part vers −z.
- **Dedans** (vu avec `see` : la laque passe en verre, `glass` + `asShell`, traits fins ; la plaque et l'eau pleines) : la **cuve**, la **plaque du fond** inox brossé (`BODY.floorY`) — elle rougit avec `hot` (0,5 sombre et chaude, 1 orange-rouge, signal, ≤ 2,5 d'émission) —, **l'eau** (`water` : surface à `WATER.y0 + water·(y1 − y0)`, un volume clair sur fond sombre, jamais un bloc bleu), **les bulles** (`boil` : 0,3 de fines perles sur la plaque, 1 un gros bouillonnement qui soulève la surface ; la bouilloire **tremble** d'≈ 0,05 cm à `boil` 1) et **la dernière goutte** (`drop` : une perle qui rétrécit sur la plaque sèche, un filet de vapeur, puis rien).
- **La vapeur dehors** (`steam`) : un panache qui sort **du bec, toujours**, et **de la fente du couvercle** quand `lid` > 0,05 (alors c'est elle qui domine) ; des volutes douces qui montent et s'élargissent jusqu'au dessous des placards, **éclairées par derrière** par la fenêtre (un cœur lumineux, une traîne qui se dissout ; jamais un cône, jamais un voile sur l'image), en mouvement dès l'image 1 ; `lost` 0 → 1 la teinte en signal (la vapeur perdue). Pas d'effet qui scintille : des traînées lentes.
- `explode` : groupes `lid`, `body`, `floor` (`EXPLODE`) ; l'eau, les bulles et la vapeur disparaissent dès `explode` > 0,02. `section` : la bouilloire entière s'efface (1 − `section`).

**API** : `buildBouilloire()` → `{ group, parts, A, update(p, time, px) }` ; `p` : `see`, `water`, `boil`, `steam`, `lost`, `lid`, `rocker`, `hot`, `drop`, `explode`, `section`, `room`, `mood`. `parts` : `stand`, `body`, `lid`, `floor`. Ancres `A` : `top`, `lid`, `lidGap`, `spout`, `gauge`, `rocker`, `led`, `plate`, `water`, `handle`, `base`.

**Images à réussir (liste fermée)** :
1. `POSE0` à 0,04 s (`FIRST`) : la bouilloire blanche sur ≈ 40 % de la largeur sous le titre, le panache du bec allumé en contre-jour, les bouillons dans la fenêtre de niveau, le voyant veille ; **éclairé ≥ 40 %** ; ça bouge à l'image 1 (vapeur, tremblement).
2. `VIEW.sunlit` (`rocker` 1 → 0) : l'interrupteur qui saute, le voyant qui s'éteint, lisibles à 270 px.
3. `VIEW.cuve` (`see` 1, `boil` 1, `water` 1) : on plonge dans la cuve, l'eau bout à gros bouillons sur la plaque nue — aucune sonde nulle part.
4. `VIEW.lid` (`lid` 0 → 0,12, puis `lost` 1) : la fente, la vapeur qui s'y engouffre et monte, rouge signal.
5. Le niveau qui baisse (`see` 1, `water` 1 → 0,45 → 0,1) puis `water` 0, `drop` 0 → 1, `hot` 0,4 → 1 : la dernière goutte, la plaque qui rougit (contre-plongée dans la cuve, `VIEW.cuve` à el −10 et d 34).
6. L'ouverture, avec controle.js : `VIEW.whole` puis `explode` 0 → 1 en 1,1 s (`power3.out`) vers `VIEW.exploded` — huit instants de `ouvre` −0,3 à +2,5 s : cascade couvercle → corps → fond → contrôleur, du vide entre les pièces, rien hors du cadre 440–1160.
7. `VIEW.sunlit` reculé (d 120), `lid` 1 : la bouilloire couvercle grand ouvert (le like).

**Propre au dossier** : à l'image 0 le couvercle est **fermé** (elle s'éteint sur « s'éteint » : couvercle mal fermé, elle ne s'éteindrait pas) ; la vapeur vient alors du bec (et d'un filet au joint du couvercle). Le rouge de la plaque est le seul rouge de la bouilloire.

## controle.js

**Neuf.** Le système qu'on autopsie : le chemin de la vapeur et ce qui coupe le courant. Idiome d'un mécanisme plein : `episodes/069-coup-de-belier/src/model.js` (tête) ; d'un flux sur un conducteur : `regles-image.md` (« un flux se dessine clair sur un conducteur sombre »).

**À construire, plein, métallique, avec reflet et ombre portée** (`plan.js` : `CONDUIT`, `DISC`, `CONTROLLER`, `ELEMENT`, `SAFETY`, `WIRES`, `SECTION`) :
- **Le conduit de vapeur** (`CONDUIT.path`) : un tube de plastique clair (Ø 0,9) depuis sa bouche dans le haut de la cuve, au-dessus du niveau MAX, à travers la paroi, le long de la colonne de la poignée, jusqu'au contrôleur ; son évent de sortie (`vent`). **Le jet** (`jet`) : une tête de vapeur veille qui descend le conduit (0 → 1), puis un filet continu qui frappe le disque ; 0,15 : des volutes qui n'arrivent pas.
- **LE DISQUE** (`DISC`, le cœur) : disque bilame à claquement Ø 1,9, bombé, acier clair, dans son logement au bout du conduit ; `disc` 0 bombé → 1 retourné **d'un coup** (le sens se lit de profil) ; il pousse **la tige**, qui fait basculer **le levier** jusqu'à l'interrupteur (`CONTROLLER.lever` → `ROCKER`), et **ouvre la paire de contacts** (`CONTROLLER.contacts`). `litDisc` : il s'allume veille (sa tranche, un halo dessous).
- **Le contrôleur** (`CONTROLLER.box`) : boîtier plastique gris au pied de la poignée, visible en verre avec `inside` ; dedans, pleins : disque, tige, levier, contacts, ressort de rappel.
- **L'élément** (`ELEMENT`) : un tube chauffant brasé en anneau sous la plaque, ses deux bornes vers le contrôleur ; `hot` : il passe du métal sombre à l'orange puis au rouge signal (≤ 2,5).
- **La sécurité** (`SAFETY`, « une deuxième pièce ») : un petit bilame dans sa coupelle, **plaqué sous la plaque**, à ≈ 7 cm du disque, avec sa propre paire de contacts en série ; `trip` 0 → 1 : il claque, ses contacts s'écartent nettement (lisible de près, `VIEW.safety`) ; il chauffe avec `hot` (la coupelle rougit à peine). `litSafety` : veille.
- **Les fils** (`WIRES`) et **le courant** (`current`) : des tirets veille larges qui courent sur des fils sombres (broche du socle → contacts → élément → sécurité → retour), au plus 1/7ᵉ de période par image ; à `current` 0 ils s'arrêtent et s'éteignent. Visibles seulement avec `inside`.
- **La coupe du principe** (`section`, `warm`, `disc`) : le disque ×8 (`SECTION.at`), **coupé en deux**, ses deux couches de deux métaux (`SECTION.layers` : le dessus, plus chaud de teinte, qui s'allonge plus ; le dessous, gris) ; elle **naît du vrai disque** (à sa place éclatée) et glisse jusqu'à `SECTION.at` en grandissant ; `warm` 0 → 1 : la couche du dessus s'allonge, le disque se bombe davantage ; `disc` 1 : il se retourne d'un coup et pousse la tige (à la même échelle, sous lui). Pleine, éclairée, sur le lieu reculé — jamais un schéma plat.
- `explode` : groupes `body` (le conduit), `floor` (élément, sécurité, fils du fond), `controller` (`EXPLODE`, `explodeOf`) ; dans l'éclaté ces pièces sont visibles même à `inside` 0.

**API** : `buildControle()` → `{ group, A, update(p, time, px) }` ; `p` : `inside`, `jet`, `disc`, `warm`, `trip`, `current`, `hot`, `rocker`, `explode`, `section`, `litDisc`, `litSafety`, `room`, `mood`. Ancres `A` : `disc`, `conduitTop`, `conduitMid`, `controller`, `contacts`, `element`, `safety`, `section`.

**Images à réussir (liste fermée)** :
1. `VIEW.conduit` (`inside` 1, `jet` 0 → 1) : le jet veille qui descend la poignée et frappe le disque ; puis `jet` 0 (le conduit vide, « aucun clac »).
2. `VIEW.disc` (`disc` 0 → 1) : le disque qui se retourne, la tige, le levier qui part vers l'interrupteur, les contacts qui s'ouvrent — et l'eau loin au-dessus (« ne touche même pas l'eau »).
3. `VIEW.heart` (`explode` 1, `litDisc` 1) : le contrôleur sorti de sous la poignée, le disque sur son halo, plus éclairé que tout le cadre.
4. `VIEW.section` (`section` 1, `warm` 0 → 0,85 → `disc` 1) : deux teintes, la courbure qui monte, le retournement.
5. `VIEW.under` (`see` 1, `inside` 1, `water` 0, `hot` 0,7 → 1, `current` 1) : l'élément qui rougit, la sécurité contre la plaque, le courant qui court.
6. `VIEW.safety` (`trip` 0 → 1, `current` 1 → 0) : le claquement, les contacts qui s'écartent, les tirets qui s'arrêtent — **le plan le plus fort du film** (point 7) se joue ici : grand, net, la plaque rouge au-dessus.
7. La chute : `VIEW.disc` reculé (`disc` 0 → 1 en petit) puis glissé jusqu'à `VIEW.safety` (`litSafety` 1).

**Propre au dossier** : deux bilames dans le même film — le disque (vapeur, dans le contrôleur, au bout du conduit) et la sécurité (sous la plaque) ne doivent jamais se confondre : forme (disque bombé Ø 1,9 contre petite pastille en coupelle Ø 1,3), place, et seul celui qu'on nomme s'allume.
