# CR05 — contre-vérification (Air Transat 236)

Faite le 2026-11-20 sur le rapport GPIAA 22/ACCID/2001 (téléchargé par curl, pdftotext, relu aux pages citées), l'AD FAA 2006-02-01 (relu), le dossier de faits. Requêtes web : 2 sur 30 (position du 360° ; camion de farine et de margarine).

## Verdict

**21 beats, 3 phrases à corriger (t1 « une semaine », t7 « au-dessus de l'île » et « tu touches à 200 nœuds », depuis « comparer »), 2 précisions optionnelles (principe, heures UTC).** Aucun chiffre faux sur le coeur du film : 6,65 t perdues à 5 h 33, 13 t/h, 5 h 36, 6 h 13, 6 h 23, 6 h 26, 19 min, 90 s, 306, 3,5 t, près de 4 t, 67,5 h : tout est dans le rapport.

## Points demandés

1. **t1 « changé une semaine plus tôt »** : le changement commence à minuit le 17/08 (vendredi) et se termine le dimanche 19/08 (p. 10, 47-49, 70-71) ; le vol part le 24/08 à 00:52 UTC. C'est cinq à sept jours selon qu'on compte le début ou la fin : « une semaine » est arrondi, pas faux, mais « quelques jours » est sûr. **« Le bulletin… ne s'est pas ouvert… On a fait de mémoire » tient** : le technicien en chef ne peut pas ouvrir le bulletin (réseau en panne, trois postes, p. 71) ; l'ingénieur moteur « readily recalled » la raison de la modification et lui confirme de remplacer le tube carburant (p. 49) ; on dit à l'ingénieur « en passant » que le bulletin est inaccessible, la discussion revient à la durée du travail. Le bulletin disait de monter les tubes en jeu complet. Nuance sans effet : un CD autonome existait, jamais utilisé.
2. **t2** : tube hydraulique pré-modification (ancien) contre tube carburant post-modification (nouveau), fissure à 04:38 UTC (p. 7, 17, 20, 21) : tient. Fuite maximale « about 13.0 metric tons per hour » (p. 17) ; tableau p. 21 : 13,2 à 13,8 t/h entre 05:30 et 05:36, 0,5 t/h au début. « Jusqu'à environ 13 » tient. « Cinq moteurs » : 13 ÷ 2,6 (p. 57) = 5,0 ; avec 2,5 = 5,2 : tient.
3. **t3** : « 12.2 tons on board and 6.65 tons lost » à 05:33 (p. 75) : « plus de 6,5 tonnes » tient. L'avis est un « pulsing, white ECAM advisory ADV » dans la zone mémo, « indicating a 3 000 kg fuel imbalance » (p. 51) ; ni FUEL IMBALANCE ni FUEL LEAK n'est un message ECAM texte, la page carburant se lit ensuite (p. 51-52) ; la fuite « n'est pas surveillée par l'ECAM : aucune alerte » (p. 53). « Un seul message, en blanc : déséquilibre » tient (le rapport écrit « the only alerting provided to the crew was the white ADV », p. 80).
4. **t4** : 05:36 crossfeed ouvert et pompes de l'aile droite coupées, « the fuel from the left wing tanks being fed to the leak in the right engine » (p. 56-57, 75) : tient.
5. **t6** : 06:13 moteur droit, 06:23 Mayday (« the First Officer declared a Mayday », p. 8) : dix minutes pile. 06:26 moteur gauche. L'éolienne se déploie à 06:26:34 et alimente le circuit hydraulique vert qui garde les commandes de vol, en mode dégradé (p. 25-26, 62) : tient. « Sous ton avion » : le rapport ne le dit pas (l'éolienne est dans le carénage ventral : connaissance générale) ; image seulement.
6. **defaut** : l'avertissement (CAUTION) de FUEL IMBALANCE renvoie à FUEL LEAK si une fuite est soupçonnée ; le commandant fait la procédure de mémoire et « the content of the CAUTION note was not considered » (p. 52, 75) ; constat 11 « by memory negated the defence » (p. 84) : tient. « Comme au montage » est une figure (l'ingénieur de mémoire, le pilote de mémoire) : acceptable, pas une équivalence.
7. **t7** : 360° gauche : tient. Date et lieu : le rapport ne donne pas l'heure du tour ; l'avion est à 8 milles à 13 000 ft à 06:38:45 (p. 62), puis « on final » vers 06:40-06:41 : « 6 h 38 » est approximatif. **Le lieu n'est pas « au-dessus de l'île »** : l'avion arrive à ≈ 8 milles du seuil de la piste 33, relevé à l'est de Lajes dans le tableau radar (p. 8, 62) : il tourne près de la piste, pas sur Terceira. « Touches à environ 200 nœuds » : le rapport dit qu'il **franchit le seuil** à environ 200 kt, puis touche fort 1 030 ft plus loin et rebondit (p. 8). Roues bloquées, pneus abrasés et dégonflés 300 à 450 ft après le second toucher (p. 11) : tient. L'ordre « tu rebondis / roues bloquées » tient (le blocage vient du freinage maximal au second toucher).
8. **issue** : arrêt à 7 600 ft ; petits feux au train gauche éteints par les véhicules de pompiers « in position for the landing » (p. 8) ; évacuation « reportedly… approximately 90 seconds » (p. 10) ; 13 + 293 = 306 ; aucun mort (blessés : 14 passagers et 2 PNC légers, 2 graves, à l'évacuation) : tient.
9. **depuis** : SB A330-28-3080 du 21/05/2002 : l'alerte FU/FOB DISCREPANCY se déclenche si l'écart dépasse 3 500 kg entre le carburant initial et « carburant à bord + carburant consommé » en croisière (p. 89) ; recommandée, activée par la configuration du calculateur d'alertes (« peut » est le bon verbe). **Mais « comparer le carburant qu'il a à celui qu'il a brûlé » décrit mal le calcul** : ce n'est pas « ce qu'il a » contre « ce qu'il a brûlé », c'est « départ » contre « reste + brûlé ». À corriger. AD FAA 2006-02-01 (relu) : « isolating the fuel tanks, stopping any fuel transfers, and landing as soon as possible » : « isole tes réservoirs » tient, « l'inverse du crossfeed » tient (crossfeed fermé en cas de fuite non localisée, p. 76). Réserve : si la fuite est sur le moteur, la consigne est d'arrêter ce moteur ; la phrase dit la consigne générale.
10. **comment** : scénario « crossfeed maintenu fermé » : 3 854 kg à l'arrivée, tout dans les réservoirs gauches, moteur gauche en marche (p. 63, 97-98). « Près de 4 tonnes et un moteur en marche » tient. « Les deux » : la fuite amorce (constat 5), ne pas appliquer FUEL LEAK est « le facteur clé » (constat 12) : tient. Attention : le scénario du rapport part de 05:45 avec les 5,5 t de carburant en plus ; ne pas l'étendre à « sans le crossfeed, il atterrit normalement ».
11. **post** : voir la fin du tableau.

## Phrase par phrase

| beat | verdict | note |
| --- | --- | --- |
| accroche | ✓ | 6 h 26, deuxième moteur, sans carburant : p. 8. Heure UTC (voir « reste ouvert »). |
| promesse | ✓ | 06:26 → 06:45 = 19 min ; « vidé par une fuite ou ta procédure » : la réponse « les deux » du beat comment est cohérente. |
| principe | ⚠ optionnel | « Tu l'ouvres, et tes deux moteurs boivent dans l'aile lourde » : sans couper les pompes de l'aile légère, la vanne seule ne fait pas ça ; le rapport : « crossfeed ON + pompes de l'aile légère OFF » (p. 52). Simplification admissible, mais t4 montre les pompes. Remplacement ci-dessous. |
| seuil | ✓ | 2,6 t/h au rapport (p. 57) ; « environ 2,5 » : écart de 4 %, ordre de grandeur tenu. |
| t1 | ⚠ | « une semaine plus tôt » arrondi (5 à 7 jours). Le reste tient. |
| t2 | ✓ | |
| t3 | ✓ | |
| t4 | ✓ | |
| t5 | ✓ | 05:45 déroutement, carburant à 8,7 t ; les deux pilotes croient à une faute d'ordinateur (p. 58) ; cabine inspecte les ailes 05:51-06:01, rien, nuit (p. 9, 58). « Il fait nuit » tient (rapport : darkness). |
| t6 | ✓ | |
| defaut | ✓ | « fuite possible » : le rapport dit « fuite soupçonnée » ; même sens. |
| t7 | ✗ (lieu) / ⚠ (vitesse) | voir point 7. |
| issue | ✓ | |
| depuis | ⚠ | voir point 9 (formulation du calcul). |
| comment | ✓ | |
| abo | ✓ | Un camion chargé de farine et de margarine prend feu dans le tunnel du Mont-Blanc : réponse ministérielle JO AN 10/01/2000 (lue dans le dossier) et presse (recherche du jour). « Qui prend feu » : sans dire la cause (inconnue ou contestée). Sujet CR06 non encore validé par Merwan. |
| boucle | ⚠ éditorial | voir « reste ouvert ». |

## Post

- **caption TikTok** : ✓ (« la nuit minute par minute, d'après l'enquête officielle » : heures UTC du rapport).
- **pinned** : « 67 heures et demie » : le rapport dit que le moteur « had accumulated 67.5 flight hours since the engine installation » (p. 11) ; ce n'est pas écrit du tube seul, mais le tube a été monté sur ce moteur au même moment. Le fait n'est pas dit dans le film : ✓. Si l'on veut être strict : « environ 67 heures et demie de vol depuis son montage » (le total inclut le début du vol de l'accident).
- **instagram** : ⚠ « changé une semaine plus tôt » (même correction que t1). Le reste ✓. « Reconstitué en maquette » ✓.
- **youtube** : titre ✓ (88 caractères). Description ⚠ « changé une semaine plus tôt » ; elle précise déjà « heures UTC du rapport » : ✓. 5 hashtags sur chaque plateforme ✓.

## Remplacements proposés

**t1** — « Ton moteur droit a été changé une semaine plus tôt. » → « Ton moteur droit a été changé quelques jours plus tôt. » (le reste du beat inchangé). Même correction dans `post.instagram.caption` (« Le moteur changé quelques jours plus tôt ») et `post.youtube.description` (« le moteur droit changé quelques jours plus tôt »).

**t7** — texte entier :
« [6 h 38|Six heures trente-huit]. Trop haut : tu fais un tour complet, à huit milles de la piste. [6 h 45|Six heures quarante-cinq]. Tu passes le seuil à environ [200|deux cents] nœuds. Tu rebondis. Roues bloquées, tes pneus *lâchent*. »
(même longueur à une syllabe près ; si « 6 h 38 » gêne : le rapport ne date pas le tour, il est à 8 milles à 06:38:45, ce qui est cohérent avec « 6 h 38 » comme début de la manoeuvre.)

**depuis** — texte entier :
« Depuis, un Airbus comme le tien peut refaire le compte : carburant restant, plus carburant brûlé… contre celui du départ. [3,5 tonnes|Trois tonnes et demie] d'écart : une +alerte+. Et face à une fuite, la consigne : isole tes réservoirs. L'inverse du crossfeed. »
(+9 mots. Version plus courte si le beat est trop long : « Depuis, un Airbus comme le tien peut vérifier son carburant : ce qui reste, plus ce qu'il a brûlé, contre le départ. [3,5 tonnes|Trois tonnes et demie] d'écart : une +alerte+. » puis la fin inchangée.)

**principe** (optionnel) — « Une aile s'allège ? Tu l'ouvres, et tes deux moteurs boivent dans l'aile lourde. » → « Une aile s'allège ? Tu l'ouvres, tu coupes ses pompes, et tes deux moteurs boivent dans l'aile lourde. »

## Reste ouvert

1. **Heures UTC** : le film affiche 0 h 52, 5 h 33, 6 h 26… ce sont des heures UTC du rapport ; à Toronto le décollage est à 20 h 52 la veille. Aucune phrase du film ne le dit ; seuls la description YouTube et le dossier le précisent. Une mention d'image (« UTC » à côté du chrono) suffit ; sinon le spectateur qui vérifie « 0 h 52 à Toronto » trouvera faux.
2. **Boucle** : « Comme cette nuit où… » + « Ton deuxième moteur s'éteint » se lit bien, mais la règle veut que la boucle soit la queue de l'annonce du Mont-Blanc, sans fait du sujet en cours ; ici elle revient à la nuit du CR05. Ce n'est pas une erreur de fait, c'est une décision d'écriture (et le Mont-Blanc a eu lieu le matin, pas la nuit). À trancher par le scénariste.
3. **t3 « déséquilibre »** : le rapport décrit un « ADV » blanc qui pulse dans la zone mémo ; le mot « déséquilibre » est lu sur la page carburant après. Raccourci fidèle pour l'oreille ; une image doit montrer l'avis « ADV » puis la page carburant, pas un message écrit « DÉSÉQUILIBRE » en blanc.
4. **Moment de la fuite à 13 t/h** : le maximum arrive vers 05:30-05:36, pas à 04:38 ; t2 dit « monte jusqu'à » : correct, mais l'image ne doit pas montrer 13 t/h à 04:38.
5. **Écart radar 65 nm / 78 nm** à la perte du second moteur : le film ne le dit pas ; ne pas l'ajouter.
6. **Le commandant et le copilote** ne sont pas nommés dans le film : bien (le rapport ne les nomme pas).
7. **CR06** (Mont-Blanc) non validé : le beat `abo` ne doit pas sortir avant l'accord de Merwan.

## Image (court : une ligne)

Phrase la plus dure pour la 3D : t4 (vanne qui relie les deux ailes, carburant gauche qui file vers la fuite droite). L'image ne doit pas laisser croire que le crossfeed vide les deux réservoirs : seul le gauche est entamé (≈ 5 t de 05:36 à 05:54, puis ≈ 2,6 t), et la fuite (invisible pour l'équipage) reste sur le moteur droit.
