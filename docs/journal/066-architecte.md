# 066 · Pneus hiver — journal de l'architecte

2026-12-06. Contrat du dossier 066 : plan, monde, bouchons, page, repères, plans des décors et des actes. Voix enregistrée (88,5 s), rien touché dans `audio/` ni dans les beats.

## Fait

- Lu : catalogue (route, extérieurs, effets), recettes (agents, actes, décorateur « Où il entre », « Ce qu'il reçoit »), `regles-image.md`, faits 066 (§ 2–5, 10) et contre-vérification (« Ce que l'image demandera », « Reste ouvert »), les `voir` des beats, le modèle 025 (journal, `world.js`, `main.js`, une section de `025-decors.md` et de `025-actes.md`), l'API de `025/route.js`, `011/car.js`, `029/pente.js` (en-têtes), `kit/lib/ref.mjs` (syntaxe des repères : `#2`, `$`).
- **Azimut vérifié** (`kit/lib/stage.js` l. 381 : caméra en t + d·(sin az, …, cos az)) et sur planche : `az` 0 en +z (derrière une voiture), −90 en −x (flanc gauche ; flanc extérieur du pneu de l'établi), ±180 devant. Vu de face, ta voiture (voie de gauche, −x) passe à DROITE de l'image.
- `src/plan.js` (sans import) : deux repères (ROUTE : origine au bord proche du passage, voitures vers −z, position = nez en mètres avant le bord ; ÉTABLI : origine au point de contact) ; `CAR`/`HUBS` du 011 ; `ROAD` (montée de 6 % après −26 m vers la station), `CROSS`, `STOP` (0 / −19 / 0, départ 9), `WALKER`, `STATION` ; `TYRE` (r 34, l'essai : 235/50 R19), `TREAD` (66 pas × 5 rangées), `SIPE` (ouverture dessinée ≈ 10 × la vraie), `PATCH`, `EXPLODE`, `DISC`, `CALIPER`, `MARK`, `TWIN`, `SLAB`, `STRIP`, `SOLO`, `CORE`, `PAIR` ; fonctions `roadY`, `carZ`, `hubAt`, et **`bumpAt`** (les bosses de neige partagées entre `pneu.js` et `contact.js`).
- `src/world.js` : SET ROAD / BENCH ; `FIRST` fermé (54 nombres : `set`, 20 de la route, 14 du pneu, 11 de la neige et des pavés, 8 de lumière) ; `POSE0` provisoire (candidate b) ; `VIEW` (22 poses) ; `BENCHED`, `STAGED` ; `KMH` 50, `KMH_LEFT` 30. `state.roll` et `state.cut` renommés `rolled` et `cutaway` (ni pose ni fonction du directeur sous le même nom).
- Bouchons gris à l'API définitive : `route.js` (route, talus, bandes, deux voitures-boîtes de verre et huit pneus pleins à liseré, disques, taches de contact, piéton-capsule, règle, traces, cadre vide), `pneu.js` (carcasse, flancs, bande, jante, disque, étrier, cadre et pictogramme, jumeau ; `explode`), `contact.js` (plaque, bande de 25 pavés, pavé héros et lamelles, cube de gomme, paire du principe, thermomètre). `model.js` du modèle supprimé.
- `src/main.js` : en-tête = ta vitesse (signal quand tu roules et que l'autre est arrêtée, veille dès `gripMine`) + « Hiver » = la vitesse de l'autre. Actes : squelettes qui construisent.
- `index.html` : `data-labels="xl"` ajouté (dossier créé le 18/11) ; étiquettes `chip-ete`, `chip-hiver`, `chip-pieton`, `chip-dur`, `chip-souple`, `chip-tienne` ; titre barré « Tes freins » → « Ta gomme » ; duel « Le flocon » / « Rien » ; prochain dossier 067, un fait (« Toute voiture neuve doit freiner sans toi. ») ; `#film` et `#cta-field` retirés (aucune réponse tapée à la place du spectateur).
- `episode.json` : `tobench` → `ouvre-0.12` (20,92 : « Alors… » sur le pneu entier, l'éclaté sur « on ») ; repères ajoutés `arret`, `pieton`, `tocoupe`, `toroad`, `halt` (vérifiés sur la table) ; trois sons qui tombaient sur un mot remis dans les souffles (impact du `trigger` → `reponse:mordent$+0.04`, 56,12 ; impact du verdict → `chute:voiture$+0.02`, 63,92 ; `sig-boucle` → `boucle$+0.02`, 87,78) ; `cover` à `eclate:roulement` (éclaté, bande allumée, neige ; `el` 30, `shift` −520) ; une ligne de `sources` (l'essai côte à côte, le ralenti, l'ouverture des lamelles, les bosses et le thermomètre en maquette).
- `npm run check -- 066` passe (deux ✗ de contraste à 83,6 s sur les libellés des actes : le sol gris du bouchon derrière l'en-tête ; à revoir sur le vrai décor).

## Planches (2 images lues sur 25)

1. Bouchons, 8 images (les quatre candidates, `tyreRoad`, `whole`, l'éclaté, la chute) : conventions justes (flanc extérieur vers la caméra à `az` −150 sur la route comme sur l'établi : le raccord tient) ; (b) et (c) trop près (le pneu à 80 %), (a) trop loin, (d) coupe les voitures.
2. Reposées : (b) pneu ≈ 30 %, la gerbe, les bandes au loin, 45 % « éclairé » sur bouchon ; (c) le pneu vert, 55 % ; (a) voitures ≈ 15 % chacune (à rapprocher) ; `VIEW.block` et `VIEW.pair` se lisent ; `VIEW.contact` trop serré (d porté à 160).

## Décisions

- **Trois décors** : `route.js` (neuf, mais la carrosserie de verre du 011 importée deux fois, la neige à l'idiome du 029), `pneu.js` (le système, neuf), `contact.js` (l'échelle du pavé, neuf). Le 025/route n'est pas repris : une route mouillée de nuit qui défile sous une voiture fixe, alors qu'ici deux voitures avancent sur une route fixe, enneigée, au matin.
- **Le pneu de la route n'est pas celui de l'établi** : `route.js` dessine ses huit pneus ; le raccord route → établi se fait sur le cadre (`VIEW.tyreRoad` / `VIEW.whole`, même d, az, el). Plus simple que de re-parenter `pneu.js` sur une roue qui roule.
- Le repos se joue sur l'établi (la roue seule, « rien d'autre que la roue ») : le feu stop du `voir` n'y est pas ; « tu freines » = l'étrier qui serre.
- La réponse : coupe vers l'établi (`VIEW.section`, `cutaway`) pour « écrase / mord / épouse », retour sur la route sur « Trente mètres ».
- Ta voiture sur la voie de GAUCHE (le côté de la clé : son flanc est éclairé) ; c'est un essai, pas une scène de circulation (`sources`).
- Le `voir` de la promesse dit « sur dessin » : le texte dit « symbole » ; le cadre vide s'allume sur « symbole » (10,68).

## Poses provisoires (réglées sur bouchons) — à recaler par le chef de production

Toutes les poses de `VIEW` et `POSE0` sont posées sur des volumes gris. À recaler sur les journaux des décors : `POSE0` / `bands` / `otherWheel` / `map` (la planche de la première image), `mineTyre`, `scene`, `tyreRoad`, `stop`, `chute`, `climb` (`066-route.md`) ; `whole`, `exploded`, `contact`, `rolling`, `section`, `flank`, `duel` (`066-pneu.md`) ; `strip`, `block`, `core`, `pair` (`066-contact.md`). `VIEW.tyreRoad` et `VIEW.whole` doivent rester jumelles.

## Reste ouvert

- La première image : à choisir sur le vrai décor (`.cache/planches/066/architecte/essais-premiere-image.json`) ; la barre des 25 % se joue sur la neige éclairée.
- L'annonce du 067 (« depuis juillet… ») est « À FAIRE » à la contre-vérification : le fait du panneau suit la voix, rien de plus.
- « Puis se referment » (repos) n'a pas de source : l'image le montre comme le dit la voix ; à couper de l'image si Merwan veut zéro risque.

## À changer ailleurs

- `docs/catalogue-notes.json` : quand le 066 sera rendu, une fiche pour `066/route.js` (route enneigée, passage piéton, deux voitures, piéton — le 067 peut l'importer) et `066/pneu.js` (le seul pneu détaillé du compte).
- `scripts/sd.mjs` (`script`) : une option `--words` (la table mot à mot avec la fin de chaque mot) — déjà demandée au 021 et au 025 ; j'ai repris un script de scratchpad.
