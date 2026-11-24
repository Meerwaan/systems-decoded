# 049 — Le GPS : état (chef de production)

Consigne : de l'architecte au rendu final ; voix faite ; aucun crédit ElevenLabs ; seulement les fichiers du 049 ; pas de commit ; 4 agents à la fois au plus.

## 13/11 ≈ 22 h 45 — départ
- Jauge : fenêtre 4 % (remise à zéro 14/11 04 h 40), hebdo 18 %.
- Fait : script, voix (`audio/voix.wav`, `vo.json`, `bed.wav`). `chrono decors` déjà lancé par la conversation.
- En cours : architecte.

## 14/11 ≈ 23 h 10 — architecte rendu (a09ec7b2d4154580a, 0,32 M, 27 min)
- Contrat posé, check passe. 3 décors : route.js (enveloppe du 025), model.js (téléphone), satellite.js. Première image : candidates `.cache/planches/049/premiere-image.json` (A recommandée).
- Décision du chef : le point bleu reste bleu (#3B8CFF, sur le point seul) — la voix dit « ton point bleu ».
- Jauge 31 % / hebdo 22 %. Lancé : vague décors × 3.

## 14/11 ≈ 23 h 30 — décors rendus
- route adb2947c06d6cac50 (0,25 M, 14 min), model aa6f667d0ca20afb5 (0,23 M), satellite a8d2a20b52fc16e2b (0,25 M). « À changer ailleurs » appliqués (VIEW chase/climax/sign/branches/exploded/chip/quartzBench/up/satSky/satBench/clocks ; plan STREAK). check passe.
- Notes des décors : anneaux faibles en plan `high` (rings 0 conseillé) ; carrefour ne frappe qu'à eta ≤ 2 ; climax d 7000 non revu ; POSE0 satellite hors cadre sauf variante « hook » du journal satellite.
- Lancé : decorateur.

## 14/11 ≈ 23 h 45 — habillage + première image
- decorateur ad6f414233cd991ae (0,21 M, 7 min) : fermes, village, lunettes ; rien à changer ailleurs.
- Première image : A (sous le téléphone), planche `.cache/planches/049/image0.jpg` ; POSE0 inchangé. `docs/049-actes-maj.md` écrit.
- Vague actes NON lancée : jauge 89 % (hebdo 29 %), au-dessus de 85 %.

## EN FILE — reprise à 04 h 40 (14/11, remise à zéro de la fenêtre)
Reste, dans l'ordre : `chrono actes` → vague `acte` × 4 (acte1, acte2, acte3, fin ; consigne : dossier, fichier, « lire docs/049-actes-maj.md ») → leurs « À changer ailleurs » → `monteur-son` → relecture (4 planches de 8 à 270 px) → check → render --draft + qa --file → une vague `retoucheur` → render → qa → cover → phone → `node scripts/posts.mjs`.
Agents rendus : architecte a09ec7b2d4154580a · décors adb2947c06d6cac50 (route), aa6f667d0ca20afb5 (model), a8d2a20b52fc16e2b (satellite) · decorateur ad6f414233cd991ae. Aucun en vol. Jetons d'agents du dossier : 1,26 M.
Points à surveiller à la relecture : `climax` d 7000 non revu ; dernière retouche de l'habillage non revue ; étincelle d'arrivée des anneaux (hook) non revue ; reflet orangé coin haut-droit du téléphone.

## 15/11 ≈ 00 h 30 — actes rendus (chef neuf)
- acte1 a9ada0bc0ec81bcbd (0,26 M, 13 min), acte2 a0dc03cd042e7c0bc (0,23 M), acte3 a9659c1361e3f0c53 (0,23 M), fin a3bc6532fef04dc21 (0,22 M). check passe.
- Appliqué : VIEW.climax d 4200 (world.js) ; #chip-300 en colonne (index.html).
- Faibles à relire : a1 12,7–14,5 T illisible, 3,4 / 6,4 téléphone hors cadre, étincelle 5,5 ; a2 42,2 satellites petits, 23,3 puce, 33–36 sat sous en-tête ; a3 56,1 / 58,16 / 49,15 ; fin 78,66, 83,92, 64,6, horloges non revues, 1re/dernière image à comparer.
- Lancé : monteur-son.

## 15/11 ≈ 00 h 50 — son, relecture, brouillon
- monteur-son aa42f7fe2e8f97dfb (0,17 M) : sfx écrit ; manquent 049-clignotant (16,06 muet), 049-pneus-gravier (à retirer du devis).
- Planches .cache/planches/049/r1–r4.jpg. check passe. Brouillon qa : voix calée, −14,06 LUFS, ✗ parasites 6,00 / 6,13 ; heurtés 6,0 · 51,0 · 18,2 · 16,2 · 23,0 ; première demi-seconde 0,4.
- Jauge 39 % / hebdo 43 %. Lancé : vague retoucheur × 4 (acte1+route.js, acte2, acte3, fin).

## 15/11 ≈ 01 h 30 — retouches v1 rendues, brouillon 2
- retoucheurs : acte1 a52671e1c28def85f, acte2 ad347d20f2b1a0f8d, acte3 ad2d9e610cd1287da, fin ad67f4d949b9cb014 (≈ 0,16 M chacun).
- Appliqué par le chef : satellite.js halo étincelle 9→22, smooth(0.8,0.95), 4ᵉ sphère en ink (i===3), fantômes ×2 (SKY_SCALE*2, others *1.4 ; SKY_SCALE global à 16 essayé : casse 7,5/9) ; sfx 045-telemetrie 6,04→6,37.
- Brouillon 2 qa : 0 parasite, voix calée, −14,06 LUFS ; boucle 1re = dernière image vérifiée. Restent : 4ᵉ cercle ink invisible au sol (58,2–58,9), trait 11 km fin (78,7–80), 1re demi-seconde 0,6.
- Jauge 60 % / hebdo 46 %. Lancé : retoucheur satellite.js + retoucheur route.js (makeStreak).

## 15/11 ≈ 01 h 45 — LIVRÉ
- retoucheurs satellite a8bb4eb1648f856f6 (4ᵉ cercle clair épais, anneaux des fantômes à 24·SKY_SCALE) et route a1b97f2f5965cd935 (trait 11 km épais) ; appliqué : acte3 CROSS4/CROSS4b, plan.js STREAK { y 230, from 200 }.
- Rendu final : qa ✓ voix calée, −14,06 LUFS, 0 image parasite, 94,93 s. Brouillon supprimé de renders/.
- Couverture refaite : éclaté du satellite (principe:dit+0,8, état de l'acte 2). renders/049-gps.mp4, -couverture.png, -iphone.mp4 ; posts écrits.
- Reste : sons 049-clignotant (16,06 muet) à fabriquer, 049-pneus-gravier à retirer du devis ; écoute de Merwan (son + voix) ; 1re demi-seconde 0,5 de mouvement.
- Jauge 70 % / hebdo 47 %. Jetons d’agents du dossier ≈ 3,33 M.
