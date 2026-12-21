# 087 — Grille-pain à levier : ta tranche est coincée, est-ce que le courant est coupé ?

Recherche du 23/12/2026, 30 requêtes. Niveaux : **[P]** source primaire lue · **[S]** source secondaire, ou lue seulement à travers le résumé du moteur de recherche · **[O]** ordre de grandeur ou estimation.

## Verdict sur l'angle : à ajuster

- **Tient** : « tranche coincée, ça noircit, ça fume, puis ça flambe sous le placard ». C'est ce qui déraille chez le spectateur à l'image 1.
- **À ajuster** : le couteau ne peut pas être le moteur du film (geste à ne pas rendre tentant), et « la chauffe continue » n'est vrai que sur certains modèles. La question devient : « la minuterie a fini ; est-ce que le courant est vraiment coupé ? »
- **Vu** : des vidéos françaises « comment marche un grille-pain » existent sur YouTube (longues) et un Short sur une miette qui empêche le levier de tenir. Aucun film trouvé sur la tranche coincée. TikTok n'a pas été fouillé directement : contrôle incomplet.

**Spectacle** : fumée épaisse puis flamme qui sort des fentes, lisible sans le son. **Histoire** : toi au petit-déjeuner, une tranche trop épaisse, quelques secondes ; on l'envoie à celui qui « va chercher sa tartine à la fourchette ».

## La scène

Pas de cas français daté trouvé. Scénario typique :
- La London Fire Brigade rapporte des feux de cuisine partis de grille-pain (Avery Hill 2023, Bloomsbury 2023, Walthamstow 2026) **[S]**. Sa porte-parole explique que les miettes sèches du fond touchent les éléments chauds et s'enflamment (Avery Hill) **[S]**. Avery Hill était un « cheese on toast » fait dans le grille-pain, pas une tranche coincée.
- En 2004, la Commission de la sécurité des consommateurs (CSC) a rendu un avis après des plaintes : la plupart des grille-pain, même dits automatiques, demandent de surveiller que les tranches sont bien éjectées **et** que la chauffe est coupée **[S]**.

À montrer : la grosse tranche qui accroche les grilles, le levier qui ne remonte pas, les résistances encore rouges, la fumée sous le meuble haut, la main qui va vers le tiroir à couverts et **s'arrête**, puis va à la prise.

## Le système qui sauve

- Sur les modèles électroniques courants : un **électroaimant** qui retient le chariot en bas tant que la minuterie l'alimente, un **ressort** qui le remonte, des **contacts** qui alimentent les résistances **[P]** (brevet US6429407, Hamilton Beach/Proctor-Silex).
- Tranche coincée, **sur le montage de ce brevet** : la pièce de commande garde une course libre. Elle remonte et ouvre les contacts même si le chariot porte-pain reste bloqué en bas **[P]**.
- **Ce n'est pas universel.** L'avis CSC de 2004 et le LNE pointaient des appareils où la coupure dépendait du retour du chariot, et demandaient qu'elle suive le signal de la minuterie **[S]**. Des rappels américains (Hamilton Beach, 2008 et 2011) visaient des grille-pain dont la résistance restait alimentée **[S]**.
- **Le seul geste sûr sur tous les modèles : débrancher.**

## Le mécanisme ouvert

Tailles : **aucune source**. Ce sont des estimations **[O]** à recaler sur les photos (appareil ≈ 28 × 17 × 19 cm, fente ≈ 14 × 3,5 cm).

| Pièce | Où | Matière | Taille [O] | Source de la pièce |
| --- | --- | --- | --- | --- |
| Levier (bouton) | face avant courte, coulisse verticale | plastique | 4 cm | [P] brevet, iFixit |
| Chariot porte-pain (deux bras qui traversent la chambre) | coulisse sur une tige-guide verticale | tôle d'une pièce ; bras qui passent dans les fentes | bras ≈ 13 cm | [P] brevet |
| Ressort de rappel | autour du bas de la tige-guide | acier | 6 cm | [P] brevet |
| Électroaimant + armature (plaque d'acier) | sous la commande, soudé à la carte | bobine de cuivre, noyau acier | 2 cm | [P] brevet, iFixit |
| Contacts de puissance (lames à ressort + contacts fixes, **une paire**) | sur la carte, fermés par la descente du levier | laiton/cuivre (**[O]**) | 2 cm | [P] brevet |
| Carte électronique + potentiomètre (bouton 1-6) | boîtier avant, derrière les boutons | circuit imprimé, puce | 9 × 6 cm | [P] brevet, iFixit |
| Résistances : ruban ou fil **nichrome** sur plaques de **mica** | parois de chaque fente (3 ou 4 plaques) | nickel-chrome, mica | 15 × 12 cm | [S] HowStuffWorks ; iFixit (« cartes isolantes » rivetées) |
| Grilles de centrage (serrent la tranche) | de chaque côté de la fente, ressort de torsion **faible** | fil d'acier | 13 × 10 cm | [P] brevet |
| Tiroir ramasse-miettes | tout en bas | tôle | 15 × 14 cm | iFixit, brevet |

Photos de démontage (référence pour modéliser, **pas à publier** : licence iFixit non vérifiée, a priori Creative Commons non commerciale) :
- https://www.ifixit.com/Teardown/Finelife+NV-023172+2+Slice+Toaster+Teardown/32777
  - carte et électroaimant : https://guide-images.cdn.ifixit.com/igi/SXFVKUYWQHQKSH2g.medium , https://guide-images.cdn.ifixit.com/igi/MV5RrvdQB6XHgpvB.medium
  - verrou, ressort, résistances : https://guide-images.cdn.ifixit.com/igi/jRHLpFAAVZxDJSam.medium , https://guide-images.cdn.ifixit.com/igi/NtwJGLwk3ISr1hwL.medium
- https://www.ifixit.com/Teardown/Toaster+Made+by+Design+model+KT-3215+Teardown/146135 (non lue)
- Figures du brevet : https://patents.google.com/patent/US6429407B1/en (figures 15 à 18 : levier haut, bas, contacts, chariot coincé)

**Ordre à la descente** **[P]** : levier baissé → des plots ferment les lames de contact → la carte et les résistances sont alimentées → l'électroaimant attire l'armature → le chariot reste en bas.

**Ordre à la fin** **[P]** : fin du temps → la carte coupe l'électroaimant → le ressort remonte la pièce de commande → les contacts s'ouvrent, les résistances s'éteignent → le pain monte (sauf s'il est coincé).

**Débranché** : sans courant, pas d'aimant, le levier ne tient pas. Vrai des modèles à électroaimant **[P]** (déduit du brevet) et confirmé par les forums de dépannage **[S]**. **Pas de tous** : d'anciens modèles à minuterie mécanique ou bilame ont un verrou mécanique **[O]** (brevets de minuterie à bilame vus en liste, non lus).

**Principe (beat `principe`)** : choisir **l'électroaimant**. « Le courant fabrique l'aimant ; plus de courant, plus d'aimant ; le ressort gagne. » Il explique à la fois l'éjection, le levier qui remonte débranché et le geste à faire. La résistance qui rougit est moins originale ; son chiffre (600 °C) sert à la menace.

## Chiffres

| Fait | Niveau | Source |
| --- | --- | --- |
| Les éléments chauffants restent **sous tension** et peuvent **dépasser 600 °C** | [P] | Electrical Safety First |
| Bouton de dorure = potentiomètre qui fixe la **durée** du cycle (pas une température) | [P], modèle du brevet | US6429407 |
| Certaines cartes ajustent la durée selon la fournée précédente, la température de départ, la tension | [P], modèle du brevet | US6429407 |
| Sans correction, la 2e fournée sort plus brune à durée égale : l'appareil est déjà chaud | [S] | US5698123 (résumé) |
| En essai, les grille-pain testés (sauf un cas) ont produit des flammes de **plus de 30 cm** | [S], 2004, conditions non lues | avis CSC (résumé) |
| La norme tolérait fumée et flammes lors des essais de fonctionnement anormal (2004) | [S] | avis CSC |
| Électroaimant du brevet : ≈ 70 V, sous tension ≈ 15 % du temps (version 120 V) | [P], ne pas dire | US6429407 |

**Aucune durée mesurée en secondes trouvée** pour les crans 1 à 6. « Les chiffres sont des minutes » : ne pas en parler autrement que « le bouton règle un temps ».

**Norme** : IEC 60335-2-9, édition 2019, a révisé les essais anormaux des grille-pain (19.11.2 et 19.102). **Texte non lu** (payant) : ne rien lui faire dire.

**Rappels** : Tefal TL640810 (2021, choc électrique) et POTYYH (janvier 2026, isolation et mise à la terre) sur RappelConso **[S]** ; Hamilton Beach 2008/2011 (résistance restée alimentée) **[S]** ; Bodum Bistro 2019 (choc) **[S]**. Aucun ne porte sur une tranche coincée.

**Différentiel 30 mA** : il coupe quand du courant part vers la terre. **[O, raisonnement d'électricité courante, pas de source explicite trouvée]** : si le courant entre et ressort par toi entre deux conducteurs de l'appareil, il ne voit pas de déséquilibre. Ne dire ni « il te protège » ni « il ne sert à rien ».

**Coupure unipolaire / fiche réversible** : **non vérifié**. Le brevet lu décrit une **paire** de contacts (120 V, américain). Ne pas affirmer « levier relevé, les fils restent sous tension ». Le conseil reste : branché, on ne met rien dedans.

## Ce qui retourne une idée reçue

1. **« La minuterie éjecte le pain. »** Elle n'éjecte rien : elle **lâche un aimant**, c'est un ressort qui pousse **[P]**. La plus sûre.
2. **« Le bouton règle la force de chauffe. »** Il règle un **temps** **[P]** (sur ce type de modèle ; dire « sur presque tous » serait trop).
3. **« Minuterie finie, chauffe finie. »** Pas sur tous les appareils : tranche coincée, certains pouvaient rester alimentés **[S]**. La plus forte, à formuler avec « certains ».

## La question du commentaire

1. **« Chez toi, après le petit-déj, il reste branché ou débranché ? »** (la mieux : une réponse fait peur, deux camps, un mot)
2. « Débranché, ton levier : il reste en bas ou il remonte ? » (test sans danger, grille-pain vide)
3. « Ton tiroir à miettes, là : vide ou plein ? »

Les camps 1 et 3 sont les plus lisibles. La 2 a une réponse quasi unique.

**Réflexe à emporter, ce soir** : débranche-le, attends qu'il soit froid, vide le tiroir à miettes, laisse la prise débranchée (Electrical Safety First : débrancher hors usage, vider souvent) **[P]**.

**Raison d'envoyer** : à celui ou celle qui va chercher sa tartine avec un couteau ou une fourchette (ado, parent, coloc). Le geste à transmettre : **débrancher, laisser refroidir, pince en bois** **[P]**.

## L'histoire du système

Non recherchée à la source. Le nom souvent cité pour le grille-pain à éjection (Charles Strite, début des années 1920) est **non vérifié** ici : ne pas le dire sans contrôle.

## Pour l'annonce et le seuil

- **Annonce** (12 mots) : « le grille-pain : ton pain saute parce qu'un petit aimant perd son courant. »
- **Seuil** : « Si tu veux voir ce qui coupe quand ça coince… abonne-toi, on y arrive. »

## À ne pas dire

- « Débranche-le et le levier remonte sur tous les grille-pain. »
- « Une tranche coincée, ça chauffe toujours » ou « ça coupe toujours » : ça dépend du modèle.
- « Appuie sur Stop et c'est sans danger » (le bouton Stop ne garantit pas la coupure sur un chariot coincé).
- « Levier relevé, les fils sont encore sous tension » (non vérifié).
- « Le différentiel te sauve » ; « le différentiel ne sert à rien ».
- « La norme impose que… » (non lue).
- « Les chiffres sont des minutes » ; toute durée en secondes par cran.
- « Les grille-pain font X incendies par an » : aucune statistique trouvée.
- « 30 cm de flammes » sans « en essai » ; éviter dans la voix (2004, résumé seulement).
- Aucun plan d'un couteau dans la fente présenté comme une solution . Pince en bois seulement après avoir débranché.

## Ce que la voix peut dire

1. « Ta tranche est coincée. Ça fume. »
2. « Ces fils dépassent six cents degrés. »
3. « Un aimant retient ton pain en bas. »
4. « Pas de courant, pas d'aimant. »
5. « Le temps écoulé, l'aimant lâche. »
6. « Le ressort fait le reste. »
7. « Le bouton ne règle qu'un temps. » (modèles électroniques)
8. « Sur certains, ça peut continuer de chauffer. »
9. « Jamais de métal dedans. Jamais. »
10. « Débranche. Laisse refroidir. Pince en bois. »

## Sources

- [Brevet US6429407, Hamilton Beach/Proctor-Silex](https://patents.google.com/patent/US6429407B1/en) **[lu]** : montage complet, contacts, électroaimant, potentiomètre, chariot coincé et coupure.
- [Electrical Safety First, Toasters](https://electricalsafetyfirst.org.uk/guidance/product-safety/toasters) **[lu]** : éléments sous tension, plus de 600 °C, débrancher, pince en bois, miettes.
- [iFixit, démontage Finelife NV-023172](https://www.ifixit.com/Teardown/Finelife+NV-023172+2+Slice+Toaster+Teardown/32777) **[lu]** : pièces et photos.
- [HowStuffWorks, grille-pain](https://home.howstuffworks.com/toaster.htm) (résumé) : nichrome sur mica, rayonnement.
- [Avis CSC sur les grille-pain, 2004](https://www.economie.gouv.fr/files/files/directions_services/cnc/Avis_CSC/2004_avis_grille_pain.pdf) et [BOCCRF](https://www.economie.gouv.fr/files/files/directions_services/dgccrf/boccrf/05_03/a0030035.htm) : **non lus, erreur 403** ; seuls les résumés du moteur.
- [Pause Maison (Ouest-France)](https://pause-maison.ouest-france.fr/retournez-votre-grille-pain-au-dessus-de-la-poubelle-ce-soir-ce-qui-tombe-explique-pourquoi-les-notices-demandent-de-vider-le-petit-tiroir) **[lu]** : cite la CSC sur les miettes « caramélisées ».
- [US5698123](https://patents.google.com/patent/US5698123) (résumé) : fournées successives plus brunes.
- [RappelConso POTYYH](https://rappel.conso.gouv.fr/fiche-rappel/49634/Rapex), [Tefal TL640810](https://rappel.conso.gouv.fr/fiche-rappel/5067/Interne) (résumés).
- [CPSC, Hamilton Beach 2011](https://www.cpsc.gov/Recalls/2011/toasters-recalled-by-hamilton-beach-due-to-fire-hazard) : **non lue, accès refusé** ; résumé du moteur.
- [IEC 60335-2-9:2019](https://webstore.iec.ch/publication/61318) : **non lue** (payante).
- [London Fire Brigade, Avery Hill 2023](https://london-fire.gov.uk/incidents/2023/february/fire-at-student-accommodation-avery-hill), [Bloomsbury](https://www.london-fire.gov.uk/incidents/2023/november/flat-fire-bloomsbury), [Walthamstow 2026](https://www.london-fire.gov.uk/incidents/2026/april/house-fire-walthamstow) (résumés).
- [Short « Le grille-pain battu par une miette »](https://www.youtube.com/shorts/IxPHW5R3U0I) (vu en résultat de recherche).
