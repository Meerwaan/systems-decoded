# 082 sapin : état au 21/12, 19 h 40
- Voix et 3 sons enregistrés par la conversation du planning ; ne pas relancer voice ni sons.
- Blancs resserrés sur les silences mesurés (resserrer-silences-mesures.cjs, garde 0,12, ratio 0,5) : film 65,3 -> 62,3 s, parole intacte (48,0 s comme la prise). debit.mjs mordait 14 mots : ne plus l utiliser. Ne pas relancer voice (remet la prise d origine) : npm run build.
- En attente : l'écoute de Merwan (MÊME TON PARTOUT signalé), puis le rendu des 080 et 081 avant la 3D.
- Pour le chef de production : deux salons (le tien, celui du voisin) ; eau dans l'aubier, pas au centre ; aucun '12 h' à l'écran ; aucun geste d'allumage ; un son tenu trop fort vers 33 s (monteur-son).

## 21/12, consignes de la suite (relayées par la conversation du planning)
- Voix et sons faits, voix validée (`audio/voix.wav`, 61,8 s) : n'y plus toucher, ni `voice` ni `sons`.
- Départ 3D : au message de la conversation du 081 (`local_8786627d-10d2-4a5c-bde0-abe30e507222`), si `get_usage` le permet.
- Aller jusqu'au film final sans attendre Merwan : brouillon relu contre le 064, corrections, rendu, `qa`, couverture, textes (`scripts/posts.mjs`), copie iPhone, ligne du calendrier (24/12, 20 h).
- 3D figée : écrire aussitôt au 083 (`local_1d179b1b-354a-441a-84b8-49c1631c17c8`), sans attendre la fin du rendu.
- Limite de jauge : noter l'état ici, programmer la reprise à la remise à zéro, sinon écrire au planning.
- Restent à Merwan : tout crédit de plus, la publication. À la fin, lui dire ce qui reste faible.

## 21/12, 21 h 50 : signal du 081 reçu (final rendu), jauge 42 % (remise à zéro 00 h 40 heure de Paris), hebdo 21 %. Chef de production lancé, de l'architecte au brouillon + qa + retouches.

### Consignes image (à respecter par tous les agents)
- Deux salons : le tien et celui du voisin. Même cadre, autre mur, autre fauteuil, même sapin vert. L'arrosé de l'acte 3 est cohérent avec celui du voisin.
- Garder l'arbre annoncé à la fin du 081 (`episodes/081-radar-tourelle/src/`, le lire sans le modifier) : même silhouette, guirlandes, cadeaux.
- L'eau monte par l'aubier (anneau clair, près de l'écorce), jamais au centre du tronc.
- Aucun « 12 h » à l'écran. Pas deux flammes identiques. « 7 MW » en chiffre géant.
- La cause du bouchage de la coupe (résine, air) n'est ni montrée ni dite.
- Aucun geste ni source d'allumage montré. Personne de blessé.
- « 30 s » = le pic du sapin, jamais « salon détruit ». Étiquette « 18 » à la scène de la porte.
- Panneau du 083 : chaise de bureau de trois quarts, tube à gaz éclairé, sans explosion ni chiffre.
- `hookTitle.until` à recaler sur la fin réelle de « brasier », avant la coupe chez le voisin.
- `npm run sfx` : un son tenu trop près de la voix 2 s à partir de 33,4 s, à corriger par le monteur-son.
- Voix validée par Merwan : ne jamais lancer `voice` ni `sons`, zéro crédit. Empreintes : `docs/journal/082-md5-voix.txt`.
- Leçons du 081 : `cover` avec `--gpu` ; l'éclaté de « on l'ouvre » et le plan du seuil ont dû être repris, les soigner dès le départ.

## Journal du chef de production
- 21/12 21 h 55 : départ, fenêtre 42 %, hebdo 21 %. Arrêt demandé AVANT le rendu final. Interdits : kit/, scripts/, voix, commit.
- Architecte lancé.
- 22 h 12 : architecte rendu (a563418b1757e3fa5, 0,32 M ; docs/082-decors.md, docs/082-actes.md). Jauge 48 / 22. Lancés : 4 décors (salon, sapin, feu, coupe). Ensuite : intégration, première image, docs/082-actes-maj.md, 5 actes.
- 22 h 36 : 4 décors rendus (salon a3e3c8ee39bc378bf, sapin a543f20979d1c1f84, feu a9f29e5dbbe4cf981, coupe a463fc2d3a928e2de ; 0,93 M). En cours : intégration par le chef.
- 22 h 50 : intégration faite, première image D4 (éclairé 54 %), docs/082-actes-maj.md écrit, pas de décorateur. Jauge 54 / 23. Lancés : acte1, acte2, acte2b, acte3 ; puis fin.js, monteur-son, relecture, retoucheur, brouillon.
- 23 h 02 : actes rendus (acte1 a6538d448ced186ee, acte2 a2d6401d63b358480, acte2b ad77352ce688d0150, acte3 a4d7bb4c1a695e2b2 ; 0,73 M), lignes appliquées (main.js CLOCK, sapin.js sap, chip-coupe). Jauge 58 / 23. fin.js lancé en arrière-plan ; relecture 0-41 s.
- 23 h 12 : fin.js rendu (a9f76b63621a75814, 0,19 M ; bug : snap réservé GSAP → bend 1→2 casse). Relecture r1–r3 lue.
- 23 h 20 : relecture r1–r8 + ouverture lues ; camera ✓ 0 %, 22 coupes. Défauts → retoucheur : 11,2–13 feu en dalle détachée ; 6,2/27,6 tubes verts néon ; ouverture 14,3–14,8 traînées, 14,95–15,6 bande d'étages en haut ; 57,3–58,6 chaise sombre sous le panneau. Retoucheur + monteur-son lancés.
- 23 h 35 : retoucheur (a2cd0ce7ce602ca12, 0,16 M) et son (abc3daf2d6f0842e7, 0,10 M ; 18 sons, oreille ✓) rendus. Chef : ton ajouté, openLift en smoothstep (plan.js).
- 23 h 40 : check ✓ 64/64, camera ✓ 0 %, sfx oreille ✓. Brouillon lancé.
- Textes : entrée 082 ajoutée à scripts/posts.mjs (posts.mjs passé) ; calendrier 082 = 2026-12-24.
- 23:09 (heure réelle ; les heures d'avant étaient estimées) : brouillon 1 qa ✓ (0 parasite, voix 0 ms, −14,01 LUFS, oreille ✓, éclairé 52 %). Consigne du coordinateur : aller jusqu'au final (render, qa, cover --gpu, phone), textes et calendrier pour lui. Chef : recul après « s'éteint » allongé (acte3, trigger+0,62).
- 23:10 : 3D FIGÉE, rendu final lancé (aucun rendu extincteur en cours ; un E05 Blender tourne).
- 23:14 : final rendu, qa ✓ (0 parasite, voix 0 ms, −14,01 LUFS, oreille ✓). Couverture : première image, « Ton sapin : brasier en 30 s ».
- 23 h 17 : TERMINÉ. Final, couverture (--gpu), copie iPhone (28,8 Mio). Jauge 68 % / hebdo 24 %. Agents : 3,05 M (architecte 0,32 ; décors 0,93 ; actes + fin 0,92 ; retoucheur 0,16 ; son 0,10). Voix intacte (md5). Restent au coordinateur : posts.mjs, calendrier. Faibles : ouverture 14,9–15,0 encore floue ; arbre en verre (6,2 / 27,6) en pelote grise ; recul flou 40,9–41,2 ; seconde 17 heurtée (bûche) ; dos de la chaise sous #next après 59 s.

## 21/12, 23 h 16 : FILM FINI
- renders/082-sapin-qui-s-embrase.mp4 (62,3 s), couverture, iPhone (28,8 Mio). qa : 0 parasite, voix calée, −14,01 LUFS, oreille ✓ ; check ✓ ; camera 0 % fixe ; sfx 18 sons, 0 ✗. voix.wav intact. Textes et calendrier (24/12) faits.
- Plans encore faibles : bûche de l'ouverture (14,95–15,0 s, un étage flou ; saut à 17,0 s) ; arbre en verre 6,2 s et 27,6 s (pelote grise) ; recul flou 40,9–41,2 s ; dossier de la chaise sous le panneau après 59 s ; brasier qui mange l'arbre 1,5–3,2 s. Les deux sapins brûlent côte à côte alors que l'essai les a testés séparément (dit dans sources).
- Jauge : 68 % fenêtre, 24 % hebdo ; agents ≈ 3,05 M jetons.
