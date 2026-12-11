# 078 — L'essuie-glace automatique : personne n'a touché, et pourtant ils démarrent

**Verdict sur l'angle : tient, à ajuster.** Le principe (une lumière invisible qui rebondit dans ton pare-brise et qu'une goutte fait fuir) est vrai, lisible en 3D, et vérifié sur brevets et fabricants. Mais « ils démarrent seuls » est seulement le mystère : le danger vient du lavage auto (les manuels Volvo, Polestar, Tesla le disent).
- Spectacle : oui. Une goutte frappe le verre, le faisceau infrarouge qui zigzague dans l'épaisseur du verre perd de la lumière à l'impact (vue rayons X, vue de l'intérieur), et les balais partent seuls. Lisible sans le son dès la 1re seconde si la goutte tombe sur un pare-brise vu de l'habitacle.
- Histoire : à ajuster. Pas de cas daté. Scénario typique sourcé : le lavage à rouleaux, mode auto resté actif, les balais se déclenchent et sont « endommagés » (manuel Polestar, mot pour mot). Raison d'envoyer à un proche : « coupe-le avant le lavage ».
- « Vu et revu » : pas en français que j'aie pu trouver. Recherches web FR (TikTok, YouTube Shorts, explication infrarouge, réflexion totale) : aucun Short/TikTok FR remonté ; seulement des articles écrits (Mister-Auto, Ornikar, Vroomly, fiches-auto). **Limite : les moteurs n'indexent pas bien TikTok/Instagram ; un contrôle à la main dans l'appli reste à faire.** Aucun article FR ne parle d'angle 45° contre ~42°/~62°.

## 1. La scène
Scénario typique [S] : tu roules, quelques gouttes tombent, les balais démarrent sans levier. Ce qu'on montre : intérieur de l'habitacle, pare-brise vu de l'intérieur, le boîtier noir derrière le rétroviseur, la goutte qui fait fuir le faisceau (reconstitué : aucune source ne filme le trajet, l'image le dit). Ou le tunnel de lavage : balais qui se lèvent seuls sous les rouleaux.

## 2. Le système qui sauve
Le capteur de pluie (souvent « rain/light sensor », capteur pluie + luminosité), collé à l'intérieur du pare-brise derrière le rétroviseur [S Mister-Auto/Ornikar via recherche ; Pilkington non lu, 404]. Il évite de lâcher le volant pour régler les balais ; vitesse des balais selon l'intensité [P Hella]. Presque toutes les voitures récentes de milieu de gamme. **Tesla n'en a pas** : elle s'appuie sur la caméra avant [S, via recherche ; page manuel Tesla non lue, 403].

## 3. Le mécanisme ouvert
Pièces (mots de pro) : **émetteurs infrarouges (LED)** · **photodiode (récepteur)** · **corps optique / prisme** · **pad de couplage (gel/silicone/colle optique)** · **boîtier sous le rétroviseur** · **calculateur** (bus LIN/CAN) [S Pilkington via recherche].
- LED infrarouge : invisible, choisie pour que personne ne voie l'éclairage [P brevet US6084519].
- Faisceau envoyé à 45° dans le verre depuis l'intérieur [S Wikipedia en ; Hella non précis].
- Verre sec : l'angle critique verre/air est ≈ 42° [S Wikipedia] (calcul : arcsin(1/1,5) = 41,8°). 45° > 42° donc réflexion totale : toute la lumière revient à la photodiode.
- Goutte d'eau sur la face extérieure : verre/eau, angle critique ≈ 62° (calcul : arcsin(1,33/1,5) = 62,5° ; Wikipedia dit « ≈ 60° »). 45° < 62° : la réflexion totale n'est plus possible, une partie de la lumière sort dans la goutte, la photodiode reçoit moins [S Wikipedia, P Hella : « Less light is then reflected to the photodiode »].
- Le calculateur règle la cadence selon la vitesse à laquelle l'eau s'accumule entre deux balayages [S Pilkington via recherche]. Hella : une quantité exacte de pluie n'est pas mesurée, « ce n'est pas nécessaire » [P Hella].
- Couplage : le boîtier est collé sur le verre par une couche optique (silicone/gel) qui doit avoir un indice voisin de celui du verre, **environ 1,5 à 1,65** [P brevet US6526820, revendication 11], épaisseur d'environ 1 mm, elle rattrape la courbure du verre. Brevet US5414257 (Stanton, Introlab) : colle optique, ou graisse type vaseline avec fixation mécanique [P].
- Variantes : le brevet US6526820 (Valeo) a 8 LED autour d'1 récepteur [P] ; Lucas : 4 émetteurs, 2 zones de réception [P largus 1999 via WebFetch] ; Control Devices : LED modulée à ≈ 10 kHz + amplificateur « lock-in » pour ignorer le soleil [P US6084519]. **Aucune source primaire lue ne donne une fréquence de mesure universelle** : dire « des milliers de fois par seconde » n'est pas sourcé, on ne l'écrit pas ; on dit « modulée » si besoin.
- Pourquoi ça marche (beat `principe`) : à 45°, la lumière est piégée dans le verre sec comme dans un miroir (angle critique ≈ 42°) ; l'eau, d'indice proche du verre (1,33 contre 1,5), relève ce seuil à ≈ 62° et laisse fuir la lumière : la photodiode voit une baisse.

## 4. Chiffres
- 45° : angle du faisceau [S Wikipedia ; revendications US5414257 : « 30° à 60°, de préférence ≈ 45° » P]
- ≈ 42° verre/air ; ≈ 60-62° verre/eau [S Wikipedia ; 41,8° et 62,5° calculés avec 1,5 et 1,33 : [O] car indice du verre varie]
- Indices : air 1 · eau ≈ 1,33 · verre ≈ 1,5 [O, général ; non lus dans une source de la page, brevet : « 1,5 à 1,65 » pour le verre/couplage P]
- Gel/adhésif ≈ 1 mm [P US6526820]
- 8 LED + 1 récepteur [P US6526820] ; 4 émetteurs + 2 zones [P largus 1999]
- ≈ 10 kHz de modulation [P US6084519, un seul modèle]
- Boîtier Lucas 2e génération 6 × 3,5 cm [P largus]
- Une goutte de pluie peut ne pas suffire à tromper un capteur à réflexion totale « individuelle » : un autre brevet note qu'un film d'eau large est moins détectable [S, résumé de recherche, brevet non lu]

## 5. Ce qui retourne une idée reçue (candidates de chute)
1. **« Il ne voit pas la pluie : il voit que ton pare-brise cesse de renvoyer sa lumière. »** Tout ce qui casse la réflexion (eau, saleté, dépôts calcaires) déclenche pareil [P Hella pour la logique ; S pour saleté].
2. **« Il ne sent pas la pluie, il mesure de la lumière perdue dans ton verre. »** (Hella : « Less light is then reflected to the photodiode ».)
3. **« L'œil qui regarde la pluie est collé dans le verre, pas posé dessus. »** Un pad d'1 mm : s'il y a une bulle, il devient aveugle [P Hella : « les plus petites irrégularités… bulles d'air, poussières… provoquent inévitablement des dysfonctionnements »].

## 6. Question du commentaire (fermée, 2 camps, un mot)
- « Sous ton rétroviseur, il y a un boîtier noir collé au verre : tu l'as déjà vu… ou jamais ? » (lecture faisable chez soi)
- « Lavage à rouleaux ce week-end : tu coupes l'auto… ou tu laisses ? »
- « Dernier pare-brise changé : capteur qui marche encore… ou qui se déclenche tout seul ? »

## 7. Réflexe à emporter (beat `comment`)
**Avant un lavage automatique, passe les essuie-glaces sur Off : le capteur peut les déclencher sous les rouleaux.** Sources : Polestar 2 (« Dans une station de lavage automatique, les essuie-glaces peuvent être activés et endommagés ») [P manuel lu] ; Volvo : désactiver le capteur (bouton) [S, résultat de recherche, page 403] ; Tesla Model 3 : essuie-glaces éteints avant lavage [S, page 403] ; Kia (mode lavage coupe le déclenchement auto) [P lu]. Dit comme « d'après les manuels Volvo et Polestar », pas « toutes les voitures ». Seconde option : « la prochaine fois que ton essuie-glace part sur une seule goutte, c'est qu'elle a cassé la réflexion ».

## 8. Histoire du système
Première idée : capteur d'eau pour capote de Cadillac/GM années 1950 (Le Sabre vers 1950-51) [S Wikipedia]. 1970 : Citroën SM, détection par courant du moteur d'essuie-glace, pas optique [S Jalopnik/Autopian via résultat de recherche, non lue]. Optique sur série américaine : Cadillac 1996 (Eldorado, Seville, DeVille), capteur/microprocesseur conçu par Lucas Industries avec Libbey-Owens-Ford et GM [S Ward's via recherche] ; Lucas dit 1re génération en 1996 [P largus 20/12/1999]. Hella dit « première série en 1994 par un constructeur français » [P Hella, non recoupé : on ne dit pas « le premier »]. Brevet de principe : Stanton, Introlab (priorité 23/04/1991) [P US5414257].

## 9. Pour l'annonce (le 077 l'attend)
Objet : l'essuie-glace automatique. Mot promis : « capteur de pluie ».
Phrase (après « Abonne-toi : », 14 mots) : « Prochain dossier : derrière ton rétroviseur, un œil infrarouge surveille ton pare-brise, goutte après goutte. »
Un fait sûr pour la fin du 077 : « Derrière ton rétroviseur, un boîtier envoie de la lumière infrarouge dans ton pare-brise, et personne ne la voit. » [P US6084519 : infrarouge invisible aux occupants]

## 10. À ne pas dire
- « Il compte les gouttes » ou « il mesure la quantité de pluie » : Hella dit qu'il ne mesure pas la quantité exacte.
- « Toutes les voitures ont un œil infrarouge » : Tesla non (caméra), Citroën SM 1970 (courant moteur).
- « Le premier : Cadillac 1996 » : Hella dit 1994, Wikipedia cite des essais 1950-58. Dire « une des premières séries ».
- Un chiffre de fréquence de mesure (non sourcé) ; un nombre de faisceaux unique (8 LED, 4 émetteurs, selon le fabricant).
- « Le gel est du gel » : selon la fiche Hella c'est une colle/silicone ; « gel optique » est le mot de l'atelier, brevets parlent d'adhésif.
- 42° et 62° : c'est un calcul avec indices moyens, dire « environ ».
- « Ça marche aussi avec les phares auto » : vrai pour le capteur combiné (Hella), pas pour tous.

## 11. Ce que la voix peut dire (10 phrases, vraies telles quelles)
1. Un boîtier noir est collé derrière ton rétroviseur.
2. Il envoie de la lumière infrarouge dans ton pare-brise.
3. Tu ne la vois pas. Lui, si.
4. Le faisceau part à quarante-cinq degrés.
5. Sur du verre sec, il reste piégé et revient intact.
6. Une goutte arrive sur le verre. La lumière fuit dans l'eau.
7. La photodiode reçoit moins de lumière.
8. Le calculateur règle la cadence des balais.
9. Le boîtier est collé au verre avec une couche d'environ un millimètre.
10. Avant un lavage automatique, coupe le mode auto : c'est ce que disent les manuels.

## 12. Sources lues
- Brevet US5414257, Stanton / Introlab (priorité 1991) [lu : google patents, 100 000 premiers caractères] : angle 30–60°, ≈ 45°, adhésif optique ou vaseline.
- Brevet US6526820, Valeo (priorité 14/06/1997) [lu] : 8 LED + 1 récepteur, adhésif ≈ 1 mm, indice 1,5–1,65.
- Brevet US6084519, Control Devices (priorité 1993) [lu, début] : IR, ≈ 10 kHz, capteur pluie + brouillard + fumée.
- Hella, fiche « Remplacement du capteur de pluie et lumière » (PDF, lue via pdftotext) : colle, bulles, pas de réutilisation.
- Hella, « Rain, sun or something else perhaps? » (lue) : IR, photodiode, principe de lumière dispersée, capteur lumière deux zones, 1994 première série.
- L'Argus, 20/12/1999, Lucas-Varity (lue) : 4 émetteurs, 2 zones, 6 × 3,5 cm.
- Wikipedia « Rain sensor » (lue) : 45°, ≈ 42°, ≈ 60°, histoire 1950-1996.
- Manuel Polestar 2 (lu) : avertissement lavage ; manuel Kia mode lavage (lu).
- **Non lues (403/404/résultat de recherche seulement)** : Volvo (403), Tesla (403), Hagerty (403), Mister-Auto (403), Pilkington (404), Ward's, Jalopnik/Autopian, Bosch (aucune doc trouvée).

**Requêtes utilisées : 22 sur 30.**
