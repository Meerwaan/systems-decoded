# E07 — La machine à capsules : « Ta capsule est fermée. Par où passe l'eau ? »

Éclaté (objet seul, 20-25 s en boucle, voix d'Eric 45-55 mots). 19 requêtes web utilisées.

## Verdict sur l'angle

**Tient, avec un ajustement.** La capsule est fermée des deux côtés : l'énigme est réelle. Mais l'opercule n'est PAS percé par la machine : il se déchire sous la pression contre des reliefs. Le fond (côté entrée) est percé par des lames à la fermeture. Le beat fort est le côté sortie : « la capsule se déchire toute seule ». Sujet vu partout en pub, mais rarement l'intérieur : la mécanique est peu vue. Une capsule cachée dans une machine qu'on a chez soi : spectacle lisible sans le son (capsule qui gonfle puis s'ouvre en pointillé sur les pyramides). Histoire : pas de danger, mais un « tu ne savais pas que ça se déchire ». Pour la couverture, enjeu possible : le bruit / la capsule qui ne coule pas.

## La scène

Scénario typique : tu baisses le levier, un clac, la pompe démarre, le café sort en quelques secondes. Montrable : capsule en coupe (dôme, collerette, café, opercule fin), cage d'injection avec lames au-dessus, plaque à reliefs en dessous, flux d'eau en couleur. Le gonflement de l'opercule contre les reliefs est le plan principal.

## Le système

Machine à café à capsules en aluminium à usage domestique. Chez des millions de foyers. Générique : on dit « machine à capsules » et « capsule en aluminium ».

## Pièces et cotes (modélisation 3D)

Ordre du circuit : **réservoir → débitmètre (capteur Hall, rotor entraîné par le flux) → pompe vibrante (piston, bobine, ressort) → chauffe-eau instantané en ligne (thermobloc, sonde de température) → groupe d'extraction (cage d'injection à lames, capsule, plaque à reliefs) → bec**. Ordre débitmètre/pompe/chauffe-eau : le brevet US8850957 [P] met le débitmètre en amont, avant la pompe, mais précise qu'il peut être après la pompe, avant ou après le chauffe-eau. Montrer : réservoir, pompe, thermobloc, groupe.

- **Capsule** : dôme (fond fermé, côté entrée), paroi tronconique, collerette (rebord), opercule en aluminium. Chambre : hauteur 25 à 30 mm, plus grande largeur 25 à 32 mm [P brevet US8734881, cotes de la chambre, pas de la capsule entière]. Corps et opercule en aluminium, vernis alimentaire à l'intérieur [S Wikipédia via recherche]. Diamètre de collerette ≈ 37 mm et hauteur totale ≈ 28 mm : de mémoire, non retrouvés à la source [O].
- **Opercule (face de sortie)** : aluminium ≈ 30 µm d'épaisseur [P US8734881, décrit « Nespresso prior design »]. Il se déchire contre les reliefs quand la contrainte de rupture est atteinte.
- **Plaque à reliefs** : réseau de 20 à 50 reliefs en saillie, chacun avec un sommet plat de 0,5 à 5 mm² (de préférence 0,8 à 3 mm²) ; pyramides, nervures ou aiguilles possibles [P US8088423, plaque d'ouverture]. Modéliser en pyramides tronquées.
- **Cage d'injection** : une ou plusieurs lames ou aiguilles (nombre exact non trouvé) qui percent le fond ; fentes de 0,2 à 0,8 mm de profondeur côté injection [P US8734881]. Nombre de lames : à ne pas chiffrer [non sourcé].
- **Pompe** : vibrante, 10 à 20 bar de capacité annoncée (« about 10 to 20 atm ») [P US8850957].
- **Chauffe-eau** : thermobloc, conduit chauffant avec entrée et sortie, sonde de température [P US8850957]. Puissance non sourcée.
- **Débitmètre** : capteur à effet Hall, arrête la pompe d'après le volume mesuré [P US8850957, US8479643 via recherche].

## Fonctionnement dans l'ordre

1. Tu poses la capsule, tu fermes le levier : la capsule est tenue dans la cage, les lames d'injection percent le fond (dôme) mécaniquement [P US8734881 : « bottom wall pierced by the blades of the injection cage »]. L'opercule, lui, n'est pas encore ouvert [P US8734881].
2. Le débitmètre compte, la pompe pousse l'eau du réservoir dans le thermobloc [P US8850957].
3. L'eau chauffée entre par les trous des lames dans le café. L'eau remplit la capsule fermée : la pression monte [P US8088423, US8734881].
4. L'opercule, plaqué sur les reliefs de la plaque, se déforme, puis se déchire aux endroits des reliefs une fois la rupture atteinte [P US8734881 ; US8088423 : « pierced or torn open »].
5. Le café sort par ces ouvertures vers le bec, la pompe s'arrête au volume voulu (débitmètre) [P US8479643 via recherche, S].
6. Un brevet ancien décrit qu'à la sortie des aiguilles, la surpression restante s'échappe par les trous [S recherche, brevet non relu] : à ne pas utiliser.

**Pourquoi ça marche (beat `principe`)** : le café est si serré et les ouvertures si petites que l'eau ne passe pas : la pression monte jusqu'à déchirer elle-même le fine feuille d'aluminium contre les reliefs. Seuil de déchirure de conception : au moins 4 bar, de préférence 6, mieux 8 bar [P brevet de capsule, valeur de conception, non mesurée ; trouvé via recherche, page non relue à la source]. C'est une valeur de conception, pas une mesure.

## Chiffres

| Chiffre | Valeur | Niveau |
| --- | --- | --- |
| Reliefs sur la plaque | 20 à 50 | [P] US8088423 |
| Opercule | ≈ 30 µm d'alu | [P] US8734881 |
| Seuil de déchirure (conception) | ≥ 4, préféré 6, mieux 8 bar | [S] recherche sur brevet, page non relue |
| Pression d'extraction pour la capsule alu | « plusieurs bars » avant retombée | [S] recherche |
| Pression max pompe annoncée | 10 à 20 bar (« 19 bar » dit par un fabricant) | [P] US8850957 ; 19 bar [S] manuel de fabricant, recherche |
| Perte de charge du lit de café | 0,5 à 1 bar | [P] US8734881 |
| Température d'eau chauffée | 70 à 100 °C (fourchette brevet) ; ≈ 93 °C cible café d'après SCA | [P] US8088423 ; [S] SCA |
| Temps d'écoulement | revendiqué < 35 s pour 110 g ; cas long 27-45 s | [P] US8088423 (tasse longue, pas espresso) |
| Pompe | 50 à 60 coups par seconde | [S] glossaire pièces détachées |
| Durée de vie pompe | 3 à 7 ans | [S] glossaire |

**Chiffre à retenir (candidat)** : « Une feuille d'alu de 30 microns, plus fine qu'un cheveu, tient plusieurs bars » : 30 µm [P] ; cheveu ≈ 70 µm [O, non vérifié ici]. Ou : « 50 coups de pompe par seconde ».

## Pression : annoncée contre réelle

- **Annoncée** : 15 ou 19 bar, c'est la capacité de la pompe à vide, sans résistance. [S manuel, [P] brevet 10-20 atm]
- **Réelle dans la capsule** : AUCUNE mesure indépendante trouvée. Les brevets donnent des valeurs de conception (déchirure 4 à 8 bar ; un brevet de capsule évoque ≈ 10 à 15 bar pour espresso en insert poreux, autre système) [P US8734881]. Ne pas dire « 19 bar dans ta capsule ».
- La pression ne monte pas à la valeur de la pompe : elle est fixée par la résistance de la capsule (ouvertures, café). C'est la pointe : « la pompe ne choisit pas la pression, c'est la capsule » : cohérent avec les brevets, formulation à rester prudente.

## Températures et durées

- Eau : cible café ≈ 93 °C [S SCA] ; une chaudière réglée à 93 °C peut livrer 88-92 °C [S]. Pas de valeur sourcée pour la machine. Dans la tasse : non trouvée. Durée d'écoulement et volume pour une capsule alu : non sourcés à la source ; ordre de grandeur 20-30 s pour 40 ml [O, blog].

## La pompe vibrante (d'où vient le bruit)

Une bobine (électroaimant) alimentée en courant alternatif tire un piston creux contre un ressort ; le ressort le ramène ; clapet à la pointe. Le piston va et vient à la fréquence du secteur : 50 coups par seconde sur 50 Hz, 60 sur 60 Hz (inférence, une source dit 50-60). Le débit est pulsé. Le bourdonnement vient de ce va-et-vient. [P US8850957 : piston, solénoïde électromagnétique, ressort ; [S] glossaire pour la fréquence ; [S] kaffeemacher]. « Bruit » : le glossaire dit « audible buzz ».

## Ce qui retourne une idée reçue (candidates de chute)

1. **« Personne ne perce le côté café »** : la machine perce le fond, mais l'opercule se déchire tout seul, sous la pression d'eau. [P]
2. **« 19 bar » n'est pas la pression de ta capsule** : c'est ce que la pompe peut faire, pas ce qu'elle fait. [P/S]
3. **La capsule n'est pas un filtre : c'est une petite chambre à pression** (fermée jusqu'à ce que l'eau l'ouvre). [P]

## Ce qui inquiète et le réflexe

- Machine qui fait du bruit mais ne coule pas, ou coule faiblement : très souvent du tartre ; le SAV pointe le manque de détartrage [S forum Darty]. Capsule non percée ou coincée : le constructeur demande de vérifier que la collerette est bien plate avant d'insérer ; ne jamais mettre le doigt dans la machine [S conseils d'utilisation constructeur, via recherche, page 403 non lue]. Le constructeur déconseille le vinaigre (joints) [S, idem].
- Réflexe : regarde la collerette, elle doit être plate. Détartre, sans vinaigre si la notice le dit.

## Question du commentaire (candidates, deux camps, un mot)

1. « Ta pompe : tu l'entends… ou jamais ? »
2. « Ta capsule, après le café : tu la jettes tout de suite… ou tu regardes comment elle est déchirée ? »
3. « Dans ta machine, la capsule se perce par le haut… ou par le bas ? » (la bonne réponse se lit chez soi : tu soulèves le levier, tu regardes la capsule usagée).

## Variantes

- Capsules plastique / dosettes souples (brevet US5840189 : aiguille tubulaire d'entrée, sortie percée par une 2e aiguille : autre architecture, ancienne) ; certains systèmes percent aussi la sortie par des aiguilles (US9902556 : plaque de perçage). Brevet EP1646304 : le fond bombé est percé par des pointes sur la paroi de filtre.
- Phrase vraie pour toutes : « l'eau entre par un trou fait par la machine ». Phrase vraie pour les capsules alu à opercule : « la sortie se déchire sous la pression ». Ne pas généraliser aux capsules à filtre ou à centrifugation (non étudiée).

## L'histoire du système

Capsule alu : brevet de Nestlé dans les années 1970-80 (Eric Favre, inventeur ; source : article WIPO). Détails non relus ici ; [S] pas lu en entier.

## Pour l'annonce

« Prochain dossier : ce qui se passe dans ton sèche-cheveux quand il surchauffe, avant qu'il ne coupe. » (à valider : non sourcé ici, sujet à choisir par l'orchestrateur). Un seul fait sûr pour la fin du film précédent : « une feuille d'aluminium de 30 microns se déchire sous la pression » [P].
Pour le seuil : le moment où l'opercule cède et le café sort.

## À ne pas dire

- « 19 bar dans ta capsule » : c'est la pompe, pas la capsule.
- « La machine perce les deux côtés » : faux pour ce type : le fond est percé, la sortie se déchire.
- « 50 coups par seconde » sans « sur 50 Hz » : 60 en 60 Hz.
- Un diamètre ou une hauteur de capsule non vérifiés ; un nombre de lames ; un temps exact.
- La température dans la tasse : pas sourcée.
- Toute marque dans la voix.
- « Le café sort en X secondes » : pas de source primaire.

## Ce que la voix peut dire (dix phrases)

1. Ta capsule est fermée. Des deux côtés.
2. Alors par où passe l'eau ?
3. Tu baisses le levier : des lames percent le fond.
4. La pompe vibre, cinquante fois par seconde.
5. L'eau chauffe en passant dans un thermobloc.
6. Elle entre dans la capsule, qui reste fermée.
7. La pression monte, la feuille d'alu gonfle.
8. Elle se déchire sur les reliefs de la plaque.
9. Ce n'est pas la machine qui l'ouvre. C'est l'eau.
10. Une feuille de trente microns tient plusieurs bars.

(La 4 dit « cinquante » : vraie sur secteur 50 Hz, c'est le cas en France.)

## Sources

- [US8088423 : méthode de délivrance depuis une capsule](https://patents.google.com/patent/US8088423B2/en) [P] : plaque de 20 à 50 reliefs, sommets de 0,5 à 5 mm², déchirure à pression non chiffrée, eau 70-100 °C, extraction > 11 bar côté injection.
- [US8734881 : capsule à insert filtrant](https://patents.google.com/patent/US8734881B2/en) [P] : chambre 25-30 mm de haut, 25-32 mm de large ; fond percé par les lames de la cage ; opercule alu ≈ 30 µm déchiré contre les reliefs (ancien design) ; perte de charge du lit 0,5-1 bar. (lu sur les 100 000 premiers caractères ; reste non lu)
- [US8850957 : assemblage modulaire d'une machine](https://patents.google.com/patent/US8850957) [P] : ordre débitmètre, pompe, thermobloc, groupe ; pompe vibrante à solénoïde et ressort ; 10 à 20 atm.
- [US9902556](https://patents.google.com/patent/US9902556B2/en) [P] : opercule alu contre plaque de perçage, déchirure à pression « prédéterminée », 1,1 à 20 bar.
- [EP1646304](https://patents.google.com/patent/EP1646304) [P] : pointes de perforation à angle 30-50 °, membrane multicouche, fond bombé percé. (partiellement lu)
- [US5840189](https://patents.google.com/patent/US5840189A/en) [P] : cartouche plastique, deux aiguilles : variante.
- [Glossaire pompe vibrante](https://know.coffeeparts.com.au/glossary/vibration-pump) [S] : 50-60 coups/s, bruit, 3-7 ans.
- [kaffeemacher.ch pompe vibrante](https://kaffeemacher.ch/en/blogs/kaffeewissen/97678465-vibrationspumpe-versus-rotationspumpe) [S, vu en extrait de recherche seulement].
- [Que Choisir](https://www.quechoisir.org/actualite-nespresso-la-guerre-des-capsules-continue-n6609) [S, extrait de recherche] : aiguilles ajoutées à certaines machines en 2013.
- [WIPO Magazine, histoire de la capsule](https://www.wipo.int/fr/web/wipo-magazine/articles/anyone-for-coffee-the-story-behind-the-coffee-capsule-37455) [S, titre seulement, non ouvert].
- [Darty SAV](https://sav.darty.com/thematic/MON-NESPRESSO-U-COULE-FAIBLEMENT-ET-FAIT-DU-BRUIT-/471) [S, extrait] : tartre.
- Conseils d'utilisation constructeur (CS200) : **non lu, erreur 403**, extraits via recherche seulement.
- SCA sur la température : [sca.coffee](https://sca.coffee/sca-news/25/issue-15/how-hot-is-hot-enough-brew-temperature-sensory-profile-and-consumer-acceptance-of-brewed-coffee) [S, extrait de recherche].
- Non trouvé : toute mesure indépendante de la pression dans la capsule ; la valeur 6,4 bar « foil-perforating » vue en extrait de recherche n'a pas été vérifiée à la source.
