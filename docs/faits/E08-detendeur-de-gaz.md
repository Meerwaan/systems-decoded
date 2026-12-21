# E08 — Le détendeur de gaz : entre ta bouteille et ta flamme, une seule pièce

Requêtes web : 27 sur 30. **Non lues** (PDF illisibles par l'outil) : notice Brico Dépôt/Castorama « détendeur de sécurité » (3 PDF), fiche Linde propane, FDS Butagaz butane. Non lues (payantes) : NF EN 16129, NF EN 12864, NF M40-001/002, NF D36-112 (seuls les titres et résumés AFNOR/iTeh vus). Page France Gaz Liquides elle-même : non ouverte, seulement un glossaire qui la cite. YouTube/TikTok : recherche directe impossible depuis ce moteur. Niveaux : **[P]** source primaire lue · **[S]** secondaire · **[O]** ordre de grandeur ou déduction (marquée « déduit »).

**Sécurité, en tête des « à ne pas dire » aussi** : ni ce fichier ni le film n'expliquent comment démonter, régler, contourner ou bricoler un détendeur. Le film montre ce qu'il fait, jamais comment l'ouvrir ou le modifier. Aucune marque dans les phrases.

## Verdict sur l'angle
**Accroche « Sans lui, ta flamme devient un chalumeau » : à ajuster, pas à garder telle quelle.** L'idée est juste (sans lui, la pression est bien trop forte), mais l'image « chalumeau » est **non sourcée** : aucune source trouvée ne décrit la flamme d'un brûleur domestique branché sans détendeur. Pire, c'est approximatif : un désherbeur-chalumeau tourne à 1,5 à 4 bar [S fiches vendeurs], donc *moins* que la bouteille de propane (≈ 6 bar relatif, déduit) mais *bien plus* que 37 mbar. La vérité sourcée est plus forte que l'image : **les chiffres**. Dire le rapport, pas le comportement de la flamme.
- **Spectacle** : oui possible : la membrane qui respire (gonfle/dégonfle) et le clapet qui s'ouvre d'un cheveu sur la coupe, avec un manomètre fictif « bouteille → sortie » qui tombe de 6 bar à 0,037. À rendre lisible dès la 1re seconde (flamme de brûleur qui vacille derrière, pièce en coupe au premier plan).
- **Histoire** : un barbecue/gazinière, un tuyau et un détendeur oubliés depuis des années ; raison d'envoyer : « regarde la date sur ton détendeur ». Passe.
- **Vu et revu ?** Non confirmé : aucune vidéo trouvée avec vues (voir §10). Les schémas de coupe de détendeur de bouteille domestique sont rares même dans les brevets et notices ; un éclaté 3D animé avec les chiffres de pression semble peu courant en français (déduit, non prouvé).

## 1. Pressions

| Quoi | Valeur | Niveau |
| --- | --- | --- |
| Butane dans la bouteille à 15 °C | **≈ 1,7 bar absolu** | [S] glossaire Selectra qui cite France Gaz Liquides |
| Propane dans la bouteille à 15 °C | **≈ 7 bar absolu** | [S] idem |
| Butane / propane « à température ambiante » | ≈ 2 bar / ≈ 8 bar ; **absolu ou relatif non précisé** par la source | [S] Connaissance des énergies (page lue) |
| Butane à 20 °C | 2,081 bar (tension de vapeur) | [S] fiche de données, vue dans un résultat de recherche |
| Propane à 20 °C | « surpression » 7,5 bar ; 3,7 bar à 0 °C | [S] fiche Linde, **non lue** (résumé de recherche) |
| Sortie butane | **28 mbar** | [S] TotalEnergies lu ; fiches vendeurs |
| Sortie propane (13 kg et plus) | **37 mbar** | [S] TotalEnergies lu |
| Rapport sortie propane / butane | 37/28 ≈ **1,3** | calcul |
| Rapport bouteille / sortie, butane | ≈ 0,7 bar relatif / 0,028 ≈ **25 fois** | déduit (1,7 abs − 1,0 atm) |
| Rapport bouteille / sortie, propane | ≈ 6 bar relatif / 0,037 ≈ **160 fois** | déduit (7 abs − 1,0 atm) |

- **Absolu ou relatif.** Les 1,7 et 7 bar sont **absolus** (« bara », glossaire). Les 28 et 37 mbar sont **relatifs** à l'air ambiant (pression d'un manomètre de sortie). Pour comparer : propane ≈ **6 bar de plus que l'air**, butane ≈ **0,7 bar de plus**. Ne jamais dire « sept bars » sans « absolus » ou sans « de plus que l'air ».
- **Température.** La pression suit la température (butane 1,7 bar abs à 15 °C, 2,08 à 20 °C ; propane 7 à 15 °C, 7,5 rel. à 20 °C). **Vers 0 °C la pression du butane devient trop basse pour alimenter un appareil** [S Connaissance des énergies] ; à 1 bar il se liquéfie sous ≈ 0 °C, le propane sous −42 °C [S, même page].
- **Expansion.** 1 litre de butane liquide donne 239 litres de gaz, 1 litre de propane 311 litres (15 °C, 1 bar) [S Connaissance des énergies, lu]. Montrable : « un litre de liquide, trois cents litres de gaz ».
- **Cas particuliers, à ne pas généraliser** :
  - **Propane petites bouteilles (6 à 13 kg) : 28 mbar** (TotalEnergies : 6 à 13 kg → 28 mbar, 13 à 35 kg → 37 mbar [S lu]). Donc « propane = 37 mbar » est vrai pour la 13 kg et plus, pas pour toutes. Selectra le dit aussi mais demande de vérifier.
  - **Détendeurs réglables** (désherbeur, chalumeau) : 0-3 ou 0-4 bar, ou fixe 1,5 / 2,5 / 4 bar [S fiches Bricomarché, Auchan, Champion]. Hors du sujet « domestique 28/37 mbar ».
  - **Deux étages** (installation fixe, citerne) : un détendeur de 2ᵉ détente indique 0,1 à 0,6 bar en entrée [S fiche BANIDES, via résumé] ; non détaillé ici.
  - Un forum évoque 30 mbar pour le butane ; **non retenu** (contredit les fiches). 50 mbar : trouvé seulement dans une description générique, sans source ; **non retenu**.
- **Normes** : les détendeurs vendus en France se déclarent conformes à **NF EN 16129** [S fiches vendeurs] (champ : détendeurs jusqu'à 4 bar de pression de sortie max et 100 kg/h, butane, propane [S AFNOR/iTeh, résumé]). TotalEnergies cite **NF M40-001 (butane, gris)** et **NF M40-002 (propane, rouge)** [S lu]. Le projet de révision 2025 donne 7,5 bar max en entrée pour le butane et 16 bar pour le propane [S iTeh, projet non publié]. La norme elle-même n'a **pas** été lue.

## 2. Le mécanisme (détendeur domestique à un étage)
**Lu à la source** :
- Un brevet décrit la structure d'un détendeur pour installations domestiques butane/propane : « un corps avec entrée et sortie de gaz, un couvercle, une **membrane** serrée entre corps et couvercle, un **ressort de tarage** », avec un point d'appui (pivot) sur lequel la membrane fait **fonction de levier** et vient **obturer directement l'entrée du gaz** [P EP 0 150 143 A2, Clesse-Mandet, déposé le 09/01/1985 ; résumé lu, description complète non lue].
- Un brevet plus ancien (US 2 302 284, régulateur de sécurité) décrit : une **membrane** serrée entre le couvercle et le corps, qui sépare la chambre de pression de sortie d'une **chambre d'évent** à la pression atmosphérique ; un **ressort réglable** qui charge la membrane ; un **clapet** monté sur une tige, qui ouvre ou ferme l'orifice entre entrée et sortie ; un **évent** vers l'extérieur qui amortit les pulsations ; **si la membrane fuit**, le gaz entre dans la chambre d'évent et ne sort que par un petit orifice de sécurité, au débit faible [P Google Patents, lu]. Attention : ce n'est pas un détendeur de bouteille, c'est le même principe.
- **Quand le débit augmente** (brûleur ouvert) : la pression de sortie baisse, la membrane **descend**, ouvre davantage le clapet ; **quand le débit baisse** : la pression de sortie monte, la membrane remonte, le clapet se referme [P brevet US lu, principe général]. « La pression aval agit sur la membrane contre le ressort ; le clapet se stabilise dans une position d'équilibre » [S, résumé de recherche de documents de fabricants].
- **Au repos, sans pression amont**, un ressort de clapet le maintient fermé [S résumé].
- **Usure** : le **ressort et la membrane se raidissent avec le temps et le froid**, ce qui peut bloquer le mécanisme ; TotalEnergies donne le remplacement à ≈ 10 ans ou plus tôt s'ils sont rigides [S lu].
- **Détendeur « de sécurité »** (le plus vendu en France, « déclencheur », bouton à enfoncer pour armer, clip) : interrompt le débit en cas de chute de pression (tuyau arraché) [S fiche vendeur, résumé]. Procédure TotalEnergies : « appuyer sur le bouton pour armer le détendeur, ouvrir la bouteille lentement » [S lu].

**Déduit (non lu à la source)** : ordre des pièces de haut en bas, matières, cotes (voir « Géométrie »). **Pourquoi un trou (l'évent)** : sans lui, la face de la membrane côté ressort resterait dans un volume clos, qui se comprimerait quand la membrane bouge et fausserait la pression ; l'évent laisse cette face à la pression de l'air [P brevet US : chambre d'évent reliée à l'atmosphère ; la phrase en mots simples est mon explication]. À dire avec prudence : « l'air passe par un petit trou ».
**Quand la bouteille se vide** : la pression d'entrée baisse ; le ressort pousse alors le clapet plus ouvert pour tenir la même sortie, jusqu'à ce qu'il ne puisse plus [déduit, non sourcé]. Quand la bouteille est vide ou trop froide, plus rien ne sort (le gaz « ne sort pas » du détendeur, page Selectra « panne », non ouverte).

## 3. L'accroche « chalumeau » : vraie ou exagérée ?
- **Ce qui est sourcé** : le chalumeau à propane à raccord direct sur bouteille 13 kg existe [S Selectra, résultat de recherche] ; les désherbeurs thermiques tournent à 1,5 à 4 bar via un détendeur réglable [S Bricomarché, Auchan, Champion]. Un brûleur de cuisine, lui, est conçu pour 28 ou 37 mbar [S].
- **Ce qui n'est pas sourcé** : la longueur de flamme, le décollement, le risque de fuite ou d'incendie sur un brûleur domestique alimenté à la pression de bouteille. **Aucune source officielle trouvée.** Déduction physique (à ne pas dire telle quelle) : le débit par un petit orifice croît avec la pression ; avec une pression 25 à 160 fois plus forte, le débit est multiplié par plus de 5 (butane) et plus de 10 (propane) en ordre de grandeur (racine carrée, sous réserve de vitesse du son dans l'orifice) [O, déduit].
- **Verdict net** : **exagéré**. « Chalumeau » promet une flamme précise (chalumeau = bien) ; la réalité sans détendeur serait un jet incontrôlé, des fuites aux raccords, des joints non prévus pour cette pression. **Dire les chiffres, pas la flamme.**

**Variantes d'accroche, vraies, courtes, 2ᵉ personne** (aucune marque) :
1. « Ta bouteille de propane pousse à six bars. Ta flamme en attend à peine quatre centièmes. » (6 bar relatif, 0,037 bar ; [S/O déduit] ; vrai pour 13 kg)
2. « Une pièce à dix euros te sépare de six bars de propane. » (prix ≈ 10 à 13 € [S TotalEnergies lu] ; 6 bar déduit de 7 bara FGL)
3. « Ta flamme de gaz reçoit cent fois moins de pression que ta bouteille. » (propane ≈ 160×, butane ≈ 25× ; « plus de vingt fois » vrai des deux)
4. « Tu l'as peut-être branché il y a dix ans. Il a une date, et tu ne l'as jamais lue. » (10 ans [S lu] ; ton enjeu perso)
5. « Dans ta bouteille, le gaz est sous pression. Le détendeur le laisse sortir, et rien de plus. » (plus faible, mais 100 % sûr)
Meilleures : **2** (chiffre + prix, sûr, court) et **4** (personnel, action immédiate, date vérifiable).

## 4. Ce que les gens doivent faire
- **Détendeur : environ 10 ans après la date de fabrication** : « un détendeur se change au plus tard dix ans après sa date de fabrication » [S Selectra, lu ; page sans texte légal pour le détendeur] ; « recommandation de remplacement dans les 10 ans suivant la date de fabrication » (notice fabricant citée dans un résultat de recherche, texte non lu). **C'est une recommandation de fabricant, pas une obligation légale trouvée.** Des sources parlent aussi de 5 à 10 ans (Hellowatt, Selectra) : dire « autour de dix ans », jamais « la loi impose ».
- **Remplacer plus tôt** : rouille, fissures, régulation de la flamme défaillante [S Selectra lu] ; ressort ou membrane rigide [S TotalEnergies lu] ; joint desséché ou fissuré [S Suva lu].
- **Où se lit la date** : sur le **corps du détendeur**, mois et année (notices de détendeur propane, citées dans un résultat de recherche) : gravée, estampée ou sur une étiquette collée, format variable selon le fabricant [S résumé de recherche]. **Pas de format unique confirmé.** Ne pas dire « le chiffre sur le côté ».
- **Tuyau (à distinguer)** : tuyau caoutchouc armé : **10 ans maximum**, non armé : 5 ans ; tuyau métallique inox ondulé : **pas de date limite** [P INERIS (aida.ineris.fr), lu]. Le tube souple de 15 mm est interdit depuis le 1ᵉʳ juillet 2019 ; ne restent que les tubes souples de 6 mm de diamètre intérieur pour relier un appareil à une bouteille butane/propane [P INERIS]. La date limite est marquée sur le tuyau [S EEDF/Engie, extraits de recherche]. Suva (Suisse) : tuyau poreux ou friable à remplacer immédiatement, au plus tard à 10 ans [S résumé de recherche]. **Ne pas** employer « lyre » ni « NF D36-103 » : la D36-103 est pour le gaz naturel, la D36-112 (révision de juillet 2025) est celle du butane/propane [S AFNOR, résultat de recherche].
- **Contrôler une fuite** : eau savonneuse sur les raccords, des bulles signalent une fuite ; **jamais une flamme** ; c'est « le seul test acceptable » [S Selectra lu ; TotalEnergies lu : « pas de bulles = étanche »]. Suva dit « produit moussant » (n'a pas dit « eau savonneuse »).
- **Autres consignes lues** : bouteilles jamais en cave ni sous-sol (gaz plus lourds que l'air) [S Selectra, résultat de recherche] ; fermer la vanne et éloigner la bouteille vide avant de raccorder la nouvelle [S Suva lu] ; aucune source d'inflammation à proximité [S Suva lu] ; longueur maximale du tuyau 2 m [S info.fr, non ouvert, cité en recherche].
- **Obligation ou non** : pas de texte de loi trouvé qui oblige un particulier à changer le détendeur à date fixe. Pour le **tuyau**, la date marquée fait office de limite : à traiter comme une règle d'usage. À ne pas dire : « c'est interdit après dix ans » pour le détendeur.

## 5. Filetage à gauche de l'écrou et clip
**Non sûr, non écrit.** Une fiche Lincoln indique que le raccord du robinet de bouteille de propane **commercial** est à gauche, réservé aux GPL [S, résultat de recherche] ; aucune source n'a confirmé le sens de vissage ni pour les détendeurs domestiques à écrou ni pour les détendeurs « clip-on ». Les détendeurs vendus ont plusieurs raccords (écrou, « Quick-on » Ø 20 ou 27 mm, tétine) [S fiches vendeurs]. **Ne rien dire du sens de rotation.**

## 6. Déjà fait en français ?
**Non établi.** Pas de vidéo YouTube ou TikTok trouvée par ce moteur de recherche, ni de vues. Résultats : seulement brevets, forums, pages de fournisseurs. À vérifier par Merwan directement sur les plateformes (« détendeur butane intérieur », « comment marche un détendeur »).

## 7. La scène
Aucun cas daté sourcé (pas cherché : format objet seul). Scénario type : un barbecue ou une plancha sur bouteille 13 kg, ou une gazinière en caravane / maison de campagne, avec un détendeur déjà là « depuis toujours ». **Montrable** : l'objet seul sur fond noir chaud ; derrière, une flamme de brûleur ; la coupe ; un cadran fictif « 6 bar → 0,037 bar ». Ne montrer ni fuite enflammée, ni quelqu'un qui manipule l'intérieur, ni un test à la flamme.

## 8. Les pièces et ce qui déclenche (résumé pour le script)
Pièces : raccord d'entrée sur la bouteille, **filtre**, **clapet** (+ siège), **membrane**, **ressort de tarage**, **chambre basse pression**, **évent**, **raccord de sortie** (tétine ou écrou). Déclencheur : **le brûleur qui s'ouvre** : la pression de sortie baisse, la membrane descend, le clapet s'ouvre un peu. **Principe** (beat `principe`) : « La pression de ta flamme appuie sur une membrane. Le ressort pousse de l'autre côté. Le clapet tient l'équilibre. » [P brevet US, lu].

## 9. Chiffres
| Chiffre | Valeur | Niveau |
| --- | --- | --- |
| Pression propane en bouteille | ≈ 7 bar absolu à 15 °C (≈ 6 de plus que l'air) | [S] FGL via glossaire |
| Pression butane en bouteille | ≈ 1,7 bar absolu à 15 °C | [S] |
| Sortie butane | 28 mbar | [S] |
| Sortie propane (≥ 13 kg) | 37 mbar | [S] |
| Rapport propane bouteille/sortie | ≈ 160 | [O] déduit |
| Rapport butane | ≈ 25 | [O] déduit |
| Remplacement détendeur | ≈ 10 ans après fabrication | [S] recommandation |
| Prix | ≈ 10 à 13 € | [S] TotalEnergies |
| Tuyau caoutchouc armé / non armé / inox | 10 ans max / 5 ans / sans limite | [P] INERIS |
| 1 L de liquide en gaz | 239 L (butane), 311 L (propane) | [S] Connaissance des énergies |
| Désherbeur-chalumeau | 1,5 à 4 bar | [S] fiches vendeurs |

## 10. Ce qui retourne une idée reçue (chutes candidates)
1. **« Ce n'est pas le détendeur qui "donne" du gaz. C'est lui qui en refuse. »** (il ne fait que fermer jusqu'à ce que la flamme appelle ; [P principe]).
2. **« Le danger n'est pas que ça casse. C'est que ça vieillisse. »** (date, ressort et membrane qui raidissent [S]).
3. **« Le butane de ta bouteille ne marche plus en dessous de zéro. »** : le détendeur n'y peut rien, c'est la bouteille qui n'a plus de pression [S Connaissance des énergies].

## 11. La question du commentaire (fermée, deux camps)
1. « Sur ton détendeur, tu lis une date… ou rien ? » (lecture à faire chez soi ; « rien » fait peur)
2. « Ton tuyau de gaz, il est en caoutchouc ou en métal ? »
3. « Ton détendeur a plus de dix ans… oui ou non ? »

## 12. L'histoire du système
Le brevet Clesse-Mandet (France, priorités 1984) pour un détendeur domestique butane/propane à membrane-levier [P EP 0 150 143] ; un brevet Gurtner SA de 1963 (FR 1 396 336, robinet détendeur pour bouteilles de gaz liquéfié, métadonnées seules lues). Les détendeurs actuels : normes NF M40 et EN 16129. Date d'invention du principe (détendeur à membrane) : non cherchée.

## 13. Pour l'annonce
- **Phrase (12 à 17 mots)** : « Prochain dossier : la petite pièce qui sépare ta bouteille de gaz de ta flamme, et que tu ne regardes jamais. » (24 mots, à raccourcir ; version 17 : « une pièce vissée sur ta bouteille de gaz retient six bars, et tu ne l'as jamais regardée »). Ajuster à l'éclaté (dit après « Prochain dossier : »).
- **Un seul fait sûr** : « Un détendeur se change autour de dix ans après sa date de fabrication. »
- **Pour le seuil** : ce que l'acte 3 montre : « le clapet qui s'ouvre d'un cheveu quand tu allumes la flamme ».

## À ne pas dire
- **Aucun geste** : ni démonter, ni régler, ni ouvrir, ni « bricoler », ni contourner un détendeur ; ni « tu peux le tester à la flamme ». Aucune marque, aucune référence de produit.
- « Sans lui, ta flamme devient un chalumeau » : **non sourcé** ; ne pas décrire la flamme, la longueur, le décollement.
- « Sept bars » sans dire **absolu**. 28 et 37 mbar sont relatifs à l'air.
- « Propane = 37 mbar » pour toutes les bouteilles : les 6 à 13 kg sont en 28 mbar [S TotalEnergies].
- « La loi oblige à changer à 10 ans » : recommandation de fabricant ; la durée du tuyau est la seule limite marquée.
- Confondre durée du **détendeur** et du **tuyau** (10 ans caoutchouc armé, 5 non armé, inox sans limite).
- « NF D36-103 » (gaz naturel) pour le butane/propane ; la norme est la D36-112.
- Sens du filetage de l'écrou : non établi.
- Citer 50 mbar ou 30 mbar : non sourcés.
- Chiffres 25× et 160× : **calculs déduits**, à dire « environ » et seulement si le chiffre de départ est dit absolu/relatif.
- « Le détendeur fait pression » : il **réduit** ; ne pas dire « stabilise le gaz ».

## Phrases que la voix peut dire (12 à 15, courtes)
1. « Dans ta bouteille de propane, le gaz pousse à environ six bars. » [S FGL ≈ 7 bar absolu − 1 ; déduit]
2. « Ta flamme n'en veut que trente-sept millibars. » [S TotalEnergies, bouteilles 13 kg et plus]
3. « Pour le butane, c'est vingt-huit millibars. » [S TotalEnergies]
4. « Entre les deux, une pièce d'une dizaine d'euros. » [S TotalEnergies, 10 à 13 €]
5. « Une membrane souple sent la pression de ta flamme. » [P brevet US]
6. « Un ressort pousse de l'autre côté. » [P brevets]
7. « Un clapet s'ouvre juste assez. » [P brevet US]
8. « Tu ouvres le brûleur, la pression baisse, le clapet s'ouvre. » [P brevet US, principe]
9. « Tu le fermes, la pression remonte, le clapet se ferme. » [P brevet US]
10. « Un petit trou laisse l'air toucher la membrane. » [P brevet US : chambre d'évent à l'atmosphère]
11. « Avec les années, ressort et membrane durcissent. » [S TotalEnergies]
12. « Un détendeur se change autour de dix ans après sa fabrication. » [S Selectra, recommandation]
13. « Pour chercher une fuite : de l'eau savonneuse. Jamais une flamme. » [S Selectra, TotalEnergies]
14. « Un litre de butane liquide donne deux cent trente-neuf litres de gaz. » [S Connaissance des énergies]
15. « Un tuyau métallique n'a pas de date limite. » [P INERIS]

## Géométrie pour la 3D
Aucune cote lue à la source (notices illisibles, brevets sans description complète). **Tout ce qui suit est ordre de grandeur, déduit des photos de produits courants et des brevets.**

| # | Pièce (mot du pro) | Rôle | Cote, matière | Statut |
| --- | --- | --- | --- | --- |
| 1 | **Raccord d'entrée** (sur la bouteille, écrou ou clip) | reçoit la bouteille | Ø « Quick-on » 20 ou 27 mm (fiches vendeurs) ; laiton ou zamak | diamètre [S fiches], matière [O] |
| 2 | **Filtre** | retient les saletés | ≈ 1 cm, treillis | [S] listé parmi les composants d'une fiche ; cote [O] |
| 3 | **Siège + clapet** | ferme ou ouvre le passage | clapet laiton ou à joint souple, ≈ 6 à 8 mm ; **course de l'ordre du millimètre** | [O] ; principe [P brevets] |
| 4 | **Levier ou tige** | transmet le mouvement de la membrane au clapet (le brevet Clesse décrit la membrane comme levier) | tige/levier en laiton, ≈ 2 à 4 cm | principe [P EP 0 150 143] ; cote [O] |
| 5 | **Membrane** | sépare le gaz de sortie de la chambre d'air | disque souple, caoutchouc ou élastomère, **Ø ≈ 5 à 7 cm**, épaisseur ≈ 1 mm ; **c'est elle qui bouge** (monte/descend de quelques mm) | [O] ; fonction [P] |
| 6 | **Ressort de tarage** | pousse la membrane vers le bas | hélice en acier, ≈ 2 à 3 cm | [O] ; fonction [P] |
| 7 | **Chambre basse pression** (sous la membrane) + **chambre d'évent** (au-dessus, côté ressort) | pression de sortie / pression de l'air | quelques cm³ | [O] ; principe [P brevet US] |
| 8 | **Évent** | laisse la face supérieure de la membrane à la pression de l'air | trou ≈ 1 à 2 mm dans le capot | [O] ; fonction [P] |
| 9 | **Raccord de sortie** | vers le tuyau | tétine Ø ≈ 8 à 10 mm (tube de 6 mm intérieur mini ; tube 15 mm interdit, [P INERIS]) | [O] ; règle [P] |
| 10 | **Corps + capot** | enveloppent, serrent la membrane | zamak ou aluminium, + plastique gris ou rouge ; hauteur totale ≈ 8 à 10 cm | [O] ; couleur grise butane/rouge propane [S TotalEnergies] |
| 11 | **Bouton d'armement (détendeur de sécurité)** | réarme la sécurité | plastique, ≈ 2 cm | [S TotalEnergies : « bouton »] |

**Ordre de haut en bas, hauteur de coupe (déduit)** : capot et évent → ressort → membrane → chambre basse pression → tige → clapet et siège → filtre → raccord d'entrée.
**Mouvement** : brûleur ouvert → pression de sortie baisse → membrane **descend** (sens sourcé par le brevet US : membrane qui descend quand le débit monte) → tige pousse le clapet → passage s'ouvre d'un hair (≈ 1 mm) → la pression remonte → équilibre. Brûleur fermé → membrane **monte** → clapet **se ferme**. Bouteille qui se vide : l'entrée baisse, le clapet doit s'ouvrir davantage (déduit). À régler dans l'animation : exagérer la course pour qu'elle se voie ; dire « quelques millimètres » à la voix seulement si on l'a sourcé (non).
**Cote lue, à ne pas inventer** : aucune. Ne jamais montrer comment on ouvre le boîtier.

## Sources
- [P] **INERIS, « Sécurisation des installations intérieures de gaz »** — https://aida.ineris.fr/inspection-icpe/securite-industrielle/installations-interieures-alimentees-gaz-naturel-gpl : durées de vie des tuyaux (10 ans armé, 5 ans non armé, inox sans limite), dates d'interdiction (2015, 2019), tubes de 6 mm. Lue. Aucune pression ni durée de détendeur.
- [P] **Brevet US 2 302 284** (régulateur de pression de sécurité) — https://patents.google.com/patent/US2302284 : membrane, ressort, clapet sur tige, chambre d'évent à l'atmosphère, évent de sécurité. Lue.
- [P] **Brevet EP 0 150 143 A2** (Clesse-Mandet, 1985) — https://data.epo.org/publication-server/rest/v1.2/patents/EP0150143NWA2/document.pdf : résumé lu seulement (corps, couvercle, membrane-levier, ressort de tarage, butane/propane domestique) ; description complète non lue.
- [P] **FR 1 396 336 A (Gurtner, 1963)** — https://patents.google.com/patent/FR1396336A/Direct : métadonnées seules.
- [S] **TotalEnergies, « Détendeur gaz »** — https://www.totalenergies.fr/particuliers/parlons-energie/dossiers-energie/chauffage-et-climatisation/detendeur-pourquoi-est-il-necessaire : ≈ 10 ans, ressort/membrane rigides, 28/37 mbar selon le poids de la bouteille, NF M40-001/002, prix 10 à 13 €, eau savonneuse. Lue.
- [S] **Selectra, « tuyau gaz détendeur date péremption »** — https://selectra.info/energie/actualites/marche/tuyau-gaz-detendeur-date-peremption : 10 ans après fabrication, rouille/fissures, eau savonneuse seul test, jamais une flamme ; aucun texte légal pour le détendeur. Lue.
- [S] **Connaissance des énergies, GPL** — https://www.connaissancedesenergies.org/fiche-pedagogique/gaz-de-petrole-liquefies-gpl : butane ≈ 2 bar, propane ≈ 8 bar (absolu/relatif non précisé), expansion 239 / 311, butane inutilisable vers 0 °C. Lue.
- [S] **Glossaire Selectra citant France Gaz Liquides** — https://selectra.info/energie/propane/bouteilles/lexique : 7 bara propane, 1,7 bara butane à 15 °C. Seulement le résumé de recherche (page non ouverte).
- [S] **Suva, changement de bouteille** — https://www.suva.ch/84016.F : état du tuyau, joint du détendeur, produit moussant, aucune source d'inflammation. Lue.
- [S] **AFNOR / iTeh, NF EN 16129 (version 2013 et projet 2025)** — https://www.boutique.afnor.org/en-gb/standard/nf-en-16129/pressure-regulators-automatic-changeover-devices-having-a-maximum-regulated/fa150826/1372 et https://standards.iteh.ai/catalog/standards/cen/5f2569a1-6381-4d94-a9e7-dc8fc45dc017/pren-16129 : périmètre seulement ; norme non lue.
- [S] **AFNOR NF D36-112 / D36-103** — https://www.boutique.afnor.org/en-gb/standard/nf-d36103/household-economy-reinforced-flexible-rubber-tubing-for-the-external-connec/fa103260/18661 : résumés seulement.
- [S] **Fiches Bricomarché / Auchan / Champion** (désherbeurs 1,5 à 4 bar), **fiches Brico Dépôt / Castorama** (28 et 37 mbar, 10 ans, Quick-on Ø 20/27 mm), **Linde propane** (7,5 bar à 20 °C), **EEDF / Engie** (date marquée sur le tuyau) : vues seulement dans des résumés de recherche, PDF illisibles ou pages non ouvertes.
- [S] **Fiche Lincoln** (filetage à gauche, propane commercial) : résumé de recherche, non ouverte. **Non retenu.**

## Complément de l'orchestrateur (21/12, résumés de recherche, pages non ouvertes) [S]
- **Pourquoi la pression de la bouteille est dangereuse sur un appareil** : régulateur du Queensland (RSHQ) — des appareils prévus pour moins de 14 kPa ; dans un accident mortel, plus de 150 kPa ont fait fuir robinets et joints, puis le gaz s'est enflammé. https://www.rshq.qld.gov.au/safety-notices/petroleum-and-gas/lp-gas-regulator-over-pressure-protection2 — donc le vrai danger est la fuite qui s'enflamme, pas un « chalumeau ».
- **Pression à 15 °C** : fiches Air Liquide et Engie ≈ 6,5 bar, France Gaz Liquides cité par Selectra ≈ 7 bar absolus (≈ 6 de plus que l'air). « Six bars » tient pour le PROPANE seulement. 6 / 0,037 = 162 : « 160 fois moins » (calcul, propane, 15 °C, sortie 37 mbar).
- **Levier** : la chaîne membrane → levier → clapet est le montage courant ; sa géométrie exacte reste reconstituée.
