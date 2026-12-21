# La recette d'un acte (chaîne courte)

Ce que reçoit tout agent qui monte un acte (`acte1.js`, `acte2.js`, `acte3.js`, `fin.js`) — le type `acte` (`.claude/agents/acte.md`) ; un plan à corriger après le brouillon passe au type `retoucheur`. Un long a son type `chapitre`. Elle complète `docs/recette-agents.md`, dont le cadre s'applique en entier : un fichier par agent, pas de sous-agent, un journal tenu au fur et à mesure, planches et `essais.json` dans le dossier temporaire de la consigne — jamais dans le dépôt, JAMAIS dans `renders/`.

## À lire, dans cet ordre, et rien d'autre

1. `docs/recette-agents.md`.
2. `docs/<ep>-actes.md` EN ENTIER (le haut vaut pour tous les actes, puis ton tableau), puis `docs/<ep>-actes-maj.md` s'il existe : ce qui a changé depuis que le plan est écrit — **ses lignes priment**.
3. `episodes/<dossier>/src/world.js` (le contrat : `FIRST`, `POSE0`, `VIEW`, `BENCHED`, `STAGED`) et `main.js` (ce que lit l'en-tête).
4. `kit/lib/direct.js`, `kit/lib/blocks.js` : leur API (`grep -n "^export\|^  const [a-zA-Z]* = ("` : les méthodes de `createDirector`, commentées juste au-dessus), pas tout le code.
5. Les journaux des décors et de l'habillage, `docs/journal/<ep>-*.md` (l'habillage est déjà posé quand tu montes : ne cadre pas un plan pour le cacher, signale-le s'il gêne) : ce que fait chaque nombre, **les poses qui cadrent** (pars d'elles : elles ont été vues, celles de `VIEW` ont souvent été réglées sur des bouchons), ce qui n'est pas au niveau.
6. La forme d'un acte : le même fichier dans `episodes/017-irm/src/`. Pour `fin.js` : `kit/template/src/fin.js` aussi — l'ordre de la fin à partir du 018.
7. `episodes/<dossier>/index.html` pour les étiquettes qui existent ; `npm run script -- <ep>` pour la table des repères.

## Le cadre

- **Le minutage est estimé tant que la voix n'est pas enregistrée.** Tout instant vient d'un repère du script (`cues`, `D.times({ nom: "beat:mot" })`), jamais d'un nombre de secondes en dur ; une durée s'écrit comme un écart entre deux repères. La vraie voix recalera tout.
- **Un acte commence par une coupe** dont la pose est complète et dont l'état dit tout (`{ ...STAGED, … }`, `{ ...BENCHED, … }`) : il ne dépend pas de l'acte d'avant. Il rend la main à l'instant où le suivant coupe et ne laisse rien déborder : toute étiquette a fini de sortir avant. L'acte 1 part de `POSE0` et de `FIRST`, sans coupe.
- **`POSE0` et `FIRST` sont choisis avant le montage** (une planche de quatre candidates, lue par celui qui orchestre) et collés dans `world.js` : personne ne les change — la fin compare la dernière image à la première. Si tu penses qu'il le faut, dis-le dans ton message final.
- Tu n'écris que dans ton fichier et ton journal (`docs/journal/<ep>-<ton fichier>.md`). Ni `world.js`, ni `main.js`, ni `index.html`, ni `episode.json`, ni un décor : s'il manque une étiquette, un repère ou un nombre, écris la ligne exacte sous « À changer ailleurs » et dis-le dans ton message final. Ne lance aucun script du dossier temporaire que tu n'as pas écrit.
- Les autres actes sont montés en même temps que le tien : si le build casse dans un autre fichier, attends trente secondes et relance.
- **26 images lues au plus**, par planches de 8, AVEC l'en-tête et les zones de TikTok (sans `--bare`) : le sujet entre y ≈ 440 et 1160, rien d'important sous 1600 ni sous les boutons (x > 905 de y 880 à 1760), une seule chose à la fois en zone haute (436–790) : un chiffre géant, une étiquette ou un panneau.

## La barre

- **Chaque phrase a sa démonstration, sur le mot.** Une image qui illustre « à peu près » est à refaire ; un plan seulement « correct » se refait avant de passer au suivant.
- Acte 1 : un seul mouvement (deux coupes au plus), ça bouge dès l'image 1, la première seconde arrête le pouce sans texte.
- Acte 2 : « Alors… on l'ouvre. » est la phrase signature du compte — seule dans son plan, l'éclaté s'ouvre SUR le mot. Chaque pièce nommée a son geste. Le principe se montre sur la pièce même (la force, le flux, la chaleur), en gros plan ; **le seuil est de retour au 080** (rien de 036 à 079) : « Si tu veux voir… abonne-toi, on y arrive. » ne doit jamais ressembler à une fin : aucun panneau, le mécanisme bouge toujours, la caméra file déjà vers le climax ; sur le mot, le nom du compte s'allume et les chevrons `#rail-seuil` montrent le bouton (`followCall(tl, { from: t.suis, to: t.tozero - 0.1 })`, repère `suis` = `seuil:abonne`, comme dans `kit/template/src/acte2.js`).
- Acte 3 : en coupes. La voix y est hachée, par souffles courts : un plan par souffle, lisible en une demi-seconde ; deux pièces nommées à moins d'une seconde d'écart tiennent dans UN cadre. Le relâchement tombe sur la phrase où le système a gagné : `mood` passe à 0 là, pas avant.
- Fin : chute → ce qui est dû et le commentaire → like → prochain dossier → boucle. Plus rien du sujet ne revient après l'annonce ; depuis le 080, « Prochain dossier : … » ne redemande pas l'abonnement (le seuil l'a fait) ; le panneau « S'abonner pour l'ouvrir » et ses chevrons le montrent. Rien d'un plan ne déborde sur le suivant : un titre a fini de sortir avant la coupe. **La dernière image est la première** : tire les deux côte à côte ; `D.commit` prévient dans la console si un nombre n'est pas revenu — `look` ne l'affiche pas, relis `D.first`.
- Mouvements longs en `sine.inOut` ; une plongée ou un long recul par rapport (`shot(at, durée, pose, ease, fromD)`) ; un quart de tour en une seconde est une coupe ; ce que la caméra frôle est invisible, pas seulement éteint.

## L'ouverture : notre gimmick, au top à chaque film (Merwan, 08/12)

« Alors… on l'ouvre » est la marque du compte (Merwan : « c'est notre gimmick, donc elle doit être au top du top à chaque fois »). Son animation est **le plan le plus soigné du film**, sur chaque film. Un éclaté seulement « correct » se refait.

1. **Le calme, puis le mot.** Sur « Alors… », le sujet entier, plein, éclairé, de trois quarts, presque immobile. La première pièce décolle **sur « ouvre »** (repère `ouvre:ouvre`), ni avant ni 0,3 s après.
2. **En cascade, sur l'axe de montage.** Les pièces se séparent l'une après l'autre (0,06 à 0,12 s d'écart), de l'extérieur vers le cœur, le long de l'axe où elles sont réellement montées. Jamais toutes ensemble, jamais en explosion au hasard, sans rebond (`power3.out` ou `expo.out`).
3. **La caméra accompagne.** Un recul ou un quart de tour lent (`sine.inOut`) garde toutes les pièces dans le cadre 440–1160. Aucune pièce ne sort du cadre, n'en cache une autre au moment où on la nomme, ni ne frôle la caméra.
4. **Lisible à 270 px.** Du vide entre les pièces, des arêtes claires, le halo dessous. Le cœur, la pièce qu'on isole ensuite, est la plus éclairée du cadre.
5. **Fluide.** Aucune image parasite ni aucune saccade de `ouvre` à +2,5 s (`qa` → fluidité). Le blanc sonore de la phrase et la signature juste après restent ceux de `docs/recette-son.md`, règle 4.
6. **Le contrôle.** L'acte 2 tire une planche `look` de 8 instants, de `ouvre` −0,3 s à +2,5 s, dédiée à l'ouverture. Le chef de production la compare à l'ouverture du 064 et à la meilleure des films précédents. Si elle recule, elle se refait avant le brouillon.

## Ce qui s'affiche : le chiffre géant et les étiquettes XL (depuis le 26/11)

Merwan, 25/11 : « des vidéos avec du dynamisme, des trucs qui sont affichés ». Sur Facebook, une partie du fil défile sans le son. Or une étiquette mono de 42 px fait ≈ 10 px sur un téléphone (vignette de 270 px), et les chiffres de la voix étaient des étiquettes de cette taille : sans le son, on ne les voyait pas. Preuve sur une copie du 056 : `docs/scale/1M-30j/upgrade-diagnostic.md`.

- **Le chiffre géant** — `keyFigure(tl, { at, hideAt, value, from, count, decimals, prefix, unit, kicker, tone })` (`@kit/blocks.js`) : le chiffre que dit la voix, en Barlow Condensed 204 px dans la zone haute. Il compte pendant `count` s (0,5 par défaut ; 0 : posé d'un coup) et se pose à `at`, sur le mot : un repère `beat:mot`, 0,1 à 0,2 s avant pour qu'il soit posé quand le mot sonne. `unit` en toutes lettres (« kilomètres-heure », jamais « km/h ») ; trop longue, elle passe d'elle-même sous le chiffre. `kicker` : deux à cinq mots au-dessus, ce que le chiffre mesure (« Dans les écopes »). `tone` : `veille` quand c'est le système qui agit, `signal` pour la menace, `ink` sinon ; `prefix: "≈ "` pour un ordre de grandeur, `decimals` pour une virgule.
  - **Trois à cinq par film** : les chiffres que le spectateur doit retenir (l'enjeu de la scène, le chiffre du principe, le pic de l'acte 3). Jamais un chiffre que la voix ne dit pas ni un chiffre absent de `sources`.
  - **Seul dans la zone haute** : aucune étiquette ni aucun panneau n'y entre tant qu'il est là. Il a fini de sortir avant la coupe suivante (`hideAt` au plus tard sur la coupe ; la sortie dure 0,24 s).
  - **Le sujet est cadré dessous** tant qu'il est là (y ≈ 800 à 1160) : le chiffre ne couvre jamais la pièce dont il parle. Vérifie sur la planche `look` à son instant et 0,3 s après.
  - Il remplace l'étiquette-chiffre (« 6 TONNES » en `chip`) : un chiffre dit n'est jamais affiché deux fois.
- **Les étiquettes XL** — `<div id="root" data-labels="xl">` (le modèle le porte ; court vertical seulement) : le nom de la pièce en Barlow Condensed 62 px, le petit mot en mono au-dessus. `direct.js` les garde dans le cadre sûr (x 88 → 890, y 420 → 1180) quelle que soit l'ancre. Plus grandes, elles se gênent plus vite : jamais l'une sur l'autre ni sur le sujet. Décale `dx` / `dy` plutôt que de les empiler ; si elles ne tiennent pas sans se toucher, le plan en montre moins ou se coupe en deux. Le nom tient en un ou deux mots (« ÉCOPES », pas « LES ÉCOPES DE REMPLISSAGE »).
- Un dossier monté avant le 26/11 n'a ni l'un ni l'autre et ne change pas. Un dossier créé avant mais pas encore monté les prend : l'architecte ajoute `data-labels="xl"` à son `index.html`.

## Le plan-séquence — PILOTE sur le 038, pas encore la règle (05/11)

**Merwan, 05/11 : « on fait un pilote et on compare les deux, puis on voit si on fait pour tous les prochains ; on prend le 38. »** Le 038 seul est monté ainsi ; les autres dossiers gardent la recette ci-dessus tant que les chiffres du 038 (rétention, % qui finissent, comparés au 036 et au 037) n'ont pas tranché. Ce qui suit est la méthode du pilote, à appliquer à tous si elle gagne.

Merwan, 05/11 : « que les événements s'enchaînent, la caméra glisse comme un plan-séquence… que le mec ne puisse pas lâcher le regard ». Son intuition : c'est ce qui bloque sur TikTok.

Mesuré sur le 015, le 037 et le 038 : l'image est quasi immobile (< 4 °/s) **36 % du film**, jusqu'à 20 s de plages figées (toute la fin du 038). Deux causes, toutes deux dans l'écriture de la caméra :

1. **Des `shot` en `sine.inOut` mis bout à bout** : chacun freine jusqu'à l'arrêt sur sa pose avant que le suivant ne reparte. À l'œil : une suite de plans fixes.
2. **« Coupe + poussée de 10 % »** (`cut` puis `shot` vers la même pose, `d` × 0,9) : à 270 px, un plan fixe. Beaucoup sont nés de retouches qui changeaient un mouvement rapide en coupe parce que `qa` le classait « heurté ».

La règle :

- **`D.path([[instant, pose], …], { from, to })`** (`kit/lib/direct.js`) : un seul mouvement qui passe par chaque pose à son instant **sans s'y arrêter** — il la traverse en vitesse et repart vers la suivante. Une clé par idée de la phrase, de 1 à 3 s d'écart ; la première pose complète, les suivantes ne disent que ce qui change. Par défaut il part et arrive lancé (`"go"`) : après une coupe le mouvement court déjà, et il entre lancé dans la coupe suivante. `"rest"` seulement pour se poser (rare). Rien d'autre ne pilote la caméra pendant un `path` (`punch`, `jolt` et `drift` s'y ajoutent).
- **Chaque clé change d'angle, pas seulement de distance** : 6 à 15° d'`az` ou d'`el` de l'une à l'autre. Tourner autour du sujet donne de la profondeur (la parallaxe) ; s'approcher droit devant, à l'écran, c'est une image qui grossit.
- **Une coupe n'est pas un arrêt.** Les plans de part et d'autre bougent ; quand deux lieux se répondent (« Devant… / Derrière… »), les deux mouvements vont **dans le même sens à l'écran et à la même allure** : l'œil lit un seul travelling (038, 54,3 s). Quand c'est possible, pas de coupe du tout : la caméra va d'un sujet au suivant en le suivant (038 : de la commande à toute la coque puis jusqu'à la proue déchirée, 46 → 54 s, d'un seul tenant ; la chute glisse le long de la coque de la fuite jusqu'aux ballasts arrière).
- **Le moment fort se voit en entier, sans coupe dessus.** Couper pile sur le contact (un choc, une explosion, un déclenchement) cache l'instant que tout le film annonce : l'œil voit la coupe, pas le choc (Merwan, 06/11, sur le 038 : « on voit le cut… c'est sur ce genre de détail qu'on fait la diff »). La caméra qui approchait continue d'approcher, le contact arrive dans le cadre, la caméra encaisse (`jolt`, 0,9) et le geste qui suit (la proue qui se plie) se fait dans le même plan.
- **Les plans calmes bougent aussi** : la fin (commentaire, like, prochain dossier) est une orbite lente et continue autour du sujet, pas trois reculs (038 : de 72 à 91 s, une orbite de 90° autour du mont sous-marin).
- **« Heurté » dans `qa` n'est pas un verdict** : la mesure monte avec tout mouvement rapide sur un fond détaillé. Un trajet voulu n'est pas à changer en coupe pour la faire baisser ; seul compte ce que montre l'image (un saut, un flou qui déchire, un reflet qui éblouit). Le 038 réécrit : même pire valeur qu'avant (17,7 contre 17,3).
- **Un trajet change les angles et l'instant où on les voit** : refaire la planche `look` autour de chaque clé — le reflet d'une pièce brillante peut tomber pile sur l'objectif (038, 46,6 s : le capot de la commande ; corrigé en faisant partir le trajet lancé).
- Un chiffre que la voix ne dit pas n'entre ni dans l'en-tête ni dans une étiquette, sauf s'il est sourcé et que le plan le nomme. Les étiquettes sont en capitales : aucune unité à symbole.
- Toi, de près, es un mannequin de verre : jamais en très gros plan, jamais la main seule. Personne n'est blessé à l'image.

## La grille seconde par seconde : ce qui retient (21/10)

Les courbes TikTok du 015 (le meilleur film, ≈ 100 k vues) et du 012 perdent les gens à deux endroits : **la première seconde**, puis **de la fin de l'accroche (≈ 10 s) à ≈ 25 s** — le 015 y perd 19 points, le 012 25. Ce que les films rendus mesurent là (`npm run qa` l'imprime sous « rythme » ; le détail : `docs/scale/3-retention-wow.md`) :

| Instant | Ce que l'image et le son font | Repère mesuré |
| --- | --- | --- |
| 0 → 0,5 s | l'image bouge dès l'image 1 **et le sujet reste dans le cadre** ; un son qu'un téléphone joue avant le premier mot (`hit`, `swish`) | mouvement de la première demi-seconde : 015 9,8 · 010, 013, 014 3,3 à 3,7 · 024 2,7 · 025 1,4 · 012 1,3 |
| 0,5 → 10 s | l'accroche : chaque phrase a sa démonstration ; le mot sur lequel elle se retourne **frappe** (`D.punch` + `hit` dans le souffle qui suit) | |
| 10 → 25 s | la scène est une **deuxième accroche** : un changement toutes les 2 à 3 s (un geste, une coupe, une étiquette, un mouvement de caméra) — **aucune plage lente de 2 s** (mouvement < 1) ; un son dans le souffle qui suit chaque mot-clé ; « Alors… on l'ouvre » dans un quasi-silence (`suck` puis `hush`) ; le clic de chaque pièce de l'éclaté | attaques qu'un téléphone entend, 0 → 25 s : 010 18 · 015 3 · 025 2 avant le 21/10, 21 après |
| portes d'acte | une coupe ou un changement franc d'échelle, et son coup (`hit`) dans le souffle | |
| fin | la question du commentaire : si c'est un choix que dit la voix, **`duelCall`** ; jamais la réponse tapée à la place du spectateur | commentaires TikTok : 0,5 pour 1 000 vues |

**L'autopsie ne quitte pas l'histoire (080, repris le 22/12 ; Merwan : « faut le mettre au niveau pour qu'il perce »).** De 16 à 31 s, le film montrait le même boîtier dans la pénombre, puis une lame de 10 % de la largeur, sans personne à l'image. Quatre règles, gratuites :
1. **Le mécanisme se montre en marche dans la machine dès que c'est possible** (ouvert en coupe, le danger lancé juste derrière) ; seul devant un fond sombre, c'est pour un gros plan de deux secondes.
2. **La personne en danger revient une fois au milieu de l'autopsie**, sur le chiffre de l'acte (« environ deux minutes » : l'enfant qui tire toujours).
3. **Une pièce longue et fine se couche en travers du cadre** (`roll` 42) : la lame passe du bâton à la largeur entière.
4. **La chute est en pleine lumière et refait le geste** (la lame refroidit, se redresse, clac), jamais une pose sombre sous un titre barré.
Et le titre-choc ne donne pas la bonne nouvelle : « Porte bloquée » rassurait, « Et si la porte *s'ouvre* ? » inquiète.

**Les dispositifs, une ligne chacun** (en option : sans eux, un film reste ce qu'il était, image et son à l'octet près) :
- `D.punch(t.mot, 0.06)` — **le mot qui frappe** : l'objectif se resserre de 6 % en 0,08 s, tient, relâche. Un par phrase au plus, sur son mot-clé (`*mot*`, `+mot+`), jamais deux à moins d'une seconde, **jamais sur une coupe** (il a relâché avant : `{ hold, down }` plus courts), jamais sur l'image 0.
- `glide(s0, s1)` (`@kit/direct.js`) — **la rampe de vitesse** de la première image : `shot(0, …, pose, glide(3, 0.5))` part à trois fois sa vitesse moyenne. **À vérifier à 0,3 et 0,7 s avec `look` : le sujet ne doit pas sortir du cadre** (essayé sur le 025 : le sanglier glissait hors champ à 0,7 s — pas gardé). Si la caméra suit un objet qui avance, c'est l'objet qui doit faire la rampe, pas la caméra seule.
- `D.captionStyle({ hit: 0.25 })` — **le mot-clé du sous-titre** arrive 25 % plus gros et se pose, à sa place (la ligne ne bouge pas). Une fois, n'importe où dans un acte (le modèle l'appelle dans `acte1.js`).
- `duelCall(tl, { from, aAt, bAt, to, toneA, toneB })` (`@kit/blocks.js`, balisage `#duel` dans `index.html`) — **la question du commentaire en deux réponses**, chacune allumée sur son mot (deux repères), le curseur qui attend sous « À toi ». Le film ne répond jamais à la place du spectateur (le 025 tapait « APRÈS » : c'est le « LES MASSES » du 022).
- Le son (`episode.json` → `sfx`, synthétisé par `scripts/sfx.mjs`, tout entre 600 Hz et 5 kHz : ce qu'un téléphone joue) : `hit` (le mot-clé, une coupe, un titre barré) · `click` (une pièce qui se pose, une lumière qui s'allume) · `swish` (un mouvement rapide de caméra) · `screech` (des pneus qui lâchent) · `suck` (la respiration avant « Alors… », elle s'arrête net) · `hush` (tout l'habillage recule de `depth` dB entre deux instants : le silence autour de la phrase signature, le temps arrêté) · `impact` avec `crack: 1` (le craquement à 2 kHz forcé, sinon un impact sous −14 dB est muet sur un téléphone ; `crack` est une option d'`impact`, pas un `type` : `sfx.mjs` refuse `type: "crack"`).
- **Jamais un son sur un mot.** Un son se pose dans le souffle qui suit le mot qu'il ponctue (les trous de la voix : `npm run script` donne les mots, l'écart se lit entre deux mots) ; un son continu (`screech`) tient dans un souffle, pas sous une phrase. `npm run qa` liste « sons posés sur un mot » : la liste doit être vide pour tout ce que tu ajoutes. Mesuré sur le 025 : l'habillage est 2,5 dB plus bas sous les mots qu'avant, et 9,5 dB plus haut dans les souffles.

## Avant de rendre

`npm run check -- <ep>` ne montre aucune erreur qui vienne de ton acte.

## Ce que tu rends

Ton fichier, qui passe au build ; et un message final de **douze lignes au plus** : ce qui est monté ; les plans un cran en dessous, dits franchement, avec leur repère ; « À changer ailleurs » (lignes exactes) ; tes images lues. L'acte 2 propose en plus la couverture de grille : un repère, une pose (`el` ≥ 28) et l'état où tout le système est éclairé et où quelque chose luit.
