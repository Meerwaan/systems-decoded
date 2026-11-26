# 066 — Contre-vérification du script (Pneus hiver)

## Verdict

**6 phrases à corriger sur 13 jugées** (`abo` non jugé : « À FAIRE »). Rien de faux sur les chiffres de loi (34, 135 €, M+S) : aucun des trois n'est dit. Les corrections touchent des **non-dits** : la neige n'est jamais nommée avant 28 s, un essai unique est dit comme une règle, « chaque pavé », « sept degrés » sans sens, « dessin » qui s'entend deux façons. Requêtes web : 2 sur 12.

## Points demandés

- **Accroche, « environ 30 »** : calcul refait. 50 km/h = 13,9 m/s ; l'été s'arrête en ≈ 49 m (a ≈ 1,97 m/s²) ; à 29,5-30,2 m (le meilleur hiver), il roule à 31,0-31,5 km/h. « Environ trente » tient, **mais seulement comme calcul sur un essai** (décélération supposée constante, un SUV quattro, pneus 235/50 R19, piste suédoise, les *meilleurs* hiver du test). La voix doit le dire : « dans un essai » est placé dans `promesse` (la contre-vérif du 065 le demandait). L'accroche, elle, doit nommer la neige (voir `accroche`).
- **« encore vingt mètres »** : 49 − 29,5 à 30,2 = 18,8 à 19,5 m ; calcul de la distance restante à 31 km/h : ≈ 19 m. « Vingt » tient comme ordre de grandeur, une fois « dans un essai » dit juste avant.
- **« les fabricants parlent de sept degrés »** : Michelin (« l'hiver commence à 7 °C », lu dans le dossier [P fabricant]) ; aucune source d'origine. « Parlent de » est honnête, mais ne dit pas **de quoi** (sous ? à ?). À corriger pour l'oreille.
- **« Le froid durcit la gomme d'un pneu été, celle d'un pneu hiver reste souple »** : tient (Michelin [P fabricant] ; Amphisciences/Ouest-France [S]). « Reste souple » = plus souple, pas inchangée : acceptable en grand public.
- **« Une gomme ne freine qu'en épousant le sol »** : le script dit « doit épouser le sol », pas « ne… qu'en ». Simplification correcte (adhérence/hystérésis sur les aspérités). Tient. Ne jamais durcir en « ne freine qu'en ».
- **Lamelles qui « mordent » et « se referment »** : « s'ouvrent légèrement au contact de la chaussée, créent des arêtes » est dit par plusieurs sources (Ouest-France/Amphisciences [S], sites de pneus [S]). **« se referment » n'est dans aucune source lue** : c'est la suite logique, mais c'est une inférence ; à ne pas faire dire plus fort (voir « reste ouvert »).
- **Flocon dans une montagne à trois pics** : confirmé (Service-Public, Continental, Roole/Allopneus/abcmoteur) : seul marquage de pneu reconnu ; **M+S seul ne vaut plus depuis le 01/11/2024**. Les chaînes ou chaussettes restent une autre voie légale : la phrase dit « le seul qui compte », parlant du marquage : tient. Le film ne dit ni 34, ni 48, ni 135 € : conforme.
- **Chute** : « Tes freins n'arrêtent pas ta voiture. Ils freinent tes roues. Ta voiture, c'est ta gomme qui l'arrête. » **Tient** : la force qui ralentit le véhicule vient du contact pneu-sol ; le frein ne ralentit que la roue. Le risque (« tes freins ne servent à rien ») est levé par la phrase suivante, ne pas la couper. Vrai pour un pneu été comme pour un hiver : cohérent avec l'accroche.
- **Cohérence avec l'annonce du 065** (dernier état dans `episodes/065-antivol/episode.json` : « à cinquante kilomètres-heure sur la neige, un pneu été s'arrête une vingtaine de mètres plus loin qu'un pneu hiver ») : **cohérente** (≈ 19-20 m ; mêmes conditions « neige », mêmes 50 km/h). Une fois la neige nommée dans l'accroche, le 066 ne contredit plus rien.

## Phrase par phrase

- **accroche** — à corriger. « Tu freines à 50 : ta voiture continue. La même, en pneus hiver ? Arrêtée. » Sans « neige », c'est faux sur route sèche ou mouillée (l'écart est bien plus faible) et la neige n'est dite qu'à 28 s (`eclate`). C'est aussi l'annonce du 065 qui la portait. Le choc « continue » reste avant 3 s.
- **promesse** — à corriger. « Toi, tu roules encore à environ trente » : (1) un essai unique dit comme une règle ; (2) « trente » sans unité, qui s'entend « mètres » juste avant `scene`/`reponse` (« trente mètres ») ; (3) « un seul dessin » : dessin de sculpture (jargon pneu) ou pictogramme ? L'oreille entend l'ambigu ; le « dessin » payé en `comment` est un pictogramme.
- **scene** — tient. « Elle » = la voiture en pneus hiver de l'accroche, la phrase suit immédiatement ; « tu glisses dessus » et « il te faut encore vingt mètres » sont cohérents avec le calcul. Scénario fictif, il n'est pas présenté comme un fait divers.
- **ouvre** — tient.
- **eclate** — à corriger (mineur). « Chaque pavé est fendu de lamelles » : tous les pavés n'en ont pas (épaules, nervures centrales de certains pneus). Termes de métier (bande de roulement, pavés, rainures, lamelles, mélange de gomme) justes.
- **principe** — à corriger (mineur). « Les fabricants parlent de sept degrés » ne dit pas ce que fait le chiffre. Le reste tient.
- **repos** — tient (avec réserve). « Personne ne le commande » vrai (pas de capteur). « s'ouvrent au contact de la neige… puis se referment » : description usuelle, « se referment » = inférence non sourcée. L'image peut le montrer, la voix ne doit rien ajouter (pas de « chaque tour de roue » mesuré, pas de millimètres).
- **zero** — tient. « Même neige », « cette fois en pneus hiver » : cohérent ; l'essai est dit en `promesse`.
- **reponse** — tient. « Trente mètres » = 29,5-30,2 m (les meilleurs hiver de l'essai) ; « des arêtes qui mordent », « la gomme épouse chaque bosse » : image simplifiée, sans chiffre inventé. L'image ne doit pas montrer de marque ni de chiffre de décélération.
- **chute** — tient (voir plus haut).
- **comment** — à corriger (mineur). « Et ce dessin, sur tes pneus ? » : même mot, deux sens (sculpture / pictogramme). Le flocon est un *marquage* sur le flanc. Faits tous justes (flocon dans la montagne à trois pics, loi Montagne).
- **like** — tient.
- **abo** — non jugé.
- **boucle** — à corriger (couplée à l'accroche). Si l'accroche nomme la neige, « D'ici là, sur la neige, tu freines à cinquante sur la neige » se répète.

## Phrases de remplacement

- **accroche** (`text`) : « Tu freines à [50|cinquante] sur la neige : ta voiture *continue*. La même, en pneus hiver ? +Arrêtée+. »
  `vo` : « [tense] Tu freines à cinquante, sur la neige : ta voiture continue. La même, en pneus hiver ? Arrêtée. » (+3 mots ≈ +0,5 s ; mêmes premiers mots, la boucle tient ; hors plafond d'accroche seulement si A+B+C passe 32 mots : à vérifier par `npm run script`.)
- **promesse** (`text`) : « Dans un essai, toi, tu roules encore à environ [30|trente] à l'heure. Et la différence se lit sur tes pneus… en un seul *symbole*. »
  `vo` : « [firm, matter-of-fact] Dans un essai, toi, tu roules encore à environ trente à l'heure. [short pause] Et la différence se lit sur tes pneus... en un seul symbole. » (+5 mots ≈ +1 s ; le beat passe de 7,0 à ≈ 8 s ; si trop serré, retirer « toi, ».)
- **eclate** (`text`) : « Un pneu hiver touche la neige par sa bande de roulement : des pavés, entre des rainures. Les pavés sont fendus de fines +lamelles+. Et au cœur… son mélange de +gomme+. »
  `vo` : même phrase, « Les pavés sont fendus de fines lamelles. » (même longueur à un mot près.)
- **principe** (`text`) : « Pourquoi il mord ? Pour freiner, une gomme doit épouser le sol. Le froid durcit celle d'un pneu été : sous [7|sept] degrés, disent les fabricants. Celle-ci reste +souple+. »
  `vo` : « [curious] Pourquoi il mord ? [short pause] Pour freiner, une gomme doit épouser le sol. Le froid durcit celle d'un pneu été : sous sept degrés, disent les fabricants. Celle-ci reste souple. » (même longueur.)
- **comment** (`text`) : « Et ce symbole, sur tes pneus ? Un flocon dans une montagne à trois pics : le seul qui compte pour la loi Montagne. En +commentaire+ : chez toi, le flocon… ou *rien* ? »
  `vo` : « [conversational, curious] Et ce symbole, sur tes pneus ? [short pause] Un flocon dans une montagne à trois pics : le seul qui compte pour la loi Montagne. [short pause] En commentaire : chez toi, le flocon... ou rien ? »
- **boucle** (`text` et `vo`) : « D'ici là, au volant, » (dernière phrase inachevée : retombe sur « Tu freines à cinquante… »). À réexaminer avec l'`abo` quand le sujet suivant sera fixé.

Repères : aucun repère de la liste `cues` ne pointe sur « dessin » ni sur « neige » (vérifier `npm run script -- 066` après les changements).

## Ce que l'image demandera (court)

La phrase la plus difficile est la `reponse` : lamelles qui s'ouvrent et gomme qui épouse « chaque bosse », en un plan lisible à 270 px. L'image ne doit pas laisser affirmer que **toutes** les lamelles s'ouvrent en grand ni donner une fausse échelle (ouverture invisible à l'œil nu en réalité). Les deux voitures ne doivent pas porter de marque ; le flocon du `comment` est un pictogramme reconstitué.

## Reste ouvert

- **Un seul essai** (Autobild SportsCars 2025 via testpneus.fr [S] ; Audi Q3 quattro 235/50 R19, Vidsel). L'article d'origine n'a pas été lu ; tyrereviews donne 51,1 m pour l'été (non lu, 403) : l'écart pourrait être 21 m. « Vingt mètres » et « environ trente » restent des ordres de grandeur, sous « dans un essai ». Les 29,5-30,2 m sont ceux des **meilleurs** hiver.
- « Se referment » (lamelles) : aucune source lue. Si Merwan veut zéro risque, couper « puis se referment » (le reste de `repos` tient).
- Le seuil de sept degrés n'a pas de source d'origine : « disent les fabricants » est la formule honnête.
- TCS (≈ 8 longueurs de voiture de plus sur neige à −3 °C) va dans le même sens que l'essai Autobild : le sens est solide, les mètres d'un seul essai.
- `abo` : « À FAIRE » ; son sujet suivant et son fait restent à contre-vérifier.
