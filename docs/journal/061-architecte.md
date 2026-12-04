# 061 · Sirène — journal de l'architecte

2026-12-01. Contrat 3D du dossier 061 (sirène électromécanique, Rouen sous le panache). Voix enregistrée (92,7 s) : rien touché dans `audio/`, ni `beats`, ni `hookTitle`, ni `sons`.

## Fait
- Lu : catalogue (lieux, industrie, extérieurs, effets), recettes agents / actes / décorateur (entrée), règles d'image, faits 061 (scène, mécanisme, « À ne pas dire », verdict de la première image) et contre-vérification (« deux sirènes au plus »), journal et `world.js` / `main.js` du 025, l'API de `L06/terrain.js`, `054/site.js` (comment il enveloppe `buildQuartier`), `040/feu.js`, `042/feu.js`, `CR04/ville.js` (en tête). Azimut vérifié dans `kit/lib/stage.js` l. 381 : caméra = t + d·(sin az · cos el, sin el, cos az · cos el) → az 0 regarde −z, az −90 regarde +x.
- `src/model.js` (démo du modèle) supprimé ; `src/` refait : `plan.js` (sans import), `world.js`, `main.js`, bouchons `sirene.js`, `ville.js`, `panache.js` (API définitive), actes squelettes `acte1.js`, `acte2.js`, `acte2b.js`, `acte3.js`, `fin.js` qui construisent et tiennent les coutures.
- **Découpage des décors** : `sirene.js` (le système plein : mât, tête à axe vertical — moteur, tambour, rotor 8 trous sous stator 8 trous, couronne de 8 pavillons, chapeau —, armoire, contacteur, voyant, antenne ; fronts de pression, ordre de la préfecture, courant, bouffées du principe) ; `ville.js` (rue de Rouen aux rayons X, toit-terrasse et pigeons, toi, ta porte, la foule de midi, le parent, l'école, la préfecture ; réutilise `buildQuartier` du L06 pour l'horizon, comme le 054) ; `panache.js` (dôme aube / midi, usine en feu en maquette, panache vers le nord-est, fumée qui descend).
- **`FIRST`** (42 nombres) : `set` ; ville `shell day pigeons you look leave home crowd school parent` ; ciel `plume fire murk` ; système `spin turns waves range steady puffs pair explode order power watch litCab litMotor litRotor litStator` ; en-tête `chrono cyc ofThree quiet cal` ; lumière `fx fy fz fs mood gel pool grid`. Aucun nom de propriété GSAP (`cycle` évité : `cyc`).
- **L'en-tête** : horloge = `chrono` (secondes restantes du cycle, « 1:41 » tenu jusqu'à `k141`, puis linéaire jusqu'à 0 sur « Zéro ») ; second compteur = « Cycle 1 » → « 2 / 3 » (`ofThree` sur « trois » seulement), « Silence 1…5 s » en signal (`quiet`), « Test · mer. 2/12 » (`cal`). Le 02/12/2026 est bien un mercredi, le premier de décembre (calcul) : ligne dans `sources`.
- **Acte 2 coupé en deux** (16 phrases) : `acte2.js` (ouvre, eclate) et `acte2b.js` (principe, repos), couture `topair` (principe − 0,12, 31,01 s, dans le souffle).
- `index.html` : `data-labels="xl"` ajouté ; en-tête « 1:41 » / « Cycle 1 » ; douze étiquettes d'un ou deux mots ; **la frise du signal** (`#frise`, SVG schématique : trois cycles, deux silences, fin d'alerte, curseur) ; titre barré « Son bruit → Son silence » ; `next` 062 (« Le 112 : ta position part seule. ») ; `duel` « Je l'entends / Rien » ; `#cta-field` et `#film` retirés (inutilisés) ; `.chip--live { opacity: 0 }` (une étiquette jamais montrée ne traîne plus en haut à gauche : 80 chevauchements au `check` sans ça).
- `episode.json` : 83 repères, tous vérifiés sur la table de `npm run script` (dont `k141` = « scene:une » → 12,69, `k3000` = « principe:près+0.32 » → 36,24, `k380` = « principe:380 ») ; `cover` (eclate$, éclaté, rotor et stator allumés, el 30) ; `sfx` reposé dans les souffles (l'impact de la relance déplacé de `trigger` 57,95 — sur « repart » — à `bRelance` 56,29 ; l'impact du verdict de « pas » à `bVerdict` 67,96 ; contacteur `060-contacteur-ferme` à 23,16 ; pigeons `061-pigeons` à 0,01 ; un `hush` sur les cinq secondes de silence) ; une ligne de `sources` sur la reconstitution.
- `npm run check -- 061` passe (0 erreur, un avertissement : la toile touche le bas du cadre entre 15 et 57 s, bouchons).

## Planches (16 images lues sur 25)
1. `p1` (8) : quatre candidates sur bouchons + banc entier / éclaté + rue en plongée + toits. Le titre-choc tient la zone haute, la tête se cadre dessous ; l'en-tête lit `chrono` (1:20 à 20,6 s : la pente tient). Les étiquettes non montrées traînaient en haut à gauche → corrigé.
2. `p2` (8) : candidates recadrées (shift −120), az 0 / az 180 (sur bouchons le feu ne se distingue pas des anneaux : la convention est prise dans le code de `stage.js`), la paire de trois quarts haut (les trous se lisent), l'armoire en ville (trop près à d 260 : prendre ≈ 380).

## Décisions
- La sirène est à **axe vertical, couronne de huit pavillons** : la silhouette se reconnaît d'en dessous (une fleur de trompettes), et « huit trous du stator → huit pavillons » se comprend sans légende.
- Sur le banc, **pas de mât** : la tête seule, l'armoire debout à côté (`BENCHAT` abaisse la racine de 300). L'ordre y tombe du haut du cadre ; la préfecture n'existe qu'en ville.
- La promesse (écran coupé en deux dans le `voir`) se joue en **raccord au même cadre** aube → midi → aube : un plateau n'a qu'un ciel.
- Trois chiffres géants (1:41, 380, 30) ; « trois » passe par la frise et l'en-tête ; « 8 trous » et « ≈ 3 000 » sont des étiquettes sur la pièce (une seconde d'écart).

## Provisoire (à recaler par le chef de production)
- **`POSE0` et toutes les poses de `VIEW`** sont réglées sur bouchons (`hookWide`, `roofs`, `street`, `under`, `mast`, `cabinet` — d 260 trop près, `school`, `order`, `whole`, `exploded`, `cabBench`, `motorBench`, `pair`) : les journaux des décors donnent les bonnes.
- `FIRST.range` 0,35, `FIRST.plume` 0,75, `FIRST.pigeons` 0,12 : à revoir sur la planche des candidates.
- Le brouillard de ville (`0.00003`) et `far` 900 000 (`main.js`) : à vérifier quand `panache.js` aura posé son dôme.

## À changer ailleurs
- `scripts/sd.mjs` (`script`) : une option `--words` qui imprime chaque mot avec son instant et sa fin (j'ai relu `gen/episode.data.js` à la main ; demandé aussi au 021 et au 025).
- Un repère `beat:mot` ne sait pas viser la n-ième occurrence (« percé » deux fois dans `eclate`, « trois » deux fois dans `principe`) : une syntaxe `beat:mot#2` éviterait les écarts en secondes.
- Le modèle (`kit/template/index.html`) : `.chip--live { opacity: 0 }` par défaut, sinon une étiquette déclarée mais pas encore montée fait échouer `check`.
- Décorateur (après les décors) : `ville.js` seulement — antennes et cheminées sur les toits, une enseigne sans texte, des volets, un réverbère encore allumé à l'aube ; rien devant la tête de sirène ni sur la trajectoire des fronts.
