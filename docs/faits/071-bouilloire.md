# 071 — La bouilloire : elle s'éteint pile quand l'eau bout, sans aucun thermomètre

Niveaux : **[P]** source primaire lue · **[S]** secondaire · **[O]** ordre de grandeur. Requêtes web utilisées : 22 sur 30.

## 1. Verdict sur l'angle

**Tient, avec un ajustement.** L'énigme est vraie : aucune sonde ne plonge dans l'eau. La bouilloire sent la **vapeur** qui monte par un conduit et chauffe un disque bilame, qui bascule (le « clac »). Le sujet est très peu vu en « comment ça marche » sur TikTok francophone (je n'ai pas pu le mesurer ; à vérifier par `npm run accroches`). Il est universel et plein d'objets montrables.

- **Spectacle** : passe. Une bouilloire en coupe aux rayons X, de l'eau qui frémit, un jet de vapeur qui file dans un tube et frappe un disque de métal qui se retourne d'un coup. C'est lisible sans le son dès la première seconde : vapeur + tube + disque.
- **Histoire** : passe de justesse, à condition de **ne pas finir sur le seul mécanisme**. Mauvaise nouvelle à retourner : si le couvercle reste ouvert, la vapeur n'arrive plus au disque et la bouilloire **ne s'arrête pas** (guide Philips, cité par la recherche, non lu à la source). C'est la menace de l'acte 3 : la 2ᵉ sécurité, sous la résistance, doit alors couper à sec. Quelqu'un a mal fermé le couvercle, il quitte la pièce, quelques secondes pour que le métal sauve la cuisine, et tu l'envoies à quelqu'un qui laisse toujours le couvercle ouvert.
- Ajustement : l'accroche « elle n'a aucun thermomètre » reste vraie. Dire « elle sent la vapeur », pas « elle mesure 100 °C ».

## 2. La scène

Pas de cas réel daté et sourcé trouvé (je n'ai pas cherché d'incident précis). **Scénario typique** : tu verses l'eau, tu appuies, le couvercle n'est pas calé, tu pars répondre au téléphone. Sans vapeur au disque, rien ne coupe l'ébullition. À montrer : le couvercle entrouvert, la vapeur qui s'échappe par le haut au lieu de descendre dans le conduit, le niveau qui baisse, la résistance qui se dénude, le thermostat de sécurité sous l'élément qui chauffe. Image reconstituée : la voix ne dit pas de durée sans source.

## 3. Le système qui sauve

Deux contrôles distincts, dans le **socle/contrôleur** (le bloc sous la bouilloire, côté prise) : (1) l'arrêt à l'ébullition (thermostat à vapeur, bilame), (2) la protection contre la marche à sec (second bilame réglé bien plus haut, ou fusible thermique). Source : Strix, `strix.com/company.html` [P entreprise] et blog technique cité en recherche [S]. Qui l'a : à peu près toutes les bouilloires modernes. Strix dit que ses contrôles gèrent **environ 1 milliard d'ébullitions par jour dans plus de 100 pays** [P, chiffre de l'entreprise] et que sa part mondiale dépassait **38 % en volume en 2016** [P entreprise].

## 4. Le mécanisme ouvert

Pièces (mots de métier, à vérifier sur l'image) :
1. **Résistance** noyée (inox gainé, cuve en fond), 2 à 3 kW [S : Wikipedia « Electric kettle »].
2. **Cuve / réservoir** et **couvercle** : le couvercle ferme le circuit de vapeur.
3. **Conduit de vapeur** (tube dans ou le long de la poignée) : la vapeur « est canalisée par un passage étroit, souvent dans la poignée » jusqu'au thermostat dans le socle [S : Morphy Richards, lu].
4. **Disque bilame à claquement** (« snap-action », deux métaux collés qui se dilatent différemment) : prétendu, il bascule d'un coup, comme un couvercle de pot qui « pop » [S : Morphy Richards lu ; Ingenia cité par recherche, page non lue : 403].
5. **Poussoir et levier à bascule** : « un bilame au-dessus d'une ouverture qui reçoit la vapeur… agit sur un levier à bascule qui coupe une paire de contacts en série avec la résistance » [S : brevet canadien 1265831 (Strix/Otter), résumé de recherche ; brevet US6914514, lu : un seul disque bilame en U, un poussoir, un levier bistable, vapeur qui traverse le disque puis ressort par un évent bas].
6. **Contacts** (paire de contacts en série avec la résistance) [P : US6914514 lu].
7. **Bilame ou fusible thermique de sécurité** au contact de l'élément ou du fond : coupe la marche à sec [S].
8. **Évent / aération** : après le claquement, de l'air frais revient et ramène le disque [P : US6914514].

Ordre : l'eau chauffe, peu de vapeur avant l'ébullition → à l'ébullition, la vapeur monte, passe par le conduit, chauffe le disque → le disque bascule à environ 95-100 °C (voir plus bas), pousse le levier → les contacts s'ouvrent → plus de courant. Réarmement auto : le disque se réarme en refroidissant, « typiquement 30 °C en dessous de sa température de basculement » [P : US6914514].

**Seuils** : le thermostat à vapeur est réglé **sous 100 °C**, « bien en dessous », pour marcher en altitude [P : Wikipedia « Electric kettle », lu ; blog : environ 95 °C ; vendeur : 100 ± 5 °C]. Retenir : **« un peu sous 100 °C »**. Sécurité marche à sec : **ordre de grandeur 120 à 165 °C** (sources en désaccord : 125–165 °C vendeur ; 130 ± 5 °C ; 120–130 °C explicatif) [O]. Un brevet Otter montre une 2ᵉ barrière : un support en thermoplastique qui s'effondre vers **150-180 °C** et coupe définitivement [P : US4829280, lu].

**Pourquoi ça marche** (beat `principe`) : deux métaux soudés se dilatent de façon différente, donc la lame se tord à une température précise ; et la vapeur est le seul signe fiable de l'ébullition, parce qu'avant 100 °C il y en a très peu, après il y en a un jet (« little steam forms before boiling » [P : Wikipedia]). La bouilloire ne mesure pas l'eau : elle détecte la vapeur qui arrive.

**Durée** : 1 L de 10 à 100 °C demande **≈ 378 kJ** [S : Morphy Richards] ; à 3 kW cela fait ≈ 126 s, calcul [O], sans pertes ni 2 200 W français. Dire « environ deux minutes pour un litre » seulement avec « environ ».

## 5. Chiffres

| Chiffre | Source | Niveau |
| --- | --- | --- |
| K1 de Russell Hobbs, 1955, « premier » kettle qui s'arrête seul ; bilame de vapeur à l'arrière | Wikipedia Russell Hobbs, lu ; chronologie du fabricant | [S] |
| Castletown Thermostats fondée en 1951 par Eric Taylor ; devient Strix en 1982 (page Strix) ou 1981 (Wikipedia John Taylor) | strix.com [P entreprise] | [P] / [S] |
| Strix : 10 millionième contrôle en 1988, 1 milliard en 2009, 2 milliards en 2017, 3,2 milliards à ce jour | strix.com/company.html | [P entreprise] |
| 1979-1999 : plus de 200 millions de contrôles Strix | Wikipedia John Taylor | [S] |
| ≈ 1 milliard d'ébullitions par jour avec un contrôle Strix | strix.com | [P entreprise] |
| 2 à 3 kW, jusqu'à 13 A | Wikipedia Electric kettle | [S] |
| 378 kJ par litre (10 → 100 °C) | Morphy Richards | [S] |
| Thermostat à vapeur ≈ 95-100 °C | Wikipedia + blog + vendeur | [O] |
| Marche à sec 120-165 °C | vendeurs, désaccord | [O] |
| Support Otter s'effondre ≈ 150-180 °C | brevet US4829280 | [P] |
| Réarmement ≈ 30 °C sous le seuil | brevet US6914514 | [P] |

## 6. Ce qui retourne une idée reçue (chute)

1. **« Elle mesure la température. »** Faux : elle sent la **vapeur**. Une bouilloire sans couvercle fermé ne sait plus que l'eau bout. Chute : « Elle ne sait pas que l'eau est chaude. Elle sait que la vapeur est arrivée. » (Wikipedia, Morphy Richards, brevets.)
2. **« Quand elle claque, c'est la sécurité qui joue. »** Le « clac » est le fonctionnement normal : la vraie sécurité est une **autre** pièce, réglée plus haut, qui ne sert qu'en cas de panne (blog, vendeur, brevet US4645910 [P] : « thermostat séparé exigé »).
3. **« Elle s'arrête à 100 °C. »** Elle est réglée **un peu en dessous** pour marcher en altitude [P Wikipedia].

## 7. La question du commentaire (fermée, deux camps, un mot)

- « Chez toi, le couvercle de ta bouilloire se ferme en entendant un clic… ou sans rien sentir ? » (lecture faisable chez soi)
- « Quand tu lances ta bouilloire, tu restes… ou tu pars ? »
- « Ta bouilloire s'arrête avec un clac sec… ou doucement ? » (à valider : faible lien avec la chute)

## 8. L'histoire du système

1955 : Bill Russell et Peter Hobbs sortent le K1, kettle qui coupe seul grâce à un bilame frappé par la vapeur [S]. Otter Controls (Eric Taylor) et sa filiale Castletown Thermostats fabriquent les thermostats ; Castletown devient Strix en 1981-82 sous John Taylor ; R-Series et P-Series (cordless) en 1985-86 [P entreprise]. **Pas de brevet pour le K1 trouvé** ; attribuer l'idée du bilame à vapeur à une seule personne serait faux (la question Taylor / Otter / Russell Hobbs : je n'ai trouvé aucune source qui tranche). Le dire : « une équipe », « un fabricant ».

## 9. Pour l'annonce (070 → 071)

**Phrase** (17 mots, dite après « Abonne-toi : prochain dossier, ») :
« Un milliard d'ébullitions par jour s'arrêtent seules, sans thermomètre. La pièce qui décide tient dans ta main. »
Variante sans risque sur « tient dans ta main » : « Ta bouilloire s'éteint pile quand l'eau bout, et pourtant elle ne contient aucun thermomètre. » (14 mots.)
**Fait sûr** (fin du film précédent, une seule chose) : « En 1955, une bouilloire s'éteint seule pour la première fois. » [S, Russell Hobbs]. Éviter de dire « un milliard » sans « environ » : c'est le chiffre de Strix pour ses contrôles.

## 10. À ne pas dire

- « John Taylor a inventé la bouilloire automatique » : faux. Eric Taylor / Otter / Strix font les **contrôles** ; le K1 est de Russell Hobbs.
- « Le K1 est le premier » : « le premier fabricant à le vendre en kettle automatique » (formulation du fabricant ; une source dit que la Redring Autoboil fut la première bouilloire fiable et jug, sans dire si elle coupait seule). Date K1 : 1955 (un journal irlandais dit 1959, une autre page 1956).
- « Elle coupe à 100 °C pile » ; « 130 °C » comme chiffre de la marche à sec (sources en désaccord).
- « Le fusible thermique tient la bouilloire » : on ne sait pas lequel se trouve dans quelle marque ; le film ne dit « bilame ou fusible ».
- « La norme impose la coupure automatique à l'ébullition » : à ne pas dire. Dans la norme 60335-2-15, le thermostat est **une option** (« kettles incorporating a thermostat », « other kettles ») ; la norme impose le **test à sec** (19.101, à 1,15 fois la puissance) et la protection (version 1995+A1 : coupe-circuit non réarmable par l'utilisateur, ou test 19.103 sur 100 cycles) [S, voir sources].
- « Un couvercle ouvert est dangereux » sans nuance : la 2ᵉ sécurité existe ; le film le dit.
- Pas de cas réel d'incendie sourcé : ne pas en inventer.

## 11. Ce que la voix peut dire

1. Ta bouilloire n'a aucun thermomètre.
2. Elle écoute la vapeur.
3. La vapeur monte dans un petit conduit.
4. Au bout, un disque de métal attend.
5. Deux métaux collés, qui se dilatent différemment.
6. À une température précise, le disque bascule d'un coup.
7. C'est le clac que tu entends.
8. Le courant est coupé.
9. En 1955, Russell Hobbs vend la première bouilloire qui s'éteint seule.
10. Couvercle ouvert, la vapeur n'arrive plus au disque.

(Phrases 3, 4, 6 : « petit conduit », « disque » : [S/P brevets], taille non donnée.)

## 12. Sources

- Strix, histoire et chiffres : https://www.strix.com/company.html (lue : 1951, 1982, chiffres de contrôles, 1 milliard d'ébullitions par jour, 38 % en 2016)
- Wikipedia, Electric kettle : https://en.wikipedia.org/wiki/Electric_kettle (lue : K1 1955, vapeur, bilame, « bien sous 100 °C », 2-3 kW, 13 A)
- Wikipedia, Russell Hobbs : https://en.wikipedia.org/wiki/Russell_Hobbs (lue : K1 conçu en octobre 1955)
- Wikipedia, Peter Hobbs : https://en.wikipedia.org/wiki/Peter_Hobbs_(engineer) (lue : K1 « premier »)
- Wikipedia, John C. Taylor : https://en.wikipedia.org/wiki/John_Taylor_(inventor) (lue : Otter, Castletown, Strix 1981, 200 millions)
- Morphy Richards : https://www.morphyrichards.co.uk/blogs/kettle-guides/how-does-a-kettle-work (lue : conduit dans la poignée, disque, 378 kJ)
- Brevet US6914514 : https://patents.google.com/patent/US6914514 (lue : un disque bilame, poussoir, levier, réarmement 30 °C, refs Otter GB1470364 et Strix R40)
- Brevet US3539774 (1968-1970, Thornton) : https://patents.google.com/patent/US3539774A (lue : bilame sur le côté, vapeur, plongeur)
- Brevet US4829280 (Otter, 1989) : https://patents.google.com/patent/US4829280 (lue sur 100 000 car. : 150-180 °C ; fin non lue)
- Brevet US4645910 : https://patents.google.com/patent/US4645910 (lue : thermostat de sécurité séparé, vapeur par tube)
- Norme IEC 60335-2-15:2012 (extrait gratuit iteh) : https://cdn.standards.iteh.ai/samples/19710/718cc318dbe84f00b94e8e02ba47f471/IEC-60335-2-15-2012.pdf (extrait seulement : essais 11.7.101 « 15 min après 95 °C » pour kettles à thermostat ; 19.101 cité, non lu entier) ; amendement 1995 AMD1 1999 : https://cdn.standards.iteh.ai/samples/2720/7c39f31dcc5c4feaaa25af42345c2302/IEC-60335-2-15-1995-AMD1-1999.pdf (cité par la recherche, non lu à la source) ; **EN 60335-2-15 non lue**, édition 2024 non lue
- **Non lues** : Ingenia (https://www.ingenia.org.uk/articles/how-do-kettles-know-when-to-switch-off, erreur 403 deux fois), brevets canadien 1265831 et EP0872201 (résumés de la recherche seulement), Philips (lid fermé : résumé de recherche), vendeurs chinois (130 ± 5 °C : pages commerciales, jamais citer).
- Le « disque » du dossier Strix actuel (U-series) : non vérifié ; seuls les brevets Kettle Solutions / Otter décrivent un disque.
- Pas de source française primaire (UTE, Que Choisir) trouvée : **EN 60335-2-15 et le chiffre « dry boil » à acheter ou lire à la bibliothèque si on veut citer la norme**.
