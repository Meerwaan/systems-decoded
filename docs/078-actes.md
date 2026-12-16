# 078 · L'essuie-glace automatique — le plan des actes

Voix réelle 66,1 s (turbo), instants lus sur `npm run script -- 078` et la table des mots (`gen/episode.data.js`). Contrat : `src/plan.js`, `src/world.js` (`FIRST`, `POSE0`, `VIEW`, `BENCHED`, `STAGED`), `docs/078-decors.md`. Chaque agent lit ce haut commun et **sa** section (`grep -n "^## " docs/078-actes.md`). Les squelettes (`src/acte*.js`, `fin.js`) posent les états clés : à réécrire, pas à compléter.

## Le haut commun

- **La barre : `docs/standard-064.md`** et `docs/recette-actes.md` (la barre, l'ouverture, ce qui s'affiche, la grille). Merwan : « que ça choque les gens avec la qualité et le rythme ». Le héros : **les balais sur le verre mouillé et le capteur derrière le rétroviseur**, sur la voiture blanche du 067, dans une **vraie station de lavage** ; tout plan qui regarde vers l'avant (az ≈ 0) a la porte ouverte et le soleil bas **derrière** la brosse : le contre-jour du film. Rayons X (`coupe`, `cowl`, `xray`) seulement pour voir dedans, une ou deux phrases, puis retour au plein. Le climax de l'acte 3 est le plan le plus fort.
- **Le rythme (consigne du chef)** : jusqu'à 10 s, **un nouveau plan ou un vrai changement d'échelle toutes les 1,5 à 2,5 s** ; ensuite une relance toutes les 4 à 6 s au plus ; **aucune plage quasi fixe de plus de 1,5 s** (`npm run camera`) ; chaque coupe est un raccord (la même forme, la même pièce, le même mouvement). Les plans calmes bougent aussi (`D.path`, clés qui changent d'angle de 6 à 15°).
- **La grille de rétention** : 0 → 0,5 s **le sujet bouge** (les balais balaient, la brosse tourne : ni l'un ni l'autre n'attend l'image 2) ; 0,5 → 10 s une démonstration par phrase ; 10 → 25 s un changement toutes les 2 à 3 s ; chaque porte d'acte est une coupe ou un changement franc d'échelle. **Le titre-choc** (`hookTitle`, « Essuie-glace : le / lavage les *abîme* ») tient la zone haute jusqu'à **5,0 s** (sortie 5,0 → 5,24) : jusque-là le sujet est cadré **sous y ≈ 790**, aucune étiquette, aucun chiffre.
- **Les mots qui frappent** (`D.punch`, un par phrase au plus, jamais sur une coupe, jamais deux à moins d'une seconde, jamais sur l'image 0) : `lavage` 2,25 (`choc`) · `abîmer` 4,92 · `lancés` 7,04 · `capot` 10,34 · `rétroviseur` 12,34 · `pluie` 16,60 · `verre` 20,56 · `photodiode` 23,68 · `totale` 29,80 · `sortie` 31,76 · `balais` 34,36 · `noient` 37,88 · `tranche` 39,80 · `pas` 43,30 · `orage` 47,90 · `Off` 51,66. « Zéro » (36,68) n'a pas de punch : la coupe est à 36,56 — un `jolt` à la place. `D.captionStyle({ hit: 0.25 })` une fois (acte1).
- **« Alors… on l'ouvre. »** (13,68 → 15,04) seule dans son plan : coupe à `tobench` **13,56** sur le capteur entier (`VIEW.exploded` à `explode` 0, `BENCHED`), plein, éclairé, de trois quarts, une poussée lente ; **la première pièce part sur « ouvre » (`explode` 14,72)**, cascade sur la normale au verre (capot, carte, bloc optique, colle : `EXPLODE` décale déjà de 0,09), en 1,1 s, ease `"none"` (chaque pièce a son power3.out et son retard dans capteur.js ; fermeture 1 → 0 en 0,6 s, `"none"`) ; **la caméra pousse** vers `VIEW.explodedClose` : **≥ 60 % de la largeur en fin de cascade**, toutes les pièces dans 440–1160. Planche dédiée de 8 instants (14,42 → 17,22) comparée au 064.
- **L'état et l'en-tête** : `clock` est le chrono (secondes avant les jets sur le pare-brise ; l'en-tête l'affiche, signal de −2 à 0) **et il place le portique** (`gantryZ`) : −6 tenu jusqu'à 9,30 ; en temps réel de 9,30 à 13,56 (→ −1,74) ; tenu pendant l'autopsie ; de −1,74 à 0 entre 34,94 et 36,68 (« Zéro ») ; en temps réel ensuite (+4 à 40,7, +5,8 à 42,81, +12 à 49,05, +18 vers 55,6), tenu après. « Balayages » compte `wipe` (un aller-retour = 1) : les balais vont seuls pendant que tes mains ne bougent pas. Un cycle dure 1,0 à 1,3 s ; `wipe` revient à un entier quand les balais s'arrêtent.
- **La boucle** : la dernière image est `POSE0` / `FIRST` (ta main immobile, les balais qui balaient, la brosse au nez, `clock` −6). `fin.js` revient sur `FIRST` (tous ses nombres) à `toloop` 64,26 et `D.loop` ramène la caméra à `rewind` 64,48.
- **Anti-parasites** : la peinture et le verre reflètent `lavage.env` (tubes, porte lumineuse) — un reflet de tube qui traverse l'objectif se repère sur la planche autour de chaque clé ; les lanières de la brosse et l'eau qui ruisselle bougent vite : **pas de trait sous 1,8 px**, des traînées, jamais de points qui sautent ; ce que la caméra frôle (le rétroviseur, le dossier du siège, les brosses latérales) est **invisible** (`mirror` 0, `driver` 0) — jamais traversé ; une caméra à l'intérieur ne traverse jamais le toit ni le tableau de bord (le verre, oui).
- **Les souffles** (coupes et sons) : 1,56–1,84 · 2,52–2,92 · 3,64–4,07 · 5,24–5,64 · 7,40–7,86 · 8,52–9,30 · 10,58–11,06 · 12,90–13,68 · 14,16–14,60 · 15,04–16,00 · 16,80–17,31 · 18,72–19,00 · 23,04–23,52 · 24,16–24,88 · 25,08–25,56 · 26,44–26,68 · 28,84–29,12 · 30,52–30,68 · 31,96–32,43 · 33,00–33,37 · 35,24–35,44 · 36,28–36,68 · 37,00–37,40 · 38,60–39,17 · 42,56–42,93 · 43,74–44,09 · 48,70–49,17 · 53,90–54,38 · 54,94–55,72 · 56,04–56,50 · 64,04–64,38.
- **Les repères** (`episode.json → cues`, vérifiés) : choc 2,25 · touche 3,40 · rouleaux 4,28 · lances 7,04 · arreter 7,86 · ordre 11,06 · **tobench 13,56** · **explode 14,72** · diodes 17,44 · colle 19,16 · ricoche 21,28 · coeur 22,88 · photodiode 23,68 · toprincipe 24,76 · deg 25,68 · totale 29,32 · goutte 30,81 · torepos 32,31 · calcul 33,48 · sauf 34,97 · tozero 36,56 · jets 37,56 · tranche 39,80 · trigger 41,03 · sous 41,57 · toverdict 42,81 · verdict 43,30 · perdre 45,02 · orage 46,33 · tocta 49,05 · toi 50,28 · off 51,66 · qauto 54,38 · qoff 54,78 · tolike 55,60 · toabo 57,92 · toloop 64,26 · rewind 64,48.
- **Exactitude** : le capteur voit le verre **perdre sa lumière**, il ne compte pas les gouttes ; la photodiode et la jauge ne tombent **jamais à zéro** (`seen` ≥ 0,3) — « Zéro » est le chrono ; les balais partent **sous** la brosse, aucun choc ; aucun nombre de diodes, aucun angle que 45°, « colle optique » à l'écran ; les manuels disent OFF (Polestar, Nissan, Hyundai, Kia), le film ne cite aucune marque.
- **Le son** : la grille `sfx` est posée dans les souffles (impact à `tozero`, à `reponse$+0.02`, à `chute:pluie$+0.04`, signature de boucle à `boucle$+0.02`, montée sur le bus `fx`) ; les six sons `078-*` (brosse, jets, balais, balai-brosse, goutte, manette) sont au `monteur-son`. Rien à ajouter dans les actes.

## Les chiffres géants (`keyFigure`, deux)

La voix ne dit que deux nombres : les deux passent en géant, aucun autre (règle : jamais un chiffre que la voix ne dit pas).

| Repère | Valeur | Unité | Kicker | Ton | Source | Plan sous lui |
| --- | --- | --- | --- | --- | --- | --- |
| `deg` 25,68 (à 25,53, `hideAt` 28,70 : sorti avant le chip de 29,12) | 45 | degrés | L'angle du faisceau | veille | US5414257 (30–60°, 45° de préférence), Wikipedia « Rain sensor » | `VIEW.coupeLow` : le premier rebond et l'arc de 45° à y ≈ 960 |
| `tozero` 36,56 (à 36,56, `count` 0, `hideAt` 37,28 : sorti avant la coupe de 37,28) | 0 | seconde | Les jets sur ton verre | signal | le chrono de l'histoire (reconstitué) | `VIEW.glass` abaissé (`shift` ≈ −220) : la nappe qui frappe le verre sous le chiffre |

## acte1.js

01 MENACE — accroche, promesse, scene ; **0 → 13,56** (`tobench`). Entrée : `POSE0` / `FIRST`. Sortie : coupe de l'acte 2 à 13,56, état quelconque (acte2 pose `BENCHED`). **Huit plans, un toutes les 1,2 à 2,3 s** (consigne : 1,5–2,5 s avant 10 s ; la phrase commande).

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 0 → 1,72 | « Tes essuie-glaces partent seuls, » | `POSE0` (candidate retenue) : les balais balaient dès l'image 1 (`wipe` 0,3 → 1,6), la brosse tourne, poussée lente (d 252 → 225). Rien dans la zone haute (titre-choc) | brosse + balais ≈ 90 % de la largeur, sous y 790 |
| 1,72 → 2,80 | « en plein *lavage*. » | coupe dans le souffle (1,56–1,84) sur `VIEW.skim` : un balai passe sous l'objectif, la brosse roule au-delà — raccord sur le balai. `D.punch` `lavage` 2,25 | balai ≈ 70 % |
| 2,80 → 3,95 | « Personne n'a touché. » | coupe sur `VIEW.hands` (CLOSE) : tes mains immobiles, la manette sur AUTO ; l'en-tête « Balayages » passe à 2 ; pas d'étiquette avant 5,0 (titre) | mains + jante ≈ 65 % |
| 3,95 → 5,52 | « Et les rouleaux peuvent les +abîmer+. » | coupe dans le souffle (3,64–4,07) sur `VIEW.front` : la brosse sur le nez, les bras en haut de course entrent dans ses lanières à `abîmer` 4,92 (`wipe` 0,5 ; **sans contact**) ; punch `abîmer` | voiture + brosse ≈ 85 % |
| 5,52 → 7,74 | « Une lumière invisible les a *lancés*. » | coupe (souffle 5,24–5,64) : la caisse en rayons X (`xray` 0,8, `coupe` 1), le pare-brise de profil depuis l'habitacle côté conducteur (cible `SENSOR.at`, d ≈ 60, az ≈ −80, à régler) : la tête du faisceau zigzague du boîtier dans l'épaisseur du verre (`beam` 0 → 1 de 5,7 à 7,0) ; sur `lancés`, la photodiode veille, les balais repartent ; punch `lancés` | verre + boîtier ≈ 60 % |
| 7,74 → 9,18 | « Qui va les +arrêter+ ? » | coupe (souffle 7,40–7,86) dehors, `VIEW.skim` resserré vers la brosse (`xray` 0) : la brosse grossit sur le capot (poussée d 143 → 110), les lanières lancent l'eau | brosse ≈ 80 % |
| 9,18 → 11,0 | « La brosse roule vers ton capot. » | coupe (souffle 8,52–9,30) sur `VIEW.profile` : **le chrono part** (`clock` −6 → −4,2), la brosse roule vers le capot, les bras montent vers ses lanières ; punch `capot` 10,34 | voiture + portique ≈ 85 % |
| 11,0 → 13,56 | « L'ordre vient de derrière ton *rétroviseur*. » | un seul mouvement (`D.path`) : de dehors à travers le pare-brise (le verre se traverse) jusqu'au boîtier derrière le rétroviseur, de trois quarts, gros plan (`VIEW.sensor` avec `mirror` 1 → 0 à mi-chemin, jamais traversé) ; `clock` → −1,74 à 13,56 ; punch `rétroviseur` 12,34 | boîtier ≈ 50 % à l'arrivée |

**Couture** : sortie sur le boîtier vu de près à 13,56 ; l'acte 2 coupe sur le même boîtier, un peu plus loin (`VIEW.exploded`), même côté (raccord de forme).

## acte2.js

02 AUTOPSIE — ouvre, eclate ; **13,56 → 24,76** (`toprincipe`). Entrée : coupe à 13,56 sur `VIEW.exploded` avec `BENCHED` (`bay` 0,45, `mirror` 0, `driver` 0, `mood` 0), `explode` 0, `clock` −1,74 tenu. Sortie : à 24,76, la photodiode allumée (`beam` 1, `seen` 1).

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 13,56 → 14,72 | « Alors… » | le capteur entier, plein, éclairé (la photodiode à peine visible par son évent), poussée très lente (d 34 → 32) : **presque immobile mais pas figé** (< 1,5 s) | capteur ≈ 45 % |
| 14,72 → 16,0 | « …on l'ouvre. » | **la cascade** sur « ouvre » (`explode` 0 → 1 en 1,1 s, ease `"none"`) ; la caméra pousse de `VIEW.exploded` (d 46) vers `VIEW.explodedClose` (d 39, az −74), `sine.out` 1,2 s ; aucun texte | pile éclatée **≥ 60 %** |
| 16,0 → 17,3 | « Le +capteur de pluie+ : » | orbite lente (az −50 → −40) ; `chip-capteur` (Capteur) ; punch `pluie` 16,60 | ≈ 65 % |
| 17,3 → 19,0 | « des diodes tirent de l'infrarouge, » | `VIEW.board` (CLOSE) : les deux diodes tirent, la tête du faisceau sort (`beam` 0 → 0,12) ; `chip-diodes` (Diodes) | carte ≈ 70 % |
| 19,0 → 21,1 | « une colle optique le fait entrer dans ton verre. » | la pile se referme (`explode` 1 → 0, 0,6 s), la coupe s'ouvre (`coupe` 0 → 1) : la caméra glisse vers `VIEW.coupe` ; le faisceau traverse le bloc optique et la colle, entre dans le verre (`beam` 0,12 → 0,3) ; `chip-colle` (Colle optique) ; punch `verre` 20,56 | tranche du verre ≈ 80 % |
| 21,1 → 22,3 | « Il ricoche dehors… » | `VIEW.coupe`, la caméra suit la tête du faisceau le long du verre (`beam` 0,3 → 0,85) : quatre rebonds sur la face extérieure, la baie floue derrière | ≈ 80 % |
| 22,3 → 24,76 | « …et revient au cœur : une *photodiode*. » | le faisceau redescend (`beam` → 1), la photodiode s'allume veille ; la caméra descend vers elle (`VIEW.board`, la pile refermée vue en coupe) ; `chip-coeur` (Le cœur · Photodiode) de 23,5 à 24,6 ; punch `photodiode` 23,68 | photodiode et rebond ≈ 50 % |

**Couture** : sortie sur la photodiode allumée ; acte2b coupe sur le rebond (`VIEW.coupeLow`), raccord sur le faisceau.

## acte2b.js

02 AUTOPSIE — principe, repos ; **24,76 → 36,56** (`tozero`). Entrée : coupe à 24,76 sur `VIEW.coupeLow` avec `BENCHED`, `coupe` 1, `beam` 1, `seen` 1, `explode` 0. Sortie : dehors, le pare-brise ruisselant, `clock` 0 à 36,68 (acte3 coupe à 36,56).

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 24,76 → 26,68 | « Pourquoi ? À **45** degrés, » | `VIEW.coupeLow` : le premier rebond à y ≈ 960 ; **chiffre géant 45 degrés** à 25,53 ; `angle` 0 → 1 sur `45` (l'arc et la normale) ; orbite lente (az −88 → −80) | rebond + arc ≈ 60 %, sous le chiffre |
| 26,68 → 29,0 | « la lumière est trop penchée pour sortir du verre sec : » | le faisceau frappe la face et repart **en entier** (un éclat bref au point de rebond) ; la caméra recule (d 6 → 9) pour voir deux rebonds ; le chiffre sort à 28,70 | ≈ 70 % |
| 29,0 → 30,6 | « c'est la +réflexion totale+. » | `VIEW.coupe`, tout le zigzag ; `chip-reflexion` (Réflexion totale) de 29,15 à 30,55 ; punch `totale` 29,80 | ≈ 80 % |
| 30,6 → 32,31 | « Une goutte lui ouvre une *sortie*. » | poussée vers le rebond ; la goutte se pose sur `goutte` 30,81 (`drop` 0 → 1, 0,25 s) ; une part de la lumière passe dans la goutte (`leak` 0 → 1, signal), le retour s'amincit (`seen` 1 → 0,75) ; punch `sortie` 31,76 | goutte + rebond ≈ 60 % |
| 32,31 → 33,36 | « Moins de lumière ? » | coupe (souffle 31,96–32,43) sur `VIEW.sensor` + `gauge` 1 : la barre de la jauge passe sous son cran (`seen` 0,75 → 0,6) | capteur + jauge ≈ 55 % |
| 33,36 → 34,85 | « Le calculateur lance les balais. » | coupe (souffle 33,00–33,37) sur `VIEW.ecu` (`cowl` 1) : le fil s'allume (`wire` 0 → 1), le calculateur (`ecu` 1), le moteur (`motor` 1), la tringlerie tourne (`wipe` +1) ; `chip-calcul` (Calculateur) ; punch `balais` 34,36 | calculateur + moteur ≈ 60 % |
| 34,85 → 36,56 | « Sauf que là, tout ruisselle. » | coupe (avant « Sauf » 34,97) dehors, `STAGED` (`bay` 1, `cowl` 0, `mood` 1) : `VIEW.front` ou `skim` — l'arche des jets arrive, l'eau couvre tout le verre (`flood` 0,5 → 0,9, `jets` 0,6 → 1) ; **le chrono repart** (`clock` −1,74 → 0 de 34,94 à 36,68) ; la caméra avance vers le pare-brise | voiture + jets ≈ 85 % |

**Couture** : sortie dehors, sur le verre qui ruisselle ; acte3 coupe dedans sur le même verre (raccord sur l'eau).

## acte3.js

03 RÉPONSE — zero, reponse ; **36,56 → 42,81** (`toverdict`). En coupes, un plan par souffle. Entrée : coupe à 36,56. Sortie : le climax qui court encore à 42,81 (la chute coupe).

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 36,56 → 37,28 | « *Zéro*. » | `VIEW.glass` abaissé (`shift` ≈ −220), `STAGED`, `clock` 0 : **les jets frappent le verre en nappe** (`flood` 1, `jets` 1) ; **chiffre géant 0 seconde** (signal) ; `jolt` sur « Zéro » | nappe ≈ 90 %, sous le chiffre |
| 37,28 → 39,05 | « Les jets noient ton verre. » | coupe (souffle 37,00–37,40) sur `VIEW.coupe` (`BENCHED`, `coupe` 1, `beam` 1, `flood` 1) : la lumière fuit par des dizaines de points (`leak` 1), le retour s'amincit (`seen` → 0,35, jamais 0) ; punch `noient` 37,88 | tranche ≈ 80 % |
| 39,05 → 40,47 | « Le calculateur tranche. » | coupe (souffle 38,60–39,17) sur `VIEW.ecu` (`cowl` 1) : éclair du calculateur sur `tranche` 39,80 (`ecu` 1,6 → 1), le fil, le moteur s'allume, la manivelle part (`wipe` +0,3) ; punch `tranche` | calculateur + moteur ≈ 60 % |
| 40,47 → 42,81 | « Les balais partent… sous la *brosse*. » | **le climax**, coupe sur `VIEW.climax` (`STAGED`, `clock` +3,8 → +5,8, `foam` 1, `motor` 1) : à `trigger` 41,03 les deux bras partent d'un coup et balaient vite (`wipe` +2 en 1,8 s) **sous** la brosse qui tourne sur le haut du verre, gerbes et mousse dans le jour ; la caméra encaisse (`jolt` 0,45 sur `trigger`, sans coupe) et monte avec les bras ; punch `brosse` 41,88 | balais + brosse ≈ 95 % — le plan le plus fort du film |

## fin.js

Chute, ce qui est dû, like, abonnement, boucle ; **42,81 → 66,13**. Entrée : coupe à 42,81.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 42,81 → 46,21 | « Il ne voit *pas* la pluie : il voit ton verre perdre sa lumière. » | `VIEW.pov` (`STAGED`, `flood` 1, `wipe` qui court, `clock` en temps réel) : l'orage sur le verre ; sous le rétroviseur la veille du capteur pulse (`alive`) ; poussée vers le rétroviseur. `retitle` (kicker « Ce qu'il voit », « La pluie » barrée sur `pas` 43,30, « Ton verre s'éteint » à `perdre` 44,97) ; `D.verdict(43,30)` | verre ≈ 90 % |
| 46,21 → 49,05 | « Pour lui, un lavage, c'est un +orage+. » | coupe sur `VIEW.bay` : la baie entière, mousse, jets, le portique sur le toit, le jour à la porte ; orbite lente ; le titre sort à 48,63 ; punch `orage` 47,90 | voiture + portique ≈ 70 % |
| 49,05 → 52,14 | « Qui les arrête ? Toi : les manuels disent +Off+ avant un lavage. » | `VIEW.stalk` (CLOSE, `thumb` 1, `driver` 0) : `chip-auto` (Auto) jusqu'à 51,5 ; **sur `off` 51,66 le pouce bascule la bague** (`stalk` 1 → 0 en deux crans, 0,3 s), `chip-off` (Off) ; les balais s'arrêtent (`wipe` vers l'entier suivant) | manette + pouce ≈ 70 % |
| 52,14 → 55,60 | « En commentaire : Auto… ou *Off* ? » | coupe sur `VIEW.climax` (`thumb` 0) : les balais à plat, la brosse s'en va sur le toit sans les accrocher (`clock` court) ; `duelCall` (A « Auto » sur `qauto` 54,38, B « Off » sur `qoff` 54,78) — **le film ne répond pas** | balais + brosse ≈ 85 % |
| 55,60 → 57,92 | « +Like+ : pour celui qui file au *lavage*. » | coupe sur `VIEW.out` : la voiture sort de la baie dans le jour (`exit` 0 → 700, `jets` 0, `flood` 0,3, `wipe` entier) ; `likeCall` | voiture ≈ 60 % |
| 57,92 → 64,26 | « +Abonne-toi+ : prochain dossier, le tuyau sous ton chauffe-eau… » | orbite lente et continue autour de la voiture au soleil (pas de recul en trois temps) ; `nextFile` (079 « Le groupe de sécurité », fait « S'il goutte, il te protège. ») ; chevrons | voiture ≈ 55 % sous le panneau |
| 64,26 → 66,13 | « Et pendant qu'il goutte… » | coupe sur une goutte qui s'écrase sur le pare-brise (gros plan, `drop` dehors ou l'eau du verre), puis `D.loop` : `FIRST` à 64,26, retour à `POSE0` à `rewind` 64,48 | — |

## Les candidates de la première image

Fichier prêt pour `look --file` : `.cache/planches/078/candidates.json` (poses et états complets, `at` 0,04). Planche sur bouchons : `.cache/planches/078/candidates-bouchons.jpg` — **sans valeur pour juger** (la brosse y est un cylindre orange plein qui couvre tout ; les pourcentages « éclairé » 55 / 91 / 94 / 92 % viennent de lui). **À retirer sur les décors finis et habillés, à côté de `docs/standard/064-planche.jpg`**, barre du chef : **≥ 35 % éclairé**, les balais ou la brosse qui bougent dès l'image 1.

| | A « POV volant » | B « rasant le pare-brise » | C « face basse sous la brosse » | D « contre le verre » |
| --- | --- | --- | --- | --- |
| Pose | `POSE0` : `{ tx −12, ty 118, tz −220, d 252, az −1.8, el −1.1, fov 58, shift −260 }` | `VIEW.skim` + `shift −200` | `VIEW.front` (`shift −150`) | `VIEW.glass` + `shift −220` |
| 1 événement en cours | ✓ balais qui balaient, brosse qui tourne | ✓ un balai sous l'objectif | ✓ la brosse sur le nez, mousse | ✓ |
| 2 perspective basse | ✗ à hauteur d'œil | ✓ rasante sur le verre | ✓ au ras du sol | ✗ |
| 3 menace derrière | ✓ la brosse derrière les balais, le jour derrière elle | ✓ | ✗ la brosse devant la voiture, le jour dans le dos | ✓ |
| 4 forme reconnue, ≥ 40 % | ✓ pare-brise de l'intérieur, rouleau de lavage | ✓ le balai vu d'où on ne le voit jamais | ✓ voiture sous un portique | ✓ |
| 5 système petit mais lisible | ✓ la veille sous le rétroviseur, tes mains | ✓ la fenêtre du capteur au pied du cadre (fragile) | ✗ un point vert minuscule | ✓ (gros : le boîtier au premier plan) |
| 6 bouge par son sujet | ✓ | ✓ | ✓ | ✓ |
| Sujet plein sur son halo | balais sombres sur le jour | **✓ balai plein dans le contre-jour** | **✓ voiture blanche peinte** | balais sombres sur le jour |
| Points | 5/6 | **6/6** | 4/6 | 5/6 |

Ma préférence avant décors : **B**, puis A (qui garde les mains : « Personne n'a touché » s'y lit sans le son). C sort si la brosse continue de cacher le capot.
