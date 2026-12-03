# 067 — Contre-vérification du script (freinage d'urgence)

Requêtes web : 12 sur 12 (court, plafond atteint). Texte dit lu dans `episode.json` → `beats[].vo`.

## Verdict

**1 phrase à corriger** (`repos` : « de vingt à soixante » se lit comme une limite haute alors que 20-60 km/h est un minimum exigé). Trois phrases tiennent avec une réserve à connaître (`promesse`, `principe`, `comment`). Le reste tient. Rien de faux dans les chiffres ; l'annonce du 068 tient mot pour mot.

## Points demandés

**1. « Depuis juillet, toute voiture neuve doit en être capable » : VRAI au 07/12/2026, en France.**
J'ai extrait le PDF mis en page du JO (EUR-Lex 32019R2144, annexe II, p. L 325/26-27 et notes p. L 325/31), pas le texte aplati.
- Ligne **B4** « Advanced emergency braking for pedestrian and cyclist » : une marque **C** dans la colonne M1 et une dans la colonne N1 (deux marques seulement, espacées exactement comme M1 → N1 dans l'en-tête ; aucune en M2/M3/N2/N3). Ligne **C9** (véhicules légers) : marque **B** en M1 et N1.
- Note C, mot pour mot : « Date for refusal to grant EU type-approval: 7 July 2024 » ; « Date for the prohibition of the registration of vehicles, as well as the placing on the market and entry into service of components and separate technical units: **7 July 2026** ». Note B : 6 juillet 2022 (types) puis 7 juillet 2024 (immatriculation) : c'est l'AEB véhicule/véhicule.
- Article 16 : à compter des dates de l'annexe II, les autorités refusent la réception des types non conformes, déclarent invalides les certificats de conformité des véhicules neufs et **interdisent leur immatriculation**. Règlement directement applicable en France (service-public.gouv.fr A18954 : « tous les véhicules neufs » ; les voitures en circulation n'ont rien à faire).
- Donc : depuis le 7 juillet 2026, plus de voiture neuve M1/N1 immatriculée sans AEB piétons/cyclistes. Le dossier de faits avait bien déduit les colonnes ; c'est confirmé.
- Réserves (à garder dans `sources`, pas à dire) : « toute » ignore les dérogations habituelles (fin de série, petites séries, service-public : « petites séries de moins de 1 500 véhicules » restent à la phase 2 pour certaines mesures ; je n'ai pas pu dire si B4 en fait partie). « En être capable » est exact : la loi exige le système, pas qu'il évite l'accident. Durée de vie : « depuis juillet » reste vrai tout 2026-2027 ; ambigu après.

**2. Caméra et calculateur.**
- « Sa caméra compare cette forme à celles qu'elle a apprises : piéton » : tient. Le brevet US 10 444 346 (lu en entier sur Google Patents, plus un résumé) dit que l'ECU « classifie l'objet comme piéton sur la base d'une comparaison des informations vidéo avec une base de données », classifieur « préprogrammé par apprentissage automatique », base qui « peut contenir une pluralité de modèles d'images de piétons et d'autres objets ». Je n'ai pas vu le nom du déposant dans l'extrait : le script ne nomme aucune marque, donc sans conséquence ; ne pas écrire « Bosch » à l'image sans l'avoir. Bosch (page caméra) confirme « algorithmes classiques + IA ». Simplification honnête : les réseaux récents ne « comparent » pas à des formes stockées ; « apprises » est le bon mot. L'image ne doit pas montrer une planche de silhouettes figées comme un catalogue exhaustif (juste « reconstitué »).
- « Le calculateur divise la distance par ta vitesse : le temps avant le choc » : tient pour ce film. TTC = distance ÷ vitesse de **rapprochement** ; pour un piéton qui traverse, la vitesse de rapprochement est à très peu près la tienne. Ne pas ajouter « à un humain près » : les constructeurs ne publient pas leur calcul (ils utilisent aussi la décélération requise) ; le script ne prétend pas le contraire. « Il le compare à ce qu'il faut pour t'arrêter » est la bonne idée, simplifiée.

**3. « À cinquante, environ dix-neuf mètres » : tient.** 50 km/h = 13,89 m/s ; v²/2a = 192,9/10 = 19,3 m à 5,0 m/s². Le 5,0 m/s² est bien la valeur du R152 5.2.2.2 (relu sur le texte UE 2024/2497 : « a braking demand of at least 5.0 m/s² to the service braking system »). C'est donc la distance **au minimum exigé** : un vrai freinage plein fait moins (≈ 12-14 m), mais sur chaussée mouillée (la scène) 5-6 m/s² est réaliste, donc « environ » est juste. La phrase ne dit pas que la voiture met 19 m à s'arrêter en vrai ; l'image (bande des 19 m) ne doit pas non plus afficher 19 m comme « la distance réelle ».

**4. Menu et rallumage : tient.** R152 (UE 2024/2497), 5.4 relu : s'il y a une commande, la fonction est « rétablie à chaque nouveau démarrage du moteur ou cycle de marche » (hors redémarrage automatique stop/start), coupure impossible avec moins de deux actions volontaires (5.4.1.2), impossible au-dessus de 10 km/h (5.4.1.4), signal optique constant (5.4.3). Réserves : (a) le règlement **n'oblige pas** à prévoir une coupure : certaines voitures n'en ont pas, donc « dans le menu » est une hypothèse sur la voiture du spectateur (la question reste valable, la réponse « je n'ai pas l'option » viendra en commentaire) ; (b) **hors script** : le dossier de faits, la légende épinglée (« un voyant jaune reste allumé ») et la description YouTube disent « voyant jaune » ; le texte dit seulement « signal optique constant » (le voyant jaune de défaut « peut » servir). À remplacer par « un voyant reste allumé » dans `post.pinned` et `post.youtube.description`.

**5. Annonce du 068 : tient.** Ligne de source recopiée (fiche technique A330 du ministère des Armées, PDF `defense.gouv.fr/sites/default/files/air/Fiche technique A330.pdf`, section NACELLES DE RAVITAILLEMENT, extraite en local) : « Deux nacelles de ravitaillement en vol sont installées en bout d'aile, déployant chacune un tuyau de 27m de long et un panier, dans lequel le chasseur introduit sa perche. » Le « 27 » n'est pas contredit (un reportage dit « une vingtaine », le ministère prévaut). « Au bout de l'aile » = « en bout d'aile » ; « avion de ligne » : l'A330 MRTT est un avion de ligne militarisé, accepté par le 068 ; « attend ton Rafale » : le tuyau se déploie en vol, ne rien montrer au sol à l'image.

## Phrase par phrase

- **accroche** « Ta voiture pile. Ton pied n'a pas bougé. Elle a freiné sans toi. » : tient. (« Pile » = elle s'arrête ; le film n'affirme jamais qu'elle évite toujours : voir « reste ouvert ».)
- **promesse** « Depuis juillet, toute voiture neuve doit en être capable. Comment sait-elle que c'est quelqu'un… pas un sac ? » : tient (point 1, réserve sur « toute »).
- **scene** « Rue mouillée, à cinquante. Un ballon roule entre deux voitures garées. Derrière lui, un enfant court. Toi, tu n'as rien vu… Elle, si. Trouve ce qui l'a vu. » : tient. « Elle, si » : le capteur ne voit pas à travers les voitures garées (Euro NCAP CPNCO : l'enfant est « obstrué » jusqu'à son apparition) ; ne pas montrer le radar ou la caméra voyant l'enfant **avant** qu'il sorte de derrière les voitures.
- **ouvre** « Alors… on l'ouvre. » : tient.
- **eclate** « Dans ta calandre, un radar : la distance, la vitesse. Derrière le pare-brise, une caméra : elle trie ce qu'elle voit. Au milieu… le cœur : un calculateur. » : tient (Bosch : radar en pare-chocs ou calandre selon le modèle, caméra haut de pare-brise qui « détecte et classe » ; la fusion se fait dans un calculateur ; en réalité la fusion est parfois dans le boîtier de la caméra : simplification acceptable).
- **principe** « Pourquoi ça marche ? Le calculateur divise la distance par ta vitesse : le temps avant le choc. Il le compare à ce qu'il faut pour t'arrêter : à cinquante, environ dix-neuf mètres. » : tient (points 2 et 3). Le temps est comparé à des **mètres** : on entend « il compare à la distance d'arrêt » ; acceptable.
- **repos** « De vingt à soixante kilomètres-heure, elle guette les piétons. » : **à corriger** : le règlement dit « au moins entre 20 et 60 km/h » (5.2.2.3, « at least within the vehicle speed range between 20 km/h and 60 km/h ») ; Euro NCAP teste dès 10 km/h ; au-delà de 60 beaucoup de voitures freinent encore. La phrase laisse entendre qu'en dehors elle dort : faux par défaut de précision. « Elle n'agit que si toi, tu ne réagis pas. » : tient (R152 intro : freine « si le conducteur ne répond pas » ; il reprend la main à tout moment). « Et ton pied… n'a pas bougé. » : tient.
- **zero** « Le ballon passe. L'enfant sort d'entre les voitures. Il court. Droit devant ton capot. » : tient.
- **reponse** « Le radar : ça traverse. La caméra : un piéton. Le calculateur : trop court. Une alerte. Les freins serrent. Sans ton pied. Et ta voiture… pile. » : tient. « Le radar : ça traverse » est une simplification (un radar donne distance et vitesse radiale ; c'est le suivi de la cible qui dit qu'elle traverse) : à l'image, l'écho se déplace, il ne « reconnaît » rien. Alerte puis freinage : conforme à 5.2.2.1-2.
- **chute** « Voilà son secret : elle ne sait pas que c'est un enfant. Elle calcule qu'il ne te reste plus assez de temps. » : tient (elle classe « piéton » ; aucune source ne dit qu'elle distingue l'âge).
- **comment** « Alors, quelqu'un… ou un sac ? Sa caméra compare cette forme à celles qu'elle a apprises : piéton. En commentaire : dans le menu de ta voiture, l'aide au freinage d'urgence… activée, ou coupée ? » : tient (points 2 et 4). La réponse « piéton » est un mot de classe, cohérent avec la chute ; la question est fermée, deux camps.
- **like** « Like : pour ton ami qui la coupe à chaque démarrage. » : tient (elle se rétablit à chaque démarrage, donc un ami qui la coupe doit recommencer à chaque fois ; la coupure suppose que sa voiture le permette).
- **abo** « Abonne-toi : prochain dossier, au bout de l'aile d'un avion de ligne, un tuyau de vingt-sept mètres attend ton Rafale. » : tient (point 5).
- **boucle** « En bas, sous la pluie, » : tient pour les faits (la scène est mouillée). Voir « reste ouvert ».

## Phrase de remplacement

- **repos** : « De vingt à soixante kilomètres-heure, elle guette les piétons. » → « De vingt à soixante kilomètres-heure au moins, elle guette les piétons. » (même rôle, +2 mots ; si la longueur du beat est comptée à la lettre : « Dès vingt kilomètres-heure, elle guette les piétons. », 7 mots, vrai aussi). `text` à tenir identique mot pour mot dans `vo`. Les repères `repos:` sur « soixante » restent valables dans la première variante.

## Reste ouvert

- « Ta voiture… pile » (accroche et reponse) : sur la scène Euro NCAP à 50 km/h, beaucoup de voitures **atténuent** sans éviter l'impact (le dossier : « évite ou atténue »). Le film ne l'affirme pas comme règle ; à garder dans le ton « scénario » et ne jamais le dire en légende (la légende dit « freine avant que ton pied ait bougé » : ok).
- Dérogations (fin de série, petites séries) non vérifiées pour B4 : « toute » est une simplification sans source contraire.
- « Un voyant jaune » dans l'épinglé et la description YouTube : remplacer par « un voyant » (point 4).
- La **boucle** : « En bas, sous la pluie, » est la queue de la scène, pas la queue de l'annonce du Rafale (règle : la boucle est la queue de l'annonce). Dite après « ton Rafale », elle se raccroche à « Ta voiture pile » sans lien avec le Rafale : question de montage, pas d'exactitude ; à signaler à l'orchestrateur.
- Marque du brevet US 10 444 346 non relue : ne pas la nommer.
- Saturation de l'angle : non vérifiée (dossier de faits).

## Sources relues cette fois

EUR-Lex 32019R2144 (PDF EN du JO, annexe II et notes B et C, extraits en local) ; EUR-Lex 2024/2497 (R152 série 02, 5.2.2.2, 5.2.2.3, 5.4) ; service-public.gouv.fr A18954 ; Google Patents US 10 444 346 ; fiche technique A330 du ministère des Armées (defense.gouv.fr, PDF extrait en local).

## 07/12 — accroche en énigme (accroche, promesse, hookTitle)

- **accroche** « Ta voiture pile. Sans toi. Et elle ne sait pas que c'est un enfant. » : **OK**. Vrai et honnête au sens où le dossier le pose : la caméra classe « piéton » (brevet US 10 444 346, Bosch), aucune source ne dit qu'elle distingue l'âge. C'est une absence de source, pas une preuve que nul système ne le fait ; la phrase décrit le mécanisme du film (classe + temps avant choc), et la chute la reprend. Garde-fou : à l'image, ne jamais montrer un « ENFANT DÉTECTÉ » ; l'étiquette est « PIÉTON ». « Pile sans toi » : exact seulement si le conducteur ne réagit pas, entre 20 et 60 km/h (la scène et le repos le disent).
- **promesse** « Depuis juillet, toute voiture neuve doit en être capable. » : **OK** (7 juillet 2026, GSR2 annexe II ligne B4, vrai au 07/12/2026 ; « toute » ignore les petites séries, « capable » est exact). « Comment sait-elle que c'est quelqu'un… pas un sac ? » : OK.
- **hookTitle** « Freinage auto / pile sans toi » : **OK**.
- Aucune requête web nécessaire. Reste ouvert : dérogation petites séries (non vérifiée).
