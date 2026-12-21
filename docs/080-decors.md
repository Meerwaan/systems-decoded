# 080 · La porte du lave-linge — les décors

Contrat : `episodes/080-porte-lave-linge/src/plan.js` (sans import, centimètres, échelle vraie), `src/world.js` (`FIRST`, `VIEW`, `BENCHED`, `STAGED`, `SECTION`, `coast`, `apply`). Le plan des plans : `docs/080-actes.md`. Chaque agent lit ce haut commun et **sa** section. Les bouchons gris ont l'API définitive : on les remplace, on garde ce qu'ils rendent.

## Le haut commun (à lire par les quatre)

- **La barre : `docs/standard-064.md`** (planche à côté de `docs/standard/064-planche.jpg`, 270 px). **Le héros** : un lave-linge à hublot **blanc, plein, peint**, son grand hublot allumé de l'intérieur, le linge flou plaqué dans un tambour inox lancé. **Le lieu** : la buanderie d'une vraie maison, le soir, carrelage au sol. Jamais une grille dans le noir, jamais une carcasse en fil de fer (c'est ce qui fait reculer le 057).
- **La lumière a deux endroits** : le plafonnier opalin (`LAMP`, blanc chaud, devant à gauche : la clé du kit vient de là) et **la lampe dans le tambour**, qui sort par le hublot, dessine l'enfant en contre-jour et pose une flaque ronde sur le carrelage.
- **Le repère** (vérifié sur planche) : origine au sol sous la machine ; +x la droite de qui la regarde, **+z sort de la machine vers toi**, −z le mur (z −32). **az 0 : caméra devant, face au hublot ; az −50 : devant à gauche (côté lampe), +z file vers la droite de l'image ; az +50 : devant à droite (côté verrou).** Porte : charnière à gauche, poignée et crochet à droite.
- **Il n'y a pas d'établi** : l'autopsie reste dans la pièce. Sur « Alors… » le verrou est montré en `SHOW`, devant le hublot, dans l'axe d'une caméra à az −46 et tourné de `SHOW_YAW` : **le hublot flou et allumé est son halo**, le tambour tourne derrière, la pièce tombe en pénombre (`place` 0,3, jamais 0). Garder le hublot clair et les pièces lisibles devant.
- **Le néon ne marque que ce qui change d'état** : `signal` = la lame et la résistance chaudes ; `veille` = le voyant de marche, le petit témoin `live` du verrou à la première image. Tout le reste est éclairé. Le contre-jour vert du kit est remplacé par un blanc chaud dans `world.js`.
- **Le mécanisme, exact, et lui seul** : la résistance chauffe → le bilame se courbe → **il abaisse un cliquet qui entre dans la fente du coulisseau** → le coulisseau ne peut plus bouger → il retient le crochet. **La lame ne touche jamais le crochet.** Le sens de la courbure n'est ni dit ni étiqueté.
- **À ne pas montrer** (`docs/faits/080-*.md`) : aucun capteur ni fil entre le tambour et le verrou ; aucune marque, aucun texte sur les objets ; aucune température ; personne de blessé ni d'avalé ; pas d'eau qui coule.
- **`solid()` du kit grave des anneaux d'usinage** (`finish`) : les grandes tôles des bouchons sortent rayées. `material.userData.finish = false` sur la carrosserie, les murs, le carrelage, le linge, le plastique, les habits ; on le garde sur les petites pièces métalliques. Si des rayures restent, c'est l'ombre : `normalBias` dans `world.js`.
- **Les règles** : `docs/recette-agents.md`, `docs/memoire/regles-image.md`. `update(p, time, px)` seize fois par image, rien d'alloué, `time` seulement, aucun `Math.random`. Journal `docs/journal/080-<fichier>.md`. Planches dans `.cache/planches/080/<fichier>/`, jamais `renders/`.
- Le **décorateur** viendra après (`habillage.js`, importé par `buanderie.js`) : voir la dernière section ; n'ajoutez pas d'accessoires hors de vos listes.

## buanderie.js

**Ce qu'il construit** : la pièce et la machine, tout **plein, échelle vraie** (`ROOM`, `CAB`, `PANEL`, `DOOR`, `HANDLE`, `DRUM`, `SOCKET`, `PLUG`).
- **La pièce** : sol en carreaux de 20 cm (deux tons proches, joints creux, légers écarts de teinte, reflet doux du hublot : satiné, pas miroir) ; mur du fond peint avec un soubassement de faïence, plinthe ; mur de droite avec une **porte entrouverte sur un couloir plus sombre** (la profondeur), mur de gauche ; le plafonnier opalin. Rien devant z 280 (la caméra recule jusque-là).
- **La machine** : carrosserie blanche laquée aux arêtes arrondies (dégradé lisible, reflet doux), joints de tôle, plinthe et trappe de filtre, bac à lessive, bouton, écran éteint sans texte, voyant de marche (`power`), quatre pieds. La face avant est **percée** au hublot et autour du verrou.
- **La face autour du verrou** (`pane`, x 19,8–29, y 38–54) : 0 tôle peinte → 1 verre avec sa tranche claire de tôle coupée. À 0,7 (première image), on devine le verrou. À `pane` 1, ce qui gênerait la vue vers le tambour derrière le verrou (tôle, cuve, joint) s'efface aussi ou passe en verre : c'est la coupe du climax.
- **La porte** : anneau chromé ou gris épais, **verre bombé très clair** (on doit voir le linge), poignée verticale à droite. Elle pivote sur `DOOR.hingeX` (`door` en degrés, 0–24) et **tremble** dans son cadre (`tremble` : 2 à 4 mm, irrégulier, jamais un clignotement). Derrière, le joint gris en soufflet. **Le crochet n'est pas à toi** (verrou.js le dessine et le déplace avec `door`) : laisse son passage libre.
- **Le tambour** : inox perforé, trois aubes, **le linge** (draps clairs, une ou deux pièces sombres). `spin` 1 : anneau de linge plaqué, **étiré en traînées** (texture filée dans le sens de la rotation, jamais des trous qui scintillent) ; vers 0 : bosses et plis nets, le linge retombe en bas. `angle` en tours (calculé par world.js) fait tourner le tout. Pars des fonctions tambour et linge de `episodes/057-machine-a-laver/src/model.js` (l. 80–130 textures, 400–475 formes, 800–815 mise à jour) : **recopie-les, n'importe pas `buildSystem`** (il construit une machine de verre entière). De la buanderie du 030, rien : ses rayons X feraient reculer la planche.
- **La prise et la fiche** (`SOCKET`, `PLUG`) : prise murale carrée, fiche à deux broches, câble souple jusqu'à l'arrière de la machine ; `plug` 1 → 0 : la fiche sort droit de `PLUG.out` cm et reste là, le câble suit ; aucune main.
- **Les lumières de la pièce** : le plafonnier (× `place`), la lampe du tambour (`lamp`, une vraie lumière dans le tambour, ombre de l'enfant au sol). Le bouchon est réglé à la louche ; écris dans ton journal ce que `world.js` doit garder de la clé et de l'hémisphère. **Le haut de l'image (y < 410) reste sombre ou calme derrière l'en-tête** : `check` y refuse un fond clair.

**API** : `buildBuanderie() → { group, door, A, update(p, time, px) }`. `A` : `porthole drum handle panel socket plug lamp lock`. **Lit** : `place lamp angle spin tremble door pane power plug`.

**Les images à réussir** (poses de `world.js`) :
1. `POSE0` : hublot énorme, linge en traînées, porte qui tremble, carrelage qui fuit sous la machine. ≥ 40 % éclairé.
2. `VIEW.scene` : la machine de trois quarts gauche au ras du sol, la flaque de lumière du hublot sur les carreaux.
3. `VIEW.lock` (`pane` 1, `spin` 0) : hublot et tambour à l'arrêt, le verrou visible dans la tôle ouverte.
4. `VIEW.plug` (`plug` 1 → 0, puis `lamp` 0).
5. `VIEW.exploded`, `VIEW.profile` avec `BENCHED` : **le hublot comme halo**, rond, clair, flou, le tambour qui tourne visible dedans.
6. `VIEW.climax` avec `SECTION` : derrière le verrou, le linge et le tambour qu'on reconnaît (sur les bouchons ce sont des ballons).
7. `VIEW.open` : la porte qui s'ouvre (`door` 0 → 24), le linge derrière.
8. Le ralenti : `spin` 1 → 0 sans rupture d'aspect entre flou et net.

**Propre au dossier** : c'est le héros ; fais-le d'abord juste (proportions d'une vraie 60 cm), puis beau.

## verrou.js

**Ce qu'il construit (neuf, le système)** : le verrou de porte, 4,4 × 9,6 × 3,2 cm, dans **son repère** (+z vers la porte = l'axe de montage, +y en haut). Plein, métallique ou plastique moulé, arêtes claires, ombre portée. Les pièces (`STACK`) :
- **hook, le crochet** : acier, en J, son épaulement pris sous le bord de la bouche du coulisseau. Il appartient à la porte : `hook` (cm, calculé depuis `door`) l'éloigne en +z.
- **cover, le capot** : plastique gris moyen, nervures, fente du crochet, deux vis, connecteur.
- **slide, le coulisseau** : plaque d'acier clair à deux fenêtres, **la bouche** (le crochet) et **la fente** (le cliquet). `slide` 0 retient → 1 descend de `SLIDE.throw`, d'un coup, poussé par un petit ressort visible.
- **pawl, le cliquet** : pièce claire, bien lisible, qui entre dans la fente : sa position ne dépend que de `pawlOf(bend)`.
- **blade, le bilame, LE CŒUR** : deux métaux collés de teintes franchement différentes (laiton chaud, acier clair), pied serré en bas, tête libre qui pousse le cliquet ; courbure continue avec `bend` (exagérée, `BLADE.throw`). `heat` : gris-laiton → lueur signal dans la masse (dégradé du pied vers la tête, jamais l'aplat rose du bouchon). `layers` 0 → 1 : les deux couches se distinguent (un filet entre elles) et l'une **dépasse** l'autre en bout.
- **ptc, la résistance** : pastille céramique sombre entre deux lames ; `power` la fait rougeoyer.
- **contact** : petite lame de cuivre et son plot, sans étiquette ; se ferme quand le cliquet est entré.
- **case, le boîtier** : fond, nervures, logements ; `section` enlève le capot et les deux flancs, tranches claires.

**L'éclaté** (`explode` 0 → 1, linéaire ; `EXPLODE` dit la course et le départ de chaque pièce) : **le plan le plus soigné du film**. Sur l'axe z, en cascade de l'extérieur vers le cœur, sans rebond (`expo.out`), du vide entre les pièces, aucune ne cache la lame, le crochet finit hors de la zone des boutons. À `explode` 0 l'assemblage est jointif et juste. Compare ta planche à l'ouverture du 064 et à celle du 059.

**API** : `buildVerrou() → { group, parts, A, update(p, time, px) }` ; world.js pose et tourne `group`. `A` : `hook slide pawl blade bladeTop ptc contact case`. **Lit** : `seat explode section live power heat bend slide layers solo hook place`. `live` : le petit témoin vert au bord du boîtier (première image). `solo` : tout s'efface sauf la lame.

**Les images à réussir** :
1. `VIEW.show` (`BENCHED`) : le boîtier fermé, objet désirable, crochet pris dedans, hublot derrière.
2. `VIEW.exploded` (`explode` 0 → 1, huit instants) : les pièces lisibles à 270 px, la lame la plus éclairée.
3. `VIEW.profile` (`section` 1) : **en un regard** crochet, coulisseau, cliquet, lame, résistance, aux cinq états : libre (`bend` 0, `slide` 1), crochet pris (`slide` 0), chaud et verrouillé (`bend` 1), qui refroidit (`heat` 0,3, `bend` 1), qui lâche (`bend` 0 puis `slide` 1).
4. `VIEW.blade` (`solo` 1, `layers` 1, `bend` 0 → 1) : les deux métaux, la courbure évidente.
5. `VIEW.climax` (dans la machine, `SECTION`, `door` 0 → 6) : lame qui se redresse, cliquet qui sort, coulisseau qui claque, crochet qui part. **Le plan le plus fort du film.**
6. `VIEW.lock` (`pane` 1) : petit mais reconnaissable.

**Propre au dossier** : le coulisseau ne bouge que si `bend` < 0,35 ; si un acte te demande autre chose, écris-le. La matière prime sur la lueur : une émission trop forte efface la pièce.

## enfant.js

**Ce qu'il construit** : un enfant de 4–5 ans, **ENTIER**, 108 cm, habillé (haut uni clair à manches longues, pantalon sombre, chaussettes), cheveux courts, proportions vraies (tête ≈ un cinquième de la hauteur, épaules étroites, petites mains). Ni mannequin de bois, ni capsules. Vu **de dos ou de trois quarts dos** : le visage est tourné vers la machine, on n'en voit que l'oreille et la joue en contre-jour ; ne sculpte pas d'yeux.
- Idiome à reprendre (lire, recopier, ne pas importer) : `episodes/067-freinage-urgence/src/personnages.js`, `makeChild` l. 278 et suivantes (vêtement au tour, plis, tissu) ; mains à doigts refermés de `episodes/074-vitre-electrique/src/habitacle.js` l. 306–445.
- **Deux poses** (`KID.pull`, `KID.wait`) mêlées par `grip` : 1 = arc-bouté, pieds calés près de la machine, fesses en arrière, bras tendus, les deux mains **refermées** sur la poignée (`HANDLE`) ; 0 = il a lâché, debout, bras le long du corps, il attend. Entre les deux, un geste crédible (il ouvre les mains, se redresse, recule d'un pas). `pull` 0 → 1 : l'effort (il s'incline davantage, les épaules montent, un à-coup toutes les ≈ 1,2 s ; les pieds ne glissent pas). `tremble` : les bras prennent le tremblement de la porte. Pendant `pull`, **le haut du crâne reste sous y ≈ 80 cm** : au-dessus, il passe derrière le titre-choc.
- La lumière : le hublot le découpe (liseré chaud sur les bras, la joue, le bord du vêtement), son ombre part vers la caméra sur le carrelage.

**API** : `buildEnfant() → { group, A, update(p, time, px) }`, ancres `head chest hands`. **Lit** : `kid grip pull tremble door`.

**Les images à réussir** : 1. `POSE0` (l'effort lu en un tiers de seconde, silhouette détachée du blanc de la machine). 2. `VIEW.scene`, `pull` 0,4 → 1. 3. `VIEW.open`, `grip` 1 → 0, puis il attend, la porte s'ouvre devant lui. 4. Candidate D (vu à travers le verre, dans l'ombre : aucun trait du visage). **Jamais** de gros plan sur la main ou le visage ; jamais blessé, jamais la tête ni le bras dans le tambour.

## route.js

**Ce qu'il construit (4 s, beat `abo`)** : une route départementale au soir, **un radar tourelle type** sur son mât (≈ 4 m en tout, cabine en forme de tour, face vitrée sombre, aucune marque), une voiture qui passe. Son repère à lui (`ROUTE`) : origine au pied du mât, la route le long de z, la voiture va vers −z.
- La voiture : **celle du 067 importée telle quelle** (`buildVoiture` de `../../067-freinage-urgence/src/voiture.js`, rôle `hero`), enveloppée comme `episodes/072-feu-rouge/src/vehicules.js` l. 205–345 ; phares allumés doux. `car` = mètres avant le mât (45 → −6).
- La route : bitume à grain, ligne, accotement d'herbe, glissière ou piquets, lisière et **horizon au soleil couché** (la lumière vient de là, contre-jour) ; ciel en dôme. L'asphalte peut venir de `072/carrefour.js` (`asphaltMaterial`). Pas de pluie.
- **Interdit** : éclair, flash, infrarouge, faisceau, cadre de suivi, plusieurs voitures (réponses du 081).

**API** : `buildRoute() → { group, A, update(p, time, px) }`, ancres `turret mast car`. **Lit** : `car`. `world.js` met la clé à 2,2 et l'hémisphère à 0,5 dans ce lieu : dis ce que tu veux à la place.

**L'image à réussir** : `VIEW.route`, `car` 45 → −6 : la tourelle nette juste sous le panneau (qui couvre y 436–850), la voiture qui arrive de l'horizon et passe sous elle, au-dessus des sous-titres. **Propre au dossier** : décor court, 25 appels au plus ; la tourelle resservira au 081, sculpte-la bien, garde la route simple.

## habillage.js (décorateur, après les quatre)

Dans la buanderie seulement, exporté `dressBuanderie(group)` et appelé par `buanderie.js` : panier à linge et serviettes pliées à gauche, bidon de lessive sans étiquette sur une étagère au mur du fond, tuyaux d'eau derrière, une paire de petites chaussures d'enfant, un torchon à une patère, interrupteur, trace d'usage sur les joints. Rien entre la caméra et le hublot (secteur az −50 → +60, rayon 240), rien sur le passage de l'enfant (x 5–50, z 35–110), rien de clair derrière l'en-tête. Vérifier `POSE0`, `VIEW.scene`, `VIEW.open`, `VIEW.plug`, `VIEW.exploded`.
