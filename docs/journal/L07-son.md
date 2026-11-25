# L07 · le son (monteur son, 15/11)

`episode.json → sfx` réécrit en entier d'après la recette du 12/11 (`docs/recette-son.md`) : plus aucun synthé de l'ancienne recette (`boom`, `click`, `suck`, `impact`, `rewind`, `drone`, `ambience`, `chapters` en `style: film` sont sortis). Restent la pièce (`space`), la musique du long (`music`, inchangée : la musique est « à décider à part ») et les synthés autorisés `hush` et `drop`. 47 éléments, **25 sons ponctuels sur 805 s, 0 à 4 par chapitre** (les 14 cartes en comptent un chacune). `npm run sfx` : crête du bed −8,3 dBFS ; `npm run script` : plus aucun avertissement « son ».

Mesuré sur `audio/bed.wav` : le bed passe ≈ 8 LU sous la voix dans l'accroche (−31,2 contre −22,9 LUFS), ≈ 7 LU sous le climax ; pendant « Alors… on l'ouvre » (26,42 → 27,62) le bed est à −∞ : blanc total.

Extrait d'écoute (accroche → « on l'ouvre » + 2 s, voix + bed à 0,8, −14 LUFS) : `.cache/L07-son/L07-son-ecoute.mp3`. Planche de contrôle (8 instants) : `.cache/L07-son/planche.jpg`.

## Table de cohérence

| Instant | Ce qui bouge à l'image | Matière | Geste | Son choisi | Pourquoi il colle |
| --- | --- | --- | --- | --- | --- |
| 0 → 26,4 (boucle) | derrière ta box, la nuit, la pièce | air d'une pièce | présence | `amb-interieur-nuit` (−22) | le lieu de la première image, le même que celui où le film revient (708,8 → 797,4 et 802,1 → fin) |
| 0 → 26,4 | l'accroche, la menace du geste qui éteint | — | tension | `amb-tension` (−21, 0,6 → 1 au défi) | le danger qui monte sous l'accroche ; s'éteint dans le blanc de « on l'ouvre » |
| 0,02 | la première image : les éclairs courent déjà dans le câble | — | signature | `sig-dossier` (main, −10) | la signature du compte. Aucun bruit du danger en cours : la lumière dans la fibre ne fait aucun bruit, et le pli (le danger) n'est pas montré avant la fin |
| 25,7 → 26,36 | coupe au noir chaud avant « Alors… » | air | aspiration | `aspiration` (offset 0,6, finit à `ouvre`−0,04) | le modèle |
| 26,40 → 27,64 | « Alors… on l'ouvre », rien ne bouge | — | silence | `hush` −90 de `ouvre` à `ouvre$`+0,02 | blanc total (mesuré : −∞) |
| 27,78 · 28,00 | l'éclaté finit de s'ouvrir, les trois couches se posent | métal (la signature) | claquement, glissement | `sig-ouverture` ×2 (main, 0,3 s puis offset 1,75, 0,4 s) | la signature, après « l'ouvre », glissement raccourci à 0,4 s pour finir avant « Ton câble » (28,41) |
| 59,5 · 108,4 · 180,4 · 217,0 · 269,0 · 308,7 · 369,9 · 409,7 · 448,0 · 467,3 · 541,7 · 583,6 · 644,7 · 708,8 | les cartes de chapitre et le « fouet » de caméra sous chacune (recette-long) | air | coupe | `whoosh-rapide` (−21, 0,76 s) à `<chapitre>`−0,9 | une coupe, pas un objet : le générique est à sa place ; il finit 0,14 s avant le premier mot du chapitre |
| 121,4 → 141,9 | à vingt mètres la lumière meurt, les impuretés | — | tension | `amb-tension` (−25) | la menace du verre d'autrefois |
| 180,4 → 448,0 | l'usine (cuve, tour, four, tour de fibrage, test) | machines | ronronnement | `amb-usine` (−23 ; 0,6 → 1 à la tour → 0,85 au test → 0,7) | le lieu ; plus fort sous la tour, la pièce maîtresse |
| 191,9 → 196,3 | le liquide bout dans sa cuve | liquide dans une cuve | bouillonnement | `046-bulles-garde` en boucle (−24) | son de sujet du 046 qui montre la même chose : des bulles qui montent dans une cuve |
| 196,9 → 239,8 · 252,3 → 259,4 | la flamme du brûleur va et vient le long de la tige | gaz qui brûle | sifflement continu | `046-flamme-pilote` en boucle (−22) | son de sujet du 046 : une flamme de gaz qui brûle ; s'arrête aux coupes où l'image l'éteint (`flame` 0 à 239,75 et 259,35) |
| 409,7 → 426,26 | le test : les roues tendent la fibre | — | tension | `amb-tension` (−22, 0,5 → 1) | le climax qui se prépare |
| 425,56 → 426,26 | « Tout l'effort se concentre sur elle » | — | silence | `drop` (pre 0,7) à `test3:claque` | le blanc juste avant la casse : le son qui suivra comptera double |
| 426,26 | **la fibre casse net** (`claque` 0 → 1 en 0,15 s, les deux bouts s'écartent) | verre | rupture sous tension | **aucun pour l'instant** → `L07-fibre-claque` (réserve) | rien dans la banque n'est un fil de verre qui casse : `verre` est une vitre qui vole en éclats, `ressort` et `045-liaisons-rompues` sont du métal |
| 461,5 → 467,3 · 480,1 → 487,1 | le câble file par la poupe du navire câblier (vu sur planche, 482,6) | câble | défilement sur une roue | `052-cable-poulie` en boucle (−24 / −23) | son de sujet du 052 : un câble qui file sur une grande roue |
| 511,1 → 518,7 | l'ancre racle le fond et accroche le câble | — | tension | `amb-tension` (−22) | la menace ; l'ancre n'a pas de son ponctuel (voir plus bas) |
| 564,2 → 573,1 | l'air comprimé pousse la tête du câble dans le fourreau (vu, 565,5), jusqu'à ce qu'elle bute | air sous pression | souffle continu | `vapeur` en boucle (−25, fondu 0,15) | même matière, même geste (un gaz sous pression qui siffle) ; il se coupe quand la tête bute (`bouche:arrête`+0,25) : le silence dit l'arrêt |
| 553,1 → 583,6 · 637,8 → 708,8 | sous ta rue, la chambre de tirage, le quartier, l'armoire | ville | rumeur | `amb-rue` (−24 ; −25, 0,5 au coupleur sur le banc) | le lieu |
| 570,2 → 575,9 · 624,1 → 631,1 · 767,0 → 775,8 | le tuyau écrasé, la soudure ratée, le pli | — | tension | `amb-tension` (−23 / −22) | les trois dernières menaces |
| ≈ 598,1 | la fibre rayée casse net dans la cliveuse | verre | rupture | **aucun pour l'instant** → `L07-fibre-claque` (réserve) | même objet, même geste que la casse du test |
| 609,2 | les moteurs de la soudeuse alignent les deux fibres (`align` 0,3 → 1 en 1 s) | petits moteurs | ronronnement bref | `servo` (−21, 1,2 s) | de petits moteurs de précision qui bougent puis s'arrêtent : c'est le son |
| 612,11 | l'arc jaillit entre les électrodes (`arc` 0 → 1 en 0,08 s, vu 612,2) | électricité | arc | `etincelle` (−15, 0,65 s) | un arc électrique qui crépite |
| 615,50 | le second arc, plus doux, les bouts fondent (`arc` 0,5, `fused` 1) | électricité | arc | `etincelle` (−19, 1,1 s, fondu 0,7) | le même arc, à moitié |
| ≈ 723,76 | le connecteur vert s'enfonce dans la prise (`plug` 0 → 1, fin à 723,76, dans le souffle entre « branche » et « Il est vert ») | plastique | enclenchement | **aucun pour l'instant** → `L07-connecteur-clic` (réserve) | `clic-mecanisme` et `verrou` sont du métal ; un connecteur, c'est un clic de plastique |
| 758,68 | fin de la chute ; la carte du dernier chapitre tombe, le nom du compte s'allume | — | coup sec | `impact-sec` (−15) à `chute$`+0,04 | « un coup sec ou rien » ; il sert aussi de carte au dernier chapitre (la carte de « du », 758,37, chevauche « savoir » : pas de whoosh) |
| 771,23 → 771,73 | la lumière arrive trop de face et s'échappe (`leak` à `kTraverse`−0,15) | lumière | fuite | `drop` (pre 0,5) | la lumière sort sans bruit : c'est le son qui se retire ; le « wow » de la fin par le silence |
| 803,46 | « …d'où vient… » : la boucle | air | signature | `sig-boucle` (offset 0,6, −10) | le modèle ; la montée s'arrête net sur le retour à la première image |

## Sons à fabriquer (réserve : 2,5 s sur 9)

Inscrits dans `episode.json → sons` avec `"reserve": true` ; le moment reste sans son en attendant.

| id | durée | à poser, une fois fait |
| --- | --- | --- |
| `L07-fibre-claque` | 1,5 s | `{ "type": "sample", "file": "L07-fibre-claque.wav", "at": "test3:claque+0.08", "gain": -10, "bus": "main" }` (la casse du test, juste après le blanc du `drop`) et `{ "type": "sample", "file": "L07-fibre-claque.wav", "at": "kNet-0.2", "gain": -18 }` (la cliveuse ; à caler à l'image près sur une planche 597,9 → 598,4) |
| `L07-connecteur-clic` | 1 s | `{ "type": "sample", "file": "L07-connecteur-clic.wav", "at": "vert:branche+0.6", "gain": -14 }` (723,76) |

Les prompts sont dans `episode.json → sons`.

## Ce qui n'est pas au niveau

- **La casse du test (le climax) est muette** tant que `L07-fibre-claque` n'est pas fait : seul le `drop` la prépare. C'est le premier son à fabriquer.
- La casse tombe **sur le mot « claque »** (426,26) parce que l'image casse sur ce mot ; décaler le son dans le souffle d'après (426,58) le mettrait 0,3 s après l'image. J'ai gardé l'image. Même chose pour les deux arcs (612,1 sur « jaillit », 615,5 sur « fondent ») : ils sont sur le bus `fx`, 7 dB sous la phrase.
- Les sons de sujet des autres films repris ici (`046-bulles-garde`, `046-flamme-pilote`, `052-cable-poulie`) servent à un deuxième film : selon la recette (§ 7), ils perdent leur `sujet` dans `kit/sons/banque.json` et deviennent communs. Je n'ai pas touché au kit : c'est à faire par celui qui m'a lancé.
- Sans son, faute d'un bruit juste : la goutte qui tombe de la tour (325) (le verre fondu ne fait presque aucun bruit, et le `drop`/`boom` « wow » de l'ancienne liste est sorti), la charrue qui ouvre le sillon (492), l'ancre qui accroche le câble (512 → 515, sur la phrase), le grappin (520), le tuyau écrasé (570), le manchon chauffé (633). Une scène sous l'eau n'a pas d'ambiance : rien dans la banque n'est le fond de la mer, la musique la porte.
- La plage (542 → 553) n'a pas d'ambiance (`amb-vent` est un vent de terre, pas une plage).
- Dans l'accroche, les coupes de c1 tombent toutes sur des mots : aucune n'a de son.
- La musique (`music`, synthétisée) reste telle quelle en attendant la décision sur la musique.
