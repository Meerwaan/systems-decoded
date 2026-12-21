# 080 — état (mémoire du chef de production)
- 21/12 17 h 40 UTC : départ. Jauge 36 % / hebdo 9 % ; remise à zéro 18 h 40 UTC. Sortie mardi 22/12 à 20 h.
- NE JAMAIS lancer `npm run voice -- 080`. Ne pas toucher text/vo/hold.
- Architecte lancé.
- 17 h 57 : architecte rendu (a1d8f2e3fae54b824, 0,29 M). Suite : 4 décors (buanderie, verrou, enfant, route), puis décorateur, première image, 4 actes (acte2+2b au même).
- 18 h 07 : décors buanderie, verrou, enfant rendus. Reste route, reprise de l'éclaté du verrou (trop petit), intégration, planche image0.
- 18 h 12 : lignes « À changer ailleurs » des 3 décors appliquées (world.js, plan.js). Première image choisie : A = POSE0 (éclairé 56 %, au niveau du 064). Lancés : route (neuf) + verrou passe 2 (contraste de l'éclaté : gris sur beige clair). Ensuite : habillage inutile (buanderie déjà habillée), docs/080-actes-maj.md, 4 actes.
- 18 h 20 : tous les décors rendus et intégrés (route, verrou passe 2 : au niveau du 064). `docs/080-actes-maj.md` écrit. 4 actes lancés (acte1 · acte2+acte2b · acte3 · fin). Ensuite : monteur-son, relecture, camera, check, brouillon, qa.
- 18 h 27 : 4 actes rendus, check ✓, camera 1 %. Reste : horloge main.js (T−0:00), relecture, monteur-son, brouillon.
- 18 h 32 : relecture faite (planches .cache/planches/080/r1–r7, ouv) : au niveau du 064, ouverture ✓. Horloge corrigée. Défauts → retoucheur : enfant réduit à des bras (3,5–4,6 ; 12–12,5 ; 36), mur vide sous « commentaire » (50,0–51,5), verrou au bord (4,9), 19,1, 26,6, 40,7–41,2, 54,8. Retoucheur + monteur-son lancés ensemble.
- 18 h 38 : retouches et son rendus (✓ oreille). Brouillon en cours.
- 18 h 46 : brouillon ✓ (qa 0 parasite, −13,99 LUFS, camera 0 %, oreille ✓). Derniers réglages du chef : mouvement 0–0,5 s (1,8, trop faible), chute 43 s trop sombre et petite ; puis rendu final.
- 18 h 50 : réglages 0–1,7 s (enfant tire dès l'image 1) et chute faits. RENDU FINAL en cours, puis qa, cover, phone, posts.
- 19 h 05 UTC : TERMINÉ. Film, couverture, copie téléphone, textes (posts.mjs) livrés ; qa ✓. Planche contre 064 : .cache/planches/080/contre-064.jpg. Ne reste que l'œil et l'oreille de Merwan.

## Reprise du 22/12 (avant la sortie de 20 h)

- Merwan : « faut le mettre au niveau pour qu'il perce ». Voix inchangée, aucun crédit. Version d'avant (sources + MP4) : `.cache/080-v1/`.
- Titre-choc : « Porte bloquée à 1000 tours » → « Et si la porte *s'ouvre* ? » (`hookTitleAvant` garde l'ancien).
- acte1 : l'enfant tire trois fois dans la première seconde et demie (jamais sous `pull` 0,42 : il se relève et son pied quitte la machine).
- acte2 / acte2b : le verrou dans la machine, tambour lancé derrière ; la lame couchée (`roll` 42) ; l'enfant revient sur « environ 2 minutes » ; plus de coupe au seuil.
- fin : la chute dans la machine, en pleine lumière ; la lame refroidit à l'image, clac après « s'arrêter ».
- son : la poignée à l'image 0, le tambour dès « à la fin » et sur le plan de l'enfant, un second clac plus doux à la chute.
