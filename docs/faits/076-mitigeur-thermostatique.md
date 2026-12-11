# 076 — Le mitigeur thermostatique : la chasse d'eau tirée, ta douche ne brûle pas

Niveaux : **[P]** source primaire lue · **[S]** secondaire · **[O]** ordre de grandeur. Requêtes utilisées : 19 sur 30.

## Verdict sur l'angle

**À ajuster, il tient.** Le paradoxe vécu (« quelqu'un tire la chasse, ta douche ne change pas ») est vrai et universel. Reste à le rendre dangereux : la chasse seule ne brûle pas, c'est la coupure totale d'eau froide (ou son effondrement) qui brûle.

**Vu et revu ?** Vérification des comptes FR (TikTok, Instagram, Shorts) : le moteur de recherche dont je dispose n'indexe pas les réseaux. Il n'a donné **aucun Short ni Reel** expliquant la cartouche, seulement des guides de magasins et des brevets. **Non prouvé** : à confirmer d'un coup d'œil sur TikTok par Merwan. Aucun compte FR vu ne l'a expliquée.

**Test du spectacle.** Un événement physique lisible sans le son : le jet de douche passe de fumant à rouge, pendant que la cire fond dans une coupelle transparente et qu'un tiroir glisse (plan en coupe). Faible tel quel, passable avec un manomètre « froid » qui chute à l'écran et la vapeur.
**Test de l'histoire.** Quelqu'un (un enfant sous la douche), un danger (l'eau froide s'effondre), quelques secondes (5 s pour brûler un adulte à 60 °C), et une raison d'envoyer à un proche (« regarde ton bouton »).
**Angle qui passe les deux :** ouvrir sur la douche d'un enfant au moment où l'eau froide lâche (comparaison à deux cartouches : classique, qui monte à 60 °C, contre thermostatique, qui coupe), ce qui fait de la **coupure d'eau froide** le climax, pas la chasse.

## La scène

Pas de cas réel daté et sourcé trouvé. **Scénario typique [S]** : en usage simultané (chasse WC, lavabo), la pression d'eau froide « peut chuter brutalement » et la température de sortie monte (Aubade). À montrer : une douche, un tuyau d'eau froide partagé avec le réservoir de chasse, un manomètre, une vapeur qui monte, un thermomètre à l'écran (38 °C, puis 60 °C pour la version classique). L'image reconstitue : aucune source ne chiffre la chute de pression d'une chasse.

## Le système qui sauve

La **cartouche thermostatique** : un cylindre de laiton dans le corps du mitigeur, avec un élément thermostatique qui mesure l'eau mélangée et dose lui-même chaud et froid. Elle est dans tous les mitigeurs thermostatiques de douche (le bouton gradué en °C). Prix d'un mitigeur : 40 à 80 € en moyenne [S, Mesdépanneurs/ManoMano]. Deux technologies : **cire** (la plus courante) et **bilame** (le Watts ULTRAMIX TX94 collectif est piloté par un bilame [P, fiche Watts, lue]).

## Le mécanisme ouvert

Pièces (mots de professionnels) :
1. **Coupelle** (élément thermostatique) en laiton, remplie de **cire** chargée de **poudre de cuivre** (la cire conduit la chaleur environ 1000 fois moins bien que le cuivre, d'où la poudre) [P, brevet EP1875073].
2. **Membrane** (diaphragme) souple qui ferme la coupelle, et **plot élastomère** [P, brevet].
3. **Piston** qui sort quand la cire gonfle ; sa course dépend du volume de cire donc de la température [P, brevet]. Course typique de 1,5 à 16 mm selon les éléments (tous usages) [S, Wikipedia].
4. **Tiroir** (ou **navette**) qui glisse entre deux **sièges** : il ouvre l'arrivée chaude en fermant la froide, et inversement [P, brevets EP0936524 et notice citée].
5. **Ressort de rappel** : repousse le piston quand la cire refroidit et se contracte [S, Wikipedia].
6. **Butée de sécurité** (bouton à 38 °C) : arrêt préréglé qu'on dépasse en appuyant volontairement [S, Aubade].
7. **Filtres** et **clapets anti-retour** sur les entrées, accessibles sur la cartouche [P, fiche Watts].
8. **Manette de réglage** qui déplace la position de départ de l'élément (la consigne).

Ordre des événements : l'eau chaude et l'eau froide arrivent, le tiroir les dose, **l'eau mélangée baigne la coupelle** (c'est la sortie qu'on mesure, pas l'arrivée). Si l'eau mélangée monte → la cire chauffe, se dilate, le piston pousse le tiroir qui **ferme le chaud et ouvre le froid** ; si elle descend, c'est l'inverse [S, info.fr, Aubade ; P, brevets].
**Si l'eau froide est coupée net** : le mélange monte, la cire pousse le tiroir en fin de course et le chaud est fermé [inférence logique du principe ; P-constructeur : « l'eau mitigée est coupée instantanément » (Watts TX94, sous condition d'un écart chaud/mitigé de plus de 10 °C)].

**Délais**
- Fabricant Watts : correction « en moins de 2 secondes » [S, fiche Watts via recherche, non lue en PDF complet pour ce point]. Aubade et info.fr : 0,3 s, chiffre commercial **non sourcé** [O, à ne pas dire en chiffre exact].
- La spécification britannique D08 (essai type, lue) tolère sous la douche un pic de **+5 K pendant 2,5 s au plus**, **+10 K pendant 0,25 s** ; la durée autorisée diminue quand le pic grandit [P, NHS HTM 04-01 D08, tableau 10 ; la colonne « douche » est partagée avec bidet et lavabo dans l'extraction, à revérifier si on le cite].
- Essai de coupure d'eau froide : l'eau froide est isolée **instantanément** et reste coupée **15 min ± 30 s** ; l'eau finale doit rester à ≤ 2 K de la consigne à la reprise [P, D08 §7.9].
- Essai de pression : D08 admet à 2 bar de froid un écart de +2 / −6 K pour une douche (HP) [P, D08, tableau 12].

**Pourquoi ça marche** (beat `principe`) : la cire, en fondant, **gonfle environ 10 à 20 fois plus que les fluides courants** [P, brevet EP1875073 : « wax expands roughly 10 to 20 times more than common fluids »] ; ce gonflement pousse un piston de quelques millimètres, qui déplace le tiroir : la température de l'eau commande elle-même le robinet.

## Chiffres

| Chiffre | Source | Niveau |
| --- | --- | --- |
| 49 °C : environ 10 min pour une brûlure du 2ᵉ degré (adulte) | INSPQ citant Moritz & Henriques 1947 | [P] page lue |
| 60 °C : enfant brûlé en 1 s, adulte en 5 s | INSPQ citant Feldman 1983 | [P] page lue |
| 70 °C : 1 s | INSPQ | [P] |
| sous 44 °C : pas de risque pour un adulte sain | INSPQ | [P] |
| La peau d'un enfant brûle 4 fois plus vite | INSPQ ; Santé Canada (« quatre fois ») | [P] |
| Réflexe de retrait absent avant 5-6 ans | La Revue du praticien (via résultat de recherche, page non lue) | [S] |
| Québec : 49 °C max aux douches depuis le 1/07/2008 | INSPQ | [P] |
| France : 50 °C max d'eau chaude aux points de puisage des pièces de toilette ; 60 °C autres pièces ; cuisines/buanderies jusqu'à 90 °C avec signalisation (arrêté du 30/11/2005) | fiches ARS (résultats de recherche) ; Légifrance non lu (403) | [S] |
| Butée 38 °C, bouton à presser pour dépasser | Aubade | [S] |
| Pression d'écart max entre entrées : 1 bar (TX94) ; service conseillé 2-4 bar | fiche Watts TX94 lue | [P] |
| Course du piston 1,5-16 mm | Wikipedia | [S] |

## Ce qui retourne une idée reçue

1. **« Le thermostatique règle la température de l'eau chaude. »** Faux : il ne regarde pas l'arrivée, il mesure **l'eau déjà mélangée**, et c'est elle qui commande le tiroir. [P brevets]
2. **« La chasse d'eau est le danger. »** C'est l'inverse : c'est le cas qui change tout pour un mitigeur à une manette (la pression froide chute, le chaud domine) et que le thermostatique corrige [S]. Le vrai danger est la **coupure totale** du froid.
3. **« C'est de l'électronique. »** Non : un bloc de cire et un ressort, sans pile ni capteur. [P brevet] (le film le dit : aucune électronique dans la cartouche).

## La question du commentaire (fermée, deux camps)

- « Sur ta douche, tu lis une température en °C… ou juste du rouge et du bleu ? »
- « Quelqu'un tire la chasse pendant ta douche : tu sursautes… ou rien ? »
- « Ton bouton de butée à 38 °C : tu l'as déjà pressé… » (à éviter : passé). Préférer : « Ta manette a un petit bouton sur 38 °C… oui ou non ? »

**Réflexe à emporter (une phrase)** : « Ce soir, tourne ta manette de température d'un bout à l'autre : si elle accroche, c'est du calcaire dans la cartouche. » [S, Aubade : tourner les poignées chaque semaine, vinaigre blanc chaque mois, trempage 8 h minimum en eau dure.] Variante : « Cherche le bouton sur 38 °C : tu dois l'enfoncer pour aller plus chaud. » [S]

## L'histoire du système

L'élément thermostatique à cire est inventé en **1934 par Sergius Vernet** (brevet américain 2 115 501, déposé en 1934, délivré en 1938), d'abord pour les thermostats de moteur [S, Wikipedia ; d'autres sources donnent 1935-1936]. Son usage en plomberie est bien plus tardif (**Suède 1970, Suisse 1971**) [S, Wikipedia]. Brevets de cartouches actuelles : EP1875073, EP0936524, EP0566433.

## Pour l'annonce

Après « Abonne-toi : » (17 mots) : **Prochain dossier : la cire cachée dans ta douche, qui ferme l'eau chaude quand on tire la chasse.**
Fait sûr pour la fin du 075 (≈ 10 mots) : **Dans ta douche, une cire qui fond ferme l'eau chaude.** (vrai pour la cartouche à cire ; le bilame existe aussi, d'où « une cire » et non « la cire »).

## À ne pas dire

- « Réaction en 0,3 seconde » : chiffre commercial sans norme. Dire « en une seconde ou deux » [O].
- « 50 °C pendant 5 minutes » (circule) : introuvable à la source. Le repère sourcé est **49 °C, environ 10 minutes**.
- « Cuisines : 60 °C max » : faux, 90 °C avec signalisation (arrêté 2005).
- « Le thermostatique protège même sans eau froide ? Toujours » : la coupure suppose un écart d'au moins 10 °C entre l'eau chaude et l'eau mitigée (Watts) ; ne pas promettre.
- Ne pas dire que « tous » les mitigeurs sont à cire (le bilame existe). Ne pas dire « sans pile » pour un mitigeur à écran.
- « Chaud à gauche, froid à droite » : convention indiquée par fabricants, non sourcée par une norme ; ne pas en faire un fait.
- NF EN 1111 : **texte non lu** (payant). On peut dire « une norme européenne existe » (EN 1111 ; EN 1287 pour la basse pression), pas ses seuils. L'édition 2026 remplace celle de 2017 (AFNOR/BSI, d'après résultats de recherche). Aucun seuil de la norme EN n'est cité ici : les seuils chiffrés viennent de la spécification britannique D08 (autre texte).

## Ce que la voix peut dire

1. Quelqu'un tire la chasse. Ta douche ne change pas.
2. À 60 degrés, un enfant se brûle en une seconde.
3. Un adulte, en cinq secondes.
4. Dedans, il y a un bloc de cire.
5. La cire gonfle quand elle chauffe.
6. Elle gonfle dix à vingt fois plus qu'un liquide.
7. Elle pousse un piston de quelques millimètres.
8. Le piston déplace un tiroir : plus de froid, moins de chaud.
9. Il ne mesure pas l'eau chaude. Il mesure ton eau.
10. Il n'y a ni pile ni capteur. Juste de la cire et un ressort.

## Sources

- [Brevet EP1875073B1, élément thermostatique à cire](https://patents.google.com/patent/EP1875073B1/en) — lu : coupelle, cire + cuivre, membrane, piston, 10-20× les fluides ; pas de tiroir ni de sécurité froide. [P]
- [info.fr, Comment fonctionne un mitigeur thermostatique](https://info.fr/comment-fonctionne-un-mitigeur-thermostatique/) — vu via recherche : cire + cuivre, 0,3 s, < 3 s coupure ; page non ouverte. [S]
- [Aubade, thermostatique vs mitigeur](https://www.espace-aubade.fr/blog/salle-de-bains/robinetterie-thermostatique-vs-mitigeur-economie-securite.html) — lue : chasse WC, 0,3 s, butée 38 °C, coupure du chaud, entretien calcaire. [S]
- [Fiche Watts ULTRAMIX TX94](https://www.watts.eu/dfsmedia/0533DBBA-1771-4B1A-B581-AB07A4CBB521/640630-source/638889537980000000/Fiche%20Technique%20ULTRAMIX%20TX94.pdf) — lue (pdftotext) : bilame, coupure instantanée si froid coupé (écart > 10 °C), 1 bar d'écart max, filtres et clapets. [P constructeur]
- [Watts, notices (récupération < 2 s)](https://dam.watts.com/AssetLink/637106.pdf) — non lue (fichier trop lourd) ; chiffre « moins de 2 s » vu dans l'extrait de recherche. [S]
- [NHS HTM 04-01 supplément D08](https://www.england.nhs.uk/wp-content/uploads/2021/05/Health_tech_memo_0401_supp_D08.pdf) — lu : essai de coupure d'eau froide, tableaux 10, 11, 12 (spécification britannique TMV3, pas la norme EN). [P]
- [INSPQ, brûlures par l'eau chaude domestique](https://www.inspq.qc.ca/securite-prevention-de-la-violence-et-des-traumatismes/prevention-des-traumatismes-non-intentionnels/dossiers/brulures-causees-par-l-eau-chaude-domestique) — lue : 49 °C, 60 °C, 70 °C, enfant 4×, Québec 49 °C. [P]
- [Santé Canada, température de l'eau](https://www.canada.ca/fr/sante-publique/services/temperature-eau-brulures-et-echaudures.html) — lue : mitigeurs à 49 °C, enfant 4× plus vite, pas de tableau. [P]
- [Wikipedia, Wax thermostatic element](https://en.wikipedia.org/wiki/Wax_thermostatic_element) — lue : Vernet 1934, brevet US 2 115 501, course 1,5-16 mm, ressort de rappel. [S]
- [AFNOR NF EN 1111](https://www.boutique.afnor.org/en-gb/standard/nf-en-1111/sanitary-tapware-thermostatic-mixing-valves-pn-10-general-technical-specifi/fa029806/397) et [NF EN 1287](https://www.boutique.afnor.org/fr-fr/norme/nf-en-1287-/robinetterie-sanitaire-mitigeurs-thermostatiques-basse-pression-specificati/fa206740/595837) — non lues en texte (payantes) ; seul l'objet connu. [S]
- Arrêté du 30/11/2005 (50 °C / 90 °C) : fiches ARS vues via recherche ; **Légifrance non lu (erreur 403)**. [S]
- Xpair (403), iteh (vide) : non lus.
