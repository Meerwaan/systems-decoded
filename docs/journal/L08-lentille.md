# L08 · lentille.js — journal

2026-11-25. Rôle : `decor`, fichier `episodes/L08-lentille-de-contact/src/lentille.js` (le système plein : les lentilles, la paire de coques et la goutte qui devient lentille, la paire de quartz, la cuvette du contrôle, le blister, le banc). Planches : `.cache/planches/L08/lentille/` (p1 → p4, essais `p*.json`). **32 images lues** (4 planches de 8 : 2 de plus que le budget, faute de compte tenu à temps). `npm run check -- L08` passe.

## Lu

recette-agents, regles-image, `docs/L08-decors.md` (haut + ma section), journal de l'architecte, `plan.js`, `world.js` (REST → AT, VIEW, HAND, buildWorld), mon bouchon, la section c4 et les lignes qui me nomment dans `docs/L08-actes.md`, l'API du kit (`build3d.js`), `makeBall` et `glassMat` de `L07/fibre.js`.

## Décisions

- **Le repère de la lentille** : origine au centre du plan de son bord, axe +y, bombé en haut (contrat). Toutes les sortes partagent **le même œil** : dans ce repère, le sommet du film de larmes est à y = 3,60 (= la flèche de la souple : `bc` 8,6 sur `d` 14). La souple (ajustement 0) épouse l'œil (cornée + larmes, puis sclère, raccordées au limbe) : un film régulier partout. Le verre de 1888 repose sur la sclère et voûte la cornée (deux zones), le PMMA sur la cornée seule. Sur p2, l'agent de l'œil avait déjà posé l'assise à x ≈ −9,6 (cohérent).
- **Les déformations** sont des morph targets de three (profils de tour précalculés, mêmes comptes de points) : rien n'est créé dans `update`. **La coupe** : deux demi-tours (z < 0 gardé, z > 0 ôté par `cut`) et la face de coupe en z = 0, morphée elle aussi (les deux côtés tournés vers +z : p1 montrait le côté gauche noir, corrigé).
- **Le gel** : un verre plein lisible — un corps physique transparent (gris, vernis, `env` 0,7) + une peau additive en matcap faite à la main (bord brillant serré, la boîte à lumière en haut à gauche) sur la même géométrie. Premier jet trop blanc (une coupole lumineuse qui bave) : peau resserrée et baissée à 0,55.
- **Dans le moule**, la lentille est retournée (creux en haut) : FC est la coupelle creuse (sa cuvette donne la face avant, une gorge autour reçoit le surplus, une lèvre, une jupe jusqu'à la palette), BC le dôme qui descend dedans (son rebord passe au-dessus de la gorge, sa jupe monte). La lentille y est à sa taille sèche (`SOFT.dry`), son épaisseur = `MOULD.gap`. **Corps sombres, coupes gris moyen, la lentille la plus claire** (p3 : coupes trop claires, la lentille ne ressortait que par son vert).
- **La goutte** (`dose`) : enfle à la buse (0 → 0,14), se détache (→ 0,2), tombe étirée (→ 0,6, loi u^1,6 pour qu'à 0,45 elle soit en l'air ≈ 28 cm au-dessus de la collerette), s'écrase (→ 0,72), oscille et se pose (→ 1). **`close`** : BC descend en ralentissant jusqu'au contact (0,45), le liquide s'étale jusqu'au bord de l'optique (0,9), le film de surplus sort et l'anneau grossit dans la gorge (0,78 → 1), net à l'extérieur du bord.
- **La prise** (`cure`) : un shader injecté (`onBeforeCompile`) dans le liquide et sa coupe — un front veille du centre au bord, la part prise lumineuse sous `uv`. Sans `uv`, le front passe seul (la scène de la bulle). Avec une bulle, `cure` 1 laisse un trou cerclé de signal.
- **UV** : une colonne de lumière veille tombe dans la jupe de BC sur le dôme (moitié arrière seule en coupe). Quartz : un large faisceau au-dessus, l'anneau de chrome (0,6 d'épaisseur), une colonne étroite (r = masque) dans le quartz jusqu'au liquide ; `mask` fait prendre le centre (front + lueur), `rinse` emporte le liquide resté dehors.
- **Le contrôle** : un fond noir (« stop » du champ sombre) sous la cuvette qui monte avec `dark`, le vernis et la peau de la lentille s'éteignent, l'anneau veille du bord ; défauts = boules signal (1 bulle, 2 poussière + un grain sombre, 3 l'anneau ouvert là où le bord est ébréché). La lentille dérive lentement dans l'eau.
- **Le moule de 1957** est posé sur le banc : je l'ai levé de 5,6 cm **dans mes propres groupes** (et la sorte TORN avec lui), sinon il s'enfonçait sous le banc (p3).

## Les poses (à coller dans `VIEW`, recalées sur le vrai décor)

```js
lens: { ...P, tx: 0, ty: LENS.at[1] + 1.6, tz: 0, d: 40, az: -34, el: 22, ...SHARP }, //            p2 : coupole claire, bord qui accroche, ≈ 40 %
exploded: { ...P, tx: 0, ty: LENS.at[1] + 2, tz: 0, d: 52, az: -30, el: 14, ...SHARP }, //         p1 (à d 80 l'éclaté ne faisait que 32 %)
lensEdge: { ...P, tx: 9.5, ty: LENS.at[1] + 0.3, tz: 5, d: 30, az: -60, el: 12, ...CLOSE }, //     explode 1, named 3 : l'anneau a grandi jusqu'à r 11 (p4, à d 34 il débordait)
lensBack: { ...P, tx: 0, ty: LENS.at[1] + 1, tz: 0, d: 40, az: -20, el: -16, ...SHARP }, //         p2
thickness: { ...P, tx: 5, ty: LENS.at[1] + 3.72, tz: 0, d: 18, az: 0, el: 2, ...CLOSE }, //       cut 1, named 4 : la coupe du centre (barre veille) et la tranche du papier, au même niveau
gel: { ...P, tx: 0, ty: GEL.at[1] + 1, tz: 0, d: 40, az: -36, el: 26, ...CLOSE }, //               p3 à d 52 : le disque ne faisait que 15 %
torn: { ...P, tx: 4, ty: 8, tz: 0, d: 56, az: -30, el: 32, ...CLOSE }, //                        p4 (le moule est levé de 5,6) ; gros plan du déchirement : viser A.lensEdge, d 22
hook4: { ...P, tx: UX + 1, ty: DY + 5.6, tz: UZ, d: 15, az: 6, el: 5, fov: 36, ...SHARP }, //     p4 : la lentille qui prend, un sourire veille entre deux coques grises — la miniature
hook5: { ...P, tx: DX, ty: DY + 24, tz: DZ, d: 50, az: -30, el: -4, fov: 40, ...SHARP }, //       dose 0,45 : la goutte en haut du cadre, la coupelle en bas ; à dose 0,5 : ty DY + 18, d 40
mouldCut: { ...P, tx: VX, ty: DY + 7, tz: VZ, d: 30, az: 0, el: 3, fov: 32, ...CLOSE }, //        p4 : close 0,6, le liquide qui s'étale (lisible)
uvHero: { ...P, tx: UX, ty: DY + 6, tz: UZ, d: 24, az: 4, el: 4, fov: 32, ...CLOSE }, //          cut 1 (non vérifié à ce cadre : entre hook4 et mouldCut)
quartz: { ...P, tx: QUARTZ.x, ty: QUARTZ.y + 8, tz: QUARTZ.z, d: 62, az: 4, el: 6, fov: 32, ...CLOSE }, // cut 1, mask 1 : p2, la meilleure image du jour
demold: { ...P, tx: MX, ty: DY + 20, tz: MZ, d: 80, az: -32, el: 16, ...CLOSE }, //               p4 ; l'anneau ne se voit qu'en coupe (cut 1) ou par-dessous
bathHero: { ...P, tx: BX, ty: DY + 12, tz: BZ, d: 56, az: -30, el: 14, ...CLOSE }, //             p4 : les deux tailles côte à côte, très lisible
scanTop: { ...P, tx: SX, ty: DY + 3, tz: SZ, d: 34, az: -10, el: 68, ...SHARP }, //               p3/p4 à d 50 : anneau ≈ 30 % ; d 34 pour ≈ 45 %
pack: { ...P, tx: KX, ty: DY + 6, tz: KZ, d: 75, az: -32, el: 22, ...CLOSE },
```

Candidates de première image qui me touchent : **hook4** (état de l'architecte, `cure` 0,6, `uv` 1, `cut` 1 ; pose ci-dessus) ; **hook5** (`dose` 0,45 ; pose ci-dessus — la goutte n'y fait que ≈ 10 % de la hauteur : elle ne tiendra pas 40 % de la largeur, une goutte de 2,4 cm sur 60 cm de chute) ; **hook6** (`dark` 1, `defect` 1 ; scanTop d 34).

## Ce qui n'est pas au niveau

- **La lentille sur l'œil** (`sectionCornea`, `fit` ±1, GLASS, PMMA) : pas jugée — l'œil était en cours d'écriture sur p2 (l'anneau signal de `fit` +1 tombait au bon x). À regarder par le chef sur la planche commune.
- **hook4** : la lentille est un trait lumineux (0,25 cm d'épaisseur dessinée) ; lisible à 270 px comme « un sourire vert entre deux coques », pas comme un objet épais. Un fin trait clair vertical en x = 0 traverse les coupes (une couture, très faible) : pas trouvé.
- **La fissure** (`crack`) et les **déchirures** de 1957 : élargies et éclairées après p4, non revues. Le **blister** (`pack`, `pierce`) : vu sur p3 seulement, quand le décor des machines (blocs blancs, grosses lueurs) mangeait l'image ; rendu plus plein depuis, non revu.
- **La chaleur** de BC (`heat`) : invisible sur p4, montée à 0,42 d'encre chaude, non revue.

## À changer ailleurs

- `world.js · VIEW` : les poses ci-dessus (lignes prêtes).
- `oeil.js · A.seat` : l'origine de l'assise = le sommet du film de larmes reculé de 3,60 le long de l'axe (x = `EYE.cornea.apex[0] − EYE.tear + 3.60` = −9,64) — toutes les sortes de lentille sont dessinées pour cette assise.
- `docs/L08-actes.md` · c2 (prague, `kBoit`) : l'eau qui entre dans la coupelle de Prague = **`bath` 0 → 1** sur `ITEM.GEL` (lentille.js le lit là ; aucun autre nombre ne le disait).
- `docs/L08-actes.md` · c3 (bords, `kFermes`) : le moule de 1957 s'ouvre avec **`demold` 0 → 1** (couvercle sur charnière, 105°).
- `docs/L08-actes.md` · c5 (test2) : la cuvette se montre dès que **`scan` > 0** (ou `dark` > 0) ; le moule du créneau (FC, BC, la lentille) se cache dès que `scan` > 0,5, `dark` > 0 ou `blister` > 0.
- `world.js · VIEW.torn` : `ty: 3` → `ty: 8` (le moule de 1957 est levé de 5,6 dans lentille.js).
- `world.js · HAND.c56` (`to: { ...VIEW.pack, tx: ST.reject.x, tz: ST.reject.z }`) : le blister suit le créneau du héros (`heroAt(along)`), pas le bac de rejet — sans `along` réglé pour que le créneau tombe au bac, ce plan ne montre pas l'opercule percé.
- TRIO : lentille.js met le moule à l'échelle ×3 sur le banc et y suspend BC à 16 (×3) au-dessus quand `close` 0 — à recaler sur les deux autres postes de machines.js si l'écart d'échelle choque.
