# 075 — L'étincelle quand on débranche une prise : ta prise n'est pas cassée

Dossier de faits, 12/12/2026. 30 requêtes au plus : ≈ 24 utilisées. Niveaux : **[P]** source primaire lue · **[S]** secondaire · **[O]** ordre de grandeur ou calcul maison.

## 1. Verdict sur l'angle

**Tient, avec un ajustement.** Le mystère est universel (tout le monde l'a vu) et personne ne se l'explique. Le « mais / donc / sauf que » marche : *tu débranches, une étincelle ; mais la prise n'est pas cassée ; donc c'est le courant qui refuse de s'arrêter ; sauf que, quand l'étincelle devient noire ou répétée, c'est la prise qui est morte.*

**Vu et revu en français ?** Non trouvé. La recherche web n'indexe presque pas TikTok, Instagram et Shorts, donc la vérification est **partielle** (voir « Ce qui n'a pas pu être lu »). Trouvés : une vidéo italienne d'électricien sur « pourquoi la prise fait des étincelles » (TikTok @ermessaterra), un Short français sur l'inductance en général (« L'inductance : le composant qui refuse qu'on coupe le courant », youtube.com/shorts/SQ6ShM8VgiE, non ouvert : mur de consentement) et une vidéo « Étincelle de rupture » (youtube.com/watch?v=zObhwkVIuIU, non ouverte). Aucune ne traite *la prise de chez toi*. **À regarder 30 s sur l'appli TikTok avant la voix.**

**Test du spectacle** : oui, à condition de le filmer au bon endroit. Un éclair bleu-blanc de ≈ 10 ms dans le noir, à l'échelle d'un mètre cube de salon, c'est petit. Il faut le montrer *géant et ralenti* : la fiche qui sort de l'alvéole, le dernier pont de métal fondu qui s'étire, un arc qui monte et s'éteint. Lisible sans le son : une fiche qui sort, un éclair, noir. Les rayons X sur la prise font le reste.

**Test de l'histoire** : oui. Quelqu'un (toi, le soir, qui arraches le chargeur ou l'aspirateur), un danger (la fiche chauffe, la prise noircit, et personne ne regarde), quelques secondes (10 ms de l'arc, puis des années d'usure), une raison de l'envoyer à un proche (« regarde si ta prise est noire »).

## 2. La scène

Scénario typique, sourcé : on débranche un appareil resté allumé (aspirateur, chargeur, sèche-cheveux), un petit éclair apparaît entre la fiche et la prise [S Selectra : « il apparaît aussi quand un appareil est débranché en plein fonctionnement »]. Aucun cas daté n'est nécessaire : le spectateur est le cas.

Montrer : la prise murale vue d'en bas, la fiche qui part, le pont de métal fondu entre broche et contact, l'arc en rayons X, la prise saine contre la prise noircie autour des alvéoles.

**Le chrono possible** (reconstitution, à dire « reconstitué », aucune source ne le chronomètre au dixième) : t = 0 la fiche commence à sortir ; les surfaces de contact se réduisent jusqu'à un dernier point [P TE] ; ce point fond ; un pont de métal s'étire ; un arc s'allume si la tension et le courant sont assez forts [P TE] ; à 50 Hz le courant passe par zéro **toutes les 10 ms** [O calcul : 100 passages par seconde] et l'arc s'éteint là, sauf s'il se réamorce [P TE : « s'éteint près de chaque passage par zéro, mais peut se réamorcer »]. Le tout dure donc au plus quelques dizaines de millisecondes [O].

## 3. Le système qui sauve

Ce n'est pas un système qui « sauve » au sens d'un airbag : c'est la **prise de courant 2P+T 16 A** et sa conception de contacts. Elle est faite pour être branchée et débranchée, et même pour couper une charge un nombre limité de fois. La fiche et la prise sont l'endroit de ta maison où ça s'use le plus, et c'est conçu pour (contacts à ressort qui se rattrapent). Tout le monde en a des dizaines. Norme française : **NF C 61-314** (février 2008), prises 6 A et 16 A 250 V, avec la CEI 60884-1 [S entreprises.gouv.fr + fiche Schneider]. La prise est prévue pour **16 A sous 230 V, soit 3 680 W au maximum** pour tout ce qui est derrière [S Selectra].

## 4. Le mécanisme ouvert

Pièces (mots de pro) :
1. **Fiche** 2P+T, deux **broches** de 4 mm (cylindres, laiton le plus souvent) + **contact de terre** (le 4 mm et le 4,8 mm sont en NF C 61-314, **non lus**, à ne pas dire en chiffres).
2. **Alvéoles** (les trous de la plaque) et leur **volet** (obturateur) [P Schneider : « avec volet »].
3. **Contacts / pinces** à ressort, derrière chaque alvéole : elles serrent la broche. Bornes en **laiton CuZn37** [P Schneider, fiche Unica NU505918F].
4. **Bornes à vis ou à connexion rapide** : le câble de l'installation y est serré [P Schneider].
5. **Support en zamak** et **boîtier en polycarbonate chargé fibre de verre, ignifugé** (PC GF10 FR) [P Schneider].
6. **Câble** et **gaine** de l'appareil ; côté appareil, la charge : un **moteur** ou **transfo** (inductive) ou une résistance (bouilloire, grille-pain).

**Ce qui déclenche** : tu écartes la fiche sous charge. Le courant passe par une surface qui rétrécit, **jusqu'à un dernier point** de contact : il chauffe, fond, s'étire en pont, puis s'évapore en ions métalliques ; **si la tension du circuit est assez haute et le courant assez fort, un arc s'allume** [P TE contact-arc-phenomenon : « le pont fondu s'étire puis explose et inonde l'écart d'ions métalliques »].

**Seuils** : un arc ne naît que si le circuit dépasse la tension d'arc du métal (argent fin : 12 V ; or/palladium : 15 V ; cadmium : 10 V) : « sous 12 V, pas d'arc » [P TE]. Le secteur est à 230 V : largement au-dessus. Un courant minimal d'arc existe aussi (≈ 0,4 A pour l'or, 0,38 A [S brevets US], valeur laiton non trouvée : ne pas la dire pour la prise).

**Charge inductive** (moteur, transfo, bobine) : le courant a de l'« inertie » : quand on coupe, la bobine génère une contre-tension **−e = L·di/dt** réinjectée dans le circuit [P TE, notice relais] ; plus on coupe vite, plus la tension monte, ce qui entretient ou amplifie l'arc. **Charge résistive** (bouilloire, grille-pain) : pas d'énergie magnétique à évacuer, l'arc est plus faible, mais il existe tout de même. Les deux produisent une étincelle ; l'inductive est la plus forte.

**Au branchement** : l'étincelle vient d'autre chose, le **courant d'appel**. Un chargeur ou une alimentation à découpage a un **condensateur d'entrée** vide, qui avale un pic de courant à la mise sous tension [S Selectra : « blocs d'alimentation… absorbent un pic de courant à la mise sous tension » ; S Anker : « alimentation électronique à découpage »]. Exemple chiffré : une alim 24 V / 10 A à thermistance CTN a un pic d'appel typique de **29 A** à froid [S, extrait de note technique sur résultat de recherche, non ouverte : niveau O, ne pas dire].

**Pourquoi ça marche (beat `principe`)** : le courant est comme une masse lancée : il ne s'arrête pas sur commande. Quand la fiche s'écarte, il saute le dernier millimètre en entraînant un peu de métal : c'est un arc, un bref canal d'air devenu conducteur. Le **chiffre** : environ **un centième de seconde**, car à 50 Hz le courant s'annule 100 fois par seconde [O calcul] et l'arc s'éteint à l'un de ces zéros.

**Pièges physiques** : 230 V ne « saute pas un millimètre d'air » : il faudrait ≈ 3 000 V pour 1 mm [O, ordre de grandeur courant ; non lu à la source]. Le **minimum de Paschen** est de **327 V à 7,5 µm** [S Wikipedia, Paschen's law] : sous 10 µm seulement. Le **pic du secteur** est 230 × √2 ≈ **325 V** [O calcul]. Donc l'amorçage ne vient pas d'« une tension qui claque l'air », il vient du **pont de métal fondu et vaporisé** [P TE]. Ne pas raconter « 230 V franchit l'air ».

## 5. Chiffres

| Chiffre | Source | Niveau |
| --- | --- | --- |
| 16 A × 230 V = **3 680 W** maximum sur une prise française | Selectra, prise qui chauffe | S |
| 100 opérations de coupure en charge à 1,25 In, 1,1 Un, cos φ 0,6 (capacité coupe-charge minimum) ; **10 000 cycles** de durée de vie électrique à cos φ 0,8 ; isolement 5 MΩ à 500 V, tenue 2 000 V | fiche Schneider Unica NU505918F (PDF lu en local) | P |
| tension d'arc : argent fin 12 V, or/palladium 15 V, cadmium 10 V ; « sous 12 V, pas d'arc » | TE Connectivity, *Contact Arcing Phenomenon*, sept. 2020 | P |
| point de contact à l'établissement jusqu'à ≈ **5 000 K** ; courant d'arc « centaines d'ampères pendant quelques nanosecondes » ; transfert de matière « dix nanosecondes ou plus » | TE, idem | P |
| courant à travers un arc AC : s'éteint près de chaque passage par zéro, peut se réamorcer ; ratings AC bien plus hauts que DC (120 V AC ≈ 28–30 V DC) | TE, idem | P |
| 100 passages par zéro par seconde à 50 Hz ; pic 325 V | calcul | O |
| Paschen : 327 V minimum à 7,5 µm dans l'air | Wikipedia | S |
| ≈ 3 kV/mm pour l'air | usage courant, non lu | O |
| arc : « quelques milliers à plusieurs dizaines de milliers de degrés » | cours/thèse en fr, résumé de recherche | O (ne pas donner de valeur unique) |
| 82,6 % des installations de plus de 15 ans ont au moins une anomalie (Promotelec) ; 64 850 incendies de logement en 2022 (OSE) | Selectra, cités | S, à ne pas utiliser sans ouvrir Promotelec/OSE |
| « 20 à 35 % des incendies d'habitation ont une origine électrique » (ONSE 2025) | Selectra | S, fourchette large : ordre de grandeur |

## 6. Ce qui retourne une idée reçue (chute)

1. **« Une étincelle = prise cassée » : faux.** Petite, brève, sans trace, c'est de la physique ordinaire [S Selectra : « petit, discret, limité à l'instant du branchement » ; S Anker ; S ASUS : « c'est normal »]. Le vrai défaut : une étincelle **à chaque fois**, même appareil éteint, qui noircit [S Selectra].
2. **« C'est la prise qui fait l'étincelle »** : en fait c'est **l'appareil** qui n'a pas fini de consommer : le courant ne s'arrête pas sur commande (inductance) ou se jette dans un condensateur vide (appel de courant).
3. **L'étincelle mange ta prise** : chaque arc fond un peu de métal des contacts, il s'érode et transfère de la matière d'un contact à l'autre [P TE] ; les pinces perdent leur ressort ; le contact se réduit ; l'arc suivant est plus fort [S Selectra, « chaque arc abîme un peu plus le métal »]. La boucle se nourrit elle-même.

## 7. Questions du commentaire (fermées, deux camps, un mot)

- « Ton chargeur : tu le débranches **allumé… ou éteint** ? » (lecture chez soi : l'interrupteur de la prise ou de l'appareil, ou rien.)
- « Autour des trous de ta prise : **propre… ou noir** ? »
- « Ta prise, quand tu débranches : **étincelle… ou rien** ? » (une réponse fait peur : « rien » = rien d'allumé, « tous les soirs » = à vérifier.)

La deuxième est la meilleure : lisible chez soi, une réponse (« noir ») fait peur, et le spectateur va regarder avant de répondre.

## 8. L'histoire du système

Prise 2P+T « française » (broche de terre côté prise) : système CEE 7/5, normalisé en France (NF C 61-314 pour les prises 6 A et 16 A). La mise à jour de février 2008 est la dernière version trouvée. L'origine de l'arc en physique : Humphry Davy, arc entre deux charbons, ~1802-1808 [non vérifié, ne pas dire]. Le condensateur d'extinction pour les contacts (« étincelle de rupture » au programme de PCSI) : cours de classe préparatoire [S cahier-de-prepa.fr, énoncés].

## 9. Pour l'annonce

- **L'objet** : ta prise. **Le mot que les gens cherchent** : « étincelle prise ».
- **La phrase (après « Abonne-toi : »), 16 mots** : « Prochain dossier : l'étincelle qui jaillit de ta prise quand tu débranches. Ta prise n'est pas cassée. »
- **Le fait sûr, dit à la fin du film précédent (074), une demi-phrase** : « une étincelle qui arrache du métal à ta fiche, à chaque fois » [P TE : l'arc érode les contacts et déplace de la matière].

## 10. À ne pas dire

- « 230 V traversent l'air » ou « la tension claque l'air » : à 325 V de pic, il faudrait ≈ 10 µm d'écart ; l'arc naît du **métal fondu**, pas du claquage d'air [P TE].
- « L'arc fait 6 000 °C » : aucune valeur unique n'est sourcée pour cet arc. « 5 000 K » est le **point de contact à la fermeture** [P TE], pas l'arc de rupture.
- « L'étincelle dure 10 ms » comme un fait mesuré : c'est un ordre de grandeur calculé (période / 2).
- « Étincelle bleue = normale, jaune = danger » : seule source, un créateur TikTok. Ne pas dire.
- « C'est de l'électricité statique » : faux, c'est le courant du secteur (la décharge statique est un autre phénomène).
- « La prise est conçue pour ne jamais faire d'étincelle » : faux, elle est testée pour couper en charge (100 opérations, Schneider [P]) précisément parce que ça arrive.
- Les pourcentages d'incendies (20-35 %, 82,6 %, 64 850) : lus seulement dans un article de presse commerciale, non ouverts à la source.
- Une surtension de « 400 kV » : exercice de classe prépa, pas un cas de prise.
- « Le laiton » comme matière certaine de **toutes** les broches : seule la borne est lue en CuZn37 chez Schneider. Dis « du laiton, souvent nickelé » seulement après avoir regardé une fiche (non lu).
- NF C 15-100 n'est pas la norme d'une prise (c'est l'installation) : c'est NF C 61-314 / CEI 60884-1.

## 11. Ce que la voix peut dire

1. Tu débranches. Une étincelle. Ta prise n'est pas cassée.
2. Ce que tu vois, c'est un arc électrique.
3. Le courant ne s'arrête pas sur commande.
4. Il saute le dernier millimètre en emportant du métal.
5. Un moteur, c'est une bobine : elle refuse que le courant s'arrête. [S TE : −e = L·di/dt]
6. Le courant s'annule cent fois par seconde, et l'arc s'éteint là.
7. Chaque arc fond un peu de métal des contacts. [P TE]
8. Au branchement, c'est le condensateur d'entrée du chargeur qui avale un pic de courant. [S Selectra]
9. Petite et brève, l'étincelle est normale. [S Selectra, Anker, ASUS]
10. Noir autour des trous, odeur de plastique chaud, fiche qui tient mal : coupe le disjoncteur. [S Selectra]

## 12. Le réflexe à emporter (point 4 du lot)

**Éteins l'appareil, puis débranche en tirant sur la fiche, jamais sur le câble.** Sources : « éteindre l'appareil avant de le brancher ou de le débrancher, et insérer ou retirer la fiche franchement » [S Selectra, prise étincelle au branchement] ; « Ne pas tirer sur le câble d'alimentation pour débrancher un appareil électrique, mais sur sa fiche » [P INRS, *Électricité : règles élémentaires de sécurité*, ED 6344, lu en local]. Et ce que tu remarqueras ce soir : **le noir autour des alvéoles**, qui dit qu'il faut couper le circuit [S Selectra].

## Ce qui n'a pas pu être lu

- Vidéos TikTok / Instagram / Shorts : le moteur de recherche ne les indexe pas ; deux pages YouTube non lues (mur de consentement / page vide). Le « pas déjà fait en FR » est une absence de preuve, pas une preuve.
- **NF C 61-314 et CEI 60884-1** : textes payants (AFNOR) non lus ; seule la **fiche Schneider** qui les cite est lue. Ne dire aucune valeur de la norme.
- Notes TE sur la protection de contacts (« Relay Contact Protection ») : renvoyées, non lues.
- Fiches Hager / Legrand : trouvées sur la recherche, non ouvertes.
- La page Engie ne donne ni température ni kV.

## Sources

- Selectra, étincelle au branchement : https://selectra.info/energie/actualites/marche/prise-etincelle-au-branchement-normal-ou-danger — lu : étincelle normale si petite, discrète, limitée au branchement ; éteindre avant ; pinces qui perdent leur ressort ; signes d'alerte.
- Selectra, prise qui chauffe ou noircit : https://selectra.info/energie/actualites/marche/prise-qui-chauffe-ou-noircit-que-faire — lu : causes, 3 680 W, signes à couper le disjoncteur.
- TE Connectivity, *Contact Arcing Phenomenon* : https://www.te.com/en/products/relays-and-contactors/electromechanical-relays/intersection/contact-arc-phenomenon.html — lu : formation de l'arc, tensions d'arc, 5 000 K, érosion, AC vs DC. **[P]**
- TE Connectivity, inductance de bobine de relais : https://www.te.com/fr/products/relays-and-contactors/relays/intersection/determining-relay-coil-inductance.html — lu : « −e = L (di/dt) » ; pas de valeur typique. **[P]**
- Fiche Schneider Unica NU505918F : https://www.entrepot-du-bricolage.fr/mediaw/asset/fiche_technique_prise-2-poles-terre-blanc-unica-schneider-electric.pdf — lue (PDF en local) : capacité coupe-charge, 10 000 cycles, CuZn37, zamak, PC GF10 FR, normes citées. **[P]**
- INRS ED 6344 : https://inrs.fr/dam/inrs/CataloguePapier/ED/TI-ED-6344.pdf — lu : tirer sur la fiche, pas sur le câble. **[P]**
- Anker : https://www.anker.com/fr/blogs/chargeur/spark-from-the-charger — lu : alimentation à découpage, normal vs anormal. [S]
- ASUS : https://www.asus.com/fr/support/faq/1043735/ — lu : arcing, « c'est normal » si petit ; corrosion, déformation. [S]
- Engie, arc électrique : https://particuliers.engie.fr/electricite/conseils-electricite/conseils-installation-electrique/arc-electrique — lu : définition, ionisation, incendie ; pas de chiffres. [S]
- Paschen (Wikipedia) : https://en.wikipedia.org/wiki/Paschen%27s_law — extrait de recherche : 327 V à 7,5 µm. [S]
- entreprises.gouv.fr, prises de courant : https://entreprises.gouv.fr/files/directions_services/libre-circulation-marchandises/prises-de-courant-electrique.pdf — extrait : NF C 61-314 (février 2008). [S]
- Exercices de PCSI/PC (étincelle de rupture, condensateur parallèle) : https://cahier-de-prepa.fr/pcsi-perrin-marseille/download?id=2710 — extrait de recherche seulement. [S, non lu]
- TikTok @ermessaterra (électricien italien) : https://www.tiktok.com/@ermessaterra/video/7468029953238371606 — légende lue : éteindre, puis débrancher ; vérifier si étincelles fréquentes. Non français.
