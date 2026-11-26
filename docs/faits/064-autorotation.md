# 064 — Hélicoptère sans moteur : l'air qui monte fait tourner le rotor, et ce qui tue, c'est le levier qu'on tire

Niveaux : **[P]** source primaire lue · **[S]** source secondaire · **[O]** ordre de grandeur seulement. Requêtes web utilisées : ≈ 28 sur 30.

## Verdict sur l'angle

**À ajuster (tient avec deux corrections).** (1) Le « tu as deux secondes » du candidat n'est pas un chiffre vérifiable tel quel : la certification suppose **1 s** de réaction en croisière, les pilotes réels mettent **2 à 3 s** [S]. On dit « une à deux secondes pour baisser une manette », pas « deux secondes avant de mourir ». (2) L'angle neuf n'est pas « il ne tombe pas » (très vu en anglais) mais **le geste contre-intuitif : sur un moteur mort, il faut baisser le collectif, pas le tirer** (tirer = rotor calé, [P] Robinson SN-10). Saturation : moyenne, expliqué surtout en anglais (vidéos de pilotes) ; une explication animée française avec un vrai cas BEA est rare (estimé, non mesuré).

**Test du spectacle : ●●○.** Événement physique : un AS350 en descente au-dessus d'un col alpin, fumée au moteur, rotor qui tourne encore, flèches d'air qui montent dans le disque. Lisible sans le son, mais l'hélico « qui descend en tournant » est moins explosif qu'un impact. **Test de l'histoire : oui** : 4 personnes à bord, 2 000 m, une alerte moteur, quelques minutes, une détonation, puis un atterrissage sans blessé (BEA). Raison d'envoyer le film : « regarde, ça ne tombe pas comme une pierre ». Pas de raison de reprendre l'angle ; la première image doit porter la fumée pour que ce soit un événement en cours.

**Première image proposée :** contre-plongée très basse sous l'hélico, un AS350 qui descend au-dessus d'un col rocheux, fumée noire au moteur, pales encore floues, herbe d'altitude qui se couche sous le rotor, le sol qui monte vers nous. Forme reconnue en un tiers de seconde (hélico + disque rotor), sujet qui bouge dès l'image 1.

## La scène

**Cas réel (BEA2019-0585, rapport publié juin 2021, version en ligne datée 21/11/2023) [P]** : le 26 septembre 2019, vers 18 h 25, un Airbus **AS350 B2** (3A-MLC, Monaco Heli-Loc) vole de Carros (près de Nice) vers Villers-le-Lac. Pilote et **trois passagers** à bord [P, PDF]. En croisière au-dessus des Alpes, le voyant **MOT.LIM** (limaille dans l'huile moteur) s'allume. Le pilote se dirige vers l'altiport de Megève (« quelques minutes », ≈ 10 NM). Environ **trois minutes plus tard**, il entend un bruit suspect, **réduit la puissance jusqu'au ralenti** et débute une **autorotation**. Un témoin voit l'hélico passer en descente, entend une **détonation**, voit de la **fumée** sortir du moteur. À l'arrondi, le pilote sent un à-coup dans les palonniers et un mouvement de lacet ; il se pose en **atterrissage glissé** au **col de Véry (73), ≈ 2 000 m d'altitude**, zone « montagneuse hostile ». L'hélico repose sur ses patins, s'est posé « avec une faible vitesse verticale ». **Conséquences humaines : aucune** (fiche BEA : « None » ; la page BEA n'indique pas le nombre d'occupants, le PDF dit pilote + 3 passagers). Hélicoptère endommagé (poutre de queue, arbre de transmission arrière coupé).

Cause du moteur (à ne dire qu'en une phrase) : **13,5 g de latérite** (poussière rouge de Madagascar, où le moteur avait volé) accumulée dans l'arbre creux du moteur, balourd, roulement arrière du générateur de gaz détruit, limaille [P]. Moteur : 5 995 h.

**Ce qu'on peut montrer** : la scène reconstituée en 3D (pas d'images réelles du col retrouvées ni vérifiées). Les données de vol du BEA (Figure 2, planche de paramètres Helisafe) sont une pièce du dossier mais **non vérifiées en licence** : à ne pas afficher sans contrôle. La physique se montre sur la 3D : le rotor, les flèches d'air qui montent, le levier collectif à gauche du pilote, l'aiguille NR.

**À ne pas faire de cette scène** : le BEA dit que le pilote a tiré le collectif à l'approche du sol et que l'arrondi a provoqué une baisse rapide du régime rotor ; le disque, basculé vers l'arrière par le cyclique, a touché la poutre de queue [P, § 3 Conclusions]. Le BEA « ne vise nullement la détermination de fautes ». On ne dit pas « le pilote a fait une erreur » ; on peut dire « le rotor a touché la queue à l'arrondi ». Un seul cas sans victime est un cas de **réussite avec dégâts**, pas un modèle de geste parfait.

## Le système qui sauve

L'autorotation n'est pas une pièce : c'est un **mode de vol** permis par une pièce, la **roue libre** (freewheeling unit) entre le moteur et le rotor [P FAA HFH ch. 11]. Elle se trouve dans la transmission de **tous les hélicoptères à rotor à moteur** (monoturbine ou piston). Qui l'a : tout hélicoptère certifié, y compris les biturbines ; seuls les monomoteurs ont la courbe H/V à zone interdite basse et rapide (« cette zone n'apparaît pas pour les multimoteurs capables de voler sur un moteur » [P FAA HFH ch. 7]). Le certificateur (FAR/CS 27) exige la détermination de la vitesse de descente minimale en autorotation [P, 14 CFR 27.71].

## Le mécanisme ouvert

Pièces (mot de pro) : 1 **rotor principal** (pales + moyeu) ; 2 **commande de pas collectif** (levier à gauche du pilote : change l'angle de toutes les pales d'un coup) ; 3 **roue libre** (« freewheeling unit » : embrayage à sens unique, cale à rouleaux ou cliquets, entre le moteur et la **boîte de transmission principale** BTP) ; 4 **turbine libre / moteur** (N2) ; 5 **boîte de transmission principale** ; 6 **rotor de queue**, entraîné par la BTP et donc par le rotor principal pendant l'autorotation [P FAA] ; 7 **cyclique** (incline le disque, gère la vitesse) ; 8 **indicateur de double aiguille** (régime moteur / régime rotor : les « aiguilles se séparent » quand la roue libre débraie [P FAA]). Matières et tailles : non vérifiées ; rester sur la forme.

**Ordre des événements (FAA HFH ch. 11) [P]** :
1. Le moteur tombe en panne. La roue libre débraie **dès que le régime moteur passe sous le régime rotor** : le rotor tourne librement.
2. À cet instant, les pales produisent encore de la portance à cause de leur pas. Le pilote **baisse le collectif « immédiatement »** : portance et traînée diminuent, l'hélico descend.
3. En descendant, **de l'air traverse le disque de bas en haut** ; cette poussée suffit à entretenir le régime rotor pendant toute la descente.
4. Le pilote fixe la vitesse au cyclique ; le taux de descente est **minimal vers 50 à 60 kt** (≈ 93 à 111 km/h) selon le type, élevé à vitesse nulle [P FAA].
5. En approche du sol : **arrondi** (cabrer au cyclique), le disque ralentit l'avancement ; vers **3 à 15 ft** (≈ 1 à 5 m) de hauteur du train, on remet l'appareil à plat, puis le pilote **tire le collectif** pour amortir avec l'énergie du rotor [P FAA]. Début de l'arrondi souvent donné vers 50 à 100 ft [S, Wikipedia].

**Ce qui déclenche** : toute chute du régime moteur sous le régime rotor ; mécaniquement, rien à armer. C'est le **pilote** qui doit baisser le collectif. Délai :
- **Certification : on suppose 1 s en croisière, 0,3 s dans les autres phases** ; **les réactions réelles sont de 2 à 3 s** (étude NLR, via AIN, 2014) [S].
- CAA (UK), Paper 99001 : temps de réponse moyens ≈ 1,2 à 1,5 s, 90ᵉ centile ≈ 3,8 s [S, non lu en entier, repris d'un résumé de recherche].
- Tardif = il y a des morts : sur **151 accidents** de monomoteurs après panne moteur dans les 32 États EASA (2000 à 2011), **22** dus à une autorotation lancée trop tard ; avec 2 s de réaction certifiées, NLR estime 18 crashes et 10 morts évités [S, AIN 2014, résumé de recherche ; l'article n'a pas pu être relu en entier].

**Seuils de régime rotor** : le régime propre à chaque type (vert de l'indicateur), non chiffré ici. Repères : à −10 % de régime, −10 % de puissance disponible et l'hélico se met à s'affaisser (si on tire, le régime baisse encore) [P, Robinson SN-10, hélicos légers R22/R44]. Une alarme AS350 « 360 tr/min ou moins » (rapport TSB Canada) [S, non lu, repris d'un résumé] : **ne pas dire sans relecture**. Plage exacte en tr/min : **non vérifiée** (dépend du manuel de vol du type).

**Taux de descente** : typiquement **1 500 à 2 000 ft/min** en autorotation (≈ 7,6 à 10 m/s, ≈ 27 à 36 km/h), plus selon masse et altitude-densité [S, SKYbrary et AOPA, via résumé de recherche ; page SKYbrary non ouverte (erreur 429)]. En ordre de grandeur [O], c'est la vitesse d'un cycliste très rapide qu'il faut ramener à presque zéro en quelques secondes.
**Angle de plané** : ≈ 17 à 20° [S, Wikipedia, citant Cantrell/copters.com] soit environ 3 m parcourus pour 1 m perdu [O] (calcul).

**Courbe de l'homme mort (diagramme hauteur-vitesse, H/V) [P FAA HFH ch. 7]** : zones à éviter sur le diagramme du manuel de vol ; (a) **trop bas et trop lent** : pas assez de vitesse pour entrer en autorotation, trop haut pour tomber à plat ; (b) **bas et rapide** : « le temps de réaction est insuffisant pour arrondir à temps », impact à haute vitesse « probablement mortel ». Plus on monte, plus on a de temps (la pente à droite est douce). Les valeurs en pieds/nœuds sont propres à chaque type et à chaque masse (exemple : figure 7-1 pour un R44 II, non relue en chiffres). **Aucun chiffre générique valable : on ne le dit pas.** On peut dire : « le décollage sûr part d'un vol stationnaire à 2-3 ft puis accélère avant de monter » [P FAA ch. 7].

**Énergie stockée** : « lors d'un atterrissage en autorotation, la seule énergie disponible pour freiner la descente est l'énergie cinétique stockée dans les pales ; des masselottes en bout de pale peuvent l'augmenter beaucoup » [P FAA ch. 11]. Rotor léger (R22/R44) : peu d'inertie, régime qui chute vite à l'arrondi [P FAA ch. 11].

**Pourquoi ça marche (beat `principe`)** : un hélicoptère qui descend reçoit de l'air par le dessous, qui fait tourner le rotor comme le vent fait tourner un moulin ; la portance vient de ce tour, plus du moteur (FAA : « l'écoulement d'air ascendant à travers le disque fournit une poussée suffisante pour maintenir le régime rotor »). Chiffre à retenir : **≈ 1 500 à 2 000 ft/min** [S] ou **1 s** de réaction prévue par la certification contre **2 à 3 s** réelles [S].

La **graine d'érable** : même principe, même mot (autorotation) ; la graine est une seule pale qui tourne et fait un **tourbillon de bord d'attaque** qui augmente sa portance [S, Lentink et al., Science 324 (2009) 1438, résumé lu ; « double la portance » est une phrase de presse non vérifiée, ne pas la dire]. À dire : « Même idée qu'une graine d'érable. » Pas : « même physique ».

## Chiffres

| Fait | Source | Niveau |
| --- | --- | --- |
| BEA2019-0585 : AS350 B2, 26/09/2019, ≈ 18 h 25, col de Véry (73), ≈ 2 000 m ; pilote + 3 passagers ; aucun blessé (fiche BEA), hélico endommagé | bea.aero PDF + page notified-events | P |
| ≈ 3 min entre le virage vers Megève (10 NM) et l'arrêt moteur ; moteur à 5 995 h ; 13,5 g de latérite dans l'arbre creux | BEA2019-0585 | P |
| Baisse du régime rotor dans les 9 s avant le contact : arrondi (données de vol Helisafe) | BEA2019-0585, § 2.3 | P |
| Régime rotor désynchronisé du moteur (N2) = début de l'autorotation ; couple moteur à 0 | BEA2019-0585, § 2.3 | P |
| La roue libre débraie dès que régime moteur < régime rotor | FAA HFH ch. 11 | P |
| Collectif à baisser « immédiatement » ; air ascendant maintient le régime rotor | FAA HFH ch. 11 | P |
| Taux de descente mini vers 50 à 60 kt (≈ 93 à 111 km/h) | FAA HFH ch. 11 | P |
| Seule énergie à l'atterrissage : celle des pales ; masselottes l'augmentent | FAA HFH ch. 11 | P |
| Hauteur de remise à plat : 3 à 15 ft (≈ 1 à 5 m) | FAA HFH ch. 11 | P |
| −10 % de régime = −10 % de puissance ; tirer le collectif = rotor calé presque immédiatement | Robinson SN-10 (copie FAA) | P |
| H/V : zones à éviter, bas-lent et bas-rapide, absentes en multimoteur | FAA HFH ch. 7 | P |
| Certification : 1 s (croisière) / 0,3 s ; réel 2 à 3 s | AIN 2014 sur étude NLR | S |
| 22 accidents sur 151 par autorotation tardive (EASA 2000-2011) ; 18 crashes et 10 morts évitables à 2 s | AIN 2014 | S |
| Taux de descente 1 500 à 2 000 ft/min (≈ 7,6 à 10 m/s) | SKYbrary, AOPA (via recherche) | S |
| Angle de plané ≈ 17 à 20° ; arrondi vers 50 à 100 ft | Wikipedia « Autorotation » | S |

## Ce qui retourne une idée reçue (chute)

1. **« Moteur coupé, il tombe comme une pierre » est faux, et le vrai danger est l'inverse du réflexe : on baisse le levier, on ne le tire pas.** Tirer le collectif pour « rester en l'air » est ce qui cale le rotor (Robinson SN-10 [P] : « presque immédiatement »). Cas de contre-exemple NTSB, accident du 08/09/2017 (Schweizer 269C, Troy Gentry, 2 morts) : tirage du collectif pour étendre le plané, régime rotor sous le seuil [S, Wikipedia citant NTSB ERA17FA312, rapport NTSB non ouvert] ; utilisable seulement après relecture : **à ne pas citer pour l'instant**.
2. **Le moteur n'est pas ce qui fait voler un hélicoptère à la fin : c'est l'air qui monte.** « Ce n'est pas le moteur qui t'a posé. C'est l'air. » (FAA [P])
3. **Le dernier mètre est payé par un volant d'inertie : le rotor.** « La seule énergie qui reste pour te poser, c'est celle qui tourne déjà dans les pales. » (FAA [P])
4. **« Il suffit d'avoir de la hauteur » est faux** : la courbe de l'homme mort montre qu'on peut être trop bas ET trop lent, ou bas ET rapide (FAA ch. 7 [P]).

## La question du commentaire

- « Moteur coupé : tu tires le levier… ou tu le baisses ? » (fermée, deux camps ; une réponse « tire » fait peur ; pas de lecture à domicile, mais le geste se discute)
- « Moteur coupé : l'hélicoptère tombe… ou il plane ? » (la plus simple, reprise du candidat)
- « Le rotor après la panne : il s'arrête… ou il tourne encore ? »

Recommandation : la première (la réponse la plus fréquente sera fausse).

## L'histoire du système

Non sourcée dans cette passe (aucune source lue sur l'inventeur de l'autorotation, ni sur le premier atterrissage en autorotation) : ne rien dire. À chercher si le script a besoin d'une ligne d'histoire : autogire de Juan de la Cierva, années 1920 (de mémoire, **non vérifié**).

## Pour l'annonce

- **Phrase (13 mots)** : « Si le moteur lâche, ton hélico ne tombe pas : il descend en tournant. »
  Variante, 15 mots : « Une graine d'érable pose un hélicoptère, et la seule énergie restante, c'est le rotor. » **À écarter** (la seconde moitié est vraie, la première est une image).
- **Un seul fait sûr (fin du film précédent)** : « Quand le moteur s'arrête, la roue libre débraie le rotor et il continue de tourner. » [P FAA ch. 11]

## À ne pas dire

- « Tu as deux secondes » comme limite fixe : la certification suppose 1 s en croisière ; les pilotes réels mettent 2 à 3 s ; la fenêtre dépend de l'inertie du rotor (R22/R44 critiques). Dire « une à deux secondes pour baisser le levier ».
- « Le rotor s'arrête en une seconde » : pas de source. Il perd du régime ; calage si on tire.
- « Il plane comme un planeur » : l'hélico descend à 1 500 à 2 000 ft/min, ce n'est pas un plané doux [S].
- « Tous les hélicos peuvent le faire » : vrai pour le mode de vol ; **mais la courbe H/V peut rendre la manœuvre impossible** (bas + lent ou bas + rapide) ; non chiffré.
- « La graine d'érable double la portance » : phrase de presse non vérifiée dans l'article.
- « Le pilote a mal fait » (BEA2019-0585) : le BEA ne vise pas les responsabilités ; 4 sans blessure.
- Chiffres du régime rotor en tr/min et la courbe H/V en pieds : propres à chaque type, non vérifiés.
- Les 23 s « d'autorotation » de l'exercice FAA sont un exercice de formation avec remise de puissance, pas un chiffre de panne réelle.
- Cas Telemark 2020 et Troy Gentry : tirés de Wikipedia, rapports non ouverts. Ne pas citer.

## Ce que la voix peut dire

1. Le moteur s'arrête. Le rotor, lui, continue de tourner.
2. Une roue libre débraie le moteur du rotor.
3. Le pilote baisse un levier. Tout de suite.
4. L'air monte à travers le rotor. Il le fait tourner.
5. Comme une graine d'érable.
6. On descend à sept ou dix mètres par seconde.
7. Le dernier mètre, c'est le rotor qui le paie.
8. Tirer le levier, c'est caler le rotor.
9. Sur ce col, à deux mille mètres, il y avait quatre personnes. Personne n'a été blessé.
10. La seule énergie qui reste est celle des pales.

(Phrases 6, 9 : 6 = 1 500 à 2 000 ft/min ≈ 7,6 à 10 m/s [S] ; 9 = BEA.)

## Sources

- BEA, rapport BEA2019-0585, AS350 B2 3A-MLC, col de Véry : https://bea.aero/fileadmin/user_upload/BEA2019-0585.pdf (lu : déroulement, § 2.3 paramètres de vol, § 2.4 examens, § 3 conclusions) ; page https://bea.aero/en/investigation-reports/notified-events/detail/accident-to-the-airbus-as350-registered-3a-mlc-on-26-09-2019-at-the-col-de-very/ (lu via résumé : aucun blessé, rapport EN daté 21/11/23, nombre d'occupants non indiqué).
- FAA, Helicopter Flying Handbook (FAA-H-8083-21), ch. 11 « Helicopter Emergencies » et ch. 7 « Helicopter Performance » : https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/helicopter_flying_handbook/hfh_ch11.pdf / hfh_ch07.pdf (lus en entier pour les passages cités ; domaine public).
- Robinson Helicopter, Safety Notice SN-10 (copie FAA) : https://www.faa.gov/sites/faa.gov/files/2023-06/Sn-10.pdf (lu).
- AIN, « EASA mulls increasing minimum available time for engine failure response » : https://backend.ainonline.com/aviation-news/business-aviation/2014-03-02/easa-mulls-increasing-minimum-available-time-engine (non relu en entier : le contenu récupéré ne contenait que le titre ; chiffres repris du résumé de recherche).
- CAA UK, Paper 99001 : https://www.caa.co.uk/Documents/Download/10717/3df054f9-55a3-407f-9938-06f5a61e605c/70 (non ouvert).
- 14 CFR 27.71 (eCFR) : lu (détermination de la vitesse de descente minimale en autorotation).
- SKYbrary « Autorotation » : https://skybrary.aero/articles/autorotation (non lue : erreur 429 ; chiffres repris d'un résumé de recherche). AOPA : https://www.aopa.org/news-and-media/all-news/2000/june/flight-training-magazine/the-art-of-autorotation (non ouvert).
- Wikipedia « Autorotation » (version brute lue) : arrondi 50–100 ft, angle 17–20°.
- Lentink et al., Science 324 (2009) 1438 : https://research.rug.nl/en/publications/leading-edge-vortices-elevate-lift-of-autorotating-plant-seeds/ (résumé seul).
- EASA, « Autorotation management and training » : lu, aucun chiffre ; renvoie aux manuels de vol.
- Non retrouvé : valeurs de régime rotor en tr/min (AS350), courbe H/V chiffrée, délai en secondes avant décrochage du rotor, image libre de droits du col de Véry.
