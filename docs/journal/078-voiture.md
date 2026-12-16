# 078 · voiture.js — journal

2026-12-15. Enveloppe de la voiture du 067 (importée telle quelle, jamais modifiée) + essuie-glaces, moteur et tringlerie, auvent, eau du pare-brise, manette, ta main droite.

## Lu
recette-agents, regles-image, standard-064, 078-decors (haut + voiture.js), plan.js, world.js, bouchon ; 067 voiture.js (tête, matières l. 883–935, essuie-glaces fixes l. 1071–1081, habitacle l. 1270–1335, update), 067 personnages.js (mains sur la jante l. 205–245), 072 vehicules.js l. 205–300 (wrapCar), 074 habitacle.js l. 263–445 (peau, main à phalanges).

## Mesures sur la vraie peau du 067 (sonde par lancer de rayons, 15/12)
- Axe x = 0 : capot (pièce bonnet) jusqu'à z −109 (y 98) ; bande peinte de la caisse z −106 → −103,5 ; **verre de z −103 (y 102) à z −43 (y 138,3)** ; toit peint dès z −40.
- Le verre réel est SOUS le plan `SCREEN` (le long de la normale N) : −2,1 cm à b 20, −1,35 à b 40, −0,34 à b 60, −0,16 à b 80 (b : cm le long de U depuis `SCREEN.bottom`). **Courbure en travers** : à b 20, −2,1 (x 0) → −4,2 (x ±50) → −6,2 (x ±70) ; montants vers x ±78. → les balais épousent le verre (déformés à chaque image sur une carte de hauteurs de 65 × 45 points relevée au build).
- **`SENSOR.at`** : le verre (peau, face unique) est 0,29 cm sous le point du plan à s 0,8 → passe (< 0,3), de justesse.
- **Pivots du plan** ([8, 98, −112], [68, 97, −108]) : sur le capot (il finit à z −109), à 1,4 cm au-dessus de sa peau — impossible. Mis sur la bande de l'auvent, entre le bord du capot et le pied du verre : repère du verre (a, b) = (8 ; 5,6) et (68 ; 5,0), soit ≈ [8, 100,2, −105,6] et [68, 99,4, −106,2].
- **`PROFILE`** (ligne de toit) faux de plus d'1 cm à plusieurs points (la peau suit la courbe `TOP` du 067) : z −222 → 72,4 (plan 80), −180 → 83,5 (88), −140 → 89,6 (94), −112 → 96,5 (100), −76 → 118,5 (120), 165 → 136,2 (132), 205 → 126,4 (110), 235 → 60 (96). Ligne exacte sous « À changer ailleurs ».
- Course : avec un bras de 48 et un balai de 60, 82° envoie le bout du balai conducteur 4 à 10 cm au-dessus du haut du verre. Retenu : **64° conducteur, 70° passager**, plus 6° de repos (les balais reposent sur la lèvre de l'auvent, pas dessous).

## Construit (15/12)
- Enveloppe : 067 importé tel quel ; `envMap` → `lavage.env` ; masqués : ses bras d'essuie-glace fixes, son rétroviseur intérieur (deux boîtes), sa planche de bord (refaite en trois boîtes, le milieu a sa matière et son jumeau de verre). **Toi au volant, en plein** : le 067 ne montre le conducteur que sous ses rayons X (`dr = driver × smooth(xray)`) ; ses matières sont clonées (idiome du 072) et `driver` les règle ; sa peau prend la même matière que ta main (plus chaude, mate, marbrée).
- Carte de hauteurs du verre réel (65 × 45 rayons au build) → balais re-courbés sur le verre à chaque image (caoutchouc, lame d'acier, déflecteur aéro), bras à ressort inclinés vers la hauteur du balai, tours de pivot et écrous ; moteur (carter, bande veille = `motor`), réducteur, manivelle (2π par cycle), deux leviers et deux bielles sous l'auvent ; auvent noir à fentes posé sur la peau, l'auvent + caisse d'auvent + tablier + milieu de planche passent en verre avec `cowl` (le moteur et la tringlerie n'apparaissent qu'avec `cowl` ou `xray`).
- L'eau : une peau relevée de 2,2 mm sur les vrais triangles (pare-brise, bande d'auvent, dessus du capot) ; perles-lentilles, filets, nappe, voile mouillé, mousse ; arcs essuyés recalculés exactement depuis `wipe` (âge depuis le dernier passage du balai), bourrelet poussé devant le balai, empreinte du balai masquée ; gouttes jetées en haut de course quand `flood` > 0,35 (22 par balai, sur `wipe`).
- Manette : levier, bague moletée à deux crans (`stalk` 0 OFF → 1 AUTO, 38°), cran AUTO en veille, index fixe ; commodo de gauche immobile ; capot de colonne. Ta main droite (idiome du 074 : paume, éminences, douze phalanges, ongles) refermée sur le levier, le pouce visé sur la bague à chaque image ; la main du 067 sur la jante à droite est masquée quand `thumb` > 0,02.

## Planches (32 images lues : au-delà des 30, faute d'avoir trouvé tôt le signe de `N`)
- p1 : eau invisible (N du plan inversé) ; conducteur invisible (rayons X seulement) ; capot de colonne trop gros.
- p2-p3 : eau là ; balais noirs invisibles sur le verre sombre (→ gris satinés, vernis) ; traits blancs : les tubes reflétés dans les perles (→ plafonnés) ; nappe « courbes de niveau » (→ ondes plus larges et plus douces).
- p4 : `hands` lisible de côté ; la vue de dessus de la manette est masquée par la jante.

## Poses qui cadrent (à coller)
- `hands` : `{ ...P, ...CLOSE, ...T(-34, 90, -32), d: 72, az: 72, el: 20, fov: 40 }` — les deux mains sur la jante, la manette et son cran vert à leur droite.
- `stalk` : `{ ...P, ...CLOSE, ...T(-22, 91, -37), d: 30, az: 55, el: 35, fov: 34 }` (`thumb` 1). Jamais de dessus (la jante masque tout).
- capot ¾ (relance ou `climax` de rechange) : `{ ...P, ...T(-10, 118, -80), d: 95, az: 160, el: 24, fov: 44 }` — le bras et le balai sur le verre perlé, toi derrière le verre.
- `ecu` élargi : `{ ...P, ...T(28, 80, -95), d: 60, az: 31.4, el: 15.9, fov: 40 }` (`cowl` 1, `motor` 1) : le moteur et sa bande veille à travers la planche en verre.
- promesse : `{ ...P, ...T(0, 118, -75), d: 220, az: -90, el: 4, fov: 36 }`, `xray` 0,8 : les bras restent pleins sur la caisse de verre.
- `POSE0` tel quel : éclairé 57 %, le bras et les perles dès l'image 0.

## Pas encore au niveau
- Les mains en très gros plan restent « jouet » (doigts en boudins, articulations en boules) : `stalk` à garder court, flou de `dof`, la main en partie hors cadre.
- Le balai se lit mal à 270 px dans `skim` (petit, au pied du cadre) : le recadrer plus bas sur le verre.
- La nappe à `flood` 1 non revue après la dernière retouche (plafond des reflets) ; à regarder sur la planche du chef.
- Mesuré 971 ms par image sur la dernière planche (46 ms avant) : probablement la carte partagée avec les autres agents ; à vérifier sur `look` seul.

## À changer ailleurs
- `src/plan.js` → `PROFILE` : `export const PROFILE = [[-245, 30], [-235, 40], [-231, 62.5], [-222, 72.4], [-180, 83.5], [-140, 89.6], [-112, 96.5], [-100, 104], [-76, 118.5], [-40, 139.5], [-20, 144.2], [10, 146], [60, 145], [110, 142.5], [150, 138.5], [180, 133.5], [208, 124.5], [224, 107], [231.5, 95], [234.7, 70], [245, 40]];` (la courbe `TOP` du 067, vérifiée par la sonde ; lavage.js fait rouler la brosse dessus).
- `src/plan.js` → `WIPER.pivots` : `pivots: [[8, 100.2, -105.6], [68, 99.4, -106.2]],` et `WIPER.sweep` : `sweep: [64, 70],` (voiture.js utilise déjà ces valeurs ; `wipeAngle` du plan reste juste en phase, faux de quelques degrés en angle).
- `src/plan.js` → **`N` est inversé** : `[0, -U[2], U[1]]` = [0, −0,874, 0,486] pointe vers l'habitacle, alors que le commentaire (et `RAKE`) disent « vers l'extérieur, en haut et en avant ». Ligne : `export const N = [0, U[2], -U[1]]; // [0, 0.874, −0.486]`. À vérifier avant dans `capteur.js` et les actes (qui l'utilise tel quel s'appuie sur le faux sens) ; voiture.js a sa propre normale (`NO`).
- `src/world.js` → `VIEW.hands` et `VIEW.stalk` : les deux lignes de « Poses qui cadrent » ci-dessus.
- `docs/catalogue.md` : « Essuie-glaces, eau du pare-brise, manette et main sur la voiture du 067 » `078/voiture.js` — balais posés sur le vrai verre, eau (perles, filets, nappe, arcs essuyés depuis `wipe`), moteur et tringlerie sous l'auvent (`cowl`), conducteur plein ; états `wipe wet flood foam jets cowl motor stalk thumb driver`.

## Retouche du 15/12 (retoucheur)
- Mousse « pop-corn » (41,5 · 44 · 47,5) → ce sont les tas de `lavage.js` (`lump`, 0xbfbfbb opaques) : refaits là (voir 078-lavage.md). Ici, la mousse du shader de l'eau passe en voile fin : couloirs qui glissent, fines traînées, petites bulles à bord clair et cœur transparent, alpha ≤ ≈ 0,6, blanc froid. → vérifié 41,5 · 47,5 (planche retouche.jpg).
- « Tirets blancs pointillés » (4,6 · 8,0 · 41,5) → pas le verre : l'eau. Testé à 41,5 (`wet 0 flood 0` : disparus ; `spin 0`, `flood 0,5` : restent). Plafonds : `refl` 2,2 → 0,9, `refr` plafonné 1,3, perle ≤ 0,62, bourrelet (`ridge`) élargi au pixel et plafonné, filets sans tirets (`run` 0,45 → 0,2), sortie de l'eau ≤ 0,8 (plus rien au-dessus du bloom) ; gouttes jetées translucides (0,3), nées à quelques cm du balai, seulement sous `flood` > 0,6 ; reflet du verre extérieur 067 plafonné (onBeforeCompile chaîné, `|cap-env`) ; spoiler, dos et bras du balai en satiné. → vérifié 41,5 : la rangée n'éclate plus en blanc, reste une ligne grise ondulée de perles (à revoir sur le brouillon).
- Sigle du 067 (60 · 63) → le masque trouvait bien le groupe, mais le groupe est dans `skinMeshes` du 067 (enfant de `cover`) et son `update` le ré-affiche : on cache ses trois maillages. → vérifié 60 (retouche/r1.jpg).

## Retouche 3 du 15/12 (retoucheur)
- Climax 41–42,5 : bras gris satiné = trait fin sur le verre sombre → `shine` (nouveau, voir world.js) : bras, tête, colonne, spoiler, adaptateur et capuchon passent en acier clair (0xc9ccd1…, rough 0,34–0,38, metal 0,5–0,65, vernis 0,5 / 0,32) ; caoutchouc inchangé. 0 partout ailleurs (balai foncé sur verre clair à 0,04 et 8,0). → vérifié 41,4 · 42,3 (bras debout au centre, clair) ; 8,0 et 0,04 restent foncés (`.cache/planches/078/retouche3/v2.jpg`, `v3.jpg`). À voir au brouillon : en haut de course le reflet du vernis fait un point chaud blanc sur le bras (bloom) — si trop, vernis 0,5 → 0,3.

## Orchestrateur, 15/12 après le brouillon 2
- `shine` : point chaud blanc (éblouissement) sur le bras au climax → couleurs acier baissées (arm 0x989ca2, spoiler 0x8c9096, spine 0xa4a8ad, adaptateur 0x93979c ; métal 0,4–0,5), vernis 0,5 → 0,3, rugosité du vernis 0,42. Vérifié 41,4 · 42,3 : le bras se lit en acier avec son liseré, sans éblouir.
