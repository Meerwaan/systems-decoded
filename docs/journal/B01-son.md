# B01 · Booster de batterie — le son

Monteur son, 09/12. `episode.json → sfx` réécrit en entier : 22 éléments, **17 sons ponctuels** (≤ 18). `npm run sfx` : oreille ✓ (aigus : 3 fenêtres ; décor −20,9 dB de 0 à 10 s, −32,9 de 10 à 25 s), aucun ⚠ « son : » dans `npm run script`. Le blanc de « Alors… on l'ouvre » mesuré sur `bed.wav` : −91 dB de 18,96 à 20,08.

Extrait (voix + `bed.wav` × 0,8, mixés à la main, pas de brouillon rendu) : `episodes/B01-booster/audio/essais/B01-son-ecoute.mp3`, de 0 à 22,1 s.

## Ce que l'architecte avait posé et qui a changé

- **`B01-moteur-prend` était désynchronisé de 2 s** : posé en entier à `prend$+0.02` (64,02), le démarreur tournait jusqu'à ≈ 65,9 avant que le moteur prenne — alors que l'image le fait prendre à 63,79. Il part maintenant de 62,92 (souffle après « tourne ») avec `offset` 0,95 : le démarrage franc sous « Le moteur », le moteur qui prend à 63,82, avec le `jolt`, puis 0,8 s de fondu.
- **Le `impact-lourd` sur « prend » est sorti** : un générique sur un objet réel qu'on entend déjà.
- **Le `riser` est sorti** : la montée vers « Zéro » passe par la courbe d'`amb-tension` (0,35 → 0,9).
- **`amb-tension` sur tout le film → deux morceaux** : sous la menace (0 → « Alors »), puis du repos au climax (`repos` → `toverdict`). L'autopsie respire, les appels à l'action presque à vide.
- **`B01-demarreur-faible` dans la scène** : le claquement du solénoïde (à 2,3 s dans le fichier) tombe maintenant à 13,08, dans le souffle juste avant le « clic » de la voix, quand l'image arrête la couronne ; avant, il tombait vers 13,6, dans « Plus rien ». Dans « zéro », un seul tour laborieux (0,5 s), dans le souffle après « courant », au lieu d'après la phrase (58,15, sur la coupe vers le booster).
- **`B01-pince-borne`** : le coup de la mâchoire est à 0,5 s dans le fichier ; avec `offset` 0,3 il tombe à 16,12 (« plus », pince fermée à 15,94) et à 45,74 (la planche montre la noire qui mord l'anneau entre 45,5 et 45,9).
- **`B01-cle-contact`** joué en entier (clic + carillon) et démarré au geste : le clic avec la clé qui tourne, le carillon dans le souffle après « clé » (11,40 ; 55,20, quand le combiné s'allume à 55,06).

## La table de cohérence

| Instant | Ce qui bouge à l'image | Matière | Geste | Son choisi | Pourquoi il colle |
| --- | --- | --- | --- | --- | --- |
| 0 → 93,4 (boucle) | la rue givrée à l'aube, le capot ouvert, l'haleine qui traverse | air | souffle | `amb-vent` (bus `under`, −29, courbe : 1 au début, 0,1 dans l'autopsie, 0,7 au repos, 0 dans la cuisine, 1 à la boucle) | le froid est la menace ; c'est le seul bruit d'un matin de gel dehors |
| 0 → 18,94 ; 42,83 → 67,45 | la menace (batterie morte), puis le compte à rebours | — | nappe | `amb-tension` (−18, puis −16), courbe qui monte jusqu'à `trigger` et retombe sur « referme » | règle 3 : la menace dense et grave ; ce n'est pas un objet |
| 0,02 | première image : la batterie morte, la pince rouge sur le + | — | signature | `sig-dossier` (`main`, −8) | la signature du compte, avant le premier mot (0,26) |
| 10,80 → 11,40 | la clé tourne dans le contact (10,9 → 11,2), le tableau s'éveille | métal, plastique | rotation, clic + carillon | `B01-cle-contact` (−24) | le son fabriqué pour ce geste ; carillon dans le souffle |
| 11,58 → 13,28 | le démarreur aux rayons X : la couronne traîne puis s'arrête net | métal, électricité | rotation laborieuse, claquement du solénoïde | `B01-demarreur-faible` (`offset` 0,8, −22, `fx`) | le vrai bruit d'un démarreur sur une batterie à plat ; le clic à 13,08, juste avant le « clic » dit |
| 16,12 | la pince rouge mord la borne + | cuivre, plomb | morsure à ressort | `B01-pince-borne` (`offset` 0,3, −14) | le son fabriqué pour cette pince |
| 18,24 → 18,90 | la pince noire suspendue, le booster immobile | — | souffle aspiré | `aspiration` (−20) | règle 4 : on mène au blanc |
| 18,94 → 20,10 | « Alors… on l'ouvre » | — | **blanc total** | `hush` −90 | règle 4 |
| 20,24 ; 20,46 | l'éclaté : les pièces se séparent en cascade | — | claquement, glissement | `sig-ouverture` (deux temps, `main`) | la signature, comme dans le modèle (le glissement raccourci à 0,45 s : il frôlait « Sur ») |
| 45,74 | la pince noire mord l'anneau de masse | acier | morsure à ressort | `B01-pince-borne` (−16) | même objet, même son |
| 48,23 | pinces à l'envers : la LED rouge du boîtier s'allume | plastique, électronique | bip d'alerte | `B01-alarme-pince` (0,55 s, un bip, −22) | le son fabriqué pour ce boîtier |
| 52,23 | la porte (l'interrupteur) s'ouvre, les pinces passent au vert | électronique | commutation | `060-contact-sec` (−14) | un tout petit clic de relais dans un boîtier plastique : la commutation la plus discrète de la banque (le vrai interrupteur, électronique, ne fait aucun bruit ; on ne met pas un contacteur) |
| 53,60 | coupe sur la clé ; l'horloge de l'en-tête bat « Zéro » | — | coup | `impact-lourd` (`main`, 0,35 s, −17) | la bascule menace → réponse ; coupe et chrono, pas un objet ; coupé court pour ne pas traîner sous « Zéro » |
| 54,60 → 55,20 | la clé tourne (54,52 → 55,0), le combiné s'allume (55,06) | métal, plastique | clic + carillon | `B01-cle-contact` (−24) | même geste, même son ; le carillon tombe quand le tableau s'allume |
| 56,87 | le démarreur aux rayons X qui se traîne | métal | un tour laborieux | `B01-demarreur-faible` (`offset` 1,05, 0,5 s, −22) | le même démarreur qui ne suit pas, dans le souffle |
| 62,92 → 64,9 | le démarreur s'emballe, puis le recul : le moteur prend, la vapeur roule (`trigger` 63,79) | métal, moteur | démarrage franc, le moteur prend | `B01-moteur-prend` (`offset` 0,95, 2 s, fondu 0,8, −17, `fx`) | le climax : le vrai bruit du système qui agit ; le moteur prend à 63,82 avec l'image, puis s'efface sous « La porte » |
| 65,39 | la porte se referme (65,04 → 65,20) | électronique | commutation | `060-contact-sec` (−14) | même porte, même son qu'à l'ouverture |
| 68,58 | « Recharge » barré | — | coup sec | `impact-sec` (0,45 s, −20) | règle 3 : la chute, un seul coup ; le vide avant (66,88 → 67,57, ambiances à 0,45) |
| 93,68 | retour sur la première image | — | signature | `sig-boucle` (`offset` 0,6) | la boucle, comme dans le modèle |

Laissés sans son, exprès : la boîte soulevée (3,5), le filet rouge qui cale (6,9 → 7,4), le combiné qui s'éteint sur « Plus rien » (le silence après le clic compte), la LED verte et les cellules qui s'allument (lumière, pas de bruit), le chiffre géant, le voltmètre qui plonge, le flot de courant (aucun son vrai : un 12 V ne grésille pas), la flèche qui bute, le coffre, les CTA.

## Sons à fabriquer

Aucun pour B01 : la réserve n'a pas été touchée (au-delà de `B01-cle-contact`, déjà fait, 0,84 s).

**Le clac de la bouilloire** (annonce du prochain dossier, `ksnap` juste après « bout », 91,40 → 91,80) n'a pas de son juste dans la banque. Il n'est pas à fabriquer ici : **`071-clac` est déjà au devis du 071** (`episodes/071-bouilloire/episode.json → sons`). Quand il est fait, le poser en 18ᵉ son :
`{ "type": "sample", "file": "071-clac.wav", "at": "abo:bout$+0.02", "gain": -18, "bus": "fx" }` — dans le souffle de 0,16 s après « bout ». En attendant, ce moment reste sans son.

## Ce qui n'est pas au niveau

- **L'extrait est un mixage à la main** (voix + `bed.wav` × `bedVolume`, sans la chaîne du rendu ni le master) : l'équilibre exact s'écoute sur le brouillon.
- **Les aigus restent à −9,5 dB de la voix à 11,4 s** (le carillon de la clé, dans un souffle court) et à −6,3 dB à 20,8 s (le glissement de la signature, réglage du modèle). ✓ à l'outil (3 fenêtres), mais ce sont les deux premiers à baisser si Merwan entend quelque chose.
- **« masse » : le coup de la pince tombe à la jonction « masse / métallique »** (45,74, 0,04 s de blanc) : l'image le veut là ; il est sur `fx`, −7 dB sous la phrase.
- **Le moteur qui prend recouvre « prend »** (63,82 contre 63,84) : la synchro avec l'image d'abord ; il est sur `fx` et à ≈ −24 dB de la voix en moyenne.
- `060-contact-sec` est un relais de compteur, pas un MOSFET : c'est un accord, pas un bruit vrai (l'interrupteur réel est muet). S'il gêne à l'écoute, la porte reste sans son.
