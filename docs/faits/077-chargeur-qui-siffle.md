# 077 — Le chargeur qui siffle : « Ce n'est pas une panne »

## Verdict sur l'angle

**À ajuster.** L'observation vécue tient (tout le monde a entendu ce sifflement, personne ne sait d'où il vient). Mais le sujet est déjà expliqué en français par écrit (voir « Vu et revu »), et le spectacle est faible : le son est invisible.
- **Vu et revu** : aucune vidéo TikTok / Instagram / Shorts francophone trouvée (la recherche web ne voit pas bien ces plateformes : à confirmer par Merwan sur TikTok, 2 min). Côté écrit français, le sujet existe : Meilleure-Innovation (« coil whine »), Anker FR, Corsair FR, Topachat. En espagnol, des vidéos (constat du 09/12). Le mot « coil whine » est l'angle PC / GPU ; l'angle « chargeur de téléphone » est libre.
- **Test spectacle** : à ajuster. Rien de gros ne bouge. Proposition : le sifflement se VOIT, c'est le **paquet d'impulsions** (rafales de courant, une rafale tous les ≈ 50 µs, dessinée comme une onde sonore qui sort de la pièce) + le **transformateur ferrite qui vibre**, de quelques micromètres, exagéré, avec des ondes concentriques dans la pièce silencieuse. Première image : un chargeur au mur dans le noir, une chambre, un onde visible qui sort de la prise. Honnêtement : un spectacle « physique énorme » n'existe pas ici ; on remplace par un spectacle sonore-visuel.
- **Test histoire** : passe. Quelqu'un (toi, la nuit, la chambre silencieuse, le téléphone à 100 %), un danger perçu (« ça va prendre feu ? »), une raison de l'envoyer à un proche (« c'est ton frère qui entend ça et pas toi »). Meilleur angle qui passe les deux : **« Ton chargeur siffle, et ton père n'entend rien »** : le son existe pour toi, pas pour lui (perte des aigus avec l'âge, [S]). Partage garanti : « tu l'entends ? ».

## La scène

Cas réel daté : aucun incident ; ce n'est pas un accident. Scénario typique [S] : nuit, chambre silencieuse, téléphone branché à 100 % ou chargeur seul resté dans la prise, sifflement fin qui monte et descend. Meilleure-Innovation : « Le sifflement s'accentue en fin de charge » (la raison : voir mécanisme).
À montrer : prise murale, chargeur, câble, oreille qui tend ; le même son vu comme une onde ; les rafales de courant en barres vertes (veille) ; chaleur au toucher en signal (la vraie alerte).

## Le système qui sauve

Ce n'est pas un système de sécurité qui « sauve », c'est un convertisseur qui **te protège d'une batterie qui chauffe** : une alimentation à découpage (flyback) de quelques dizaines de kHz à plus de 100 kHz [P, TI] dans chaque chargeur de téléphone / PC. Il est partout (réglementé par l'UE comme « source d'alimentation externe »). Le sifflement est le prix de sa **sobriété** : en mode burst, il consomme presque rien à vide (< 0,10 W exigés [P]).

## Le mécanisme ouvert

Pièces (flyback typique d'un chargeur USB) :
1. **Fiche secteur** et fusible.
2. **Pont de diodes + condensateur de filtrage** (le condensateur « électrolytique » du 50 Hz : lui ne rétrécit pas, TI [S]).
3. **Interrupteur (MOSFET ou GaN)** : coupe et rétablit le courant des dizaines de milliers de fois par seconde.
4. **Contrôleur (circuit de découpage)** : décide quand envoyer une impulsion ; à faible charge, passe en mode « burst » / saut de cycles [P, AN4148].
5. **Transformateur en ferrite** (bobinage cuivre sur noyau de ferrite, bobines, ruban isolant, carcasse) : sépare le secteur de la sortie.
6. **Condensateur céramique de l'amortisseur (snubber)** : piézoélectrique, il vibre [P, AN4148].
7. **Optocoupleur / retour** : dit au contrôleur la charge réelle.
8. **Connecteur USB de sortie.**

Ordre : (a) le secteur est redressé ; (b) le MOSFET hache le courant à fréquence ultrasonique, > 20 kHz « constant », donc silencieux [P, AN4148] ; (c) le transformateur transfère l'énergie par impulsions ; (d) **à faible charge** (téléphone presque plein, chargeur à vide), le contrôleur arrête les impulsions et les envoie en paquets (« burst ») pour consommer moins ; (e) si **la cadence des paquets** tombe dans 20 Hz – 20 kHz, les forces entre bobines, le noyau et le ruban d'isolant se mettent à vibrer **à cette cadence** : on entend la cadence, pas la fréquence de découpage [P, AN4148 : « audible noise when the fundamental frequency of the burst switching bundles is in the range of human hearing »].
Cause physique (AN4148) : le courant dans les bobines crée des forces d'attraction / répulsion entre les bobines → vibration mécanique de bobines, noyau ferrite et ruban isolant [P]. Meilleure-Innovation ajoute magnétostriction du noyau + force de Lorentz sur le fil [S].
Délais et seuils : bascule en burst quand la tension de rétroaction passe sous un seuil (exemple du composant de l'note : arrêt sous 0,5 V, reprise à 0,7 V) [P, anecdotique]. Résonances mécaniques des transformateurs à ferrite : souvent entre 8 et 15 kHz [S, brevet US cité par la recherche ; non ouvert].
**Principe (beat `principe`)** : un chargeur qui consomme presque rien envoie son courant par paquets, et la cadence de ces paquets tombe dans ce que l'oreille entend : le sifflement n'est pas la fréquence du chargeur, c'est le rythme de ses pauses [P, AN4148 pour le mécanisme, formulation à moi].
Seuil d'audibilité : plage « classique » 20 Hz – 20 kHz [S, Wikipedia citant Rosen 2011 et Rossing 2007].

## Chiffres

| Fait | Source | Niveau |
| --- | --- | --- |
| Chargeurs à découpage : commutation « au-delà de 20 kHz contre 50 ou 60 Hz » pour le transformateur du secteur | Wikipedia FR « Alimentation à découpage » | [S] |
| Exemple chargeur GaN de référence TI : fréquence de découpage de 76 kHz (mini) à 163 kHz (maxi) | TI, TIDUF57 (résultat de recherche, non ouvert) | [S] |
| Fréquence plus haute = énergie à stocker plus petite = transfo plus petit ; pertes de commutation montent | TI SLUAAP2 (extrait de recherche) | [S] |
| Pas de bruit audible à fréquence constante > 20 kHz ; burst à faible charge peut en créer | Fairchild/onsemi AN4148 (lu, extraction texte du PDF) | [P] |
| Plage audible 20 Hz – 20 kHz ; la limite haute baisse dès ≈ 8 ans (formulation Wikipedia) | Wikipedia « Hearing range » (Rosen 2011, Rossing 2007) | [S] |
| Perte d'audition liée à l'âge surtout des aigus ; ≈ 1 personne sur 3 de 65 à 74 ans a une perte auditive (USA) | NIDCD (non confirmé pour « aigus d'abord » sur la page ; vu par la recherche) | [S] |
| Consommation à vide, chargeur AC-DC ≤ 49 W : 0,10 W max, depuis le 01/04/2020 | Règlement UE 2019/1782, annexe II (lu sur EUR-Lex) | [P] |
| Nouveau règlement 2025/2052 : 0,075 W max à vide (AC-DC ≤ 49 W) ; s'applique dès le 14/12/2028 ; entre en vigueur le 14/12/2025 (calcul : 20e jour après JO du 24/11/2025) | Règlement UE 2025/2052, annexe II tableau 1 et art. 10 (lu sur EUR-Lex, 100 000 premiers caractères) | [P] |
| 0,10 W × 8 760 h ≈ 0,9 kWh par an (mon calcul) | calcul | [O] |

## Ce qui retourne une idée reçue

1. **Candidate 1 (la meilleure)** : « Ce n'est pas le chargeur qui est trop fort. C'est lui qui fait des pauses. » Un chargeur qui siffle consomme moins qu'un qui ne siffle pas : le burst existe pour économiser [P, AN4148 : « reduce standby consumption »]. Retourne « bruit = défaut ».
2. **Candidate 2** : « Ce n'est pas la batterie qui siffle : c'est le chargeur qui n'a presque plus rien à donner. » Le bruit monte en fin de charge car la charge baisse [S, Meilleure-Innovation].
3. **Candidate 3** : « Le danger n'est pas le son. C'est la chaleur. » Alerte sourcée : chargeur qui chauffe, odeur, claquements [S, Anker FR, Meilleure-Innovation].

## La question du commentaire

Fermées, à deux camps, une réponse d'un mot :
- « Ton chargeur, branché seul à vide dans la prise : il siffle… ou rien ? » (une lecture faisable chez soi ; une réponse « rien » = ton oreille ou ton chargeur ?)
- « Ton père entend le sifflement de ton chargeur… oui ou non ? » (liant à l'idée de l'oreille qui vieillit ; pas sourcé comme pronostic, juste observation à faire)
- « À la fin de charge, ton chargeur est… tiède ou brûlant ? » (le vrai danger, geste simple)

## Réflexe à emporter (pour le beat `comment`)

**Le vrai test n'est pas le son, c'est la main.** Quand ton chargeur siffle : pose la main dessus. Tiède = normal. Brûlant, odeur de plastique chaud ou crépitement : tu le débranches [S, Anker FR + Meilleure-Innovation]. Alternative sourcée : essaie une autre prise et un autre câble pour isoler la source du bruit [S, Anker FR]. Pas de coaching.

## L'histoire du système

L'alimentation à découpage s'impose dans l'électronique grand public dans les années 1970 -80 (alimentation compacte à la place du lourd transformateur 50 Hz). Je n'ai pas lu de source datée là-dessus : **ne pas dater** dans le script. Le règlement UE sur les alimentations externes date de 2009 (278/2009) et a été remplacé en 2019 (2019/1782, 01/04/2020), puis en 2025 (2025/2052) : **ces dates sont [P]** (2019/1782 lu : abroge 278/2009 ; 2025/2052 lu).

## Pour l'annonce

Dans ta prise, un petit bloc consomme moins d'un dixième de watt quand il est branché sans rien, et pourtant on l'entend.

(Variante, fait unique et sûr : « Dans l'Union européenne, un chargeur branché sans téléphone ne doit pas dépasser un dixième de watt. » Valide pour les chargeurs ≤ 49 W, depuis le 01/04/2020 [P].)

## À ne pas dire

- « Un bon chargeur ne siffle jamais » : faux, c'est le mode burst, légal et économe ; un chargeur cher peut le faire.
- « Le sifflement est la fréquence de découpage » : faux ; on entend la cadence des rafales (burst), pas la fréquence de commutation (> 20 kHz) [P].
- « Le sifflement dit l'état de la batterie » : faux ; il dépend de la charge vue par le chargeur [S].
- Jeunes entendent mieux : OK en gros, mais pas de chiffre d'âge sourcé précisément (15-16 kHz vu sur Wikipedia, source secondaire). Pas de « à partir de X ans » dit ; seulement « les aigus s'éteignent avec l'âge ».
- « 50 Hz = 10 fois plus lourd » : aucun chiffre trouvé, rien de dit sur le poids.
- Les 0,21 W : c'est la limite des AC-AC (≈ vieux transformateurs) ; pour AC-DC ≤ 49 W c'est 0,10 W (2019/1782).
- Pas de date d'invention du découpage ; pas de « contrefaçon = siffle » (non sourcé : contrefaçon dangereuse oui, lien avec le sifflement non).

## Ce que la voix peut dire

1. Ton chargeur siffle, et ce n'est pas une panne.
2. Dedans, un interrupteur coupe le courant des milliers de fois par seconde.
3. Au-dessus de vingt mille fois, plus personne n'entend rien.
4. Quand il n'a presque rien à donner, il envoie son courant par paquets.
5. La cadence de ces paquets tombe dans ce que l'oreille entend.
6. Le noyau et les bobines vibrent, de quelques millièmes de millimètre.
7. Un chargeur qui siffle consomme moins qu'un qui reste silencieux. (à valider par la contre-vérif : burst réduit la conso en veille [P], « moins qu'un silencieux » = formulation forte)
8. En Europe, un chargeur à vide ne doit pas dépasser un dixième de watt.
9. Les aigus s'éteignent avec l'âge : ton père n'entend rien.
10. Ce qui doit t'inquiéter : un chargeur brûlant, pas un chargeur bruyant.

## Sources

- AN4148 Fairchild/onsemi, « Audible Noise Reduction Techniques for FPS Applications » : https://onsemi.com/download/application-notes/pdf/an-4148.pdf — **lu** (texte du PDF extrait en local) : burst à faible charge, bruit à la cadence des paquets, transformateur (bobines, ferrite, ruban), condensateurs céramiques piézoélectriques, mesures (vernir, film capacitor).
- Règlement (UE) 2019/1782 : https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32019R1782 — **lu** : 0,10 W AC-DC ≤ 49 W, 0,21 W AC-AC, depuis le 01/04/2020.
- Règlement (UE) 2025/2052 : https://eur-lex.europa.eu/eli/reg/2025/2052/oj — **lu en partie** (100 000 premiers caractères sur 250 000) : 0,075 W AC-DC ≤ 49 W, applicable dès le 14/12/2028.
- Meilleure-Innovation, « coil whine » : https://meilleure-innovation.com/high-tech/smartphone/coil-whine-explication/ — **lu** : magnétostriction, Lorentz, fin de charge/burst, quand s'inquiéter ; source secondaire d'un site « innovation », pas un fabricant.
- Anker FR : https://www.anker.com/fr/blogs/chargeur/charger-that-makes-noise — **lu** : chaleur, odeur, conseils (autre prise, autre câble, certification CE).
- Wikipedia FR « Alimentation à découpage » : https://fr.wikipedia.org/wiki/Alimentation_à_découpage — **lu** : « au-delà de 20 kHz contre 50 ou 60 Hz », transformateur plus petit.
- Wikipedia « Hearing range » : https://en.wikipedia.org/wiki/Hearing_range — **lu** : 20 Hz–20 kHz, limite haute qui baisse avec l'âge.
- NIDCD : https://www.nidcd.nih.gov/health/age-related-hearing-loss — **lu** : prévalence ; ne dit pas « aigus d'abord » (cette phrase est sur la fiche PDF NIDCD, vue par la recherche).
- TI TIDUF57 et SLUAAP2 : https://ti.com/lit/pdf/tiduf57 — **non lu** : cité d'après le résumé de recherche (76-163 kHz).
- Xiaomi : https://www.mi.com/global/support/faq/details/KA-171442/ — **non lu : erreur 403**.
- Brevets US (résonances 8-15 kHz) : cités par la recherche, **non lus**.

## Pour l'annonce (copie finale)

Dans ta prise, un petit bloc consomme moins d'un dixième de watt quand il est branché sans rien, et pourtant on l'entend.

## Fin

(Section vide, requise après « Pour l'annonce ».)
