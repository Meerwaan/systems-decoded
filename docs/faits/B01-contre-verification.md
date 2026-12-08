# B01 — Contre-vérification

**Verdict : 6 phrases à corriger** (4 dans le film : `comment`, `principe`, `repos`, `chute` ; `post.pinned` ; `post.shop`). Le reste tient. Requêtes web : 2 sur 12 (PowerStream relu, protection « reverse charge »).

## Points demandés

- **« plus de 400 ampères »** : tient. PowerStream (relu) : > 650 A à l'appel, ≈ 400 A établis (diesel 4 cylindres) ; ≈ 750 A de crête sur un petit essence. « Plus de quatre cents » est vrai à l'appel pour les deux.
- **« moins d'un watt-heure » : FAUX pour le diesel.** La page PowerStream donne **0,25 Ah et ≈ 3 kW pendant 2,4 s** pour le diesel, soit ≈ 3 Wh (0,25 Ah × 12 V) ou ≈ 2 Wh (3,2 kW × 2,4 s). Seul le petit essence est à 0,8 Wh (≈ 3 000 J). Le dossier a repris « moins d'un Wh » pour les deux. Cela ne vaut pas non plus au gel : le démarreur tire plus quand l'huile est épaisse. Ordre de grandeur honnête : un à deux, voire trois watt-heures.
- **« pas vide »** : tient dans la scène du gel (les batteries à 12,4 V sont à 50-80 %), mais ce n'est pas vrai de toute batterie morte (phares laissés allumés). La scène le cadre. Le dossier dit « souvent » : la voix ne doit pas le contredire ailleurs. Voir « reste ouvert ».
- **« à l'envers, la porte reste fermée »** : trop absolu. Le dossier note « sur la plupart des modèles », et le bouton Boost coupe l'anti-inversion (AstroAI, Lectron). À nuancer.
- **Le plomb froid qui freine** : tient (Midtronics [S] : résistance interne élevée à froid ; capacité ≈ 50 % à −18 °C). « Le lithium, presque pas » : la valeur « quelques milliohms » n'a pas de source nommée, et le lithium se dégrade aussi au froid (Battery University, BU-502 [P]) ; « presque pas » promet trop.
- **L'alternateur qui recharge** : tient (notices fabricants [S]). « La boîte ne recharge pas ta batterie » tient. « Elle la remplace » laisse entendre que la batterie sort du circuit : le booster se met **en parallèle**, la batterie y reste. À préciser.
- **Fiche TOPDON JS3000** : tient. Les deux fiches PDF lues [P] listent « inversion de polarité » et « retour de charge ». Le « retour de charge » est bien le courant de l'alternateur qui reviendrait vers la boîte (AstroAI « Alternator Block », notice Loftek : sortie coupée). « Elles marchent toutes comme ça » est faux (« toutes »).

## Phrase par phrase

- **accroche** « Ta batterie est morte. Pourtant, elle n'est pas vide. » : tient (scène du gel, qualifiée ensuite). Voir « reste ouvert ».
- **promesse** « Et une boîte qui tient dans ta main redémarre ta voiture. Mais alors… il lui manque quoi ? » : tient.
- **scene** « Matin de gel, déjà en retard. Tu tournes la clé : le démarreur traîne, puis clic. Plus rien. Pince rouge sur le plus. Et la noire… pas n'importe où. » : tient (scénario annoncé dans `sources`).
- **ouvre** « Alors… on l'ouvre. » : tient.
- **eclate** « Sur le câble, un boîtier qui mesure ta batterie. Dans la boîte, un interrupteur électronique : la porte. Et au fond… le cœur : des cellules au lithium. » : tient. Tous les modèles n'ont pas le boîtier de pince, mais l'éclaté est celui d'un booster à pinces intelligentes ; le mot « interrupteur électronique » est le mot juste (MOSFET ou relais).
- **principe** : **à corriger**. « Le lithium, presque pas. » promet trop et n'est pas sourcé. Le reste tient (« toute batterie freine son propre courant : sa résistance interne », « plus de quatre cents ampères », « froide, la tienne freine fort : sa tension s'effondre »).
- **repos** : **à corriger**. « La porte reste fermée » sans réserve. La consigne pour la pince noire (« là où le dit ta notice, sinon une masse métallique, loin de la batterie ») tient, c'est la formule du dossier.
- **zero** « Zéro. Tu tournes la clé. Ton démarreur réclame son courant. Ta batterie ne suit pas. » : tient.
- **reponse** « Le courant part de la boîte. Il longe ta batterie, droit au démarreur. Qui tourne. Le moteur prend. La porte se referme : rien ne revient dans la boîte. » : tient. La fiche TOPDON [P] et AstroAI [S] soutiennent la protection ; on dit « la porte se referme » à l'image, le geste exact n'est décrit nulle part, et beaucoup de notices demandent de débrancher le booster (voir « reste ouvert »).
- **chute** « La boîte ne recharge pas ta batterie. Quelques secondes, elle la remplace. Ton alternateur fera le reste. » : **à corriger** (léger), « remplace » : la batterie reste branchée en parallèle.
- **comment** : **à corriger**, « moins d'un watt-heure » (voir plus haut). « Elle ne peut plus pousser » tient.
- **like** « Like : pour celui dont la voiture dort dehors, cet hiver. » : tient.
- **abo** « Abonne-toi : prochain dossier, ta bouilloire. Elle s'éteint quand l'eau bout… sans aucun thermomètre. » : tient selon le dossier 071 (fait déjà validé). Voir « reste ouvert ».
- **boucle** « Et un matin de gel… » : tient.
- **post.caption** : tient (même « pas vide » que l'accroche, cadré par « un matin de gel »).
- **post.pinned** : **à corriger** (« ne se booste pas » sonne comme une impossibilité technique ; les notices Kia disent de ne pas le faire, par risque de rupture ou d'explosion). « Peut geler par grand froid » tient, sans chiffre.
- **post.shop** : **à corriger** (« toutes »). La suite tient.

## Phrases de remplacement

- **principe** : « Pourquoi ça marche ? Toute batterie freine son propre courant : sa résistance interne. Ton démarreur tire plus de quatre cents ampères. Froide, la tienne freine fort : sa tension s'effondre. Le lithium, bien moins. »
  - `text` : « … Le +lithium+, bien moins. » ; `vo` : « … Le lithium, bien moins. »
- **repos** : « La noire : là où le dit ta notice, sinon une masse métallique, loin de la batterie. Pinces à l'envers ? Sur la plupart, la porte reste fermée. À l'endroit, elle s'ouvre. Reste ta clé. »
  - +3 mots ; l'image (LED rouge, porte fermée) ne change pas.
- **chute** : « La boîte ne recharge pas ta batterie. Quelques secondes, elle prend le relais. Ton alternateur fera le reste. » (même longueur ; `text` : « … elle prend le +relais+. »)
- **comment** : « Il lui manquait quoi ? Un démarrage coûte un ou deux watt-heures : ta batterie n'est pas vide. Elle ne peut plus pousser. En commentaire : dans ton coffre, ce soir, de quoi redémarrer… ou rien ? » (`vo` : même texte avec les balises et pauses d'origine ; le mot « un ou deux watt-heures » remplace « moins d'un watt-heure » ; le plan d'image « fine tranche » reste vrai.)
- **post.pinned** : « Une batterie déchargée peut geler par grand froid. Gelée, on ne la booste pas. Dans ton coffre, ce soir : de quoi redémarrer… ou rien ? »
- **post.shop.phrase** : « Beaucoup marchent comme ça. Celle du panier, c'est la TOPDON JS3000 : d'après sa fiche, elle est protégée contre l'inversion de polarité et contre le retour de charge. »
- **`sources` (ligne « Un démarrage coûte moins d'un watt-heure »)** à réécrire : « ≈ 0,8 Wh sur un petit essence (≈ 3 000 J), ≈ 0,25 Ah (≈ 2 à 3 Wh) sur un diesel 4 cylindres — PowerStream [S] ; au gel, davantage : d'où « un ou deux », ordre de grandeur [O] ». Idem dans le dossier de faits § 6 et § 11 (point 1).

## Reste ouvert

- **« n'est pas vide » en général** : une batterie à plat parce que les phares sont restés allumés l'est vraiment. L'accroche tient parce que la scène est un matin de gel ; si Merwan veut une garantie totale, « Pourtant, elle n'est souvent pas vide » (au prix d'un mot dans l'accroche, hors des trois premiers).
- **« sans aucun thermomètre » (abo)** : une bouilloire coupe avec une lame bimétallique chauffée par la vapeur, c'est un capteur de température au sens large. Fait validé au 071, hors du périmètre de ce dossier ; à reverrouiller dans la contre-vérification du 071.
- **« la porte se referme » sur la fin du démarrage** : prouvé pour la fonction « retour de charge » (fiche TOPDON, AstroAI, Loftek), mais beaucoup de notices demandent aussi de débrancher le booster à la main. L'image du booster « déjà débranché » en `chute` est cohérente avec ça.
- **Le lithium au froid** : un booster laissé dans un coffre à −10 °C délivre moins ; non traité, et le film ne le dit pas.
- **Le 3000 A de l'emballage** n'est pas dans le film (c'est voulu ; « à ne pas dire » respecté).
- **« Pince noire »** : le film dit « là où le dit ta notice », formule conforme à § 10.
- **« Reste ta clé » / chrono** : sans objet factuel.
- **Image** : « la porte reste fermée » avec LED rouge sur les pinces inversées montre un cas général ; ne pas écrire à l'écran « toujours ».
