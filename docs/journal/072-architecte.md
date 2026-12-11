# 072 · Feu rouge — journal de l'architecte

2026-12-10. Contrat du dossier 072 : plan, monde, bouchons, page, repères, plans des décors et des actes.

## Fait
- Lu : catalogue (têtes), recettes (agents, actes, décorateur, `regles-image`, `standard-064`), faits 072 et contre-vérification (« À ne pas dire »), `episode.json` (beats, `voir`), journal de l'architecte du 025, `world.js` / `main.js` / têtes de `voiture.js` et `rue.js` du 067 (le modèle le plus proche : une rue réelle, une voiture peinte, opérée sur place).
- `src/` n'existait pas : recopié de `kit/template/src` (mêmes remplacements que `npm run new`), `model.js` retiré.
- **Voix** : `gen/episode.data.js` était antérieur à la reprise `comment~3` (picks du 09/12 18:03) ; `npm run build -- 072` l'a régénéré. Les instants de ce dossier sont ceux de la table actuelle (89,8 s ; chute 64,42, comment 69,82, like 79,02, abo 82,35, boucle 88,07). Rien touché dans `audio/`.
- `src/plan.js` : un seul repère, le carrefour (origine sur le bord proche de ta ligne d'arrêt, tu roules vers −z, +x ta droite) — **le même que celui de la voiture du 067** (nez −z, nez à z = 100·`drive`) : sa voiture s'importe sans transformation. `ROAD`, `STOPLINE`, `CROSSWALK`, `JUNCTION`, `LOOP` (240 × 180, non sourcé, jamais affiché), `BLOCK`/`EXPLODE` (la plaque qui s'ouvre), `CHAMBER`, `DUCT`, `DIG`, `CABINET`, `HEAD`, `MASTS` (quatre, le tien avec un répétiteur), `LAMPS`, `CAR`, `STORY` (`hook` 2,2 ; `wait` 3,3 ; `car2` 2,3), `BIKE`, `SECTION` (le plan z = 160).
- **Azimut vérifié** sur bouchons (p1) : az 0 derrière toi (le feu de face), az −147 la calandre de trois quarts avant gauche, az −16 derrière-gauche en hauteur.
- `src/world.js` : `FIRST` (34 nombres : 28 + 6 de lumière), `aim`, `onCar`, `POSE0`, `VIEW` (21 poses), `BENCHED` (la plaque ouverte sur place, lieu noir), `STAGED`, `LOOK` `{ dof: 8, air: 0, finish: 1 }` (dof sur `card` seulement).
- Bouchons : `carrefour.js` (chaussée trouée de `BLOCK`, trottoirs, façades en blocs, marquage, quatre mâts et têtes avec lentilles, lampadaires en `PointLight`, `asphaltMaterial` exporté), `detection.js` (plaque en trois couches, fil et queue, chambre, fourreau, armoire pleine / coque, carte, contrôleur, anneaux, impulsion), `vehicules.js` (**la voiture du 067 déjà importée et enveloppée**, deux instances ; vélo et cycliste en volumes gris).
- `src/main.js` : en-tête = `wait` (mm:ss, le temps arrêté au rouge) et « Détecteur » = `sense` (« rien » / « présence »). Actes squelettes qui construisent : `acte1`, `acte2` (ouverture + éclaté), `acte2b` (principe + repos), `acte3`, `fin` (avec `duelCall`, `retitle`, `likeCall`, `nextFile`, `D.loop`).
- `index.html` : 17 étiquettes XL (cachées tant qu'un acte ne les pose pas), en-tête, `retitle` (« Ton feu » : « Te voit » → « Sent le métal »), duel (« Sur le rectangle » / « Juste avant », kicker « À ton feu, tu t'arrêtes »), prochain dossier 073 (fait dit par la voix, aucun chiffre) ; `#cta-field` retiré (pas de `commentCall`).
- `episode.json` : 38 repères vérifiés sur la table (`explode` déplacé de « on » à « l'ouvre », `tobench` avant « Alors » : 19,32) ; `sfx` corrigés pour tomber dans les souffles (aspiration 19,08 au lieu de 18,74 sur « découpé » ; impact du climax 62,18 après « saute » au lieu de 61,67 sur « fréquence » ; impact sec 66,64 après « pas » ; signature de boucle sur `toloop` au lieu de « comme ») ; `cover` dans le vrai lieu (la pose `hook` au vert, shift −430) ; une ligne de `sources` (en-tête illustratif, trace et anneaux schématiques, voiture du 067).
- `npm run check -- 072` : 0 erreur.

## Planches (20 images lues sur 25)
1. p1 (8) : conventions d'azimut ; la voiture du 067 tient seule une première image (b 34 %, c 45 %) ; a et d mal visés (tête hors champ, caméra trop près).
2. p2 (8) : a et d reposées — la roue à gauche, la tête rouge à droite, le fil vert sous le pneu (14 % et 21 % sur volumes gris de nuit) ; `bikeBack` trop près ; cabine et coupe lisibles.
3. p3 (4) : `bikeBack` bon (la tête au bord droit : cible déplacée), `cabinet` bon, `route` trop haut (reculée), un essai de `chase` côté droit raté (voiture hors champ, gardé l'ancien).

## Décisions
- **Trois décors** : `carrefour.js` (le lieu et les feux), `detection.js` (le système entier, de la plaque à la carte), `vehicules.js` (enveloppe du 067 + vélo neuf). L'armoire va avec le système (son cœur est dedans), les têtes de feu avec le lieu (elles éclairent le bitume).
- **La voiture « plantée » s'arrête AVANT le rectangle** (`STORY.wait` 3,3) : ses roues n'y sont pas, rien ne la sent, et ses phares l'éclairent pour « Regarde la route avant ton feu : un rectangle découpé ». Arrêtée sur la boucle, elle aurait été détectée et le rectangle serait sous la caisse, dans le noir.
- La boucle est assez longue pour que la voiture de derrière ait le nez dessus quand le vélo est à l'avant (le climax). Dimensions plausibles, non sourcées, jamais affichées.
- **Pas de banc** : la plaque s'ouvre dans la rue (`BENCHED` garde le nom du contrat mais veut dire « lieu dans le noir, plaque sur son halo »).
- **Lampadaires LED blanc chaud, pas au sodium** (le `voir` de l'accroche disait sodium) : l'orange se lirait comme la menace.
- Deux chiffres géants seulement (10 000 ; Zéro) : le script n'en dit pas d'autres.
- Le duel est noté veille / veille : aucune des deux réponses n'est « la mauvaise » à l'écran (le film ne répond pas).

## Poses provisoires (à recaler par le chef de production après les décors)
Toutes celles de `VIEW` et `POSE0` sont réglées sur bouchons. Les plus fragiles : `POSE0`/`hook` et `tyre` (dépendent de l'éclairage de `LAMPS[0]` et des phares pour passer 25 %), `route` (l'armoire au bord du cadre), `section` (dépend de la coupe réelle et de la trace), `metalView` et `like` (jamais regardées), `sky` (sous le panneau du prochain dossier), `approach` et `both` (jamais regardées). La `cover` reprend `hook` au vert : à recaler avec elle.

## Ouvert
- Les candidates a et d sont sous 25 % sur bouchons : c'est la lumière de `carrefour.js` (lampadaire clé) et de `vehicules.js` (phares) qui doit les faire passer ; sinon b.
- La « trace » du détecteur : un schéma (pas d'écran de fabricant) ; à l'agent de `detection.js` de choisir où elle vit (à côté de la carte et/ou au-dessus de la coupe), une seule.
- `voir` de la promesse (« on plonge sous la roue avant ») et de « chute » (« vu depuis la boucle ») : la caméra sous la chaussée n'est possible qu'à travers l'enrobé en verre (`dig` 1) — `under` et `metalView` restent au-dessus du sol, au ras.

## À changer ailleurs
- `scripts/new.mjs` : `npm run new` n'a pas créé `src/` pour le 072 (seulement `episode.json`, `index.html`, `audio/`, `gen/`) — à vérifier.
- `docs/catalogue.md` date du 21/11 : les décors des 036 à 071 (dont la voiture et la rue du 067, réutilisées ici) n'y sont pas ; `npm run catalogue` à relancer.
- Après les décors : `POSE0` choisi sur la planche des quatre (docs/072-actes.md), collé dans `world.js` ; `VIEW` recalé depuis les journaux des décors.
- Décorateur (après les décors) : `carrefour.js` seulement — la vie d'une rue à une heure du matin (poubelles sorties, vélos attachés, un abribus, une vitrine éteinte, un panneau de rue sans texte lisible) ; rien dans ta voie, rien sur la plaque, rien devant la tête de feu ni dans la bande du titre-choc à l'image 0.
