# 078 essuie-glace auto — état (chef de production)

Consigne : de l'architecte à la porte avant le brouillon (planche de 6 instants dans .cache/planches/078/, check, camera). Pas de render, pas de posts, pas de commit, pas de crédit voix. Deux agents à la fois au plus (077 et 079 tournent). Pause si fenêtre 5 h > 80 %.
Voix figée 66,1 s ; hookTitle présent ; six sons 078-* dans kit/sons/.

## Fait
- 15/12 ≈ 04:50 : chrono decors, jauge 52 % / hebdo 56 %.
- architecte aef2c57dc3087c1e1 rendu (287 k, 23 min) : décors lavage.js, capteur.js neufs, voiture.js reprise 067 + essuie-glaces ; 5 actes (acte1, acte2, acte2b, acte3 court → avec fin) ; candidates image 0 dans .cache/planches/078/candidates.json (B préférée, à refaire sur décors finis) ; 2 keyFigure seulement (45 degrés, 0 seconde).

- decor lavage.js a87c84753ca886c1c rendu (235 k, 27 min, 30 img) : éclairé hook 66 %, profile 85, bay 77, climax 87 ; à voir : jets, rai de soleil, porte de face, flaques. Journal docs/journal/078-lavage.md.
- decor voiture.js a6053d0068e82ebeb rendu (270 k, 27 min, 32 img) : POSE0 éclairé 57 %. Faibles : mains en gros plan « jouet » (stalk court), balai de `skim` petit à 270 px, nappe flood 1 non revue, `climax` mangé par la brosse (capot ¾ de rechange au journal docs/journal/078-voiture.md « Poses qui cadrent »).
- Appliqués par le chef : plan.js N inversé corrigé ([0, U[2], -U[1]], aucun usage encore), PROFILE (TOP du 067), WIPER.pivots + sweep [64, 70] ; world.js VIEW.hands / VIEW.stalk ; index.html #hud-shade plus dense (2 avertissements de contraste restent à 62,46 s, sur bouchons). check passe.
- 15/12 ≈ 05:45 : jauge 90 % / 61 % → PAUSE (consigne : > 80 %).

- 15/12 ≈ 07:05 reprise (chef 2) : jauge 1 % / 62 %. decor capteur.js ac2dd391688517de8 rendu (286 k, 31 min, 12 img) ; decorateur a56ab0102dd3eeb5d rendu (191 k, 14 min, 27 img : bornes d'aspiration, dévidoir, armoire ; gain visible sur `pov` seul).
- Appliqués : VIEW (6 poses capteur + promesse ; exploded d 46 pour une POUSSÉE vers explodedClose d 39), docs/078-actes.md ease "none" ; voiture.js plaque (face imprimée) et sigle masqués.
- Image 0 : A retenue (69 %, planche .cache/planches/078/image0.jpg) ; porte 064 avant actes .cache/planches/078/porte064-avant-actes.jpg : ouvre et coupe tiennent ; climax : mousse en pâtés beiges (foam 1) → retoucheur après actes. docs/078-actes-maj.md écrit.

- acte1 aa32f489adf15b517 rendu (188 k, 15 min, 26 img : 8 plans, camera sans plage fixe) ; acte2 a7fb7e9e5c3d6f5b0 rendu (172 k, 15 min, 26 img : poussée d 49 → 46 + roulis −25°, pile ≈ 80 %). index.html #hud-shade 0,9/0,86 86 % appliqué.
- Planche ouverture .cache/planches/078/ouverture.jpg : cascade lisible, pièces pleines ≈ 80 % ; MAIS « Alors… » capteur ≈ 40 % en haut à gauche, fond chargé (lanières grises floues, ciel blanc), tige noire qui barre en bas à droite → retoucheur.
- Défauts acte1 (son message) : 1,70–2,85 balai/brosse pas croisés ; VIEW.hands « jouet » ; 3,85–5,40 brosse en frange, balais illisibles ; 6,80–9,18 verre sombre sur sombre.
- ≈ 08:10 jauge 43 % / 67 %.

- acte2b abfb5ab9e4e4af9bd rendu (166 k, 12 min, 26 img) ; acte3+fin a12e0cb76be860717 rendu (196 k, 15 min, 26 img). check passe (0 erreur), camera 2 % quasi fixe, 23 coupes, MAIS 103 °/s à 19 s, 82 à 12 s.
- Relecture rel1–rel4 (.cache/planches/078/rel*.jpg) : mousse en pâtés beiges partout (41,5 · 44 · 47,5 car couverte), reflets de tubes en tirets blancs (4,6 · 8 · 41,5), 2,2 sans balai, 4,6 illisible, 8,0 sombre/sombre, coupe 20–32 pâle grise, 35–36,5 dehors flou pâle, climax pas le plus fort, main « jouet » 50,5, abo 57 surexposé, sigle peut-être encore visible (60–63).
- ≈ 08:30 jauge 56 % / 69 %.

- monteur-son a3d57bbf9c1a6342e rendu (119 k, 5 min) : 17 sons + 6 boucles, aucun ✗ oreille, extrait audio/essais/078-son-ecoute.mp3 ; 078-balai-brosse cassé (0,12 s, non utilisé). retoucheur aa48d475c945d09e5 rendu (310 k, 32 min, 150 outils) : mousse refaite (lavage.js `lump`), sigle masqué (update du 067), « Alors… » 55 %, coupe à 18,92 et à 50,21, boucle sans freinage.
- ≈ 09:45 PORTE AVANT BROUILLON : .cache/planches/078/porte-vs-064.jpg (6 instants au-dessus du 064). check passe (0 erreur), camera 2 % quasi fixe, aucune plage fixe, 25 coupes. Jauge 75 % / 72 %. Main rendue, attente du go.

- 15/12 retouche 2 (retoucheur, liste fermée 1–6) : ouverture sur fond sombre et halo, baie et portique masqués sous `bay` < 0,3 (world.js), tige = caisse → `xray` 1 à l'ouverture ; climax capot ¾ bas, brosse floue en haut, perles atténuées ; coupe du verre en vraie matière, fond chaud ; 8,0 balai debout (haut de course calé) ; 57,0 exposition × 0,6 au soleil ; image 0 `FIRST.wipe` 0,4 (68 %) ; sons recalés 18,92 / 50,21, `078-balai-brosse` marqué `inutilisable`. Planches `.cache/planches/078/retouche2/` (ouverture.jpg, verif1.jpg, verif2.jpg). check 0 erreur (contraste 68/68), camera 2 % quasi fixe, aucune plage fixe, sfx sans ✗.

## En vol
- rien.

## Reste (après le go)
1. À revoir sur le brouillon : climax 41,5 (bras gris satinés lisibles mais pas éclatants sur le verre sombre) ; trait gris très fin bas à droite 15,3–16,2 (caisse en rayons X) ; 32,30 la jauge garde la baie et la brosse derrière (hors liste).
2. render --draft, qa --file, retouches du brouillon, render, qa, cover (cover proposé journal 078-acte2 : repère ordre 11,06), phone. Pas de posts.mjs.

## Brouillon (15/12 ≈ 13:30, orchestrateur)
- Retouche 2 (retoucheur, 221 k) : 6 points faits ; + `bay: 0.25` sur la coupe de la jauge (acte2b.js, 32,30) ; check 0 erreur.
- renders/078-essuie-glace-auto-draft.mp4 ; qa --file : voix calée (0 ms), -14,04 LUFS, aucune image parasite, aucune plage lente avant 25 s, 68 % éclairé à 0-1 s, oreille ✓.
- Planche .cache/planches/078/brouillon/brouillon-vs-064.jpg (+ zoom.png). Ouverture OK à 270 px. CLIMAX 41,5 NON : le bras est un trait gris fin, la brosse orange nette domine le haut. 0,04 : balai gris flou au bord gauche, pas « noir net en diagonale ». → arrêt, planche envoyée, rendu final non lancé.

## Retouche 3 (15/12, retoucheur, liste fermée 1–2)
- Climax 41–42,5 : nouvel état `shine` (bras et balais acier clair, liseré du vernis) et `strips` 0,3 (brosse assombrie), `dof` 10 ; cadrage face au verre, bras debout au centre en haut de course (acte3.js). 0,04 : `FIRST.wipe` 0,46 (balai foncé, net, en diagonale ; 68 % éclairé). Planches `.cache/planches/078/retouche3/` (v1–v3, e1–e3). check 0 erreur (contraste 68/68), camera 2 % quasi fixe, aucune plage fixe.
- À voir au prochain brouillon : point chaud blanc du vernis sur le bras à 41,4 / 42,3 ; la netteté du balai à 0,04 (flou d'obturateur, visible seulement au rendu).
- Retouche 3 (140 k) : climax `shine`/`strips`, FIRST.wipe 0,46. Correction orchestrateur : `...L_GLASS` rétabli dans acte2b.js (ma ligne `bay` l'avait mis en commentaire au brouillon 1). Brouillon 2 : qa propre, 0,04 balai noir net en diagonale, climax lisible ; vernis du bras adouci (voiture.js). → rendu final.
- Couverture : cover.at 47,5 (voiture dans le lavage), cam { shift: -430 } — l'ancienne (reponse:brosse) ne montrait que la brosse floue.
