# 065 — Contre-vérification du script (portique antivol)

Sources revérifiées le 18/11/2026 : 3 requêtes (brevet US7626502, Hellopro fausses alarmes, Wikipédia EAS).

## Verdict

**2 phrases à corriger sur 14 beats** : `comment` (un « elle » qui s'entend mal et change de sujet) et `abo` (annonce du 066 : « ton pneu été » généralise un essai, et « plus loin » n'a pas de point de comparaison). Le reste tient. Rien dans le film ne ressemble à un moyen de tromper un portique.

## Points demandés

- **« Le portique ne cherche pas un voleur. Il a appelé… et ton sac a répondu »** : tient. Le portique détecte une étiquette qui répond, pas un vol (faits, « À ne pas dire »). « Il a appelé » = la salve, vrai (Wikipédia : salves à ≈ 58 kHz).
- **Magnétostriction** : tient. « Aimanté, ce métal change de longueur » est la définition simple (un matériau magnétique change de dimension dans un champ). Le brevet place la lamelle dans un champ de polarisation et un champ d'excitation. Pour l'oreille « aimanté » est un raccourci acceptable.
- **Diapason, 58 000 fois par seconde** : tient. Brevet : résonance « autour de 58 kHz », revendications 56-60 kHz. « 58 000 » est la valeur nominale, pas une mesure exacte de chaque étiquette. Le diapason est une analogie du film (résonance mécanique, vibre encore quand on s'arrête) : juste, déjà notée comme telle dans `sources`.
- **« Bonne note, bon rythme »** : tient. Wikipédia : l'alarme part seulement si le signal a « la bonne fréquence, la bonne répétition ». « Rythme » = répétition/timing, c'est honnête.
- **« Ton étiquette n'a pas de pile »** : tient (vrai pour AM et RF, étiquettes passives). Attention : le brevet ne le dit pas en toutes lettres (il ne mentionne ni pile ni source d'énergie) ; la source est le mécanisme (excitée par le champ du portique). `sources` le range en [P] : à descendre en [S] / « déduit du mécanisme ».
- **Chute (« ta lamelle ne part pas. Un champ la désaccorde. Elle reste là… mais sourde »)** : tient pour l'AM. Brevet : désactivation = démagnétisation de la bande de biais, la fréquence de résonance sort de 58 kHz. « Désaccorde » et « sourde » sont des images justes. Ça ne vaut que pour les étiquettes adhésives : le film a posé « certaines » en `eclate`, et la scène montre une étiquette sous une boîte, donc cohérent. Rien d'opérationnel (aucun geste, aucun outil).
- **« Le plus souvent, la caisse ne l'a pas rendue sourde » / « parfois, d'un autre magasin »** : tient, avec une nuance. Hellopro : la désactivation en caisse est « la cause la plus fréquente de fausses alarmes sur les produits vendus » (fournisseur, sans pourcentage, [S]). Wikipédia (« tag pollution ») : les magasins ne désactivent que leurs propres étiquettes, celles d'autres magasins peuvent encore déclencher. Hellopro ne dit PAS « autre magasin » : ce point vient seulement de Wikipédia [S]. Mettre « Parfois » (et pas « souvent ») est bon. Problème d'écriture : voir `comment`.
- **Scène et chrono** : reconstitués, annoncés comme tels dans `sources`. Pas de chrono chiffré dit à la voix ; pas de règle de droit dite ; le vigile « s'avance » sans fouille. Tient.
- **« Certaines étiquettes », jamais « toutes »** : tenu en `eclate`. En `principe`, `repos`, `zero`, `reponse` le film parle de « ta lamelle » sans « certaines » : cohérent avec l'étiquette du sac (AM), mais à l'image, ne jamais montrer cette étiquette comme « la » étiquette antivol universelle.
- **Annonce du 066** : à corriger (voir `abo`). Chiffres [S] : un seul essai (Autobild 2025 via testpneus.fr, Audi Q3 235/50 R19, Vidsel) : ≈ 49 m (été) contre 29,5-30,2 m (hiver) = ≈ 19-20 m d'écart ; le 4-saisons est à 31,7 m (≈ 17 m). « Une vingtaine » tient comme ordre de grandeur pour cet essai.

## Phrase par phrase

- `accroche` « Ton sac passe. Le portique sonne. Et tu as tout payé. » : tient.
- `promesse` « Le portique ne cherche pas un voleur. Il a appelé… et ton sac a répondu. Mais pourquoi toi ? » : tient.
- `scene` « Tout le magasin se retourne. Le vigile s'avance. Ce qui a répondu est dans ton sac. Trouve-le avant lui. Sous une boîte… une étiquette. » : tient (scénario, dit comme tel en `sources`). « Trouve-le » est un jeu de recherche, pas un geste sur l'étiquette.
- `ouvre` : tient (signature inchangée).
- `eclate` « Dans certaines étiquettes, sous une coque de plastique : une bande aimantée, le réglage. Et juste à côté, libre dans sa cavité… le cœur : une lamelle de métal. » : tient. Brevet : cavité, bande de biais plus petite que la cavité pour laisser résonner les lamelles. « Libre » : le brevet ne dit pas « libre » mais « assez d'espace pour résonner » : équivalent. Les étiquettes ont souvent deux lamelles superposées : ne pas contredire à l'image (une lamelle bien visible, la seconde en dessous est possible).
- `principe` : tient (voir points demandés).
- `repos` « Ton étiquette n'a pas de pile : elle attend. Dans les bornes, une antenne appelle sur sa note. L'autre écoute. Et ton sac passe… entre les deux. » : tient. Certaines installations ont les deux fonctions dans chaque borne ; le film dit « une… l'autre » : simplification acceptable (Wikipédia : antenne émettrice et réceptrice).
- `zero` « Tu passes. La borne appelle. Une salve brève, sur sa note. Dans ton sac, la lamelle vibre. » : tient (salves « tonales périodiques », Wikipédia). La lamelle ne vibre que si elle est « réglée » (non désactivée) : vrai ici car l'histoire est celle d'une étiquette active.
- `reponse` « La borne se tait. Mais la lamelle, elle, vibre encore. L'autre antenne entend cet écho. Bonne note. Bon rythme. Et le portique… sonne. » : tient (« ring-down » du brevet ; Wikipédia : tension induite dans l'antenne réceptrice).
- `chute` : tient (voir points demandés).
- `comment` : **à corriger**. Fond vrai ; mais « Le plus souvent, la caisse ne l'a pas rendue sourde. Parfois, elle vient d'un autre magasin. » : le « elle » du second énoncé suit « la caisse » comme sujet de la phrase précédente. À l'oreille, « la caisse vient d'un autre magasin » : sens contraire ou absurde. Nommer le sujet.
- `like` « Like : pour ton ami qui a déjà rougi entre deux bornes. » : tient.
- `abo` : **à corriger** (voir plus bas).
- `boucle` « Et en sortant du magasin… » : tient ; retombe sur « Ton sac passe » (vo : virgule finale).

## Phrases de remplacement

- `comment` (text) : « Alors pourquoi *toi* ? Le plus souvent, la caisse ne l'a pas rendue sourde. Parfois, l'étiquette vient d'un autre magasin. En +commentaire+ : le portique sonne… tu t'arrêtes, ou tu *continues* ? »
  `vo` : même texte, « Parfois, l'étiquette vient d'un autre magasin. » (une seule phrase changée : « elle » → « l'étiquette » ; même longueur à un mot près).
- `abo` (text) : « +Abonne-toi+ : prochain dossier, à [50|cinquante] kilomètres-heure sur la neige, un pneu été s'arrête une vingtaine de mètres plus loin qu'un pneu *hiver*. »
  `vo` : « Abonne-toi : [short pause] prochain dossier, à cinquante kilomètres-heure sur la neige, un pneu été s'arrête une vingtaine de mètres plus loin qu'un pneu hiver. »
  Raisons : « ton pneu été » faisait de l'essai d'un SUV sur piste suédoise une règle sur ta voiture ; « plus loin » sans « que » ne dit pas plus loin que quoi. « Un pneu été » + « qu'un pneu hiver » garde le fait (≈ 49 m contre ≈ 30 m, un essai). +3 mots ≈ +0,7 s : le beat tient à ≈ 8,7 s au lieu de 8,0 ; si l'horloge est trop serrée avant la boucle (116,69), variante courte : « …sur la neige, un pneu été s'arrête vingt mètres après un hiver. » (« vingt » est [O], ≈ 19-20 m selon cet essai). Le film 066 devra dire « dans un essai » dans son propre texte.

## Reste ouvert

- La part de marché AM / RF en France n'est pas établie : le film ne la dit pas, c'est bien.
- « Le plus souvent » repose sur un seul fournisseur (Hellopro, [S]). Si Merwan veut zéro risque : « Souvent, la caisse ne l'a pas rendue sourde. »
- « Autre magasin » : Wikipédia seul (article signalé peu sourcé) ; le brevet n'a pas été lu en entier (4 975 derniers caractères non lus, sans enjeu pour le script).
- Image : la phrase la plus difficile est `chute` (« un champ la désaccorde ») : la 3D devra montrer la bande de biais qui perd son aimantation et la lamelle qui vibre mollement / hors accord, sans montrer un plateau de caisse avec un geste ou une distance de portée. L'image ne doit pas faire affirmer que toutes les étiquettes sont AM ni donner un mode d'emploi pour désactiver ou cacher une étiquette. `principe` demandera la lamelle qui s'allonge et se raccourcit (agrandie, invisible à l'œil, dit en `sources`).
