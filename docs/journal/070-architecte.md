# 070 · L'obus de 14-18 — journal de l'architecte

2026-12-08. Contrat du dossier 070 : plan, monde, bouchons, page, repères, plans des décors et des actes. Voix réelle 92 s (rien touché dans `audio/`, ni `text` ni `vo`).

## Fait
- Lu : catalogue (sections route, extérieurs, effets, kit), `standard-064.md` + `064-planche.jpg`, recettes actes / agents / décorateur (parties demandées), faits 070 (§ 2, 4, 10) et contre-vérification, `world.js` du 064, `docs/069-actes.md` et `069-decors.md` (forme), convention d'azimut dans `kit/lib/stage.js` (caméra en t + d·(sin az·cos el, sin el, cos az·cos el) : az 0 sur +z, −90 sur −x) ; clé du plateau (−30, 52, 38).
- `src/plan.js` : repère du champ (origine = l'axe de l'obus à la surface, tracteur vers −x, +z la terre à labourer), `SHELL` (maquette du 75 : calibre 7,5 cm seule cote vraie, 32 cm fusée comprise ; pièces dans l'ordre de l'axe : corps, ceinture, charge, relais, détonateur, verrous, percuteur, chapeau), `EXPLODE` (ordre de départ, fusée d'abord, verrous en dernier), `BENCH`, `FIELD_SHELL` (yaw 60, pitch 65, ≈ 80 % hors de terre), `HIT`, `TRACTOR` (chevauche la ligne de l'obus), `PLOUGH`, `FIELD`, `SUN`, `SITE` (même origine que le champ : pas de souci de plan lointain).
- `src/world.js` : SET BENCH / FIELD ; `FIRST` fermé (53 nombres, lumière comprise) ; `onAxis(s, tilt)` et `inField(s)` pour viser ; `POSE0` (candidate B), `VIEW` (24 poses) ; `BENCHED`, `STAGED` ; `apply` (le héros re-parenté : `fieldMount` posé par yaw/pitch/`sink`/`heave`, ou `benchPivot` incliné par `tilt` autour du milieu de l'obus).
- Bouchons, API définitive : `model.js` (pièces nommées, éclaté par `makePart`/`explode`, accessoires jumeau / tube / caisse / tablette), `champ.js` (ciel en dégradé, soleil, sol, sillons, haies, autres obus, tranche, site, colonne), `tracteur.js` (tracteur, charrue trois corps, mottes, toi, fourgon, démineurs, piquet).
- `src/main.js` : `acte2b.js` importé ; `far` 120 000 ; chrono T−14,0 → T−0,1 (tobench) → figé → 0 sur « Zéro » → T+6,0 sur « s'arrête », puis figé ; second compteur « Moteur » (Tourne / Coupé, lit `engine` ; consigne DDRM : pas de vibration).
- Squelettes d'actes qui construisent (`acte1`, `acte2`, `acte2b`, `acte3`, `fin`) : à réécrire en entier.
- `index.html` : `data-labels="xl"` présent ; 11 étiquettes (un ou deux mots) ; titre barré « Obus mort » → « Obus qui dort » ; duel « Encore / Jamais » (kicker « Dans ta région ? ») ; prochain dossier 071 « Ta bouilloire », un fait dit par la voix ; retirés : `cta-field` (jamais la réponse tapée), `film` (hors-série).
- `episode.json` : 71 repères vérifiés sur la table de `npm run script` (formes élidées écrites en entier : `scene:l'acier`, `ouvre:l'ouvre`, `principe:d'interrupteur`, `reponse:s'arrête`… ; `repos:quatorze` attrape « 14-18 ») ; `tobench` déplacé à `ouvre-0.12` (13,14, **avant** « Alors ») et `explode` sur « l'ouvre » (14,16) ; `tochute` (`chute:un-0.12`, 65,51) pour laisser le souffle courir sous « Voilà le piège » ; `cover.cam` recalée sur l'éclaté incliné ; `sfx` + 3 coups secs dans les souffles (1,62 · 5,32 · 27,96) ; 3 lignes de `sources` (maquette du 75, destruction reconstituée avec la charge des démineurs, labour reconstitué).
- `npm run check -- 070` passe (0 erreur ; avertissements : boucle des squelettes, contraste du menu d'actes de l'en-tête sur le ciel clair des bouchons à 46 s).

## Planches (4 images lues sur 25)
1. `p1` : 4 candidates + établi + éclaté + vue haute + tranche. Convention vérifiée (nez vers +x/+z, l'obus monte vers la droite vu de +z). Défauts : soleil hors champ, sujet sous la bande, l'éclaté sortait du cadre en haut à droite.
2. `p2` : `SUN` déplacé vers −z, `EXPLODE` resserré (colonne ≤ 64 cm) : l'éclaté incliné à 50° tient dans la largeur ; tranche et colonne = bouchons. Défaut trouvé : l'œil passait **sous le sol** (el −8 avec ty 6).
3. `p3` : œil au-dessus du chaume : l'obus trop enterré, trop petit (≈ 25 %).
4. `p4` : `FIELD_SHELL` remonté (≈ 80 % hors de terre), candidates resserrées : obus ≈ 45–55 % de la largeur sous le titre ; éclairé 28 / 28 / 44 / 34 %.

## Décisions
- **Trois décors et non deux** (la consigne en visait deux) : champ (sol, ciel, tranche, site, colonne) et tracteur (machine, charrue, gerbe, toi, démineurs, fourgon) sont deux lieux de travail ; en un seul fichier, cet agent aurait doublé l'étape. Fusion possible si la jauge l'exige : `tracteur.js` est importé par `world.js` seul.
- **Le principe et le repos sans décor de plus** : le tube du canon, la caisse et la tablette de cheminée sont des accessoires de `model.js` ; « un sur quatre » est fait de trois obus de `champ.js` et du héros que l'acte fait plonger par `sink`.
- **Coupés des `voir`** (le décor ne les tient pas, ou ils mentent) : le tas de munitions au bout du champ (il dirait « on les ramasse » : contraire à la consigne « ne pas déplacer ») ; le front de batteries de canons (remplacé par le tube et l'éclair, puis le champ de 1916) ; la charrette (la caisse cahote sur l'établi) ; le salon (la tablette seule) ; la carte de France du commentaire (le champ et ses obus vus de haut sous le duel) ; « le percuteur à un souffle de l'amorce » (sous-entend un obus armé) ; **la chaîne de la fusée qui part à la destruction** (faux : le pétardement fait partir l'obus par une charge des démineurs, `donor`).
- Couverture provisoire sur l'éclaté incliné (`eclate$`, el 28) : l'acte 2 la propose.

## Poses provisoires (réglées sur bouchons, à recaler par le chef de production)
`POSE0` (candidate B) et **toutes** les poses de `VIEW` : `hook`, `above`, `share`, `fuse`, `system`, `dusk`, `ground`, `you`, `hand`, `cab`, `squad`, `pit`, `blast`, `whole`, `exploded`, `heart`, `section`, `barrel`, `crate`, `twins`, `mantel`. Vues sur bouchons : `hook`/candidates, `whole`, `exploded`, `section`, `twins`, `above`, `ground`, `blast`. Jamais vues : `share`, `fuse`, `system`, `dusk`, `you`, `hand`, `cab`, `squad`, `pit`, `heart`, `barrel`, `crate`, `mantel`. Il n'y a pas de `HAND` dans ce dossier.

## À changer ailleurs
- `scripts/` (`npm run script`) : une option `--words` qui imprime la table mot à mot (lue ici dans `gen/episode.data.js`) — demandée depuis le 021.
- `docs/catalogue.md` : régénérer (`npm run catalogue`) après les décors — un champ labouré, un tracteur agricole et un obus serviront (affaires réelles, courts de la semaine).
- Le contraste du menu d'actes de l'en-tête (`check`) dépend du ciel derrière l'en-tête : `champ.js` garde le haut du dôme sombre ; à relire après les décors.
