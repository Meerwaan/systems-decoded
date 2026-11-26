# 061 — Contre-vérification (la sirène)

Requêtes web : 4 sur 12 (arrêté 23/03/2007 via AIDA relu ; recherche consignes ; rapport du Sénat n° 480 relu ; recherche Lubrizol).

## Verdict

**2 phrases à corriger** (`repos`, `comment`, la seconde en léger) **+ l'épinglé** (conditionnel). Le reste tient. Rien ne dit « midi pile » ni « toutes les sirènes ».

## Points demandés

- **« Le feu a 5 heures d'avance »** : tient. Début vers 2 h 40 (SPF) ; sirènes 7 h 30 (communiqué préfectoral), 7 h 45 (préfet), 7 h 51 (Sénat), parfois 8 h : de 4 h 50 à 5 h 20, « cinq heures » est un bon ordre de grandeur. Deux sirènes seulement (Rouen, Petit-Quevilly) ; la voix ne dit ni l'heure ni le nombre. « Une usine brûle » : le feu a pris chez NL Logistique et gagné Lubrizol, acceptable.
- **« Le même son que le test »** : tient. Arrêté art. 4-5 : le signal d'essai reprend le cycle unique du signal national.
- **« À midi ou autour »** : tient (arrêté : midi ; horaires locaux 11 h 45 / 12 h / 12 h 15). Réserve de date : « demain, premier mercredi » n'est vrai que si le film sort le mardi 01/12 (le 02/12/2026 est bien un mercredi) ; à reconfirmer sur un communiqué préfectoral, sinon publier la veille.
- **Test 1 cycle de 1 min 41 s / alerte 3 cycles séparés de 5 s / fin 30 s continues** : tient, relu sur l'arrêté (art. 1, 4, 5). Le « silence » de 5 s est l'intervalle entre cycles ; sur une électromécanique le son retombe pendant 40 s avant, puis 5 s de calme : la phrase dit juste.
- **« 8 trous, près de 3 000 tr/min, 380 bouffées par seconde »** : tient. 380 Hz ±10 [P] ; annexe : fréquence = vitesse du moteur × nombre d'orifices du stator, « généralement 8 » [P] ; 2 850 tr/min est un calcul, « près de 3 000 » le rend honnêtement. Réserve : 380 est le régime nominal (le hululement fait monter et descendre la note entre les périodes) ; « sa note » reste juste.
- **Consignes « à l'abri », « tu restes », « pas chercher tes enfants »** : tiennent, consigne nationale confirmée (Intérieur, Éduscol : s'abriter dans un bâtiment, s'informer, ne pas aller chercher ses enfants, rester jusqu'au signal de fin d'alerte). « Tu restes » seul est ambigu à l'oreille : « restes où ? » → à préciser.
- **Chute** : tient. Après le premier cycle, 5 s plus tard le deuxième repart : c'est bien ce qui suit le silence qui distingue la vraie.
- **Épinglé 35 %** : le Sénat écrit que les sirènes « n'alerteraient » que 35 % (étude Cyprès, Bouches-du-Rhône, SMS 70 %) : conditionnel et étude locale. À corriger légèrement.
- **Annonce du 062** : tient (cohérente avec `062-contre-verification.md` : « au plus ≈ 20 s » non dit, « cherche… et l'envoie seul » = principe AML, déclenché à l'appel du 112 que la phrase précédente nomme).

## Phrase par phrase

- **accroche** : tient (scène reconstituée, « ta sirène » = tu, pas une affirmation sur Rouen).
- **promesse** : tient.
- **scene** : tient (reconstitution ; « le panache passe sur Rouen » est réel).
- **ouvre** : tient.
- **eclate** : tient (« l'ordre de la préfecture » : les communes peuvent aussi déclencher, mais la phrase décrit l'alerte de Lubrizol, décision préfectorale).
- **principe** : tient.
- **repos** : **à corriger**. « Mais à Rouen… son cycle finit » laisse entendre que la sirène de Rouen a joué un cycle puis s'est tue avant de repartir ; ce que ces sirènes ont joué n'est documenté nulle part (aucune source ne donne leur séquence), l'`episode.json` le dit lui-même.
- **zero** : tient (suite du scénario reconstitué ; le 5 s est l'intervalle réglementaire).
- **reponse** : tient. « Le rotor se relance » : chaque cycle redémarre par une montée de 3 s.
- **chute** : tient.
- **comment** : **à corriger (léger)** : « Tu restes » sans lieu.
- **like** : tient.
- **abo** : tient.
- **boucle** : tient.

## Phrases de remplacement

- **repos** : « Elle attend, des semaines. Demain, premier mercredi du mois : à midi ou autour, elle fait son test. Un seul cycle. Mais le jour de l'alerte… son cycle finit. »
  vo : « Elle attend, des semaines. Demain, premier mercredi du mois : à midi ou autour, elle fait son test. Un seul cycle. Mais le jour de l'alerte... son cycle finit. »
- **comment** : « Et quand elle se tait pour de bon, tu fais quoi ? Tu restes à l'abri : la fin, c'est 30 secondes d'un son continu. En commentaire : demain, chez toi, tu l'entends… ou rien ? » (vo : mêmes mots et mêmes pauses)
- **épinglé** : « Une étude dans les Bouches-du-Rhône, citée par le Sénat : la sirène n'alerterait que 35 % des habitants. Toi, demain : tu l'entends, ou rien ? »

## Image : ce que la phrase la plus difficile demande à la 3D

`zero` → `reponse` : cinq secondes de silence lisibles (rotor qui ralentit à l'arrêt, chrono 0→5) puis relance de 3 s. L'image ne doit pas montrer un enregistrement ou une séquence « de Rouen », ni toutes les sirènes de la ville sonnant : deux sirènes au plus, et la 3D reste « un signal réglementaire reconstitué ». `principe` : 8 trous sur le rotor face à 8 trous du stator, présentés comme le cas général, sans modèle de constructeur.

## Reste ouvert

- Ce qu'ont réellement joué les sirènes de Rouen (cycles, fin d'alerte) : non trouvé ; rapport CGE/CGEDD de mai 2020 non lu.
- « Demain » dépend de la date de sortie (mardi 01/12) ; communiqué préfectoral de décembre 2026 non trouvé.
- Pages Légifrance et Intérieur non ouvertes (arrêté lu via AIDA, consignes via synthèses de recherche).
- Horaire exact national du test (12 h 00 ou 12 h 15 selon les départements) : d'où « ou autour ».
