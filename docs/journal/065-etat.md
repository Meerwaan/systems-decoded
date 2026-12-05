# 065 Portique antivol — état du chef de production

Consigne : de l'architecte au film rendu (render, qa, cover, phone, posts). Voix enregistrée (18/11), hookTitle présent, sons du sujet dans kit/sons/065-*. Règle 6 son : l'alarme jamais sous la voix.

- 04/12 16:55 · chrono decors · jauge 6 % / hebdo 1 %. Catalogue : aucun décor de magasin, de caisse ni de sac → décors neufs.
- Architecte lancé (vague 1).
- Consigne coordinateur « le buzz » (Merwan) : image 0 ≥ 30 % éclairé, portique rouge + sac en contre-plongée ; menace une coupe / 2-3 s ; camera quasi fixe < 10 % ; 3-5 keyFigure SI chiffres dits (il n'y a que 58 000 et 50 → un seul) ; titre-choc / légende / épinglé seulement si gain net.
- Rendu : architecte a3037778 (290 k), decor-portique af94c902 (211 k), decor-magasin a4bb7256 (250 k). Chrono agents notés.
- 17:50 · « À changer ailleurs » appliqués dans world.js (11 VIEW, pocket, FIRST.alarm 1). POSE0 = P2 (d 115, el −16, 53 % éclairé) collée. docs/065-actes-maj.md écrit.
- Jauge 30 % / hebdo 6 %. Vague 2 : decorateur + fin.js. Puis vague 3 : acte1, acte2, acte2b, acte3. Puis monteur-son, relecture, brouillon, retoucheur, rendu.
- 18:05 · rendus : decorateur aeb60e80 (156 k, 3 touches, rien ailleurs), fin ad41053c (164 k ; plans faibles 68,2-70,9 plateau voilé, 71,6-75,5 voile beige, like/abo bornes fines). till de la fin appliquée. Vague 3 lancée : acte1, acte2, acte2b, acte3.
- 18:25 · rendus : acte1 aff68917 (170 k), acte2 a00d28e7 (141 k), acte2b a3d26742 (178 k), acte3 a9cde8aa (157 k). Appliqués : exploded az −72, coque fade (1 − core). Couverture proposée : acte2 repère coeur ou acte2b chante+0,45 (journaux). Suite : monteur-son.
- 18:35 · monteur-son a3e83a26 (112 k) : 18 sons, sfx sans ✗ oreille, alarme 2,46/3,74/64,27 dans les souffles. Relecture en cours.
- 18:55 · relecture 5 planches (.cache/planches/065/relecture/p1-p5), check OK (1 ⚠ contraste 26,37), camera 13 % quasi fixe (cible < 10 %), brouillon rendu, qa : voix calée, −14,01 LUFS, oreille ✓, ✗ 1 parasite 52,20 s, heurtés 52,8 · 79,4 · 3,1 · 61,3 · 4,9 · 17,3 ; 1re demi-seconde mouvement 2,1.
- Retoucheur unique lancé sur acte1, acte2, acte2b, acte3, fin (liste dans sa consigne).
- 19:45 · retoucheur ac5c0896 (184 k) : camera 5 %, qa 0 parasite. Appliqués : portique.js l.330/331/336 (boucle qui appelle), fin.js like (passer 0.6, walk −1200, orbite az −54 : plus de corps au premier plan à 85 s). Couture 0/2847 vérifiée sur le brouillon. Suite : check, render, qa, cover, phone, posts.
- 20:00 · LIVRÉ : renders/065-antivol.mp4 (qa : 0 parasite, voix calée, −14,01 LUFS, oreille ✓), couverture (cover : core 0, az −62, coque + lamelle), iphone (30,4 Mo), posts.mjs ✓. Brouillon supprimé. Chrono stop. Jauge 56 % / hebdo 9 %. Agents : ≈ 2,01 M.
- Un cran en dessous : 68–75 s voile beige (plateau, étiquette dans le sac), 77,5 étiquette « autre magasin » petite sur kraft, 53,0 s mouvement heurté 19 (éclair de la salve). Reste : écoute de Merwan (alarme 2,46/3,74/64,27, diapason tenu 56,9 s), publication.
