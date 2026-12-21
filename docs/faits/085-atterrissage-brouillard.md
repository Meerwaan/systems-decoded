# 085 — L'atterrissage dans le brouillard : « Ton pilote ne voit pas la piste. Ton avion descend quand même. »

**Rédigé le 21/12/2026. 27 requêtes web. Niveaux : [P] source primaire lue · [S] secondaire · [O] ordre de grandeur · [C] calculé par moi.**

## En tête : sujet déjà expliqué en français ?

**Non confirmé, non infirmé.** Les moteurs de recherche ne voient pas TikTok, Reels ni Shorts : je n'ai trouvé AUCUN court francophone sur le sujet, mais ce n'est pas une preuve d'absence. À vérifier à la main par Merwan (recherches TikTok « atterrissage brouillard », « autoland », « CAT III »).
Ce que j'ai trouvé en français, côté web : 
- https://migflug.com/jetflights/fr/how-autoland-cat-iii-landing-blind-works/ (article, page non lue : erreur 403 ; seul le résumé de recherche)
- https://www.theflightclub.it/fr/2026/08/come-atterra-un-aereo-con-la-nebbia-piu-fitta-senza-che-il-pilota-veda-nulla/amp/ (août 2026, « comment atterrit un avion dans le brouillard sans que le pilote voie rien », non lu)
- https://www.theflightclub.it/fr/?p=118514 et ?p=123334 : une vidéo de cockpit en plein brouillard (page Facebook Aviation One) relayée par la presse, signe que le sujet circule en août 2026.
Donc : sujet probablement « vu » en vidéo virale de cockpit, mais le pourquoi (les deux faisceaux 90/150 Hz) est rarement montré en 3D.
**Si Merwan le juge vu et revu, deux remplaçants** (tout le monde l'a vécu, enjeu dès la première image) : (1) **l'ABS qui vibre sous ta pédale** (tu l'as senti, danger : freinage sur verglas) ; (2) **la ceinture de sécurité qui se bloque quand tu tires d'un coup** (tout le monde l'a tirée, enjeu : le choc). Pas vérifié sur TikTok.

## Verdict sur l'angle

**Tient, avec un ajustement de chute.** « Ton pilote ne voit pas la piste. Ton avion descend quand même. » est concret et inquiétant. La chute « ce n'est pas l'avion qui voit la piste, c'est la piste qui le guide » est **vraie mais à nuancer** : l'ILS guide en position (axe + pente), mais c'est aussi le **radioaltimètre** qui fait l'arrondi (l'ILS ne dit pas la hauteur exacte au sol). Et le pilote **n'est pas absent** : il surveille, décide de poursuivre ou de remettre les gaz. Chute plus sûre : « Le pilote ne guide pas l'avion. La piste le guide. » ou « Ce n'est pas l'avion qui cherche la piste : c'est la piste qui l'appelle. »
- **Test spectacle** : un avion de ligne qui descend vers un mur blanc, piste invisible, roues qui sortent du brouillard à la dernière seconde. Lisible sans le son. En cours dès l'image 1 : OUI.
- **Test histoire** : toi passager, une annonce « on atterrit avec 75 m de visibilité », le pilote qui ne voit rien pendant ~40 s ; raison d'envoyer à un proche qui a peur de l'avion : OUI.

## La scène

Scénario typique sourcé : approche en catégorie III, piste invisible jusqu'au dernier moment. Cas daté : **9 janvier 1969, Caravelle d'Air Inter, Lyon–Paris, atterrissage automatique réel en conditions CAT IIIa à Orly, 56 personnes à bord** [S : PPRuNe/travelupdate, non primaire]. Pas de cas d'accident nécessaire. Montrable : le cockpit vu par le pare-brise blanc, les deux faisceaux en 3D (rayons X), le chrono, la hauteur qui défile.
Le chrono réel (calcul [C], 140 kt, pente 3°) : **les 1 000 derniers pieds durent ≈ 80 s, pas 30 à 40 s**. Un chrono de 35 s correspond aux **~450 derniers pieds** (≈ 500 ft = 40 s ; 400 ft = 32 s ; 100 ft = 8 s ; 50 ft = 4 s). À dire : « les 40 dernières secondes ».

## Le système qui sauve

L'**ILS** (système d'atterrissage aux instruments) : des émetteurs radio au sol près de la piste + un récepteur et le pilote automatique dans l'avion. Il est sur les grandes pistes de presque tous les grands aéroports ; seuls les ILS **catégorie II/III**, avec avions et équipages certifiés, permettent le brouillard épais. L'avion et l'aéroport doivent tous deux être certifiés [S].

## Le mécanisme ouvert

Pièces (le mot du pro) :
1. **Localizer (LOC)** : réseau d'antennes **au-delà du bout de piste**, face à l'avion, aussi large que la piste environ [S Wikipedia]; il règle la **gauche/droite**. Bande 108–111,975 MHz [P partiel : ILS_ICAO_Annex10.pdf, seul le résumé lu].
2. **Glide (alignement de descente, « glide slope »)** : mât d'antennes **à côté de la piste**, vers le début de la piste [S SKYbrary]; règle la **pente** (bande 328,6–335,4 MHz [P partiel]).
3. **Deux faisceaux** par émetteur, modulés à **90 Hz** et **150 Hz**.
4. **Récepteur ILS** de l'avion : compare l'intensité des deux tons (la « DDM », différence de profondeur de modulation) ; au centre, égalité = bonne trajectoire.
5. **Pilote automatique** (APs) : corrige pour garder la différence à zéro.
6. **Radioaltimètre** : un « radar » qui mesure la hauteur réelle au-dessus du sol sous l'avion ; il commande l'**arrondi** (flare).
7. **Aires critiques / sensibles** : zones d'attente balisées au sol (lignes d'arrêt) où rien ne doit se tenir, car un camion ou un avion déformerait le faisceau [S SKYbrary, Cathay].
8. Balises de repère (marker beacons) : facultatives, de moins en moins utilisées, remplacées par le DME [S SKYbrary].

Ordre : capture de l'axe → capture de la pente de **3°** (≈ 5,2 m de chute par 100 m parcourus [C ; tan 3° = 0,0524]) → trajectoire tenue ; l'ILS est réglé pour franchir le seuil de piste à **≈ 50 ft (15 m)** [P partiel Annex 10 / S SKYbrary] → à ≈ 30 ft au radioaltimètre (Airbus A320 : ≈ 30 ft ; A330/A350 : ≈ 40 ft, « Airbus Safety First » via recherche, [S], page non lue : 404) → l'ordinateur **relève le nez** et réduit la poussée (arrondi) → toucher → en CAT III « dual », **sortie de piste (roll-out) automatique** [S forum A320, faible].
- **Comment les 90/150 Hz marchent (piège)** : les deux tons sont émis **sur tout le faisceau**, pas « 90 d'un côté, 150 de l'autre » ; c'est leur **dosage** qui change selon le côté [S Wikipedia]. Pour la voix : « deux signaux, l'un domine à gauche, l'autre à droite ; au milieu, ils sont égaux » reste vrai.
- **Pourquoi ça marche** (beat principe) : « L'avion ne cherche pas la piste : il compare deux signaux radio. Quand ils sont égaux, il est pile dans l'axe. » Ordre de grandeur : une erreur de quelques mètres change la comparaison, que le pilote automatique corrige en continu [O].
- **Combien de pilotes automatiques** : fail-passive = un seul AP, si panne le pilote reprend (DH ≥ 50 ft env.) ; **fail-operational** = au moins **deux APs engagés**, la panne de l'un laisse l'atterrissage se poursuivre, d'où l'approche sans hauteur de décision [P : SKYbrary Autoland, lu]. Boeing/Airbus : le nombre exact (2 ou 3 selon l'avion) non lu à la source.
- **Hauteur d'alerte (alert height)** : environ 100 ft sur A320, 200 ft chez Boeing [S migflug via résumé de recherche : à ne pas dire sans contrôle].
- Alerte A320 : sous 200 ft RA, voyant AUTOLAND rouge si perte de pilotes automatiques ou désaccord des deux radioaltimètres > 15 ft [S forum PPRuNe : faible].

## Catégories (EASA actuelle) — **à lire avec prudence : tables EASA non ouvertes** (pages EASA en erreur à l'ouverture)

[S SKYbrary lu] : Cat I : DH 200 ft, RVR ≈ 550 m · Cat II : DH ≥ 100 ft, RVR ≥ 300 m · Cat IIIA : DH < 100 ft, RVR ≥ 200 m · Cat IIIB : DH < 50 ft, RVR ≥ 50 m · Cat IIIC : pas de limite, non utilisée.
[S via résumé EASA/UK CAA, non ouvert] : règle EASA actuelle : CAT III avec DH 50–99 ft : **RVR 175 m** (au lieu de 200 m avant) ; DH < 50 ft : 125 m en fail-passive, **75 m en fail-operational** (plancher UE) ; 50 m ailleurs. Basse visibilité = RVR < 550 m (déclenche les LVP).
**Pour la voix : « 75 mètres de visibilité »** est cohérent avec la règle EASA ; ne pas dire « zéro visibilité ».
ILS/DH : CAT I ≥ 200 ft (OACI) [S Wikipedia].

## Chiffres

| Chiffre | Source | Niveau |
| --- | --- | --- |
| Pente 3°, seuil franchi ≈ 50 ft (15 m) | SKYbrary ILS ; ILS_ICAO_Annex10.pdf | [P/S] |
| 90 Hz / 150 Hz, DDM | Annex 10 (résumé) ; Wikipedia | [P partiel] |
| LOC 108–111,975 MHz ; GS 328,6–335,4 MHz ; couverture 25 NM | ILS_ICAO_Annex10.pdf | [P partiel] |
| RVR 75 m en CAT III fail-operational | EASA via résumé UK CAA | [S] |
| Cat I : 200 ft / 550 m ; Cat II : 100 ft / 300 m | SKYbrary ILS (lu) | [P ordre] |
| Marker : extérieur ≈ 5 NM, milieu ≈ 1 NM | SKYbrary | [S] |
| Taux de descente ≈ 740 ft/min à 140 kt (12 ft/s) | calcul | [C] |
| Temps 1000 ft→sol ≈ 80 s ; 500 ft ≈ 40 s ; 100 ft ≈ 8 s ; 50 ft ≈ 4 s | calcul à 140 kt, 3° | [C] |
| Vapp A319 141 kt, ≈ −700 ft/min (cas BEA) | résumé recherche | [S, un exemple] |
| Flare ≈ 30 ft (A320) / 40 ft (A330-A350) | Airbus Safety First (résumé, page 404) | [S] |
| Autoland : environ 1 % des atterrissages (Cathay) | résumé de recherche seulement | [O, non lu à la source] |
| Premier autoland commercial réel CAT IIIa : 09/01/1969, Caravelle Air Inter | forums/Larousse 1970 (Caravelle Sud-Lear : plafond 15 m, visibilité 150 m) | [S] |
| Autoland expérimental Bedford, mars 1964 (sans citation) | Wikipedia | [O] |
| LVP déclenchées à RVR < 550 m | EASA AWO summary (lu) | [S] |

Non établi : part exacte d'atterrissages automatiques ; dimensions précises des antennes (ni 24 éléments, ni 300 m de distance au seuil confirmés) ; aéroport français CAT III confirmé fiche par fiche (l'AIP SIA parle de LVP pour CAT II/III, non ouvert). **Roissy-CDG, Orly, Lyon, Nice sont connus pour opérer en CAT III mais je ne l'ai pas lu à la source : à ne pas affirmer sans fiche AD 2 du SIA** (https://www.sia.aviation-civile.gouv.fr/vaip).

## Ce qui retourne une idée reçue (candidates de chute)

1. « Le pilote ne guide plus l'avion : c'est la piste qui le guide. » (principe ILS, vrai).
2. « Ton avion ne voit pas la piste. C'est deux signaux radio qui disent s'il est trop à gauche, trop à droite, trop haut ou trop bas. »
3. Piège à éviter : « l'avion atterrit sans pilote » — faux, l'équipage surveille et peut reprendre/remettre les gaz [S Cathay, SKYbrary].

## La question du commentaire (fermées, deux camps)

- « Brouillard à l'arrivée : tu préfères que le pilote… voie la piste, ou que l'avion la suive ? »
- « Dans l'avion, tu veux que l'atterrissage soit… automatique, ou manuel ? »
- (lecture chez soi) « Ta prochaine annonce « visibilité réduite » : tu restes… ou tu changes de vol ? »

## L'histoire du système

ILS : premières versions américaines années 1930 (Pittsburgh, janvier 1938, premier atterrissage de ligne US avec ILS, [S Wikipedia]). Autoland : essais britanniques années 1960, **Air Inter / Caravelle, 9/01/1969 : première utilisation commerciale réelle en CAT IIIa**, débat avec le Trident BEA (CAT II en 1968) [S]. Priorité contestée : dire « parmi les premiers ».

## Pour l'annonce

**Prochain dossier : un avion se pose sur une piste que son pilote ne voit pas.** *(14 mots, version retenue par la conversation du 085 ; l'ancienne, « et la pose quand même », ne se comprenait pas.)*
Variante 12–17 mots : « Prochain dossier : ton avion descend vers une piste invisible, et ton pilote ne la voit pas. » (17)
Queue inachevée possible : « …Ton pilote ne voit pas… » (renvoie au premier mot de l'accroche).
Fait sûr : la pente d'approche est de **3 degrés**.
**Pour le seuil** (acte 3) : « Si tu veux voir les deux signaux se croiser et les roues sortir du brouillard… abonne-toi, on y arrive. » L'acte 3 montre : les faisceaux en rayons X, le compte à rebours de la hauteur, les roues qui apparaissent à ≈ 50 ft.

## À ne pas dire

- « Zéro visibilité » (le plancher UE est 75 m ; 50 m ailleurs).
- « 30 à 40 s pour les 1 000 derniers pieds » : c'est ≈ 80 s ; pour 35 s, dire « 450 derniers pieds ».
- « 90 Hz à gauche et 150 Hz à droite » : les deux tons sont partout, dosés.
- « Sans pilote » ; « l'avion voit la piste » ; « 1 % d'autoland » (non lu à la source).
- « Premier atterrissage automatique au monde, 1969 » : la priorité est discutée.
- Distances d'antennes précises ; nombre d'APs (2 ou 3) pour Boeing ; « Roissy CAT III » sans fiche SIA.
- Une alerte à 100 ft « A320 » vs 200 ft « Boeing » : non confirmée à la source.

## Ce que la voix peut dire

1. Ton pilote ne voit pas la piste.
2. L'avion descend quand même, à trois degrés.
3. Deux signaux radio partent du sol.
4. Si l'un domine, l'avion se corrige.
5. S'ils sont égaux, il est dans l'axe.
6. Au dernier moment, un radar mesure la hauteur.
7. Il relève le nez, tout seul.
8. Même avec 75 mètres de visibilité, ça passe.
9. Les pilotes surveillent. Ils peuvent remettre les gaz.
10. Ce n'est pas l'avion qui voit la piste. C'est la piste qui le guide.

## Geste à emporter

Quand l'annonce dit « visibilité réduite » à l'arrivée : un retard par brouillard, ce n'est pas la peur du pilote. Les avions sont espacés davantage et doivent attendre derrière des lignes d'arrêt, pour ne pas déformer les faisceaux [S SKYbrary, Cathay]. Regard nouveau : le brouillard retarde parce qu'on **protège le signal**.
Fait vrai pour l'épinglé : « L'ILS règle la pente de l'avion à 3 degrés et le fait franchir le seuil à environ 15 m. » (Annex 10).

## Sources lues (et ce que j'y ai lu)

- SKYbrary ILS https://skybrary.aero/articles/instrument-landing-system-ils : LOC/GS, 3°, ≈ 50 ft au seuil, catégories, marker beacons. [lu]
- SKYbrary Autoland https://skybrary.aero/articles/autoland : fail passive / fail operational, 2 APs, radioaltimètre, « RETARD ». [lu]
- OACI Annex 10 (ILS) https://antena.fe.uni-lj.si/literatura/Razno/Avionika/ils/ILS_ICAO_Annex10.pdf : seul un résumé de l'outil : bandes, 90/150 Hz, DDM, 3°, 15 m, 25 NM. [partiel]
- Wikipedia ILS https://en.wikipedia.org/wiki/Instrument_landing_system : DDM, catégories OACI/FAA, histoire, aires sensibles. [lu 100 000 car.]
- EASA All Weather Operations summary https://www.easa.europa.eu/community/topics/all-weather-operations-summary : LVP à RVR < 550 m, CAT III avec DH 50–99 ft passé de 200 à 175 m. [lu]
- SKYbrary Landing Flare https://skybrary.aero/articles/landing-flare : pas de hauteur fixe, radioaltimètre. [lu]
- Militaryaerospace https://www.militaryaerospace.com/commercial-aerospace/news/55397337/how-aircraft-land-when-pilots-cant-see-the-runway : principe, radar altimeter. [lu]
- Non lues : EASA Easy Access Rules SPA.LVO / CS-AWO (erreur de chargement), Airbus Safety First (404), Cathay Pacific (délai), migflug (403), Time (hors sujet), Wikipedia FR (404), ICAO WACAF (hôte injoignable), SIA AIP (non ouverts).
- Résumés de recherche seulement : UK CAA AMC SPA.LVO.100, Larousse 1970, PPRuNe, travelupdate (Caravelle).

## Complément (21/12, conversation du 085)

- **75 m de RVR confirmés [P, texte EASA lu par extrait de recherche]** : Easy Access Rules Air Operations, SPA.LVO.100, tableau 5 — 0-49 ft ou sans hauteur de décision, guidage au roulage fail-operational : 75 m ; 50-99 ft : 175 m. https://www.easa.europa.eu/en/document-library/easy-access-rules/online-publications/easy-access-rules-air-operations?page=45
- **« Fail-operational » [P, CS-AWO]** : en cas de panne, approche, arrondi et atterrissage se terminent avec la partie restante du système automatique.
- **Aéroports français CAT III [S]** : Roissy-CDG et Lyon Saint-Exupéry (air-journal.fr), Lille (site de l'aéroport). Orly : non trouvé.
- **ILS vu par la DSNA [P]** : guidage latéral (axe) et vertical (plan de descente) : https://www.ecologie.gouv.fr/politiques-publiques/descente-finale-aeroport-ils
- La plupart des atterrissages restent manuels [S, Cathay Pacific, extrait].
