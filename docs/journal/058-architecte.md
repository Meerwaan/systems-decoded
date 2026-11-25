# 058 · Hors-jeu — journal de l'architecte

2026-11-21. Contrat du dossier 058 (hors-jeu semi-automatique) : plan, monde, bouchons, page, repères, sons de la grille, plans des décors et des actes. Voix réelle : 96,4 s, rien touché dans `audio/` ni dans les beats.

## Fait
- Lu : catalogue (aucun stade, aucun ballon ; seul `kit/lib/figure.js` se réutilise), recettes agents / actes / décorateur (« Où il entre », « Ce qu'il reçoit »), `regles-image.md`, faits 058 et contre-vérification (« À ne pas dire » : pas de Ligue 1, pas de précision, pas de « 10/12 caméras », pas de centimètres pour ce cas, pas de geste de Christensen, le capteur ne voit pas les joueurs), le 025 (journal, tête des actes, `world.js`, `main.js`), le modèle du dossier (`kit/template`).
- Table des mots sur les vrais instants : `.cache/planches/058/architecte/words.mjs` (même `schedule` que `npm run script`).
- `src/plan.js` (sans import) : axes (but attaqué en +x, origine sur la ligne à l'instant de la passe, sur la course du coéquipier), azimut vérifié dans `kit/lib/stage.js` (caméra = cible + d·(sin az·cos el, sin el, cos az·cos el) : az 0 côté +z, −90 côté −x) et sur planche ; terrain, but, cuvette, toit, dix caméras (`CAMS`, `CAM_AIM`), ligne (`lineX(clock)`), `TOE.over` 3 cm (jamais affiché), les 22 (`ROSTER`, pointe de pied à `clock` 0 et vitesse), l'arbitre (`REF`, devant la ligne côté +z), le ballon (`ballAt(clock)` : arrive au passeur, contact à 0, ta frappe à 0,9, filet à 1,6), l'établi (`LAB`, provisoire).
- **Une seule horloge** : `clock` (secondes d'histoire, 0 = le contact) fait tout — joueurs, ballon, filet, en-tête (T±x,xxx s ; « Mesures » = 500 × (clock + 4)). Figer, ralentir, rembobiner le stade = bouger un nombre.
- `src/world.js` : trois sets (STADE, BENCH, BOOTH — la cabine sur le sol de l'établi, le ballon caché) ; le ballon re-parenté (monté sur `ballAt` dans le stade, tourné vers la frappe, tourne sur lui-même ; à l'origine sur l'établi) ; `FIRST` fermé (35 nombres) ; `VIEW` (16 poses) ; `BENCHED`, `STAGED`, `BOOTHED` ; `LOOK` `{ dof: 8, air: 0, finish: 1 }`, `CLOSE` sur `pass`, `toe`, `ref`, `ball`, `sensor`, `kick`.
- Bouchons : `model.js` (ballon en deux hémisphères, vessie de verre, six filins, capteur ; trace ; `makeBoot`, `makeTrackCam`, `buildLab` avec tireur, caméra sur mât, stroboscope, cabine) ; `stade.js` (pelouse, lignes, but et filet qui se gonfle, cuvette et toit en verre, dix caméras, 22 figures de verre placées par `toeAt`, squelettes de 29 points en instances, arbitre, ligne qui tombe, bande de 5 cm). API définitive dans les deux.
- `src/main.js` : en-tête = l'instant (signal avant le contact, veille dessus, ink après) + « Mesures » (veille). Actes : quatre squelettes qui construisent (`acte1` 0 → 17,98 ; `acte2` établi → 40,80 ; `acte3` stade → 66,65 ; `fin`).
- `index.html` : 34 étiquettes (cachées par défaut : `.chip--live { opacity: 0 }`, sinon `check` voit 80 chevauchements à (0, 0)), `retitle` « Le capteur : Voit l'orteil → Date le contact », duel « Tu les rends / Jamais », prochain dossier 059 (le fait sourcé du canon à neige), `#film` et `#cta-field` retirés.
- `episode.json` : 25 repères vérifiés sur la table (aucun ne porte le nom d'un beat) ; `cover` el 28 ; grille `sfx` remise dans les souffles (riser `repos$+0.02 → tozero+0.1` au lieu de sous « Et là… tu vas marquer » ; `impact-lourd` à `trigger+0.3` après « fige » ; `impact-sec` à `chute:joueur+0.36` au lieu de sur « aucun » ; `sig-boucle` à `boucle$+0.02` au lieu de sur « match ») ; trois lignes de `sources` sur l'image (en-tête illustratif, échelle et stade générique, démonstration du principe et cabine).
- `docs/058-decors.md` (deux sections), `docs/058-actes.md` (haut commun 38 lignes, quatre sections, quatre candidates). `npm run check -- 058` passe (0 erreur).

## Planches (20 images lues sur 25)
1. `stubs1` (8) : quatre candidates, toit, plan large, orteil, éclaté. A traversait les jambes du passeur (az −58) ; la ligne invisible au ras de l'herbe (il lui faut un rideau bas) ; les cônes pleins noient l'image en vert (→ traits fins) ; le plan large à d 7 600 : joueurs à 10 px ; l'éclaté sur l'établi se lit déjà ; l'en-tête est juste (T+0,021 s, Mesures 2 010).
2. `stubs2` (8) : A à az −100 propre (le ballon devant, un joueur derrière) ; B contre-plongée lisible ; `pass` à d 70 trop serré (le ballon déborde) et traversé par les jambes du passeur ; `defence` lit la ligne veille en travers ; toit de près : la caméra se lit à 9 m ; `booth` : la caméra dans le corps de l'arbitre vidéo.
3. `stubs3` (4) : `POSE0` retenu provisoirement (A, az −100, side 120) ; `pass` d 130 encore masqué par le passeur debout (→ az −100, non revu) ; plan large d 5 000 encore trop petit (→ plongée de trois quarts, non revue) ; cabine : l'opérateur hors champ.

## Poses provisoires (réglées sur bouchons — à recaler par le chef de production d'après les journaux des décors)
- `POSE0` (vu sur bouchon, candidate A) — à rechoisir sur la planche des quatre avec les vrais décors.
- Vues sur bouchon : `VIEW.defence`, `VIEW.toe`, `VIEW.roof`, `VIEW.exploded`.
- Jamais vues ou changées après la dernière planche : `VIEW.pass` et `VIEW.ball` (az −100, d 130), `toeGoal`, `skeletons`, `wide` (la plus fragile), `fall`, `ref` (arbitre déplacé devant la ligne), `stadium`, `sensor`, `kick`, `strobe`, `booth` (l'opérateur doit être dans le cadre). `LAB` (places de l'établi) et `REF` dans `plan.js` : provisoires.

## Décisions
- Deux fichiers de décor, pas de décorateur : `model.js` = tout ce qui est plein (ballon, capteur, soulier, caméra de suivi, laboratoire, cabine), `stade.js` = le lieu et les joueurs aux rayons X (avec ses touches de vie). `stade.js` importe `makeBoot` et `makeTrackCam` de `model.js`.
- Le principe se montre sur l'établi (le ballon, une caméra de suivi sur un mât, un coureur sur deux images superposées à 16 cm, dix traits) : « tout ce que dit la voix est à l'image » — les caméras y sont.
- Quatre agents d'acte : `acte3` prend le repos (même lieu, mêmes caméras et squelettes que le climax) : 13 phrases.

## Les `voir` que le décor ne tient pas tels quels (dits dans le plan des actes)
- accroche « la mise au point glisse… puis à toi » → montée de la caméra et étiquettes (`dof` réservé aux gros plans).
- promesse « ligne… but vert… deux silhouettes » → UN cadre derrière le soulier, le filet au fond, puis la montée vers le toit et l'arbitre.
- principe « deux images côte à côte » → deux images superposées (le même coureur, 16 cm plus loin).
- zero « EURO 2024 dans l'en-tête » → `chip-euro` en zone haute (le titre de l'en-tête reste « Hors-jeu »).
- reponse « le ballon ressort du filet » → impossible sur l'image figée au contact (le ballon est au pied du passeur) : `chip-refuse`.
- comment « salle VAR » → une cabine générique sur le sol de l'établi.
- like « ballon au centre » → le match qui repart (`clock` 2 → 4,5), sans engagement.

## À changer ailleurs
- `kit/template/index.html` (ou `kit/brand.css`) : `.chip--live` visible par défaut fait échouer `check` dès qu'une étiquette n'est pas encore utilisée (80 chevauchements ici) — `opacity: 0` par défaut, `D.chip` les fait entrer.
- `scripts/sd.mjs` (`script`) : une option `--words` (la table mot à mot ; repris ici dans `.cache/planches/058/architecte/words.mjs`) — déjà demandée aux 021 et 025.
- Sons du sujet (`episode.json` → `sons`, 058-frappe, 058-filet, 058-stade, 058-foule-but, 058-foule-retombe) : absents de `kit/sons/` au 21/11 — à faire avant le monteur-son (coût à annoncer à Merwan).
