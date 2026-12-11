# 074 — La vitre électrique : elle ne sent pas ton doigt, elle sent son moteur forcer

**Dédoublonnage (fait en premier).** Recherche web sur tiktok.com / instagram.com / youtube.com, sans être connecté : aucun explicatif francophone de l'anti-pincement trouvé. Ce qui sort : des tutoriels de réparation (Peugeot 307, 208, « vitre qui ne remonte plus »), une vidéo FR « Évaluation de la sécurité de la fonction anti-pincement d'une vitre électrique » (YouTube, de type technique/essai, non ouverte : chaîne et contenu non lus), des vidéos en anglais. TikTok n'est pas indexé : la vérification est **partielle**, à refaire à la main sur l'app avant le tournage de l'accroche.

## Verdict sur l'angle

**Tient, avec un retournement.** « Ton doigt est coincé : elle redescend toute seule » est vécu (ou connu) par tous et jamais expliqué. L'angle le plus fort n'est pas « elle te protège » mais **« elle ne sent pas ton doigt »** : aucun capteur sur la vitre, elle devine l'obstacle au moteur qui force [P AN7559 : mesures « indirectes »]. Et **la protection n'est pas toujours là** : la règle ne l'impose pas (alternative : interrupteur à tenir) ; l'interrupteur à mi-course, un objet sous 4 mm, une batterie débranchée la coupent. Pas « vu et revu » en français, à ma recherche.
- **Spectacle** : passe. Une glace qui monte (événement physique en cours, lisible sans le son) sur un doigt/une tige, s'arrête, redescend. Première image : la glace de dessous, en contre-jour, qui monte vers un petit poing d'enfant posé sur le haut de la porte.
- **Histoire** : passe si on prend l'enfant à l'arrière : un danger (quelques secondes), un doigt, une raison de l'envoyer (« regarde ton interrupteur »). Statistique réelle pour l'enjeu : NHTSA, ≈ 1,5 décès par an aux États-Unis (1999-2002) par fermeture accidentelle [P, ci-dessous].

## La scène

- **Cas réel daté** : pas de cas nommé trouvé. **Scénario typique sourcé** : NHTSA (règle finale du 15/09/2004) : des occupants, surtout des enfants, ferment la vitre sur eux ou sur d'autres en s'appuyant, s'agenouillant ou se tenant sur l'interrupteur ; « en moyenne ≈ 1,5 décès par an (1999-2002), 5 en 1998 » ; quasi tous les véhicules concernés avaient des interrupteurs **à bascule ou à levier** (rocker/toggle), bien plus sensibles que ceux qu'on **tire** pour fermer [P, Federal Register vol. 69 n° 178, lu en PDF]. Chiffres **américains**.
- **À montrer** : la glace (verre) et son joint ; un doigt/tige de test (le règlement parle de tige cylindrique semi-rigide, diamètre 4 à 200 mm) ; l'interrupteur tiré vs poussé ; la zone de 200 mm à 4 mm au-dessus du bord de la glace ; le recul.

## Le système qui sauve

Un **dispositif d'inversion automatique** (« anti-pincement ») : la glace s'arrête et redescend avant de serrer à plus de 100 N [P R21 5.8.3.1.1]. Il est dans le calculateur de porte et le moteur du lève-vitre. **Mais** : il est facultatif au sens du règlement. R21 5.8.3 : si la vitre en a un, les restrictions de 5.8.2 ne s'appliquent plus ; sans lui, la fermeture n'est permise que dans des cas encadrés (clé de contact, main continue sur l'interrupteur, etc.) [P]. La fermeture « d'un coup » (one-touch) n'est permise sans inverseur que pour la vitre conducteur [P R21 5.8.2.9]. Les interrupteurs « doivent exiger une activation continue sauf… » [P 5.8.4.1].

## Le mécanisme ouvert

Pièces (mots de pro) — [P] AN7559 fig. 2 + EP1271739 + Kia/Polestar : **moteur à courant continu à balais** (+ capteurs à effet Hall, deux sur le banc Microchip) ; **vis sans fin** (réducteur) ; **accouplement flexible** (élasticité du transmetteur) ; **poulie / tambour et câble gainé** (ou ressort tendeur dans le brevet) ; **glissières** (rails) ; **glace** (verre, masse = inertie) ; **calculateur de porte** (microcontrôleur qui mesure courant et vitesse). Matières et tailles : non sourcées ; l'image reconstitue.

Ordre des événements [P AN7559] : la glace monte ; une résistance **ralentit la vitesse** (dérivée de vitesse négative) et **fait monter le courant** (couple = K × courant) ; le calculateur « gèle » sa référence de courant, compare le courant mesuré à « référence + marge » ; au-dessus : pincement déclaré, **arrêt puis inversion** du moteur. Le seuil est adaptatif (vieillissement, gel, humidité font varier les frottements). Le courant de référence est moyenné sur 8 mesures [P].
- **Recul** : règle : jusqu'à une position qui laisse passer une tige de 200 mm, OU la position de départ, OU au moins 50 mm plus ouverte qu'à l'inversion [P R21 5.8.3.1.2]. Constructeurs : Polestar ≈ 50 mm [P notice] ; Kia ≈ 30 cm [P notice, modèle EV].
- **Zone** : 200 mm → 4 mm au-dessus du bord haut de la glace. Sous 4 mm, rien n'est exigé [P R21 5.8.2.7 + 5.8.3.1.1] ; Kia : un objet de moins de 4 mm de diamètre peut ne pas être détecté [P notice].
- **Délais en ms** : non trouvés à la source → ne pas en dire.
- **Pourquoi ça marche (beat `principe`)** : le moteur est un doigt invisible : plus la glace est freinée, plus il tire de courant, et le couple suit le courant. Le règlement fixe le seuil : **inverser avant 100 N**, ≈ le poids de 10 kg [O : 100 N / 9,81]. Test : une tige à ressort de **10 N/mm** [P R21 5.8.3.1.3, « 10 ± 0,5 N/mm »] : 100 N = **10 mm de compression** [calcul, O].
- **Alternatives** : capteurs sans contact (infrarouge, ultrasons) existent, mais coûtent plus [P AN7559]. NHTSA 2004 : « pas de véhicule certifié S5 à notre connaissance » (le pare-feu S5 est facultatif).

## Chiffres

| Chiffre | Source | Niveau |
| --- | --- | --- |
| Inverser avant un pincement > 100 N | R21 5.8.3.1.1 (PDF MLIT, version non datée) ; directive 2000/4/CE point 5.8.3.1 (EUR-Lex, abrogée 2014) ; 49 CFR 571.118 S5.1 (ecfr) | [P] |
| Zone 200 mm à 4 mm | R21 ; 2000/4/CE ; FMVSS 118 S8.1 (tiges 4-200 mm) | [P] |
| Rigidité de la tige : 10 ± 0,5 N/mm (R21) ; FMVSS : ≥ 65 N/mm (≤ 25 mm) et ≥ 20 N/mm (> 25 mm) | R21 [P] ; FMVSS (relevé NHTSA via recherche) [S] | |
| Recul mini : tige 200 mm, ou départ, ou +50 mm | R21 5.8.3.1.2 | [P] |
| Fermeture à distance ≤ 6 m, ≤ 11 m si ligne de vue | R21 5.8.2.8 ; FMVSS S4(d) 6 m | [P] |
| Vitre sans porte à cadre, fermeture auto : ouverture max 12 mm | R21 5.8.2 | [P] |
| ≈ 1,5 décès/an (US, 1999-2002), 5 en 1998 | Federal Register 15/09/2004 | [P] |
| Recul Polestar ≈ 50 mm ; Kia ≈ 30 cm ; Kia : un second appui < 5 s annule l'anti-pincement | notices | [P] |
| 100 N ≈ 10 kg ; 10 mm de ressort | calcul | [O] |

## Ce qui retourne une idée reçue (chutes candidates)

1. « Elle ne sent pas ton doigt. Elle sent son moteur forcer. » [P AN7559 : mesure indirecte, courant et vitesse].
2. « La loi n'oblige pas ta vitre à reculer. Elle l'oblige à reculer **ou** à te faire tenir l'interrupteur. » [P R21 5.8.2-5.8.4].
3. « Sous 4 millimètres, elle ne recule pas. » [P R21 / Kia]. Moins fort.

## La question du commentaire (fermée, deux camps, un mot)

- « Ton interrupteur de vitre : tu le **tires** pour fermer, ou tu le **pousses** ? » (lecture faisable chez soi ; « pousser/bascule » = le type sensible aux appuis accidentels [P NHTSA]).
- « Vitre passager : d'un coup, ou tu **tiens** ? »
- « Tes vitres arrière : l'interrupteur enfant, **activé** ou pas ? » (R21 5.8.5 : interrupteur conducteur de coupure des vitres arrière, symbole ISO 2575 [P]).

## Le réflexe (point 4 du lot) — une phrase

Ce soir : « Tire ton interrupteur à fond d'un coup : c'est ce mode qui recule sur un obstacle ; à mi-course, tu tiens la vitre, et chez Kia l'anti-pincement n'y joue plus. » [P notice Kia, seul constructeur lu qui le dit ; généraliser par R21 5.8.4.1 : tenue continue exigée sans inverseur]. **Secours** (si un spectateur change sa batterie) : « Batterie débranchée, la vitre perd sa position : réinitialise-la (Polestar 2 : vitre fermée, tirer trois fois l'interrupteur vers le haut) » [P notices Polestar, Volvo via recherche ; Volvo non lue : 403]. Ne pas généraliser la procédure : « ta notice dit la tienne ».
Sinon : « La prochaine fois que la vitre remonte d'un coup, tu sauras qu'elle compte tes tours de moteur. » (principe, [S]).

## L'histoire du système

Vitres électriques : Packard 180, automne 1940 (système électro-hydraulique), Lincoln 1941, tout électrique chez Chrysler Imperial 1951 [S jalopnik/wikipédia via recherche]. Règles anti-pincement : FMVSS 118 (US, mise à jour 2004, effet 15/09/2004) ; directive européenne 74/60/CEE modifiée par 2000/4/CE (application nouveaux types 08/04/2002, nouveaux véhicules 08/04/2003) [P EUR-Lex] ; aujourd'hui R21 ONU. Premier brevet anti-pincement : non trouvé, ne pas dire.

## Pour l'annonce

Phrase (15 mots) : « Prochain dossier : ta vitre de voiture ne sent pas ton doigt, et pourtant elle redescend. »
Un seul fait sûr (fin du 073) : « La règle impose à ta vitre de reculer avant de serrer à 100 newtons, environ dix kilos. »

## À ne pas dire

- « Capteur de couple » : un blog de pièces le dit, c'est une simplification ; la source parle de courant + capteurs à effet Hall [S/P].
- « Toutes les vitres ont l'anti-pincement » : faux ; facultatif réglementairement.
- « Elle recule de X cm » : 50 mm (Polestar), 30 cm (Kia EV), mini réglementaire +50 mm ; pas un chiffre universel.
- Un temps de réaction en ms, une « ondulation du courant » pour tel modèle : non sourcé par modèle (le comptage d'ondulation est une technique réelle [S TI/Microchip, non ouvert à la source]).
- 1,5 décès par an : États-Unis seulement, 1999-2002.
- La procédure de réinitialisation varie par marque : jamais « 3 fois vers le haut » en général.
- La directive 2000/4/CE est abrogée (2014) : citer R21 pour le présent.

## Ce que la voix peut dire

1. Ton doigt est coincé. La vitre redescend.
2. Elle ne sent pas ton doigt.
3. Il n'y a aucun capteur sur la glace.
4. C'est le moteur qui parle.
5. Plus il force, plus il tire de courant.
6. La règle fixe la limite : cent newtons.
7. Cent newtons, ça fait environ dix kilos.
8. Au-delà, elle recule avant d'écraser.
9. Sous quatre millimètres, rien n'est exigé.
10. La loi n'impose pas ce recul : elle impose cela, ou un interrupteur qu'on tient.

## Sources (ce qui a été lu)

- UN R21, copie MLIT : https://www.mlit.go.jp/jidosha/un/UN_R021.pdf — texte extrait localement, 5.8.2 à 5.8.7 lus (100 N, 200→4 mm, recul, 10 N/mm, 6/11 m, 12 mm) ; série d'amendements non lisible, à citer « R21 » sans millésime. [P]
- Directive 2000/4/CE : https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32000L0004 — lue (résumé du lecteur web) ; abrogée 31/10/2014. [P]
- 49 CFR 571.118 : https://www.ecfr.gov/current/title-49/part-571/section-571.118 — S5.1 100 N, S8.1 4-200 mm lus ; rigidités des tiges 65/20 N/mm non confirmées (recherche). [P/S]
- Federal Register 15/09/2004 : https://www.govinfo.gov/content/pkg/FR-2004-09-15/pdf/04-20714.pdf — lu (1,5 décès/an, commutateurs). [P]
- Microchip AVR480 / AN7559 : https://mikrocontroller.net/attachment/321774/doc7559.pdf — lu (courant, vitesse, Hall, 4-200 mm, 100 N, 8 mesures). La page microchip.com : 403. [P]
- Polestar 2 (antipincement + réinitialisation) : https://www.polestar.com/fr/manual/polestar-2/2025/article/8cbf3b7353282099c0a80151289b378d/ et .../fce614be532828c7c0a801513c484aa6/ — lus. [P]
- Kia : https://ownersmanual.kia.com/full_webhelp/SG2KV/2025/fr_CA/topics/chapter5_10_1.html — lue (30 cm, 4 mm, 5 s, mi-course). [P]
- Volvo (xc60, réétalonnage après coupure batterie) : non lue : erreur 403 ; seulement résumé de recherche. evkx.net : non lue : 403. Brevet EP1271739 : seul le résumé lisible. Blog piecesetpneus (capteur de couple, calibrage) : lu, [S] faible.
- Histoire des vitres électriques : jalopnik, wikipédia, via résumés de recherche, non ouverts. [S]
