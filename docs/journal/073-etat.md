# 073 Le siphon — état du chef de production (vague 1 : architecte → première image + planche « on l'ouvre »)

- 12/12 ~22:05 UTC : départ. Jauge 32 % fenêtre (RAZ 01:40 UTC), 7 % hebdo. hookTitle déjà là (pas d'agent accroche). Voix 71,9 s enregistrée.
- Choix : chaîne Three.js du kit (le pont Blender du 072 reste un pilote, pas éprouvé pour la production).
- Catalogue : aucune salle de bain pleine (008/house, 004/room en verre) → décors neufs.
- En vol : architecte (lancé ~22:06).
- ~22:27 : architecte rendu (aad4f4ec5464095a8, 285 k, 64 outils, 21 min). Check passe. 2 décors neufs : src/salle.js (lieu), src/siphon.js (système). 5 actes : acte1 0→16,25 · acte2 →29,17 · acte2b →40,56 · acte3 →50,09 · fin →72,4. POSE0 provisoire = candidate A. Candidates : .cache/planches/073/image0.json. Poses VIEW à recaler (stack, rise, plunge, wcHalf).
- ~23:00 : décors rendus — salle (a077657324aa95d7c, 247 k, 22 min, 51 images) · siphon (ac6fc727fdd694201, 284 k, 28 min, 38 images). Check passe. Appliqué : plan.js SUN + EXPLODE ; world.js VIEW exploded/heart/wcHalf/wcTrap/rise/house ; POSE0 = candidate N, FIRST halfWC 1, see 0, under 1, sewer 1, litWC 0.8.
- Planches : .cache/planches/073/image0*.jpg (A→Q), eclate-v1.jpg, ouvre-v1.jpg (acte2 squelette : cascade illisible, à monter par l'acte).
- Défauts → vague retouche : menace absente de l'image 0 (pas d'air d'égout côté WC) ; voile de la dalle quand la caméra est dans le sol ; plan colonne 4–6 % éclairé ; éclaté petit (15–25 % de largeur).
- Hors périmètre (pour la conversation principale) : fiches catalogue de 073/salle.js et 073/siphon.js (lignes dans docs/journal/073-salle.md et 073-siphon.md).
- ~23:20 : retoucheur décors (a81b812d8a8fd76cc, 165 k, 9 min) + décorateur (a73c64a988df2ae0e, 164 k, 10 min) rendus ; « À changer ailleurs » appliqués (gasWC, flush 0, exploded, stack, LIFT grille 36,5). Check passe.
- Première image retenue : N (`.cache/planches/073/cles-v1.jpg`, 71 % éclairé, six points tenus). Planche « on l'ouvre » (décor) : `.cache/planches/073/ouvre-decor.jpg`. `docs/073-actes-maj.md` écrit.
- VAGUE 1 TERMINÉE. Reste (vague 2) : 5 actes (acte1, acte2, acte2b, acte3, fin — 4 à la fois au plus), monteur-son, planche « on l'ouvre » montée vs 064, relecture, check, brouillon, qa, retoucheur, rendu, cover, phone. Hors périmètre : fiches catalogue 073/salle, siphon, habillage.
- Jauge fin vague 1 : fenêtre 52 % (RAZ 01:40 UTC), hebdo 10 %. Jetons d'agents vague 1 ≈ 1,15 M (285+247+284+165+164 k).

## Vague 2 (chef neuf, 13/12 ~23:10 UTC)
- Jauge départ 52 % / hebdo 10 %. Actes rendus : acte1 (a4d5b2a6ef04a17f4, 178 k), acte2 (aca202b538975c246, 155 k), acte3 (ae49534fb137204a8, 169 k), fin (ab7bdef7a5c82930e, 189 k). Journaux docs/journal/073-acte1/2/3/fin.md (sons à poser dedans).
- Appliqué : index.html barre des actes éclaircie + cernée, `.co__t` 62 px en XL.
- Défauts connus pour le retoucheur : air rouge de POSE0+FIRST descend le tuyau jusqu'à y≈1900 sous les cartes (siphon.js : éteindre le fantôme gasWC sous le sol) ; colonne 24,6–26,1 sombre 15 % ; reflet brûlé cuvette 22–24 ; U de biais 17,75 ; climax 47,5–48,4 jamais vu ; traversée du sol floue 46,3–46,7 ; chute 50–54,6 gardes 60 px ; like 62,85 valise sombre ; acte1 7,3–8,3, 12,8–13,5 non revus ; JOUR chevauche 0 à 40,69.
- 60 % : lancé acte2b (seul, vague 2b).
- acte2b rendu (a6c69c89346f7ff65, 172 k) ; check passe (⚠ contraste span2 4,02 → ink). Suivant : monteur-son.
- monteur-son rendu (aeeb91657726bedde, 129 k) : 17 sons, aucun ✗ oreille ; extrait audio/essais/073-son-ecoute.mp3. Relecture démarrée.
- Relecture faite (.cache/planches/073/v2/ouvre.jpg, r1–r5). check passe (⚠ contraste span2 4,02, posé en inline par setAct : accepté). Brouillon lancé.
- Brouillon + qa : voix calée, -14,01 LUFS, aucune image parasite, aucun ✗ oreille ; heurts 10,9 (26,5) 46,4 41,9. Jauge 64 %. Lancé UN retoucheur (acte1/2/2b/3/fin + siphon.js).
- Retoucheur rendu (acf84f1fe4ea5cc31, 221 k) : climax recoupé dans la salle, air sous le sol corrigé, acte1 coupes 7,11/10,82/13,07, pile 45-60 %. Reste ⚠ JOUR (kit), ✗ nav 4,02 (inline kit).
- Planches k1/k2/boucle relues : climax et ouverture nettement mieux, boucle 0,04 = 72,38. chip-egout (inutilisée, visible à t=0 dans look) masquée. Rendu final lancé.
- qa rendu 1 : plage lente 7,5–9,5 → GRILLEW élargie (acte1 l.38 : d 96 az -44 el 20). Re-rendu.
- Rendu final + qa : voix calée, -14,01 LUFS, 0 image parasite, 0 plage lente, 0 ✗ oreille ; check passe (⚠ nav 4,02 inline kit, ⚠ JOUR 40,69 kit). Couverture (--gpu, timeout sans) et copie téléphone faites.
- VAGUE 2 TERMINÉE. Reste à la conversation principale : posts.mjs, écoute de Merwan (cabine + audio/essais/073-son-ecoute.mp3 : porte qui se ferme 41,82 = son d'ouverture ?), fiches catalogue. Jauge fin : 67 % / hebdo 12 %. Jetons d'agents vague 2 ≈ 1,21 M (178+155+169+189+172+129+221 k).
- Un cran en dessous : climax 46,7–48,4 lisible mais receveur crème massif, grille ≈ 25 % ; 7,15 grille dans un halo brûlé ; 36,8 haut de cuvette clair ; chute 52 gardes petites ; colonne 24,6–26,1 sombre.

## Reprise image au standard 064 (13/12 ~01:50 UTC)
- Merwan a vu le film : « c'est quoi cette qualité de merde, on va flop ». Recul sur les points 1, 2, 3, 5, 6 du standard 064 (WC boîte sommaire, pièce grise vide sans source, siphon en coupe/verre tout le film, plans fil de fer illisibles « le tuyau » ≈ 50 s).
- Inchangés : voix, script, sons, minutage. Aucun crédit.
- Sauvegardes : renders/073-siphon.mp4 reste en place ; copie .cache/073-siphon-v1-sauvegarde.mp4 ; sources v1 dans .cache/073-v1-src/.
- Jauge départ : 3 % fenêtre (RAZ 06:40 UTC), hebdo 12 %. Chef de production relancé : décors + habillage + première image, ≤ 3 passes, ARRÊT avant les actes (go de la session principale).
- ~01:50 : chef neuf (reprise image). Diagnostic vu sur v2/k2 : WC boîte crème, pièce sombre sans source, 52 s maison en verre, bonde/coude vert sur noir.
- Plan : vague R1 = decor salle.js + decor siphon.js (en parallèle, API gardée, `under`/`wall` deviennent des écorchés pleins, nouveau `xray` pour l'eau du coude) ; vague R2 = decorateur habillage.js ; puis planche première image + 3 plans clés (.cache/planches/073/v3/), ≤ 3 passes.
- ~02:25 : R1 rendue — decor salle (aa0c361dcfcd294a4, 297 k, 42 outils, 27 min) · decor siphon (ae986e4b6151f3600, 288 k, 41 outils, 23 min). « À changer ailleurs » appliqués (world.js : xray, RP.halfWC, VIEW wc/door/exploded/stack/house/climax/climaxUp, FIRST flush 0,1, ENV_K 0,6 ; plan.js SUN). Check passe.
- Planche .cache/planches/073/v3/cles-v3a.jpg : WC reconnu, salle réelle, bonde chromée, U PVC plein, climax panache. Recul restant : tout baigne dans un voile beige sans noirs (contraste << 064), porcelaine crème, bonde plate brûlée, éclaté pâle sur pâle et petit, U en X = dalle verte géante. ENV on/off : quasi pareil (env0.jpg).
- R2 : retoucheur (salle.js + siphon.js + lumière world.js) + decorateur (habillage.js) en parallèle.
- ~02:45 : R2 rendue — retoucheur lumière (aae5a083dee515826, 178 k, 62 outils, 13 min : clé neutre, fill 0, ROOM_KEY 0,2, eau X en volume, panache éclairé) · décorateur (a4768204e251b1fe4, 129 k, 30 outils, 9 min : rouleau, gobelet, savon, sansevieria, coussin). VIEW bonde/exploded/climax/sectionX appliqués. Check passe.
- Première image : planche .cache/planches/073/v3/image0.jpg (C haute 67 %, C' basse 73 %, A 62 %, D 63 %) → C' retenue (perspective basse, air rouge, S vert, tourbillon) : POSE0 collé, FIRST inchangé.
- Planche 064 v1 : .cache/planches/073/v3/planche-064.jpg (planche-073.json). Tiennent : image 0, WC salle, U en X. Reculent : bonde (grille petite sur receveur gris terne), U PVC plein (dans l'ombre, brun foncé), climax (panache mince et pâle, moins fort que l'image 0). → R3 : retoucheur (passe 3/3). Jauge 23 % / hebdo 15 %.
- ~03:00 : R3 rendue — retoucheur passe 3 (aa85f02c47168d6d5, 137 k, 33 outils, 8 min : bonde chrome ≈ 60 %, lumière rasante dans la découpe (U PVC clair), panache rouge dense). VIEW.climax → pose proche (c2), l'ancienne en `climaxWide`. Check passe (0 erreur).
- LIVRÉ : .cache/planches/073/v3/planche-064.jpg (064 en haut, 073 dessous, 6 × 270 px ; json planche-073-final.json). docs/073-actes-maj.md § v3 écrit.
- Grille 064 : 1 ✓ WC céramique reconnu, plein, 80 % · 2 ✓ fenêtre/soleil (contre-jour au climax ; sur le WC elle se devine seulement) · 3 ✓ grès, faïence, tranche du sol · 4 ✓ vert = eau, rouge = air (l'image 0 porte les deux) · 5 ✓ grille chrome, U PVC plein sur cale, ombre · 6 ✓ X seulement sur `sectionX` · 7 ✓ côté décor (panache 60 %, à monter par acte3) · 8 ✗ de justesse : la bonde reste un cran en dessous (receveur gris, fond flou).
- ARRÊT avant les actes (consigne). Reste : go de la session principale → 5 actes repris (actes-maj v3), son déjà posé, relecture, brouillon, qa, rendu. Jauge fin : 25 % / hebdo 15 %. Jetons agents reprise ≈ 1,03 M (297+288+178+129+137 k).

- 13/12 ~02:45 UTC : go des actes (session principale). Consignes : bonde ≥ 60 % largeur (d ≤ 52, receveur carrelé lisible) ; U plein jamais sur fond noir (sous le lavabo, meuble/mur carrelé et sol derrière, lumière chaude) ; climax panache ≥ 60 %, salle éclairée derrière, plan le plus mobile ; ne pas rallumer au-delà de FIRST.flush. Jauge 25 %.

## Reprise des actes v4 (chef neuf, 13/12 ~02:50 UTC)
- Vague A rendue (jauge 25 → 30 %) : acte1 (ac9388017c4af1727, 113 k : plongée en xray 1,34–4,14, PAN recadré 63 %), acte2 (ab0300128a60e9558, 114 k : bonde d 48 ≈ 65-70 %, coupe 17,10 → éclaté, colonne pleine), acte2b (ac0825728373498d5, 119 k : U plein 29,17, xray 30,26–35,70, wcHalf 90 %), acte3 (a97bfcaee529a4873, 135 k : porte dérivée de door, climax coupe 46,25, panache 55→72 %). Check passe pour chacun.
- Restent un cran dessous : U sous le sol sur fond de tranche de dalle (acte2b 29,2–30,3 ; salle.js éclairer CUT.floor.shower z −42), porte/valise sombre 40,56 et 9,95, reflet lunette 12–13, réservoir dans l'en-tête 21,6/23,4/36,3, climax 46,25–47,0 < 60 %.
- Vague B : fin (seul). Planches v4 dans .cache/planches/073/v4/.
- fin rendu (a14318c99c26fdd5f, 131 k : chute en cuvette coupée pleine, like valise contre palier éclairé, boucle 0,04 = 72,33). sfx impact-sec chute$+0.03 → +0.15 appliqué. Check passe (⚠ nav 4,41 inline kit).
- Planche v4 : .cache/planches/073/v4/planche-064.jpg (0.04, 16.8, 29.9, 18.0, 32.5, 48.2). Hésitation (donc non) : bonde receveur gris sans carrelage lisible, U plein sur fond terne sans la lumière chaude, climax salle derrière sombre. → UN retoucheur (jauge 32 %).
- Retoucheur rendu (aa58104d191e59450, 165 k, 44 outils, 10 min) : receveur en mosaïque 5×5 sous soleil chaud, face de découpe z −42 éclairée (granulats derrière le U), climax panache 70–85 % dès 46,3 caméra plongeante puis grue/orbite, valise gris satiné + lampe palier, lunette coatRough 0,2, WC_IN/HALF/PUSH reculés (acte2). Check passe. Sauvegardes : scratchpad <fichier>-avant-retouche.js.
- Planche finale : .cache/planches/073/v4/planche-064.jpg (avant retouche : planche-064-avant-retouche.jpg). Boucle 0,04 = 72,33 vérifiée (boucle-r.jpg), valise 41,0 lisible, climax 46,6 ok.
- Grille 064 : 1-7 ✓, 8 ✓ avec réserves (U devant la tranche de béton, pas devant un mur carrelé ; panache masse orange floue qui monte dans l'en-tête à 48,2 ; deux néons sur image 0 et principe).
- ARRÊT avant brouillon (consigne). Jetons agents reprise actes ≈ 0,78 M (113+114+119+135+131+165 k). Jauge 34 % / hebdo 16 %. Reste : brouillon, qa, retouches éventuelles, rendu, couverture, iphone (posts.mjs non relancé).
- 13/12 ~03:25 : go de la suite (U sous la douche validé). Brouillon + qa : voix calée, -14,01 LUFS, 0 parasite, ✓ oreille ; heurts 10,6 (18,7) 41,6 (14,0) 54,4 (13,8) ; 21–24 s mouvement < 1. Planche .cache/planches/073/v5/brouillon-a.jpg. Défauts : panache masse floue (priorité), lunette 12,6, fin 53,6/54,3 illisibles, voile gris bas du U 36,3. Jauge 37 %. → retoucheur v5.
- Retoucheur v5 rendu (a8dc2741c9a057191, 165 k, 59 outils, 13 min) : panache en volutes à bords nets (93/81/78 % à 46,5/47,5/48,2, sommet à la ligne de l'en-tête, déborde ≈ 30 px à 46,5), fin 53,22–54,57 = un seul plan sur le U de la douche (≈ 35 %), lunette 12,6 soleil 0,55, cuvette 85 % à 36,45. Non fait : voile laiteux bas du U à 36,3 (LOW/LOW_B ou ce qui couvre CUT.floor.shower), heurts 10,6 / 41,6, poussée 21–25 s.
- RENDU v5 : check passe ; qa voix calée, -14,01 LUFS, 0 parasite, 0 ✗ oreille, 0 plage lente. renders/073-siphon.mp4 remplacé, couverture (--gpu), iphone refaits. Planche .cache/planches/073/v5/rendu-064.jpg. impact-sec reste à chute$+0.15 (le U s'allume maintenant à 53,39, sous le mot : son dans le souffle après la chute, non déplacé).
- TERMINÉ (posts.mjs non relancé). Jauge 47 % / hebdo 18 %. Jetons agents reprise actes ≈ 0,94 M.
- 13/12 ~05:10 UTC : retoucheur v6 (docs/journal/073-retouche-v6.md) : panache en fumée fbm douce (sommet ≥ 500 px, 59–77 %), U 53,4 ≈ 75 %, voile 36,3 levé (uKey déplacée), heurt 41,6 → coupe porte fermée, 10,6 → 12,3, impact-sec retiré. Check passe ; qa : voix calée, −14,01 LUFS, 0 parasite, 0 ✗ oreille. MP4 + iphone refaits, couverture inchangée. Planches .cache/planches/073/v6/.
