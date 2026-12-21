# 081 — Le radar tourelle : « Aucun flash. Et pourtant, ton cliché est déjà parti. »

Niveaux : [P] source primaire lue · [S] secondaire · [O] ordre de grandeur. Requêtes web utilisées : 28 sur 30. Fait le 21/12/2026.

## 1. Verdict sur l'angle

**À ajuster, mais ça tient.**
- **« Ton amende est déjà partie » est faux tel quel.** Après la photo, les données sont chiffrées et envoyées au CNT de Rennes ; la plaque est rapprochée du titulaire par le SIV ; **des agents de la Police et de la Gendarmerie (CACIR) constatent l'infraction** ; ensuite seulement l'avis est envoyé [P ANTAI]. L'ONISR le confirme : message d'infraction transformé « après un certain délai » en avis, avec « un traitement humain et technique », et des rebuts (photo de mauvaise qualité, plaque illisible) [P ONISR p. 42]. Dire plutôt : **« ton cliché est déjà parti »**, ou « ton dossier est déjà ouvert ».
- **« Aucun flash » est trop absolu en 2026.** Expérimentation d'un flash lumineux visible sur quelques tourelles : Gard (fin janvier 2026, environ un mois), Yvelines (4 tourelles, 15/01 → 15/02/2026), Marne [S ; bilan non trouvé]. La détection reste infrarouge, rien d'autre ne change [S]. La voix dit : « la plupart du temps, tu ne vois rien », pas « jamais ».
- **La chute tient** : il flashe dans une lumière que l'œil ne voit pas (ou à peine) et il sait laquelle des deux voitures roulait trop vite. Le second volet est **exigé par le règlement** : « l'identification non ambiguë du véhicule [doit être] garantie pour chaque vitesse mesurée » [P décision DGE 16.00.251.001.1, 13/07/2016]. C'est le vrai retournement, plus fort que l'infrarouge.
- **Vu et revu ?** Pas pour l'intérieur. Sur YouTube, la recherche ne remonte que des reportages d'actualité (Occitanie, Marseille, flash du Gard en Short) et une vidéo promo du fabricant ; aucune explication indépendante du mécanisme [S, titres seulement, vidéos non ouvertes]. TikTok et Instagram : **non vérifiables avec mes outils** (la recherche limitée à ces domaines n'a rien renvoyé). Les tourelles sont un sujet d'actualité très commun (leurres, où elles sont) ; « comment il choisit une voiture parmi plusieurs » est libre. **Pas de remplaçant nécessaire.**
- **Test du spectacle** : oui. Un événement physique en cours, lisible sans le son : deux voitures côte à côte passent sous un mât de 4 m, un cadre se verrouille sur UNE des deux, un éclair rouge-sombre (infrarouge montré en fausse couleur) part, la plaque s'agrandit. Première seconde : les deux voitures + le cadre qui se pose sur la mauvaise cible, titre-choc « *AUCUN* FLASH ».
- **Test de l'histoire** : oui. Toi, veille des départs, route départementale, tu n'as rien vu ni entendu ; l'avis arrivera en rentrant. Raison de l'envoyer à un proche : « il ne s'est pas trompé de voiture » (et « tu pars quand ? »).
- Contrainte : on explique comment il marche, jamais comment y échapper. À éviter dans le script : marges, angles morts, leurres comme conseil, détecteurs.

## 2. La scène

Pas de cas daté sourcé utile : scénario typique. **Où :** 80 % des radars fixes de vitesse sont sur routes nationales ou départementales, 14 % sur autoroute, 6 % sur voies communales [P ONISR p. 42]. Soir du 23/12 : route départementale, deux files de voitures chargées pour les vacances, un mât gris au bord. Tu ne vois aucun éclair.
**Montrable (3D, reconstitué)** : le mât d'environ 4 m (cabine en forme de tour) [S Actiroute, Clubic] ; deux voitures sur deux voies, vitesses différentes ; un cône d'ondes radar ; un cadre de suivi accroché à chaque voiture ; la ligne virtuelle perpendiculaire à la route ; l'éclair IR rendu visible en fausse couleur (à dire à l'image : « lumière infrarouge, invisible pour toi »). Aucune photo réelle vérifiée en domaine public : tout est reconstitué (à dire dans `sources`).

## 3. Le système qui sauve

Le radar tourelle de vitesse : cabine sur mât au bord de la route, qui mesure la vitesse de chaque véhicule sur plusieurs voies et prend la photo de celui qui dépasse le seuil. Modèle cité par la presse et Actiroute : **Mesta Fusion** d'Idemia (« Mesta Fusion 2 » dans Clubic et la presse ; **le certificat LNE du Fusion 2 n'a pas été trouvé ni lu**, donc le modèle exact n'est pas confirmé par un texte officiel) [S]. Pour les mini-tourelles urbaines, deux fabricants : Parifex (nord) et Idemia (sud) [S Largus 2026] : ne pas généraliser « tourelle = Idemia ».
Qui l'a : 1 417 tourelles de vitesse en service au 01/01/2026 (1 411 un an avant) [P ONISR 2026, p. 42] ; 105 tourelles feu rouge en plus [P, lecture du tableau, colonnes un peu décalées dans l'extraction : [O]]. Elles forment environ **un radar sur trois** du parc ([O], 1 417 / 4 075 ≈ 35 %).

## 4. Le mécanisme ouvert

**Pièces (mot de pro)** — niveau [S] sauf mention ; aucune fiche technique officielle de l'appareil n'a été lue.
1. **Mât / cabine** : environ 4 m au-dessus de la voie [S Actiroute, Clubic].
2. **Antenne radar** (module radar « multi-cibles ») : onde envoyée vers les voies, écho de chaque voiture.
3. **Caméra haute résolution** : « 36 millions de pixels » par cliché [S Actiroute, Clubic].
4. **Projecteur infrarouge** (flash) : éclaire la plaque sans éblouir ; longueur d'onde **non publiée** pour cet appareil. Les éclairages IR de surveillance sont typiquement à 850 ou 940 nm ; à 850 nm une très faible lueur rouge peut se voir, à 940 nm pratiquement pas [O/S Axis, Hikvision, génériques]. **La voix n'affirme pas la longueur d'onde.**
5. **Calculateur** : suit les trajectoires, associe vitesse et image, déclenche.
6. **Télétransmission chiffrée** vers le CNT de Rennes [P ANTAI].
7. **Étalonnage / seuil de déclenchement** : l'appareil ne déclenche qu'au-dessus d'un seuil réglé (les essais d'homologation le fixent à 70 km/h pour la procédure d'essai, ce n'est pas le réglage en service) [P décision 2016].

**Capacités chiffrées (à manier en ordre de grandeur)** : jusqu'à 32 véhicules sur 8 voies [S Clubic, Actiroute] ; d'autres sources parlent de 126 véhicules sur 5 voies [S, contradictoire] ; portée 100 m [S Allianz] ou 200 m [S Clubic] : **aucune source officielle lue → dire « plusieurs voies, plusieurs voitures à la fois »**, pas de chiffre exact. Contrôle dans les deux sens (avant et arrière) [S Actiroute, Digischool].

**La technologie réglementaire [P]** : cinémomètre « utilisant l'effet Doppler (à modulations de fréquence complexes) à faisceau large, multi-cibles et avec suivi de trajectoires » ; **la vitesse est déterminée pour chaque voie sur une ligne virtuelle fixe perpendiculaire à l'axe de circulation** ; l'identification non ambiguë du véhicule est garantie pour chaque vitesse mesurée [décision 16.00.251.001.1 du 13/07/2016, entreprises.gouv.fr]. Extension aux routes courbes : décision 17.00.251.002.1 du 04/05/2017 [P]. Essais d'homologation exigés : au moins 1 800 mesures sur autoroute, avec le nombre maximal de voies contrôlé en même temps, puis des essais avec 9 véhicules simultanés sous 70 km/h, comparés à un étalon [P].

**Ordre des événements**
1. Le radar balaie la zone ; chaque voiture renvoie un écho décalé selon sa vitesse (Doppler).
2. Le calculateur suit chaque écho dans le temps (suivi de trajectoires) : une trajectoire = une voiture.
3. Au passage de la ligne virtuelle, la vitesse de CETTE trajectoire est lue pour sa voie.
4. Seuil dépassé : la caméra déclenche, le projecteur IR éclaire, la photo est liée à cette trajectoire seule.
5. Message chiffré vers Rennes ; les agents du CACIR regardent la photo ; avis de contravention envoyé au titulaire de la carte grise [P ANTAI].

**Où cela se voit sur le cliché** : l'image est liée à la voiture suivie ; je n'ai pas lu de texte décrivant ce que montre le cliché (marquage de la cible). **À ne pas affirmer** que le cliché encadre la voiture. L'image peut le reconstituer comme schéma, noté « reconstitué ».

**Pourquoi ça marche (beat `principe`)** : un écho qui revient d'une voiture qui s'approche est plus aigu que l'onde émise, et d'autant plus que la voiture va vite ; le calculateur lit ce décalage et le range dans la trajectoire de la voiture concernée. Formule : Δf = 2 · v · f₀ / c.
**Calcul, un chiffre à retenir** (f₀ = 24,125 GHz, la bande classique des radars routiers, illustration : **la fréquence exacte de la tourelle n'est pas publiée**) :
- v = 130 km/h = 36,1 m/s ; c = 299 792 458 m/s
- Δf = 2 × 36,1 × 24,125·10⁹ / 299 792 458 ≈ **5 800 Hz** (5,8 kHz)
- À 90 km/h (25 m/s) : Δf ≈ 4 000 Hz.
- Écart entre deux voitures à 130 et 90 km/h : ≈ 1 800 Hz sur une porteuse de 24 milliards de Hz. Pour la voix : « un décalage d'environ cinq mille huit cents hertz, sur vingt-quatre milliards » [O, calcul sur f₀ illustratif]. Le dispositif réel module la fréquence (modulations complexes) et mesure aussi la distance [P décision 2016], donc le « décalage unique » est une simplification : « simplifier oui ».

**Comment il attribue la vitesse à UNE voiture** : la décision d'homologation exige la voie + la ligne virtuelle + le suivi de trajectoire + l'identification non ambiguë [P]. Les mots « décalage + angle + distance » du brief : l'angle et la distance sont **non sourcés** pour cet appareil ; ne pas les dire comme faits. Dire : « il suit chaque voiture à la trace, sur sa voie ».

## 5. Chiffres

| Fait | Valeur | Source | Niveau |
| --- | --- | --- | --- |
| Tourelles de vitesse au 01/01/2026 | 1 417 (1 411 au 01/01/2025) | ONISR, bilan des infractions 2025, p. 42 | P |
| Avis de contravention issus des tourelles de vitesse en 2025 | 5 350 727 (≈ 14 700 par jour, calcul) | ONISR p. 42 | P / O |
| Part des tourelles dans tous les avis de 2025 | 35 % (15,2 millions d'avis au total) | ONISR p. 42 | P |
| Radars (tous types) au 01/01/2026 | 4 075 (équipements de terrain) | ONISR p. 42 | P |
| Autres totaux qui circulent | 4 819 (L'argus), 4 849 (doc. parlementaire), objectif 4 880 (Sécu. routière) | presse, périmètres différents | S |
| Disponibilité des tourelles de vitesse 2025 | 95,8 % | ONISR p. 42 | P |
| Hauteur | ≈ 4 m | Actiroute, Clubic | S |
| Voitures et voies | 32 véhicules, 8 voies (126 / 5 selon d'autres) | Clubic, Actiroute | S, discordant |
| Photo | 36 millions de pixels | Clubic, Actiroute | S |
| Décalage Doppler à 130 km/h, 24,125 GHz | ≈ 5 800 Hz | calcul | O |
| Prévision 2026 | 1 600 tourelles visées, 340 mini-tourelles urbaines | L'argus (Sécu. routière) | S |

**Amende en vigueur (service-public.gouv.fr/particuliers/vosdroits/F19460, lue, version en ligne le 21/12/2026) [P]** :
- Excès < 5 km/h : 68 € ou 135 € selon la limite, **0 point retiré**.
- 5 à 19 km/h : mêmes montants, **1 point** (68 € si la limite dépasse 50 km/h, 135 € si elle est ≤ 50 km/h).
- 20 à 29 km/h : 135 €, 2 points. 30 à 39 : 135 €, 3 points (suspension possible). 40 à 49 : 135 €, 4 points. ≥ 50 : délit, 6 points, jusqu'à 3 750 €.
- Montants minorés (45 € / 90 €) et majorés : **non lus** sur service-public (page F1425 : erreur 404) ; Largus les donne [S, non vérifié].
- La date d'entrée en vigueur de la règle « < 5 km/h sans point » (2024) : source info.gouv trouvée, **non lue**. Ne pas citer de date.
- Détecteur de radar interdit : amende jusqu'à 1 500 €, 6 points [P], sans intérêt pour le script.
- Délai d'envoi de l'avis : **aucun délai légal lu**. Un guide grand public [S capcar] dit deux à huit semaines, parfois douze en été, sans maximum fixé avant prescription d'un an. Non vérifié sur le texte : dire « après quelques jours, parfois quelques semaines », jamais un délai précis.

## 6. Ce qui retourne une idée reçue (candidates de chute)

1. **« Tu crois qu'un radar qui ne flashe pas ne t'a rien fait. Il t'a suivi à la trace. »** (suivi de trajectoires [P] + IR [S]) : fort, simple.
2. **« Il ne se trompe pas de voiture : la loi l'interdit. »** Le règlement impose l'identification non ambiguë pour chaque vitesse [P]. La chute la plus sûre.
3. **« L'éclair que tu cherches, c'est ton œil qui ne le voit pas. »** (flash IR : les caméras voient l'IR, l'œil non ; à 850 nm, une lueur rouge possible [O]). À prudence : expérimentation de flash visible en 2026 [S].

## 7. Question du commentaire (fermée, deux camps, un mot)

1. **« Sur ton dernier avis de radar, tu as regardé la photo… ou tu as juste payé ? »** (lecture chez soi, réponse « photo » / « payé » ; une réponse fait peur : « payé sans regarder »). Note : contester une photo ou signaler un autre conducteur sont des procédures prévues par l'ANTAI [P] ; la question reste neutre.
2. **« Sur une photo à deux voitures, le radar a retenu celle de gauche… ou celle de droite ? »** (duelCall : le film ne répond pas à la place du spectateur).
3. **« Tourelle sur ta route de vacances : tu l'avais repérée… ou tu ne l'as jamais vue ? »**

## 8. L'histoire du système

13/07/2016 : le ministère de l'Économie autorise le LNE à homologuer les cinémomètres Doppler « multi-cibles avec suivi de trajectoires » [P]. 18/04/2017 : première homologation de la tourelle Mesta Fusion (vitesse et feu rouge) [S Actiroute]. 04/05/2017 : autorisation sur chaussées non rectilignes [P]. 2018-2019 : déploiement de masse (« 400 nouveaux radars déployés en 2019 » [S L'argus]). 1 333 tourelles fin 2023, 1 417 de vitesse au 01/01/2026 [P/S].

## 9. Pour l'annonce et pour le seuil

**Pour l'annonce (dite après « Prochain dossier : »), 16 mots, un seul fait sûr [P ONISR] :**
« Le radar tourelle : plus de mille quatre cents en France, chacun suit plusieurs voitures à la fois. »

**Pour le seuil** (à glisser dans « Si tu veux voir… abonne-toi, on y arrive ») : l'acte 3 montre **deux voitures côte à côte sous le mât, le suivi qui accroche chacune, puis l'éclair infrarouge sur la seule fautive, la photo qui part vers Rennes et l'agent qui la regarde**. Ex. : « Si tu veux voir comment il choisit entre deux voitures… abonne-toi, on y arrive. »

## 10. À ne pas dire

- « Aucun flash, jamais » : expérimentation 2026 d'un flash visible (Gard, Yvelines, Marne) ; dire « la plupart du temps ».
- « Ton amende est déjà partie » : un agent la valide avant l'avis ; dire « ton cliché ».
- « 126 véhicules » / « 32 véhicules » / « 100 m » / « 200 m » / « 20 types d'infractions » : sources discordantes, aucune fiche officielle lue.
- « Radar à 24 GHz » comme fait sur la tourelle : fréquence non publiée ; seulement comme exemple de calcul.
- « Le flash est à 940 nm » : non publié.
- « Le cliché entoure ta voiture » : non sourcé.
- « Il compare angle et distance » : non sourcé.
- Marges de tolérance (5 km/h sous 100, 5 % au-delà : Digischool [S]), leurres, angles morts, détecteurs : **aucun conseil d'évitement**.
- « Tous les tourelles sont Idemia » : Parifex existe en mini-tourelle urbaine [S].
- « 1 468 tourelles » (Digischool, fin 2024) : contredit ONISR (1 411 au 01/01/2025).
- « Le radar flashe pour te punir » : le flash éclaire pour la photo.

## 11. Ce que la voix peut dire (dix phrases)

1. Aucun éclair. Tu ne vois rien.
2. Ce boîtier suit chaque voiture à la trace.
3. Une voiture, une trajectoire. Pas deux voitures confondues.
4. Il lit la vitesse sur une ligne invisible, voie par voie.
5. L'écho qui revient d'une voiture rapide est plus aigu.
6. À cent trente, le décalage frôle six mille hertz.
7. La lumière de la photo est infrarouge. Ton œil passe à côté.
8. Le cliché part chiffré vers Rennes.
9. Un agent regarde la photo avant l'avis.
10. La loi l'exige : aucune confusion possible entre deux voitures.

(Les phrases 6 et 5 s'appuient sur le calcul ci-dessus [O] ; 10 sur la décision DGE de 2016 [P] : « l'identification non ambiguë du véhicule garantie pour chaque vitesse mesurée ».)

## 12. Sources

- **service-public.gouv.fr « Vitesse au volant » (F19460)** : lue ; barème, points, détecteurs. https://www.service-public.gouv.fr/particuliers/vosdroits/F19460?lang=fr (F1425 : erreur 404, non lue).
- **ONISR, « Les infractions au code de la route, bilan 2025 », 03/12/2026** : lue (extraction du PDF, p. 42) ; parc par modèle au 01/01/2025 et 01/01/2026, avis par type de radar, disponibilité, points. https://www.onisr.securite-routiere.gouv.fr/sites/default/files/2026-12/Bilan%20Infractions%202024-2025_Publication_03.12.2026.pdf
- **Décision DGE n° 16.00.251.001.1 du 13/07/2016** (Doppler large champ multi-cibles, suivi de trajectoires) : lue. https://www.entreprises.gouv.fr/files/files/Entites/Metrologie/Reglementation/deci-16002510011.pdf
- **Décision DGE n° 17.00.251.002.1 du 04/05/2017** (chaussées non rectilignes) : lue. https://www.entreprises.gouv.fr/files/files/Entites/Metrologie/Reglementation/deci-17002510021.pdf (la première URL 17002510011 est une autre décision : laser).
- **ANTAI, « Comprendre la chaîne de traitement automatisé des infractions routières »** : lue ; CNT Rennes, SIV, CACIR, contestation. https://www.antai.gouv.fr/sites/default/files/2026-06/Comprendre%20la%20cha%C3%AEne%20de%20traitement%20du%20Contr%C3%B4le%20Automatis%C3%A9.pdf
- **Clubic, « Mesta Fusion 2 »** [S], lue : 36 M pixels, 200 m, 8 voies, 32 véhicules, 4 m. https://www.clubic.com/mag/transports/actualite-853402-mesta-fusion-2-radars-routiers-high-tech-devoilent.html
- **Actiroute, radar tourelle** [S], lue : Mesta Fusion Idemia, 32 véhicules, 8 voies, 4 m, homologation 18/04/2017. https://www.actiroute.com/reglementation/bareme-infractions/exces-de-vitesse/radars/radar-tourelle/
- **Digischool** [S], lue : avant/arrière, marge, leurres, 1 468 tourelles (contredit). https://www.digischool.fr/articles/auto/securite-routiere/radar-tourelle/
- **L'argus, « Radars 2026 : la déferlante a débuté »** [S], lue : 4 880 visés, 340 mini-tourelles, Parifex/Idemia. https://www.largus.fr/actualite-automobile/radars-2026-la-deferlante-a-debute-30046422.html
- **L'argus, « Radars et PV… en 2026 »** [S], lue : 1 600 tourelles visées, 693 M€. https://www.largus.fr/actualite-automobile/radars-et-pv-pourquoi-les-controles-vont-encore-augmenter-en-2026-30044222.html
- **Flash visible : roole.fr (Gard et Yvelines), lesvoitures.fr, Connexion France, Sortiraparis** : **lus seulement via résumés de recherche** (roole : erreur 429 ; lesvoitures : erreur 403). Aucun bilan trouvé ; communiqué de préfecture non lu.
- **Infrarouge (850 / 940 nm)** : résumé de recherche sur les livres blancs Axis et Hikvision (éclairage de vidéosurveillance, pas la tourelle) : non ouverts.
- **Délai d'envoi de l'avis** : résumé de recherche (guide capcar) : non ouvert.
- **Fréquence 24 GHz** : résumé de recherche sur un brevet de radar Doppler routier (CH671106A5) : non ouvert, ne vaut pas pour la tourelle.
- **Non trouvés** : certificat LNE du Mesta Fusion 2, fiche technique Idemia, texte officiel sur le flash IR, bilan officiel du Gard.
