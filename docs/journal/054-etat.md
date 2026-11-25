# 054 démolition — état du chef de production

Consigne (session principale, 20/11 ≈ 21 h 55 UTC) : de l'architecte au rendu final (render, qa, cover, posts, phone). Sortie mardi 24/11 20 h. Faits, script, voix (90,3 s, Eric turbo) faits : n'y pas toucher, aucun crédit. Son : banque seule, pas de `npm run sons` (lister les souhaits + devis, comme CR04). Exigence 15/11 : tout ce que dit la voix est à l'image, chaque élément porte une étiquette simple. Avant de livrer : planche du 054 contre le meilleur court récent (qa ne juge pas l'image). Voix « MÊME TON PARTOUT » laissé à l'oreille de Merwan : le rappeler. Jauge partagée : 2 agents session à la fois au plus ; vague si fenêtre + 3 × (agents × 9 × h) ≤ 85 % et hebdo ≤ 92 %. Périmètre : episodes/054-*, docs/054-*, docs/journal/054-*, renders/054-*. Planches : .cache/planches/054/. Orchestrateur : la session elle-même (pas de chef-de-production).

## Journal

- 21 h 55 UTC · jauge fenêtre 8 % (remise à zéro 22 h 00), hebdo 2 %. chrono `decors`. Architecte lancé.
- ≈ 22 h 22 UTC · architecte rendu (a074a0aeaa2fcf91c, 365 k, 58 outils, 27 min) ; check OK. Décors : tour.js (neuf), site.js (enveloppe L06 buildQuartier), model.js (neuf, le système). Actes : acte1, acte2, acte2b, acte3, fin. Image 0 : 4 candidates en fin de docs/054-actes.md (B pied de tour ≈ 6, C ≈ 5,5, D ≈ 4,5, A barrage ≈ 4 ; A dans POSE0 provisoire). Ouvert : poses VIEW sur bouchons à recaler ; QUARTER provisoire ; son 054-signal à ne pas générer (signal retiré). À changer ailleurs hors périmètre (kit/brand.css étiquette par défaut, option --words de script) : à signaler, pas à faire.
- 22 h 23 · jauge 19 % / hebdo 5 %. Vague décors 1 : tour.js (aa442dbb35d7140c0), site.js (a9bc1f0f60e1d8ef0). Vague 2 prévue : model.js + décorateur (habillage.js de tour + site).
- ≈ 22 h 50 · décors vague 1 rendus : tour.js (aa442dbb35d7140c0, 338 k, 44 outils, 26 min), site.js (a9bc1f0f60e1d8ef0, 352 k, 52 outils, 26 min). Appliqué : plan.js GHOST.deg 38, COTE.x 2300 ; tour.js grille au sol cachée (le sol = la grille du L06 de site.js, moiré) ; world.js VIEW barrier/circle/post/wide remplacés + cableHead + hookD (candidate D'). Restent pour l'acte : VIEW.crate en pose basse (≈ (−2700,150,2400), fov 55–60). Faibles connus : fantôme vs voisin à revoir, cercle sous les boutons TikTok dans `circle`, haut de tour sous l'en-tête dans `post`, foule clairsemée, reflet clair sur le tube bas des barrières. check OK.
- 22 h 51 · jauge 47 % / hebdo 9 %. Vague 2 : model.js (ab4df81c62d47bb32), décorateur habillage.js (a042f881ec42226c3). Ensuite : planche image 0 (A'=barrier état FIRST, B, C, D'=hookD), actes-maj, actes.
- Catalogue (à ajouter à la fin) : 054/tour.js « La tour qui tombe sur place », 054/site.js « Le site d'une intervention » (lignes dans les messages des agents, journaux 054-tour.md / 054-site.md).
- ≈ 23 h 20 · vague 2 rendue : model.js (ab4df81c62d47bb32, 345 k, 31 outils, 29 min), habillage.js (a042f881ec42226c3, 288 k, 42 outils, 15 min). Appliqué : habillage monté dans world.js (import, set.add(dress.group), dress.update(S…)) ; VIEW établi remplacé (whole, exploded, boxClose, holeClose) + opening, detClose, runClose, shear ; index.html #chip-bourrage (ink) et #chip-raccord (veille) ; docs/054-decors.md coupe par l'axe des trous. check : 1 erreur (#chip-poteau sur les sous-titres 31,23–31,98 : pour l'acte 2).
- Image 0 CHOISIE : B « au pied », POSE0 = { tx −700, ty 3000, tz 800, d 6400, az −30, el −30, fov 54, shift 520 } (planches image0.jpg, image0b.jpg, image0c.jpg). docs/054-actes-maj.md écrit (8 points).
- 23 h 24 · jauge 72 % / hebdo 12 % : vague d'actes refusée (72 + 27 > 85). **EN FILE : reprise à 03 h 00 UTC (remise à zéro).**

## Reprise (à 03 h 00 UTC)
1. get_usage ; chrono `actes`. Actes en trois vagues de deux au plus : (acte1, acte2) → (acte2b, acte3) → (fin). Consigne : « Dossier 054-demolition, fichier src/<acte>.js. Lire docs/054-actes-maj.md. <ligne propre> ». acte2 : corriger #chip-poteau / sous-titres 31,23–31,98 ; nommer l'exploseur sur boxClose. acte2b : VIEW.crate en pose basse près de la caisse. acte3 : la chute 56,4–59,4 en entier, cadrer `fall` assez haut (jupe de poussière). fin : duelCall, boucle = POSE0+FIRST.
2. Appliquer leurs « À changer ailleurs » ; check ; monteur-son (banque seule ; 054-signal à NE PAS générer : signal retiré) ; relecture 4 planches de 8 à 270 px ; brouillon + qa ; une vague de retoucheurs ; comparer à la planche d'un court récent fort ; render, qa, cover, posts.mjs (entrée 054), phone ; catalogue (tour, site, model, habillage).
- Réveil programmé : tâche ponctuelle d8956f18, 21/11 04 h 03 heure de Paris (03 h 03 UTC), propre à cette session.
- 21/11 03 h 03 UTC : réveil, jauge 0 % / hebdo 13 % → vague d'actes 1 (acte1 + acte2) lancée.
  En vol : acte1 a2d4c41a56a081624 · acte2 a363747750e8b44db.
- Vague 1 rendue : acte1 278 k (32 outils, 26 img) · acte2 246 k (37 outils, 26 img). Appliqué : VIEW.barrier drift 0 ; episode.json cover (eclate:charges+0.35, cam acte2). check vert (0 erreur).
- Jauge 18 % / hebdo 15 % → vague 2 (acte2b + acte3) lancée.
- Vague 2 rendue : acte2b 273 k · acte3 283 k (26 img chacun). Appliqué : VIEW.crate/xray/early (acte2b), tour.js mined bas → haut (l. 801, 837). check vert. Note acte3 : chip-tour et chip-200 posés aussi dans acte1, même place.
- Jauge 33 % / hebdo 17 % → vague 3 (fin) lancée.
- Vague 3 rendue : fin 294 k (26 img). Appliqué : main.js wrap au rewind (poussière de la boucle) ; habillage cloisons ×2 et remplissage 0,03 (« on vide la tour » à vérifier en relecture 66,5 et 17 s). Hors périmètre : kit/lib/overlay.js setAct (« 01 MENACE » éteint à 0 s, allumé à la fin) → suite à signaler.
- Jauge 42 % / hebdo 18 % → monteur-son lancé (banque seule).
- Son rendu : monteur-son 230 k, 18 sons banque, 054-signal retiré de sons, réserve 054-charge-logee ajoutée (non fabriquée). Vœux : 054-rafale, 054-effondrement, 054-poussiere, 054-poteau-cisaille (voir 054-son.md).
- Relecture r1–r4 (.cache/planches/054/relecture/) + réf. 052 : niveau tenu ; faibles : 13,0 (cadre presque vide, « 200 » fantôme), 60,9 (voisins sous l'en-tête, tas noyé), 86 (tas petit). Brouillon lancé.
- Brouillon + qa : voix calée (0 ms), −14,06 LUFS ; ✗ 8 parasites 3,17–3,37 et 18,00 ; heurtés 19,8 (30) 21,4 9,1 17,1 5,8 ; 1re demi-seconde 1,6.
- Moi : acte3 WIDE = { ...VIEW.wide, shift: 120, el: 9 } (voisins entiers en veille sous l'en-tête à 60,9–61,6 ; planche a3wide.jpg).
- Jauge 52 % / hebdo 20 % → retoucheurs acte1 + fin lancés.
- Retouches rendues : acte1 202 k (parasites 3,2 et 18,0 : chute et montée à vitesse constante ; coupes 9,20 et 19,98 ; coupe 12,91 sur le cercle) · fin 206 k (duel tour visible, coupe 82,34 vue haute tas + voisins, GUT d 4600). Swish proposé à 82,3 non ajouté (18 sons ponctuels = plafond). Brouillon 2 lancé.
- Brouillon 2 + qa : 0 parasite, voix calée ; plage lente 13–15 s → moi : CIRCLE_OUT d ×1,22 az +5, CIRCLE_TURN az −21 d ×0,8 (camera 18–22 °/s à 13–14 s ; planche circle2.jpg). Rendu final lancé (aucun autre rendu en cours).

## LIVRÉ (21/11 ≈ 05 h 30 heure de Paris)
- renders/054-demolition.mp4 (90,8 s) · qa : 0 parasite, voix calée 0 ms, −14,06 LUFS · couverture (éclaté, cam acte2) · iPhone 29 Mio · posts.mjs OK (titre 85 car.) · catalogue : tour, site, model, habillage décrits. Brouillon supprimé de renders/.
- Agents ≈ 3,7 M : architecte 0,37 · décors 1,04 · habillage 0,29 · actes 1,37 · son 0,23 · retouches 0,41. Jauge fin : 67 % / hebdo 22 %.
- Reste à Merwan : écoute (voix « MÊME TON PARTOUT ») ; sons du sujet 054-rafale, -effondrement, -poussiere, -poteau-cisaille ≈ 160 crédits + réserve 99 (devis de l'outil, 21/11) ; un cran en dessous : 1re demi-seconde mouvement 1,6 ; heurtés 17,1 et 5,8 (chip-800).
- Hors périmètre : kit/lib/overlay.js setAct (« 01 MENACE » éteint à 0 s, allumé à la fin) ; kit/brand.css étiquette par défaut en haut à gauche ; option --words de script.
