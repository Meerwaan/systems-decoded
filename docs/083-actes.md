# 083 · La chaise de bureau — le plan des actes

Voix réelle 61,9 s, **figée** : `npm run build` suffit, jamais `voice` ni `sons`. Contrat : `src/world.js` et `src/plan.js`. Lis ce haut, puis **ta** section et les coutures voisines. Les actes existent en squelettes qui tournent (coupes, poses, état, raccords justes) : tu les réécris **autour des raccords**. S'il existe, `docs/083-actes-maj.md` l'emporte sur ceci.

## Le haut commun

- **L'histoire en une image** : il s'enfonce tout seul ; personne ne touche à la manette ; le gaz n'est pas parti, il a changé de côté.
- **Un film, deux sorties** : la longue (61,9 s) et la courte (39,6 s), coupée dans le MP4. **Le tableau des raccords ci-dessous passe avant toute idée de plan.**
- **Une variable pour la descente** (`descente` 0 haut → 1 bas : assise, tube, personne, gaz passé dessous), **une pour le gaz** (`gaz` 0 égal → 1 le haut te porte), une pour le corps (`elan`, par `secousse(D, t, CHUTE(force))`). La tige et le piston ne bougent jamais. Rien ne sort du tube.
- **La caméra ne s'arrête jamais** : `D.path([[instant, pose], …])`, une clé toutes les 0,8 à 2 s, qui change d'angle. `npm run camera -- 083` ✗ au-delà de 10 % d'image quasi fixe ou d'une plage de 1,5 s (squelettes : 2 %, aucune plage).
- **Une coupe se pose dans un souffle, avant sa phrase**, par repère, et dit **tout** son état : `{ ...STAGED, descente, … }` (la pièce, plein) ou `{ ...BENCHED, descente, personne, gaz, … }` (l'autopsie, le tube ouvert). `nuit` change à 0,5, sur une coupe ou caché.
- **Souffles** : 1,80–2,28 · 3,16–3,61 · 4,04–4,41 · 6,25–6,54 · 7,52–8,09 · 8,90–9,36 · 10,80–11,10 · 11,71–12,55 · 12,89–13,25 · 13,69–14,47 · 15,77–16,03 · 17,75–17,91 · 18,63–19,00 · 21,04–21,64 · 22,92–23,26 · 23,99–24,23 · 25,67–25,90 · 27,02–27,63 · 28,21–28,49 · 30,05–30,25 · 30,85–31,16 · 32,13–32,43 · 33,75–34,10 · 34,34–34,71 · 35,51–35,76 · 36,60–37,10 · 38,41–38,79 · 40,11–40,36 · 41,00–41,27 · 41,71–42,65 · 43,37–43,65 · 44,89–45,66 · 46,80–47,15 · 48,24–48,45 · 49,29–49,54 · 50,18–50,53 · 52,02–52,30 · 52,82–53,41 · 55,17–55,56 · 59,48–60,00 · 60,26–60,58.
- **« Alors… on l'ouvre. » est seule dans son plan** ; l'éclaté part sur `explode` = 13,25 (« on ») et a fini de s'ouvrir avant « Un piston » (14,47).
- **Le mot qui frappe** (`D.punch(t, 0.06)`, un par phrase, jamais sur une coupe ni à moins de 0,8 s d'un raccord) : `gaz` 1,59 · `seule` 3,80 · `exploser` 6,92 · `menton` 10,52 · `piston` 14,53 · `toi` 20,88 · `haut` 25,51 (seulement si `down` finit avant 25,8 : `{ up: 0.06, hold: 0.05, down: 0.15 }`, sinon rien) · `enferme` 29,01 · `usé` 36,36 · `descends` 41,39 · `côté` 44,65.
- **Zone haute (436–790), une seule chose à la fois** : titre-choc jusqu'à 4,04, puis étiquette, chiffre ou panneau, sorti avant la coupe. Étiquettes prêtes (index.html, XL) : `chip-tube` · `chip-piston chip-tige chip-pousse chip-valve` · `chip-manette chip-joint chip-bas`. Une pièce nommée par plan.
- **L'en-tête** (main.js, rien à faire) : le chrono n'avance que vers l'avant : T−9 → T−5 (7,5), tenu pendant la scène, T−5 → T−1, **0 un peu avant « Zéro »**, tenu jusqu'à 35,2, puis T+5 à la fin de la chute, et il s'arrête. Second compteur : « Manette : lâchée / tirée », lu sur `manette`.
- **Interdits de fait** : aucune explosion ; aucun outil ; pas de main ni de tête en gros plan ; « ≈ 35 kilos » = la poussée sur un siège **vide**, jamais « la chaise porte 35 kg » ; la pression du haut baisse, elle ne tombe pas à zéro ; aucun seuil, aucune pression en chiffres.

## Les raccords de la courte (contrainte de premier rang)

Constantes : `RACCORD.A … D` dans `plan.js` (`t`, `pose`, `v` la vitesse de caméra par seconde, `etat`). **`passe(pose, v, t)`** donne les trois clés de `D.path` qui traversent le raccord à cette vitesse ; `{ only: "out" }` ou `{ only: "in" }` si le trajet finit ou commence là. Les deux côtés appellent **la même constante** : on ne recopie jamais une pose, on ne corrige jamais un seul côté. Images exactes du montage à 30 i/s (`npm run coupe -- 083 --plan`).

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| Sort → entre | **7,80 → 12,367** | **25,833 → 27,533** | **30,933 → 34,60** | **49,467 → 0** |
| Qui | acte1 sort ; acte1 y revient (fin de scène), acte2 en repart | acte2b, des deux côtés | acte2b sort, acte3 entre | fin sort, acte1 entre |
| Pose, des deux côtés | `RACCORD.A.pose` : la colonne ouverte, tube au centre, l'assise et les jambes en verre au-dessus | `RACCORD.B.pose` : le tube en coupe, piston au tiers bas, valve en haut | `RACCORD.C.pose` : le bord du piston et le joint en bas, la valve fermée en haut | `POSE0` (world.js) |
| Vitesse | az +5°/s, d −7 cm/s | az −7°/s | ty −1,2 cm/s, az +6°/s | az +3°/s, d −14 cm/s |
| `descente` | 0,95 | 0,40, **immobile depuis 25,7** | 0,48, immobile | `FIRST` (0,04) |
| `gaz`, `valve`, `usure` | 1 · 0 · 0 | 0 · **1 (ouverte)** · 0 | 1 · 0 · **0** | 1 · 0 · 0 |
| Coupe, verre, nuit | 1 · 1 · 1 | 1 · 1 · 1 | 1 · 1 · 1 | **0 · 0 · 0** |
| `personne`, `elan` | 1 · 0 | **0 (siège vide)** · 0 | 1 · 0 | 1 · `FIRST` (0,5) |
| `rouge`, `fleches`, `manette` | **1** · 0 · 0 | 0 · **1** · 1 | 0 · 0 · 0 | 0 · 0 · 0 |
| Lumières | nuit, `mood` 0, `fy` 36, `fs` 50 | les mêmes | les mêmes | la pièce, `lampe` 1, `ecran` 1 |
| Chrono | T−5 = T−5 | T−2 = T−2 | T+0 = T+0 | T+5 → T−9 (la boucle) |
| Doit être SORTI avant la coupe de sortie | étiquette `chip-tube` avant **7,65** | étiquettes, punch avant **25,75** ; « ≈ 35 » n'entre pas avant **25,95** | étiquette `chip-valve` avant **30,80** | tout avant **49,35** ; le duel n'entre pas avant **49,70** |
| Doit être SORTI avant l'image d'entrée | rien de la scène ne reste à **12,30** | « ≈ 35 kilos » fini à **27,45** (`hideAt` ≤ 27,20) ; flèches, elles, **restent** jusqu'à 27,89 | chevrons `#rail-seuil`, nom allumé : `to` ≤ 33,88 (sortis à 34,2) ; le mot « Zéro » : masqué par les deux `tl.set("#captions")` d'acte3, **à garder** ; `chip-manette` pas avant 34,75 | image 0 : le titre-choc seul (les étiquettes sont à 0 par la feuille de style) |
| À l'écran, voulu | la carte « Peut-il exploser sous toi ? », entière | « plus vers le haut », entier | « Il te porte », entier | « Ne l'ouvre jamais », entier |

- **Flou** : aucune coupe, aucun `jolt`, aucun mouvement rapide à moins de 0,3 s d'un côté ou de l'autre d'un raccord (sauf la chute, à 0).
- **Son** : aucun son tenu ne traverse 7,80, 25,83, 30,93, 49,47 (il s'éteint avant ou il dure pareil des deux côtés).
- **Contrôle** : `node .cache/planches/083/architecte/raccords.mjs` compare caméra, état, vitesse, chrono et textes des deux côtés. **« égale », « égal » partout, ou l'acte n'est pas fini.** Dernier passage de l'architecte : quatre fois égal. Si le chef de production change `POSE0`, `RACCORD.D` suit tout seul.

## Les chiffres géants (`keyFigure`, deux)

| Repère | Valeur | Unité | Au-dessus | Ton | Entre → sort | Source | Le plan dessous |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `eclate:centimètre` +0,1 (17,29), `count` 0 | ≈ 1 | centimètre | La tige | ink | 17,2 → 17,81 | ordre de grandeur, `sources` | la tige, sous y 800, jamais la valve |
| `principe:kilos` −0,35 (26,43), `count` 0,3 | ≈ 35 | kilos | Sur un siège vide | veille | **26,07 → 27,43** | 350 à 400 N, `sources` | le tube en coupe, la flèche du haut |

Rien d'autre n'est un chiffre dans ce film : un troisième serait inventé.

## acte1.js

01 MENACE ; **0 → 12,367** (puis `tobench`). Entrée : `POSE0`, `FIRST`, sans coupe. Sortie : `RACCORD.A`.

| Instant | On entend | On voit | Part du cadre |
| --- | --- | --- | --- |
| 0 → 2,0 | Tu es assis sur un tube de gaz | **`ouverture(D)`, sans y toucher** : 1,6 cm en trois images, 10,5 cm à 1 s, 12,2 à 2 s ; le corps en retard, puis écrasé à 0,95 s. La caméra accompagne à peine (−14 cm/s) : c'est le sujet qui bouge. Aucune coupe avant 4 s | la personne et la chaise 60 à 70 % de la largeur |
| 1,59 | gaz | `D.punch` ; `chip-tube` seulement s'il ne gêne pas le titre : sinon rien | |
| 2,28 → 4,0 | Et ta chaise descend… toute seule | elle continue, plus lentement, 0,72 → 0,95 ; deuxième petite secousse sur « descend » ; la caméra descend vers la colonne | la chaise 65 % |
| 4,41 → 6,25 | Sous pression, il porte tout ton poids | la caméra arrive sous l'assise ; la chaise passe en verre, le tube s'ouvre (0,7 s) ; la pièce s'éteint pendant le mouvement (**ne laisse pas voir la bascule** : cache-la derrière l'assise qui traverse le cadre, ou coupe à 4,30) | la colonne ≥ 20 % de large, 35 % de haut |
| 6,54 → 7,80 | Peut-il exploser sous toi ? | le gaz rougit sous l'assise ; `chip-tube` « Tube de gaz » de 4,9 à 7,5 | → **raccord A** |
| 8,00 | *(souffle)* | **coupe** : profil, la même seconde, tout est revenu plein, `descente` 0,1 | |
| 8,09 → 8,9 | Tu n'as rien touché | la main sur la souris, la manette libre au premier plan (`chip-manette`, « Lâchée ») | la personne 60 % |
| 9,36 → 10,8 | Le bureau monte vers ton menton | `VIEW.profil`, l'objectif à la hauteur du plateau : le corps descend derrière le bord, tête entière dans le cadre ; la caméra descend un peu avec lui | tête et buste 55 % |
| 11,03 → 12,367 | Qu'est-ce qui lâche ? | **coupe** à 11,03 sur la colonne, de plus loin, et l'on arrive sur **le raccord A** à sa vitesse | la colonne |

De 8 à 11 s, quelque chose change toutes les 1,5 s (c'est là qu'on perd les gens). Le lieu se lit dès l'image 0 : bureau, écran, sapin.

## acte2.js

02 AUTOPSIE, première moitié ; **12,367 → 21,48**. Entrée : `RACCORD.A`, **lancé à sa vitesse** (`passe(…, { only: "in" })` si tu refais le trajet), aucune coupe.

| Instant | On entend | On voit | Part du cadre |
| --- | --- | --- | --- |
| 12,37 → 13,25 | Alors… | le rouge s'éteint, la chaise redevient **pleine**, personne dessus ; presque immobile, sur son halo | la chaise du pied à l'assise |
| **13,25 → 14,45** | on l'ouvre | **LE GIMMICK.** `eclate` 0 → 1 linéaire en 1,2 à 1,3 s : assise, manette, valve, tube, demi-tube, bague, joint, demi-fourreau (`PIECES`). La caméra bascule de 32° : l'axe de la colonne se couche en travers du cadre ; la tige et le piston, qui n'ont pas bougé, restent debout au milieu. Rien ne file en traînée, rien ne sort du cadre hors le dossier (il passe dans l'ombre de l'en-tête) | l'ensemble 90 %, le tube ≥ 65 px |
| 14,47 → 15,8 | Un piston coupe le gaz en deux | **coupe** dans le souffle (14,40) ou tenu dans l'éclaté si le piston s'y lit : `VIEW.piston`, une chambre au-dessus, une au-dessous, `hiPiston`, `chip-piston` | le piston 45 % |
| 16,03 → 18,6 | Sa tige, environ un centimètre, est fixée en bas | on descend le long de la tige, `hiTige` ; « ≈ 1 centimètre » ; on arrive sur son attache au fond du pied (`chip-tige` « Fixée en bas », 17,95 → 18,8) | la tige : la seule chose claire |
| 18,92 → 21,3 | Le tube, lui, monte… avec toi | **coupe** : `VIEW.course` ; la personne en verre, `manette` et `valve` 1 ; le tube et l'assise montent de 0,95 à 0,1 autour de la tige et du piston **immobiles** ; sur « toi », la personne s'éclaire un peu | la colonne 60 % de la hauteur |

**Planche dédiée de l'ouverture** (13,15 · 13,3 · 13,45 · 13,6 · 13,8 · 14,0 · 14,25 · 14,45), à côté de `docs/standard/064-planche.jpg` : si elle recule, elle se refait avant tout le reste. Propose une couverture de secours.

## acte2b.js

02 AUTOPSIE, seconde moitié ; **21,48 → 33,98**. Tu portes **B des deux côtés et la sortie de C**.

| Instant | On entend | On voit | Part du cadre |
| --- | --- | --- | --- |
| 21,48 → 22,9 | La tige prend de la place en bas | **coupe**, siège vide, valve ouverte ; la chambre du bas : la tige au milieu, les points se serrent autour d'elle, `hiTige` | la chambre basse 50 % |
| 23,26 → 24,2 | À pression égale | mêmes points, même densité en haut et en bas (`gaz` 0) ; `chip-pousse` « Pression égale », sortie à 24,5 | le tube entier |
| 24,23 → 25,67 | le gaz pousse plus vers le haut | les deux flèches poussent, celle du haut dépasse ; le tube monte de 0,95 à 0,40, **arrêté à 25,70** | → **raccord B** à 25,833 |
| 25,90 → 27,02 | Environ 35 kilos | le chiffre géant ; la caméra fait une **petite boucle** autour de la même image (squelette : la clé de 26,68) et repasse par B à la même vitesse ; le tube reste en l'air, les points frémissent | |
| **27,533** | *(souffle)* | **raccord B, entrée** : chiffre parti, flèches encore là, valve encore ouverte | |
| 27,63 → 28,2 | Manette lâchée | `manette`, `valve`, `fleches` → 0 sur « lâchée » (27,89) : le pointeau remonte, ferme | |
| 28,49 → 30,05 | une valve enferme le gaz du haut | on monte vers la valve (`hiValve`, `chip-valve`) ; quelqu'un s'assoit en verre au-dessus ; `gaz` → 1, `descente` → 0,48 en rebond amorti : le haut se serre et porte | la valve 40 % |
| 30,25 → 30,933 | Il te porte | on redescend jusqu'au bord du piston | → **raccord C** |
| 31,16 → 33,75 | Pour voir par où il file… abonne-toi, ça descend déjà | sans coupe : on file le long du joint, les points s'y pressent, `descente` repart vers 0,60 ; `followCall(tl, { from: t.suis, to: t.tozero - 0.1 })` : nom et chevrons sur le mot, aucun panneau, aucun silence | le joint 60 % |

## acte3.js

03 RÉPONSE ; **33,98 → 42,53**. Tu portes **l'entrée de C**.

| Instant | On entend | On voit | Part du cadre |
| --- | --- | --- | --- |
| 33,98 | Zéro. | **coupe** : la valve, fermée, un peu plus loin ; `etat` de C ; la caméra plonge et **arrive en C à 34,60** à sa vitesse (l'assise a repris sa hauteur de C : personne ne le mesure de si près) | |
| 34,71 → 35,5 | Manette immobile | on ne quitte pas ce cadre : la valve fermée est en haut, rien n'y bouge ; `chip-manette` « Lâchée » de 34,8 à 35,5 | la valve et le piston |
| 35,76 → 36,6 | Un joint est usé | la caméra finit sur le bord : `usure` 0 → 1, `hiJoint`, premier filet de points ; `chip-joint` jusqu'à 37,0 | le bord du piston 70 % |
| 37,10 → 38,4 | Le gaz contourne le piston | en très gros : les points passent en file par le jour, de haut en bas (`descente` 0,48 → 0,53 les pousse) | |
| **38,66 → 42,5** | En haut, la pression baisse. Ton poids gagne. **Tu descends.** | **LE CLIMAX, un seul plan, sans coupe sur la chute.** Coupe à 38,66 : retour dans la pièce, **la chaise et la personne pleines, en pleine lumière**, seul le tube est ouvert dans la colonne (`VIEW.climax`, écho de l'image 1, de plus près et de plus bas). `gaz` 1 → 0,35 sur « baisse », `descente` 0,30 → 0,42 en rampant, puis sur `trigger` (41,34) **0,42 → 1 en 0,42 s**, `CHUTE(1)`, `jolt` à la butée (41,76) | chaise et personne 90 % de la largeur |

C'est le plan le plus fort du film : si la planche 40,9 · 41,3 · 41,45 · 41,6 · 41,75 · 41,95 · 42,3 ne dépasse pas l'accroche, elle se refait.

## fin.js

**42,53 → 61,93.** Tu portes **la sortie de D** et la boucle.

| Instant | On entend | On voit | Part du cadre |
| --- | --- | --- | --- |
| 42,53 → 45,5 | Rien ne s'est vidé. Le gaz a changé de côté. | **coupe** : `VIEW.entier`, le tube entier en coupe, siège en bas, **tous les points sous le piston**, aucun dehors ; le titre barré (« Il s'est vidé » → « Changé de côté »), sorti à 45,40 ; le nom du compte s'allume | le tube 65 % de la hauteur, lumière plus claire que l'acte 3 |
| 45,54 → 48,3 | Exploser ? C'est très rare : quelques accidents rapportés | **coupe** : la pièce, le tube **refermé, intact**, sous l'assise ; la personne met la main à la manette (`geste`) et remonte l'assise (`manette` 1, 0,95 → 0,04) ; aucune explosion | la chaise 65 % |
| 48,45 → 49,3 | Ne l'ouvre jamais | manette lâchée (avant 48,4), la main revient au bureau (avant 49,3), la caméra arrive sur `POSE0` | → **raccord D** à 49,467 : pose et état de l'image 0, `elan` compris |
| 49,54 → 52,8 | En commentaire : manette lâchée, ta chaise tient… ou elle descend ? | `elan` → 0 ; vers le profil ; `trait` au niveau de l'assise, qui **ne bouge pas** : on ne montre pas la suite. `duelCall` de 49,74 à 53,1 | la personne 60 %, sous le duel |
| 53,29 → 55,2 | Like : pour celui qui voudrait l'ouvrir | **coupe** : la chaise entière ; quelqu'un, en entier, s'y assoit et la remonte à la manette. Aucun outil | la chaise 60 %, sous y 800 |
| 55,41 → 59,5 | Prochain dossier : ta voiture qui démarre dans la rue, alors que ta clé dort dans l'entrée | **coupe** : `SET.RUE` ; les phares s'allument sur « démarre » (57,09), la clé s'éclaire sur « clé » ; panneau 084, sorti avant 59,8. Rien du procédé | la voiture 45 %, la clé 15 %, entre y 800 et 1160 |
| 59,88 → 61,93 | Et toi, pendant ce temps… | **coupe** : de la fenêtre sur la rue, on recule dans la pièce et on redescend sur `POSE0` (`D.loop`), état `FIRST` | |

## Les candidates de la première image

`docs/083-premiere-image.json` (poses prêtes pour `look`), planche sur bouchons : `.cache/planches/083/architecte/candidates.jpg`. **À retirer sur les vrais décors, avec 0,3 et 1,0 s de chacune, avant les actes.** Les six points : événement · perspective basse · menace · forme reconnue · système là · bouge par son sujet.

| | Éclairé | Points | Verdict |
| --- | --- | --- | --- |
| **3 · profil bas** (`POSE0` provisoire) | 50 % | événement ✓ (il s'enfonce contre le bord fixe du bureau) · perspective ✓ · menace ~ · forme ✓ (quelqu'un à son bureau, lu tout de suite) · système ✓ (le tube au centre) · bouge ✓✓ (la tête quitte le titre et descend de 45 px en une seconde) — **5,5 / 6** | **la plus forte** : la personne entière, l'écran, le sapin, et un repère fixe qui rend la chute visible sans le son |
| 1 · ras du sol, trois quarts dos | 47 % | ✓ · ✓✓ · ~ · ✓ (la chaise de gamer) · ✓ · ✓ — 5 / 6 | belle, mais le dossier cache la personne : on voit une chaise, pas quelqu'un |
| 2 · l'assise tombe vers l'objectif | 32 % | ✓ · ✓✓ · ✓ (la masse au-dessus de toi) · ~ (chaise vue de dessous) · ✓✓ (le tube en grand) · ✓✓ — 5 / 6 | la plus violente ; à préférer si le dessous de la chaise est superbe et si l'éclairé monte à 40 % |
| 4 · de dos, contre-jour de l'écran | 45 % | ✓ · ✓ · ~ · ✓ · ~ · ✓ — 4 / 6 | la personne disparaît derrière le dossier |

Changer de première image = coller sa pose dans `POSE0` (world.js) et relancer `raccords.mjs` ; acte1 et fin partent tous deux de `POSE0`.
