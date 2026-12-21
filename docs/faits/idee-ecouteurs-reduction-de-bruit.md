# 083 — Écouteurs à réduction de bruit : ils ne bloquent pas le bruit, ils en fabriquent

Recherche : 30 requêtes (limite atteinte). Niveaux : [P] primaire lue · [S] secondaire · [O] ordre de grandeur. Pages non lues : Légifrance (403), iFixit AirPods Pro 2/3 (non ouvert), Sony (403), RTINGS (corps vide), PubMed (cookies), Apple newsroom (404). Les extraits « Sonos », « Wikipedia », « iFixit AirPods Pro 1 » ont été lus ; le reste vient de résumés de recherche.

## 0. Déjà fait en vidéo courte ?

Non vérifiable à fond : le moteur de recherche n'indexe pas TikTok, Reels ni Shorts. Deux recherches ciblées (« TikTok réduction de bruit onde inverse », « Shorts réduction de bruit active comment ça marche ») ne ramènent que des articles : Sonos, Sony, Jabra, Clubic, Galaxus, Dailygeekshow. Aucune vidéo trouvée, mais l'absence de preuve n'est pas une preuve. Le principe « onde inverse » est un classique de vulgarisation, donc très probablement déjà expliqué en vidéo. L'angle neuf n'est pas le principe, c'est la scène (ce que tu perds en traversant) et l'éclaté. **Merwan doit chercher « réduction de bruit » sur TikTok avant de valider.** Pas de remplaçant proposé : on ne peut pas dire « vu et revu » sur preuve.

## Verdict sur l'angle

**À ajuster.** Le sujet a l'enjeu (traverser sans entendre) et le mot cherché. Le klaxon « tu n'entends rien » ne tient pas tel quel (section 2) ; la scène qui tient est « le grondement qui t'annonce le bus disparaît ». La chute « ils fabriquent le bruit » est vraie pour la partie active, mais l'embout bloque aussi, passivement : à formuler « ce qui coupe les graves, c'est un bruit fabriqué ».

- **Spectacle** : un bus qui arrive sur toi, son grondement qui se vide pendant que l'onde inverse s'allume ; lisible sans le son si on voit l'onde et sa jumelle opposée s'écraser en ligne plate, d'un bus en plein mouvement. Passe.
- **Histoire** : quelqu'un traverse, un danger, quelques secondes, et on l'envoie à un proche qui garde ses écouteurs dans la rue. Passe.

## 1. La scène (point 2 de la consigne)

### Le klaxon : ne tient pas tel quel
- Un klaxon de voiture : deux notes, environ 400-500 Hz [S, Wikipedia « Vehicle horn » via recherche ; analyse Univ. Maryland : pic ≈ 200 Hz, harmonique ≈ 400 Hz, et harmoniques au-dessus]. Un klaxon de bus ou camion à air comprimé : typiquement 125-180 Hz, ≈ 117-118 dB [S, Wikipedia]. Spectre mesuré d'un klaxon de bus : non trouvé.
- Donc le klaxon de bus est dans la zone basse où la réduction active travaille le mieux (NIOSH : ≈ 500 Hz et moins [S]), mais un klaxon est un son bref qui monte brusquement : Sonos [P] : les bruits brusques « disparaissent souvent avant que le casque ait eu le temps de produire une onde opposée ». Et à 117 dB, même amputé de 15-20 dB, il reste très audible (ordre de grandeur [O], calcul de ma part, pas une mesure).
- Verdict : « Le bus klaxonne. Tu n'entends rien. » **est faux.** Vrai : tu l'entends moins, et la musique par-dessus (effet de masque) peut le couvrir. L'étude américaine [S, Lichenstein et al., Injury Prevention 2012, résumé vu via recherche, PubMed non lu] : 116 cas de piétons blessés avec écouteurs, 2004-2011, 70 % mortels, 55 % heurtés par un train, klaxon ou sirène mentionnés dans 29 % des cas ; les auteurs supposent la musique qui masque les sons, **sans isoler la réduction de bruit**. Aucune étude trouvée qui isole la réduction active sur l'écoute d'un véhicule qui approche.

### La scène de remplacement exacte et à enjeu
**Le grondement qui disparaît.** Ce qui te prévient d'un bus, c'est d'abord sa vibration grave de moteur et le roulement des pneus, qui arrivent avant le klaxon. Ce sont des sons graves, continus : exactement ce que la réduction active retire le mieux (Sony [S], Wikipedia [S], RTINGS via recherche [S] : l'active domine sous ≈ 1 kHz, plus de 15 dB pour les meilleurs casques, chiffre de casques, pas d'intra). Phrase vraie : « Ce grondement qui annonce le bus, tes écouteurs le retirent en premier. »
Variante : **le véhicule électrique.** Bruit de moteur quasi nul à basse vitesse, donc le bruit de roulement est le seul indice ; l'AVAS (son artificiel) est obligatoire sur les nouveaux véhicules électriques jusqu'à ≈ 20 km/h et en marche arrière [S, règlement UE 540/2014 annexe VIII, via recherche, texte non lu ; obligation pour tous les nouveaux véhicules depuis le 01/07/2021, réponse ministérielle]. Au-delà de 20 km/h, plus rien d'artificiel. Niveau 56-75 dB(A) cité par un site grand public : [O], non vérifié au texte. Les fréquences de l'AVAS : non trouvées.
Variante secondaire : l'avion (le fond continu de la cabine).

Montrable : un passage piéton, un bus de trois quarts, des ondes d'un bus (basses, larges) puis d'un klaxon (pic bref) ; l'intérieur de l'oreille avec l'onde inverse.

### La loi
- Conducteurs : il est interdit de porter à l'oreille tout dispositif susceptible d'émettre du son (écouteurs, oreillette, casque), voiture, moto, **vélo** compris ; 135 € [S : dépliant du ministère de l'Intérieur et préfecture du Loiret, via recherche ; base R412-6-1, texte Légifrance non lu, 403]. Les trottinettes : interdit aussi [S, service-public].
- **Piéton : pas d'interdiction.** Réponse du gouvernement en 2020 à une question écrite : pas d'interdiction envisagée, difficilement applicable [S, question écrite AN n° 23960, 15e législature, via recherche, PDF non ouvert].

## 2. Le système qui sauve
La réduction active de bruit (ANC) : deux micros et une puce par oreille, présents sur la plupart des écouteurs sans fil milieu et haut de gamme. Pas de chiffre de diffusion sourcé. Le cas « tu l'as dans la poche » : AirPods Pro, Sony WF-1000, Bose, Samsung, etc. (non chiffré).

## 3. Le mécanisme ouvert

**Pièces dans l'ordre d'un démontage (AirPods Pro 1, iFixit [P, page lue])** : embout silicone ; coque (colle, ouverte à l'étau et au spudger) ; nappe souple entre la tige et le corps (connecteur ZIF) ; **pile bouton 3,7 V, 0,16 Wh** (étui : 1,98 Wh) ; **haut-parleur (driver)**, sous lequel un **micro tourné vers l'oreille (interne)** ; **puce H1 en SiP**, ≈ capteur de mouvement ; tige contenant **deux micros dorés** (dont l'externe qui capte le bruit de la rue), antenne, capteur de force ; grilles à mailles pour l'équilibrage de pression. Poids : 5,4 g par écouteur [P]. Taille du driver : non précisée par iFixit.
Modèles récents : micros externe et interne + puce H2 (Pro 2) ; l'iFixit Pro 3 : non lu, le résumé parle de nappes extrêmement fines et collées, réparabilité 0/10 [S].

**Types** : *feedforward* (micro dehors : anticipe le bruit avant l'oreille), *feedback* (micro dedans : mesure ce qu'entend l'oreille), *hybride* (les deux : plus de fréquences couvertes) [P : Wikipedia et Clubic, via lecture/recherche].

**Ordre des événements** : 1) le micro externe capte le bruit ; 2) la puce calcule le signal de phase opposée ; 3) le haut-parleur le joue dans l'oreille avec le son voulu ; 4) le micro interne mesure le reste et corrige ; 5) les deux ondes se somment dans le petit volume entre l'embout et le tympan : les graves s'annulent en grande partie [S].

**Délais** : Apple affirme que le traitement H2 tourne **48 000 fois par seconde** [S, page produit Apple vue via recherche ; revendication fabricant, non vérifiée par un tiers]. Soit un pas de calcul toutes les ≈ 21 µs [O, 1/48 000, calcul de ma part]. Pour le son : 1 cm se parcourt en ≈ 29 µs [O, 343 m/s]. Le temps de calcul compte face à la distance micro-tympan (quelques cm) : [O, mon calcul, pas une source].

**Pourquoi ça marche surtout sur les graves (le beat `principe`)**
Un son grave a une longueur d'onde de plusieurs mètres (100 Hz : ≈ 3,4 m ; 1 kHz : ≈ 34 cm ; 4 kHz : ≈ 8,6 cm [O, 343/f]) : dans le petit espace de l'oreille, l'onde est la même partout, donc une onde opposée l'annule bien. Plus c'est aigu, plus la longueur d'onde est courte : il faudrait un micro collé au tympan et un calcul quasi instantané ; sinon l'onde opposée arrive en retard et ajoute du bruit [P Wikipedia : « il faudrait des détecteurs plus près du tympan que techniquement faisable »]. Les aigus relèvent de l'embout, passif (étanchéité) [P Sonos ; RTINGS : l'active domine sous ≈ 1 kHz, l'écart devient faible au-dessus ; plus de 15 dB pour les meilleurs casques, via recherche, page non lue]. NIOSH : l'ANC vise surtout ≈ 500 Hz et moins [S].
**Chiffre à retenir** : « sous mille hertz, c'est l'électronique qui travaille ; au-dessus, c'est le silicone ». Ou : Apple annonce jusqu'à deux fois plus de réduction active sur Pro 2 que sur Pro 1 [S].

**Sons brusques** : ils passent, un klaxon, un claquement, une voix : l'onde opposée n'a pas le temps [P Sonos, Sony via recherche, Wikipedia].

**Énergie** : le haut-parleur joue vraiment un son (c'est lui qui consomme la pile) ; l'énergie n'est pas « absorbée » : les deux ondes s'annulent dans l'oreille, au point où elles se rencontrent [O/physique, non sourcé par les pages lues ; Wikipedia ne le traite pas : à ne dire qu'en une demi-phrase].

**Pression** : beaucoup d'utilisateurs sentent une pression dans l'oreille ; Wikipedia l'attribue à l'absence de sons graves, que l'oreille perçoit comme une différence de pression entre l'intérieur et l'extérieur [P, lu]. Ce n'est pas un vrai changement de pression d'air [S, formulation de l'article, je n'ai pas trouvé de mesure].

**Mode transparence** : les micros extérieurs réinjectent les sons ambiants (Sonos, mode « Aware » ; Apple : transparence adaptative qui baisse les sons forts comme sirène ou chantier sans les couper [S]).

**Chute à valider** : « tes écouteurs ne bloquent pas le bruit, ils en fabriquent » **tient pour la partie active** (le haut-parleur joue un son neuf). À préciser « les graves » : l'embout bloque encore les aigus. Formule sûre : « Pour les graves, ils ne bloquent rien : ils fabriquent le contraire du bruit. »
NIOSH : une ANC sans mention de protection ne doit pas être comptée comme protection auditive [P, via recherche].

## 4. Chiffres
- 48 000 calculs par seconde (Apple H2) [S, revendication].
- Plus de 15 dB sous ≈ 1 kHz, meilleurs casques (RTINGS) [S, pas intra].
- ≈ 500 Hz et en dessous : zone de l'ANC (NIOSH) [S].
- Klaxon bus 125-180 Hz, ≈ 117 dB ; klaxon voiture ≈ 400-500 Hz [S].
- Étude US 2004-2011 : 116 cas, 70 % mortels, 29 % avec klaxon ou sirène [S].
- AirPods Pro 2 : −83 % de bruit perçu, Pro 3 : −90 % (SoundGuys) [S, mesure d'un site, non relue à la source].
- Pile par écouteur 0,16 Wh ; 5,4 g [P].
- Amende 135 € à vélo [S].
- 20 km/h : seuil du son AVAS [S].

## 5. Ce qui retourne une idée reçue (candidates de chute)
1. « Ils ne bloquent pas le bruit : ils en fabriquent. » (sourcé, voir ci-dessus)
2. « Ce qui te prévient du bus, c'est le grave : c'est ce qu'ils effacent en premier. »
3. « Plus c'est dangereux, moins ça s'annule : un klaxon passe. » (vrai pour le bref, pas pour 100 % des cas)

## 6. Question du commentaire (candidates)
- « Dans la rue, tu mets la transparence… ou la réduction de bruit ? »
- « Tu traverses avec la réduction active… oui ou non ? »
- « Sur tes écouteurs, tu as trouvé le mode transparence… oui ou non ? » (lecture à faire chez soi : l'icône dans l'appli)
**Réflexe à emporter (ce soir)** : en traversant, passe en transparence ; ou test chez toi : active la réduction, laisse la télé en fond, puis tape dans les mains : le bruit continu baisse, le claquement reste.
**Épinglé (fait vrai non dit par le film)** : en France, les écouteurs sont interdits à vélo (135 €), mais pas à pied [S].

## 7. L'histoire du système
Lawrence Fogel (brevet 1934) puis Paul Lueg (1936) posent le principe de l'onde opposée [mémoire, non vérifié ici] ; Amar Bose (1978, vol) puis les casques de pilotes de Bose en 1989 [mémoire, non vérifié] ; l'intra-auriculaire sans fil actif grand public vient avec AirPods Pro, 2019 [P, iFixit teardown daté Oct. 2019]. À vérifier avant de dire quoi que ce soit : **seul « 2019 » est sourcé**.

## 8. Pour l'annonce
Phrase 12-17 mots (dite après « Prochain dossier : ») : « Tes écouteurs qui annulent le bruit : ce qu'ils jouent dans ton oreille à la place, pendant que tu traverses. » (≈ 17 mots.)
**Un seul fait sûr (fin du film précédent)** : « Les écouteurs sans fil ont un micro tourné vers l'oreille, sous le haut-parleur. » [P, iFixit]. Le 082 ne doit pas en dire plus.
**Pour le seuil** : « Si tu veux voir l'onde opposée se coller sur le bruit du bus… abonne-toi, on y arrive. » (l'acte 3 : les deux ondes qui s'annulent dans le canal pendant que le bus freine).

## 9. À ne pas dire
- « Tu n'entends rien » : faux (klaxon à 117 dB, bref).
- « Les écouteurs absorbent / transforment le bruit » : faux, deux ondes s'additionnent.
- « Elles annulent tout » : le meilleur (−90 %) laisse 10 % du bruit perçu [S, SoundGuys].
- « Interdit à pied » : faux ; « interdit à vélo » : vrai.
- 48 000 fois par seconde : Apple, jamais « mesuré ».
- Pas de chiffre de décès attribué à l'ANC : aucune étude ne l'isole.
- « Antiphase = inversion simple du signal » : réel, mais avec filtres et délais de calcul ; ne pas écrire « il suffit d'inverser ».

## 10. Ce que la voix peut dire
1. Dans tes écouteurs, il y a trois micros. [S] (deux dorés dans la tige + un tourné vers l'oreille, iFixit Pro 1 [P]; Pro 2/3 non lu)
2. Un micro écoute la rue.
3. Un autre écoute ton oreille.
4. La puce calcule le contraire du bruit.
5. Le haut-parleur le joue, en même temps que ta musique.
6. Les deux ondes se croisent dans ton oreille.
7. Un grondement grave, ça s'annule bien.
8. Un claquement, ça passe.
9. Apple annonce quarante-huit mille calculs par seconde.
10. Un klaxon de bus tourne autour de cent vingt-cinq à cent quatre-vingts hertz.

## 11. Sources
- iFixit, AirPods Pro Teardown : https://www.ifixit.com/Teardown/AirPods+Pro+Teardown/127551 — **lue** : pièces, batterie 0,16 Wh, micros, grilles de pression.
- Sonos, guide : https://www.sonos.com/fr-be/blog/how-does-noise-canceling-work — **lue** : micros, sons brusques, graves/aigus passif.
- Wikipedia, Noise-canceling headphones : https://en.wikipedia.org/wiki/Noise-canceling_headphones — **lue** : types feedforward/feedback, longueur d'onde, pression.
- Sony FR : https://www.sony.fr/electronics/support/audio-video/articles/00203389 — non lue (403), résumé de recherche seulement.
- RTINGS : https://www.rtings.com/headphones/learn/research/noise-isolation — non lue (corps vide), résumé de recherche.
- NIOSH / OSHA (stacks.cdc.gov/view/cdc/210761, cdc.gov/niosh/noise/prevent/ppe.html) — résumés de recherche seulement.
- Lichenstein 2012 : https://pubmed.ncbi.nlm.nih.gov/22248915/ — non lue (cookies), chiffres via un résumé de recherche et un article du Quotidien du médecin.
- Apple, pages AirPods Pro (48 000, 2x) — résumé de recherche ; newsroom 404.
- Règlement UE 540/2014 annexe VIII : https://legislation.gov.uk/eur/2014/540/annex/VIII/2017-09-22 — non lu.
- Légifrance R412-6-1 — **non lue (403)** ; ministère de l'Intérieur : https://interieur.gouv.fr/content/download/94729/739637/file/flyer-oreillettes.pdf — non ouvert ; question écrite AN 23960 — non ouverte.
- SoundGuys (AirPods Pro 2 83 % / Pro 3 90 %) — résumé de recherche.
- Wikipedia « Vehicle horn » : https://en.wikipedia.org/wiki/Vehicle_horn — résumé de recherche.
