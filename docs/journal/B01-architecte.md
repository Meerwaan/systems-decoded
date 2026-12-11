# B01 · Booster de batterie — journal de l'architecte

2026-12-09. Contrat 3D du dossier B01 (premier « boutique », TikTok seulement, court ordinaire). Voix réelle 95,2 s, cinq sons B01-* enregistrés ; rien touché dans `audio/`, ni aux beats, ni au 068 → 072, ni à `kit/`.

## Fait
- Lu : catalogue (par `grep`), recettes agents / actes / décorateur, règles d'image, standard 064, faits B01 et contre-vérification (« À ne pas dire »), `voir` des beats, journal de l'architecte du 025, `world.js` et `main.js` du 068 (le court le plus récent : forme reprise), `buildNext` du 068 (`ciel.js` l. 325-538) et `NEXT`, l'API de `011/car.js`, de `071/cuisine.js` et `071/bouilloire.js`. Azimut vérifié dans `kit/lib/stage.js` l. 381 et sur planche (az 0 = flanc gauche +z, nez à gauche de l'image ; az −90 = l'avant).
- **Décors : deux fichiers.** `voiture.js` (le lieu et la voiture pleine et peinte, `skin` vers les rayons X, baie moteur, démarreur et couronne, habitacle utile, coffre, rue, dôme d'aube copié du 068, toi et ton haleine) ; `model.js` (le système : batterie plomb aux rayons X et booster plein générique copiés de `buildNext` du 068 puis grandis — boîtier de pince, deux pinces, carte, porte, cellules, éclaté en cascade, flux, goulets du principe). **Le prochain dossier ne coûte rien** : la cuisine et la bouilloire du 071 sont importées telles quelles (`SET.NEXT`, loin de la voiture).
- **Pas d'établi** : « on l'ouvre » ouvre le booster sur l'aile, dans le soleil (comme le 064 dans son col).
- `plan.js` (repère voiture, échelle vraie), `world.js` (`FIRST` : 45 nombres, `VIEW` : 24 poses, `STAGED`, `BENCHED` = la cuisine), `main.js` (compte à rebours jusqu'au second tour de clé ; second compteur « Ta batterie ≈ V » à trois valeurs sourcées), `acte1.js`, `acte2.js`, **`acte2b.js`** (le repos coupé de l'acte 2 : 14 phrases), `acte3.js`, `fin.js` en squelettes qui construisent.
- `index.html` : `data-labels="xl"` déjà là ; dix étiquettes d'un ou deux mots ; titre barré « Recharge » → « Prend le relais » ; duel « De quoi redémarrer / Rien » ; panneau 071 « Ta bouilloire » ; `#cta-field` retiré (pas de réponse tapée).
- `episode.json` : 63 repères, tous vérifiés sur la table (`scene:plus#2` pour le second « plus », `principe:400` pour la forme dite, `ouvre:l'ouvre` pour l'éclaté) ; l'ancien `tobench` devient `toopen` (`ouvre`−0,12) ; `cover` sur l'éclaté (avec `state`) ; sept sons B01 dans les souffles, bus `fx` ; deux lignes de `sources` (en-tête, ce que l'image reconstitue).
- `npm run check -- B01` **construit** ; il reste des ✗ de bouchon : chevauchement des étiquettes pas encore placées (les actes les posent) et contraste de l'en-tête à 26,4 / 47,6 s (gris clair des bouchons derrière) et **89,9 s (la cuisine du 071 : carreaux clairs derrière l'en-tête — à cadrer par `fin.js`)**.

## Planches (2 images lues sur 25)
1. `p1.jpg` : conventions (az 0, az −90) justes ; le corps plein du bouchon cachait la baie ; `#cta-field` et une étiquette restaient affichés (retiré / à placer).
2. `p2.jpg` (baie ouverte) : A, C, `held`, `plus`, `doubt` cadrent ; B bouché par l'aile → `el` 12 → 20 ; D trop près → `d` 1150.

## Poses provisoires (réglées sur bouchons : à recaler par le chef de production)
Toutes celles de `VIEW` et `POSE0`. Les plus fragiles : `dash`, `key` (l'habitacle du bouchon est vide), `starter`, `xray` (pas de `skin` dans le bouchon), `exhaust`, `boot`, `street`, `smart` / `gate` / `cells` (positions d'éclaté décidées par `model.js`), `kettle` (copiée du 071 `VIEW.sunlit`, non vue). `POSE0` se choisit sur la planche des quatre (`.cache/planches/B01/architecte/candidates.json`) après décors et décorateur.

## Décisions
- Nez −x pour filmer de l'avant-gauche avec la clé du studio, et le soleil bas posé sur le cap du rim (≈ 139°) : contre-jour dans tous les plans az −30 à −70.
- La batterie reste aux rayons X tout le film (on regarde dedans), le booster et la voiture pleins.
- Un seul chiffre géant (400 ampères) : le script n'en dit pas d'autre.
- L'en-tête n'affiche que des tensions sourcées (12,4 / 4,2 / 8) et « — » quand le booster est branché.

## À changer ailleurs
- `docs/catalogue.md` : le 068 et le 071 n'y ont pas de fiche (`npm run catalogue`) — la cuisine et la bouilloire du 071 servent ici une deuxième fois : candidates au kit.
- `scripts/sd.mjs` (`script`) : une option `--words` (la table mot à mot se lit aujourd'hui dans `gen/episode.data.js`) — déjà demandée aux 021 et 025.
- Après les décors : le décorateur sur `voiture.js` seulement (haie, muret, lampadaire éteint, feuilles givrées, sans texte, rien devant la baie) ; puis la planche des quatre candidates et `POSE0` collé dans `world.js`.
