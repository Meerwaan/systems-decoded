# 065 — Portique antivol : une lamelle qui chante, un portique qui écoute

Faits réunis le 18/11/2026 (≈ 17 requêtes sur 30). Niveaux : [P] primaire lue · [S] secondaire · [O] ordre de grandeur.

## Verdict sur l'angle

**Tient, à ajuster.** L'angle « tu as payé, et ça sonne » est vrai et universel ; le fait qui fait la différence (la lamelle vibre 58 000 fois par seconde, c'est elle qui « chante » et le portique qui écoute) est sourcé en [P] (brevet). Ajustement : ne pas dire « les étiquettes sont à 58 kHz » comme règle générale (voir « À ne pas dire »), dire « certaines étiquettes ».

- **Se voit : ●●○.** Le portique n'est pas un gros événement physique : mais l'alarme + les voyants + les têtes qui se tournent se lisent sans le son en une seconde, et la vibration de la lamelle aux rayons X est un vrai mouvement dès l'image 1.
- **Test spectacle** : à moitié. L'événement est la lamelle qui oscille (invisible dans la vie, énorme à l'écran) et les bornes qui s'allument ; pas de masse ni de flamme. Ça passe seulement si la première image montre la lamelle vibrante dans le champ.
- **Test histoire** : oui. Quelqu'un d'innocent, un danger social (tout le magasin te regarde), 2 à 3 secondes pour que quelqu'un comprenne, et raison de l'envoyer : « tiens, voilà pourquoi ça m'est arrivé ». Pas de scénario de vol.
- **Vu et revu ?** Peu : la saturation « faible à moyenne » de la fiche tient (je n'ai pas fait de relevé TikTok ; je n'ai trouvé que des pages de fabricants et de conseils). À confirmer côté orchestrateur si possible.
- Cinq règles du plan § 2 : (1) action en une fraction de seconde : alarme, OUI ; (2) événement physique dès l'image 1 : lamelle vibrante, moyen ; (3) mot tapé : « portique antivol », OUI ; (4) scène vivable cette semaine : OUI, plein pic d'achats de Noël, Black Friday le 27/11 ; (5) enjeu en secondes : OUI (le passage entre les bornes).

**Première image proposée** : plan bas entre les deux bornes d'un portique, tu passes, sac à la main, déjà en mouvement. Les bornes se mettent à pulser une onde. Aux rayons X dans le sac, une bandelette de 38 mm vibre, éclairée « veille » vert devant le halo ; au moment où elle entre dans le champ, le voyant des bornes passe au `signal` rouge. (Vibration = mouvement du sujet dès l'image 1.)

## La scène

Aucun cas réel daté trouvé qui apporte quelque chose (cherché : pas de mode opératoire). **Scénario typique sourcé** : tu as payé, la caissière a passé l'article sur le plateau de désactivation (ou a oublié), tu franchis le portique et il sonne. Cause « la plus fréquente » d'après un fournisseur : une étiquette mal ou pas désactivée [S, Hellopro]. Autre cause réaliste : une étiquette d'un autre magasin, « tag pollution » [S, Wikipedia].

À montrer : le passage entre les bornes, le plateau de caisse, la lamelle vibrante en rayons X, la tête des clients qui se tournent. Ne pas montrer : une façon de tromper le portique.

Droit (utile pour la chute ou la réponse, niveau [S]) : un agent peut demander d'ouvrir le sac pour un contrôle visuel ; en cas de refus il doit appeler un officier de police judiciaire, seul habilité à en vérifier le contenu [S, INC]. Une réponse à une question parlementaire dit la même chose (fouille impossible sauf flagrant délit), extrait lu en recherche seulement, pas ouvert.

## Le système qui sauve

Un portique antivol = deux bornes à la sortie qui émettent un champ ; ce sont les étiquettes qui répondent. Trois familles, dont deux vues en France : **AM** (acousto-magnétique, 58 kHz) et **RF** (radiofréquence, 8,2 MHz) ; la famille EM (fil magnétisable, 1980) a presque disparu [S, Futura]. Qui l'a : grande distribution, textile, pharmacie, bricolage, parfumerie.

**Laquelle domine en France ? Non établi.** Aucune source n'a de part de marché. Les fournisseurs disent : RF « très répandue en France, économique, textile, librairie, grande distribution » ; AM recommandée pour pharmacie, parfumerie, bricolage, spiritueux, électronique, supermarché, métal et liquides [S, Hellopro, Companeo]. Je ne peux donc pas dire laquelle l'emporte : le film dit « deux familles ».

## Le mécanisme ouvert

Pièces (étiquette AM, la plus filmable) :
1. **Résonateur** : une bandelette de métal amorphe magnétostrictif (alliage fer-nickel-bore, ex. Fe40Ni38Mo4B18), ≈ 38 mm de long, ≈ 12,7 mm ou 6 mm de large, ≈ 25 µm d'épaisseur ; souvent deux bandes superposées [P, brevets : US7626502 pour l'alliage ; 38 mm / 25 µm / 12,7 mm dans une autre description de brevet (Herzer) vue dans une recherche, non ouverte].
2. **Bande de polarisation** (« biais ») : une bande aimantable qui règle la fréquence de résonance. Exemple de brevet : alliage 49 % nickel-fer, 32 × 7 × 0,05 mm [P, US7626502]. Les anciennes : acier semi-dur FeCrCo, cobalt 7 à 17 % [S, recherche].
3. **Boîtier / cavité** : PVC thermoformé ≈ 0,3 mm d'épaisseur, cavité rectangulaire où les lamelles bougent librement [P, US7626502].
4. **Antenne émettrice** (borne) : envoie des salves de champ à 58 kHz.
5. **Antenne réceptrice** (borne) : écoute juste après la salve.
6. **Électronique de décision** : l'alarme ne part que si le signal a la bonne fréquence et le bon timing [S, Wikipedia] / analyse de la « ring-down » [P, brevet].
7. **Plateau de désactivation** (caisse) : un champ alternatif 50-60 Hz (pic ≈ 12,5 Oe suffit pour un biais doux) démagnétise le biais [P, brevet].

Ordre des événements : (1) la borne émet une salve à 58 kHz ; (2) la lamelle aimantée la reçoit et se met à vibrer par magnétostriction ; (3) la salve s'arrête, la lamelle continue de vibrer un instant, ce qui crée une petite tension dans l'antenne réceptrice ; (4) le portique reconnaît fréquence et timing, l'alarme part [P/S].

À la caisse (AM) : on démagnétise le biais → la fréquence de résonance s'écarte de 58 kHz et le signal chute, l'étiquette ne « répond » plus [P, brevet]. Portée du plateau dans le test du brevet : jusqu'à 24 cm pour un biais doux, 15 cm pour un biais semi-dur [P, un seul banc d'essai, ne pas généraliser].

RF : l'étiquette est un circuit LC accordé sur 8,2 MHz ; le portique balaie autour de la fréquence et cherche un creux ; à la caisse, un champ fort induit une tension au-dessus de la tension de claquage du condensateur, micro court-circuit, l'étiquette est « morte » à jamais [S, Wikipedia, en anglais, article signalé « manque de citations »].

Étiquettes dures (vêtements) : un clou tenu par des billes sous ressort, libéré par un aimant puissant à la caisse [S, Wikipedia]. Je n'ai pas détaillé ni cherché comment l'ouvrir hors caisse.

**Pourquoi ça marche (beat `principe`)** : un métal magnétique rétrécit et s'allonge quand le champ change (magnétostriction). Comme un diapason, la lamelle a une fréquence propre : 58 kHz pour sa taille. Si on la secoue au bon rythme, elle vibre fort, et elle « sonne » encore un instant quand on s'arrête : c'est ce écho que le portique écoute. [P pour 58 kHz et ring-down : brevet US7626502 ; l'analogie du diapason est mienne, pas dans la source.]

## Chiffres

| Chiffre | Source | Niveau |
| --- | --- | --- |
| 58 kHz (AM), ± 200 Hz côté récepteur sur une fiche Sensormatic | brevet US7626502 ; fiche Boitex/Sensormatic citée par un moteur de recherche, non ouverte | [P] pour 58 kHz |
| Résonance entre 50 et 60 kHz selon le champ de polarisation, bande de 38 mm | brevet (Herzer), extrait de recherche, non ouvert | [S] |
| 8,2 MHz (RF) ; plage possible 1,75 à 9,5 MHz | Wikipedia ; Hellopro | [S] |
| Largeur de passage : RF jusqu'à ≈ 1,80 m, AM jusqu'à ≈ 2,50 m | Hellopro | [S] fabricant, [O] |
| Détection ≈ 95 % AM / 85 % RF / 75 % EM | Futura, Hellopro | [S] commercial, à ne pas dire |
| Étiquette AM adhésive ≈ 45 × 10 mm | Hellopro | [S] |
| Portique : durée de vie 8 à 12 ans | Hellopro | [S] |
| Démarque inconnue : entre 1 et 2 % du chiffre d'affaires du commerce en France | JDN (cite des études NRF américaines) | [O] à manier avec précaution |
| 5 à 7 % dans cosmétiques, vins et spiritueux | JDN, sans source ni année | [O] / ne pas dire |
| Vol à l'étalage = 58,5 % de la démarque (France, 2013, 4,4 milliards €) | Economie Matin citant Checkpoint, article du 06/11/2014 | [S] ancien, à ne pas dire en chiffre actuel |
| 82 % de 1 350 commerçants indépendants victimes de vol en 2024 (auto-sélectionné) | Ras le Vol, janv.-mars 2025, via info.fr | [S] échantillon biaisé |
| ≈ 60 % des enquêtés disent que le vol culmine à Noël | Checkpoint 2014 via Economie Matin | [S] ancien |
| Fausses alarmes : étiquette mal désactivée « la plus fréquente » ; métal à ≈ 50 cm, LED, terminaux de paiement | Hellopro | [S], sans pourcentage |

**Chiffres démarque / part des vols : aucune source officielle trouvée.** Le chiffre 290 000 délits de vol à l'étalage 2024 (page fournisseur) est contredit par SSMSI, qui dit ne pas isoler cette catégorie ; JDN dit 65 000 en 2025. **Ne pas utiliser.** Si un chiffre est voulu : « entre 1 et 2 % du chiffre d'affaires, un ordre de grandeur » [O].

## Ce qui retourne une idée reçue (candidates de chute)

1. **« Ce n'est pas le portique qui sonne : c'est l'étiquette qui répond. »** Le portique n'a qu'une antenne qui crie un coup et une qui écoute. [P]
2. **« À la caisse, on ne retire pas l'étiquette de ton sac : on la rend sourde. »** Elle est toujours là, elle ne vibre plus à la bonne fréquence. [P pour l'AM]
3. **« Quand ça sonne, ce n'est pas toi que le portique accuse : c'est une étiquette qui n'a pas été éteinte, parfois celle d'un autre magasin. »** [S]
(Ne pas partir sur l'encre : le 063 la fait deux jours avant.)

## La question du commentaire (fermées, un mot)

- « Le portique sonne : tu t'arrêtes… ou tu continues ? » (de la fiche ; une réponse fait peur)
- « À ta dernière sortie de magasin, tu as regardé si l'étiquette était encore sur ton vêtement… oui ou non ? »
- « Sur un vêtement acheté, l'étiquette dure au col : tu la gardes… ou tu la jettes avant la sortie ? » — attention, à écarter : elle suggère un geste de caisse. Retenue : les deux premières.

## L'histoire du système

Arthur J. Minasy invente l'EAS en 1964, dépose un brevet en 1965 (« Method and Apparatus for Detecting the Unauthorized Movement of Articles »), accordé en 1970 ; il invente aussi les étiquettes à encre en 1986 [S, Wikipedia, deux pages]. Les étiquettes AM actuelles viennent d'alliages amorphes (Herzer, Vacuumschmelze, vers 2003 : référence d'une page, non lue). Je n'ai pas trouvé la date d'arrivée de l'AM chez Sensormatic : ne pas la dire.

## Pour l'annonce

« Prochain dossier : le portique antivol. Dans certaines étiquettes, une lamelle vibre 58 000 fois par seconde. » (16 mots, un fait sûr : [P] brevet pour l'AM ; « certaines » est obligatoire.)

## À ne pas dire

- « Toutes les étiquettes vibrent à 58 000 Hz » : faux, la RF est un circuit à 8,2 MHz.
- « La technologie la plus répandue en France, c'est… » : non établi.
- Les taux de détection 95/85/75 % (marketing), la démarque « 3,5 milliards » (2013, ancien), « 290 000 vols en 2024 », « 5 à 7 % des cosmétiques ».
- « Le portique détecte le vol » : il détecte une étiquette non éteinte ; il ne sait pas si tu as payé.
- « Le vigile peut te fouiller » / « tu n'as aucun droit » : le sujet juridique est nuancé ; ne pas en faire un conseil de loi.
- Tout geste pour ouvrir ou neutraliser une étiquette.
- Les « fausses alarmes viennent de ton téléphone, de tes cartes » : aucune source ne le dit.
- L'encre comme cœur du film (063).

## Ce que la voix peut dire

1. Tu as payé. Tu sors. Le portique sonne.
2. Dans ton sac, une lamelle de métal ne dort jamais.
3. Les bornes ne cherchent pas ton vol. Elles écoutent.
4. Elles envoient un coup à cinquante-huit mille cycles par seconde.
5. Si la lamelle est réglée, elle se met à vibrer.
6. Puis la borne se tait. La lamelle, elle, résonne encore.
7. C'est cet écho que l'antenne attrape.
8. À la caisse, on ne l'enlève pas : on lui coupe sa note.
9. Un champ démagnétise la bande de réglage. La lamelle n'est plus accordée.
10. Si la caisse a oublié, le portique n'a aucun moyen de le savoir.

(Chaque phrase est vraie pour l'AM ; les 4 et 5 sont [P]. « Elle ne dort jamais » : l'étiquette n'est pas alimentée, à reformuler si la phrase est gardée.)

## Sources

- https://patents.google.com/patent/US7626502 — [P] brevet « Anti-theft security marker with soft magnetic bias component » : 58 kHz, ring-down, alliage, dimensions du biais, boîtier, désactivation 50-60 Hz, portées de test.
- https://en.wikipedia.org/wiki/Electronic_article_surveillance — [S] AM/RF, salve puis écoute, RF 8,2 MHz, désactivation RF, « tag pollution », Minasy 1964/65 ; l'article est signalé comme peu sourcé.
- https://en.wikipedia.org/wiki/Ink_tag — [S] flacons de verre, verrou magnétique, 1986.
- https://conseils.hellopro.fr/fausses-alarmes-repetees-faut-il-remplacer-vos-portiques-antivol-5202.html — [S] fournisseur : causes de fausses alarmes.
- https://conseils.hellopro.fr/portique-antivol-rf-ou-am-quel-choix-selon-vos-produits-5198.html — [S] fournisseur : AM/RF, portées, produits ; ne dit pas laquelle domine en France.
- https://conseils.hellopro.fr/comment-fonctionne-une-etiquette-antivol-4586.html — [S] désactivation à la caisse, taille d'une étiquette.
- https://www.futura-sciences.com/tech/questions-reponses/technologie-fonctionne-systeme-antivol-11026/ — [S] trois technologies, démarque, rendements annoncés.
- https://www.inc-conso.fr/content/les-droits-et-obligations-du-consommateur-en-magasin — [S] contrôle visuel du sac, OPJ ; ne parle pas du portique.
- https://www.journaldunet.com/retail/1548525-demarque-inconnue-la-prevention-des-pertes-change-d-echelle-grace-a-la-donnee/ — [S] 1 à 2 %, citant des études américaines ; Ras le Vol.
- https://www.economiematin.fr/?p=35637 — [S] 2014, étude Checkpoint 2013 ; ancien.
- Non lues : lsa-conso.fr (erreur 403) ; la fiche Boitex/Sensormatic (PDF, citée par la fiche candidate, pas ouverte) ; l'ouvrage de Herzer ; la question parlementaire QANR5L12QE39383 (vue en extrait de recherche) ; les pages SSMSI.
