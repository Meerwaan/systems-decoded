# 065 · Portique antivol — journal de l'architecte

2026-12-04. Contrat 3D du dossier 065 (le portique antivol et l'étiquette acousto-magnétique, la sortie d'un supermarché un soir de décembre). Voix enregistrée (94,9 s) : rien touché dans `audio/`, ni `beats`, ni `hookTitle`, ni `sons`.

## Fait
- Lu : catalogue (lieux publics, kit, recommandations : aucun magasin, caisse, sac ni portique), recettes (agents, actes, décorateur « Où il entre / Ce qu'il reçoit »), règles d'image, faits 065 et contre-vérification (« À ne pas dire », reste ouvert), `voir` des beats ; modèle : journal, décors et actes du 025 (têtes) ; idiome récent : `063/src/world.js`, `main.js`, `index.html`, tête de `docs/063-actes.md`. Azimut vérifié dans `kit/lib/stage.js` (caméra = t + d·(sin az·cos el, sin el, cos az·cos el)) et sur planche.
- `src/plan.js` (sans import) : origine au milieu du passage, au sol ; −z vers la porte ; borne gauche (−x) = émettrice, droite = réceptrice ; passage 120 cm (illustratif) ; magasin, porte, nuit, lumière de sortie, quatre caisses, plateau de désactivation, file, vigile, toi, sac (main gauche, côté clé), boîte, étiquette à sa vraie taille (45 × 10 mm), lamelle 38 × 6 mm, bande 32 × 7 mm, éclaté en couches, diapason, `FACTS.hz` 58 000.
- **Deux décors** (la consigne) : `magasin.js` (le lieu, toi, le sac, la boîte, la caisse et son plateau) et `portique.js` (le système : `buildPortique`, `buildTag`, `buildFork`). Pas de `model.js` (supprimé, comme 061-063). Bouchons en volumes gris, API définitive, tout construit.
- `src/world.js` : `FIRST` fermé (39 nombres, aucun nom de propriété GSAP) ; `VIEW` (19 poses) ; `BENCHED`, `STAGED` ; l'étiquette re-parentée entre le dessous de la boîte (scène, face en bas, long côté le long de la boîte) et le banc (à plat, coque en haut) ; l'écho part de la position monde de la lamelle (`from`, calculée chaque image) ; l'étiquette de l'autre magasin dans la poche du sac (`stray`).
- `src/main.js` : en-tête = horloge de l'histoire (temps réel de l'image 0 au banc, T+0 = « sonne » ; arrêtée sur le banc ; ramenée à T−2,0 sur « Tu passes », ralentie jusqu'au second « sonne », tenue) ; second compteur « Lamelle » : « 58 000/s » si `vib` ≥ 0,1, « muette », « sourde » si `bias` < 0,5 (US7626502 [P]).
- Actes : cinq squelettes qui construisent et tiennent les coutures (`acte1`, `acte2`, `acte2b`, `acte3`, `fin`), importés par `main.js`. Coupe en deux de l'autopsie comme au 063 (l'éclaté / le principe et le repos).
- `index.html` : `data-labels="xl"`, `.chip--live { opacity: 0 }` (sans elle, `check` voyait toutes les étiquettes l'une sur l'autre), 19 étiquettes d'un ou deux mots, titre barré (« À la caisse, ta lamelle » : « Elle part » → « Sourde »), duel (« Je m'arrête » / « Je continue »), prochain dossier 066 avec un fait (la voix le dit), `#cta-field` retiré (le duel le remplace ; il restait visible et chevauchait tout).
- `episode.json` : 68 repères vérifiés mot à mot sur la table (scratchpad `065/words.mjs`) ; `tobench` passé de `ouvre:on-0.14` à `ouvre-0.12` (« Alors… on l'ouvre » entier dans le plan du banc) ; `cover` (éclaté sur le banc, el 30, `state` lamelle allumée) ; `sfx` : 18 sons ponctuels, chacun dans un souffle mesuré (l'alarme du portique en trois morceaux de 0,36 à 0,62 s dans les blancs après « sonne », après « payé », après le second « sonne » ; le diapason après « répondu », « chante », « vibre » ; le sac, les pas du vigile, la caisse) ; l'ambiance du magasin en boucle sur `fx` ; quatre lignes de `sources` sur ce que l'image reconstitue.
- `npm run check -- 065` passe (0 erreur).

## Planches (24 images lues sur 25), `.cache/planches/065/architecte/`
1. `p1` : conventions justes (borne émettrice à gauche vue de l'intérieur, la file derrière toi vue de la porte, l'éclaté en couches tient dans le cadre vertical). L'étiquette sous la boîte vue d'en bas est **noire** (rien ne l'éclaire par dessous) : écrit dans `docs/065-decors.md`.
2. `p2` : candidates reposées avec `walk` 110 (le sac franchit la ligne sur « passe ») ; A 29 %, fenêtre du sac 44 %, face et porte à contre-jour (10 %).
3. `p3` : les quatre candidates finales + banc (`benchTag` se lit, l'étiquette en diagonale ; `principe` trop serré : élargi à d 30, ty 3,6 ; la chute à la caisse se monte).

## Décisions
- La borne qui appelle est à GAUCHE (−x) : vue de l'intérieur, l'anneau va de gauche à droite comme la lecture ; la clé vient du même côté.
- Le sac est **plein et clair** malgré la règle des rayons X : c'est le sujet de la première image et la barre des 25 % l'exige ; tout le reste du lieu est en verre.
- Couleur de l'appel : ink (une question, pas encore un verdict) ; l'écho et la lamelle veille ; l'alarme signal.
- Un seul chiffre géant (58 000) : le script n'en dit pas d'autre du sujet.
- `blame` ajouté pour le `voir` « liserée de rouge ».

## À changer ailleurs
- **Poses provisoires (réglées sur bouchons)** : `POSE0` et toutes les `VIEW` (surtout `tagBag`, `bagDive`, `faceIn`, `emitClose`, `recvClose`, `till`, `tillTag`, `principe`) — à recaler sur les poses des journaux `065-magasin.md` et `065-portique.md`. `FIRST.walk` 110 et `peek` 0,65 se tiennent avec `POSE0`.
- Décorateur (`habillage.js`, sur `magasin.js` seulement) : décembre — guirlandes lumineuses au plafond de la sortie, un sapin de verre dans un coin, présentoirs de fin de caisse, chariots et paniers près de l'entrée, vitrine et rue de nuit derrière les portes, buée ; **rien dans le passage entre les bornes ni devant le sac**, rien de clair dans la zone haute derrière le titre, aucune enseigne.
- `npm run sfx -- 065` à lancer après le monteur son (« oreille ») : les trois morceaux d'alarme sont dans des blancs, mais leur niveau (−12 à −15) se juge à l'oreille ; une sirène sous la voix est interdite (règle 6).
- Le script `words.mjs` (mots minutés d'un dossier) devrait entrer dans `scripts/sd.mjs` (`script --words`) — demandé déjà au 021 et au 025.
