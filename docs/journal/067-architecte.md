# 067 · Freinage d'urgence — journal de l'architecte

2026-12-07. Contrat du dossier 067 sur la voix neuve (accroche en énigme, 89,6 s). Rien touché dans `audio/`, ni aux beats, ni au `hookTitle`.

## Fait

- Lu : catalogue (route et véhicules, personnages, recommandations), `standard-064.md` et ses deux planches, recettes (agents, actes, décorateur « Où il entre » / « Ce qu'il reçoit »), faits et contre-vérification 067 (« à ne pas dire », phrase par phrase, reste ouvert), les `voir` des beats ; modèle : le 066 (journal d'architecte, `world.js`, `main.js`, têtes de `route.js`, `lieu.js`) plutôt que le 025, parce qu'il est le plus proche (voiture, rue, piéton) et le plus récent. Instants : `gen/episode.data.js` (mot à mot, script de scratchpad).
- **Azimut vérifié** (`kit/lib/stage.js` l. 381) et sur planche : az 0 derrière ta voiture (+z), −90 son flanc gauche, ±180 devant elle, face au soleil.
- `src/plan.js` (sans import) : UN repère, la rue (origine sur l'axe de ta voie, sur la ligne que traverse le piéton ; `drive` = mètres du nez avant la ligne) ; `CAR`/`HUBS` = ceux du 011 (la peau du 011 peut servir d'idiome) ; `SCREEN`, `DIVE`, `LAMPS` ; le système (`RADAR`, `EYE`, `ECU`, `HYDRO`, `CALIPER`, `EXPLODE`) ; `DRIVER`, `PEDALS`, `DASH` ; la rue (`STREET`, `PARKED` : P1 grande / P2 petite autour de l'intervalle, + cinq autres), `GAP`, `KID` (1,15 m), `BALL`, `BAG` ; `STORY` (50 km/h, décision à 18,5 m, arrêt à 3 m, bande 19,3 m), `TTC_DECIDE` = 1,3 s ; `SUN` (az −22, el 6) ; `BAND`, `LEARNED`.
- `src/world.js` : un seul décor (pas d'établi : la voiture s'ouvre dans la rue, sur le halo de l'asphalte — point 3 du 064) ; `FIRST` fermé (51 nombres) ; `POSE0` provisoire (a) ; `VIEW` (23 poses, construites par `aim(cible, caméra)` et `onCar()`, exportés pour les actes) ; `STAGED`, `HOME` ; `LOOK` `{ dof: 8, air: 0, finish: 1 }`, `CLOSE` sur les seuls gros plans.
- Bouchons à l'API définitive : `rue.js` (sol, marquage, bordures, trottoirs, façades-boîtes, ciel, soleil, piéton-capsule qui court, ballon, sac), `voiture.js` (héros et garées, plongée, roues, freins, feux, rayons X, conducteur, pédales, écran, voyant, gerbe, éclaté), `systeme.js` (radar, caméra, calculateur, bloc, fils, éventail, cône, trace, cadres, bande, distance, formes apprises). `model.js` du modèle supprimé.
- `src/main.js` : l'horloge = le temps avant le choc (`ttc`, « —,— s » sans cible, gelé à 1,3 s), le second compteur = « Vitesse » (`kmh`). Actes : squelettes qui construisent, **cinq fichiers** (`acte1`, `acte2`, `acte2b`, `acte3`, `fin`) : l'autopsie (ouvre → tozero, 27 s, deux lieux de caméra : l'éclaté puis la rue vue de haut) coupée en deux pour que l'étape ne dure pas ce que dure son agent le plus lent.
- `index.html` : 14 étiquettes XL cachées, titre barré « Elle voit » → « Elle calcule » (kicker « Son secret » : jamais « ENFANT » à l'écran), duel « Activée » / « Coupée », prochain dossier 068 et son fait, `#film` et `#cta-field` retirés.
- `episode.json` : repères `trouve`, `dehors`, `alert`, `halt` ajoutés, `tobench` retiré (pas d'établi), tous vérifiés sur la table ; trois sons qui tombaient sur un mot remis dans les souffles (`trigger` → `reponse:serrent$+0.03`, `verdict` → `chute:enfant$+0.03`, `rewind` → `boucle$+0.02`), un impact ajouté à l'arrêt (`reponse$+0.04`) ; `cover` à `eclate:calculateur` (l'éclaté dans la rue, `el` 30) ; une ligne de `sources` (la rue, la silhouette, l'en-tête « T− » = distance ÷ vitesse, notre calcul).
- `npm run check -- 067` passe (deux ✗ de contraste à 44,8 s sur les libellés des actes : le gris du bouchon derrière l'en-tête ; à revoir sur le vrai décor).

## Planches (5 images lues sur 25, dont les deux du 064)

1. Bouchons, 8 vues : conventions justes ; (a) et (b) blanches — la caméra était DANS la voiture garée P2 (corrigé : caméra dans l'intervalle, x 195) ; `front`, `exploded`, `top`, `camView` se lisent.
2. Candidates + gros plans : (a) et (b) blanchies par le disque du soleil (k 2,4 → 1,0 dans le bouchon ; c'est à `rue.js` d'en faire un halo) ; (b) le piéton trop au centre (état corrigé : `kidX` 30, `kidZ` −60) ; (d) la voiture hors cadre (recadrée, non revue) ; `radar` : le radar est dans le bouclier du bouchon (l'éclaté le sort) ; `dash` se lit.
3. Candidates reposées : (c) la plus sûre (92 % éclairé sur bouchon, la voiture pleine de face) ; (a) la plus forte.

## Décisions

- **Héros neuf** : aucune voiture pleine et peinte n'existe au catalogue (011 est en verre) ; le 064 exige un héros plein et peint. `voiture.js` reprend les cotes et l'idiome de peau du 011, peinte. Les voitures garées sont le même fichier (`role: "parked"`) : un seul agent pour la carrosserie.
- **Pas de 066/route** (neige, montagne, voitures en verre) ni de 014/025 (nuit, la route défile) : une rue de ville fixe, soleil bas après la pluie, contre-jour face à la voiture. Idiomes repris : le shader mouillé de 014, le dôme et le halo de 066/064.
- Le piéton est une silhouette pleine en ciré signal (peinture, pas néon), capuche, sans visage : il dit « piéton », pas « enfant ».
- Le `voir` de la promesse (« les deux formes liserées de rouge ») n'est pas tenu : pas de cadre avant que la caméra classe ; le rouge reste à la menace. Le `voir` du repos (« le compteur glisse de 20 à 60 ») : 20 → 50 (60 n'est plus dit). Le `voir` du principe (le temps qui « décompte ») : c'est l'horloge de l'en-tête.

## Poses provisoires (réglées sur bouchons) — à recaler par le chef de production

Toutes : `POSE0`/`gapLow`, `kidBack`, `profile`, `plunge`, `fleet`, `shapes`, `bonnet`, `cabin`, `front`, `exploded`, `radar`, `eye`, `ecu`, `brakes`, `top`, `chase`, `pedal`, `camView`, `dash`, `wideLow`, `sky`, et `cover.cam`. Vues sur bouchon : les quatre candidates, `front`, `exploded`, `top`, `camView`, `radar`, `eye`, `ecu`, `dash`. Jamais vues : `fleet`, `shapes`, `bonnet`, `cabin`, `brakes`, `chase`, `pedal`, `wideLow`, `sky`, (d). À recaler sur `067-rue.md` (gapLow, kidBack, fleet, shapes, bonnet, top, camView, wideLow, sky), `067-voiture.md` (profile, front, exploded, cabin, pedal, brakes, dash), `067-systeme.md` (radar, eye, ecu).

## Reste ouvert

- La première image : à tirer sur le vrai décor habillé (`.cache/planches/067/architecte/essais-premiere-image.json`) à côté du 064 ; le halo du soleil ne doit pas blanchir (a).
- La boucle : « En bas, sous la pluie… » n'est pas la queue de l'annonce du Rafale (contre-vérification) : question de montage, l'image redescend du ciel vers la rue.
- Cinq agents d'actes pour un plafond de quatre à la fois : `fin.js` peut partir avec le deuxième lot.

## À changer ailleurs

- `scripts/sd.mjs` (`script`) : une option `--words` (la table mot à mot) — demandée au 021, au 025, au 066 ; j'ai relu `gen/episode.data.js` par un script de scratchpad.
- `docs/catalogue-notes.json` : quand le 067 sera rendu, une fiche pour `067/voiture.js` (LA voiture pleine et peinte du compte, avec ses voitures garées) et `067/rue.js` (rue de ville mouillée, soleil bas, piéton plein) — à faire monter dans le kit si un second dossier les reprend.
