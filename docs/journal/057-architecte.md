# 057 · Machine à laver — journal de l'architecte

2026-11-21. Contrat du dossier 057 : plan, monde, bouchons, page, repères, sons de base, plans des décors et des actes. Voix réelle 88,7 s (turbo), rien touché dans `audio/` ni dans les beats.

## Fait
- Lu : catalogue (Maison : 009, 018, 047, 030), recettes (agents, actes, décorateur en tête), `regles-image.md`, faits 057 (§ 4, § 10) et contre-vérification, `voir` des beats ; modèles : 025 (journal, `world.js`) et 047 (son `cuisine.js` — tête, `update` —, son `world.js`, `main.js`, `index.html`), 055 (forme des plans `decors.md` / `actes.md`) ; `kit/lib/stage.js` (azimut, `shift`), `blocks.js` (`makeBench`, `benchCut`).
- **Repère** : l'origine du 047 (le centre du lave-vaisselle) devient celle de la machine à laver : la cuisine du 047 s'importe **à l'origine, sans décalage**. Hublot +z. Azimut vérifié (l. 381) et sur planche : az −34 avant-gauche voit le hublot et le bouton à gauche ; az −150 voit le panneau arrière et les trois boulons.
- `src/plan.js` (sans import) : `CAB`, `PANEL`, `DOOR`, `FEET`, `DENT`, `TUB`, `DRUM` (rIn 23 : le rayon du compteur), `LAUNDRY`, `WEIGHT_TOP`, `WEIGHT_FRONT` (anneau en C ouvert en bas), `SPRINGS`, `DAMPERS`, `BOLTS` (trois), `KNOCK` (3 Hz), `WALK` (0,25°/cm, 18 cm au plus), `SWAY` (1,6 Hz), `SPIN`, `BENCH_FROM` [0, 18, −1], `BENCH` (jumelle, poids), `ROOM`, `BOXES`, `YOU`, `MARKS`.
- `src/world.js` : SET SCENE / BENCH ; `FIRST` fermé (`set` + 32 nombres + 8 de lumière : `room night you boxes open marks` · `cab walk knock sway rpm drum clump pull through soak bolt caps dent skin hang explode solo twin shove weight` · `litWeights litSprings litCab litTub litDrum litBolts`) ; `kgOf(rpm)` ; `VIEW` (17 poses) ; `BENCHED` / `STAGED` ; `apply` (sur l'établi : jamais de carrosserie ni de marche ; dans la scène : jamais d'éclaté ni d'accessoires de l'établi).
- Bouchons : `model.js` (volumes gris, tout construit et animé : marche, coups, balancement, flèche, boulons, éclaté, jumelle, poids) et `cuisine.js` (importe `047/cuisine.js` tel quel, cartons en fil de fer, toi, traces). Pas de `habillage.js` : l'habillage du lieu est dans `cuisine.js` (consigne : deux décors au plus).
- `src/main.js` : en-tête = vitesse du tambour (« 1 100 tr/min ») + « 1 kg tire comme » (`kgOf` : 310 kg à 1 100, 500 à 1 400). Cinq actes : `acte1`, `acte2` (on l'ouvre + éclaté, 5 phrases), `acte2b` (principe + repos, 7 phrases), `acte3`, `fin` — bouchons qui construisent.
- `index.html` : 30 étiquettes (couleur par identifiant), titre barré (« Malgré sa cuve qui bouge » → « Grâce à sa cuve »), duel (« Retirés » / « Encore là »), `#next` 058 (le fait de l'Euro), en-tête.
- `episode.json` : 31 repères vérifiés mot à mot sur la table (aucun ne porte le nom d'un beat ; `toprincipe` 33,01 et `torepos` 41,10 ajoutés), `cover` (eclate$, el 28, provisoire), `sfx` : 18 sons ponctuels **tous dans des souffles** (calculés sur les fins de mots) — le `verdict` (sur « pas ») et le `trigger` (0,05 s avant « Libère ») de la grille d'origine étaient sur des mots : déplacés en fin de chute (67,15) et après « cuve » (58,58) ; le riser sous « Mais ce soir » retiré. `sources` : la ligne de l'annonce 058 corrigée (« à l'Euro » est sourcé : contre-vérif point 7) et une ligne « Image (architecte) ».
- `npm run check -- 057` passe (0 erreur ; avertissements : canvas au bord, contraste d'un intitulé d'acte inactif à 24,6 s — celui du modèle).

## Planches (24 images lues sur 25)
1. Bouchons, 8 (`p1`) : conventions justes (hublot devant, boulons derrière) ; poses trop serrées et trop hautes, la cuisine du 047 à peine visible au soir.
2. Les quatre candidates + établi (`p2`) : sujets sous l'en-tête → `shift` baissé, `d` allongé.
3. Recalage (`p3`) : A, B, C, D cadrés dans 440–1160 ; `inside`, `whole`, `exploded`, `compare` lus. **`shift` ne vaut pas les mêmes pixels selon `fov`** (≈ ×1,7 à fov 50, ≈ ×2,6 à fov 30 dans mes mesures) : régler un `shift` sur planche, jamais au calcul.

## Décisions
- Un seul `bolt` pour les trois boulons (pas de boulon par boulon) : le « un trou fermé / une tête encore là » du commentaire passe par `duelCall`.
- Le linge et sa flèche en **stroboscope** (`drum`, ≤ 0,5 tour/s), le tambour en flou (`rpm`) : la vitesse est le sujet, mais 23 tours/s ne se montrent pas sans scintiller.
- Au repos (acte2b), la machine est montrée **sans ses boulons** (« elle peut bouger »), puis ils **rentrent** sur « plus » : c'est l'image de « ce soir, elle ne peut plus ».
- `rpm` tombe à 0 sur l'établi (on arrête la machine pour l'ouvrir) et remonte à 1 400 sur « vingt-trois tours par seconde » : l'en-tête dit « 500 kg » quand la voix dit « 500 kilos ».
- `POSE0` = candidate A (5,5/6 sur bouchons), à rejuger sur la planche des quatre (`.cache/planches/057/image0.json`).

## Poses provisoires (à recaler par le chef de production après les décors)
- **Vues sur bouchons** : `POSE0`/`hook`, `back` (= candidate C), `inside`, `whole`, `exploded`, `compare` — cadrées dans 440–1160 sur bouchons, à revoir sur le vrai décor (le béton et le hublot plus présents que les volumes gris).
- **Non vues** (écrites par analogie, `shift` 30–60 à fov 30–38) : `rise`, `wide`, `foot`, `rest`, `rear`, `drum`, `climax`, `free`, `calm`, `heart`, `face`, `weight`.

## À changer ailleurs
- `scripts/sd.mjs` (`script`) : une option `--words` (la table des mots, leurs fins et les souffles ≥ 0,3 s) — redemandée depuis le 021 ; ici recalculée depuis `gen/episode.data.js`.
- `npm run script` : le contrôle des sons ne voit pas un `sfx` posé SUR un mot (le `verdict` d'origine tombait sur « pas ») — le signaler comme `qa` le fait.
- `kit/lib/stage.js` : documenter l'unité réelle de `shift` (sa valeur à l'écran dépend de `fov`) dans `docs/recette-agents.md` → « Regarder ».
