# 072 — Le feu rouge : « Tu arrives, il passe au vert. Ce n'est pas de la chance. »

Requêtes : 22 sur 30. **Vérification « déjà fait » : la recherche web n'indexe pas TikTok** (l'opérateur `site:tiktok.com` ne renvoie aucun résultat TikTok, trois formulations essayées, plus YouTube/Reels/Shorts). Aucune explication française du mécanisme (boucle, micro-régulation) trouvée, ni vidéo ni article de vulgarisation net : seulement des auto-écoles (radars de feu, feux « récompense »). **Preuve négative, partielle, non connecté : à revérifier à l'œil dans l'app avant le oui.**

## Verdict sur l'angle

**Tient, à ajuster d'un mot.** « Ce n'est pas de la chance » est vrai **là où il y a micro-régulation / feu à la demande** (carrefours calmes, nuit, heures creuses), pas à tous les feux : en circulation dense, c'est un plan de feux fixe (Cerema fiche 38, [P]). Dire « quand le carrefour est calme », jamais « tous les feux ».
- **Spectacle** : passe. Un carrefour vide, la nuit, tout est au rouge pour personne ; une voiture roule jusqu'au trait découpé devant la ligne, et le champ de la boucle (rayons X, sous l'asphalte) se déforme sous la masse de métal ; le vert tombe. Lisible sans le son dès la première image : voiture arrêtée, feu rouge, rectangle de fil lumineux sous les roues.
- **Histoire** : passe, par la menace : le cycliste ou le motard qui attend, attend, et le feu ne bouge pas. Raison de l'envoyer : « regarde les traits dans la route devant la ligne ».
- Sujet vu et revu ? Pas trouvé en français ; en anglais il est courant (voir « à ne pas dire » : ce n'est pas un argument).

## La scène

Scénario typique sourcé : à l'heure creuse, les feux **véhicules sont au rouge en l'absence de véhicules** ; une détection amont permet le vert « premier détecté, premier servi » (Cerema fiche 38, août 2021 [P], lue). Cas réel daté : aucun trouvé et aucun nécessaire. À montrer : traits rectangulaires/losanges découpés dans l'enrobé avant la ligne d'arrêt (visibles chez soi) ; coupe rayons X de la chaussée ; l'armoire (« contrôleur ») au coin du carrefour ; le cycliste sur la ligne.

## Le système qui sauve

Le **contrôleur de carrefour à feux** (l'armoire grise) lit des détecteurs et décide du plan de feux. Il est soumis à l'arrêté du 18 juin 2003 (attestation de conformité) qui impose NF EN 12675 et NF P 99-100 (sécurités fonctionnelles) [P, Légifrance lu]. Il est dans tous les carrefours à feux ; la micro-régulation est une option de programmation, « mode adapté aux heures creuses », commutable par calendrier ou par le système central (fiche 38 [P]).

## Le mécanisme ouvert

Pièces (mots de pro) :
1. **Boucle de détection (boucle électromagnétique)** : câble isolé noyé dans une saignée sciée dans l'enrobé, refermée au mastic/résine. Matière cuivre [S : snippet Ornikar « fil de cuivre noyé dans la chaussée », page 403, non lue]. Nombre de spires et taille : **non sourcés, ne pas chiffrer**.
2. **Câble de liaison** vers le **coffret/chambre de tirage**, puis l'armoire.
3. **Détecteur à boucle** (carte électronique dans l'armoire) : alimente la boucle, mesure la fréquence.
4. **Circuit oscillant** : boucle + électronique forment un circuit accordé ; le détecteur mesure sa fréquence de résonance [P : fiche fabricant Pepperl+Fuchs LC10-2-D lue : « les véhicules qui entrent dans la boucle inductive changent la fréquence de résonance », le microprocesseur la mesure et se recale en continu pour la température, l'humidité, le vieillissement].
5. **Contrôleur de carrefour** : reçoit une **demande**, décide la phase.
6. **Feux** (tête de feu, mât), plus **détection en pied de feu** (juste avant la ligne) et **détection amont** (plus loin pour anticiper) (fiche 38 [P]).
7. Autres capteurs : **hyperfréquence (radar) sur le mât** (réduit le génie civil et les risques de coupure lors des travaux), **vidéo**, **thermique** ; piétons : **bouton-poussoir** ou caméra (fiche 38 [P]).

Ordre des événements (fiche 38 [P]) : repos au rouge intégral → véhicule détecté en amont → **le point de repos est quitté T secondes après la détection** (T calculé pour que le véhicule n'ait pas à s'arrêter, comme pour une onde verte) → vert **≥ 6 s « conformément à la réglementation »** (fiche) ; prolongé tant que l'intervalle entre deux véhicules reste sous un **intervalle critique**, jusqu'à un vert maximum. Détection piéton/cycliste : repos libéré **immédiatement**. Limite : « on pourra retenir le chiffre de **200 usagers par heure** » comme limite haute du mode (cycle minimal ≈ 40 s, 180 phases/h) [P].

**Pourquoi ça marche (beat `principe`)** : un courant alternatif dans la boucle crée un champ ; le métal d'une voiture y fait naître des courants (de Foucault) qui **font baisser l'inductance**, donc **monter la fréquence** du circuit ; le détecteur sent ce décalage. Ordre de grandeur : fréquence de travail **de ≈ 10 à 200 kHz selon le modèle** [S Wikipedia « Induction loop »/« Loop detector », lu ; fabricant : fourchette plus étroite non lue directement] ; **−2 % d'inductance ≈ +1 % de fréquence** [O : extrait de brevet vu en résultat de recherche, non lu à la source].

## Chiffres

- Vert ≥ 6 s : Cerema fiche 38 [P].
- 200 usagers/h limite haute de la micro-régulation ; cycle minimal ≈ 40 s ; 180 phases/h : fiche 38 [P].
- Distance de détection d'un radar Doppler sur mât : « ne peut guère dépasser 100 m » (fiche Cerema, citée par un résumé de recherche, fiche 37 non ouverte : 404) [S].
- 10–200 kHz : [S]. −2 % L → +1 % f : [O].
- Dérive de base de temps > 5 % pendant 15 s → passage en clignotant de sécurité (arrêté 18/06/2003, annexe II, tel que résumé par l'outil de lecture de Légifrance) [P, à reconfirmer avant d'en parler].
- Amende franchissement de rouge 135 €, 4 points : [S, recherches ; hors film].

## Ce qui retourne une idée reçue (chutes candidates)

1. « Le feu ne te voit pas : il sent le métal. » (principe, [P])
2. « Il n'attend pas que tu arrives : il t'a senti 100 m avant. » (détection amont ; **à dire seulement « avant d'arriver »**, 100 m = plafond d'un radar, pas d'une boucle)
3. « Le vert n'était pas un cadeau : il était calculé pour que tu n'aies pas à t'arrêter. » (le T de la fiche 38, [P])

## Menace de l'acte 3 : ce que le capteur voit mal

- Documenté : une boucle est « assez grossière », petites masses de métal ignorées, donc **vélos, scooters, motos arrêtés peuvent n'être pas détectés** ; la plupart des boucles se règlent (sensibilité) [S Wikipedia, mention « citation needed » sur le réglage ; non vu à la source française].
- France : la fiche 38 prévoit pour les cyclistes un **capteur thermique ou vidéo près du feu**, pas une boucle, et libère le repos immédiatement [P]. Une charte FFVélo Essonne 2025 pose la question « quid des vélos tout carbone ? » pour un carrefour sans sas à capteurs au sol [S, snippet, non lue]. Rapport de référence : Sauvaget & Aurand, *La prise en compte des vélos dans les intersections* (CERTU/ENTPE, 1999), propose un cahier des charges de détection : **non lu (HAL bloqué)**.
- **Non documenté en France (rien trouvé)** : marquage « place-toi ici », règle de repli « rappel maximal », clignotant en cas de non-détection. Aux États-Unis, 21 États ont des lois « dead red » [S Wikipedia] ; en France, **aucune** exception trouvée : passer au rouge reste une infraction. Le film ne doit pas suggérer de passer.
- Boucle coupée : fiche 38 [P] cite « les risques de coupure de la transmission liés aux fréquents travaux de voirie en ville ».
- Sécurité du contrôleur : empêche vert-vert conflictuels, vert sans rouge opposé, séquence interdite ; en défaut grave : **orange clignotant** (annexe II de l'arrêté 2003 [P, résumé]). Le terme « conflit de vert » n'est pas lu dans une source : à n'employer que si vérifié.

## La question du commentaire (candidates, fermées)

1. « Au feu, tu t'arrêtes sur le trait découpé… ou avant ? » (réponse : « Dessus » / « Avant ») ; lecture faisable chez soi, une réponse fait peur (« avant » = le feu t'ignore peut-être).
2. « À vélo, le feu te voit : oui ou non ? » 
3. « Ton feu du coin : il attend les voitures ou il tourne tout seul ? »

## L'histoire du système

Boucle inductive : brevets dès les années 1960 (fiche FR1501393A, détecteur à boucle inductive, [S, titre vu seulement]). France : vocabulaire « micro-régulation » et fiches Cerema n°37-38 d'août 2021. Contrôleurs régis par l'arrêté du 18/06/2003. Dates et inventeur précis : non vérifiés.

## Pour l'annonce

Phrase (après « Abonne-toi : », 16 mots) : « Prochain dossier : un fil de cuivre noyé sous l'asphalte décide quand ton feu passe au vert. »
Un fait sûr pour la fin du 071 : « Au feu, ce n'est pas toi qui es vu : c'est le métal de ta voiture, par un fil sous la route. » (principe [P] ; « parfois une caméra ou un radar » est vrai aussi : dire « souvent »).

## À ne pas dire

- « Tous les feux détectent » : faux, le plan fixe domine quand il y a du trafic.
- « Les appels de phares font passer le feu » : non fondé par les sources lues (un site local le traite, non lu).
- Confondre avec le **radar de feu rouge** (qui utilise aussi des capteurs/boucles pour verbaliser) et le **feu récompense/comportemental** (radar de vitesse : tu passes au vert si tu respectes la limite, rare, Cerema fiche 37).
- Chiffres de spires, taille de boucle, profondeur de sciage, fréquence « typique » en France : non sourcés ; ne pas annoncer.
- Fréquence 10–200 kHz et « 2 % ≈ 1 % » : ordres de grandeur seulement. « Vélo carbone invisible » : plausible (non-métal), non prouvé par une source française lue ; dire « peu de métal ».
- Ne jamais inviter à passer au rouge ; l'angle « vélo bloqué » reste « il peut attendre longtemps ».
- Le caractère « jamais expliqué en français » est une absence de résultats, pas une preuve.

## Ce que la voix peut dire

1. La nuit, ton feu attend au rouge pour personne.
2. Tu arrives, et il passe au vert.
3. Sous ton pneu, un fil de cuivre noyé dans l'asphalte.
4. Il fait passer un courant alternatif, en permanence.
5. Ta voiture est du métal : elle change son champ.
6. Le détecteur sent ce décalage, et prévient le contrôleur.
7. Le contrôleur calcule : tu n'auras pas à t'arrêter.
8. Le vert dure six secondes au moins.
9. Un vélo a peu de métal : le feu peut l'ignorer.
10. Il ne te voit pas : il sent ton métal.

## Sources (ce qui a été lu)

- Cerema, fiche n°38 « Micro-régulation des feux », août 2021, copie ville-pontamarcq.fr/wp-content/uploads/Micro-regulation_feux.pdf : **lue en entier [P]**.
- Légifrance, arrêté du 18/06/2003 : https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000000231588 : lu (via outil, résumé) [P].
- Pepperl+Fuchs, LC10-2-D (190927_fra.pdf) : lue partiellement (principe, auto-compensation), plages de fréquence/inductance non confirmées [P-partiel].
- Wikipedia « Induction loop / Loop detector » : lues [S].
- **Non lues** : Cerema fiche 37 (404), IISR 6ᵉ partie (non ouverte), NF EN 12675 / NF P 99-100 (payantes, non lues), HAL Sauvaget & Aurand (erreur Anubis), core.ac.uk (403), Ornikar (403), FFVélo Essonne (snippet).
