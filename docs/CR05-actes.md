# CR05 · Air Transat 236 — le plan de mise en scène

**Cinquième « Compte à rebours ».** Ni « Alors… on l'ouvre », ni éclaté, ni like. La mécanique, c'est le temps (00:52 → 06:45, en UTC) ; le cœur, c'est **le défaut** : trois défenses qui lâchent — un bulletin jamais ouvert (deux tuyaux de standards différents montés ensemble), **aucune alarme fuite** (un seul « ADV » blanc), et une procédure déséquilibre faite **de mémoire** qui ouvre le **crossfeed** et relie l'aile pleine à la fuite. Recette : `docs/recette-compte-a-rebours.md` ; DA : `docs/reconstitution.md` ; décors : `docs/CR05-decors.md` ; faits : `docs/faits/CR05-air-transat.md` § 11 et `docs/faits/CR05-contre-verification.md`.

**Exigences propres** : (1) la leçon du CR03 (« affreux ») — **le sujet remplit le cadre** dans chaque plan (avion, nacelle, tuyaux, écran, bouton, page), jamais un petit avion dans un grand ciel noir, jamais un fond plat avec une pièce au milieu ; l'avion entier se regarde **d'au-dessus** (la mer et les nuages derrière lui). (2) Exigence du 15/11 — **tout ce que dit la voix est à l'image, et chaque élément du cadre porte une étiquette simple** (`co.add({ title, anchor, x, y, align, tone })`, deux à la fois au plus, en français, un ou deux mots : « moteur gauche », « crossfeed », « tuyau carburant · nouveau modèle »).

**La voix est enregistrée** (156,0 s, 17 beats). Tout instant se lit dans le script — un repère d'`episode.json` (`cues`) ou `D.times({ nom: "beat:mot" })` — **jamais un nombre de secondes en dur** ; les secondes ci-dessous servent à te repérer. Table mot à mot : `node .cache/planches/CR05/architecte/mots.mjs`. **Pièges** : un repère attrape le début des mots et la forme dite des nombres (`t6:s'éteint` = le premier, « droit » ; le second est `trigger` = `t6:s'éteint#2`) ; `t2:carburant` vise 44,10 ; « déséquilibre » existe en t3 (58,95), t4 (62,18) et `comment` (141,44) ; `principe:Une` attrape « une vanne » (17,94 : « Une aile » est `#2`), `t3:Un` attrape « Une alarme » (« Un seul » est `#2`), `principe:Le` attrape « les » (17,46).

Six fichiers, un agent chacun, **deux à la fois** : vague 1 `acte1.js` + `acte2.js` ; vague 2 `acte2b.js` + `acte2c.js` ; vague 3 `acte3.js` + `fin.js`. Aujourd'hui des squelettes (coupes d'entrée, états, étiquettes chiffrées), à réécrire en entier. Chacun n'écrit que `st` / `shot` / `path` / `cut` / `chip` / `tl` contre `world.js` : `FIRST`, `VIEW` (provisoires : les journaux des décors `docs/journal/CR05-avion.md`, `-cockpit.md`, `-piste.md` donnent celles qui cadrent — pars d'elles), `STAGED` (`nuit`, `studio`, `toronto`, `poste`), `BENCHED`, `AT` (les points à viser), **`around(cible, d, az, el, o)`** et **`lookFrom(caméra, cible, o)`** (des poses complètes), `lit(point, taille)`, `placeOf(S)` ; ancres `world.avion.A.*`, `world.cockpit.A.*`, `world.piste.A.*`. Forme : `episodes/CR04-lac-megantic/src/acte*.js` ; outillage `kit/lib/direct.js`, `kit/lib/blocks.js` (`duelCall`, `nextFile`), `kit/lib/reconstitution.js` (`feutre`).

## L'état, en une table
Deux lieux : **`SET.CIEL`** (l'avion à l'origine, le monde vient à lui ; `site` 0 le studio — la maquette sur son sol chaud —, 1 Toronto, 2 l'Atlantique et Terceira) et **`SET.POSTE`** (le poste en diorama et, sur le sol devant lui, les deux documents). Où est l'avion : `alt` (m vrais), `ahead` (le seuil devant, 1 ≈ 120 km ; < 0 il roule), `pitch`, `bank` (+ aile gauche basse), `orbit` (le 360°). **Dans chaque plan du ciel, `ahead` bouge un peu, en ligne droite** (une mer immobile est un avion immobile). Le carburant : `fuelL`, `fuelR` en **tonnes** (plan.js `FUEL` : les heures du rapport), `xfeed` (la vanne et le bouton « ON »), `pumpsR` ; les écoulements se dessinent seuls d'après eux. `cowl` `rub` `crack` `leak` : la nacelle droite et ses deux tuyaux. `fob` : le FOB de l'écran, en tonnes. **`culprit` / `fault`** (plan.js `CULPRIT`) : 1 les deux tuyaux et la fissure · 2 le crossfeed (vanne et ligne jusqu'au moteur droit) · 3 le bulletin · 4 la note de la procédure · 5 la zone des alarmes, VIDE · 6 les réservoirs vides. **Une seule pièce rouge à la fois**, `fault` à 0 tant que la phrase ne la nomme pas. **`ok`** : ce qui marche en vert (le carburant qui va où il doit, l'éolienne, le moteur qui tourne). Détail : le commentaire de `FIRST`.

**La jauge de la page** (`#jauge`, zone haute à gauche, écrite par `world.js`, **jamais avec une étiquette**) : `jauge` 1, `jmode` 0 = le débit (`moteur` : la barre verte d'un moteur et sa marque « 2,5 » ; `fuite` : la barre rouge, ses cinq crans à chaque 2,5 — « cinq moteurs » — et la note « au plus fort, vers 05:30 ») ; `jmode` 1 = l'écart (`ecart` en t, la marque « 3,5 t » : au-delà, « alerte » en vert). **Étiquettes chiffrées** (`chip(id, null, 96, 470, de, à)`, déjà placées par les squelettes) : `chip-perdu` (t3) · `chip-mayday` (t6) · `chip-vitesse` (t7) · `chip-evac`, `chip-bord` (issue) · `chip-quatre` (comment).

## L'en-tête (monté dans `main.js` : n'y touche pas)
L'heure, **en UTC** (« UTC » écrit à côté), saute **0,24 s avant chaque étape, dans le souffle** : 06:26 (image 0, tenue pendant principe et seuil) → 00:52 (29,70) → 04:38 → 05:33 → 05:36 → 05:45 → 06:13 (77,70) → 06:23 (`mayday` 81,26) → 06:26 (`puis6` 82,56) → 06:38 (98,12) → 06:45 (`quarante` 101,66 ; elle y **reste** pendant l'issue) → « 2002 » (`todepuis`). Dessous, le temps jusqu'à la piste : T−19 min, T−5 h 53 min… T−0 à 06:45 ; il s'efface à `toissue`, revient à `toloop`. Actes : 01 L'HEURE dès l'image 0, 02 LE DÉFAUT à `toverdict`, 03 DEPUIS à `todepuis`.

## Ce que tout acte respecte
- **Chaque phrase a sa démonstration, sur le mot.** Le moteur s'éteint SUR « s'éteint », la vanne tourne SUR « l'ouvres »/« ouvres », la fissure s'ouvre SUR « fissure », « ADV » paraît SUR « message », le bouton s'allume SUR « ouvres », la ligne rougit SUR « fuite », l'éolienne sort SUR « l'éolienne », les pneus lâchent SUR « lâchent », la vanne se ferme et verdit SUR « isole ». Couleurs franches : `fault` 0 ou 1, jamais à mi-chemin plus d'une demi-seconde.
- **Un acte commence par une coupe** dont la pose est complète et dont l'état part de `{ ...FIRST, ...STAGED.<lieu>, … }` (ou `BENCHED`) : tout ce que le lieu lit est dit. Il rend la main à l'instant où le suivant coupe. L'acte 1 part de `POSE0` et `FIRST`, sans coupe. Coupes sur les repères `to…` (0,12 s avant la phrase) ou **quelques images avant** leur phrase ; **chaque coupe est un raccord** (forme, objet, mouvement), écrit dans les tables.
- **0 → 25 s : la grille de rétention.** Le sujet bouge seul dès l'image 1 (la soufflante ralentit, la lueur meurt) ; **un geste ou une coupe toutes les 2 à 3 s**, aucune plage lente de 2 s. Puis un changement toutes les 5 à 8 s au plus ; **l'horloge qui saute est la relance**. `D.path` (plan-séquence) pour les traversées : la nacelle → le réservoir (accroche), la maquette → la vanne → la maquette (principe), la vanne → la fuite (t4), la page → le bulletin (defaut) ; chaque clé change d'angle de 6 à 15°.
- **Les moments forts se voient en entier, sans coupe dessus** : la lueur qui meurt (0 → 1,6 et `trigger` 84,42 → 85,2), la fissure qui s'ouvre (45,94 → 46,8), « ADV » qui paraît (57,70 → 58,9), la vanne qui s'ouvre (63,7 → 64,3), l'éolienne qui sort (86,05 → 87,3), le rebond (105,26 → 105,9), la vanne qui se ferme (127,24 → 128,2).
- **Les mots qui frappent** (`D.punch(t.mot, 0.06)`, un par phrase au plus, jamais sur une coupe, jamais deux à moins d'une seconde, jamais à l'image 0) — les mots marqués du script : `choc` « s'éteint » 1,08 · « procédure » 10,88 · « mémoire » 39,38 · `fissure` 45,94 · « déséquilibre » 58,95 · « fuite » 68,18 · « rien » 76,58 · `trigger` « s'éteint » 84,42 · `verdict` « mémoire » 94,18 · `lachent` 107,34 · « mort » 115,42 · « fuite » 144,32 · « lâché » 149,62. `D.captionStyle({ hit: 0.25 })` une fois (acte 1).
- **Le cercle rouge** (`feutre(D, { id, anchor, … })`) : un à la fois, sur la pièce que la voix nomme. Ancres : `world.avion.A.tankL` (accroche), `.crack` (promesse, t2, t5), `.xfeed` / `.lineX` (promesse, t4, defaut), `world.cockpit.A.warn` (t3), `.note`, `.bulletin` (t1, defaut).
- **Le son** est en grille de départ (`sfx` : ambiances, signature, un clac à chaque saut de l'horloge — dans les souffles —, la vapeur sur la fissure, le disjoncteur sur la vanne, le réacteur qui s'arrête, l'impact du toucher, la boucle) ; le `monteur-son` l'écrit en entier après vous (banque `kit/sons/`, dont les six sons du sujet `CR05-*`). N'écris aucun son ; si une image en appelle un, dis-le dans ton journal avec son instant.
- **Zones** : en-tête 214–412 · zone haute 436–790 (une étiquette OU la jauge) · sujet 440–1160, plutôt à gauche du centre s'il descend sous 880 · sous-titres 1248–1488 · rien d'important sous 1600. Vérifie chaque plan AVEC l'en-tête.
- **La part du cadre** est donnée pour chaque plan (en largeur) ; **sous 40 %, refais le plan** (règle de ce film ; la seule exception : `VIEW.tour`, l'île derrière l'avion, 2 s au plus).
- **`dof`** : seules les poses qui étalent `CLOSE` (gros plans : vanne, tuyaux, écrans, bouton, documents, pneus) ; tout le reste `dof: 0`. La caméra ne traverse ni la peau de l'avion ni un écran.
- **Interdits** : aucun visage, aucune main sur une commande, **jamais une faute montrée** (ni mécanicien qui « oublie », ni pilote qui « se trompe » : le bouton s'allume seul) ; **pas de flammes en vol** ; la fuite **ne se voit pas** de la cabine (la traînée rouge est pour le spectateur seul) ; **le crossfeed ne vide pas les deux ailes** (seule la gauche se vide par la vanne ; la droite, par la fuite) ; **pas 13 t/h à 04:38** (la barre monte pendant la phrase, la note dit « vers 05:30 ») ; à l'écran **« ADV », jamais « DÉSÉQUILIBRE »** (le mot est dans l'étiquette) ; l'éolienne **ne rallume rien** ; aucun nom.
- **Un nombre de l'état ne porte jamais le nom d'une propriété de GSAP** : la liste de `FIRST` est fermée ; s'il t'en manque un, « À changer ailleurs ». **26 images lues au plus.** Journal : `docs/journal/CR05-<ton fichier>.md`. Planches dans `.cache/planches/CR05/<ton fichier>/`, jamais dans `renders/`.

## La boucle
La dernière phrase (« Comme cette nuit où… ») retombe sur la première (« Ton deuxième moteur s'éteint ») : **la voix boucle**. `fin.js` coupe à `toloop` (154,69) sur `POSE0` un peu plus loin, à l'état `FIRST` avec `engL` 0,6, et `D.loop({ at: toloop, rewindAt: rewind })` ramène la caméra sur `POSE0` et l'état sur `FIRST` (`rewind` = « nuit » 155,22) ; l'en-tête revient seul à 06:26 / T−19 min. **La dernière image est la première** : tire-les côte à côte.

---

## acte1.js — 01 L'HEURE : accroche → seuil (0 → `tot1` 29,82)

Part de `POSE0` et `FIRST` (06:26, la nacelle gauche qui s'éteint, réservoir vide), sans coupe. **C'est la zone qui retient.** Rend la main à `tot1`.

| repère | la voix | l'image · part du cadre |
| --- | --- | --- |
| 0 → `choc` 1,08 | « Ton deuxième moteur » | `POSE0` (la candidate retenue), `FIRST` : **la soufflante ralentit et la tuyère s'éteint dès l'image 1** (`engL` 0,35 → 0 jusqu'à ≈ 1,6, `power1.out`), la caméra glisse d'un rien vers l'arrière ; `ahead` bouge. Nacelle ≈ 50 % |
| `choc` 1,08 → 3,0 | « *s'éteint*. 6 h 26. » | punch `choc` ; la lueur finit de mourir ; étiquette « moteur gauche » sur `A.fanL` (1,3 → 3,1) |
| `accroche:Il` 3,20 → 5,56 | « Il n'a rien : ton Airbus est sans carburant. » | `path` le long du dessous de l'aile jusqu'à la coupe du réservoir : **vide** ; SUR « carburant » 5,16 `fault` 0,6 → 1, cercle `feutre` sur `A.tankL`, étiquette « réservoir : vide ». ≈ 60 % |
| `promesse`−0,12 5,99 → 9,30 | « Il te reste 19 minutes de plané, au-dessus de l'Atlantique. » | **coupe** (raccord : le même flanc gauche, on recule) sur l'avion entier **d'au-dessus**, deux moteurs morts, la mer et les nuages dessous (`STAGED.nuit`, `culprit` 0) ; SUR « plané » 7,48 la ligne ambre de plané se trace jusqu'à la lumière de l'île (`glide` 0 → 1) ; étiquette « Atlantique » sur la mer. Avion ≈ 90 % |
| `promesse:Vidé` 9,32 → 10,40 | « Vidé par une fuite… » | `bodycut`, `wingcut` s'ouvrent ; SUR « fuite » 9,92 la fissure de la nacelle droite rougit (`culprit` 1), cercle sur `A.crack`, étiquette « une fuite ? » |
| `promesse:ou` 10,44 → `toprincipe` | « ou ta *procédure* ? » | SUR « procédure » 10,88 la vanne de crossfeed rougit (`culprit` 2), le cercle passe sur `A.xfeed`, étiquette « ta procédure ? » ; punch ; **la question reste ouverte** |
| `toprincipe` 11,89 → 13,6 | « D'abord, comment ça marche. » | **coupe** (raccord : même vue d'au-dessus, la nuit devient le studio) sur la maquette posée au-dessus de son sol chaud (`STAGED.studio`, `alt` 120), ailes et centre ouverts, réservoirs pleins (`fuelL` `fuelR` 23,45), moteurs en marche, `ok` 1. ≈ 100 % |
| `principe:Ton` 13,62 → 16,9 | « Ton carburant est surtout dans tes ailes : chacune nourrit son moteur. » | SUR « ailes » 15,02 le carburant s'allume vert dans les deux ailes (étiquettes « aile gauche », « aile droite ») ; SUR « nourrit » 15,97 les tirets courent de chaque réservoir vers son moteur |
| `principe:Entre` 17,26 → 19,6 | « Entre les deux, une vanne : le +crossfeed+. » | `path` vers la vanne (`VIEW.vanne`), fermée ; SUR « crossfeed » 18,74 étiquette « crossfeed » (vert). ≈ 50 % |
| `principe:Une#2` 19,74 → 21,3 | « Une aile s'allège ? Tu l'ouvres, » | retour d'au-dessus ; SUR « s'allège » 19,98 l'aile droite baisse (`fuelR` 23,45 → 14) ; SUR « l'ouvres » 20,82 la vanne tourne (`xfeed` 0 → 1), les pompes droites s'arrêtent (`pumpsR` 0) |
| `principe:et` 21,38 → 23,4 | « et tes deux moteurs boivent dans l'aile lourde. » | SUR « boivent » 22,22 les tirets partent de l'aile gauche vers **les deux** moteurs, à travers la vanne ; `fuelL` baisse doucement |
| `principe:crossfeed#2`−0,12 23,50 → `toseuil` | « Le crossfeed relie tes deux ailes. » | SUR « relie » 24,26 la ligne de crossfeed s'allume en continu, d'une aile à l'autre ; la caméra s'élève d'un cran |
| `toseuil` 25,41 → 28,7 | « Chacun de tes moteurs brûle environ 2,5 tonnes de carburant par heure. » | **coupe** (raccord : on plonge du dessus sur le moteur droit) sur le cœur droit, capots levés (`VIEW.coeur`, `cowl` 1) ; SUR « brûle » 26,34 la chambre s'embrase, le filet vert y entre ; la jauge entre (`jauge` 1, `jmode` 0) et la barre monte à 2,5 SUR « 2,5 tonnes » 26,98. Moteur ≈ 70 %, sous la jauge |
| `seuil:Retiens` 28,82 → `tot1` | « Retiens ce chiffre. » | la marque « 2,5 » reste allumée ; la caméra pousse d'un rien. La jauge sort à `tot1` |

## acte2.js — t1 → t3 (`tot1` 29,82 → `tot4` 59,90)

| repère | la voix | l'image · part du cadre |
| --- | --- | --- |
| `tot1` 29,82 → 31,2 | « 0 h 52. » | **coupe** : Toronto (`STAGED.toronto`), l'A330 qui monte au-dessus des lumières (`alt` 250 → 700, `pitch` 9, `gear` 1 → 0 SUR 30,6), de trois quarts arrière ; la ville remplit le bas. Avion ≈ 70 % |
| `t1:Tu` 31,18 → 33,0 | « Tu décolles de Toronto pour Lisbonne. » | étiquettes « Toronto » (sur `A.toronto`) puis « → Lisbonne » (un point loin devant) ; tous les moteurs tournent, rien de rouge |
| `t1:Ton` 33,18 → 35,6 | « Ton moteur droit a été changé quelques jours plus tôt. » | **coupe** (raccord : la nacelle droite) sur la maquette posée sur ses roues au sol du studio (`site` 0, `alt` 0, `gear` 1), `VIEW.nacelle` ; SUR « changé » 34,26 les capots se lèvent (`cowl` 0 → 1) sur le cœur et les deux tuyaux ; étiquette « moteur droit · changé ». ≈ 70 % |
| `t1:Le` 35,74 → 38,9 | « Le bulletin qui disait comment monter ses tuyaux ne s'est pas ouvert… » | **coupe** (raccord : un tuyau → la bande du livret) sur le bulletin fermé posé au sol devant le poste (`SET.POSTE`, `bulletin` 1, `VIEW.docs` resserrée) ; étiquette « bulletin » SUR 35,86 ; SUR « pas ouvert » 38,02 la bande rouge se trace (`cross` 0 → 1, `culprit` 3). Livret ≈ 60 % |
| `t1:On` 38,98 → `tot2` | « On a fait de *mémoire*. » | **coupe** sur les deux tuyaux montés, collés (`VIEW.tuyaux`, `crack` 0, `rub` 0), sur le sol du studio ; punch « mémoire » |
| `tot2` 40,03 → 41,2 | « Vers 4 h 38, » | même cadre, **la nuit** (`STAGED.nuit`, moteurs en marche) : le flexible se met à trembler (`rub` 0 → 1) |
| `t2:un` 41,26 → 42,9 | « un tuyau hydraulique de l'ancien modèle » | étiquette « hydraulique · ancien modèle » sur `A.hydHose` SUR « hydraulique » 41,66 |
| `t2:frotte` 42,98 → 45,6 | « frotte contre ton tuyau de carburant, du nouveau modèle… » | SUR « frotte » le flexible frappe le tube ; étiquette « carburant · nouveau modèle » sur `A.fuelTube` SUR « carburant » 44,10 (la première s'efface) ; usure (`crack` 0 → 0,4) |
| `fissure` 45,94 → 46,8 | « et le *fissure*. » | SUR « fissure » la fissure en L s'ouvre (`crack` 1, `culprit` 1 `fault` 1), cercle `feutre` sur `A.crack`, punch ; une goutte (`leak` 0,15). Tuyaux ≈ 90 % |
| `t2:La` 46,86 → 49,5 | « La fuite monte jusqu'à environ 13 tonnes par heure : » | on recule : le jet grossit et traîne derrière la nacelle (`leak` → 1) ; la jauge revient (`jmode` 0, `moteur` 2,5) et la barre rouge monte à 13 (`fuite` 0 → 13, 47,4 → 49,4), avec la note « vers 05:30 ». ≈ 60 % |
| `t2:cinq` 49,66 → `tot3` | « cinq moteurs, souviens-toi. » | les cinq crans sont allumés SUR « cinq » ; la marque « 2,5 » à côté |
| `tot3` 51,10 → 52,2 | « 5 h 33. » | **coupe** sur le poste : les deux écrans (`VIEW.ecran`), FOB 12 200 (`fob` 12,2), moteurs normaux. ≈ 85 % de la hauteur |
| `t3:Tu` 52,30 → 54,3 | « Tu as déjà perdu plus de 6,5 tonnes. » | `chip-perdu` (52,64 → 54,32) ; les chiffres du FOB baissent d'un cran |
| `t3:Et` 54,46 → 55,2 | « Et ton écran ? » | on pousse sur l'écran du haut |
| `t3:Une` 55,30 → 56,9 | « Une alarme fuite, il n'en a pas. » | SUR « alarme » 55,46 la zone des alarmes, **vide**, se cerne de rouge (`culprit` 5), cercle sur `A.warn`, étiquette « alarme fuite : aucune » |
| `t3:Un#2` 57,14 → `tot4` | « Un seul message, en blanc : *déséquilibre*. » | SUR « message » 57,70 « ADV » paraît et clignote (`adv` 0 → 1), le rouge s'éteint ; étiquette « ADV · déséquilibre » SUR 58,95, punch ; glissé vers la page carburant : l'aile gauche plus pleine que la droite |

## acte2b.js — t4 → t6 (`tot4` 59,90 → `toverdict` 88,70)

| repère | la voix | l'image · part du cadre |
| --- | --- | --- |
| `tot4` 59,90 → 61,1 | « 5 h 36. » | **coupe** (raccord : on lève les yeux de l'écran) sur le panneau carburant du plafond, vu d'en dessous (`VIEW.plafond`), bouton éteint. ≈ 70 % |
| `t4:Tu` 61,18 → 63,0 | « Tu appliques la procédure déséquilibre : » | étiquette « crossfeed » sur `A.xbtn` |
| `ouvres` 63,22 → 64,1 | « tu ouvres le crossfeed, » | SUR « ouvres » le bouton s'allume « ON » (`xfeed` 0 → 0,1), les pompes droites « OFF » (`pumpsR` 0) ; **coupe** à ≈ 63,66 sur la vanne dans l'avion (nuit, `bodycut` 1) qui tourne (`xfeed` 0,1 → 1, 63,7 → 64,3) |
| `t4:et` 64,22 → 66,2 | « et ton moteur droit boit dans l'aile gauche. » | `path` qui monte jusqu'à `VIEW.fuite` : SUR « boit » 65,14 les tirets partent de l'aile gauche, traversent la vanne, filent au moteur droit ; étiquette « aile gauche ». ≈ 100 % |
| `t4:Tu#3` 66,38 → `tot5` | « Tu viens de relier tes deux ailes… à la *fuite*. » | les tirets ressortent par la fissure (`leak` 1, la traînée) ; SUR « fuite » 68,18 la ligne et la vanne rougissent (`culprit` 2), cercle sur `A.lineX`, punch. **L'aile droite ne se vide pas par la vanne** |
| `tot5` 68,78 → 70,0 | « 5 h 45. » | **coupe** : l'avion entier d'au-dessus, au-dessus des nuages, qui s'incline (`bank` 0 → 22). ≈ 90 % |
| `t5:Lisbonne` 70,06 → 72,6 | « Lisbonne est trop loin : tu te détournes vers les Açores. » | le trait « Lisbonne » pâlit ; SUR « détournes » 71,38 le trait s'infléchit à droite vers « Açores » (`route` 0 → 1) ; étiquettes |
| `t5:Ces` 72,80 → 75,1 | « Ces chiffres ? Tu crois à une panne d'affichage. » | **coupe** sur la page carburant : les chiffres du FOB défilent vers le bas (`fob` 8,7 → 8,2) ; étiquette « panne d'affichage ? » |
| `t5:On` 75,22 → `tozero` | « On regarde les ailes : *rien*. Il fait nuit. » | **coupe** dehors, côté droit (`VIEW.hublot`) : le hublot éclairé, la silhouette se penche (`look` 0 → 1) ; SUR « rien » 76,58 punch — l'aile est noire ; mais derrière la nacelle droite, la traînée rouge (`culprit` 1) **que personne ne voit**. ≈ 60 % |
| `tozero` 77,82 → 80,2 | « 6 h 13. Ton moteur droit s'éteint. » | **coupe** sur la nacelle droite de face (`VIEW.droite`) ; SUR « s'éteint » 79,58 la lueur meurt (`engR` 1 → 0, `fuelR` 0) |
| `t6:10` 80,31 → 82,2 | « 10 minutes plus tard, Mayday. » | horloge 06:23 (81,26) ; `chip-mayday` (81,40 → 82,40) ; la soufflante moulinera lentement |
| `t6:Puis` 82,30 → 85,2 | « Puis, 6 h 26 : le deuxième *s'éteint*. » | horloge 06:26 (82,56) ; **coupe** à ≈ 82,6 **exactement sur la première image** (`POSE0`, `engL` 1) ; SUR `trigger` 84,42 la lueur meurt (`engL` 1 → 0), punch |
| `t6:Sous` 85,28 → `toverdict` | « Sous ton avion, l'éolienne de secours sort : elle garde tes commandes. » | **coupe** sous le ventre (`VIEW.ventre`) : la trappe s'ouvre SUR « Sous » ; SUR « l'éolienne » 86,05 le bras descend, l'hélice tourne en vert (`rat` 0 → 1, `ok` 1), étiquette « éolienne de secours » ; « garde tes commandes ». ≈ 50 % |

## acte2c.js — 02 LE DÉFAUT : defaut → t7 (`toverdict` 88,70 → `toissue` 107,84)

| repère | la voix | l'image · part du cadre |
| --- | --- | --- |
| `toverdict` 88,70 → 89,8 | « Et ta procédure ? » | **coupe** sur la page de procédure posée au sol devant le poste (`VIEW.docs`, `page` 1) ; 02 LE DÉFAUT s'allume. Page ≈ 70 % |
| `defaut:Sa` 89,89 → 93,4 | « Sa liste prévenait : fuite possible, prends plutôt la procédure fuite. » | SUR « prévenait » 90,34 l'encadré de la note rougit (`culprit` 4), cercle sur `A.note` ; étiquettes « note : fuite possible ? » puis « → procédure fuite » |
| `defaut:Mais` 93,58 → 95,5 | « Mais tu l'as faite de *mémoire*, comme au montage. » | punch `verdict` 94,18 ; `path` de la page au bulletin juste à côté, barré de rouge (`culprit` 3, `cross` 1) SUR « montage » 94,90 ; étiquette « bulletin » |
| `defaut:Et#2` 95,66 → `tot7` | « Et ton aile gauche filait… dans la fuite. » | **coupe** sur `VIEW.fuite` (nuit) : la vanne ouverte et rouge (`culprit` 2), le carburant de l'aile gauche file par la vanne et sort par la fissure ; SUR « filait » 96,50 le niveau gauche baisse à vue (`fuelL` 7 → 5). ≈ 100 % |
| `tot7` 98,24 → 101,6 | « 6 h 38. Trop haut : tu fais un tour complet avant la piste. » | **coupe** derrière et au-dessus de l'avion (`VIEW.tour`, `ahead` 0,4, `alt` ≈ 4 000, `gear` 1, `rat` 1) : devant, l'île et sa piste qui clignote (`runway` 1) ; SUR « tour complet » 100,22 l'avion boucle (`orbit` 0 → 1, 100,2 → 101,6), la boucle se trace sur la mer ; étiquette « Lajes » |
| `quarante` 101,66 → 103,0 | « 6 h 45. » | horloge 06:45 ; **coupe** au ras de la piste (`VIEW.seuil`) : l'avion arrive (`alt` 15 → 3), les feux filent |
| `touches` 103,18 → 105,1 | « Tu arrives sur la piste à environ 200 nœuds. » | l'avion passe le seuil (`ahead` 0 → −0,05) et touche ; `chip-vitesse` (104,28 → 105,16). ≈ 80 % |
| `t7:rebondis` 105,26 → 106,0 | « Tu rebondis. » | `alt` 0 → 4 → 0 (105,26 → 105,9) |
| `t7:Roues` 106,10 → `toissue` | « Roues bloquées, tes pneus *lâchent*. » | **coupe** sur le train (`VIEW.pneus`) : roues immobiles qui glissent, fumée ; SUR « lâchent » 107,34 les pneus s'aplatissent en rouge (`tires` 0 → 1), punch |

## acte3.js — issue → depuis (`toissue` 107,84 → `tocta` 129,91)

| repère | la voix | l'image · part du cadre |
| --- | --- | --- |
| `toissue` 107,84 → 109,4 | « L'Airbus s'arrête sur la piste. » | **coupe** à hauteur de piste, de trois quarts avant (`VIEW.arret`) : l'avion glisse et s'arrête SUR « s'arrête » 108,34 (`ahead` −0,25 → −0,3, `power2.out`) ; `tires` 1, `rat` 1 ; l'horloge reste 06:45, le T− s'efface. ≈ 90 % |
| `issue:Les` 109,54 → 110,8 | « Les pompiers sont déjà là. » | les camions sont là (`trucks` 1 dès la coupe), gyrophares ambre ; étiquette « pompiers » |
| `issue:Évacuation` 110,90 → 113,3 | « Évacuation : environ 90 secondes. » | SUR « Évacuation » les toboggans se gonflent (`slides` 0 → 1) ; `chip-evac` |
| `personnes` 113,46 → `todepuis` | « 306 personnes à bord… et pas un *mort*. » | `chip-bord` ; la caméra s'élève lentement ; punch « mort » |
| `todepuis` 116,63 → 121,3 | « Depuis, un A330 peut recompter : ce qu'il a brûlé, plus ce qui reste… » | **coupe** sur les écrans (`SET.POSTE`) ; la lumière blanchit (`depuis` 0 → 1 sur 1,4 s) ; l'horloge « 2002 » ; 03 DEPUIS. ≈ 85 % |
| `depuis:contre` 121,40 → 124,9 | « contre le plein du départ. 3,5 tonnes d'écart : une +alerte+. » | la jauge entre en mode écart (`jauge` 1, `jmode` 1), la barre monte à 3,5 SUR « 3,5 tonnes » 122,74 ; SUR « alerte » 124,28 « FUEL FU/FOB DISCREPANCY » s'écrit en ambre (`caution` 1) ; étiquette « alerte » |
| `depuis:Et` 125,08 → `tocta` | « Et face à une fuite, la consigne : isole tes réservoirs. L'inverse du crossfeed. » | **coupe** sur la maquette au studio, d'au-dessus (`BENCHED` : vanne ouverte, rouge) ; SUR « isole » 127,24 la vanne se ferme et verdit (`xfeed` 1 → 0, la guérison suit `depuis`), chaque aile garde son carburant ; étiquette « crossfeed fermé » |

## fin.js — comment → boucle (`tocta` 129,91 → fin 156,0)

| repère | la voix | l'image · part du cadre |
| --- | --- | --- |
| `tocta` 129,91 → 133,0 | « Alors, vidé par la fuite… ou par ta procédure ? » | **coupe** sur l'image exacte des deux camps de la promesse (raccord avec l'acte 1 : d'au-dessus, la nuit) ; SUR « fuite » 131,08 la fissure rougit, SUR « procédure » 132,20 la vanne |
| `comment:Les` 133,11 → 133,7 | « Les deux. » | tout le chemin rougit d'un coup, de l'aile gauche à la fissure (`culprit` 2 avec `leak` 1 : une seule « pièce », le chemin) |
| `comment:Mais` 133,80 → 138,9 | « Mais crossfeed fermé, dit l'enquête, tu arrivais avec près de 4 tonnes et un moteur en marche. » | la vanne se ferme et verdit (`xfeed` 0, `ok` 1) ; l'aile gauche garde son carburant en vert (`fuelL` 3,9) ; SUR « marche » 138,12 le moteur gauche tourne (`engL` 0 → 1) ; `chip-quatre` (136,58 → 138,83) |
| `comment:Toi` 138,98 → `toabo` | « Toi, en +commentaire+ : un seul message, déséquilibre… tu ouvres le crossfeed, ou tu cherches une *fuite* ? » | **coupe** sur les écrans, « ADV » qui clignote (`adv` 1, le reste normal) ; `duelCall` (déjà posé) : « J'ouvre le crossfeed » SUR « ouvres » 142,60, « Je cherche une fuite » SUR « cherches » 143,96 ; aucune réponse ne s'allume |
| `toabo` 145,25 → `toloop` | « Abonne-toi : … tunnel du Mont-Blanc. » | `nextFile` (déjà posé) ; derrière, l'avion d'au-dessus qui plane, lent |
| `toloop` 154,69 → fin | « Comme cette nuit où… » | **coupe** sur `POSE0` un peu plus loin, `FIRST` avec `engL` 0,6 ; `D.loop` → **la dernière image est la première** |

---

## Les candidates de la première image

À tirer sur la planche de quatre, **sur les vrais décors** (avion + piste), à 06:26 : `"state": { "engL": 0.2 }` (le ralentissement en cours), le reste `FIRST`. Notées sur les six points (`docs/recette-agents.md`) : événement en cours · perspective basse · menace derrière · forme reconnue à 40 % vue d'où on ne la voit jamais · le système déjà là · bouge par son sujet dès l'image 1.

| | candidate | événement | basse | menace | forme 40 % | système | bouge | note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| (a) | « sous l'aile » `VIEW.hook` (= `POSE0`) | ✓ la soufflante ralentit, la tuyère s'éteint | ✓ contre-plongée | ½ la nacelle droite morte au-delà ; la mer hors champ | ✓ la nacelle ≈ 50 %, vue du dessous | ✓ le réservoir vide, rouge, dans l'aile ouverte | ✓ | **5/6** |
| (b) | « la soufflante » `VIEW.face` | ✓ | ✓ légèrement | ✓ la mer sous l'horizon bas | ✓ l'entrée d'air ≈ 60 %, de face en vol | ✗ le réservoir caché | ✓ les pales qui ralentissent | 5/6 |
| (c) | « la tuyère » `VIEW.tuyere` | ✓ la lueur qui meurt | ✓ | ½ | ½ une tuyère se reconnaît moins vite | ✓ | ½ la lueur seule | 4/6 |
| (d) | « plongée sur l'aile » `VIEW.ventreHook` | ✓ | ✗ plongée | ✓ l'Atlantique et les nuages sous l'aile | ✓ l'aile et la nacelle | ✓ le réservoir ouvert, grand | ½ | 4,5/6 |

Poses prêtes à coller dans un `essais.json` (`"at": 0.04`) :
```json
[
  { "at": 0.04, "label": "a sous l'aile", "state": { "engL": 0.2 }, "pose": { "tx": -300, "ty": -330, "tz": 960, "d": 3100, "az": -47, "el": -22, "fov": 34, "shift": 0, "drift": 0 } },
  { "at": 0.04, "label": "b soufflante", "state": { "engL": 0.2 }, "pose": { "tx": -360, "ty": -335, "tz": 960, "d": 3200, "az": -63, "el": -7, "fov": 30, "shift": 0, "drift": 0 } },
  { "at": 0.04, "label": "c tuyere", "state": { "engL": 0.2 }, "pose": { "tx": -250, "ty": -340, "tz": 960, "d": 3300, "az": 40, "el": -20, "fov": 34, "shift": 0, "drift": 0 } },
  { "at": 0.04, "label": "d plongee aile", "state": { "engL": 0.2 }, "pose": { "tx": -300, "ty": -360, "tz": 960, "d": 3600, "az": 25, "el": 38, "fov": 34, "shift": 0, "drift": 0 } }
]
```
Distances réglées sur bouchons : à resserrer jusqu'à ce que la nacelle tienne ses 40 à 55 % de la largeur sur le vrai décor. La retenue devient `POSE0` (`world.js`), `cover.cam` (`episode.json`) et la dernière image de `fin.js`.
