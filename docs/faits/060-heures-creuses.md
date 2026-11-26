# 060 — Heures creuses : qui allume ton chauffe-eau la nuit (et bientôt à midi)

Faits réunis le 18/11/2026. Niveaux : **[P]** source primaire lue · **[S]** secondaire · **[O]** ordre de grandeur / calcul maison.
Non lu : `docs/scale/1M-30j/plan.md` § 2 (la consigne en donne les cinq règles, je les ai appliquées telles que citées). Pas de requête sur Linky côté Enedis « fiche technique » : le contact sec est sourcé via Selectra / Total / Choisir [S] et via le communiqué Enedis d'oct. 2025 [P] qui le nomme.

## 1. Verdict sur l'angle

**Tient, à ajuster.** Le fait est fort, officiel et daté (9,3 M de foyers, début 01/12/2026, Enedis le dit le 10/11/2026), et il touche des électriciens comme des particuliers. Mais le sujet **se voit peu : ●●○ au mieux, ●○○ si on filme un horaire.** Le « tableau qui bascule » est invisible tant qu'on ne montre pas le contacteur qui claque et la résistance qui rougit.
- **Spectacle** : passe à moitié. Événement physique réel : le contacteur jour/nuit qui se ferme (« clac », levier qui bascule) et la résistance du cumulus qui passe au rouge. Pas énorme, mais en cours et lisible sans le son SI on le montre en gros plan dès la 1re seconde. Le spectaculaire est à l'échelle du réseau : **10 GW de chauffe-eau à 23 h** (RTE) ou **2,4 GW qui disparaissent à 12 h 30** (Enedis 2022) ; chiffres invisibles, à rendre par la carte de France qui s'éteint/s'allume.
- **Histoire** : passe si le héros est « ton cumulus », et la raison d'envoyer le film : « regarde ton tableau, ton contacteur est sur AUTO ? ». Le danger d'une scène humaine est faible (une facture, pas la vie). À renforcer par le réseau (le pic) plutôt que par la facture.
- **Angle qui passe les deux** : ne pas raconter « une réforme tarifaire » mais **« Quelqu'un à distance appuie sur un bouton de ton tableau »** : Enedis commande le contact de ton compteur ; en 2022 il a coupé à distance les ballons de 4,3 M de foyers de 12 h à 14 h pour sauver 2,4 GW. Première image = le contacteur qui claque.
- **« Vu et revu » ?** Beaucoup de presse/comparateurs (Selectra, JeChange, Moneyvox, Papernest) en article ; sur les réseaux le thème est « tuto facture », très peu « on ouvre le tableau ». La mécanique est le créneau libre.
- **Attention** : « 9,3 M » ≠ « demain ». C'est **progressif du 01/12/2026 à fin oct. 2027**, le fournisseur prévient **un mois avant**. Ne pas dire « ce soir/demain ton chauffe-eau change ».

## 2. La scène

Pas de cas « accident » ; le scénario typique sourcé :
- Un foyer en option Heures Pleines/Heures Creuses (HP/HC), cumulus relié au contact sec du Linky via un contacteur jour/nuit. Depuis le 01/11/2025 (phase 1), puis dès le **01/12/2026** (phase 2), Enedis change à distance les plages du compteur ; **le cumulus suit sans qu'on touche à rien**, y compris pour qu'il chauffe à midi **[P Enedis 15/10/2025 : « y compris appareils pilotés, chauffe-eaux, à condition qu'ils soient reliés à Linky via le contact sec »]**.
- Cas réel daté pour la tension : **15/10/2022 → 15/04/2023**, Enedis, à la demande de RTE, suspend la chauffe des ballons liée aux heures creuses **de 12 h à 14 h** pour **4,3 M de clients** (arrêté ministériel du 22/09/2022), via Linky. Mesuré : **1 GW à 12 h, 2,4 GW à 12 h 30, 2 GW à 13 h, 1,3 GW à 13 h 30** [P, communiqué Enedis 16/11/2022, lu].
- Le sens inverse : « au printemps [2024], 6 à 8 GW d'électricité renouvelable non consommée certains après-midis, mais on a démarré 10 GW de chauffe-eau à 23 h » (Yannick Jacquemart, RTE, article L'ADN 13/11/2024, contenu sponsorisé RTE) **[S]**.
- **À montrer** : tableau vu d'en bas, le Linky (écran, touches + et −, voyant), le contacteur, la bobine, le levier AUTO ; la cuve en rayons X, la résistance qui rougit ; la carte de France avec des millions de points qui s'allument à 23 h.

## 3. Le système qui sauve

Ce n'est pas un système « de sécurité » : c'est le **pilotage de la charge** (délestage tarifaire). Il évite des pointes de consommation et gaspille moins de solaire.
- Où : dans le **compteur Linky** (un relais interne, le « contact sec », bornes **C1/C2** sous le capot, accès réservé aux électriciens), et dans ton **tableau**, un **contacteur jour/nuit** à côté du disjoncteur du chauffe-eau **[S Selectra, Choisir, Total]**.
- Qui l'a : environ **14,5 M de clients** résidentiels/petits pros en offre HP/HC (≈ 40 % des consommateurs) **[P CRE FAQ 06/02/2025, lue]**. Sur ces 14,5 M : 3,5 M déjà conformes, **11 M** à changer : **1,7 M en phase 1** (dès 01/11/2025) + **9,3 M en phase 2** (dès 01/12/2026) **[P Enedis 15/10/2025 et 10/11/2026]**. Pas de Corse ni d'outre-mer **[S]**. Tempo, week-end, heures super creuses : non concernés **[P CRE]**.
- Le Linky ne décide pas : **le gestionnaire de réseau (Enedis) fixe les plages**, le fournisseur vend l'option **[P CRE : « les heures creuses sont déterminées par le gestionnaire du réseau »]**.

## 4. Le mécanisme ouvert

**Pièces (mots de pro)** :
1. **Compteur Linky** : horloge interne + calendrier de plages ; commande le **relais de sortie « contact sec »** (C1/C2). [S]
2. **Contact sec C1/C2** : contact **sans tension propre** (un voltmètre lit 0 V ; il pilote une bobine, ne porte jamais le courant du chauffe-eau). Courant faible : 4 A max selon Selectra [S, non primaire].
3. **Disjoncteur 2 A** du circuit de commande (phase + neutre vers la bobine) [S Selectra, Total].
4. **Contacteur jour/nuit** : bobine 230 V, **20 A, 2 contacts à fermeture (2F)** (ex. Hager ETS221B ; fiche constructeur existe, texte non lisible par mon outil : valeurs reprises de la fiche produit hager.com via recherche, [S]). Sélecteur de commande manuelle à 3 positions : **OFF / AUTO / ON (marche forcée)** [S Choisir]. Bascule en bout de rangée du peigne du tableau, prix 20–50 € selon Choisir (99 € selon un revendeur : à ne pas citer).
5. **Disjoncteur 20 A** (ligne chauffe-eau) [S Choisir].
6. **Résistance chauffante + thermostat** dans la **cuve** du cumulus (vocabulaire courant ; **non vérifié à la source** : puissance typique 1,5–3 kW).
7. **Option moderne** : 8 « relais virtuels » du Linky (contact sec + 7 numériques) diffusés par la sortie de télé-information, lus par un récepteur « Linky Ready » ; ils ne coupent rien eux-mêmes [S Selectra, affectation par défaut = fiche Enedis].

**Ce qui déclenche** : l'entrée dans une plage d'heures creuses du calendrier du compteur. **Ordre** : (1) le compteur ferme C1/C2 → (2) la bobine du contacteur est alimentée (via le 2 A) → (3) les 2 contacts de puissance se ferment → (4) le courant passe par le 20 A vers la résistance → (5) la résistance chauffe l'eau → (6) le thermostat coupe à la température de consigne ; en fin de plage C1/C2 s'ouvre, la bobine se relâche. Le contact reste fermé tout le long de la plage [S Selectra/Kelwatt]. (Un article Total parle d'« appuyer sur la bobine » au début : à ne pas dire, sources divergentes.)
**Seuils/délais** : 8 h creuses par jour, **au moins 5 h consécutives la nuit** ; été (01/04→31/10) : 8 h parmi **10 h–18 h** et **23 h–7 h** ; hiver (01/11→31/03) : **11 h–17 h** et **21 h–7 h** **[P Enedis 10/11/2026]** ; changement notifié par le fournisseur **≥ 1 mois avant** [P].
**Pourquoi ça marche (beat `principe`)** : un contact sans tension, **un petit courant en commande un gros** : quelques ampères pilotent une bobine qui ferme un interrupteur de 20 A ; **la puissance ne passe jamais par le compteur**. [S] Ordre de grandeur de l'énergie : chauffer 200 L de 15 à 60 °C demande ≈ 10,5 kWh (200 L × 45 K × 1,163 Wh/L/K) **[O, calcul maison, volume 200 L non sourcé]**, soit ≈ 5 h d'un cumulus de 2,2 kW : c'est pourquoi un ballon bien isolé « chauffe la nuit pour toute la journée » [S Moneyvox/Selectra] et pourquoi on peut le déplacer à midi sans que tu t'en aperçoives (jusqu'à épuisement du stock d'eau chaude).

## 5. Chiffres

| Chiffre | Source | Niv. |
|---|---|---|
| 9,3 millions de clients, phase 2, du 01/12/2026 à fin oct. 2027 | Enedis, communiqué du 10/11/2026 | P |
| 14,5 M en HP/HC (≈ 40 %) ; 3,5 M conformes ; 11 M à changer | CRE FAQ 06/02/2025 ; Enedis 15/10/2025 | P |
| 1,7 M phase 1 (dès 01/11/2025) ; « jusqu'à 1 GW déplacé » (nov. 2025–mai 2026) | Enedis 15/10/2025 ; 10/11/2026 | P |
| ≈ 5 GW à déplacer vers les après-midis d'été | Enedis 15/10/2025 | P |
| 8 h creuses/jour, ≥ 5 h consécutives la nuit | CRE, Enedis | P |
| HC été 10–18 h et 23–7 h ; hiver 11–17 h et 21–7 h | Enedis 10/11/2026 | P |
| 2,4 GW économisés à 12 h 30 (ballons coupés 12–14 h, 4,3 M clients, 2022-23) | Enedis 16/11/2022 | P |
| 10 GW de chauffe-eau à 23 h ; 6–8 GW de renouvelable non consommé | RTE (Jacquemart) dans L'ADN 13/11/2024 | S |
| 513 h de prix négatifs en 2025 (352 en 2024) | RTE bilan 2025 via Selectra | S |
| HP/HC introduit « dès les années 60 » avec les premières centrales nucléaires ; étendu 70-80 aux particuliers | CRE FAQ | P |
| 1 client sur 4 environ | 9,3 / (14,5 / 0,40 ≈ 36 M de clients) | O (calcul ; l'actus parlait de « 1 sur 3 » : faux) |
| 1 kWh chauffe ≈ 860 L de 1 °C | physique | O |

## 6. Ce qui retourne une idée reçue (chute)

1. **« Heures creuses = la nuit. »** Plus pour tous : dès le 01/12, **ton cumulus peut chauffer à midi**, quand le solaire déborde. [P Enedis/CRE]
2. **« Le chauffe-eau, c'est toi qui le commandes. »** C'est Enedis, à distance, par ton compteur ; il l'a prouvé en 2022 avec 4,3 M de ballons coupés 12 h–14 h. [P]
3. **« Chauffer la nuit, c'est ce qui aide le réseau. »** Au printemps, 10 GW de ballons à 23 h pendant que 6–8 GW de solaire/éolien étaient perdus. [S]
4. Piège technique : **ton appareil sur horloge ou programmateur manuel ne suit pas** : il garde l'ancien horaire et chauffe en heures pleines. [S, à recouper ; l'Enedis communiqué ne traite pas ce cas]

## 7. La question du commentaire (candidates)

- « Sur ton contacteur, tu lis **AUTO**… ou **ON** ? » (lecture chez soi ; ON = chauffe aussi en heures pleines [S])
- « Ton ballon est piloté par **le compteur**… ou par **une horloge** ? » (si horloge : n'a pas suivi)
- « Sur ton Linky, appuie sur **+** : tes heures creuses, c'est **la nuit seule**… ou **midi aussi** ? » (tu lis les plages avec les touches + et − [S Kelwatt])

## 8. L'histoire du système

- Années 60 : HP/HC lancé avec les premières centrales nucléaires, pour trouver des clients à la production continue la nuit [P CRE]. Étendu aux particuliers dans les années 70-80 [P CRE].
- Avant Linky : compteurs électromécaniques + un **signal à 175 Hz superposé au 50 Hz**, envoyé dans le réseau, reçu par un **relais 175 Hz** qui ferme un contact sec vers le contacteur (« Pulsadis »). **Principe [S] : sites commerciaux/forums/notices de relais** ; **date de création et fin d'émission NON sourcées**. Affirmation « Enedis démantèle Pulsadis au fil du Linky » = site commercial, non vérifiée ; un technicien l'aurait contredite en 2017 (forum). **À dire seulement : « avant, un signal à 175 hertz passait dans le réseau », sans date, sans « aujourd'hui plus émis ».**
- 2025 : **TURPE 7** (CRE, mars 2025 selon Selectra ; CRE FAQ du 06/02/2025 en parle déjà) acte de rapprocher les HC du solaire. Phase 1 : 01/11/2025. Phase 2 : 01/12/2026 → fin oct. 2027 (la FAQ CRE disait « fin 2027 » ; Enedis dit « octobre 2027 » : retenir Enedis).
- Lien L06 blackout (sans répéter) : le même levier, charge pilotée, que le réseau actionne pour tenir l'équilibre offre/demande ; en 2022 Enedis l'a cité comme « levier de sécurisation de l'alimentation » pour « éviter des coupures temporaires » [P].

## 9. Pour l'annonce

- **Phrase (17 mots, dite après « Abonne-toi : »)** : « Prochain dossier : à partir du 1er décembre, Enedis déplace les heures creuses de 9,3 millions de foyers. »
- **Un seul fait sûr (fin du 059)** : « Enedis déplace à distance les heures creuses de 9,3 millions de foyers, à partir du 1er décembre. » [P Enedis 10/11/2026]

## 10. À ne pas dire

- « Demain / ce soir tout change » : c'est **progressif jusqu'à fin oct. 2027**, avec prévenance d'un mois.
- « Un foyer sur trois » : plutôt **un sur quatre** (calcul O) ; ou dire seulement « 9,3 millions ».
- « Pulsadis est arrêté / date de 19xx » : non sourcé.
- « Le Linky coupe ton chauffe-eau » : le Linky ferme un **contact sans tension** ; c'est le **contacteur** qui coupe/commande la puissance.
- « Tu paieras plus / moins » : aucun chiffre sourcé de facture ; la CRE dit « facture maîtrisée à moyen terme » (promesse, pas un chiffre).
- « Tu peux choisir tes horaires » : non ; fixés par Enedis ; le Corse/outre-mer, Tempo, week-end exclus.
- « 11 millions » pour la phase 2 : c'est 9,3 M (11 M = phases 1 + 2).
- « 10 GW » = fait RTE via contenu sponsorisé (S) ; ne pas le présenter comme mesure officielle, ni comme « tous les ballons de France ».
- Le chiffre de **millions de ballons** de France : non trouvé.
- Brancher/câbler C1/C2 soi-même : opération d'électricien (le Linky est sous scellé ; hors tension).
- Corriger : les sources divergent sur le branchement des bornes C1/C2 → A1/A2 ; ne pas détailler.

## 11. Ce que la voix peut dire (vraies telles quelles)

1. Le compteur Linky ferme un contact. Sans tension. Rien d'autre.
2. Ce contact pilote une bobine, dans ton tableau.
3. La bobine ferme un contacteur. Vingt ampères.
4. Ton compteur ne porte jamais le courant du chauffe-eau.
5. Les heures creuses, c'est huit heures par jour.
6. Au moins cinq d'affilée, la nuit.
7. C'est Enedis qui fixe tes horaires, pas toi.
8. En 2022, Enedis a coupé les ballons de midi à quatorze heures.
9. Quatre millions trois cent mille foyers. Deux gigawatts quatre de moins.
10. À partir du premier décembre, neuf millions trois cent mille foyers changent.
(Bonus : « Ton cumulus peut chauffer à midi cet hiver. » [P : hiver 11–17 h possible].)

## Idées pour la première image (la plus physique)

Basse perspective, gros plan sur le **contacteur jour/nuit** dans le tableau : le levier est sur AUTO, **la bobine s'active, les 2 contacts se ferment** (flash de l'arc fermé / étincelle de verre), et en fond, dans la cuve aux rayons X, **la résistance passe du gris au rouge**. Texte aucun. Alternative plus spectaculaire : le Linky qui affiche « Contact sec : FERMÉ » en gros et, derrière, la carte de France qui passe au vert, des millions de points à 12 h 30. Mon avis : le plan du contacteur + la résistance (ce qui bouge par son sujet), la carte venant au beat « 4,3 millions ». Humain : une main (tutoiement) qui bascule le levier sur ON → chauffe en heures pleines.

## 12. Sources (ce que j'y ai lu)

- Enedis, communiqué du 10/11/2026 (heures creuses, saisonnalité) : https://www.enedis.fr/presse/heures-creuses-enedis-poursuit-la-modernisation-du-dispositif-en-ajoutant-la-saisonnalite — **lu [P]** : 9,3 M, 01/12/2026→fin oct. 2027, plages été/hiver, 8 h dont 5 consécutives, bascule à distance par Linky, prévenance 1 mois, phase 1 « jusqu'à 1 GW ».
- Enedis, communiqué du 15/10/2025 : https://www.enedis.fr/presse/enedis-met-en-oeuvre-la-reforme-des-heures-creuses-pour-accompagner-les-nouveaux-usages-lies — **lu [P]** : 14,5 M / 3,5 M / 11 M, 1,7 M phase 1, ≈ 5 GW, contact sec, chauffe-eaux.
- CRE, FAQ déplacement HP/HC, 06/02/2025 (PDF, extrait en texte) : https://www.cre.fr/fileadmin/Documents/Communiques_de_presse/2025/250206_FAQ_HP-HC.pdf — **lu [P]** : histoire 60-80, règles de placement, 40 % / 14,5 M, 5 h minimum la nuit, « fin 2027 », non concernés (Tempo…), triple bénéfice.
- Enedis, communiqué 16/11/2022 (PDF, extrait en texte) : https://www.enedis.fr/sites/default/files/documents/pdf/cp-enedis-hiver-2022-2023-le-decalage-de-la-chauffe-des-ballons-d-eau-chaude-a-la-nuit-prouve-son-efficacite.pdf — **lu [P]** : 4,3 M clients, 12–14 h, 2,4 GW, arrêté 22/09/2022. Confirmé par Connaissance des énergies (AFP) : https://www.connaissancedesenergies.org/afp/le-decalage-de-la-chauffe-des-ballons-deau-chaude-durant-la-nuit-une-grande-reussite-selon-enedis-221116 — lu [S] (Linky, ordre à distance).
- L'ADN / RTE, 13/11/2024 : https://www.ladn.eu/?p=704600 — lu [S] (contenu « Avec RTE ») : 10 GW à 23 h, 6–8 GW perdus.
- Selectra, relais virtuels : https://selectra.info/energie/actualites/marche/linky-relais-virtuels-chauffe-eau-borne-pac — lu [S] : contact sec vs 8 relais virtuels.
- Choisir, contacteur jour/nuit : https://www.choisir.com/energie/articles/104332/le-contacteur-jour-nuit — lu [S] : 3 positions, 2 A / 20 A, bornes.
- TotalEnergies, problème contacteur : https://www.totalenergies.fr/particuliers/parlons-energie/dossiers-energie/eau-chaude/probleme-contacteur-jour-nuit — lu [S] : test marche forcée, option HP/HC requise.
- Habitat Futur Vert, relais 175 Hz : https://habitatfuturvert.fr/fonctionnement-relais-175-hz-edf/ — lu [S, commercial] : 175 Hz superposé à 50 Hz, relais → contact sec → contacteur ; aucune date.
- Hager ETS221B (fiche) : https://assets.hager.com/step-content/P/PDS_157974270501FR/Document/std.lang.all/ETS221B_0501_fr-FR.pdf — **non lue** (PDF illisible par l'outil) ; valeurs 20 A / 2F / 230 V vues dans les résultats de recherche (hager.com).
- Selectra / Kelwatt / Ekwateur (contact sec, plages lues par touches +/−) : trouvés par recherche, **non ouverts**, résumé de recherche seulement [S].
- Selectra pour RTE bilan 2025 (513 h de prix négatifs) : résumé de recherche seulement, **non ouvert** ; RTE « BE2025 Rapport complet » non lu.
- Wikipédia « Heures creuses » : lue, **ne contient pas l'histoire** ; « Pulsadis » : erreur 404.
- Non lu / non trouvé : Environnement Magazine (article du 29/10/2026, cité dans l'actus), Enedis fiche technique Linky contact sec, document officiel Pulsadis.
