# 082 · Sapin qui s'embrase — le plan des actes

Voix réelle 62,3 s, **figée** (`npm run script -- 082`) : ne lance jamais `voice` ni `sons`. Contrat : `src/world.js`. Lis ce haut, puis **ta** section et les coutures voisines. Les actes existent en squelettes qui tournent (coupes, poses, état) : tu les réécris. S'il existe, `docs/082-actes-maj.md` l'emporte sur ceci.

## Le haut commun

- **L'histoire en une image** : deux sapins pareils ; l'un a bu, l'autre pas. Le film cache la réponse jusqu'à « Le sec / L'arrosé ».
- **La caméra ne s'arrête jamais** : `D.path([[instant, pose], …])` dans chaque plan, départ et arrivée lancés, une clé toutes les 0,8 à 2 s. `npm run camera -- 082` ✗ au-delà de 10 % d'image quasi fixe ou d'une plage de 1,5 s. Les squelettes sont à 2 %, avec une plage fixe 33,3 → 34,5 (à reprendre dans acte3).
- **Une coupe se pose dans un souffle, avant sa phrase**, par repère (`D.times`), jamais en dur. Elle dit **tout** son état : `{ ...STAGED, … }` (salon, voisin, couloir), `{ ...BENCHED, … }` (coupe, aiguilles : ajoute `bench: 0` pour les aiguilles), `{ ...TESTED, … }` (labo).
- **Souffles mesurés sur `voix.wav`** (−42 dB) : 1,38–1,57 · 2,31–2,46 · 3,10–3,35 · 5,45–5,62 · 6,68–6,86 · 7,89–8,42 · 10,43–10,67 · 11,35–11,53 · 12,65–13,25 · 14,62–15,23 · 18,45–18,58 · 20,20–20,64 · 24,36–24,57 · 26,39–26,52 · 27,10–27,28 · 30,25–30,44 · 31,58–31,73 · 33,07–33,27 · 33,77–33,96 · 35,51–35,84 · 38,51–38,72 · 40,52–40,71 · 41,20–41,67 · 45,54–46,11 · 46,48–46,70 · 47,53–47,69 · 48,24–48,36 · 50,71–50,90 · 51,60–51,78 · 53,22–53,73 · 56,28–56,46 · 57,29–57,48 · 59,87–60,26 · 61,51–fin. La voix part 0,03 à 0,17 s **avant** les repères de début de phrase.
- **« Alors… on l'ouvre. » est seule dans son plan** : `tobench` 13,22, l'éclaté sur `explode` = `ouvre:ouvre` 14,24.
- **Le mot qui frappe** (`D.punch(t, 0.06)`, un par phrase, jamais sur une coupe) : `feu` 1,00 · `brasier` 2,63 · `tronc` 6,40 · `dehors` 10,09 · `bue` 12,47 · `coupe` 19,70 · `sèche` 24,67 · `sapins` 35,19 · `mégawatts` 37,97 · `éteint` 40,86 · `soif` 42,59 · `casse` 52,90.
- **Une seule chose dans la zone haute** (436–790) : titre-choc jusqu'à 3,25 (sortie comprise), puis étiquette, chiffre ou panneau ; sorti avant la coupe. Étiquettes (index.html, XL) : `chip-guirlande chip-18` · `chip-canaux chip-branche chip-aiguille chip-coupe chip-vapeur` · `chip-sec chip-arrose` · `chip-niveau`.
- **L'en-tête** (main.js, rien à faire) : T+5 → T+30 s sur « brasier » ; chez le voisin T+3 → T+9 ; la scène repart à T+8 ; presque tenu pendant l'autopsie ; **0 sur « Zéro », 31 sur « secondes », et il s'arrête là**. Second compteur : à qui est le sapin (Le tien, Le voisin, Un essai, Ouvert).
- **Fait** : aucun geste ni source d'allumage ; personne en gros plan, aucun doigt ; l'eau dans l'aubier seulement ; la cause du bouchage ni dite ni étiquetée ; aucun « 12 h » ; « 30 s » = le pic de l'arbre, jamais « le salon détruit » ; ni « NIST » ni logo à l'écran ; aucun pourcentage « sûr ».
- `D.captionStyle({ hit: 0.25 })` est déjà dans acte1. Poses de `VIEW` **réglées sur des bouchons** : pars de celles que rendent les journaux des décors.

## Les chiffres géants (`keyFigure`, trois)

| Repère | Valeur | Unité | Au-dessus | Ton | Sortie | Source | Le plan dessous |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `principe:10` −0,1 (25,57), `prefix` « < », `count` 0 | 10 | pour cent d'eau | Aiguille sèche | signal | 26,91 | NIST 2010, moins de 10 % | l'aiguille brune, sous y 800, la verte hors cadre |
| `reponse:31` −0,05 (36,68), `from` 22, `count` 0,3 | 31 | secondes | Sapin sec | signal | 37,49 | NIST TN 2131, pic à 31 s | le feu passe les deux tiers |
| `reponse:7` (37,77), `count` 0 | 7 | mégawatts | Sapin sec | signal | 38,49 | NIST TN 2131, 7 362 kW | l'arbre entier en feu, cadré dessous |

« 30 s » est dans le titre-choc : pas de chiffre géant à l'accroche. Les deux derniers se suivent : 0,28 s de vide entre eux.

## acte1.js

01 MENACE ; **0 → 13,22** (`tobench`). Entrée : `POSE0` et `FIRST`, sans coupe.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 0 → 3,27 | « Ton sapin prend *feu*. Trente secondes : un *brasier*. » | `POSE0`, au ras du parquet : le feu est déjà dans le tiers bas et **monte dès l'image 1** (`burn` 0,34 → 1 à 2,75, accéléré : chaque mot le trouve une branche plus haut) ; la caméra approche jusqu'à « feu », puis recule en montant devant la chaleur ; sur `brasier` l'arbre entier, `punch` | arbre 85 → 95 % de la largeur |
| 3,27 → 6,83 | « Chez ton voisin, le même s'éteint +tout seul+. Tout s'est joué sous le *tronc*. » | **coupe 3,27 sur le même cadrage** (`VIEW.low` = `POSE0`), `SET.VOISIN`, `dry` 0, `lick` 1 : tout pareil sauf la maison, l'arbre vert, la petite flamme ; on s'en approche, elle retombe et meurt entre `éteint` 4,64 et `seul` 5,2, un filet de vapeur ; **sans coupe** on descend le long du tronc jusqu'au pied, plein d'eau, sur `tronc` 6,40 | arbre ≈ 85 %, puis flamme ≈ 15 %, puis pied ≈ 60 % |
| 6,83 → 8,32 | « Le tien, c'est *lequel* ? » | **coupe 6,83** : `VIEW.pair`, `TESTED`, `contour` 1 : deux silhouettes noires, halo signal, halo vert ; la caméra glisse et avance | les deux ≈ 90 % |
| 8,32 → 9,69 | « Une guirlande a lâché. » | **coupe 8,32** (souffle) : `VIEW.garland`, `hang` 1, `burn` 0,24 → 0,4 : la guirlande éteinte pend, le feu est déjà au-dessus ; `chip-guirlande` 8,64 → 9,55 ; **aucune étincelle** | guirlande ≈ 60 % |
| 9,69 → 10,62 | « Tout le monde *dehors*. » | **coupe 9,69** : `VIEW.hall` ; quatre silhouettes sortent (`leave`, elles marchent déjà), la porte se ferme sur `dehors` (`door` 1 à 10,2), la lueur reste dessous ; `chip-18` 10,0 → 10,48 | porte et silhouettes ≈ 80 % |
| 10,62 → 13,22 | « Un seul frein : l'eau que l'arbre a *bue*. » | **coupe 10,62** (souffle) : `SET.SALON`, `burn` 0,42 : on traverse le feuillage qui devient verre (`xray` 0,2 → 1), le tronc apparaît ; sur `l'eau` 11,67 des filets verts, **dans l'aubier**, montent ; ils s'arrêtent bas (`sap` 0,55) ; la caméra plonge vers le pied et ralentit à peine dans le souffle 12,65 | tronc 15 → 45 % de la largeur, plein axe |

**Couture** : le tronc et son pied au centre du cadre ; acte2 coupe à 13,22 sur l'arbre entier, le même axe.

## acte2.js

02 AUTOPSIE — ouvre, eclate ; **13,22 → 20,53**. **Le plan le plus soigné du film** : planche dédiée de 8 instants (13,9 → 15,6) à côté de `docs/standard/064-planche.jpg` avant de monter la suite. Un seul plan, sans coupe.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 13,22 → 14,24 | « Alors… » | **coupe 13,22** : `VIEW.show`, `BENCHED` : l'arbre vert, entier, allumé, sur son halo, **sans feu** ; dérive lente, jamais nulle ; aucune étiquette | arbre ≈ 85 % de la hauteur utile |
| 14,24 → 15,34 | « on l'ouvre. » | `explode` 0 → 1 en 1,0 s, `none` (la cascade est dans `plan.js`) : l'étoile et les étages se soulèvent, **l'ouverture descend l'arbre et la caméra descend avec elle** (d 520 → 252), le tronc quitte son pied, sa moitié s'écarte, la coupe se détache et se tourne vers nous, la branche, l'aiguille ; `VIEW.exploded` à 15,2, et on avance encore. La caméra part 0,05 s avant le mot | pied + coupe + bois + branche ≈ 90 % |
| 15,34 → 17,0 | « L'eau monte par les +canaux+ du bois, » | on suit l'eau : du pied au bois ouvert (`VIEW.wood` sur `canaux` 16,19), `sap` 0 → 0,6 avec la tête de lumière au tiers haut du cadre ; `hiSap` ; `chip-canaux` 16,14 → 16,95 | bois ≈ 40 % de la largeur |
| 17,0 → 18,5 | « la branche, l'aiguille. » | le filet passe dans la branche (`VIEW.bough` 17,45, `sap` 0,8, `chip-branche` 17,25 → 17,66) puis dans l'aiguille géante qui se remplit (`VIEW.needle` 18,1, `sap` 1, `chip-aiguille` 17,92 → 18,57). **Vitesse** : ≈ 120 °/s vers 18 s dans le squelette, à calmer sous 70 : resserre d'abord l'écart des poses | l'organe nommé ≥ 45 % |
| 18,5 → 20,53 | « Seule entrée : la *coupe* du tronc. » | on redescend d'un trait, le long du bois, jusqu'à `VIEW.cut` sur `coupe` 19,70 : le disque clair plein cadre, `hiCut` 1 : l'anneau d'aubier s'allume, le centre reste bois ; `chip-coupe` 19,65 → 20,4 ; `punch` | coupe ≈ 70 % |

**Couture** : un disque clair cerclé de vert, plein cadre ; acte2b coupe à 20,53 sur l'aiguille verte, même vert, même place.

## acte2b.js

02 AUTOPSIE — principe, repos, **seuil** ; **20,53 → 33,23** (`tozero`).

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 20,53 → 24,5 | « Avant de brûler, l'aiguille doit changer son eau en +vapeur+ : ça mange la chaleur. » | **coupe 20,53** : `SET.AIGUILLE`, `VIEW.needles`, `test` 0 : deux aiguilles ouvertes, la verte pleine, la brune presque vide ; `heat` arrive de la gauche dès `brûler` 20,98 ; sur `vapeur` 22,82 la verte souffle (`steam`), `chip-vapeur` 22,8 → 23,5 ; sur `mange` 23,7 le front de chaleur recule d'elle (`heat` 1 → 0,75) | la verte ≈ 85 % |
| 24,5 → 27,23 | « Sèche, moins de dix pour cent d'eau : plus de *frein*. » | **sans coupe**, on descend sur la brune (cadrée sous y 800) : son fond d'eau disparaît (`ember` 0 → 1), **chiffre géant** ; elle rougeoie sur `frein` 26,93 ; `heat` 1 | la brune ≈ 85 % |
| 27,23 → 30,37 | « S'il ne boit plus, il sèche : décoré, *allumé*. » | **coupe 27,23** : `SET.SALON`, le tien vu en verre, `dry` 0, `sap` 0,9 : les filets **s'éteignent** entre `boit` et `sèche`, `days` 0 → 1, `dry` → 0,85, `shed` → 1 ; à `décoré` 29,18 le feuillage redevient plein (`xray` 0) : beau, brillant, sec ; sur `allumé` la caméra entre dans une guirlande | arbre ≈ 90 % |
| 30,37 → 33,23 | « Pour garder le tien debout… +abonne-toi+, et regarde bien. » | **LE SEUIL**. **Coupe 30,37 sur la même ampoule**, dans `SET.LABO` (`TESTED`, `lights` 1) : la caméra **recule sans s'arrêter** et découvre le second arbre à côté, la cloison, le hall ; `abonne` 31,80 : `followCall` (nom du compte, chevrons `#rail-seuil`), les guirlandes s'éteignent ; sur `regarde` elle repart **vers le sol**, vers la pose de « Zéro ». Aucun panneau, aucune étiquette, jamais un arrêt | une guirlande plein cadre → les deux arbres ≈ 90 % |

**Couture** : les deux arbres éteints, face à nous, la caméra qui descend ; acte3 enchaîne à 33,23 dans le même lieu, plus bas : coupe franche, même direction.

## acte3.js

03 RÉPONSE ; **33,23 → 41,61**. **Le climax doit être le plan le plus fort du film** (le plus grand, le plus mobile, le plus éclairé). Une coupe à l'entrée, puis **un seul plan**.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 33,23 → 35,68 | « *Zéro*. Un vrai essai : deux *sapins*. » | **coupe 33,23** : `SET.LABO`, contre-plongée basse, les deux ; une flamme déjà là dans chacun (`burn` 0,1, `lick` 0,6 : pas la même) ; la caméra avance au ras du sol (le squelette est quasi fixe ici : pousse d 640 → 540 et l'azimut de 12°) ; `chip-sec` et `chip-arrose` au-dessus de chaque arbre, 35,08 → 36,0 | les deux ≈ 90 % |
| 35,68 → 38,6 | « Le *sec* : trente et une secondes, *sept mégawatts*. » | la caméra se jette vers le sec et sous lui (fov 42 → 48) pendant que le feu monte de branche en branche (`burn` 0,1 → 1 à 37,5, `power1.in`) ; **31** puis **7** ; à `mégawatts` la flamme lèche le plafond, tout le cadre vire à l'orange, `mood` 1, `gel` ≤ 0,15 ; on **recule sous la chaleur** ; `punch` | le sec ≈ 85 % |
| 38,6 → 40,75 | « L'+arrosé+ : la flamme lèche… » | sans coupe, la caméra **passe devant la cloison** et glisse à droite, encore éclairée par le brasier, jusqu'à `VIEW.lick` sur `lèche` 40,15 (110 à 144 °/s dans le squelette : répartis le trajet sur 38,5 → 40,0) ; `lick` 1, `steam` 1 | la flamme ≈ 25 %, les branches vertes tout le cadre |
| 40,75 → 41,61 | « et +s'éteint+. » | `lick` 1 → 0 en 0,3 s à `trigger` 40,81 ; **`mood` 0 là, pas avant** ; recul lent : l'arbre vert, intact, liseré orange à gauche | l'arrosé ≈ 80 % |

**Couture** : l'arbre vert, ses branches basses et son pied ; fin.js coupe à 41,61 sur ce pied, ouvert.

## fin.js

**41,61 → 62,3**.

| Instant | Phrase | Plan, mouvement, état | Part du cadre |
| --- | --- | --- | --- |
| 41,61 → 45,89 | « Ton sapin peut avoir *soif* les pieds dans l'eau. Une fois à sec, sa coupe se *bouche*. » | **coupe 41,61** : `SET.COUPE`, `VIEW.soak`, `section` 1, `water` 0,9 : l'eau à ras bord, les filets butent sous le tronc et le vert s'éteint au-dessus (`sap` 0,6 → 0 sur `soif`) ; `retitle` « Il boit » barré → « Il peut avoir soif » ; `D.verdict(soif)` ; on s'approche de la coupe, qui se ferme du bord vers le centre sur `bouche` 45,24 (`clog`), sans étiquette | pied et bout du tronc ≈ 90 % |
| 45,89 → 48,3 | « Le tien ? Plie une aiguille. Cassante : » | **coupe 45,89** : `SET.AIGUILLE`, `test` 1 : elles se courbent d'elles-mêmes sur `plie` 46,82 (`bend`), la brune casse net sur `cassante` 47,73 (`snap`) ; aucun doigt | les deux ≈ 80 % |
| 48,3 → 49,09 | « *sors-le*. » | **coupe 48,3** (souffle) : `SET.COULOIR`, `out` 1 : l'arbre sec dehors, sur le perron | arbre ≈ 65 % |
| 49,09 → 50,8 | « Sinon, l'eau au-dessus de la coupe. » | **coupe 49,09** : `VIEW.soak`, `water` 0,1 → 0,95, le trait (`mark`) ; le niveau le passe sur `au-dessus` 49,97 ; le vert repart ; `chip-niveau` 49,9 → 50,65 | pied ≈ 90 % |
| 50,8 → 53,64 | « En +commentaire+ : elle plie… ou elle *casse* ? » | **coupe 50,8** (souffle) : les deux aiguilles, sous le panneau du duel (sujet y 800 → 1160) ; `plie` 52,06 puis `casse` 52,90 ; `duelCall` | ≈ 80 %, sous le panneau |
| 53,64 → 56,39 | « Un +like+, et éteins ta *guirlande* avant de dormir. » | **coupe 53,64** : ton salon, la nuit, vide (`lamp` 0,35, `dry` 0) ; `likeCall` ; la guirlande s'éteint sur `dormir` 55,91 ; reste la nuit à la fenêtre | arbre ≈ 70 %, sous le panneau |
| 56,39 → 60,22 | « Prochain dossier : ta +chaise de bureau+, et le tube de *gaz* qui te porte. » | **coupe 56,39** : `SET.CHAISE` ; elle tourne lentement, on descend vers le tube qui s'éclaire sur `tube` 58,75 (`tube` 1) ; `nextFile` ; **ni éclat, ni explosion, ni chiffre** | chaise ≈ 75 %, sous le panneau |
| 60,22 → 62,3 | « Ce soir, chez toi… » | **coupe 60,22** : ton salon, plus loin et plus à gauche, le feu plus bas (`burn` 0,2 → 0,34) ; retour sur `POSE0` : la dernière image est la première | arbre 60 → 85 % |

## La première image : quatre candidates

Vues sur bouchons (`.cache/planches/082/architecte/p4.jpg`, première rangée) ; à refaire sur les décors finis, avant les actes. Les notes valent pour les cadres : le feu du bouchon lave tout, `feu.js` doit rendre l'arbre lisible ; « éclairé » baissera avec lui. Six points : 1 événement · 2 perspective · 3 menace derrière · 4 forme ≥ 40 % · 5 le système (le pied) visible · 6 bouge par son sujet.

| | Éclairé | 1 | 2 | 3 | 4 | 5 | 6 | Remarque |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A** (`POSE0` actuelle) | 83 % | oui | oui | en partie | oui | oui | oui | le lieu et le pied se lisent ; la plus complète |
| **B** depuis la droite | 72 % | oui | oui | **oui** | oui | non : un cadeau cache le pied | oui | le meilleur contraste (arbre vert sombre contre le feu) ; gagne si le paquet de devant bouge |
| **C** sous l'arbre | 91 % | oui | **oui, la plus forte** | en partie | oui | non | oui | deux paquets au premier plan, plus rien du lieu |
| **D** reculée | 82 % | oui | un peu plate | en partie | oui (70 %) | oui | oui | celle du 081 : la plus reconnue, la moins neuve |

```json
[
 { "at": 0.04, "label": "A", "state": { "burn": 0.3 } },
 { "at": 0.04, "label": "B", "pose": { "tx": 2, "ty": 66, "tz": 0, "d": 205, "az": 30, "el": -13, "fov": 56, "shift": 60, "side": 0 }, "state": { "burn": 0.3 } },
 { "at": 0.04, "label": "C", "pose": { "tx": -4, "ty": 70, "tz": 0, "d": 170, "az": -34, "el": -20, "fov": 66, "shift": 110, "side": 0 }, "state": { "burn": 0.3 } },
 { "at": 0.04, "label": "D", "pose": { "tx": -12, "ty": 84, "tz": 0, "d": 300, "az": -14, "el": -13, "fov": 46, "shift": 60, "side": 0 }, "state": { "burn": 0.3 } }
]
```

Essaie aussi `burn` 0,2 et 0,4 sur la gagnante. Si `POSE0` change, `VIEW.low` (le voisin) change avec elle : c'est le même cadrage, vérifie qu'il tient dans le salon en miroir.
