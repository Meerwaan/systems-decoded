# 066 pneus hiver — état (chef de production)

- 06/12 ≈ 21 h 45 UTC : départ. Script, voix, sons du sujet faits ; src/ = modèle. Pas de hookTitle (consigne : n'en pas inventer). Jauge 5 h 3 %, hebdo 10 % (remise à zéro 07/12 01 h 30 UTC).
- Vague 1 : architecte (en vol).
- Architecte rendu (aad8b915b296edc28, 288 k, 22 min) : check passe ; décors route.js, pneu.js, contact.js (docs/066-decors.md) ; actes docs/066-actes.md ; 4 candidates .cache/planches/066/architecte/essais-premiere-image.json, POSE0 provisoire sur b. VIEW.tyreRoad == VIEW.whole (raccord).
- Vague 2 : decor × 3 (route, pneu, contact) en vol.
- Décors rendus : route aa0690932e1525684 (230 k), pneu a49f586dbfb4e316f (276 k), contact a4e7cca2afd85dac6 (254 k). À changer ailleurs appliqués (VIEW ×4, BENCHED rolled, sunk, PAIR.thermo, cover.cam). Reste : bande verte contact.js devant la coupe avec press (→ retoucheur).
- Première image : b « la roue » (66/76 % éclairé), POSE0 inchangée. Pas de décorateur (route déjà vivante : phares, flocons, crêtes, station ; 5 agents > 4).
- Vague 3 : acte × 4 en vol (docs/066-actes-maj.md écrit).
- 23 h 55 reprise (session coupée 23 h 46) : actes 1-3 + fin écrits, check passe ; journal acte1 absent (agent coupé avant son journal, fichier écrit 133 l.) ; jetons des actes non connus. cover.cam (acte2) appliqué. Bande verte contact.js (acte3, pneu) → retoucheur.
- Nouvelle consigne (coordinateur, Merwan « buzz à tout prix ») : hookTitle si l'accroche le permet → agent accroche en vol ; puis monteur-son ; « 50 » géant d'acte1 (0–4,7 s) à décaler sous/après le titre.
- Accroche rendu (af5e5516ae0b8a901, 78 k) : hookTitle {lines ["Pneus *été*","sur la neige"], until 5.1} ; acte1 : « 50 » géant et chip-ete commentés (zone haute au titre) ; check passe. Second titre prêt : ["Freiner à 50","sur la *neige*"]. À Merwan : « tu roules encore à 30 » sans « environ » (calcul [O]) — reprise voix ? A·B·C finit à 11,8 s.
- Jauge 00 h 02 : 5 h 33 %, hebdo 14 %. Vague 4 : monteur-son en vol.
- Son rendu (ab99e896eae1b7a5b, 116 k) : 18 sons, 0 ✗ oreille. À faire écouter : 066-gomme-neige deux temps ; extrait audio/essais/066-son-ecoute.mp3. Relecture en cours.
- Relecture (.cache/planches/066/relecture/p1-p4.jpg) + brouillon : qa ✓ voix calée, 0 image parasite, −14,03 LUFS, oreille ✓ ; première seconde éclairé 56 %. Mouvement faible 1–4 s et 6–9 s.
- Vague 5 : retoucheur × 1 (acte1, acte2, acte3, contact.js, fin.js) en vol. Jauge 00 h 10 : 37 % / hebdo 15 %.
- Retoucheur rendu (ac0dff0f8070a90b2, 168 k) : 9 points traités (bande verte contact.js non reproduite, non touchée ; duel encore coupé aux bords). check passe.
- 00 h 28 FINI : renders/066-pneus-hiver.mp4 (qa ✓ voix calée, 0 image parasite, −14,03 LUFS, oreille ✓, éclairé 1re s 56 %), couverture, iphone, posts.mjs (légende TikTok et titre YouTube resserrés, fidèles). Jauge 41 % / hebdo 15 %.
- Reste à Merwan : écoute (cabine + 066-gomme-neige), « tu roules encore à 30 » sans « environ » (reprise voix ?), titre-choc pilote (second prêt), publication.

## Passe DA « standard 064 » (07/12, consigne coordinateur ; sortie 20 h, rendu avant 18 h)
- Points à reprendre : 3 lieu (établi = grille dans le noir ; rainures sur plan gris ; 7 °C bande blanche sur noir) ; 4 néon (roue hiver verte 51–79 s, liserés permanents) ; 2 lumière (gris plat après acte 1 : soleil bas / phare) ; 7 climax acte 3 (arrêt au bord du passage = plan le plus fort). Interdit : voix, texte, fin, CTA. Ancien rendu copié : .cache/planches/066/066-v1.mp4.
- Passe 1 (00 h 50, jauge 42 %) : decor × 3 en vol — lieu.js + lumière world.js (établi enneigé) ; route.js (néon, lumière) ; pneu.js + contact.js (néon, matières, plaque de neige).
- Passe 1 rendue : lieu af64ed006a0015ebb (lieu.js champ de neige soleil bas, grille/pool cachés), route a68725513eb0077f9 (liserés → « morsure » au freinage, soleil bas, phares en cône), pneu+contact a03370a9626cfa570 (gomme pleine, vert seulement aux lamelles). Reste : climax acte3 (pose plus basse face aux phares), 54 s haut gris (VIEW.section), 44 s contraste en-tête (acte2 shift 100→40), chip-gomme ink → retoucheur (vague 2).
- Retoucheur DA a88018fc28bf5dbad (103 k) : climax acte3 bas face aux phares (shift −150), section 54 s recadrée ; 44 s contraste nav = avertissement seul ; soleils route/établi opposés (non raccordés). check passe.
- 01 h 25 planche 6 instants après passe 1 : .cache/planches/066/da/apres6.jpg (0.04, 14, 23, 28, 54, 60.4) à côté de docs/standard/064-planche.jpg. Verdict chef : 14, 23, 28, 60.4 tiennent (vrai lieu de neige, climax bas face aux phares = fort). NON sur deux plans :
  · 0,04 s (première image) RECULE : voile laiteux blanc (gerbe + reflet du soleil) sur la moitié gauche, ton pneu été gris délavé, plus de contraste (éclairé 89 % mais illisible). → passe 2 route.js : retirer le voile (gerbe moins dense, reflet hors du pneu), gomme sombre sur neige claire, la trace signal garde la menace.
  · 54 s (section) : gris plat, pavés en rectangles sombres sans dégradé ni source. → passe 2 pneu.js/contact.js (lumière rasante du lieu sur la coupe, lamelles vertes lisibles) ou lieu.js.
  · Option : soleils route/établi opposés à la coupe de 21 s (lieu.js SUN.az ≈ 140).
- Le chef s'arrête ici : contexte ≈ 190 k (limite 200 k). RESTE : passe 2 (decor route.js + decor pneu/contact, une vague), planche 6 instants vs 064, check, render --draft + qa, render, qa, cover, phone (posts déjà faits). Rendu final avant 18 h. Jauge 01 h 25 : 5 h ≈ 60 % (remise à zéro 01 h 30 UTC), hebdo 17 %.
- Passe 2 (07/12 00 h 10 UTC, jauge 61 %) rendue : route a9497ca0f0a759574 (88 k ; voile retiré, éclairé 0,04 s 75 %), pneu+contact a30b52eb278c37a5e (141 k ; lumière rasante RAKE source soleil sur la coupe 54–57 s). check passe. Option soleil 21 s non faite (RAKE suit lieu SUN).
- Planche passe 2 (.cache/planches/066/da/passe2-6.jpg) : 0,04 s tient (voile parti, 75 %), 14/23/28/60,4 tiennent ; 54 s hésite (bande mince) → passe 3.
- Passe 3 : retoucheur ae0e1709201268952 (111 k) acte3.js coupe 52–57 s (fov 29, el 14, pavés 760–1150 px). Reste : empreinte contact.js devant la coupe (tache droite 53–54 s), recul 57,3–58 à juger au qa.
- Planche passe 3 (.cache/planches/066/da/passe3-6.jpg + coupe3-f.jpg) : OUI (54 s pavés grands, 55,5/57 éventail vert fort). Tache empreinte bord droit 53–54 s laissée (zone boutons TikTok). → check, brouillon.
- Brouillon qa ✓ (voix calée 0 ms, 0 image parasite, −14,03 LUFS, oreille ✓, éclairé 1re s 78 %, heurté max 58,1 s = recul rapide vers la coupe, accepté). → rendu final.
- 00 h 43 UTC FINI passe DA : renders/066-pneus-hiver.mp4 (qa ✓ voix calée, 0 image parasite, −14,03 LUFS, oreille ✓, éclairé 78 %), couverture, iphone refaits. Posts inchangés. Reste à Merwan : écoute, publication 20 h.
- Jauge fin 00 h 43 UTC : 5 h 84 %, hebdo 21 %. Agents passe DA 2-3 : 339 k.
