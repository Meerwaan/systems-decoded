# 064 — Contre-vérification du script (Hélicoptère sans moteur)

Requêtes web utilisées : 7 sur 12 (dont la relecture du rapport BEA2019-0585 en texte intégral, et la page Google Patents du brevet US7626502).

## Verdict

**5 phrases à corriger sur ≈ 40** (accroche, principe, zero, reponse, chute). Toutes sont des corrections courtes. Rien de faux dans les chiffres ; les risques sont une promesse littéralement fausse (accroche), deux ambiguïtés d'oreille (« le fait tourner », « la roue libre lâche ton moteur ») et deux sous-entendus (« dernier mètre », « tirer le levier » dit juste après « tu tires »).

## Points demandés

1. **Accroche « ne tombe pas »** : faux littéralement (7,6 à 10 m/s de descente ; sans geste du pilote le rotor perd son régime et c'est la chute). Correction : « ne tombe pas comme une pierre » (vrai, aligné sur la fin du 063 et sur le « like » du 064 qui reprend « comme une pierre »). Mot-choc « lâche » intact (repère `choc` ≈ 0,9 s), premiers mots intacts, la boucle « Et quelque part, là-haut, » retombe toujours sur « Ton moteur lâche ». « Pour ça » de la promesse se rattache désormais à « ne tombe pas comme une pierre », ce qui est exact (c'est le geste qui change tout). L'accroche + la promesse passent de 26 à 29 mots, dans la fourchette 26 à 32.
2. **« ta main gauche doit baisser un levier »** : tient. Le collectif est à gauche du pilote sur tous les hélicoptères occidentaux (FAA HFH ch. 2), AS350 compris (pilote commandant à droite, collectif dans la main gauche). Non lu dans le manuel de vol AS350 lui-même : conception standard, confiance haute.
3. **« une à deux secondes pour baisser le levier »** : tient, avec réserve. Le « 1 à 2 s » est la cible d'entraînement (référence de formation : « dès que possible, 1 à 2 s » ; certification : 1 s supposée ; réel : 2 à 3 s, AIN/NLR [S]). Ce n'est pas un délai avant la mort : l'AS350 a un rotor à forte inertie (garde son régime plus longtemps qu'un R22/R44) et le NTSB (AAR1302) note que la décroissance dépend de la masse. La phrase ne dit pas « tu as deux secondes avant de mourir » : on la laisse. Ne jamais la durcir.
4. **« sept à dix mètres par seconde »** : tient. 1 500 à 2 000 ft/min = 7,6 à 10,2 m/s [S] ; le manuel de vol AS350 B3 donne 1 800 ft/min à 65 kt (≈ 9,1 m/s) [S, B3 et non B2]. « Sept » arrondit un peu bas, sans conséquence.
5. **« l'air qui monte traverse le rotor et le fait tourner, comme un moulin »** : la physique tient (FAA ch. 11 : l'écoulement ascendant à travers le disque entretient le régime rotor ; « l'air qui monte » = vent relatif, le rotor s'enfonce dans l'air). Deux défauts d'oreille : « le » après « tu descends » peut s'entendre comme « te » ; « moulin » seul : à vent ou à eau. Correction ci-dessous.
6. **« la roue libre a lâché le moteur »** : sens exact (c'est elle qui débraie le moteur dès qu'il tourne moins vite que le rotor), mais « lâche » reprend le « lâche » du moteur en panne et peut faire croire que la roue libre est ce qui a défailli. Le mot juste est « débraie », déjà préparé par « embraye » dans le beat précédent. Correction ci-dessous.
7. **Chute « tirer le levier pour rester en l'air… cale ton rotor. Sans moteur, pour voler, il faut descendre »** : le fond tient (Robinson SN-10 [P], pour des rotors légers ; NTSB : retarder la baisse du collectif peut faire décroître le régime jusqu'à l'irrécupérable). « Cale » : un pilote dit « rotor calé » / décrochage du rotor : bon mot. « Il faut descendre » : exact (c'est la descente qui fournit l'air). Le piège : huit secondes plus tôt, « Au dernier mètre, tu tires » dit le contraire sans explication ; la voix doit préciser « trop tôt ». Correction ci-dessous.
8. **« avec l'élan de tes pales : la seule énergie qui reste »** : tient. FAA ch. 11 : la seule énergie disponible pour amortir la descente à l'atterrissage est l'énergie cinétique des pales. La question porte sur « le sol que tu freines », c'est-à-dire la vitesse verticale : cohérent. (Atterrissage glissé : la vitesse d'avancement est dissipée par glissement, pas par le rotor ; la phrase ne le prétend pas.)
9. **« ton moteur lâche » pour le col de Véry** : acceptable comme raccourci (BEA : « arrêt du moteur en vol »), mais pas fidèle à la chronologie. Le BEA : l'état du moteur se dégrade rapidement pendant la descente, **le pilote diminue lui-même la puissance du moteur « pour le soulager »** et débute l'autorotation ; N2 chute ensuite (moteur arrêté, couple à 0). La voix ne dit pas le contraire (« Un bruit. Une détonation. » vient bien après), mais le film ne doit pas laisser croire que ce pilote a eu 1 à 2 s après une panne brutale : c'est le scénario du spectateur (« ton »), pas celui du rapport. À garder tel quel côté voix ; `sources` doit noter que la scène est une reconstitution simplifiée et que le pilote a réduit lui-même au ralenti (voir « reste ouvert »). La « détonation » est celle entendue par un **témoin**, le pilote ayant entendu un « bruit suspect » : simplification acceptable, à ne pas montrer comme un son de cabine.
10. **Aucun jugement du pilote** : respecté. Seul risque : « Au dernier mètre, tu tires » + chute « tirer le levier… cale ton rotor » juxtaposés ressemblent, pour qui connaît le rapport, à l'accusation (le BEA note que le tirage du collectif à l'arrondi a fait chuter le régime rotor et que le disque a touché la poutre de queue). Le film ne dit rien de cela et ne doit pas l'insinuer : la correction « trop tôt » sépare les deux gestes sans désigner personne.
11. **Annonce 065** : tient. « Certaines étiquettes » : exact (étiquettes acousto-magnétiques 58 kHz ; les étiquettes RF sont à d'autres fréquences). Le brevet US7626502 (Ningbo Signatronic, étiquette acousto-magnétique à pièce de polarisation douce) décrit un résonateur en ruban excité à 58 kHz par le portique, revendications centrées 56 à 60 kHz [P]. « Vibre 58 000 fois par seconde » vrai quand le champ du portique l'excite ; accolé à « le portique antivol », l'oreille comprend bien. Pas de correction.

## Phrase par phrase

| Beat | Phrase | Verdict |
| --- | --- | --- |
| accroche | Ton moteur lâche. | tient |
| accroche | Et ton hélico ne tombe pas. | **à corriger** : littéralement faux (descend à 7–10 m/s, tombe si le rotor cale) |
| promesse | Pour ça, ta main gauche doit baisser un levier. | tient (collectif à gauche ; « pour ça » = pour ne pas tomber comme une pierre) |
| promesse | Mais sans moteur... le sol, tu le freines avec quoi ? | tient |
| scene | Avec toi, trois passagers. | tient (pilote + 3 passagers, BEA) |
| scene | Sous toi, la montagne, à deux mille mètres. | tient (col de Véry, « à 2 000 m », BEA) ; l'altitude du sol, pas une hauteur de vol |
| scene | Au-dessus, ton rotor ralentit. | tient (FAA : sans baisser le collectif, le régime décroît) |
| scene | Une à deux secondes... pour baisser le levier. | tient (cible d'entraînement, voir point 3) |
| ouvre | Alors... on l'ouvre. | tient (signature) |
| eclate | Ton levier, le pas collectif, change l'angle de toutes les pales d'un coup. | tient (FAA) |
| eclate | Sous elles, la boîte de transmission. | tient |
| eclate | Et entre elle et ton moteur... la roue libre. | tient (EASA : le module de sortie moteur de l'AS350 contient la roue libre) |
| principe | Pourquoi ton rotor tourne encore ? | tient |
| principe | Levier baissé, tes pales s'aplatissent : tu descends de sept à dix mètres par seconde. | tient (« s'aplatissent » = le pas diminue, pas à plat) |
| principe | Et l'air qui monte le fait tourner, comme un moulin. | **à corriger** : « le » ambigu, « moulin » à préciser |
| repos | En vol, ta roue libre embraye : ton moteur entraîne le rotor. | tient |
| repos | Elle n'attend qu'une chose : un moteur plus lent que lui. | tient (plus lent = tourne moins vite ; « lui » = le rotor, résolu par le sens) |
| repos | Et là... ton moteur lâche. | tient |
| zero | Un bruit. Une détonation. | tient (point 9) |
| zero | La roue libre lâche ton moteur... et ton rotor tourne seul. | **à corriger** : « lâche » répété, sens inversé à l'oreille |
| reponse | Ta main baisse le levier. Tu descends. | tient |
| reponse | L'air remonte dans ton rotor... il tourne. | tient |
| reponse | Le sol arrive. | tient |
| reponse | Au dernier mètre, tu tires. | **à corriger** : FAA 3 à 15 ft = 1 à 5 m ; « dernier mètre » trop précis |
| reponse | Tu glisses. | tient (atterrissage glissé, BEA) |
| reponse | Quatre à bord. Pas un blessé. | tient (fiche BEA : aucune conséquence humaine ; hélico endommagé, non dit) |
| chute | Voilà le piège : tirer le levier pour rester en l'air… cale ton rotor. | **à corriger** : contredit « tu tires » du dernier mètre sans préciser le moment |
| chute | Sans moteur, pour voler, il faut descendre. | tient |
| comment | Et le sol, tu le freines avec quoi ? | tient |
| comment | Avec l'élan de tes pales : la seule énergie qui reste. | tient (FAA) |
| comment | En commentaire : toi, tu remontes en hélico... ou plus jamais ? | tient (fermée, deux camps, ne répond pas à la place du spectateur) |
| like | Like : pour ton ami qui croit qu'un hélico tombe comme une pierre. | tient (reprend l'accroche corrigée) |
| abo | Abonne-toi : prochain dossier, le portique antivol. | tient |
| abo | Dans certaines étiquettes, une lamelle vibre cinquante-huit mille fois par seconde. | tient (point 11) |
| boucle | Et quelque part, là-haut, | tient (retombe sur « Ton moteur lâche. ») |

## Phrases de remplacement

- **accroche** : « Et ton hélico ne tombe pas. » → « Et ton hélico ne tombe pas comme une pierre. » (+3 mots ; seule autre option sûre : « Et ton hélico descend… sans moteur. », sans mot-choc, écartée.)
- **principe** : « Et l'air qui monte le fait tourner, comme un moulin. » → « Et l'air qui monte fait tourner ton rotor, comme un moulin à vent. »
- **zero** : « La roue libre lâche ton moteur… et ton rotor tourne seul. » → « La roue libre débraie ton moteur… et ton rotor tourne seul. »
- **reponse** : « Au dernier mètre, tu tires. » → « Juste avant le sol, tu tires. »
- **chute** : « Voilà le piège : tirer le levier pour rester en l'air… cale ton rotor. » → « Voilà le piège : tirer le levier trop tôt, pour rester en l'air… cale ton rotor. » (+2 mots, ≈ 0,5 s ; la chute de 8 s les absorbe.)

Les `vo` suivent les mêmes mots (balises inchangées).

## Image : ce que la phrase la plus difficile demande à la 3D (un court : une ligne)

La plus difficile est **zero** (« La roue libre débraie ton moteur… et ton rotor tourne seul ») : montrer la roue libre qui se désaccouple (moteur plus lent, rotor qui continue : les deux aiguilles de l'indicateur se séparent), moteur fumant, rotor qui tourne toujours. L'image ne doit pas : montrer le rotor ralentir ou s'arrêter, l'hélicoptère chuter, le levier tiré au début, la queue touchée par les pales (BEA §3, ni montré ni dit), ni un atterrissage « parfait » sur hélico intact (il est endommagé).

## Reste ouvert

- `sources[1]` du `episode.json` : ajouter que le pilote a **lui-même réduit au ralenti** après le bruit (BEA §3 : « diminué la puissance pour soulager le moteur ») et que le film simplifie en « ton moteur lâche ».
- Le 1 à 2 s vient d'un référentiel de formation (S) et de l'AIN/NLR (S, non relu en entier) ; décroissance du régime sur AS350 non chiffrée.
- Descente de 7 à 10 m/s : B3 relu (1 800 ft/min à 65 kt), B2 non confirmé ; « selon masse et altitude » reste vrai.
- « Pas un blessé » : la fiche BEA PDF indique seulement « hélicoptère endommagé » ; l'absence de blessé vient de la page notified-events (aucune conséquence humaine), reprise du dossier de faits.
- Ne pas confondre : le BEA est la seule source des faits du col ; le pilote n'est jamais jugé, ni dans la voix ni à l'image.
