# 055 · Roulette du dentiste — journal de l'architecte

2026-11-20. Contrat du dossier 055 : plan, monde, bouchons, page, repères, sons, plans des décors et des actes. Voix réelle 84,23 s (turbo), rien touché dans `audio/` ni dans les beats.

## Fait
- Lu : catalogue (rien de dentaire ; idées reprises : la chaussure de verre de la VACMA 021, `@kit/figure.js`, les tirets et la tête de lumière du 008), recettes agents / actes / décorateur, règles d'image, faits 055 (§ 3-5, § 10) et contre-vérification (« Image : ce qu'elle ne doit pas faire affirmer »), les `voir` des beats, le 052 comme forme récente (tête des actes, candidates, section `model.js` des décors), le journal de l'architecte du 025.
- Mots à la seconde : `scratchpad/words.mjs`, `gaps.mjs`, `w2.mjs` (schedule de `scripts/lib/episode.mjs` ; le mot est `w.w`, pas `w.d`).
- **Deux échelles** (`plan.js`) : la roulette et la bouche en **maquette ×10** (1 cm = 1 mm : l'échelle que le kit cadre le mieux — plan proche `max(0,5, d·0,012)`, établi, grain de `finish`) ; le cabinet à l'échelle vraie, la roulette y pend à 1/10. Trois lieux autour de l'origine, un seul visible (`SET` BENCH 0 · MOUTH 1 · CABINET 2).
- Convention d'azimut vérifiée sur planche (`stage.js` l. 381) : az 0 depuis +z, −90 depuis −x. Sur l'établi le manche part vers +x, à droite et au fond à az −40 ✓ ; dans la bouche le col part vers l'avant de la bouche (−x) et vers le haut ✓ ; `lean` + incline la tête vers +x ✓.
- `world.js` : `FIRST` fermé (35 nombres + 8 de lumière), `POSE0` (candidate D), `VIEW` (15 poses, toutes provisoires), `BENCHED`, `STAGED` (bouche), `CABINED`, `CONTACT`, `HEAD_AT` (à `lean` 0), `BENCH_AT`, `handQuat` (la roulette posée par son axe et la direction du manche), le halo de la tête placé à chaque image derrière elle, à l'opposé de la caméra.
- **`air` : un seul nombre de la pédale aux augets** (0 → 0,4 cabinet, 0,4 → 1 roulette, 1 → 2 la queue) — la coupe pédale → établi raccorde sur la même valeur.
- Bouchons en volumes gris, API définitive : `model.js` (`buildPiece`), `bouche.js` (`buildMouth`, avec `halo`), `habillage.js` (`dressCabinet` avec `hoseTo`, `dressMouth`).
- `main.js` : horloge = temps de contact raconté (0,2 → 5,0 s, arrêtée pendant l'autopsie) ; second compteur « Tr/min » = `spin` × 400 000 (W&H) ; la jauge `#gauge` lit `gauge` (barre, ligne rouge, aucun chiffre). Cinq actes : `acte1`, `acte2`, `acte2b` (principe + repos : l'acte 2 faisait 12 phrases et 7 plans sur trois lieux), `acte3`, `fin` — squelettes qui construisent.
- `index.html` (écrit par script) : 17 étiquettes (`chip-*`, une par chose nommée), `#rpm`, `#f1`, `#gauge`, titre barré (« Ta dent craint : La vitesse → La chaleur »), `duel` (« Me glace » / « Me laisse froid »), `next` 056 (« Six tonnes d'eau en douze secondes »), plus de `cta-field` ni de `film`. `.chip--live { opacity: 0 }` : une étiquette n'existe que quand un acte la montre (sinon `check` compte 80 chevauchements d'étiquettes jamais montrées).
- `episode.json` : 24 repères vérifiés sur la table (aucun sur un mot quand il porte un son) ; `cover` provisoire (`eclate$`, `el` 30, avec son `state`) ; `sfx` : le `riser` sous « ton dentiste appuie sur la pédale » retiré (un son continu sous une phrase), l'impact des jets déplacé de 49,51 (sur « jets/frappent ») à `jetshit` 50,26, l'impact du verdict de 58,30 (« pas ») à `verdictsfx` 58,96, la signature de boucle de 82,96 (« parce ») à `loopsfx` 82,66, un `impact-sec` ajouté dans le souffle après « chauffe » (`chocsfx` 1,10) ; une ligne de `sources` (maquette, jauge sans chiffre, aucun point de mélange air-eau).
- `npm run check -- 055` passe (0 erreur).

## Planches (24 images lues sur 25)
1. `p1` (8) : conventions bonnes ; les quatre premières candidates ont la tête dans l'en-tête ; D « le long de la fraise » (plongée) est mauvaise : la tête cache la dent.
2. `p2` (8) : candidates resserrées ; turbine, buses vues d'en dessous, profil (les deux conduits), `free` — lisibles sur bouchons.
3. `p3` (8) : A, B, C, D (penchée, `lean` 32) ; `VIEW.head` trop près (d 64 → 105), `VIEW.bur` et `VIEW.section` bons, couverture trop basse et sombre (à reprendre).

## Décisions
- La pédale, le fauteuil, toi et le dentiste vont en **habillage léger** (`habillage.js`), comme le demandait la consigne : deux décors neufs seulement. La pédale y est pleine (seul objet plein du cabinet).
- La brume et les jets appartiennent au système (`model.js`, attachés aux buses), la chaleur à la dent (`bouche.js`) ; `carry` (les gouttes signal qui partent) est dans `model.js`.
- L'accroche montre les gouttes qui **naissent** aux buses sans atteindre la pointe (`spray` 0,3) : la contre-vérification veut les deux temps (le frottement chauffe, puis les jets) ; la brume complète n'arrive qu'à « frappent ».
- Le `voir` du repos (« un point marqué devant chaque buse ») est écarté : la contre-vérification interdit de montrer où se mélangent l'air et l'eau.
- Ajout de `lean` (poignet du dentiste) après la première planche : la diagonale fait tenir tête et couronne dans la bande du sujet.

## Poses provisoires (réglées sur bouchons) — à recaler par le chef de production
- `POSE0` (candidate D) et `FIRST.lean` 24 : à choisir sur la planche des quatre (`.cache/planches/055/image0.json`) une fois les décors habillés. Si B gagne, `FIRST.section` passe à 1.
- Toutes les poses de `VIEW` (`hook free bur section pulp head pedal chair whole exploded inlet rotor nozzles block profile`), `HEAD_AT` (calculé à `lean` 0), la `cover`. `HAND`, `HAND_CAB`, `CAB` (positions du fauteuil, de toi, du dentiste, de la pédale, du tube) sont illustratives : le décorateur les recale si la figure du kit le demande (ligne exacte dans son journal).

## À changer ailleurs
- `scripts/sd.mjs` (`script`) : une option `--words` (la table mot à mot avec début et fin) — demandée depuis le 021.
- `kit/brand.css` : `.chip--live { opacity: 0 }` par défaut (le 055 le met dans sa page ; sans lui, une étiquette déclarée et non montrée fait échouer `check`).
- `.claude/agents/decorateur.md` : au 055 le décorateur construit un lieu entier mais léger (le cabinet : fauteuil de verre, deux figures du kit, la pédale pleine, le tube) ; si sa définition l'en empêche, donner `habillage.js` à un agent `decor` (≈ moitié d'un décor).
- `CLAUDE.md` / `docs/memoire/dossiers-*` : une ligne pour le 055 (contrat écrit le 20/11, voix 84,2 s, décors à lancer : `model.js`, `bouche.js`, puis `habillage.js`).
