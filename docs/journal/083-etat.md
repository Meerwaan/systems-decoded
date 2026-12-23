# 083 chaise de bureau : état (23/12, départ 6 h 35)

Un film, DEUX sorties du même rendu : la longue (61,9 s, Instagram) et la courte (≈ 39,6 s, TikTok et Shorts), coupée dans le MP4 par `episode.json → courte.segments`. Voix intouchable (`audio/voix.wav`, md5 d91f97294f931d101657968b9a0c24e2) : jamais `voice` ni `sons`, `npm run build` suffit.

## La courte : quatre morceaux, trois raccords

| Morceau | Film | Dans la courte | Ce qu'on entend |
| --- | --- | --- | --- |
| 1 | 0 → 7,80 | 0 → 7,80 | accroche, « il porte tout ton poids. Peut-il exploser sous toi ? » |
| 2 | 12,35 → 25,82 | 7,80 → 21,27 | « Alors… on l'ouvre », l'éclaté, « …le gaz pousse plus vers le haut » |
| 3 | 27,53 → 30,95 | 21,27 → 24,69 | « Manette lâchée, une valve enferme le gaz du haut. Il te porte. » |
| 4 | 34,61 → 49,46 | 24,69 → 39,54 | « Manette immobile. Un joint est usé » … « Tu descends », la chute, « Exploser ? C'est très rare… Ne l'ouvre jamais. » puis la boucle sur l'image 1 |

L'image de sortie et l'image d'entrée de chaque raccord se voient bout à bout dans la courte. Elles s'écrivent comme UN raccord :

- **7,80 → 12,35** : à 7,80 la caméra est sur la colonne aux rayons X ; la scène (8,09 → 12,3) finit sur la même colonne, même cadre, même lumière. « On l'ouvre » part de là.
- **25,82 → 27,53** : la même coupe du tube, même pose, même mouvement de caméra ; le chiffre géant « ≈ 35 kg » entre APRÈS 25,82 et est sorti AVANT 27,53. Le siège est vide au principe et occupé au repos : la charge s'installe donc après 27,53, visible.
- **30,95 → 34,61** : à 30,95 et à 34,61, même endroit (le bord du piston, le joint), même sens de caméra. Chevrons du seuil et nom allumé : éteints avant 34,61. Le « ZÉRO » du beat zero est parti de l'écran avant 34,61.
- **49,46 → 0** : le tube refermé, intact, sous l'assise, cadré vers la première image. La carte de la question du commentaire n'entre qu'APRÈS 49,54.
- À chaque raccord : aucun sous-titre à moitié affiché, aucun panneau ni étiquette coupé, aucun flou de mouvement fort, aucun son long qui saute. Le chrono de l'en-tête ne revient jamais en arrière et ne fait pas de bond visible (le tenir simple ; pas de compte à rebours en gros chiffres à cheval sur une coupe).

## Consignes image (tous les agents)

- **L'accident se voit à l'image 1, sans le son** : quelqu'un, entier, assis, s'enfonce avec sa chaise ; il bouge PAR LE SUJET, fort (mouvement 0–0,5 s ≥ 3,8 au `qa`), éclairé ≥ 25 %. Une descente ample et rapide dès l'image 1 (en ordre de grandeur 10 cm sur la première seconde), l'assise qui vient vers l'objectif, des roulettes énormes au premier plan. Titre-choc « Ta chaise peut *exploser* ? » en zone haute ; aucune explosion montrée, jamais.
- Standard 064 : objet plein et peint (chaise de gamer reconnaissable), vraie lumière qui a un endroit, vrai lieu (chambre-bureau, sapin de Noël au fond, écran allumé, fenêtre sur la rue), rayons X seulement pour voir dedans.
- **La personne** : jamais un membre sans corps, jamais une main ou une tête « pâte à modeler » en gros plan. Entière, habillée, de trois quarts dos ou en contre-jour ; rien de tenu à la main en gros plan.
- « On l'ouvre » : le plan le plus soigné, comparé au 064 (`docs/standard/064-planche*.jpg`). Cascade nette, lisible à 270 px, sans traînées floues (faiblesse du 082).
- Mécanisme exact : la tige et le piston sont FIXES au fond du pied, le tube et l'assise coulissent autour. La valve est en HAUT. Une seule pièce nommée par plan, étiquette simple (grand public). Le gaz en points serrés ; la fuite reste DANS le tube, rien ne sort.
- `like` : aucun outil, aucune chaise démontée (le `voir` est corrigé). `principe` : le chiffre dit est 35.
- `abo` : le panneau ne montre pas comment la voiture démarre (réponse du 084).
- Acte 3 : le climax (≈ 37 → 41,7 s) est le plan le plus fort du film.
- Son doux, rien d'agressif sous la voix ; les cinq sons du sujet sont dans la banque (`083-*.wav`).
- Dossier partagé avec d'autres conversations : n'écrire que `episodes/083-*`, `docs/083-*`, `docs/journal/083-*`, `renders/083-*`. `kit/` interdit. Aucun commit, aucun changement de branche.
- Leçons du 081 et du 082 : `cover` avec `--gpu` ; `snap` est un nom réservé GSAP ; recul flou et étage flou de l'ouverture repérés trop tard ; dossier de chaise sous le panneau `#next`.

## Journal
- 6 h 40 : `courte` écrite. Jauge 24 % (remise à zéro 8 h 50), hebdo 40 %.
- Merwan dort, on avance sans lui. **L'accroche passe avant tout le reste** : image 0 et titre-choc comparés à ce qui a tenu à 3 s (`npm run -s accroches`), et les deux premières secondes regardées image par image avant les actes. Les commits sont faits par la conversation principale, pas par les agents.
- 06 h 53 : architecte rendu (ae30705abe5ff3dba, 0,31 M). Vague décors : chaise, verin, personne, chambre. Candidates docs/083-premiere-image.json.
- 07 h 18 : ARRÊT AVANT LES ACTES. Décors rendus (chaise a2988b92f69417567, verin a7942be28d2528f2e, personne a0cf59766a75cc8fe, chambre a124d54156b767f56 ; 0,76 M). Première image retenue : profil bas (POSE0), ouverture 0 → 2 s montée dans plan.js, nouvel état leve. Pas de décorateur : la chambre est déjà habillée.
- Planches : .cache/planches/083/ → image0.jpg et image0c.jpg (candidates), bande3.jpg (0 → 2 s), ouverture.jpg, plans.jpg, boucle.jpg.
- check passe (71/71), quatre raccords égaux, voix intacte. camera ✗ à cause du seul plan de la rue (acte fin). Mouvement 0-0,5 s ≥ 3,8 : à mesurer au brouillon.
- Reste : 5 actes (acte1, acte2, acte2b, acte3, fin ; lire docs/083-actes-maj.md d'abord ; quatre agents à la fois au plus, donc acte1/acte2/acte3/fin puis acte2b), monteur-son, relecture, brouillon, qa. Jauge 41 %, hebdo 42 %.
- 7 h 20 : décors relus par la conversation principale, commit a5e277e, corrections ajoutées en bas de docs/083-actes-maj.md. EN FILE : actes à 8 h 53 (réveil programmé dans la conversation).
- 8 h 54 : fenêtre à 0 %, hebdo 43 %. Chef ae592211f1dc96bf5 relancé pour actes, son, relecture, brouillon, qa, camera (pas de rendu final).
- 15 h 58 : la conversation s'est fermée vers 9 h 04 et a coupé le chef et les actes. acte1, acte2, acte3, fin écrits (non validés) ; restent acte2b, son, relecture, brouillon, qa. Jauge 8 %, hebdo 45 %. Sauvegarde puis relance.
- 15 h 57 : reprise. acte1, acte2, acte3, fin rendus. acte2b lancé ; puis son, relecture, brouillon.
- 16 h 15 : COURTE CHANGÉE (commit 78ffbd9, session « Versions courtes ») : elle garde le seuil et la boucle, 41,0 s. Remplace la table des raccords plus haut. Sortie 7,70 → entrée 12,47 ; sortie 25,87 → entrée 31,10 ; sortie 49,50 → entrée 59,97 ; fin = dernière image du film. Le repos n'y est plus. À chacun de ces six instants : aucune étiquette ni panneau à cheval. Après le rendu : `npm run coupe -- 083`, puis regarder `.cache/coupe/083-…-raccords-N.jpg`.
- Son : remarques de la session « Bruitages » dans docs/journal/son-2026-12-23.md, transmises au chef pour le monteur-son. La courte repose les sons sur son propre temps : ils peuvent traverser une coupe. Son seul changé après rendu : npm run sfx -- 083 --film.
- 16 h 17 : acte2b rendu. monteur-son lancé, relecture en cours. La courte a changé : 7,70→12,47 ; 25,87→31,10 ; 49,50→59,97.
- 16 h 24 : son posé (18 sons, oreille sans ✗). Brouillon 1 lancé.
- 16 h 56 : brouillon 1 + qa : voix calée, -14,02 LUFS, 1 parasite 61,87 s, mouvement 0-0,5 s 1,8. retoucheur rendu (a3106aea952b036fe) : 7 points faits, mouvement mesuré 4,7. Brouillon 2 lancé.
- 17 h 01 : brouillon 2 + qa : aucun parasite, mouvement 4,7, camera ✓, voix ✓. Reste à moi : zoom 1,7→3,9 s qui annule la descente (acte1), roues isolées à 12,47 (acte2).
- 17 h 02 : acte1 (caméra 1,6-3,6 s) et acte2 (12,5 s) retouchés par le chef ; brouillon 3 lancé.
- 17 h 08 : BROUILLON 3 CONTRÔLÉ (renders/083-chaise-de-bureau-draft.mp4). qa : aucun parasite, voix calée 0 ms, -14,02 LUFS, mouvement 0-0,5 s 4,7, éclairé 49 %, oreille ✓. camera ✓ 1 %. check ✓. Planches d3-accroche.jpg, d3-suite.jpg, d-ouverture.jpg, d-fin.jpg, d-raccords.jpg. Pas de rendu final. Jauge 31 %, hebdo 48 %.
- Reste : écoute (083-son), montage de la courte à contrôler, rendu, qa, cover --gpu, textes.
- 17 h 10 : brouillon 3 relu par la conversation principale, commit 9829eb6. Ouverture, climax et raccords acceptés. ACCROCHE refusée : de 1 à 4 s la caméra passe derrière et cache la colonne sur « tube de gaz ». Un retoucheur neuf reprend 0,5 → 6,4 s seulement. Ensuite : rendu final, qa, coupe, cover --gpu, phone.
- 17 h 27 : ACCROCHE REPRISE (0,6 → 6,38 s), BROUILLON 5 contrôlé : caméra de profil sur la colonne, trois à-coups lisibles, étoile et casque corrigés. check ✓, qa ✓ (aucun parasite, voix 0 ms, -14,02 LUFS, 0-0,5 s 4,6 ; seconde 2 à 2,0), camera ✓ 4 %. Planches reprise-brouillon5.jpg, reprise-crans.jpg. Avant : .cache/planches/083/brouillon3.mp4. Détail : 083-acte1.md. Pas de rendu final, pas de commit.
- 17 h 30 : nouvelle accroche acceptée (tête derrière le titre de 1,4 à 3,9 s, assumé). Rendu final lancé, puis qa, coupe, cover --gpu, phone.
- 17 h 40 : RENDU FINAL fait. renders/083-chaise-de-bureau.mp4 (61,9 s), -tiktok.mp4 (41,0 s), -couverture.png, copies iphone. qa ✓, camera ✓ 4 %, oreille ✓, raccords et boucle regardés. Personne n'a écouté. Reste hors périmètre : scripts/posts.mjs, calendrier, publication ; prévenir la session 084 que la 3D est figée.
