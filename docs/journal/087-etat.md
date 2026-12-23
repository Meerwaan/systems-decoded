# 087, grille-pain : état

- 23/12 : faits, script, accroche, contre-vérification faits. Oui de Merwan pour 927 crédits au plus (voix 750, sons 78, réserve 99 seulement si besoin).
- Voix enregistrée : 319 crédits facturés sur 750. Reprise possible dans ce plafond seulement sur un défaut signalé par Merwan. Les 3 sons du sujet sont dans la banque (78 annoncés).
- Blancs resserrés sur les silences mesurés (0,12 / 0,3), vitesse inchangée : 67,7 → 63,5 s. **Ne jamais relancer `npm run voice` (il remet la prise d'origine) : `npm run build -- 087` suffit.** `audio/voix.wav` md5 7f02d6d89dd59cfbfcf34f170028a56e.
- **En attente : l'écoute de Merwan** (`audio/087-ecoute.mp3` ou la cabine). La mesure signale MÊME TON PARTOUT et une question qui tombe dans `comment`. **Pas de rendu final avant son oui.**
- Pour l'image : lueur des fils mourante à l'accroche ; dans `comment`, les deux appareils ne se ressemblent plus si l'un a des fils rouges ; couteau jamais près de la fente ni à l'image ; l'éclaté est le plan le plus soigné (demande d'un abonné).
- ⚠ assumés : principe sans chiffre (600 est déjà dans la promesse) ; 15,9 s après la chute.

## 23/12, 1 h 42 : chef de production lancé (architecte → brouillon contrôlé ; ARRÊT avant le rendu final)
- Interdits : voice, sons, tout crédit, text/vo/hold, 080-086, éclatés, commit ; kit en ajout seulement. Jauge 14 / 32 (remise à zéro 3 h 50).
- Architecte lancé.

- **Voix validée par Merwan le 23/12** (« oui je valide la voix du grille-pain ») : voix.wav md5 7f02d6d89dd59cfbfcf34f170028a56e, on n’y touche plus. Le rendu final ne dépend plus que de l’image : la conversation principale relit le brouillon contre le 064, puis lance le rendu.
- 01:56 : architecte rendu (aab726e9fc762e81a, 0,33 M ; docs/087-decors.md, 087-actes.md). 4 décors lancés : grillepain, personne+cuisine, tranche, second+fiches+poele. Ensuite : intégration, première image (favorite B), planche éclaté vs 064, 087-actes-maj.md, actes 1/2/2b/3/fin (4 à la fois).
- 02:14 : 4 décors rendus (grillepain a70077926734f9ed2 0,21 M · personne/cuisine a940ee1442dd8322b 0,20 · tranche a77f9d78b36de1dc5 0,16 · second/fiches/poele aaae4990f1d2d7c68 0,21). Le chef intègre leurs « À changer ailleurs ».
- 02:21 : intégration faite par le chef (EXPLODE et VIEW repris, éclaté az 60, main.js boucle), image 1 = B (éclairé 46 %), planche .cache/planches/087/chef/vs064.jpg, docs/087-actes-maj.md écrit. Pas de décorateur (cuisine habillée). Lancés : acte1, acte2, acte2b, acte3 ; puis fin.js, monteur-son, relecture.
- 02:29 : 4 actes rendus (acte1 a5e23846759378b6c, acte2 ac699c982c6f82dbf, acte2b addb87c867dcabafd, acte3 a451149b17bcafd0d ; 0,67 M). fin.js lancé ; relecture 0-44 s par le chef.
- 02:38 : fin.js rendu (aa2819c11bbb6bd11, 0,17 M), couverture posée. camera ✓ 1 %. monteur-son lancé, relecture en cours.
- 02:59 : son rendu (a46292361145512fd, 0,13 M), ton ajouté. Relecture r1-r10 lue. Défauts → retoucheur : 4,93-7,6 fente en dalle noire, 600 peu contrasté ; fumée grumeleuse de loin 7,6-11,3 ; bouton noir 37,3 ; flou 38,0 ; 55,8 personne disparue / masse grise ; fils surexposés 42, 45 ; 17,5 ; 50,8. Brouillon 1 lancé.
- 03:11 : check ✓ 66/66. camera et brouillon 1 ÉCHOUÉS sur délai (30 s / 45 s), rien dans renders/ : la carte graphique est à 100 %, un Blender d'un autre projet (1J1S, PID 64660, depuis 2 h 35) l'occupe ; on n'y touche pas. Retoucheur lancé ; brouillon à refaire quand la carte se libère, ou avec moins de workers.
- 03:40 : retoucheur rendu (aeaed23c870bf3ad7, 0,16 M), camera ✓ 0 %, check ✓. Brouillon 1 relancé. Faibles annoncés : 20,75 ; 38,2–38,6 ; 48,3 ; 42,4 et 43,2 rapides ; 60,6–61,2 (255 °/s).
- 03:46 : BROUILLON 1 rendu, qa ✓ (0 parasite, voix 0 ms, −13,97 LUFS, oreille ✓). Relecture du MP4.
- 03:47 : chef : quatre trajets flous remplacés par des coupes dans le souffle (20,7 · 38,1 · 39,45 · 43,35), tremblement de l'image 1 doublé (FIRST.tremble 2). camera ✓ 0 %, 21 coupes. check puis brouillon 2 lancés.
- 03:54 : brouillon 2 interrompu (« parent exited », image 562/1905), le qa affiché portait sur l'ancien MP4 ; relancé, qa seulement si le rendu réussit. Jauge remise à zéro (1 % / 37 %).

## 23/12, 4 h 00 : BROUILLON CONTRÔLÉ, ARRÊT. En attente de l'oui de Merwan sur la voix
- `renders/087-grille-pain-draft.mp4` (3 h 58, dernière version). check ✓ 66/66 · camera ✓ 0 %, 21 coupes · qa ✓ (0 parasite, voix 0 ms, −13,97 LUFS, oreille ✓).
- Planches tirées du MP4 : `.cache/planches/087/087-film-1.jpg`, `-2`, `-3`, `087-eclate.jpg`, `087-vs-064.jpg`.
- Faibles : 48,3–50 (deux appareils petits, pour garder les deux fiches) ; 30,2–30,8 (trajet rapide, le plus heurté) ; première demi-seconde 2,8 ; 60,6–61,2 (plongée rapide dans le poêle) ; 5,0–7,5 fils à 0,36, plus rouges qu'à l'accroche.
- Reste après son oui : render, qa, cover (--gpu), phone, entrée 087 dans scripts/posts.mjs, calendrier, pari dans metrics/iterations.md. Panneau de fin : « Prochain dossier · 086 », à confirmer.
- Agents : 2,25 M jetons (12 agents). Voix intacte (md5 7f02d6d8), 0 crédit.

## 23/12 : relecture du brouillon par la conversation principale
- Voix DÉJÀ validée par Merwan : ce point est clos.
- Refusés contre le 064 : l'éclaté ouvert (17,1-17,8 s, pièces petites, coque hors cadre) et 48,3-50 s. Un retoucheur lancé sur ces plans, la lueur 5-7,5 s, les trajets 30,8 et 60,6 s, et le panneau « Prochain dossier » sans numéro.
- Ensuite : planches relues, render, qa, cover, phone, posts, pari dans metrics/iterations.md, envoi du film.

## 23/12, 4 h 15 : FILM RENDU
- Retouches relues et acceptées (éclaté resserré, deux appareils agrandis, deux coupes à 30,74 et 59,88 s, panneau sans numéro). check ✓, camera ✓ 0 %.
- `renders/087-grille-pain.mp4` (63,47 s) : qa ✓, 0 image parasite, voix 0 ms, −13,97 LUFS, oreille ✓. Couverture, copie iPhone et textes faits. Pari écrit dans metrics/iterations.md. Rien publié, rien committé.
- Reste assumé : première demi-seconde calme (2,9) ; passage rapide ressort → contacts à 21,6 s. Son jamais écouté par une oreille : à Merwan.
- Publication : 27/12, 22 h ; si l'abonné a demandé sur TikTok, « Répondre avec une vidéo ».

## 23/12, 6 h 45 : deux sorties par film (demande de Merwan via « Analyse performance »)
- Rendu 1 et ses sources gardés dans `.cache/087-rendu-1/`. Merwan n'a pas encore validé le film ni écouté ses sons.
- `episode.json → courte` écrit : 4 morceaux, ≈ 31,7 s, « on l'ouvre » à 6,4 s, contacts ouverts vers 24,5 s, « tu débranches » gardé, fin sur « Son aimant le lâche ». Essai : `.cache/087-courte-essai.mp4` (script `.cache/087-courte-essai.mjs`). « Zéro » et le seuil sont retirés : leurs sous-titres débordaient sur la coupe.
- À 8 h 57 (jauge remise à zéro, 083 et éclatés d'abord) : retoucheur sur la première seconde (fumée, personne entière avec un couteau montré comme l'erreur, ≥ 3,8 au qa, boucle), puis check, camera, rendu, qa, coupe, phone, cover si l'image change.

## 23/12, 16 h 55 : nouvelle accroche rendue
- Film rendu avec la nouvelle accroche (fumée épaisse, quelqu'un approche un couteau) : `renders/087-grille-pain.mp4`, 63,5 s. `check`, `camera` et `qa` passent ; mouvement 0-0,5 s 4,0 (avant 2,9), éclairé 56 % (avant 38 %).
- Courte : `renders/087-grille-pain-tiktok.mp4`, 37,1 s, quatre raccords et la boucle regardés. Copies téléphone et couverture refaites.
- Boucle : `D.loop({ fromD })` ne se joue pas pareil au rendu et sur les planches `look` (au rendu, la distance saute tout de suite à l'arrivée). Retiré dans `fin.js` du 087. Les 084, 085 et 086 l'emploient aussi : regarder leur boucle dans le MP4, pas seulement sur les planches.
- Reste : l'écoute de Merwan (sons et raccords de la courte). Ancien film : `.cache/087-rendu-1/`.
