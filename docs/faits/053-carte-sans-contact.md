# 053 — Carte sans contact : elle n'a pas de pile, et pourtant elle répond

Dossier court, sortie lundi 23/11 à 20 h. Faits réunis le 18/11/2026. 28 requêtes web utilisées sur 30.
Niveaux : **[P]** source primaire lue · **[S]** secondaire · **[O]** ordre de grandeur seulement.

## 1. Verdict sur l'angle

**Tient, avec un ajustement.** L'angle de la fiche 22 (« pas de pile, le terminal l'allume ») est vrai et se démontre. Mais il est mou seul : le 050 a déjà montré une bobine alimentée par un champ. Ce qui est propre à la carte, c'est qu'elle **répond** (promesse du 052), et que **n'importe quel terminal à moins de 4 cm la fait répondre**.

**Se voit : ●●○.** Le champ est invisible ; la 3D le rend lisible (ondes, bobine qui s'allume, puce qui se réveille), mais ce n'est pas un événement physique « énorme » comme un airbag. À l'échelle de la scène (une rame bondée, une seule carte qui s'allume parmi vingt), ça passe.

**Les deux tests.**
- Spectacle : passe à moitié. Événement physique : le champ magnétique du terminal qui balaie une rame et ne réveille qu'**une** carte, celle à moins de 4 cm. Lisible sans le son dès la première seconde si la forme (carte + bobine de cuivre + ondes) est grande.
- Histoire : passe avec l'angle ci-dessous. Quelqu'un (toi, dans le tram), un danger (un terminal caché dans un sac), quelques secondes (le contact dure une fraction de seconde), une raison d'envoyer à un proche (« mets ta carte dans un étui »).

**Angle proposé qui passe les deux : « Le terminal dans le sac. »** Tram bondé, un sac collé à ta poche. Un vrai terminal de paiement caché dedans réveille ta carte, qui répond. Cas réel : Montpellier, mai 2021. Puis on ouvre : pourquoi ça ne marche qu'à quelques centimètres, pourquoi la réponse ne peut pas être rejouée, pourquoi on te rembourse. La chute retourne l'idée reçue des deux côtés (voir § 6).

**Vu et revu ?** Le NFC en anglais, oui (nombreuses explications). En français, la version « scène du tram + 3D » n'est pas courante ; les pages françaises lues sont des articles de conseil (Que Choisir, Service-Public), pas de la vidéo. Saturation : moyenne.

**Première image proposée.** Plan bas, sous le terminal, fond sombre. Une carte arrive d'en haut à 40 % de la largeur, vue de dessous aux rayons X : la bobine de cuivre (spires rectangulaires en bordure) et le petit module doré. Le champ du terminal sort en anneaux qui pulsent et la bobine s'allume en vert veille de l'extérieur vers le centre, puis la puce clignote : le sujet bouge dès l'image 1. À droite, flou, des silhouettes de rame et un sac dont la forme laisse voir un terminal. Aucun texte.

## 2. La scène

**Cas réel : tramway de Montpellier, mai 2021.** Des escrocs circulent dans les rames avec un terminal de paiement (TPE) caché dans un sac, se collent aux voyageurs pour détourner leur attention, saisissent un montant jusqu'à 50 € et débitent les cartes sans contact. Source : Que Choisir, 3 juin 2021, qui cite Midi Libre du 16/05/2021. **[S]** (article Midi Libre non retrouvé ni lu ; nombre de victimes non connu.) Même article : à Nice, août 2019, la police a signalé un gang qui opérait sur les plages avec le même type de matériel. **[S]** MoneyVox rapporte la même histoire et un expert lie l'attrait au passage du plafond de 30 à 50 €. **[S]** Un article de 2026 dit que des cas ont encore été signalés à Montpellier, sans détail. **[S, faible]**

**À montrer** : une rame vue aux rayons X, vingt poches, une carte par poche ; un sac contre une cuisse ; le champ qui s'étend en demi-sphère de quelques centimètres seulement, et une seule carte qui s'allume. Le chrono court tant que le terminal est collé : l'enjeu en secondes, c'est la fraction de seconde de l'échange et la station qui arrive.

**Ce qu'on ne peut pas dire** : un nombre de victimes, un montant total, la durée d'un « vol » réel. Le chrono montre la reconstitution : la séquence est sourcée (§ 4), les durées en millisecondes sont **[O]**.

## 3. Le système qui sauve

La carte bancaire à puce **double interface** : un seul circuit, deux façons de parler (contact par les plots dorés, radio par l'antenne). **[S]** (brevets Justia, blog technique). Elle est **passive** : « The card itself doesn't contain any on-board power. Instead, the terminal provides power to the card by means of inductive coupling. » **[P]** (Galloway et Yunusov, Black Hat Europe, 5/09/2019, p. 4). Où : dans ta poche, ton portefeuille. Qui l'a : le sans contact représente **72 % des paiements par carte de proximité en 2025** (68 % en 2024), et le paiement par mobile plus de 19 % **[P]** (Observatoire de la sécurité des moyens de paiement (OSMP), rapport 2025, p. 5, texte extrait du PDF). En 2025 : **12 654 millions** de paiements sans contact (colonne « volume », lecture du tableau à confirmer) **[P]**.

Ce qu'elle protège : l'argent, mais surtout la vitesse. Le système « sauve » en ne te demandant rien pour les petits montants et en limitant les dégâts quand ça tourne mal : plafond, compteur cumulé, cryptogramme à usage unique, remboursement.

## 4. Le mécanisme ouvert

### Pièces (mots de pro)
1. **Terminal, ou PCD** (*proximity coupling device*) : sa boucle émet un champ magnétique **à 13,56 MHz** (bande HF). **[P]** Black Hat pour le nom PCD ; **[S]** Wikipédia / Rohde & Schwarz pour la fréquence.
2. **Carte, ou PICC** (*proximity IC card*). **[P]** Black Hat.
3. **Bobine d'antenne de la carte** : spires de cuivre ou d'aluminium dans le corps de la carte, en bordure. **[S]** (blog technique ; le **nombre de spires n'est pas sourcé**, ne pas le montrer chiffré).
4. **Module puce** : face dorée (contact), et selon la conception une petite boucle couplée par induction à la grosse bobine. **[S]** brevets ; conception variable selon le fabricant.
5. **Circuit d'accord et redresseur** (dans la puce, ou à côté) : transforme la tension alternative induite en courant continu pour la puce. **[O]** (principe général, pas de source lue ; à présenter comme « la puce se nourrit du signal reçu »).
6. **Clé secrète et coprocesseur de calcul** : produit la signature du paiement. **[S]** Black Hat décrit le calcul (ci-dessous) ; l'emplacement physique de la clé n'est pas sourcé.
7. **Compteur ATC** (*application transaction counter*) : s'incrémente à chaque transaction, envoyé en clair. **[P]** Black Hat p. 8.
8. **Nombre imprévisible (UN)** : 4 octets tirés par le terminal et envoyés à la carte. **[P]** Black Hat.

### Ce qui déclenche
**Le terminal commence.** « It's a common misconception that the card initiates the transaction. In reality, the terminal begins the process by waking up the card. » **[P]** (Black Hat p. 4). La carte ne fait rien tant qu'elle n'est pas dans le champ.

### L'ordre des événements (carte Visa qVSDC, exemple du papier Black Hat) **[P]**
1. Le terminal lit l'annuaire des applications de la carte (PPSE) : « Visa ? Mastercard ? Amex ? »
2. La carte répond ce qu'elle gère (son identifiant d'application, AID).
3. Le terminal choisit l'application.
4. La carte annonce les données dont elle a besoin pour calculer (liste PDOL).
5. Le terminal envoie : **montant, devise, nombre imprévisible (UN)**, qualificatifs du terminal.
6. La carte répond : **cryptogramme d'application (AC), compteur ATC, numéro de carte (PAN), données équivalentes piste 2, qualificatifs de la carte (CTQ)**.
7. Le terminal décide : pas de code pour ce montant, il envoie à la banque. La banque déchiffre dans un module matériel sécurisé (HSM) et compare : mêmes données, ATC cohérent, fonds suffisants → autorisation.

Formule du papier : **cryptogramme = fonction cryptographique(UN, montant, devise, ATC, date, autres champs)**. **[P]**
Le dialogue passe à **106 kbit/s dans chaque sens**, la carte répondant en modulant la charge sur une sous-porteuse de **847,5 kHz** (un seizième de 13,56 MHz). **[S]** Wikipédia ISO/IEC 14443. « Moduler la charge » = la carte « freine » légèrement le champ du terminal, qui voit ces variations comme des bits. **[S]** brevets NFC (la carte « répond » sans émettre : bonne image pour la 3D).

### Délais et seuils
- Portée : « moins de 4 cm du terminal » **[P]** (Service-Public, fiche F2910, vérifiée le 10/09/2026). La norme ISO/IEC 14443 parle d'environ 10 cm nominal ; en pratique autour de 4 cm. **[S]** (sites de normes/fabricants, non lus à la source ISO).
- Champ de fonctionnement imposé par ISO/IEC 14443-2 : la carte de format ID-1 doit marcher entre **1,5 A/m et 7,5 A/m** (valeurs efficaces) ; le terminal ne doit pas dépasser 7,5 A/m. Ces chiffres valent pour une antenne d'environ 3 000 mm² ; la norme ne garantit pas une distance de lecture. **[S]** (note d'application Rohde & Schwarz, fiche Atmel ; la norme elle-même n'est pas lue).
- Durée de l'échange : **non sourcée**. Des pages commerciales disent « moins de 500 ms de bout en bout » ; aucune source EMVCo lue ne le confirme. **[O]** « une fraction de seconde ».
- Plafond : **50 €** par paiement (Service-Public, 2026). **[P]** Banque de France : lancé à 20 €, relevé à 30 puis 50. **[P]** Dates : 30 € au 1er octobre 2017, 50 € en mai 2020 **[S]** (LSA, MoneyVox, questions écrites de l'Assemblée). Depuis mi-2024, « Sans Contact Plus » permet de dépasser 50 € avec le code. **[S]** Le plafond réel dépend de la banque.
- Cumul : la banque fixe un plafond cumulé et un nombre de paiements consécutifs ; Que Choisir cite « code après 5 paiements ». **[S]** Une autre source dit 150 € cumulés ou 5 transactions. **[O]** (varie selon la banque).

### Pourquoi ça marche (beat `principe`)
Le terminal fait osciller un champ magnétique 13,56 millions de fois par seconde ; ce champ qui varie induit un courant dans la bobine de la carte, comme un transformateur dont le terminal est le primaire et la carte le secondaire, assez pour réveiller la puce. **[S]** (brevets NFC pour l'image du transformateur ; la loi de Faraday est un fait de physique général). Ce champ s'effondre très vite avec la distance : **la longueur d'onde à 13,56 MHz est d'environ 22 m (c/f, calcul)** et la carte vit dans le champ proche, où l'intensité chute à peu près comme le cube de la distance. **[O]** (physique générale, pas de source lue sur la décroissance). C'est pour ça que la portée se compte en centimètres.

## 5. Chiffres (chacun avec sa source)

| Chiffre | Source | Niveau |
| --- | --- | --- |
| 13,56 MHz | Wikipédia ISO/IEC 14443 ; Rohde & Schwarz (±7 kHz) | [S] |
| < 4 cm | Service-Public F2910 (10/09/2026) | [P] officiel |
| ≈ 10 cm nominal ISO | Thales/securetechalliance, relevés | [S] |
| 1,5 à 7,5 A/m | Rohde & Schwarz 1MA113, Atmel | [S] |
| 106 kbit/s ; sous-porteuse 847,5 kHz | Wikipédia | [S] |
| UN : 4 octets ; ATC en clair ; cryptogramme à chaque transaction | Black Hat 2019 | [P] |
| Plafond 50 € | Service-Public 2026 ; Banque de France (20 → 30 → 50) | [P] |
| 72 % des paiements par carte de proximité en sans contact (2025), 68 % (2024) | OSMP 2025, p. 5 | [P] |
| 12 654 M de paiements sans contact (2025) | OSMP 2025, tableau (lecture à confirmer) | [P] |
| Fraude sans contact 2025 : **700 825 opérations, 21 142 482 €, − 6,6 %, taux 0,0090 %, montant moyen 30 €** | OSMP 2025, tableau de fraude | [P] |
| ≈ 9 € de fraude pour 100 000 € payés sans contact | OSMP 2025 via Selectra, taux 0,0090 % lu au tableau | [P] |
| 1,7 % de la fraude totale (carte, chèque, virement…) | OSMP 2025 | [P] |
| Fraude sans contact 2021 : 0,013 % | OSMP 2021 (page Banque de France) | [P] |
| Sans contact à 57 % de la proximité en 2021 | OSMP 2021 | [P] |
| Relais : délai maximal 2 ms ≈ 600 km de trajet radio (spéc. EMV de l'époque) | Cambridge, Bentham's Gaze, 2/08/2016 | [S] |

## 6. Ce qui retourne une idée reçue (candidates de chute)

1. **« On peut te débiter à travers ta poche, à distance » : faux à distance, vrai à 4 cm.** Il n'y a pas de pirate qui te scanne depuis le trottoir : la carte ne répond qu'à moins de 4 cm. Mais un **vrai terminal**, collé à ta poche, la réveille (Montpellier, 2021, ≤ 50 €). Le danger n'est pas la portée, c'est la **proximité** : la carte répond à qui la réveille. Chute possible : « Elle ne te protège pas du terminal. Elle te protège d'un deuxième paiement. »
2. **« Ta carte n'émet rien. » La carte n'a pas de pile, elle n'a donc pas d'énergie à elle : elle ne parle que si on l'allume.** Ce qui est vrai : sans champ, elle est muette. Chute : « Une carte sans pile ne peut pas t'appeler. Elle ne sait que répondre. » **[P]** Black Hat (la carte n'initie rien).
3. **« Ton numéro de carte fuite, donc on peut le rejouer. »** La réponse contient un cryptogramme calculé avec le montant, un nombre aléatoire du terminal et un compteur qui change à chaque paiement ; la banque refuse un compteur déjà vu. **Mais** Galloway et Yunusov montrent en 2019 que, en pratique, « issuers don't decline transactions with an ATC value that is lower than the current ATC » et que le nombre imprévisible peut être mal tiré : des attaques de rejeu et de « pré-lecture » existent en laboratoire. **[P]** Ne pas dire « inviolable ». Chute prudente : « Ta carte ne répond jamais deux fois pareil. » **[P]** pour le principe de conception.

Mon choix : **candidate 1**, parce qu'elle répond à la promesse du 052 (« elle te répond ») et retourne l'idée reçue du commentaire.

## 7. La question du commentaire (fermées, un mot)

1. « Ta carte sans contact, tu l'as dans un **étui**… ou nue ? » *(réponse : étui / nue ; recommandé par Service-Public)*
2. « Sur ta carte, tu vois le **symbole des quatre ondes**… oui ou non ? » *(lecture faite chez soi, 5 secondes ; le symbole vaut preuve que la carte répond)*
3. « Ton sans contact : **activé**… ou tu l'as fait couper ? » *(Service-Public : on peut le désactiver ; réponse qui fait peur : activé)*

Ma préférence : n° 2 (action chez soi, lisible), ou n° 1 pour la peur.

## 8. L'histoire du système

- Norme ISO/IEC 14443 (cartes de proximité) : quatre parties, à jour 2018-2020. Date de première publication : **non vérifiée**.
- Plafond en France : 20 € au lancement, 30 € au 1er octobre 2017, 50 € en mai 2020 **[S]** (LSA, MoneyVox, Assemblée) ; « Sans Contact Plus » (code au-delà de 50 €) depuis mi-2024. **[S]** La date des premières cartes sans contact en France : **non sourcée**, ne pas dire 2012.
- Les attaques par relais sont décrites dès 2005 (Kfir et Wool, Tel Aviv, jusqu'à 50 cm) et 2008 (Hancke, Cambridge, 50 m sur ISO 14443A). **[S]** (récapitulatif Bentham's Gaze / résultats de recherche, articles non lus).

## 9. Pour l'annonce

- **Phrase pour annoncer ce dossier** (dite après « Abonne-toi : », 16 mots, déjà enregistrée au 052) : « Prochain dossier, la carte sans contact. Elle n'a pas de pile… et pourtant, elle te répond. »
- **Un seul fait sûr** : « Elle ne répond qu'à moins de quatre centimètres d'un terminal. » *(Service-Public, [P])*

## 10. À ne pas dire

- **« On te scanne à distance. »** Faux : moins de 4 cm. La seule attaque à distance vue en vrai est le relais (« toucher fantôme »), qui nécessite un téléphone piégé (voir plus bas) : ce n'est pas un pickpocket.
- **« Le terminal dans le sac prend tout ton compte. »** Faux : ≤ 50 € par paiement, code après un cumul, et la banque doit rembourser (c'est à elle de prouver ta négligence, Que Choisir 2021 **[S]** ; 13 mois pour contester, Selectra **[S]**).
- **Plafond universel de 50 €** : certaines banques fixent autre chose ; au-delà, Sans Contact Plus avec code.
- **« Le cryptogramme est inviolable. »** Faux : Black Hat 2019 montre des failles en laboratoire (nombre imprévisible, vérification du compteur).
- **« Le CVV est dans la réponse. »** Non sourcé. On ne dit rien du CVV. De même « ni ton nom ni ton historique ne sortent » : seule une page de vulgarisation l'affirme, la page CNIL n'a pas pu être lue (erreur 503) ; elle est datée de 2013 et signalée obsolète.
- **« La carte émet des ondes. »** Elle module le champ du terminal ; elle n'a pas d'émetteur.
- **« Zéro énergie. »** La puce consomme ce qu'elle reçoit ; ne pas promettre de chiffre.
- **Les cas « Ghost Tap » (ThreatFabric, nov. 2024) et NGate (ESET, août 2024)** : fraudes par logiciel malveillant ou carte enregistrée dans un portefeuille mobile, **pas** des pickpockets. Aucune alerte officielle en France sur le « toucher fantôme » selon Selectra. **[S]** Ne pas amalgamer.
- **Chiffres qui circulent** : « 2,3 Md€ de fraude » (Economie Matin) contre 1,241 Md€ lu à l'OSMP 2025 ; ne reprendre que l'OSMP. « Deux tiers des paiements » (BPCE) est indicatif ; prendre 72 % de l'OSMP.
- **Montpellier** : ne pas donner de nombre de victimes ni d'année de plainte ; l'article Midi Libre n'a pas été lu.
- **« Il n'y a aucune fraude possible, 0,009 %. »** 700 825 opérations frauduleuses existent ; dire « 9 € pour 100 000 € ».

## 11. Ce que la voix peut dire (dix phrases, vraies telles quelles)

1. Ta carte n'a pas de pile.
2. Elle ne s'allume que près d'un terminal.
3. Quatre centimètres : pas plus.
4. Le terminal commence toujours. La carte ne fait que répondre.
5. Son champ la nourrit, treize millions de fois par seconde.
6. Chaque réponse contient un compteur qui change.
7. Le montant maximum, sans code : cinquante euros.
8. À Montpellier, en 2021, des escrocs cachaient un terminal dans un sac.
9. Ta banque doit te rembourser, et c'est à elle de prouver ta faute.
10. En 2025, neuf euros de fraude pour cent mille payés.

*(Phrase 5 : « treize millions et demi de fois » = 13,56 MHz ; « treize millions » est un arrondi acceptable à l'oral. Phrase 8 : l'année est celle de l'article, 2021.)*

## 12. Sources

- Service-Public, « Qu'est-ce que le paiement sans contact ? » (F2910, vérifiée 10/09/2026) — https://www.service-public.gouv.fr/particuliers/vosdroits/F2910 — **lue** : 50 €, < 4 cm, pas de code, plafond cumulé par la banque, étui recommandé, NFC désactivable.
- Galloway et Yunusov, *First Contact: New vulnerabilities in Contactless Payments*, Black Hat EU, 5/09/2019 — https://i.blackhat.com/eu-19/Wednesday/eu-19-Galloway-First-Contact-Vulnerabilities-In-Contactless-Payments-wp.pdf — **lue** (PDF converti en texte) : carte sans alimentation, terminal qui réveille la carte, séquence des échanges, cryptogramme, ATC, UN, failles.
- Banque de France, *Rapport annuel 2025 de l'OSMP* (PDF, septembre 2026) — https://www.banque-france.fr/system/files/2026-09/Rapport_2025_de_l_OSMP.pdf — **lue** (extraction de texte) : 72 %, fraude sans contact 2025 (700 825 ops, 21 142 482 €, 0,0090 %, 30 €), 1,7 %.
- Banque de France, OSMP 2021 — https://www.banque-france.fr/fr/publications-et-statistiques/publications/rapport-de-lobservatoire-de-la-securite-des-moyens-de — **lue** : 0,013 %, 57 %.
- Banque de France, bulletin « La numérisation des paiements… » — https://www.banque-france.fr/fr/publications-et-statistiques/publications/la-numerisation-des-paiements-une-tendance-de-fond-en-france-et-en-europe — **lue** : presque 7 paiements sur 10 sans contact en 2023, plafond 20 → 30 → 50.
- Que Choisir, « Escroquerie au paiement sans contact : quels sont réellement les risques ? » (3/06/2021) — https://www.quechoisir.org/actualite-escroquerie-au-paiement-sans-contact-quels-sont-reellement-les-risques-n91846/ — **lue** : Montpellier mai 2021 (TPE dans un sac), Nice 2019, 50 €, code après 5 paiements, remboursement.
- Selectra, « toucher fantôme » — https://selectra.info/telecom/actualites/marche/paiement-sans-contact-fraude-toucher-fantome — **lue** (presse commerciale) : relais NGate / Ghost Tap, chiffres OSMP 2025.
- Bentham's Gaze (Cambridge), relais sur le sans contact, 2/08/2016 — https://www.benthamsgaze.org/2016/08/02/do-you-know-what-youre-paying-for-how-contactless-cards-are-still-vulnerable-to-relay-attack/ — **lue** : relais, délai maximal 2 ms, « distance bounding ».
- Wikipédia, ISO/IEC 14443 — https://en.wikipedia.org/wiki/ISO/IEC_14443 — **lue** : 13,56 MHz, types A et B, 106 kbit/s, 847,5 kHz ; ne donne pas la portée.
- Rohde & Schwarz, note d'application 1MA113 ; fiche Atmel AT88RF1354 — via recherche (non ouvertes) : champ 1,5 à 7,5 A/m.
- Brevets Justia 8317108 et autres (double interface, antenne) ; résultats de recherche (non ouverts).
- LSA, MoneyVox, questions de l'Assemblée nationale sur les plafonds (via recherche, non ouvertes).
- **Non lues** : CNIL « Sécurité des cartes bancaires sans contact » (erreur 503, deux tentatives) ; norme ISO/IEC 14443 et spécifications EMVCo (payantes ou non ouvertes) ; Thales (page vide) ; article Midi Libre du 16/05/2021 (introuvable).
