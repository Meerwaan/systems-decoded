# CR05 — Air Transat 236 : la sécurité qui devait arrêter la fuite l'a nourrie

Recherche du 2026-11-20. Requêtes web : ≈ 17 sur 30 (le reste du travail est dans le rapport, lu en texte intégral).
Niveaux : **[P]** source primaire lue · **[S]** secondaire · **[O]** ordre de grandeur / calcul maison.

**Rapport lu** : GPIAA (Portugal), « Final Investigation Report 22/ACCID/2001 », 18/10/2004, 103 p. Copie FAA téléchargée par curl, extraite avec pdftotext, **lue** sur les passages utiles : historique, carburant, ECAM, maintenance, analyse, conclusions, actions de sécurité, recommandations. Pages = « Pag N of 103 » (le numéro est au pied de la page). https://www.faa.gov/sites/faa.gov/files/2022-11/AirTransat236_AccidentReport.pdf
**Le rapport ne nomme ni le commandant ni le copilote** (« the Captain », « the First Officer », zéro occurrence de « Piché » ou « DeJager » dans le texte) : les noms viennent de la presse.

## Verdict sur l'angle : tient, avec une précision qui le rend plus fort

- **Il tient.** Mais « la sécurité » n'est pas un système automatique qui se trompe : ce sont **trois défenses qui lâchent l'une après l'autre**. (1) En maintenance, la défense qui devait empêcher le mauvais montage (le bulletin de service) n'est jamais lue. (2) À bord, l'écran ne dit jamais « fuite » : la seule alerte est un message blanc « déséquilibre », et le transfert automatique du réservoir de profondeur cache la fuite pendant ≈ 15 min. (3) La procédure « déséquilibre carburant », exécutée de mémoire, ouvre le crossfeed et **envoie le réservoir sain dans la fuite**. Le rapport (p. 84, constat 11) dit que le faire de mémoire « a annulé la défense » de la note d'avertissement de la liste.
- **Vérifié, pas pris pour acquis** : le crossfeed ouvert est bien dans le rapport (heure, durée, débit). Le défaut d'alarme aussi (p. 53, 76, 80). La conduite hydraulique : **c'est le tuyau hydraulique d'ancien standard (pré-modification) qui a frotté sur le tuyau de carburant de nouveau standard** (p. 17, 84). Le rapport ne donne pas de « distance de dégagement exigée » : seulement ≈ 0,025 pouce (≈ 0,6 mm) obtenu au montage d'essai, qui disparaît sous pression (p. 40).
- **Test du spectacle : passe.** Deux moteurs d'un A330 qui se taisent de nuit, 19 min de plané vers une île, un atterrissage sans freins normaux avec des pneus qui s'usent jusqu'aux jantes. Lisible sans le son dès la première image : la jauge de carburant qui chute pendant que deux ailes éclairées glissent sur l'Atlantique noir. Le moment-spectacle, c'est le silence des moteurs (06:13, 06:26).
- **Test de l'histoire : passe.** Quelqu'un (306 personnes, un commandant), un danger (le carburant disparaît et rien ne le dit), quelques secondes de décision (ouvrir ou non le crossfeed), une raison de l'envoyer : « ils ont fait ce que la liste disait ».
- **Vu et revu ?** Sujet très connu des passionnés d'aviation (documentaires, YouTube) ; **je n'ai pas mesuré sa présence sur TikTok/Reels** (non vérifié). L'angle « la fuite nourrie par le crossfeed, aucune alarme fuite » est moins vu que « le commandant qui plane ». À ajuster : ne pas faire d'Air Transat 236 « l'histoire du pilote héros ».

## 2. La scène

**Cas réel daté.** Vendredi 24 août 2001, Airbus A330-243 C-GITS, vol TSC236 Toronto → Lisbonne, 13 membres d'équipage et 293 passagers, soit 306 personnes. Décollage 00:52 UTC (20:52 à Toronto la veille, S) avec 46,9 t de carburant (prévu : 47,9 t dont 5,5 t en plus du réglementaire). Rapport p. 7 [P] ; heure de Toronto : Wikipédia EN [S].

**Ce qu'on peut montrer fidèlement de nuit** (décor « A330 en vol »)
- **Nuit noire, sans nuage en croisière** : « clear of cloud, in dark night-time conditions » à FL390 (p. 27 environ, section météo) [P]. Le rapport dit aussi « night time » pour l'approche (p. 78) [P].
- **Heure** : le rapport ne donne que l'UTC. L'archipel des Açores est en UTC en heure d'été (UTC−1 l'hiver) : 06:45 UTC = 06:45 heure locale [O, connaissance]. Recommandation : afficher l'heure **UTC** du rapport (c'est ce que dit la voix), mention possible « 20 h 52 à Toronto » au départ.
- **Lune : absente.** Âge calculé ≈ 4,9 jours le 24/08/2001 à 06:00 UTC (calcul depuis la nouvelle lune du 6/01/2000, ±0,5 j) : un croissant couché depuis la veille au soir [O, calcul maison]. Pas de lune à l'image. Étoiles possibles.
- **Aube : à la toute fin seulement.** Calcul maison pour Terceira (38,8° N, 27,1° O) : début du crépuscule nautique ≈ 06:09 UTC, civil ≈ 06:43, lever du soleil ≈ 07:13 UTC [O, calcul maison, à contrôler avec une éphéméride]. Le rapport écrit « nuit ». Choix prudent : nuit franche jusqu'à ≈ 06:40, un filet pâle à l'est seulement sur la finale. Pas de soleil.
- **Météo à Lajes** (05:55 et 06:50) : vent 350° à 13 kt, visibilité illimitée, quelques nuages à 2 400 et 5 000 ft, 19 °C (p. 27-28) [P]. Donc : ciel dégagé, quelques cumulus bas épars, pas de pluie, pas de mer démontée à l'image.
- **L'île** : l'équipage voit les lumières de Terceira vers FL370, à ≈ 120 nm au nord-est de Lajes (p. 61) [P]. À l'approche, **la piste est éclairée en éclairs** : Lajes a fait clignoter les lumières de la piste à la demande de l'avion (p. 8, 61) [P]. Piste 33, ≈ 10 000 ft, arrivée à ≈ 8 milles du seuil à ≈ 13 000 ft sur un cap ≈ 270° (p. 8).
- **Dans le cockpit** : la voix de l'équipage n'est pas montrable (CVR écrasé 90 min, p. 68, 86). Ne montrer que des écrans reconstitués (ECAM page carburant, message blanc ADV).
- **Ce qui est invisible, à dire invisible** : la fuite. L'équipage a envoyé les stewards regarder les ailes et les moteurs : « no signs of a fuel leak » (p. 9) ; il faisait nuit, cabine éclairée. Dans notre 3D, le carburant qui s'échappe se voit (rayons X) mais doit être présenté comme ce que personne ne voit.
- **Après 06:26** : éclairage de cabine qui vacille puis secours ; masques à oxygène qui tombent ≈ 5 min après la perte électrique (p. 9) ; atterrissage, petits feux sur le train gauche éteints par les pompiers déjà en position (p. 8) ; évacuation en ≈ 90 s (p. 10).

## 3. Le système qui sauve (ou devait sauver)

- **Le crossfeed** (« WING X FEED ») : une vanne qui relie l'alimentation moteur gauche et droite. Son but est de corriger un déséquilibre : « permettre d'alimenter les deux moteurs depuis l'aile gauche ou droite ». Fermée au repos (p. 19-20) [P].
- **Le calculateur carburant (FCMC)** gère seul les transferts. Face à la fuite, il a fait ce qu'il savait faire (garder 4 t dans le réservoir droit), puis, ne pouvant plus, il a **« renvoyé la tâche à l'équipage » sous forme d'un ADV déséquilibre** (p. 61) [P].
- **L'ECAM** : « les équipages apprennent à lui faire confiance » (p. 51). Mais ni FUEL IMBALANCE ni FUEL LEAK n'apparaissent sur l'ECAM : on lit la procédure dans le QRH, papier (p. 51-52). Une fuite de carburant « n'est pas surveillée par l'ECAM : aucune alerte n'est générée » (p. 53) [P].
- **Qui l'a** : tous les A330 ; en 2001, aucun A330 n'avait d'alerte fuite (p. 79).

## 4. Le mécanisme ouvert

### Pièces (5 à 8) à modéliser, le mot d'un professionnel
1. **Réservoirs d'aile** (intérieur / extérieur, côté gauche et droit), **réservoir central**, **réservoir de profondeur** (« trim tank », dans l'empennage horizontal) (p. 18-19).
2. **Pompes d'alimentation** : deux pompes principales par réservoir intérieur + une pompe de secours (p. 18).
3. **Vanne de crossfeed** + bouton **WING X FEED** au plafonnier (p. 19-20).
4. **Échangeur huile / carburant** : le carburant qui va au moteur refroidit l'huile (p. 19).
5. **Pompe haute pression du moteur** avec son **tube d'entrée de carburant** (FK30383, tube post-mod) (p. 17).
6. **Pompe hydraulique arrière du moteur** et son **flexible de sortie sous pression** (LJ51006, pré-mod), « écrou B » à un coude de 90° (p. 17, 72).
7. **ECAM** : page carburant (FOB, FU, quantités, pompes, vannes) et message mémo blanc « ADV ».
8. **FCMC** (calculateur carburant) et **FWC** (calculateur d'alertes).

Tailles/matières : fissure en L de ≈ 80 mm (3 pouces), ouverte de ≈ 2,5 mm (1/8 po) ; paroi usée de 0,005 po, bosse de 0,044 po de profondeur ; rupture par **fatigue** à grand nombre de cycles, vibrations superposées à la déformation (p. 17-18) [P]. Pression hydraulique de service **3 000 psi** (p. 40) [P].

### L'ordre des événements (le mécanisme du défaut)
1. **Avant** : 15 et 17/08/2001, des copeaux métalliques au détecteur du moteur droit → décision de changer le moteur. Pas de moteur de rechange maison : on monte un **moteur Rolls-Royce prêté**. Le changement commence **à minuit le 17/08** (p. 10) [P].
2. **Le moteur prêté est « pré-SB »** : il n'a pas la modification RB.211-29-C625 (remplacer trois tubes carburant et deux tubes hydrauliques pour accueillir un carter de pompe hydraulique élargi) (p. 45) [P]. La liste des pièces à reporter indiquait pourtant une pompe « post-mod » (n° 974976) (p. 16, 69).
3. **La pompe post-mod ne rentre pas** : elle frotte le tube carburant d'origine (FK12446) (p. 10). On trouve l'existence du bulletin RB.211-29-C625 dans le catalogue de pièces.
4. **Le technicien ne peut pas ouvrir le bulletin** (panne du réseau ; il existait un CD autonome, jamais utilisé, p. 71). L'ingénieur moteur le rassure de mémoire : « il faut remplacer le tube carburant ». La discussion revient aussitôt à la durée du travail (p. 48-49, 71) [P].
5. **Le montage** : le tube carburant **post-mod** est repris du moteur déposé ; le tube hydraulique **pré-mod** reste. Le bulletin disait pourtant que **les tubes sont à monter « en jeu complet »** (p. 45). Résultat : un tube hydraulique souple, à coude de 90°, collé au tube carburant (p. 49).
6. **Le jeu est obtenu à la main** en forçant le flexible ; **sous 3 000 psi, un flexible se raidit et se rapproche** : le jeu disparaît (p. 40, 72). Des rayures sur les deux tubes évoquent un outil glissé entre eux, « the investigation could not resolve this issue » (p. 18, 72).
7. **Deux contrôles** (le chef d'équipe, un inspecteur indépendant) : limités aux commandes, aux serrages, aux tolérances ; ils « n'auraient guère détecté » un mélange de pièces (p. 72). L'avion vole 67,5 h de plus (p. 11).
8. **Le 24/08 vers 04:38 UTC**, le tube se fissure : début de la fuite, déduit de la masse de l'avion (p. 7, note 3 ; p. 21) [P].

### Le vol, ordre des événements et débits
- Fuite : démarre faible (0,5 t/h à 04:38), **maximum ≈ 13 t/h** (p. 17 ; tableau p. 21 : 13,2 à 13,8 t/h) [P].
- Un moteur brûle **≈ 2,6 t/h** (p. 57) : la fuite égale **environ cinq moteurs** [O, calcul 13 ÷ 2,6].
- **Pourquoi la fuite masquée 55 min** : transfert automatique du réservoir de profondeur vers l'aile droite (05:11 → 05:30, 19 min, 3,2 t) : le déséquilibre arrive **≈ 15 min plus tard** et cette tonne et demi de carburant « nourrit la fuite » (p. 75, 85, 92) ; le rapport dit 3,2 t à p. 92, « 3,5 t » à p. 80 : chiffre à garder en ordre de grandeur (« plus de trois tonnes »).
- Le seul contrôle carburant imposé en croisière a lieu à 04:58 (30° Ouest) : le carburant est à 0,2 t du plan, rien d'anormal (p. 74).

### Délais et seuils
- Un message ADV déséquilibre apparaît quand l'écart entre les réservoirs intérieurs approche **3 t** (p. 78) [P].
- Alerte basse : « FUEL L(R) WING TK LO LVL », **moins de 1 640 kg pendant 60 s** : elle sonne à 05:58 (droit) et 06:08 (gauche+droit) (p. 54) [P].
- La **liste d'alerte basse elle-même conduit à ouvrir le crossfeed** (« ultimately call for the WING X FEED ON », p. 54) [P]. L'équipage n'a pas eu le temps de l'appliquer (p. 77).
- La procédure FUEL LEAK demande de descendre vers 20 000 ft (le commandant l'a dit pour la refuser, p. 58) ; « LEAK FROM ENGINE » → arrêter le moteur qui fuit ; « NOT FROM ENGINE / NOT LOCATED » → **crossfeed fermé** (p. 76) [P].
- La note d'avertissement (CAUTION) de FUEL IMBALANCE : « si fuite suspectée, appliquer plutôt FUEL LEAK » : l'équipage a fait la procédure **de mémoire** et ne l'a pas lue (p. 52, 75, 84).

### Pourquoi ça marche / pourquoi ça lâche (beat `principe`)
- **Pourquoi la sécurité marchait** : en temps normal, un déséquilibre de carburant, c'est un moteur qui consomme moins ; on rééquilibre en prenant le carburant du côté lourd. Pour cela la vanne de crossfeed relie les deux ailes. **Mais quand le côté « léger » a une fuite, relier les deux ailes, c'est mettre les deux réservoirs dans la fuite.** (p. 19-20, 52, 75-76) [P].
- Pourquoi un avion plane : une aile transforme la hauteur en distance. Du FL345 (≈ 10,5 km) jusqu'à ≈ 13 000 ft à 8 milles du seuil, en ≈ 19 min : **environ 16 à 20 km parcourus pour 1 km d'altitude perdue** (voir calcul plus bas) [O]. Une valeur officielle Airbus pour l'A330 : **non trouvée**.

### Le « retiens bien ça » à payer plus tard
- **« Le crossfeed relie les deux ailes. »** À payer à 05:36 : « tu relies les deux ailes… à la fuite ».

## 1 (suite). La chronologie à la minute (UTC) avec la page du rapport [P]

| Heure | Événement | Page |
| --- | --- | --- |
| 00:52 | Décollage de Toronto, 46,9 t de carburant | 7 |
| ≈ 04:38 | **Début de la fuite** (augmentation anormale de la perte de masse, déduite du DFDR). 0,5 t/h au début | 7 (n. 3), 21 |
| 04:56 | Premier transfert du réservoir de profondeur (2 min, 0,3 t) | 56 |
| 04:58 | Contrôle carburant à 30° O : écart 0,2 t, « RAS » | 74 |
| 05:03-05:04 | **Premières indications d'huile anormales**, moteur droit ; page moteur sélectionnée ; liaison HF avec la maintenance à Mirabel (conversation de 3 min à 05:21) | 7, 56 |
| 05:11 → 05:30 | Dernier transfert de 3,2 t du réservoir de profondeur vers l'aile droite (message vert « TRIM TANK XFR ») | 56 |
| 05:33 | **Message blanc ADV (déséquilibre)** ; l'équipage voit la page carburant. 6,65 t déjà perdues, 12,2 t à bord | 7, 56, 75 |
| **05:36** | **Crossfeed ouvert**, pompes de l'aile droite coupées : le moteur droit est nourri depuis l'aile gauche. 7,3 t déjà perdues, 11 t à bord | 56, 75, 20-21 |
| 05:45 | Carburant insuffisant pour Lisbonne : **déroutement vers Lajes**. 8,7 t à bord, 9,3 t perdues | 7, 76 |
| 05:48 | Annonce à Santa Maria : déroutement pour manque de carburant, 7,0 t | 7 |
| 05:51 → 06:01 | La chef de cabine inspecte ailes et moteurs : rien de visible | 9, 77 |
| **05:54** | L'équipage inverse : pompes droites ON, pompes gauches OFF. Le réservoir droit nourrit les deux moteurs : **le réservoir gauche est enfin isolé de la fuite**. 5,9 t à bord | 7, 57, 77 |
| 05:58 | Alerte « FUEL R WING TK LO LVL » (< 1 640 kg) | 21, 54 |
| ≈ 05:59 → 06:08 | La maintenance demande si la fuite est sur le moteur gauche ; **crossfeed à nouveau depuis la gauche** (05:59 p. 8 ; 06:02 p. 77 ; 06:08 p. 21 : le rapport se contredit sur l'heure) ; 11,2 t/h tirées du réservoir gauche jusqu'à 06:13 | 8, 21, 57, 77 |
| 06:08 | Alerte « FUEL L+R WING TK LO LVL » ; l'équipage conclut qu'il ne rejoindra pas l'île | 21, 54, 57 |
| **06:13** (06:13:28) | **Extinction du moteur droit (n° 2)**, FL390, ≈ 150 milles de Lajes | 8, 77 |
| 06:15 | 600 kg à bord | 8 |
| 06:23 | Mayday | 8 |
| **06:26** (06:26:15) | **Extinction du moteur gauche**, ≈ FL345, **65 nm de Lajes** (texte p. 8) ; tableau du contrôle p. 62 : 78 nm (le rapport donne les deux) | 8, 62 |
| 06:26:34 | « On emergency power source » : **éolienne de secours (RAT) sort et alimente le circuit vert** ; perte partielle d'électricité, FMS, CVR, FDR, volets, compensation, etc. | 25-26, 62 |
| 06:31 | Passage à Lajes Approche ; descente ≈ 1 000 à 2 000 ft/min | 8, 62 |
| ≈ 06:38 | À ≈ 8 milles, 13 000 ft : **virage à gauche de 360°** pour perdre de l'altitude, becs sortis, train sorti, puis **S sur la finale** | 8, 62 |
| 06:43:28 | Train confirmé sorti | 62 |
| **06:45** | Seuil de piste 33 à ≈ 200 kt ; **premier toucher dur à 1 030 ft** du seuil (1 050 ft p. 11) ; rebond de 1 650 ft ; **second toucher à 2 800 ft** ; freinage maximal ; arrêt à **7 600 ft** de la piste de ≈ 10 000 ft | 8, 11 |
| 06:45 | Freins sans antipatinage ni freinage normal ; **roues bloquées ; pneus usés puis dégonflés 300 à 450 ft après le second toucher** ; petits feux au train gauche | 8, 11 |
| ≈ 06:45 | « EASY VICTOR » 10 à 20 s après l'arrêt, évacuation en ≈ 90 s ; **tous les blessés viennent de l'évacuation** | 10-11 |

**Quantités** (p. 7, 8, 17, 21, 57, 63) : départ 46,9 t ; 12,2 t restantes à 05:33 ; 0,0 t à 06:26 ; perdues avant la première alerte **6,65 t** ; fuite maximale ≈ 13 t/h.
**Blessés** : 14 passagers et 2 membres d'équipage légèrement, 2 personnes gravement (p. 8) ; **aucun mort**.
**Vitesse du plané** : l'équipage visait entre la vitesse de plané conseillée et la vitesse de décrochage ; seuil de la RAT 140 kt (récit du commandant), approche 170 kt, train sorti max 200 kt (p. 62).

### Combien de carburant le crossfeed a envoyé vers la fuite
- **05:36 → 05:54** : débit tiré du réservoir gauche **≈ 18,9 t/h** (dont ≈ 2,6 t/h pour son propre moteur) → « du carburant de gauche alimentait le côté droit et la fuite » (p. 57) [P]. Sur 18 min, **≈ 5 t** sont partis du réservoir gauche (≈ 18,9 × 0,3 h = 5,7 t, moins la part du moteur gauche) [O, calcul maison à partir de p. 57].
- **05:59 → 06:13** : moyenne ≈ **11,2 t/h** tirés de la gauche vers la fuite (14 min ≈ 2,6 t) (p. 57) [P + O].
- Vanne **ouverte de 05:36 à 06:26** (conclusion du rapport, p. 57), avec le côté gauche isolé de 05:54 à 05:59 environ.
- **Si le crossfeed était resté fermé** (scénario du rapport, p. 63) : l'avion aurait atteint Lajes avec **3 854 kg à bord, moteur gauche en marche**. Si la procédure fuite avait été exécutée : 5 136 kg (fuite sur le moteur) ou 3 785 kg (fuite non localisée) [P]. Sans les 5,5 t de carburant en plus : 2 883 kg (même scénario). **Le rapport conclut que sans cela, l'avion ne serait pas tombé en panne sèche avant Lajes** (p. 79).

## 5. Chiffres, avec source et niveau

| Chiffre | Source | Niveau |
| --- | --- | --- |
| 306 personnes (13 + 293), aucun mort | rapport p. 7-8 | [P] |
| 46,9 t au décollage, 5,5 t « de plus » | p. 7, 20 | [P] |
| Fuite démarre ≈ 04:38 UTC ; max ≈ 13 t/h | p. 7, 17, 21 | [P] |
| Un moteur ≈ 2,6 t/h → fuite ≈ 5 moteurs | p. 57 + calcul | [P]+[O] |
| 6,65 t perdues quand arrive la 1re alerte (05:33) | p. 75 | [P] |
| Crossfeed ouvert 05:36 → 06:26 (côté gauche isolé 05:54-05:59) | p. 57 | [P] |
| Réservoir gauche → fuite ≈ 18,9 t/h pendant 18 min | p. 57 | [P] |
| Fermé : arrivée avec 3 854 kg, moteur gauche en marche | p. 63 | [P] |
| Moteur droit éteint 06:13, gauche 06:26, toucher 06:45 = 19 min | p. 8 | [P] |
| ≈ 65 nm (texte) ou 78 nm (tableau) de Lajes à l'extinction | p. 8, 62 | [P] (ambigu) |
| Seuil de piste ≈ 200 kt, 1er toucher 1 030 ft, rebond 1 650 ft, arrêt 7 600 ft | p. 8 | [P] |
| Fissure 80 mm × 2,5 mm ; 67,5 h de vol depuis le montage | p. 11, 17 | [P] |
| Flexible hydraulique sous 3 000 psi ; jeu d'essai ≈ 0,025 po (≈ 0,6 mm), disparaît sous pression | p. 40 | [P] |
| Huile droite 65 °C / 150 psi / 14 L ; gauche 110 °C / 80 psi / 17 L | p. 18 | [P] |
| 545 bulletins de service pour la série 700, 295 pertinents ; 167 appliqués | p. 45-46 | [P] |
| Bulletin ne concerne que 27 A330 à moteurs Rolls-Royce, dont 1 des 3 d'Air Transat | p. 45 | [P] |
| Éolienne de secours : 06:26:34, alimente le circuit hydraulique vert | p. 25-26, 62 | [P] |
| Batteries : ≈ 30 min de vol | p. 26 | [P] |
| Finesse ≈ 16 à 20 pour 1 | calcul p. 8 et 62 | [O] |
| Amende Air Transat 250 000 $ CA | Wikipédia FR/EN, AIN 2007 | [S] (date non établie) |

**Calcul de finesse (maison)** : de FL345 (34 500 ft) à 13 000 ft = 21 500 ft ≈ 3,5 nm d'altitude. Distance de 78 nm (tableau) − 8 nm de la finale ≈ 70 nm → ≈ 20:1 ; avec 65 nm − 8 = 57 nm → ≈ 16:1. Les deux valeurs du rapport donnent donc **entre 16:1 et 20:1** (hors virage de 360° et S, vent ignoré). Dire : « une quinzaine à une vingtaine de kilomètres par kilomètre d'altitude ». Une source officielle de finesse A330 : non trouvée (blogs 17-20:1 [C], un forum dit 24 [C], à ne pas utiliser).

## 6. Ce qui retourne une idée reçue (candidates de chute)

1. **« L'équipage a fait n'importe quoi. »** → Il a appliqué, **de mémoire, la bonne procédure pour le mauvais problème** : pour un déséquilibre, on ouvre le crossfeed et on prend du côté lourd. Le rapport : face à un seul message « déséquilibre », c'est « la seule anomalie que l'ECAM exposait » (p. 76) ; « en situation de surprise, on retombe sur des routines bien répétées qui ne conviennent pas » (p. 80) [P].
2. **« S'il y avait une fuite, l'avion l'aurait dit. »** → Aucune alarme « fuite » : seulement un message **blanc**, qui ne demande pas d'action immédiate (p. 76, 80) ; aucun A330 n'avait d'alerte fuite à l'époque (p. 79) [P].
3. **« Sans moteurs, un avion tombe. »** → Il a plané 19 min, 65 nm ; le rapport : l'habileté du commandant « a évité un accident catastrophique » (p. 85, risque 12) [P].
4. **« Une panne de moteur, c'est un moteur qui plante. »** → Les deux moteurs étaient sains : **plus de carburant** (p. 9, 69) [P].
5. Pour la boucle : **« Ce n'est pas le tuyau qui a fait tomber l'avion. C'est le réservoir qu'on a ouvert dans le tuyau. »** Vrai ? Le rapport nomme la fuite comme événement initiateur (p. 84, 5) **et** dit que ne pas appliquer FUEL LEAK est « le facteur clé » (p. 84, 12). Phrase à manier avec « sans la fuite, rien ; sans le crossfeed, il atterrit moteur gauche en marche ».

## 7. La question du commentaire (fermée, deux camps, un mot)

1. **« Écran : déséquilibre carburant, seul message. Tu ouvres le crossfeed… ou tu cherches la fuite ? »** (réponse : Crossfeed / Fuite)
2. **« Les chiffres du carburant sont absurdes, tout le reste est normal. Panne d'écran… ou vraie fuite ? »** (Panne / Fuite) : c'est ce que les deux pilotes ont cru (p. 58).
3. **« Tu crois l'écran… ou ton instinct ? »** (Écran / Instinct) : la plus large, la moins précise.
Meilleure : n° 2 (une peur concrète : on croit l'écran, on se trompe). Pas de lecture « chez soi » possible sur ce sujet.

## 8. L'histoire du système

- **Le crossfeed et la procédure** viennent des années 1990 : l'équivalent de la liste FUEL IMBALANCE a été créé après une fuite sur un A320 d'Air France le 24/08/1997 (même date, quatre ans plus tôt), dont l'équipage fit « une action similaire » : recommandation du BEA du 6/09/1997, liste FUEL LEAK améliorée, FUEL IMBALANCE créée (p. 76, 79) [P]. Un autre cas : un A340 de Virgin (p. 66-67, non lu en détail).
- **Les alertes** : Airbus ajoute l'alerte **« FUEL FU/FOB DISCREPANCY »** (bulletin A330-28-3080, 21/05/2002).
- Le calculateur carburant (FCMC) est un système « par exception » : il gère seul les transferts et ne prévient l'équipage que pour les messages jugés importants (p. 60-61) [P].

## 4 (suite). Les personnes

- **Le rapport ne les nomme pas.** Il décrit : le commandant, 48 ans, ≈ 16 800 h (796 h sur type) ; le copilote, 28 ans, ≈ 4 800 h (386 h sur type) (p. 14, tableau extrait de façon ambiguë mais cohérent avec Wikipédia) [P/S].
- **Presse / Wikipédia** : commandant **Robert Piché**, copilote **Dirk DeJager** (Wikipédia FR/EN, ALPA) [S]. Prix **Superior Airmanship Award de l'ALPA en 2002** [S].
- **Ce que le rapport dit d'eux** : qualifiés, formés ; « le commandant a conduit remarquablement » le plané et l'atterrissage, « il n'a jamais reçu de formation de ce type de profil » (p. 78) ; le copilote l'a « pleinement et efficacement » soutenu (p. 85). Il est le pilote aux commandes (PF), le commandant a effectué la procédure de mémoire (p. 52).
- **Ce qu'on ne peut pas leur prêter** : une faute individuelle (le rapport écrit « l'équipage », constate l'**absence totale de formation** aux fuites de carburant et l'absence d'alerte) ; une connaissance de la fuite (« ils ont cru à une panne d'ordinateur ») ; des paroles (le CVR a été écrasé, 90 min perdues, p. 68) ; l'héroïsme tout seul (le rapport met à part le copilote, la cabine, Lajes, les pompiers déjà en position).
- **Passé judiciaire du commandant** : voir « À ne pas dire ».

## 9. Depuis (beat `depuis`)

- 24/08/2001 : Transport Canada **suspend l'autorisation ETOPS** des A330 d'Air Transat et lance un audit (p. 87) [P]. 28/08 : tous les A330 canadiens inspectés. 07/09 : circulaire **CBAAC 190** sur la mauvaise identification des fuites de carburant (p. 87).
- 29/08/2001 : Airbus **AOT A330-73A3033** : inspection visuelle de l'interférence carburant/hydraulique sur tous les A330 à moteurs Rolls-Royce 700 ; Rolls-Royce **NMSB 73-D-578** ; 31/08 : **AD 005-08-2001** du CAA britannique (p. 89) [P].
- **21/05/2002 : Airbus SB A330-28-3080**, alerte **« FUEL FU/FOB DISCREPANCY »** : une **alerte (caution)** quand l'écart dépasse **3 500 kg** entre le carburant du départ et « carburant à bord + carburant consommé », en croisière (p. 89) [P]. Le rapport dit : « recommandé par Airbus », pas obligatoire ; il recommande (AA/2004) que la DGAC la rende obligatoire (p. 90). Rendue obligatoire plus tard : **non trouvé**.
- **13/11/2002 : DGAC BR 2002/48(B)** (recommandation du SB) et **AD 2002-548(B)** : procédure FUEL LEAK obligatoire dès le 23/11/2002 (p. 89) [P].
- **Recommandations du rapport du 18/10/2004** : alerte fuite, formation à la fuite, transferts anormaux de carburant, fusion des listes IMBALANCE + LEAK (AA à AG/2004, p. 90-93) [P].
- **FAA AD 2006-02-01**, effective le **3/02/2006**, A330-200/-300, A340 : nouvelles procédures en cas de fuite (**isoler les réservoirs, arrêter les transferts, atterrir au plus tôt** ; on retire l'obligation d'alimentation par gravité si la fuite ne vient pas du moteur ou n'est pas trouvée) ; manuels de vol révisés **TR du 19/10/2005**, AD français F-2005-195/196 du 7/12/2005 [P, lue à la source]. https://www.faa.gov/sites/faa.gov/files/2022-11/AD2006-02-01.pdf
- **Air Transat** : formation de tous les équipages dès le 30/08/2001, scénarios de fuites dans la formation (p. 88) [P] ; **amende** de 250 000 $ CA [S, date et autorité à confirmer ; la page AIN date de nov. 2007].
- **Pour le beat `depuis`** : « Depuis, un A330 peut comparer le carburant qu'il a au carburant qu'il a brûlé : un écart de trois tonnes et demie déclenche une alerte. » (3 500 kg, caution, croisière ; **équipement optionnel recommandé** : dire « peut », pas « doit »).

## 10. Pour l'annonce

- **Phrase après « Abonne-toi : » (16 mots)** : « Prochain compte à rebours : un A330 perd jusqu'à treize tonnes de carburant par heure, sans alarme. »
- **Un seul fait sûr, pour la fin du film précédent** : « Un jour, un A330 a plané dix-neuf minutes, sans moteur, jusqu'aux Açores. » (rapport p. 8 : 06:26 → 06:45).

## 11. À ne pas dire

- **« L'ordinateur s'est trompé / la sécurité a menti. »** Faux : les composants ont fonctionné (aucune panne dans le calculateur, p. 21). La sécurité manquait d'alarme, pas de justesse.
- **« Le crossfeed a vidé les deux réservoirs. »** Le côté droit s'est vidé par la fuite ; le gauche a été entamé par le crossfeed 05:36-05:54 (≈ 5 t) et de 05:59 à 06:13 (≈ 2,6 t) ; le rapport estime que **tout se serait mieux passé** si le crossfeed était resté fermé, **pas** que c'est l'unique cause.
- **« Le commandant a ouvert le crossfeed pour sauver du carburant. »** Il l'a fait en suivant la procédure déséquilibre de mémoire. Ne pas lui prêter une intention.
- **« L'équipage a ignoré une alarme. »** Faux : il n'y avait **aucune alarme « fuite »**. Le seul ADV blanc n'exigeait pas d'action (p. 76). Les alertes LO LVL ont suivi (05:58, 06:08), non traitées faute de temps (p. 77).
- **« La fuite se voyait d'un hublot / le commandant a vu le carburant couler. »** Faux : « no signs of a fuel leak » (p. 9).
- **« Un seul tuyau défectueux. »** Plus précis : **deux tuyaux compatibles chacun avec leur standard, montés ensemble** ; ce n'est pas un défaut de fabrication : « the fuel and hydraulic tubes fully matched the drawing characteristics » (p. 17).
- **« Le mécanicien a mis un tournevis / a forcé. »** Les rayures évoquent un outil ; les techniciens le nient ; l'enquête n'a pas tranché (p. 72).
- **Chiffres divergents** : 05:33 vs 05:36 pour l'ouverture du crossfeed (le rapport la place à 05:36, p. 57, 75 ; l'historique p. 7 dit « vers 05:33 ») ; heures de la remise du crossfeed à gauche (05:59/06:02/06:08) ; 65 nm vs 78 nm ; 3,2 vs 3,5 t du transfert ; retard du ADV 15 vs 25 min (p. 56 note 29 vs p. 75) ; conclusion « 12 » (en fait « 3.2 Risk 12 », p. 85). **Utiliser « environ ».**
- **« Le plus long plané de l'histoire pour un avion de ligne »** : revendiqué par Wikipédia EN [S], **absent du rapport**. À ne pas dire sans « d'après certains ».
- **« Piché, ex-trafiquant de drogue »** : **passé judiciaire** : arrêté en 1983 en Géorgie (États-Unis) pour trafic de drogue depuis la Jamaïque, condamné à dix ans, purge environ deux ans, pardon de l'État de Géorgie (Encyclopédie canadienne [S] ; le résumé d'autres sites parle de 16 mois). **Sans rapport avec l'accident, ne figure pas dans le rapport** : ne rien dire, ne rien insinuer (et la date « 23 août » de l'Encyclopédie canadienne est fausse : 24 août).
- **« Le plus gros accident / 250 000 $ la plus grosse amende du Canada »** : non établi.
- **« Un film (Piché : Entre ciel et terre, 2010) »** : dramatisation, ne rien en tirer.
- Ne pas dire « Air France 1997 » comme un précédent vécu par l'équipage : « Neither of the pilots had ever encountered a fuel leak » (p. 56).
- Ne pas dire « RAT sort en deux secondes » (non sourcé) ni « la RAT rallume » (faux). Voir le dossier 023.

## 12. Ce que la voix peut dire (dix phrases, vraies telles quelles)

1. Ton A330 décolle de Toronto avec près de quarante-sept tonnes de carburant.
2. Vers 4 h 38, une conduite de carburant se fissure sur le moteur droit.
3. La fuite atteint environ treize tonnes par heure.
4. Un moteur en brûle environ deux tonnes et demie.
5. À 5 h 33, un seul message blanc : déséquilibre carburant.
6. À 5 h 36, l'équipage ouvre le crossfeed. Le carburant du réservoir gauche part vers la fuite.
7. Aucune alarme n'a dit le mot : fuite.
8. Un tuyau hydraulique frotte sur un tuyau de carburant. Il le fissure.
9. À 6 h 26, le second moteur s'éteint, à environ soixante-cinq milles de Lajes.
10. Dix-neuf minutes plus tard, il touche la piste, à environ deux cents nœuds. Personne n'est mort.

## 13. Trois faits les plus forts pour l'accroche

1. **La fuite = environ cinq moteurs** : ≈ 13 t/h contre ≈ 2,6 t/h par moteur (p. 17, 57) [P + calcul].
2. **Il atterrissait avec 3,8 t de carburant et un moteur en marche si le crossfeed était resté fermé** (p. 63) [P].
3. **6,65 tonnes** perdues avant le premier message, **blanc** (p. 75) [P].

## 14. Candidates de question et de chute : voir 6 et 7. Le fil du film

Accroche possible (A·B·C) : « 5 h 36. Tu fais ce que dit la liste. Tu ouvres le crossfeed. » / « Il te reste 50 minutes. » / « Mais ta liste vide ton réservoir… dans la fuite. » (le « retiens bien ça » : le crossfeed relie les deux ailes).

## Sources, et ce qui y a été lu

- **Rapport GPIAA 22/ACCID/2001** [P, lu] : toutes les pages citées ci-dessus. https://www.faa.gov/sites/faa.gov/files/2022-11/AirTransat236_AccidentReport.pdf
- **FAA AD 2006-02-01** [P, lu en entier via curl] : objet, date d'effet 3/02/2006, TR du 19/10/2005, AD français du 7/12/2005. https://www.faa.gov/sites/faa.gov/files/2022-11/AD2006-02-01.pdf
- Wikipédia FR « Vol Air Transat 236 » et EN « Air Transat Flight 236 » [S, lues] : noms, heures de vol, amende 250 000 $ CA (cite CBC, non lu), prix ALPA 2002, DGAC F-2002-548B, plané « 65 nm / 120 km ».
- Encyclopédie canadienne, « Robert Piché » [S, lue] : passé judiciaire (1983 Géorgie, dix ans, pardon), embauche chez Air Transat. https://thecanadianencyclopedia.ca/en/article/robert-piche
- SKYbrary « A332, en-route, North Atlantic Ocean, 2001 » [S, lue] : résumé ; la partie sur les mesures de sécurité est réservée aux inscrits.
- AIN Online, 14/11/2007 « Air Transat fined in wake of A330 gliding incident » [S, vu dans un résumé de recherche, non lu] : amende 250 000 $ CA.
- Fil PPRuNe sur l'alerte FU/FOB [C, résumé de recherche, **non lu : 403**] : seuil 3 500 kg, phase de vol 6.
- **Non lues** : Airbus Safety First « Low fuel situations awareness » (404), page FAA « Lessons learned C-GITS » (403), Justia de l'AD (403), fiche DGAC 2002-548, TSB.
- **Non trouvé** : finesse officielle de l'A330 ; heure de la mise en œuvre du FU/FOB en obligation ; origine des noms dans un document officiel ; date de l'amende.
