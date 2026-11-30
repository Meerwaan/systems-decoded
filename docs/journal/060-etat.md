# 060 heures creuses : état du chef de production

Consigne (27/11, 19 h 20) : de l'architecte au rendu, puis `npm run coupe -- 060`. Voix enregistrée (aucun crédit). Titre-choc validé par Merwan (Heures creuses / ça *change*) : pas d'agent accroche. Zone haute libre jusqu'à sa sortie. Première image = le `voir` de l'accroche (contacteur plein et éclairé, contre-plongée, claque seul, résistance du ballon à l'orange ; pas de fil de fer à l'image 0). Ne toucher qu'à 060 (épisode, docs/060-*, journal 060-*, .cache, entrée 060 de posts.mjs, renders 060). Ni kit, ni commit. Le 059 se monte en même temps sur la même fenêtre.

## Fait
- 19 h 25 : chrono `decors` lancé ; jauge 16 % / hebdo 3 %.

## En vol
- architecte (lancé 19 h 25)

## Reste
décors → décorateur → image 0 + actes-maj → 4 actes → son → relecture, check, brouillon, qa → retouches → rendu, qa, coupe, cover, phone, posts.

## ~~27/11 — EN PAUSE (Merwan, plus de jetons)~~ — pause levée à 20 h 25 (Merwan : on finit le 060, rien d'autre après) ; reprise par un chef neuf sur ce journal
- Arrêt à 20 h 20, à l'étape **décors** : l'architecte avait fini (19 h 54 ; `plan.js`, `world.js`, `docs/060-decors.md`, `docs/060-actes.md`) ; les trois décors étaient en cours, journaux à jour jusqu'à 20 h 19 : `model.js` (`docs/journal/060-model.md`), `reseau.js` (`060-reseau.md`), `couloir.js` (`060-couloir.md`, avec des « À changer ailleurs » pour `plan.js`, `world.js`, `model.js` et les actes, pas encore appliqués).
- Agents coupés : chef-de-production `ac4d8724659efedc6` ; décors `ac9757b9faef6aaf4`, `ae069bef78688dc3d`, `ae81efe931db1711e` (arrêtés avec lui) ; architecte `a1326c4b3ffae2caf` (déjà fini).
- Aucun réveil programmé. Reprise : chef neuf sur ce journal quand Merwan le dira ; les décors repartent de leurs journaux (relire l'état réel des fichiers, ils ont pu être coupés en pleine écriture).
- 20 h 25 : jauge 84 % (hebdo 12 %), au-dessus du seuil d'une vague → EN FILE : reprise à 23 h 03 par un réveil de la conversation principale (un chef neuf, sur ce journal).

## 27/11, 23 h 10 — reprise par un chef neuf
- État réel : `model.js` (834 l.), `reseau.js` (770 l.), `couloir.js` (707 l.) écrits en entier et se parsent ; journaux de `model` et `reseau` sans « Avancement » (coupés en vérification) ; `couloir` fini (journal complet).
- Appliqué : « À changer ailleurs » du couloir — `plan.js` BATH z1 −140, LINE20 neuf ; `world.js` VIEW.chain ; `docs/060-actes.md` accroche az −66 → −68. Le halo du contacteur (model.js) part à l'agent model.
- Jauge 23 h 10 : 4 % / hebdo 15 %. Vague 1 : decor model.js (reprise), decor reseau.js (reprise), decorateur habillage.js.
- 23 h 25 : vague 1 rendue — model `ad0c16f3967b15d3f` (270 k, 12 min), reseau `aa5b57e30082754e3` (225 k, 7 min), décorateur `a5dc6e8c981134810` (268 k, 12 min). Leurs « À changer ailleurs » appliqués (VIEW knob/exploded/contacts/coil/dry/brk/rows/france/curve/siren, `cycles`, `cover.cam`, rail du 016 raccourci dans couloir.js).
- **Habillage NON branché** : le décorateur a ajouté une brique `washer` à `kit/lib/details.js` (+ une ligne à `docs/recette-decorateur.md`) — interdit ; à signaler dans le rapport, ne pas brancher `habillage.js`.
- Image 0 choisie : (a2) POSE0 d 68 az −68, 36 % éclairé (planche `.cache/planches/060/image0.jpg`). `docs/060-actes-maj.md` écrit.
- 23 h 27 : jauge 20 % / hebdo 17 %. Vague 2 : acte1, acte2b, acte3, fin. Reste ensuite : acte2 (vague 3), monteur-son, relecture.
- 23 h 37 : vague 2 rendue — acte1 `af6f777ca6f138d84` (280 k), acte2b `a3ace3d850106fe4e` (307 k), acte3 `a08ab572f2b3f8aa7` (281 k), fin `ab2d0762bed923769` (295 k). Rien d'obligatoire à changer ailleurs (facultatifs non appliqués : `chip-sec` dans index.html, VIEW.dial d 41).
- Jauge 23 h 37 : 34 % / hebdo 19 %. Vague 3 : acte2 seul. Puis monteur-son, relecture.
- 23 h 52 : acte2 `a9e8985fc4e788905` (281 k) rendu ; `cover.state` appliqué. Relecture faite (`.cache/planches/060/relecture/r1–r4.jpg`). Défauts : acte1 3,8 Linky petit, 9,2 manette chargée, 11,4–12 passage sombre (trait blanc) ; acte2 20,8–24,4 capot pâle du Linky dans l'en-tête, 27,0 « Contacteur » = deux ponts illisibles, 29,0 bobine sous les sous-titres ; acte2b 43,5 Linky pâle dans la zone des sous-titres, haut vide ; fin 82,8–86,4 sirène petite.
- 23 h 56 : check ✓ (74/74 contraste) ; brouillon rendu ; qa brouillon : voix calée, −14,05 LUFS, aucune image parasite ; heurtés 3,4 / 11,9 / 16,0 / 31,6 / 26,3 / 24,5 s ; 1re demi-seconde mouvement 0,9 ; plage lente 4,5–8,5 s. Sirène : ROOF_WIDE d 1200 → 1000 (fin.js, par moi).
- Jauge 23 h 56 : 45 % / hebdo 20 %. Vague 4 : retoucheur acte1, acte2, acte2b + monteur-son (en parallèle, fichiers distincts).
- 00 h 15 : vague 4 rendue — retouche acte1 `af1952e16a8f27036` (223 k), acte2 `af823fd1d425acb44` (243 k), acte2b `abb9b9c68eb3ae10c` (191 k), monteur-son `a73cb17def5b5981a` (262 k, 17 ponctuels, extrait non écouté `audio/essais/060-son-ecoute.mp3`). Coupes nouvelles : 3,30 · 11,44 · 15,52 · 20,40 · 24,30 · 26,17 · 27,50 · 28,57 · 31,70 · 45,34. Reste : planche de contrôle, rendu, qa, coupe, cover, phone, posts.
- 00 h 20 : planche de contrôle r5 ✓ (0,3 43 %, Linky 3,8, 20,8 sans capot dans l'en-tête, 26,8 contacteur entier, 29,0 bobine allumée, 43,5 Linky dans la bande). Rendu final 1 : qa voix calée, −14,04 LUFS, **✗ 1 image parasite à 14,37 s** (aussi un saut à 14,17 : le fond de la cuve s'éclaire d'un coup puis décroît sur ≈ 5 images ; déterministe, vu sur `snap`). 1re demi-seconde 1,7 ; plage lente 4,5–8,5 s.
- Jauge 00 h 20 : 59 % / hebdo 22 %. Vague 5 : retoucheur acte1 (le saut de 14,17 / 14,37).
- 00 h 40 : retouche parasite `a9a74c3c948ad54ad` (245 k) : la caméra traversait le mur salle de bain / couloir (chaque face de verre voile le cadre) ; recul arrêté dans la salle de bain (ELEM3) + coupe à 14,36. Même cause à l'aller (11,77–11,97) corrigée par moi : HEAD d 200 → 105, fov 40 (caméra dans la salle de bain). Check ✓. Rendu final 2 en cours.
- 00 h 45 : rendu final 2 — qa ✓ voix calée (corrélation 0,985), aucune image parasite, −14,0 LUFS (crête vraie −0,5 dBTP). Version TikTok (79,7 s), couverture (cam shift −400, d 165 : le Linky ne mord plus « Système décodé »), copie iPhone, textes (`posts.mjs`). Brouillon supprimé de `renders/`.
- Jauge fin : 75 % / hebdo 24 %. Jetons d'agents de cette reprise ≈ 3,37 M (12 agents).
- À Merwan : écouter le son au téléphone (extrait non écouté) ; décider de la brique `washer` ajoutée au kit par le décorateur (gardée ou retirée ; `habillage.js` non branché).

## FINI (28/11, 00 h 45)
