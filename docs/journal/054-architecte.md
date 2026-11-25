# 054 · Démolition — journal de l'architecte

2026-11-20. Contrat du dossier 054 (foudroyage de la tour Kennedy, Loos) : plan, monde, bouchons, page, repères, plans des décors et des actes. Voix réelle 90,8 s, rien touché dans `audio/` ni dans les beats.

## Fait
- Lu : catalogue (tête, 020/tour, L06/terrain, figure), recettes agents / actes / décorateur (« Où il entre », « Ce qu'il reçoit »), règles d'image, faits 054 et contre-vérification, `voir` des beats, modèle 025 (journal, world, main), `stage.js` (azimut : position = cible + d·(sin az·cos el, sin el, cos az·cos el) — az 0 depuis +z, −90 depuis −x : vérifié sur planche, la façade principale vue du barrage).
- Instants mot à mot : `npm run script` n'a pas de table de mots ; lue dans `gen/episode.data.js` (`beats[].words[].s/e`).
- **Décors : trois fichiers, deux neufs.** `model.js` (le système plein à hauteur d'homme : poteau, trous de mine, charges, détonateurs à retard, fils, boîte, ligne, exploseur ; deux racines `root` / `box`), `tour.js` (la tour à l'échelle vraie, ses dix niveaux minés, sa chute), `site.js` (enveloppe : `buildQuartier` du L06 importé tel quel derrière la tour, figures du kit, barrière, cercle de 200 m, poste du boutefeu, câble, deux voisins). `020/tour.js` écarté : c'est la silhouette de Taipei 101, sans option, et elle ne tombe pas.
- **Échelle vraie** : 95 m vus de 200 m = la tour à ≈ 43 % de la largeur (planche) ; aucune maquette.
- `plan.js` sans import ; `world.js` : `FIRST` (42 nombres, aucun nom de propriété GSAP), `POSE0` (candidate A, provisoire), 20 poses `VIEW`, `BENCHED`, `STAGED`, `apply` (le poteau du modèle tient l'emplacement `HERO` de la tour tant que `fall` < 0,004 ; ensuite la tour dessine le sien, qui tombe avec elle). `LOOK` : `dof` sur les seuls gros plans de l'établi (`CLOSE`).
- `main.js` : en-tête = l'heure à Loos (along sur les repères ; 11:30:00 exactement sur « Zéro ») ; le calendrier à rebours sur la chute ; « Niveaux tirés n/10 » = `fire`. Cinq actes : `acte1`, `acte2` (l'établi), `acte2b` (la tour : 800 kg / 19 000 t et le repos), `acte3`, `fin` — squelettes qui construisent.
- `index.html` : 30 étiquettes (cachées par défaut : `.chip--live { opacity: 0 }`, sinon les étiquettes pas encore montées s'empilent en haut à gauche — 80 erreurs de chevauchement au `check`), titre barré « Quelques secondes → Des mois », duel « Tu regardes / Tu pars » (aucun des deux en veille), like « n potes », prochain 055 (le fait des 400 000 tours, déjà sourcé), panneau hors-série et champ `commentCall` retirés.
- `episode.json` : 19 repères (dont `toopen` ajouté en fin de travail), grille `sfx` remise dans les souffles (l'impact de `trigger` et l'`impact-sec` de `verdict` tombaient sur des mots, le `riser` courait sous « Et si un seul part trop tôt » : retiré), `cover` provisoire (l'éclaté, el 28), `sources` corrigées selon la contre-vérification (727 évacués, mairie ; plus de « signal sonore » ; deux lignes « l'image reconstitue » et « en-tête »).
- `npm run check -- 054` passe (0 erreur).

## Planches (12 images lues sur 25)
1. `p1.jpg` (8) : conventions, quatre premières idées, l'établi éclaté, le barrage, la tour aux rayons X, le poste. La tour se lit à 200 m ; les dix niveaux veille et les anneaux se lisent ; anneaux à opacité 0 qui trouaient le verre (corrigé : `visible`).
2. `p2.jpg` (4) : les quatre candidates avec l'en-tête et les zones. En-tête juste (11:30:01, 3/10 signal). A : base vers y 1 000, le haut sous l'en-tête. B et C : les plus fortes sur les six points. D : toi lisible de dos.

## Décisions
- L'éclaté et `eclate` sur l'établi (le système compact : exploseur → ligne → charges → trou → poteau) ; le vrai câble de 200 m ne court qu'à l'acte 3 (« lance la séquence »).
- « Les détonateurs à retard » : une insertion d'une seconde sur l'établi dans l'acte 2b (chaque pièce nommée a son image), puis retour aux anneaux de la tour.
- Aucun nombre de plan de tir à l'image ; l'ordre bas → haut est montré et `sources` le donne pour une reconstitution (Amiens).

## Provisoire (réglé sur bouchons — à recaler par le chef de production après les décors)
- `POSE0` (candidate A) et **toutes** les poses de `VIEW` : `stand`, `barrier`, `circle`, `front`, `base` (et son raccord `column` sur l'établi), `crate`, `xray`, `early`, `post`, `cableRun`, `fall`, `wide`, `pile`, `whole`, `exploded`, `boxClose`, `holeClose`, `carry`. Les journaux des décors donneront les bonnes.
- `QUARTER` (où pose le quartier du L06) et `NEIGHBOURS` dans `plan.js`.
- `cover` (repère et pose) : l'acte 2 la propose.

## À changer ailleurs
- `scripts/sd.mjs` (`script`) : une option `--words` (table mot à mot) — demandée depuis le 021, il a fallu lire `gen/episode.data.js`.
- `kit/brand.css` : `.chip--live` visible par défaut en haut à gauche ; une étiquette déclarée mais pas encore montée fait échouer le `check`. Proposer `opacity: 0` dans le kit (`D.chip` passe déjà par `fromTo` 0 → 1) — mis ici dans la page seulement.
- Si `site.js` garde `buildQuartier` du L06 : une troisième reprise du quartier en ferait une brique du kit (`docs/catalogue-promotions.md`).
- `sons` du scénariste : `054-signal` décrit le signal sonore retiré par la contre-vérification — à ne pas générer, ou à ne pas monter.
