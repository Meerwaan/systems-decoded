# 075 · retouche du 13/12 (un seul retoucheur, liste du chef)

Planches : `.cache/planches/075/retouche/` (salon1-5 = candidates du salon, ouv0-1 = ouverture, v2a, v2b, v3 = vérifications, **finale.jpg** = 0,04 · 10,6 · 18,4 · 20,2 · 23,6 · 30,5 · 55,5 · 62,5). 13 images lues. `npm run check -- 075` passe (⚠ contraste nav 69,04 déjà là avant). POSE0, FIRST, image 0 : inchangés (éclairé 61 %).

## Fait
| Défaut | Correction | Vérifié à |
| --- | --- | --- |
| 1 · salon gris et vide, aspirateur jouet (10,6) | acte1 `ROOM` : depuis le côté canapé, en contre-jour vers la porte-fenêtre (tx 100, d 186 → 168, az 37, fov 58, side 40) ; `sun` 1,8 et `lamp` 1,3 dans ce plan seul (salon.js laisse passer jusqu'à 2,5 ; FIRST garde 1 ; la coupe suivante remet 1) ; habillage.js 6 : guéridon + lampe de table allumée (PointLight courte, 70 cm, sans ombre) entre prise et aspirateur, petit cadre au mur ; `chip-aspi` déplacée (640, 690) | 10,6 : prise et soleil sur le mur à gauche, fil le long de la plinthe, lampe allumée, cadre, aspirateur ≈ 45 % |
| 2 · ouverture | acte2 `WHOLE` d 62 → 50 (prise ≈ 75 % à 17,9) ; MID d 42, FACE d 32, HEART atteint à `pince − 0,72` (≈ 20,1) ; `chip-alveole` sort à `pince − 0,9` ; prise.js : le cadre blanc se dissout en se levant (`explode` 0,06 → 0,1) au lieu de passer flou devant l'objectif ; borne `TERMINAL` d 8,5, el 10, lumière du salon remontée (room 0,75) pendant la borne puis redescendue | 18,3 · 18,4 · 18,5 (plus d'aplat), 20,2 (pinces ≈ 70 %), 23,6 |
| 3 · suie | prise.js : le cadre (M.white) brûle aussi autour du poste A (`soot`, deux centres, le second au-dessus du puits ; B à 4,6 cm reste propre) ; `brassWorn` élargi (0,5 → 0,85 + un second centre vers la charnière) ; le bourrelet du cratère en métal brûlé sombre (`M.slag`) au lieu de laiton | 62,5 et 63,4 : A noirci, B propre ; 55,5 : lèvre noircie, plus d'anneau doré |
| 4a · boules blanches burst 31,3 / 44,36 | prise.js : le flash du burst est un point dur (rayon 0,05 + 0,16·burst) ; acte2b burst 1 → 0,45 + `spray` 0,55 ; acte3 burst 0,75 → 0,4 + `spray` 0,7 | 31,3 et 44,36 : une gerbe, plus de boule |
| 4b · plaque brûlée 5,0 / 8,4 | acte1 `SLIT` : `dof` 0 (la plaque floue au premier plan faisait le voile), `arc` 0,5 → 0,28 | 5,0 lisible ; 8,4 encore une lueur chaude en haut à gauche (partiel) |
| 4c · tirets `flow` avec l'arc | acte2b : `flow` → 0 à `donc − 0,45` et à `saute` (plus de 0,4 sous l'arc) | 30,5 : un seul néon (le point chaud) |
| 4d · coque X 38,2 | salon.js : les roues sortent de la coque de verre (leurs anneaux) ; acte2b `VAC_MID` d 96 → 64 | 38,2 : moteur ≈ 60 % de la largeur, plus d'anneaux |
| 4e · en-tête | main.js : l'en-tête de la première image dès l'étincelle de la boucle (`rewind − 0,07`), plus dès `toloop` ; pendant l'arc en temps réel (accroche, fin de boucle), « Courant 100 % » | 0,04 « Arc 100 % » ; 71,6 « Un point » ; 72,1 « Arc 100 % » |
| 4f · « broche » | acte2b : l'étiquette sous la broche, sur le sombre (880, 1010), montrée avec « Pince » | 29,0 |

## Reste à voir sur le brouillon
- 10,6 : ni tapis ni coussins dans ce plan (ils sont côté canapé, hors champ depuis cet axe) ; la prise est petite en haut à gauche. La lampe de table et le cadre neufs apparaissent aussi dans les plans larges `wide` / `SOFA0` de la fin : à regarder.
- 8,4 : lueur de l'arc encore forte en haut à gauche de la fente.
- 18,4 → 19,5 : la façade blanche passe encore floue à gauche vers 18,5-19,5 (plus petite que le cadre).
- 23,6 : borne lisible mais toujours sombre en bas (faces coupées des plastiques, `uCapK` 0,3).
- 55,5 : le creux noir du cratère se lit comme une rondelle noire posée.
- Le fondu du cadre (transparence) à 18,35 : à vérifier image par image sur le brouillon (± 1/30 s).

## À changer ailleurs
- Aucun.

# Retouche 2 (13/12, deux plans de la fin, `src/fin.js` seul)

Planches : `.cache/planches/075/retouche2/` (v1.jpg premier essai, pedal.jpg trois poses de l'aspirateur, **planche.jpg** = 55,2 · 56,5 · 57,5 · 58,2 · 59,0 · 62,8). 3 images lues. `npm run check -- 075` passe (les mêmes ⚠ de contraste du nav à 69,04 qu'avant). Rien d'autre n'a changé : `world.js` et `prise.js` ne sont pas touchés, la fiche (59 s) et le duel (59,95 s →) non plus.

| Défaut | Correction | Vérifié à |
| --- | --- | --- |
| Plan 1 « C'est ta prise qui paie » (55,2 → 57,8) : macro en coupe, un anneau sombre sur une pince jaune | `CRATER0`/`CRATER1` : la prise vue de face, de trois quarts léger (az −26 → −30, el 6, l'axe du duel `DUO0`), dans le salon éclairé (`STAGED` + `QUIET` : `pull` 9, la fiche est sur le parquet hors champ ; `wear` 1, `soot` 1). On part serré sur le puits du poste A (d 13, tx −0,95) et on recule jusqu'à la prise (d 44, tx 1,6) ; plus de `half`, de `BENCHED` ni de `heat` | 55,2 : le puits A noirci remplit le cadre, la broche de terre au centre ; 56,5 : le poste A et son cadre noircis, B qui entre à droite ; se lit comme une prise à 270 px |
| Plan 2 « Éteins l'appareil » (57,8 → 58,9) : caméra collée, aplat brun (le guéridon) et sphère beige (le ventre de la lampe de table) | `PEDAL0`/`PEDAL1` : depuis l'avant de la pièce, en hauteur, par-dessus la lampe de table allumée (tx 116, d 320 → 290, az −34 → −31, el 38 → 39, `side` 40) ; l'aspirateur entier ≈ 43 % de la largeur, les deux pédales du dos face à l'objectif, poussée lente | 57,5 et 58,2 : aspirateur entier, lampe allumée à gauche, parquet, plinthe ; à 58,4 l'en-tête dit « Éteint » |

Coupes : `C_CRATER` = « c'est » − 0,10 s, `tocta` = « comment » − 0,12 s (inchangées). Mouvements : 4° et 3° de rotation sur chaque plan (loin du quart de tour).

## Reste à voir sur le brouillon
- Plan 1 : la suie du puits A se lit grise (une poussière plus qu'un noir) au tout début du plan, et le bord rongé ne se voit pas de face (le cratère est sur la lèvre de la pince, à l'intérieur). La suie de `faceA` est la même que celle du duel validé : je n'y ai pas touché.
- Plan 2 : la pédale ON/OFF fait ≈ 12 px à 270 px ; sa bascule ne se lit pas seule : c'est l'en-tête « Éteint » et le sous-titre qui la portent. La lampe de table est très claire en haut à gauche (source assumée).
- `BENCHED` n'est plus utilisé dans `fin.js` (l'import reste, le lint passe).

## À changer ailleurs
- `episodes/075-etincelle-prise/index.html`, après la ligne `<div id="chip-bobine" …>` : `<div id="chip-eteint" class="chip chip--live"><span>La pédale</span><b>Éteint</b></div>` (couleur `var(--ink)` dans la règle `#chip-aspi, …`) ; puis dans `fin.js`, après `st(t.eteins + 0.04, 0.45, { run: 0 }, …)` : `chip("chip-eteint", world.salon.A.pedal, …, t.eteins - 0.04, C_PLUG - 0.15);` (il faut `world` dans les arguments de `fin`). Seulement si l'en-tête ne suffit pas sur le brouillon.
