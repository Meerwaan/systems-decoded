# L08 · le son (monteur son, 26/11)

`episode.json → sfx` réécrit en entier d'après la recette du 12/11 (`docs/recette-son.md`), sur le modèle du L07 : plus aucun synthé de l'ancienne recette (`boom`, `suck`, `click`, `impact`, `rewind`, `drone`, `chapters` en `style: film` sont sortis). Restent la pièce (`space`), la musique du long (`music`, inchangée : la musique est « à décider à part »), `hush` et `drop`. 50 éléments, **30 sons ponctuels sur 13 chapitres** (5 au plus dans un chapitre : « Étape 2 »). `npm run sfx` puis `npm run script` : aucun ⚠ « son : ».

Mesuré sur `audio/bed.wav` : le bed est à −32,6 LUFS sous l'accroche (voix −22,8), −32,1 sur tout le film (voix −23,1) ; pendant « Alors… on l'ouvre » (31,40 → 32,62) le bed est à −∞ : blanc total. Le climax (432,45 → 433,4) crête à −13,6 dBFS.

Extrait d'écoute (0 → `ouvre$` + 2 s, voix + bed à 0,8, −14 LUFS ; il n'y a pas encore de brouillon, l'extrait est mixé depuis `audio/voix.wav` et `audio/bed.wav`) : `episodes/L08-lentille-de-contact/audio/essais/L08-son-ecoute.mp3`. Planche de contrôle (8 instants : 29,9 · 30,6 · 196,8 · 251,8 · 459,85 · 462,2 · 483,4 · 519,5) : dans le dossier temporaire de la session, non gardée.

## Table de cohérence

| Instant | Ce qui bouge à l'image | Matière | Geste | Son choisi | Pourquoi il colle |
| --- | --- | --- | --- | --- | --- |
| 0 → 31,39 | l'accroche : l'œil qui respire, le moule, la goutte, le contrôle | — | tension | `amb-tension` (−23, 0,6 → 1 au défi) | la menace qui monte sous l'accroche ; s'éteint dans le blanc |
| 0,02 | la première image : l'oxygène file vers la cornée | — | signature | `sig-dossier` (main, −10) | la signature du compte. Aucun bruit du danger en cours : l'oxygène qui entre dans un œil ne fait aucun bruit |
| 23,89 → 31,39 | le défi : la caméra de contrôle, la file de lentilles, le bac de rejet (USINE) | machines | ronronnement | `amb-usine` (−27) | « avant de quitter l'usine » : le lieu, bas, sous la tension |
| 29,67 | « jetée » : le jet d'air chasse la lentille (`reject` de 29,40, `sine.inOut` 1,75 s : elle quitte visiblement la ligne vers 29,6), vue en vol à 29,9 | air comprimé | souffle bref | `L08-rejet-souffle` (−19) à `defi$`+0,02 | le vrai bruit du système qui rejette, dans le souffle juste après le mot ; le même que le climax (432,49) : l'accroche le promet, le test le paie |
| 30,69 → 31,35 | la carte « 01 On l'ouvre », la lentille finit sa chute au bac | air | aspiration | `aspiration` (offset 0,6, finit à `ouvre`−0,04) | le modèle |
| 31,39 → 32,63 | « Alors… on l'ouvre », rien ne bouge puis la coupe au banc | — | silence | `hush` −90 de `ouvre` à `ouvre$`+0,02 | blanc total (mesuré : −∞) |
| 32,77 · 32,99 | l'éclaté finit de s'ouvrir | (la signature) | claquement, glissement | `sig-ouverture` ×2 (main ; 0,3 s puis offset 1,75, 0,34 s) | la signature, après « l'ouvre » ; glissement raccourci pour finir sur « Ta lentille » (33,33) |
| 32,71 → 225,69 | l'œil, le banc, l'histoire, Wichterle chez lui | air d'une pièce | présence | `amb-interieur-nuit` (−25) | les lieux calmes du film : ton œil chez toi, le banc, la maison de Wichterle (« chez lui ») |
| 69,46 · 117,87 · 161,79 · 230,75 · 273,61 · 313,86 · 368,98 · 411,92 · 450,71 · 501,12 | les cartes de chapitre et la coupe ou le fouet de caméra sous chacune (recette-long) | air | coupe | `whoosh-rapide` (−21, fondu 0,2) à `<chapitre>`−0,9 | une coupe, pas un objet : le générique est à sa place ; il finit 0,14 s avant le premier mot. Pas sur la carte d'« On l'ouvre » (l'aspiration), ni sur celle du dernier chapitre (531,91, elle chevauche « pire » : le coup sec de la chute la porte) |
| 103,25 → 117,58 | la cornée gonfle, les vaisseaux poussent, la paupière se ferme (≈ 33 %) | — | tension | `amb-tension` (−25) | la menace du manque d'oxygène, jusqu'à la coupure pub |
| 197,75 → 216,90 · 222,60 → 225,69 | la Merkur se monte et tourne (`spin` dès 197,85), le moule tourne, les quatre lentilles sortent ; puis « une à une », un seul moule qui tourne | petits engrenages de métal | ronronnement, cliquetis | `engrenages` en boucle (bus `under`, −25) | un jeu de construction en métal qui entraîne des roues dentées : c'est ce son (`sons` → `L08-merkur` le reprend). Sous la voix il s'efface, on l'entend dans les souffles ; il s'arrête aux coupes sur les brevets (216,9) et sur la ligne d'usine (225,7) |
| 202,49 | la goutte tombe dans le moule de la Merkur (`pour`, ≈ 202,5) | liquide | goutte | `L08-goutte-dose` (−22) | la même chose que la buse de l'étape 2 : une goutte de liquide clair dans un petit moule ; posée avec l'image, sur « liquide » (bus `fx`, −7 dB sous la phrase) |
| 225,69 → 491,95 | « des milliards » : toute la ligne, puis l'usine jusqu'au blister (le banc du trio et du filet compris) | machines | ronronnement | `amb-usine` (−24 ; 1 → 0,55 au trio → 0,8 aux moules → 1 à l'étape 2 → 0,8 au test → 1 à la cadence) | le lieu ; il entre d'un coup sur « Aujourd'hui, il en faut des milliards » : la maison de Wichterle contre l'industrie |
| 249,04 → 251,04 | la presse à injecter se ferme (`press` 0 → 1 de 248,53 à 251,03) | vérin hydraulique | poussée, arrêt | `hydraulique` (−23, 2 s, fondu 0,6) | une presse à injecter se ferme sur un vérin : `sons` → `L08-presse-injection` le reprend ; il commence dans le souffle après « presse. » et s'éteint sur la coupe (250,9) |
| 278,26 | la goutte se pose dans la demi-coque (atterrissage, vu par c4) | liquide | goutte | `L08-goutte-dose` (−20) | le son du sujet fabriqué pour ça |
| 293,37 → 298,93 | « le vrai danger, c'est l'air » : la bulle prise entre les coques | — | tension | `amb-tension` (−24) | la menace, coupée net par le `drop` |
| 298,38 → 298,93 | « …et la lentille naît trouée » (`cure`, le trou) | — | silence | `drop` (pre 0,55) à `bulle$` | le « wow » par le vide ; le `boom` de l'ancienne liste est sorti |
| 301,07 | sous la cloche, l'air est pompé (`vac` 1) | air | aspiration | `aspiration` (−25, 1,2 s) | choix du chef de production à la place de `L08-moules-ferment` (raté) : l'air qu'on retire, c'est une aspiration |
| 305,86 | la coque arrière se pose sur l'avant (vu par c4) | plastique | contact | `clic-mecanisme` (−21) | choix du chef de production à la place de `L08-moules-ferment` ; **matière fausse** (un clic de métal pour deux coques de plastique), gardé bas — voir plus bas |
| 311,53 → 313,81 · 329,48 → 337,17 | « un deuxième ennemi attend… l'oxygène » ; l'oxygène bloque la réaction, un trou | — | tension | `amb-tension` (−25) | la menace de l'oxygène au moule (signal à l'image) |
| 318,67 | les lampes UV du tunnel (allumées à 317,89), la coupe sur les déclencheurs (318,9) | électricité, lumière | allumage, bourdonnement | `L08-tunnel-uv` (−22) | le son du sujet ; laissé où c4 l'a calé, dans le souffle après « ultraviolette » |
| 373,44 | on sépare les deux coques (`demold`, 372,73 →) | plastique | séparation | `pieces-glissent` (−24, 1,2 s) | choix du chef de production à la place de `L08-demoulage` (raté) ; **matière fausse** (métal) — voir plus bas |
| 380,10 | l'eau du bain recouvre les moules (`bath` 1 de `kPlonge` en 1,6 s : ≈ 380) | eau | plongeon | `L08-bain-plouf` (−20) | le son du sujet, sur l'image (vérifié dans `c5-bain-controle.js`) |
| 411,92 → 432,75 | le contrôle : la caméra, les défauts qui brillent | — | tension | `amb-tension` (−23, 0,5 → 1 à « Une bulle ? ») | le climax qui se prépare |
| 431,85 → 432,45 | « La machine ne discute pas. Rejetée. » | — | silence | `drop` (pre 0,6) à `test4$` | le blanc juste avant le rejet : le son qui suit compte double |
| 432,49 | **le jet d'air chasse la lentille** (`reject` 0 → 1 de 432,47 à 432,91) | air comprimé | souffle bref | **`L08-rejet-souffle`** (main, −14) | le vrai bruit du système qui agit : le climax |
| 459,59 | la platine chaude scelle l'opercule (`seal` de 458,22, `foil` de 458,97) | aluminium chaud, plastique | pression, grésillement | `L08-opercule-scelle` (−20) à `blister$`+0,04 | le son du sujet, dans le souffle |
| 463,21 | la porte de l'autoclave se ferme (`door` 0 → 1 de 462,03 en 1,2 s : fermée à 463,23) | acier | verrouillage | `verrou` (−19) | une porte d'acier qui se verrouille, dans le souffle entre « industrielle. » et « Vapeur » |
| 463,47 → 477,02 | la vapeur envahit l'autoclave (`steam` de 463,49) et y reste jusqu'à l'ouverture | vapeur sous pression | sifflement continu | `vapeur` en boucle (bus `under`, −22, fondu 0,3) | `sons` → `L08-autoclave` le reprend ; se coupe quand la vapeur retombe et que la porte s'ouvre (476,95) |
| ≈ 497 → 500,68 | « une peur que beaucoup ont… Et si elle passait derrière ton œil ? » | — | tension | `amb-tension` (−25) | la question avant la coupure pub |
| 491,95 → 582,56 · 587,24 → fin | ton doigt, ton œil, ta douche, chez toi | air d'une pièce | présence | `amb-interieur-nuit` (−25) | le lieu ; rien sous le rendez-vous (« l'ambiance redescend »), puis la boucle |
| 540,97 → 562,80 | l'amibe dans la goutte, plaquée contre la cornée | — | tension | `amb-tension` (−24) | la dernière menace |
| 523,63 → 532,19 | « Alors non… même le pire. » | — | creux | `hush` −10 de `coince$` à `chute$` | le vide avant et sous la chute |
| 532,23 | fin de la chute ; la carte du dernier chapitre et son fouet (532,05 → 532,65) | — | coup sec | `impact-sec` (−15) à `chute$`+0,04 | « un coup sec ou rien » ; il porte aussi la carte du dernier chapitre |
| 589,29 | « …sous lequel ton œil respire… » : la boucle, sur la première image | air | signature | `sig-boucle` (offset 0,6, −10) | le modèle |

## Les propositions des chapitres, jugées sur l'image

| Proposition | Verdict | Pourquoi |
| --- | --- | --- |
| c1 · le clignement (1,5) | sans son | un clignement ne fait aucun bruit, rien dans la banque n'est une paupière, et `sig-dossier` (3 s) sonne encore ; c'est aussi la coupe vers la cornée : un son là doublerait la signature |
| c1 · la lentille en vol (29,9) | **oui** : `L08-rejet-souffle` à 29,67 | ce qui la fait voler, c'est le jet d'air ; posé dans le souffle juste après « jetée », là où elle quitte visiblement la ligne |
| c1 · sa chute au bac (≈ 30,6) | sans son | elle n'atterrit qu'à ≈ 31,0 → 31,15 (`sine.inOut` sur 1,75 s), en pleine aspiration, 0,3 s avant « Alors… » ; une lentille souple qui tombe parmi d'autres ne fait pas de bruit, et un son ici casserait la descente vers le blanc |
| c5 · le chariot (459,85) | sans son | le scellage (459,59, 1,1 s) sonne encore ; deux objets à 0,26 s l'un de l'autre se brouillent, et la banque n'a pas de chariot sur rails (pas mis en réserve : il n'apporterait rien après l'opercule) |
| c5 · la porte de l'autoclave (462,03) | **oui** : `verrou` à 463,21 | la porte se ferme de 462,03 à 463,23 ; le verrou tombe quand elle se ferme, dans le souffle, juste avant la vapeur |
| c6 · un coup à `perce$` | sans son | à 483,4, c'est une lentille (pas le blister : note 2 du journal de c6) qui vole au bac ; le jet part à 482,43, sur « Ce blister-là », et elle se pose sur « jette » : un coup après « jette » soulignerait le punch, pas l'image. La coupe sur la ligne (483,75) est portée par `amb-usine` qui remonte à 1 sur « cadence ». Si c6 fait un jour voler le blister avec un jet dans un souffle, `L08-rejet-souffle` s'y pose |
| c6 · un coup à `derriere$` | sans son | à 519,5, la ligne du cul-de-sac est tenue, rien ne bouge : un coup ne servirait qu'à souligner « Fermé » |
| c6 · les deux fouets de carte | **501,12 : `whoosh-rapide`** ; 532,05 : `impact-sec` | la seconde carte chevauche « pire » (532,19) : le coup sec de la chute la porte, comme au L07 |
| c6 · un clic après « microscopique » | sans son | une amibe qui apparaît ne fait aucun bruit : un clic serait le « ding » sur un coup de pistolet |
| c3 · la dynamo posée (196,8), les coques posées (251,8) | sans son ponctuel | la dynamo se pose sur « de vélo » ; les engrenages (dès 197,75) portent la machine. Les coques sur la palette : un plan large où rien ne frappe |
| c1 · la lentille sèche qui casse (`crack`, 62,61 → 63,01) | sans son | la fêlure court exactement sur le mot « cassante » : un craquement doublerait le mot |

## Sons à fabriquer (réserve : 5 s sur 9)

Inscrit dans `episode.json → sons` avec `"reserve": true` ; le moment reste sans son en attendant (`amb-pluie` est une pluie dehors sur un toit : faux pour une douche).

| id | durée | à poser, une fois fait |
| --- | --- | --- |
| `L08-douche` | 5 s | `{ "type": "sample", "file": "L08-douche.wav", "loop": true, "from": "du-0.16", "to": "kPiscine+1.3", "gain": -24, "fade": 0.4, "bus": "under" }` (la douche sur ton visage, 532,65 → ≈ 540,8 : `rain` 0 à `kPiscine`−0,6 + 1,9 s) ; la même de `"rare:infection-0.5"` à `"kJamais+0.8"` (560,13 → 565,6) ; la même de `"kGardes-0.2"` à `"kRetires-0.15"`, `"gain": -26` (574,43 → 575,28 : la lentille sous les gouttes). Ce sont des boucles : le compte des ponctuels ne change pas |

Le prompt est dans `episode.json → sons`.

## Ce qui n'est pas au niveau

- **Deux sons de matière fausse**, choisis par le chef de production à la place des sons de sujet ratés (`L08-moules-ferment` muet, `L08-demoulage` à −37,9 LUFS) et que la consigne dit de ne pas reprendre : `clic-mecanisme` (305,86, un clic de montre en métal pour deux coques de plastique) et `pieces-glissent` (373,44, des pièces de métal qui glissent pour un démoulage de plastique). Gardés bas (−21, −24). Si un jour ces deux sons de sujet sont refaits, ce sont eux qui remplacent ces deux lignes.
- `aspiration` sert deux fois : avant « on l'ouvre » (la signature) et pour la pompe à vide (301,07). La matière colle (l'air qu'on retire), mais l'oreille peut associer le vide à la signature. Gardé à −25.
- Deux boucles faites d'un son qui n'est pas une boucle : `engrenages` (2,9 s) sous la Merkur et `vapeur` (3 s, un jet) dans l'autoclave ; elles peuvent battre à chaque reprise. À écouter au brouillon ; le L07 boucle de la même façon `046-bulles-garde` et `vapeur`.
- La goutte de la Merkur (202,49) et l'allumage UV (318,67, 0,8 s après `uv` 0 → 1 sur « ultraviolette ») : la première tombe sur le mot « liquide » (bus `fx`, −7 dB) pour rester sur l'image, la seconde reste où c4 l'a vue, sur la coupe.
- La file sous la caméra avance par à-coups (412,8 → 416,6) sans son : ses instants ne sont pas écrits dans le plan et tombent sous la phrase. `servo` (un petit moteur qui avance puis s'arrête) y collerait si on veut les entendre.
- Aucun son de sujet d'un autre film n'est repris : rien à changer dans `kit/sons/banque.json`.
- La musique (`music`, synthétisée) reste telle quelle en attendant la décision sur la musique.
- L'extrait est mixé sans brouillon (voix + bed à 0,8, normalisé à −14 LUFS) : la vraie balance se lira sur le `render --draft`.
