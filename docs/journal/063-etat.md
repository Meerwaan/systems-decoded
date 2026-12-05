# 063 distributeur — état du chef de production

- 01/12 22:30 : chef lancé (architecte → rendu). Voix, script, hookTitle, sons du sujet (kit/sons/063-*) faits. Jauge 17 % / 81 % (remise 03:00 Paris).
- Vague 1 : architecte (en vol).
- 22:52 architecte rendu (ab3caee4ab84c57f4, 250 k, 21 min) : check OK ; décors neufs station.js, facade.js, cassette.js ; actes acte1, acte2, acte2b, acte3, fin ; candidates A (préférée), C, B, D dans docs/063-actes.md. À changer ailleurs = kit/gabarit (pour Merwan).
- Vague 2 : decor × 3 (station, facade, cassette).
- 23:12 décors rendus (station a3a7c44b82a6f4676 200 k ; facade a01e5333cceaea4bc 148 k ; cassette a5882a4f169c4c981 196 k). À changer ailleurs appliqués dans world.js (VIEW, flash station, apply sans allocation). check OK.
- Image 0 : A (POSE0 tel quel), 61 % éclairé (.cache/planches/063/image0.jpg). docs/063-actes-maj.md écrit.
- 23:22 vague 3 rendue : decorateur a12892e04c70c3318 (127 k, village au loin, branché par le chef dans station.js), acte1 ad36660c39e62f24e (142 k), acte2 aa79c76961d00227e (138 k), acte2b ae2dc1972c5f4e01d (143 k). check OK.
  Défaut commun : bande blanche laiteuse en haut du cadre sur VIEW.slot / climax (verre du coffre, facade.js safeGlass rim 0,3 vu de dedans ?). Couverture proposée : acte2, repère eclate:liasse (pose dans 063-acte2.md).
  Plans faibles : acte1 1,1 s plaques déjà hors cadre, 14 s station vide sombre ; acte2 21,2 éclaté sombre ; acte2b 33,4 non revu.
- Vague 4 : acte3 + fin + retoucheur facade.js (bande laiteuse).
- 23:40 vague 4 rendue : acte3 a1f4dfcc717588036 (144 k), fin ae4e8211c95e87bb9 (144 k), retoucheur facade a1fa891343f3c04b9 (116 k : nearFade sur la coque du coffre). Chef : safeFade dans station.js (verre de la station effacé quand l objectif est dans le coffre) ; voile parti (planche .cache/planches/063/voile.jpg), reste une barre claire en haut à 17,3 et un verre laiteux à 56.
  À revoir : acte3 « dans le noir » 51,9 ; fumée invisible 60,6–63,4 ; fin 74,3 paume minuscule au ras de 1600, 84,6–91,9 mains petites, morceaux du billet au bord droit.
- Vague 5 : monteur-son.
- 23:58 monteur-son rendu (a331aa9ec02d1c67f, 94 k) : 17 sons, duck −8, extrait audio/essais/063-son-ecoute.mp3. Son de réserve 063-pieces-paume (like, 84,22) À FABRIQUER = dépense, pour Merwan.
- Relecture rel1-6 (.cache/planches/063/). Brouillon + qa : voix calée, −14,04 LUFS, éclairé 38 %, ✗ 1 parasite 8,53 ; heurtés 17,8 / 57,0 / 11,8 / 62,0 / 8,7 / 19,5.
- Jauge 46 % / 85 %. Vague 6 : UN retoucheur (acte1, acte2b, acte3, fin).
- 00:12 retoucheur rendu (a1da5dc8c516d0df4, 115 k) : parasite 8,53 et heurtés corrigés, cadrages coffre/fin améliorés (planche rel7). Restent : verre du dessus du coffre (filet laiteux 41,5 / 62,5), heurté 19,5 (ouverture acte 2). Rendu final en cours.
- 00:35 FINI : renders/063-distributeur.mp4 (qa : 0 parasite, voix calée, −14,04 LUFS, éclairé 51 %), couverture (éclaté, repère eclate:liasse, cover.state ajouté), copie iPhone, posts.mjs OK. Jetons d agents ≈ 1,96 M (13 agents). Jauge finale 48 % / 85 %.
- Reste (non bloquant) : heurtés 19,5 / 50,4 / 53,4 ; filet laiteux du verre du dessus du coffre (41,5, 62,5) ; son de réserve 063-pieces-paume (like 84,22) à fabriquer = dépense, pour Merwan ; jet/boîtier sonnent ≈ 0,9 s après l image (souffles) ; « À changer ailleurs » kit de l architecte (--words, mot élidé, data-labels xl, .chip--live) pour Merwan.
