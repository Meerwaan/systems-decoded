# 084 — Le vol de voiture sans clé : ta voiture reconnaît ta clé, pas où elle est

Niveaux : **[P]** source primaire lue · **[S]** source secondaire · **[O]** ordre de grandeur ou raisonnement, à ne pas citer comme un chiffre. 29 requêtes web sur 30.

**LIMITE FERME (consigne de Merwan, valable dans ce fichier).** Le film est du côté du propriétaire. Ce fichier ne contient ni le matériel des voleurs, ni ses composants, son prix ou où il se trouve, ni fréquences, puissances, portées exploitables, réglages, étapes d'un vol, ni modèle ou marque vulnérable. Seulement le principe (« le signal de la clé est relayé ») et la protection. Je n'ai rien cherché de tout cela.

## Verdict sur l'angle

**Tient, avec un ajustement de chute** (formulation en bas). Le sujet est « vu » en presse (Que Choisir, L'argus, Korben, Presse-Citron, Journal du Geek) et en YouTube anglophone (démonstration de Mark Rober, citée par Korben). **Je n'ai trouvé aucune vulgarisation 3D francophone du principe** (recherches web sur TikTok, YouTube, Instagram : voir « Le sujet est-il déjà fait »). Je le juge donc **pas déjà fait**, au sens de la règle 5 de `docs/lot-2026-12-21.md`. Réserve : la recherche web ne ratisse pas TikTok, la vérification reste partielle.

**Test du spectacle : passe, à condition de le construire.** Il n'y a pas d'événement physique énorme comme un obus ; l'événement lisible sans le son, dès la première seconde, c'est une **voiture dont les feux s'allument et qui démarre seule, dans une rue de nuit, siège conducteur vide**, pendant qu'une ligne de lumière relie la voiture à une clé posée sur un crochet dans une entrée, à travers un mur. Une rue vide + une voiture qui s'éveille + la clé immobile à l'intérieur : lisible en un tiers de seconde.

**Test de l'histoire : passe.** Quelqu'un (le dormeur, en haut, à une fenêtre), un danger (la voiture part), quelques secondes (le compte à rebours de la scène), et une raison d'envoyer le film : « va déplacer ta clé ce soir ». Le geste à faire ce soir est ce qui se partage.

**Attention** : le sujet « clé dans la pochette / dans le micro-ondes / dans l'alu » circule déjà sur YouTube FR en conseil et en produit. Notre film ne fait pas ça : il ouvre le principe, il ne vend pas de pochette.

### Le sujet est-il déjà fait ? (ce que j'ai trouvé)
- Presse et sites : Que Choisir (juin 2020, enquête), L'argus (2022, 2025), Korben, Presse-Citron, Journal du Geek, Tribunal du Net, MAIF, Roole. Aucun n'est une explication 3D du principe. Un article de presse ne compte pas.
- YouTube FR (résultats du moteur, pas de lecture) : vidéos de pochette Faraday à ≈ 10 € (produit), une vidéo « Pourquoi la police recommande de mettre vos clés dans le micro-ondes ? » (astuce), tutoriels de fabrication de boîte. Aucune ne montre l'intérieur de la clé ni le dialogue voiture / clé.
- TikTok : aucun résultat exploitable par le moteur. À vérifier à la main par Merwan sur TikTok avec « vol voiture clé mains libres » avant la voix.
- Conclusion : **non fait en vulgarisation 3D FR**, risque faible. Pas de sujet de remplacement nécessaire.

## La scène

**Cas réel** : aucun cas daté unique n'a été lu à la source ; je n'en invente pas. **Scénario typique sourcé** : la voiture est garée devant chez toi, la clé est posée dans l'entrée ou sur un meuble près de la porte ; au matin, la place est vide et rien n'a été forcé. L'élément de scène sourcé est « aucune trace d'effraction visible » (MAIF [P, page lue] ; France Assureurs, voir chiffres) et « clé laissée près de la porte » (conseil récurrent : Presse-Citron, L'argus, MAIF, Guide auto pratique [S]).

**On peut montrer** : la rue de nuit, la voiture, ses feux qui s'allument, la clé sur son crochet dans l'entrée, le mur entre les deux (vue rayons X), la ligne de lumière qui traverse le mur (le signal), un « pont » de lumière en deux nœuds qui prolonge le signal (sans objet, sans silhouette de voleur ni boîtier reconnaissable). **On ne montre pas** : un appareil de voleur, une personne qui manipule quoi que ce soit contre un mur ou une voiture.

## Le système qui sauve (ou qu'on attaque) : l'accès et le démarrage mains libres

- **Ce que c'est** : un système où la voiture s'ouvre quand tu approches, clé dans la poche, et démarre au bouton. Nom d'usage : « accès et démarrage mains libres » ; nom de métier : *PEPS* (passive entry, passive start) [S, evkx.net via recherche ; page non ouverte, erreur 403].
- **Où il est** : sur une grande partie des voitures récentes ; je n'ai pas de chiffre sourcé de la part du parc équipé, la voix ne le dit pas.
- **Ce qu'il ne fait pas** : la clé est bien authentifiée par un code ; **le chiffrement n'est pas cassé, l'attaque exploite la proximité** [S : Pasquale Pillitteri, et dictionnaire evkx via résultats de recherche ; pages non ouvertes].

## Le mécanisme ouvert

**Les pièces de la clé** (pour la vue éclatée ; nommées comme un pro, à confirmer en ouvrant une vraie clé ou le guide iFixit « remplacement de la pile de la clé ») :
1. **Coque** en plastique, deux moitiés vissées ou clipsées [S : iFixit Honda Civic via résultat, Tesla DIY].
2. **Pile bouton CR2032** : la pile de la clé Tesla est une CR2032, durée normale ≈ un an [P : service.tesla.com, snippet de la recherche ; page non ouverte, donc [S]].
3. **Carte électronique** (circuit imprimé) [O, générique].
4. **Puce** (microcontrôleur de chiffrement qui calcule la réponse) [O, générique].
5. **Antenne basse portée** (petite bobine, réceptrice de l'appel de la voiture) et **antenne d'émission** de la réponse [O ; à confirmer sur une clé ouverte ; je ne cite ni fréquence ni portée].
6. **Capteur de mouvement** (accéléromètre) sur les clés qui s'endorment [S : TCS, Ayvens, voir ci-dessous].
7. **Boutons** (la télécommande classique) et **lame de secours** : une clé métallique cachée dans la coque, pour ouvrir la porte si la pile est morte [O, générique ; MAIF mentionne « clé métallique » comme alternative, [P]].

**Ce qui déclenche** : la voiture lance un appel court quand tu touches la poignée ou approches [O, général ; formulé par Korben comme un « chuchotement » de la voiture, [S, snippet]].
**Ordre des événements (repos)** :
1. La voiture appelle, à faible portée.
2. La clé, qui est en veille d'écoute, l'entend, **sans que personne la touche** (c'est le but du « mains libres ») [O/S].
3. La clé répond avec un code calculé par sa puce, qui **change à chaque échange** [O : principe « question / réponse » ; l'article Eurecom NDSS 2011 qui le décrit n'a pas pu être lu, PDF illisible par l'outil].
4. La voiture vérifie le code. Si elle l'accepte et que la clé est « à portée de son appel », elle ouvre ou autorise le démarrage.
5. **Le point faible** : la voiture ne mesure pas, dans la plupart des systèmes, la distance ; elle déduit « proche » du fait qu'elle **entend** la réponse. Si quelque chose prolonge l'appel et la réponse, la voiture croit la clé près d'elle [S : Pasquale Pillitteri, Korben, L'argus ; description générale, sans détails de mise en œuvre].

**Pourquoi la clé répond quand personne n'y touche** : parce que « mains libres » veut dire qu'elle écoute en permanence un appel court de la voiture [O/S]. D'où les deux parades de conception ci-dessous.

**Les clés qui s'endorment** : « une clé qui reste immobile un certain temps se désactive », mais « tant que la clé est en mouvement » le risque reste [S : TCS, brochure suisse « Vol de voitures avec système sans clef », via snippet ; PDF illisible par l'outil]. L'assureur Ayvens dit la même chose : signal désactivé si la clé reste au même endroit [S, snippet]. **Durée du sommeil, modèles concernés : aucune source trouvée. La voix ne chiffre pas.** L'argus (2022) cite le « minuteur qui coupe le signal de la clé à l'immobilisation » comme évolution côté constructeurs [S].

**Les clés qui chronomètrent (ultra large bande, UWB)** : l'UWB mesure la distance par le **temps de vol** : la clé et la voiture échangent des messages, le système calcule le temps d'aller-retour, soustrait le temps de réponse connu, et en déduit la distance. **Un relais ajoute du délai, que la mesure détecte** : « intrinsèquement sûr contre les relais simples » [P : arXiv 2305.09433, lu sur ar5iv, début du texte]. Utilisé en clés de voiture (BMW avec Apple, Hyundai, Jaguar cités) [P, même article]. Précision annoncée 5 à 10 cm [S, snippet rfwireless-world]. **Chiffre grand public** : la lumière (et la radio) fait ≈ **30 cm par nanoseconde** (299 792 458 m/s : 29,98 cm par milliardième de seconde) [P : constante physique, calcul]. Donc 30 m de détour = 100 ns de plus : c'est mesurable. **Réserve : UWB n'est pas « inviolable »** : la littérature décrit des attaques qui réduisent la distance mesurée (même article [P]). La voix dit « bien plus difficile », jamais « impossible ».
Étude ADAC citée par L'argus (15/02/2022) : sur **501 voitures testées, 24 bien sécurisées, soit ≈ 5 %**, grâce à l'ultra large bande [S ; relayée par L'argus, article lu]. Périmètre : modèles allemands testés en 2022, pas la France 2026.

**La voiture s'arrête-t-elle si la clé s'éloigne, moteur tournant ?** Non. **Elle prévient.** Sur le Polestar 2 : « Clé non détectée Voir le manuel » à l'écran du conducteur, et un bip si toutes les portes sont fermées [P : manuel Polestar 2 (2021), page lue]. Volvo n'ajoute aucun signal, d'autres ajoutent un bip [S, snippet]. **Pourquoi** : couper un moteur en roulant serait dangereux ; la voiture ne vérifie la clé qu'au démarrage [O : raisonnement ; aucun constructeur lu n'énonce la raison]. La voix dit : « elle prévient, elle ne coupe pas » ; elle ne dit pas la raison comme un fait sourcé, ou « par sécurité » sans plus.

## Pourquoi ça marche (beat `principe`, 18 à 32 mots)

> « Ta voiture appelle, de tout près. Ta clé répond avec un code qui change. Si elle l'entend, elle la croit proche. Les clés récentes chronomètrent : la lumière fait trente centimètres par nanoseconde. »

(≈ 30 mots. Principe sourcé [S/P]. Le chiffre qu'on retient : **30 centimètres par nanoseconde** [P, constante].)

## Chiffres (source, niveau, périmètre)

| Chiffre | Source | Niveau | Périmètre exact |
| --- | --- | --- | --- |
| **64 088 véhicules volés en 2025**, contre 70 459 en 2024 (−9 %) | France Assureurs / Argos, Palmarès 2025, 18/02/2026, page lue | **[P]** | **Tous véhicules assurés** (voitures, utilitaires, deux-roues, engins), déclarés vol à 55 sociétés d'assurance ≈ 99 % du chiffre d'affaires de l'assurance auto. Ne compte pas les véhicules retrouvés dans la journée. |
| **44 104 voitures particulières volées en 2025** (47 144 en 2024, −6 %) | Communiqué France Assureurs, relevé dans le résumé de recherche (communiqué PDF illisible par l'outil) | **[S]** | Voitures seulement, même périmètre assureurs. |
| **30 % des vols « avec effraction » en 2025, contre 80 % en 2010** | France Assureurs, même page [P] | **[P]** | Donc ≈ **70 % sans effraction visible** : c'est **ma soustraction**, le texte lu ne chiffre pas directement la part sans effraction (d'autres sites l'écrivent). Attention : **« sans effraction » ≠ « relais »** : cela regroupe plusieurs techniques. Ne jamais dire « 7 vols sur 10 sont des relais ». |
| **40 % des voitures volées retrouvées** (un tiers en moins d'une semaine, deux tiers en moins d'un mois) | France Assureurs, même page | **[P]** | Idem. |
| **Baisse de 9 % des vols de véhicules en 2025** | Ministère de l'Intérieur, SSMSI, « première photographie » 2025, via résumé de recherche | **[S]** | Le nombre exact (125 200 ? 121 728 ?) est contradictoire entre sites et **n'a pas pu être lu** (PDF et page 403). **Ne pas citer.** |
| « Pas de données officielles » sur le vol « à la souris » | Que Choisir, 25/06/2020 | **[S]** | Article réservé aux abonnés, début lu seulement. Plus de chiffre officiel de la part du relais en 2026 : **aucun trouvé**. |
| 5 % de 501 voitures bien protégées | ADAC via L'argus 15/02/2022 | **[S]** | Allemagne, 2022, voir plus haut. |
| 88 % des vols de 2021 « technologiques ou électroniques » | Coyote via L'argus (juillet 2022) | **[O]** | Source privée, périmètre flou : **à ne pas dire**. |

## Comment se protéger (vérifié)

- **Distance** : ne pas laisser la clé dans l'entrée ni près des portes et fenêtres ; la ranger loin des murs extérieurs [S : L'argus, MAIF, Presse-Citron, Guide auto pratique]. **Pas de distance chiffrée sourcée**, la voix dit « le plus loin possible des murs de la rue ».
- **Pochette ou boîte métallique** : bloque le signal, **à condition d'être entièrement fermée et efficace** ; **à tester** [S : L'argus (« tester l'efficacité des pochettes avant de s'y fier »), Guide auto pratique (« en la testant »)].
- **Le test chez soi (à côté de ta propre voiture)** : mets la clé dans la pochette, ferme-la complètement, approche-toi de la poignée **sans sortir la clé** : la voiture doit rester verrouillée (même chose avec le bouton de démarrage, de l'intérieur). Si elle s'ouvre, la pochette ne marche pas [S : principe du test décrit par Journal de l'Auto via résultats ; test précis formulé par moi, [O]]. Limite honnête : ce test prouve que le signal passe à courte distance, pas que la pochette résiste à tout.
- **Désactiver le mains libres** : possible sur certains modèles, dans les réglages de la voiture ou en mettant la clé en veille (combinaison de boutons, selon le manuel) [S : L'argus, Guide auto pratique ; je ne cite aucune marque, la procédure varie selon le modèle].
- **Canne antivol** : rend le volant inutilisable ; **ralentit**, n'est pas infaillible [S : MAIF [P page lue], L'argus].
- **Mise à jour / constructeur** : L'argus cite côté constructeurs un minuteur qui coupe le signal de la clé, des technologies radio plus difficiles à pirater, une géolocalisation [S]. **Aucune source lue ne dit qu'une mise à jour logicielle corrige le problème** : la voix ne le dit pas.
- **Ce qui ne marche pas / est exagéré** : papier d'aluminium : **inefficace** selon l'ADAC (« recette de grand-mère ») [S]. Micro-ondes : « peut bloquer le signal mais présente un risque d'incendie si la clé y reste pendant que l'appareil fonctionne » [S : Neozone via résultat ; page non ouverte] ; astuce populaire mais **pas une solution fiable ni recommandée par une source lue**. Boîte à biscuits en métal : citée par Korben comme pouvant suffire [S], **à tester comme une pochette**. Aucune solution n'est miracle [S : L'argus].
- **Stationnement** : lieu fermé, parking sous vidéosurveillance, rue passante et éclairée ; antivol labellisé SRA, alarme ou traceur GPS ; **ne jamais laisser les clés dans le véhicule** [P : conseils France Assureurs, page lue].

## Ce que doit l'assurance en l'absence d'effraction

- **MAIF [P, page lue]** : le vol du véhicule « même électronique et sans trace d'effraction visible » est assuré dès la formule tiers enrichie Essentiel ; les biens à l'intérieur ne sont garantis que « sous condition d'effraction » ; un expert est désigné ; plainte immédiate, déclaration à l'assureur sous 48 h.
- **Ailleurs [S]** : « certains contrats exigent une preuve d'effraction » (Guide auto pratique) ; l'exclusion « clés à l'intérieur ou sur le véhicule » est courante et les tribunaux l'appliquent (L'Essentiel Droit des assurances, Que Choisir : pages de résultats, non lues) ; une clause « clés dans un local fermé, ouvertures closes » est une condition de garantie dont la preuve incombe à l'assuré (arrêt de la Cour de cassation 2026 cité par Dalloz, **non lu**).
- **Idée reçue possible** : « sans effraction, l'assurance ne paie pas ». **Vrai chez certains contrats, faux chez d'autres** (MAIF dit le contraire). **Source trop inégale pour la chute** : au mieux, un fait de l'épinglé avec « lis ton contrat ».

## Ce qui retourne une idée reçue (candidates de chute)

1. **La plus courte et vraie :** « **Ta voiture reconnaît ta clé. Elle ne sait pas où elle est.** » Vraie pour la majorité des systèmes (déduction de proximité par la portée [S]). **Elle devient fausse pour les clés à ultra large bande**, qui mesurent le temps de vol ; la voix ajoute alors « sauf si elle chronomètre ». Variante : « Ta voiture ne vérifie pas que c'est ta clé : elle l'a déjà vérifiée. Elle vérifie qu'elle est près. » **Éviter** « ta voiture ne vérifie pas que c'est ta clé » seule : **fausse** (le code est vérifié).
2. **« Ce n'est pas le code qu'on casse. C'est la distance qu'on trompe. »** [S : Pasquale Pillitteri / evkx] : bonne chute pour la réponse au C.
3. **« Le voleur n'a pas besoin de ta clé. Il a besoin de ta distance. »** (formulation courte, sans parler du matériel).
4. (Moins forte) **« Le plus sûr pour ta clé : ne rien lui faire faire »** : elle dort loin de la porte, pas dans une cage.

## La question du commentaire (fermée, deux camps, un mot)

1. **« Ce soir, ta clé dort dans l'entrée… ou loin de la porte ? »** : meilleure : lecture chez soi, et « entrée » fait peur.
2. « Ta voiture s'ouvre quand tu approches, mains vides : oui… ou non ? » (savoir si on est exposé ; « oui » fait peur).
3. « Ta clé : pochette… ou rien ? »

## Le geste à faire ce soir (réponse au C, « réflexe à emporter »)

« Ce soir, déplace ta clé : loin de la porte, au fond de la maison. Puis teste ta pochette : clé dedans, pochette fermée, main sur la poignée. Si la voiture s'ouvre, jette-la. » [S pour les conseils ; test [O], formulé ci-dessus].

## La réponse à la curiosité (C)

Question de curiosité à fermer : « comment ta voiture sait que ta clé est là ? » → « Elle l'entend. Elle croit qu'une clé qu'elle entend est une clé qui est tout près. Si l'écho du signal est relayé, elle se trompe. » [S].

## L'histoire du système

Les premiers antivols à puce (transpondeur) ont rendu les clés « à code » dans les années 1990 ; l'entrée et le démarrage mains libres sont arrivés sur des voitures de série ensuite [O, ordre de grandeur historique, **non sourcé** : la voix ne chiffre pas de date]. **Le vrai fait daté lu** : l'article académique d'Eurecom (NDSS 2011) a décrit ces relais sur des voitures en conditions réelles (**PDF non lu**, seulement le titre et le sujet vus dans les résultats de recherche). La voix ne cite pas de date.

## Pour l'annonce

- **Phrase (13 mots, dite par le 083 après « Prochain dossier : »)** : « ta voiture qui démarre dans la rue, alors que ta clé dort dans l'entrée. »
- **Un seul fait sûr (dit à la fin du 083)** : « En 2010, huit vols de voiture sur dix se faisaient avec effraction. Aujourd'hui, trois. » [P : France Assureurs, Palmarès 2025, périmètre : voitures et autres véhicules assurés].
- **Demi-phrase de queue** : elle appartient au 083, qui doit retomber sur les premiers mots de **sa** propre accroche (« Tu traverses avec tes écouteurs… ») ; je n'en propose pas.

## Pour le seuil (084)

L'acte 3 montre **le signal de la clé qui traverse le mur et que la voiture croit**, puis ce qui l'arrête (distance qu'on chronomètre, ou une cage qui coupe). Piste : « Si ta voiture s'ouvre sans clé… abonne-toi, la suite te concerne. » (déjà dans le lot). Variante de tournure plus proche du mécanisme : « Si tu veux voir ce qui fait croire ta voiture… abonne-toi, on y arrive. »

## À ne pas dire

- **Limite ferme** : rien sur le matériel des voleurs, ses composants, son prix, où le trouver ; aucune fréquence, puissance, portée exploitable, aucun réglage ni étape de vol ; aucune marque ou modèle de voiture vulnérable (je n'ai pas relevé ceux que citent les sources, volontairement). **Ne pas citer non plus le prix du matériel que donnent certains articles et le communiqué des assureurs.**
- « Ta voiture ne vérifie pas que c'est ta clé » : **faux** ; le code est vérifié. Dire « ne sait pas où elle est ».
- « 7 vols sur 10 sont des relais » : **faux** ; 70 % = vols sans effraction visible (calcul), toutes méthodes confondues.
- « 88 % de vols électroniques » (2021, Coyote) : source privée, périmètre flou.
- « L'ultra large bande rend le vol impossible » : **faux** (attaques de réduction de distance documentées [P : arXiv 2305.09433]) ; « bien plus difficile ».
- « La voiture s'arrête si la clé s'éloigne » : **faux** ; elle prévient (bip, message).
- « La clé s'endort après 30 secondes / après X minutes » : **aucune durée sourcée** ; dépend du modèle.
- « Le papier d'aluminium protège » : inefficace selon l'ADAC ; « mets ta clé au micro-ondes » : risque d'incendie, non recommandé.
- « Toutes les voitures mains libres sont vulnérables » : faux ; UWB et clés endormies existent ; la voix dit « beaucoup ».
- « L'assurance ne paie pas sans effraction » : **dépend du contrat** (MAIF dit le contraire).
- Autres vols (« Kia challenge », prise de diagnostic, brouillage) : **hors sujet**, ne pas mélanger.
- Un cas réel précis (marque, ville, date) : **non lu**, donc pas dit.

## Ce que la voix peut dire (dix phrases)

1. Ta voiture appelle. Ta clé répond.
2. La clé répond sans que tu la touches.
3. Son code change à chaque réponse.
4. Le code n'est pas cassé.
5. Ce que ta voiture ne sait pas, c'est la distance.
6. Si elle entend la clé, elle la croit proche.
7. Certaines clés s'endorment quand elles ne bougent plus.
8. La lumière fait trente centimètres par nanoseconde.
9. Une clé qui chronomètre repère un détour.
10. Loin de la porte. Dans une pochette testée.

## Sources (ce que j'y ai lu)

- [France Assureurs, Palmarès 2025 (page)](https://www.franceassureurs.fr/actualites/argos-et-france-assureurs-devoilent-le-palmares-2025-des-vehicules-voles/) : **[P] lue** : 64 088, −9 %, 14 départements, 80 % → 30 % avec effraction, 40 % retrouvés, périmètre 55 sociétés ≈ 99 %, conseils. Communiqué PDF (franceassureurs.fr, 20260218) et présentation : non lus (PDF illisible).
- [MAIF, mouse jacking](https://www.maif.fr/vehicule-mobilite/guide-assurance-auto/mouse-jacking) : **[P] lue** : principe, protections, assurance du vol électronique.
- [L'argus, vols électroniques : comment se prémunir](https://www.largus.fr/actualite-automobile/vols-electroniques-comment-se-premunir-contre-ce-fleau-10989395.html) : **[S] lue** (juillet 2022) : chiffres Coyote, ADAC aluminium, parades constructeurs.
- [L'argus, seulement 5 % des clés bien protégées](https://www.largus.fr/actualite-automobile/vols-electroniques-seulement-5-des-cles-de-voitures-bien-protegees-10849402.html) : **[S] lue** (15/02/2022) : ADAC 501 voitures, 24 protégées.
- [Que Choisir, enquête (25/06/2020)](https://www.quechoisir.org/enquete-securite-des-voitures-les-voleurs-ont-les-mains-libres-n80511/) : **[S] début seulement** (réservé aux abonnés).
- [arXiv 2305.09433, « Time for Change : How Clocks Break UWB Secure Ranging »](https://ar5iv.labs.arxiv.org/html/2305.09433) : **[P] lue** (début) : temps de vol, résistance aux relais simples, limites.
- [Manuel Polestar 2, « Clé non détectée »](https://www.polestar.com/fr-ca/manual/polestar-2/2021/article/fa944d49544f878fc0a8015137bef973/) : **[P] lue** : message et bip si la clé quitte l'habitacle.
- [Guide auto pratique, mouse jacking 2026](https://guideautopratique.com/categorie/conseils/mouse-jacking-vol-voiture-sans-cle-proteger-2026) : **[S] lue** : protections, test, assurance, « environ 7 sur 10 ».
- [Korben, relay attack](https://korben.info/relay-attack-vol-voiture.html) : **[S] non lue**, résumé de recherche seulement.
- [Presse-Citron, gendarmes et pochette](https://www.presse-citron.net/les-gendarmes-tirent-la-sonnette-dalarme-sur-ces-vols-de-voiture-discrets-cet-accessoire-pour-proteger-vos-cles-est-presque-gratuit/) : **[S] non lue**, snippet.
- [TCS, vol de voitures avec système sans clef](https://www.tcs.ch/mam/Digital-Media/PDF/Booklets/vol-de-voitures-avec-syst-me-sans-clef.pdf) : **non lue** (PDF illisible), snippet seulement : clé immobile désactivée.
- [Eurecom NDSS 2011](https://www.s3.eurecom.fr/docs/ndss11_francillon.pdf) : **non lue** (PDF illisible).
- [SSMSI, Chiffres clés 2025](https://statistiques.interieur.gouv.fr/ssmsi/files/ssmsi/2026-05/SSMSI-Chiffres%20cle%CC%81s%202025.pdf) : **non lu** (PDF illisible) ; page Interstats : erreur 403 ; seule la baisse de 9 % vue en snippet.
- [evkx.net](https://evkx.net/fr/technology/securitysystems/basicaccesstechnology/) : **non lue**, erreur 403. [Roole](https://media.roole.fr/quotidien/au-volant/vols-de-voitures-en-2025-decouvrez-les-modeles-les-plus-cibles-et-les-techniques-les-plus-repandues) : non lue, erreur 429.
- Assurances : Dalloz / L'Essentiel Droit des assurances / Inc-conso / Que Choisir (indemnisation) : **non lus**, snippets seulement.
