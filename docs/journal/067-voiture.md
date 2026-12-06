# 067 · voiture.js — journal

## Lu
recette-agents, regles-image, standard-064 (+ planche 064), 067-decors (haut + voiture.js), plan.js, world.js, bouchon, 011/car.js (curve, half, stations, assemblage de la peau), build3d, figure (leg/reach/lean/ghost), 019/cabine (pose assise).

## Parti pris (avant la première image)
- Peau lissée par sections reprise du 011 (curve + half), redessinée : nez plus droit (capot à 78-80 cm), pare-brise de SCREEN.bottom à SCREEN.top, toit 146, hayon raide (compacte 5 portes), **fermée dessous** (6 rangées de plancher + passages de roue : sans elles, le bas de la face avant était un trou).
- Une seule peau découpée en trois blocs (caisse / capot / bouclier, pour l'éclaté) et cinq matières (peinture, vitres, bas de caisse, dessous, grille).
- La peinture et les vitres reflètent **une rue à elles** (environnement équirectangulaire calculé : ciel sombre, horizon chaud vers SUN, façades sur les côtés, asphalte mouillé) : sans ça le vernis reflète le studio noir.
- Roues hors du corps qui plonge (sinon les roues arrière décollent de 11 cm) : la caisse pivote sur l'essieu avant ET s'enfonce de 3,5 cm × dive.

## Passe 1 (planches p1, p2, p3 — 20 vignettes lues)
- p1 : la voiture se lit mais la face fait berline des années 80 (mur vertical, grande grille noire rectangulaire), l'étrier se perd dans l'ombre, la gerbe se lit en étincelles.
- Corrigé : nez abaissé et incliné (arête du capot ≈ 71 cm, capot à 12°), **phares, bandeau de grille, prise d'air, feux arrière posés SUR la peau** (`decal()` : une grille de rayons qui rencontrent la peau, donc qui s'enroulent dans les coins), bandeau noir mince qui relie les phares (la signature d'une compacte actuelle), grande prise d'air basse à lamelles, diffuseur arrière.
- p2 : de dos, un break / monospace (toit long, hayon vertical). Corrigé : pavillon qui descend dès z 60 (146 → 129 à z 200), lunette à 44°, ligne de caisse qui monte vers l'arrière (96 → 103), vitre de custode raccourcie. p3 : se lit en compacte 5 portes moderne.
- Étrier invisible dans les fenêtres de jante : métal sombre qui reflète les façades (l'environnement est sombre de côté) dans l'ombre de la caisse. Passé en gris clair diffus (il prend la lumière du ciel, non ombrée).
- `VIEW.cabin` est trop près (le mannequin plein cadre, contre la règle « jamais de gros plan sur la figure ») : voir les poses proposées.
- `VIEW.wideLow` : ta voiture petite à droite, une voiture garée noire plein cadre à gauche : voir les poses proposées.
- Les lueurs vertes/bleues sur le pare-brise et la calandre sont celles de `systeme.js` (caméra, radar), pas les miennes.

## Passe 2 (planche p4 — 8 vignettes ; total 29 images lues)
Les huit images de la liste tiennent : POSE0 (éclairé 77 %), front HOME (68 %), exploded (capot levé, bouclier devant, la baie moteur pleine), cabine aux rayons X, pédale liserée signal (le pied à côté), roue avant gauche (l'étrier clair entre les branches), écran (interrupteur veille à droite / signal à gauche, lisible), voitures garées au verre avec leurs deux capteurs veille. `npm run check -- 067` passe (avertissements : bruit de compilateur Direct3D connu, contraste de l'en-tête — pas ce fichier).

## Ce que fait chaque nombre
- `drive` : `root.z = carZ(drive)` ; les roues tournent de la distance roulée (100·drive / 34 rad).
- `dive` : la caisse pivote de 2,2°·dive sur l'essieu avant ET s'enfonce de 3,5 cm·dive (nez −7 cm, arrière +7,5 cm) ; < 0 : le rebond. Roues, étriers, gerbe, ombre restent au sol.
- `clamp` : mâchoire extérieure et plaquette avancent de 0,8 cm ; le disque s'éclaircit et se polit (rien ne s'allume).
- `lamps` : les deux feux stop (bandes posées sur les feux enveloppants) + 3ᵉ feu + halos ; `headlamps` : la lame LED des projecteurs (0,15 → 2,2) et ses halos.
- `spray` : 2 × 1 110 gouttes et brume (nappe latérale, queue arrière, brume), plus claires vues face au soleil (`SUN`).
- `xray` : peinture, vitres, garnitures et doublure s'effacent, la coque de verre (`asShell` 20) monte ; `driver` × xray : toi en verre (ordre 10).
- `pedalMark` : anneau signal autour de la pédale de frein. `warn` : triangle signal dans le combiné. `screen`, `toggle` : l'écran central et son interrupteur.
- `explode` : bouclier (grille, phares, prise d'air) de `EXPLODE.cover`, capot de `EXPLODE.bonnet`.
- garées : `parked` (montrées), `parkedXray` (tout au verre, roues comprises, ordre 22), `fleet` (radar sur le logo, caméra en haut du pare-brise, veille + halo).

## Poses (vérifiées sur planche)
- front, exploded, brakes, pedal, dash, hook : celles de `world.js` telles quelles.
- cabine (à la place de `VIEW.cabin`, trop près) : `aim(onCar([-30, 92, -10], D), onCar([-330, 240, -140], D), { fov: 34, shift: 60 })`.
- trois-quarts arrière (les feux stop) : `aim(onCar([0, 80, 60], D), onCar([-380, 170, 560], D), { fov: 34, shift: 40 })`.

## Pas encore au niveau
- `wideLow` : ta voiture petite à droite, une voiture garée noire plein cadre à gauche — le climax n'est pas cadré (pose à refaire par l'acte 3 ; piste non vérifiée : `aim([0, 60, NOSE_HOME + 40], [-300, 36, NOSE_HOME - 380], { fov: 34, shift: 70 })`).
- La gerbe se lit en brume claire autour de la roue avant droite à contre-jour, pas encore en nappe d'eau franche à 270 px.
- La figure de verre reste un mannequin à capsules (le kit) ; jamais en gros plan.
- Pas de plaques d'immatriculation (une plaque vide se lirait comme un texte manquant ; une vraie apporterait du bleu).

## À changer ailleurs
- `world.js`, `VIEW` : `cabin: aim(onCar([-30, 92, -10], D_FAR), onCar([-330, 240, -140], D_FAR), { fov: 34, shift: 60 }),`
- `systeme.js` (son agent) : la caméra et le radar luisent à travers le pare-brise et la lunette (de dos, une grosse boule verte au milieu de la vitre arrière) — à doser ou masquer tant que `eye`/`radar` ne parlent pas.

## Retouche du 07/12 (passe 2 avant les actes, barre du 064 ; planches `.cache/planches/067/voiture/p5-avant.jpg`, `r1.jpg`, `r2.jpg`, `r3.jpg`)
- « exploded », baie noire → pièces de baie en gris moyen (`bayMat` 0x8a8d91, `bayDark` 0x4c4f54) + `bayLamp` (PointLight sous le capot levé, 9 000 × `explode`, portée 230) → vérifié r1 (exploded, 30 s) : moteur, tourelles, radiateur se lisent. Attention : la lampe éclaire aussi ce que `systeme.js` pose dans la baie (ecu, hydro, radar) quand `explode` > 0.
- « cabin xray », mannequin à capsules → un corps plein gris mat (0x7c8186, celui des occupants du 064) sous chaque pièce de verre de `you`, fondu avec `driver × xray` ; la lèvre de verre reste → vérifié r1/r2 (cabin, cabin recadré) : une silhouette, plus de joints dessinés. Recadrage proposé (ci-dessous) vérifié r2.
- « brakes xray », roue noire → `xray` amincit pneu, jante, fûts (`wheelGhost`, opacité 1 − 0,8 × xray), plaquettes sur leur propre matière, `brakeLamp` hors de la roue AVG (5 200 × xray) → vérifié r1 (brakes xray) : disque clair en anneau, étrier clair, la conduite (systeme.js) entre au-dessus.
- Plaques absentes → plaques blanc cassé vierges, cadre sombre (avant 53 × 12 sur la prise d'air, arrière 64 × 19 en retrait sur le hayon), sur toutes les voitures, fondues avec la peau → vérifié r3 (plaque avant, plaque arrière).
- Gerbe en brume → la nappe est un éventail (une bande de vitesse, un plan), 2 × 1 400 gouttes de 1,8 à 4 cm, plus opaque hors contre-jour (0,75 + 1,25 × back), brume divisée par deux → vérifié r1 (front + spray 1, wideLow 3/4) et r2/r3 (wideLow) : une nappe de gouttes qui part de la roue.
- « wideLow » → pose trois-quarts arrière gauche, basse, soleil dans le dos : ta voiture grande, flanc éclairé, la gerbe, le piéton devant le nez (kidX 130) → vérifié r2 (wideLow v2).

## À changer ailleurs (retouche du 07/12)
- `world.js`, `VIEW` : `cabin: aim(onCar([-20, 90, -10], D_FAR), onCar([-480, 300, -230], D_FAR), { fov: 34, shift: 60 }),`
- `world.js`, `VIEW` : `wideLow: aim([40, 60, NOSE_HOME - 80], [-596, 85, NOSE_HOME + 626], { fov: 30, shift: 70 }),` — le piéton se lit devant le nez tant que `kidX` ≤ 150 ; à `kidX` 330 (retour au trottoir, docs/067-actes.md) il passe derrière ton capot : le faire revenir après « pile », pas pendant.
- `look` : les `state` d'une liste s'héritent d'une vignette à l'autre (`explode`, `wires`) : `cles.json` doit écrire `"explode": 0` sur les vignettes qui suivent « exploded ».

## Retouche du 07/12 (passe 3, barre du 064 ; planches `.cache/planches/067/retouche/v0.jpg` avant, `v1.jpg`, `x1.jpg`, `y1.jpg`, `z1.jpg`)
- « front (repos) », taches bleu-violet (capot, pare-brise) et verte (phare avant gauche) → c'étaient les reflets des lumières froides du plateau (`fill` 0x8fa6ff, `rim` veille de `setMood`) : `painted()` remplace le bloc des lumières directionnelles (`warmLights()`, `onBeforeCompile`) — une lumière froide (r < max(g, b)) n'éclaire plus qu'en diffus, en gris ; le soleil et la `key` (chaudes) brillent comme avant → vérifié v1 / z1 (front repos, 30 s) : plus rien de bleu ni de vert sur la peinture, les verres, les optiques.
- explode 0,5, grand reflet blanc au centre → `bayLamp` se tenait 4 cm au-dessus du capot à mi-course : elle monte avec lui (`y = min(118, 72 + 60 e)`) et s'allume en `smooth(0.3, 1, e)` → vérifié v1 (explode 0.5).
- « brakes xray », sombre, pneu opaque → les cinq couches fantômes (pneu, fût, flasque, moyeu, jante) à 0,2 s'empilaient en disque noir : elles tombent à 0,04 × et le pneu devient du verre avec la caisse (`shellMat`, `asShell` 20, sa lèvre seule) ; la baie moteur (`bay`, ses deux matières) s'efface avec `xray` — son passage de roue intérieur cachait la conduite → vérifié y1 (parked 0, sys 0 : la bande sombre venait de la baie) puis z1 (brakes xray) : disque, étrier, conduite signal jusqu'à l'étrier lisibles à 270 px.
- À revoir sur le prochain brouillon : « exploded » (explode 1), le cache moteur se lit gris foncé (z1) ; « cabin xray », le mannequin garde ses articulations visibles (pas dans ma liste).

## Retouche du 07/12 (retoucheur, planches `.cache/planches/067/retouche/`)
- `parkedXray` blanc et brûlé (14,2–15,9 s) → coque de verre des garées discrète (`rim` 0,38 → 0,08, `edge` 0,52 → 0,14, `spec` 0,35 → 0,05, `through` 0,18 → 0,03) → vérifié v3, v4 (15,0 / 15,3 / 15,6 : fantômes gris, le ciré rouge net).
- 5,5 s garées brûlées vers le soleil → vernis des garées adouci (`coat` 0,7 → 0,3, `coatRough` 0,14 → 0,3, `env` 0,8) → vérifié v4 (5,5) ; leurs phares (`headGlows`) éteints ensuite (taches blanches restantes à 5,5) : **non relu**.
- Feux arrière des garées → `stops` (feux stop + halos) cachés pour le rôle « parked », verre de feu plus sombre et mat (0x1a0805) → vérifié v4 (35,0 s : plus de points rouges vifs).

## Passe qualité 07/12 (après le brouillon ; liste fermée 1–6 ; planches `.cache/planches/067/voiture/q*.jpg`)
Lu : standard-064, l'audit `.cache/planches/067/qd/` (crop20, crop60, hd-1, a0-5 : 4 images).
Diagnostic avant de toucher :
- 1 pâte à modeler : `streetEnv` ne reflète qu'un ciel ardoise sombre et des façades à 0,05 → le vernis n'a rien à refléter. → un second ciel (`skyEnv`, façades à fenêtres, horizon chaud, soleil) pour la peinture du héros seule, vernis `coat` 1 / `coatRough` 0,06.
- 2 aileron sombre : le phare (`decal`) a des rayons rasants en haut-extérieur qui touchent le capot loin derrière → triangle étiré. → `decal` replie tout rayon qui saute de plus de 6 cm sur sa rangée.
- 3 boule : le badge est un dôme `lathe` chromé. → logo plat (anneau ovale + losange), calandre et prise d'air à grille (texture losanges, UV des décals), plaque à pseudo-caractères.
- 4 garées : optique noire `coat` 1 / `rough` 0,06 / env 1,6 et coupelles chromées → la tache du soleil. → optique mate pour les garées, coupelles sombres.
- 5 halos + neige : brume additive (60 sprites qui grossissent ×2,6) + 1 400 gouttes additives ×2 à contre-jour + halo de phare 30 cm. → gerbe refaite : un voile (nappe paraboliques, stries) par roue, gouttes fines en mélange normal, plus de brume, halo de phare 14 cm.
- 6 pédale : patin 10 × 7,5, anneau 1,4 cm. → patin 14 × 8,5 et caoutchouc strié, anneau arrondi de 2,2 cm.
Fait et vérifié (planches q1 → q13, 270 px aux huit instants de la consigne et gros plans 540 / pleine résolution) :
1. Peinture : `skyEnv()` (1024 × 512 : horizon chaud côté soleil, ardoise au zénith, disque du soleil 12 × c^1400, façades à 7 m avec rangées de fenêtres dont quelques-unes allumées, chaussée mouillée) pour la peinture, les vitres et le chrome du héros (`painted(…, { sky: true })`) ; peinture `rough` 0,4 / `coat` 1 / `coatRough` 0,06 / env 0,85 → q5, q13 (20 s) : capot et aile en dégradé chaud, reflets du lieu, vitre qui reflète la rue.
2. L'« aileron » n'était PAS un joint : c'était le coin avant-haut des passages de roue intérieurs de la baie (`box(3, 40, 112)` à y 62, sommet 82 cm à z −220) qui perçait la peau là où le nez descend. Diagnostic : phare peint en vert (q4), l'aileron restait. → `box(3, 32, 96)` à (±78, 55, −158) → q5 : plus rien entre capot et aile. (`decal` replie aussi désormais tout rayon rasant, garde-fou.)
3. Logo plat sans marque (losange noir ovale 15 × 8, anneau chromé, petit losange) au lieu du dôme ; bande et prise d'air en grille losangée (`meshTexture`, UV ajoutées aux décals) ; plaques avant et arrière avec bordure, bandes sombres aux bouts et sept pseudo-caractères (`plateTexture`, glyphes 3 × 5 tirés au hasard : se lit « plaque », n'écrit rien) → q2, q5.
4. Garées : la vraie cause était un BUG — les feux (`headGlows` : DRL glow 2,2 + halo 30 cm ; `stops`) étaient rangés dans `skinMeshes`, et le premier `update` (« la peau redevient visible ») les rallumait : toutes les garées roulaient phares et feux stop allumés. → `lit` exclut les feux de la peau ; chez le héros, feux stop et DRL suivent aussi `xray` (les stops revenaient noirs sur les feux). En plus : optique, vitres, feu arrière des garées mats ; peinture des garées `coat` 0,3 / env 0,55 ; la plus claire 0x686d73 → 0x53575c (brûlée près de la caméra à 4,9 s) ; plafond des reflets directs (`warmLights` : `directSpecular` et `clearcoatSpecularDirect` ≤ 0,42) ; soleil de `streetEnv` 30 → 9 → q12, q13 (4,9 s), q11/q12 (14 s) : plus un phare ni un feu allumé chez les garées.
5. Gerbe : un voile par roue (avant 1, arrière 0,55), nappe de trajectoires paraboliques (élévation 6 → 46°, vers l'arrière 17 → 54°, 430 cm/s, 0,62 s), striée et déchirée en bout, qui retombe ; 160 gouttes fines par roue ; mélange normal, jamais plus clair que ink (contre-jour ×1,5 au plus, pas de saturation). Plus de brume additive. Halo de DRL 30 cm / 0,22 → 14 cm / 0,12 → q11, q13 (0,04 s, 60,5 s) : plus de halos aux coins, roues lisibles. Sujet éclairé 1ʳᵉ image : 38 % (≥ 25 %).
6. Pédale : patin 14 × 8,5, caoutchouc 12,6 × 7,2 et cinq stries, anneau arrondi 22,4 × 16,8 (trait 2,2 cm, épaisseur 0,6, glow 1,5) → q6, q11 (47,3 s, 59,8 s) : se lit à 270 px.
`npm run check -- 067` passe. Images lues : 17 (4 de l'audit + 13).

Pas encore au niveau :
- 20 s : le vernis reflète le lieu mais reste doux (dégradé plus que reflet net) ; un cran de plus = `coatRough` 0,03 et env 1, à juger sur le brouillon.
- La gerbe se lit en éventail strié ; à 270 px elle est discrète (voile, pas un événement). Si l'acte 3 veut plus de spectacle : `uK` 0,9 → 1,2 (ligne `uK: { value: gain * 0.9 }`).
- 4,9 s : la voiture qui roule au fond de la rue a ses feux de jour allumés (c'est la tienne, `headlamps` 1) : voulu ?

## À changer ailleurs (passe qualité 07/12)
- Aucun nombre neuf dans `FIRST`. Si ta voiture doit se lire garée à 4,6–5,5 s (au fond de la rue) : `acte1.js`, sur la pose de la promesse, `headlamps: 0` (à décider par l'acte 1).

## Retouche qualité 07/12 (retoucheur)
- `makeSpray` : `uK` 0,9 → 1,2 (gain × 1,2 sur les quatre voiles) : la gerbe du climax se lit à 270 px sans brûler les roues → vérifié `.cache/planches/067/retouche3/v2.jpg` (61,0 s).
