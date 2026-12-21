# 084 — Contre-vérification (Le vol de voiture sans clé)

Relecture du 21/12 : 15 beats, titre-choc, `post` (légende, épinglé, Instagram, YouTube), phrase d'annonce du 085, `sources`, `voir`, `sons`. 7 requêtes web sur 12 (pièces de la clé, ADAC x2, L'argus, test.de, protection à distance, UWB).

## Verdict

**1 phrase du film à corriger (la chute, une nuance), 1 texte du `post` à corriger (l'épinglé, faux selon la source actuelle), 1 phrase de la description YouTube (même erreur), 2 lignes de `sources` à mettre à jour, 2 points d'image que la voix ne doit pas contredire.** Les 14 autres beats tiennent.

**Limite ferme : rien trouvé.** Ni matériel de voleur, ni fréquence, ni portée, ni étape, ni marque ou modèle vulnérable dans la voix, les textes, les `voir`, les `sons` ni les `sources` de l'`episode.json`. « L'appel est relayé jusqu'à l'entrée » reste au niveau du principe. Le pont de lumière est dit abstrait, sans objet ni silhouette. Je n'ai rien cherché de tout cela ; la page ADAC lue cite des marques, je ne les reprends pas.

## Points demandés

1. **Puce et antenne (éclaté, noté [O]) : tient, et passe de [O] à [S].** Des brevets d'accès passif (USPTO, consultés par recherche) décrivent une clé avec pile qui alimente un microcontrôleur ; une bobine basse fréquence réveille ce microcontrôleur à l'appel de la voiture ; la clé répond par code tournant. « Pile, puce, antenne » est donc juste, et « son oreille » aussi (la bobine d'écoute). Nuance : l'antenne sert aussi à répondre, et « au bout » ne suit pas l'ordre du signal (l'appel entre par l'antenne). C'est une image de récit, pas une erreur : la voix ne dit pas « le signal passe d'abord par la pile ». La `voir` montre « une petite bobine de cuivre » : cohérent. Pas de fréquence, pas de nombre de bobines dans la voix.
2. **« Elle a reconnu ta vraie clé » : tient.** Le code est vérifié, il n'est pas cassé (facts [S] ; brevets : codes tournants). Ce que la phrase laisse entendre : « la clé était là » ; c'est la chute qui rectifie (la clé reconnue n'est pas là, son appel est relayé). Cela ne vaut que pour ce type de vol, pas pour les autres vols sans effraction ; le film ne dit pas « tous ».
3. **« La voiture appelle, la clé répond ; si elle l'entend, elle la croit proche » : tient.** Appel basse portée puis réponse : brevets, arXiv 2305.09433. Réserve que la voix n'a pas à porter : certaines voitures estiment une position grossière (dedans / dehors) par la force du champ ; le relais recrée ce champ, donc l'idée « elle croit proche » reste vraie.
4. **Chrono et « 30 centimètres par milliardième de seconde » : tient.** 299 792 458 m/s = 29,98 cm par ns, dans l'air presque pareil [P, calcul]. « Une onde se chronomètre » est le principe du temps de vol que décrivent l'ADAC (page du 18/08/2026 : les puces UWB mesurent la distance par le temps de propagation) et arXiv [P]. Pas de correction.
5. **Ce que le climax montre du chrono : tient, sans laisser croire que toutes le font.** La voix dit « D'autres clés chronomètrent » : « d'autres », pas « les » ni « toutes ». Le temps de vol rend un relais simple détectable [P arXiv ; brevets]. Garde-fou à conserver : la voix ne dit nulle part « impossible » ; l'image du « refusé » (phares éteints, verrous baissés) ne doit pas devenir une porte blindée. L'ADAC (2026) dit que face à sa propre rallonge de signal la voiture n'ouvre plus avec l'UWB ; des chercheurs décrivent des attaques qui réduisent la distance mesurée ; une source dit que les mises en œuvre diffèrent. Donc « refusé » vrai pour le cas montré (détour simple), pas pour toutes les attaques ; la description YouTube le dit déjà (« bien plus difficile, pas impossible »).
6. **« Loin de la rue » : tient comme conseil, pas comme garantie.** L'ADAC (page lue) : « nicht in der Nähe von Außentüren », et loin des murs extérieurs et des fenêtres ; L'argus (lu) : « pas trop près des portes, des murs ou des fenêtres » ; police via test.de : jamais près de la porte d'entrée. Une source de consommateurs note que la distance aide mais ne bloque pas. La voix dit « Loin de la rue », sans promesse ; garde-le ainsi. Piège d'image : voir plus bas.
7. **Le test de la pochette dans l'épinglé : tient (la phrase « ça se vérifie près de ta voiture »), mais l'épinglé est à corriger pour l'alu.** Le test est un conseil de police rapporté par Stiftung Warentest (test.de) : « Nur wenn das Fahrzeug nicht öffnet, wenn Sie den "abgeschirmten" Schlüssel neben die Autotür halten, sind auch Diebe chancenlos ». L'ADAC dit « am besten ausprobieren ». Limite honnête, déjà au dossier : le test ne prouve pas que la pochette résiste à tout. Angle mort : pour que « elle reste fermée » prouve quelque chose, la voiture doit s'ouvrir avec la clé hors de la pochette ; la légende Instagram ne teste que le cas qui échoue (« si elle s'ouvre, change de pochette »), c'est juste.

## Phrase par phrase

- **accroche** « Ta voiture démarre sans toi. Ta clé dort dans l'entrée. » : tient. « Sans toi » vrai ; ne dit pas « sans personne ». Voir l'image plus bas.
- **promesse** « Rien de forcé : elle a reconnu ta vraie clé. Alors, ce soir… tu la poses où ? » : tient (points 2 et 6).
- **scene** « Ses phares s'allument. Dans dix secondes, elle est partie. Ta clé n'a pas bougé. » : tient comme scène, dit reconstituée dans `sources`. Aucune source ne chiffre la durée d'un vol : « dix secondes » est le compte à rebours de l'histoire, pas un fait. La légende et la description disent « scénario reconstitué », bien. Reste ouvert, pas de remplacement (le chrono est le cadre du format).
- **ouvre** « Alors… on l'ouvre. » : tient (phrase signature).
- **eclate** : tient (point 1).
- **principe** : tient (points 3 et 4). Une seule onde chronométrée, un seul chiffre.
- **repos** « Même immobile, ta clé peut répondre. Beaucoup de voitures ne chronomètrent pas. » : tient. L'ADAC (2026) juge les capteurs de mouvement peu fiables (vol possible avant la coupure) et demande une coupure à 5 minutes d'immobilité au plus ; il dit aussi qu'environ 30 % des 850 véhicules testés ont encore une faille, donc « beaucoup » est vrai (parc ancien compris). « Peut » est le bon mot.
- **seuil** « Si la tienne s'ouvre clé en poche… abonne-toi, la suite te concerne. » : tient (aucun fait).
- **zero** « Zéro. L'appel est relayé jusqu'à l'entrée. Ta clé répond. » : tient, au niveau du principe ; aucune méthode, aucun appareil.
- **reponse** « Code bon : elle démarre. D'autres clés chronomètrent. Le détour prend du temps… refusé. » : tient (point 5). « Démarre » : l'ouverture est le cas général, le démarrage dépend de la voiture ; le film l'a déjà dit dès l'accroche, pas de correction.
- **chute** « Ta voiture reconnaît ta clé. Sans chrono, elle ne sait pas où elle est. » : **à corriger (nuance)** : « ne sait pas où elle est » est trop fort ; la voiture estime une position grossière (dedans ou dehors, près ou non) par le champ de ses antennes ; ce qu'elle ne mesure pas, c'est la distance par le temps. Un pro lèverait le doigt. Même rôle, même cue (`chute:pas`).
- **comment** « Tu la poses où ? Loin de la rue. En commentaire : la tienne dort dans l'entrée… ou plus loin ? » : tient (point 6).
- **like** « Like : quelqu'un déplacera sa clé ce soir. » : tient.
- **abo** « Prochain dossier : ton avion descend. Ton pilote ne voit pas la piste. » : tient. Le dossier de faits du 085 dit : « ton pilote ne voit pas la piste » figure dans « ce que la voix peut dire » ; il interdit « sans pilote », « l'avion voit la piste », « zéro visibilité ». Rien de cela ici. Annonce sans réponse.
- **boucle** « Et pendant qu'il descend… » : tient (aucun fait) ; retombe sur « Ta voiture démarre sans toi ».
- **Titre-choc** « Voiture *volée* / clé chez toi » : tient, sous réserve : le vol n'est pas tout à fait « sans la clé » ; les deux lignes disent seulement que la clé est restée à la maison, vrai dans la scène.
- **Couverture** « Voiture volée, / clé à la maison » : tient.

## `post`

- **Légende TikTok** : tient. « Ce qu'elle oublie souvent de vérifier » : la voiture vérifie le code ; ce qu'elle ne vérifie pas, c'est la distance. Lisible, pas faux, mais « oublie » est flou ; sans correction obligatoire.
- **Épinglé** : **à corriger.** « Le papier d'alu ne protège pas ta clé, selon l'ADAC » vient de L'argus (2022), qui rapporte le jugement de l'ADAC. La page actuelle de l'ADAC (lue) dit l'inverse nuancé : le papier d'alu, la boîte en métal ou la casserole « kann funktionieren, wenn wirklich alle Strahlen abgeschirmt werden » ; « am besten ausprobieren ». Un lecteur qui lit la page de l'ADAC contredira l'épinglé. Le fait vrai, et utile, est la condition : l'alu ne marche que s'il bloque tout.
- **Instagram** : tient. « Si tu as une pochette anti-ondes, teste-la… Si elle s'ouvre, change de pochette. » : fidèle à la police via test.de. « Regarde dans ton manuel si le mains libres se désactive » : vrai sur certains modèles (L'argus, ADAC).
- **YouTube, titre** : tient. **Description** : **à corriger une phrase** : « Le papier d'aluminium est jugé inefficace par l'ADAC » (même erreur que l'épinglé). Le reste tient : « bien plus difficile, pas impossible », assurance « dépend du contrat », canne antivol « qui ralentit », micro-ondes à éviter. Réserve : « (et son double) » n'est dans aucune source lue ; plausible, mais je le retire ou je garde, au choix de l'orchestrateur ; ce n'est pas faux.

## Remplacements

- **chute** : « Ta voiture reconnaît ta clé. Sans chrono, elle ne sait pas où elle est. » → « Ta voiture reconnaît ta clé. Sans chrono, elle ne mesure *pas* la distance. » (`text` ; `vo` : « [firm, matter-of-fact] Ta voiture reconnaît ta clé. Sans chrono, elle ne mesure pas la distance. » ; le mot-repère `chute:pas` est conservé ; la marque `+où+` disparaît : en mettre une sur « distance » : `+distance+`.) Même longueur : 12 mots contre 12.
- **épinglé** : « Le papier d'alu ne protège pas ta clé, selon l'ADAC. Une pochette, ça se teste près de ta voiture. La tienne dort dans l'entrée… ou plus loin ? » → « Selon l'ADAC, l'alu ne protège ta clé que s'il bloque tout. Ça se teste près de ta voiture. La tienne dort dans l'entrée… ou plus loin ? » (136 caractères, plus court que les 143 d'avant ; limite 150).
- **description YouTube, 1 phrase** : « Le papier d'aluminium est jugé inefficace par l'ADAC, et le micro-ondes est à éviter (risque d'incendie). » → « Selon l'ADAC, le papier d'aluminium ne protège que s'il bloque tout le signal : à tester ; le micro-ondes est à éviter (risque d'incendie). »
- **`sources`, ligne 78** : « Beaucoup de voitures ne mesurent pas la distance : 24 voitures bien protégées sur 501 testées — ADAC, relayé par L'argus, 15/02/2022, Allemagne [S] » → « Beaucoup de voitures ne mesurent pas la distance : environ 30 % des 850 véhicules testés par l'ADAC en dix ans ont encore une faille, la distance par le temps (UWB) étant la meilleure parade — ADAC, 18/08/2026 [P, page lue] » (le chiffre de 2022, 5 %, est périmé : ne pas le garder).
- **`sources`, ligne 82** : « Épinglé : le papier d'aluminium est inefficace selon l'ADAC ; une pochette se teste — L'argus [S] » → « Épinglé : selon l'ADAC, le papier d'aluminium ou une boîte métallique ne marche que si tout le signal est bloqué, « am besten ausprobieren » [P, page ADAC lue] ; le test près de la portière est un conseil de police (test.de) [S] »
- Facultatif : ligne 3 des `sources` (« puce… [O] ») → « Dans la clé : pile bouton, microcontrôleur, bobine d'écoute [S, brevets d'accès passif] ».

## Ce que l'image ne doit pas faire affirmer

1. **La chute (« plusieurs reflets, près de la portière, dans l'entrée, au fond, et la voiture s'éclaire pareil pour chacun »)** : si la voiture s'éclaire pareil avec la clé « au fond », l'image dit que déplacer la clé ne sert à rien, et la phrase d'après (« Loin de la rue ») est contredite. Les reflets doivent être des positions que le relais fait croire « proches » (portière, entrée), pas « au fond » ; ou « au fond » doit rester éteint. À fixer chez l'acte, pas dans le texte.
2. **La scène (voiture « qui commence à quitter sa place », siège vide)** : une voiture qui roule seule est fausse. Garder le conducteur hors champ (vitres sombres, reflet, coupe avant la place) sans silhouette ni outil, et la voix « démarre sans toi » reste vraie.
3. **Sur « Loin de la rue » (« l'onde de la rue s'éteint avant elle »)** : la distance aide, ne protège pas à coup sûr ; l'onde ne doit pas être « effacée net ». Un affaiblissement lisible suffit.
4. **Sur « refusé »** : l'onde qui se brise ne doit pas ressembler à un mur infranchissable (voir point 5).
5. **Sur « zéro »** : l'onde de la voiture « traverse le mur » : c'est le pont qui la prolonge, pas elle. Le pont doit rester dans l'image, abstrait.

## Reste ouvert

- La durée « dix secondes » : décor du compte à rebours, sans source.
- « Beaucoup de voitures ne chronomètrent pas » : vrai pour le parc ; ne pas chiffrer à l'oral (les parts bougent : 5 % en 2022, 70 % mieux protégés pour les véhicules testés en 2026).
- « Ta voiture reconnaît ta clé » en chute : vrai pour le relais ; pas pour les vols sans clé du tout (autres techniques), que le film ne mélange pas.
- Le conseil « loin de la rue » : recommandé par ADAC, L'argus, test.de ; aucune source ne chiffre l'effet.
- TikTok : la recherche web ne ratisse pas TikTok, le « pas déjà fait » reste à vérifier à la main par Merwan.
