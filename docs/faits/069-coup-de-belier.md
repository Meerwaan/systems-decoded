# 069 — Le coup de bélier : « Ton mur cogne. Ta machine vient de couper l'eau. »

Niveaux : [P] source primaire lue · [S] secondaire · [O] ordre de grandeur / calcul maison. Requêtes web utilisées : 26 sur 30.

## 1. Verdict sur l'angle : **tient, à ajuster sur l'histoire**

- Le fait fort est vrai et sourcé : le bang est une onde dans l'eau, 885 m/s dans du PER, 1 400 m/s dans du cuivre (soit 3 200 à 5 000 km/h), et le fabricant dit que la surpression peut atteindre 18 à 29 bars (cas calculé, v = 2 m/s).
- Pas « vu et revu » au sens d'un film à 1 M : les explicatifs trouvés sont surtout des tutos de pose d'anti-bélier (FR) et des « pourquoi ça bang » (EN). Aucun compteur de vues lisible (YouTube refuse la lecture de la page). Pour la saturation : **non vérifiée**, voir § Sources.
- **Spectacle** : faible tel quel (un mur qui cogne ne se voit pas). À sauver par l'image : la machine ferme sa vanne, une onde (front de pression) traverse le tuyau en éclaté, le piston de l'anti-bélier recule et comprime l'air. Visible sans le son : l'onde qui part de la vanne, le raccord qui blanchit. Aucun événement physique énorme et daté trouvé pour une maison ; ne pas en inventer.
- **Histoire** : faible aussi (pas de victime ni de cas daté en maison). À ajuster : le héros est ton propre raccord caché dans le mur, qui encaisse des centaines de coups par an ; raison d'envoyer à un proche : « ton bailleur / ton voisin a ce bruit ». Si l'orchestrateur veut un cas dramatique : rupture de conduite forcée par coup de bélier, cas réel (Owens River Gorge, Californie, 1991 ; Lapino, Pologne), voir § 2. Cela fait « grosse machine », pas « maison » : c'est un plan d'ouverture possible, pas un cas maison.
- Angle conseillé : garder « ton mur cogne », mais la menace n'est pas le bruit, c'est le raccord (fuite sous 10 ans).

## 2. La scène

- Scénario typique sourcé : lave-linge ou lave-vaisselle, fin de remplissage, l'électrovanne se ferme, l'eau (qui roule dans le tuyau) s'arrête net, le mur cogne. ISTA cite lave-vaisselle et lave-linge comme causes (lors de leur alimentation en eau) [S] ; Wikipédia FR cite la même cause [S] ; Caleffi cite mitigeur, électrovanne, vanne à sphère, arrêt de circulateur [P].
- Cas réels de coup de bélier destructeur (pas maison) : Lapino (Pologne), conduite forcée éclatée par fermeture trop rapide du débit, étude ASCE 2001 [S, résumé lu seulement, non lu en entier] ; Owens River Gorge (LADWP, 1991) : surpressions dues à l'ouverture/fermeture rapide d'une vanne de dérivation + soudure défectueuse, 1 500 pieds de conduite aplatis par le vide [S, résumé du moteur de recherche, non vérifié à la source].
- À montrer : coupe de la maison (vanne de machine, tube, compteur), onde en couleur, piston qui recule. Jamais un « bang » filmé comme si c'était mesuré.

## 3. Le système qui sauve : l'anti-bélier

- Un petit amortisseur vissé sur l'arrivée d'eau de la machine (modèle lave-linge : filetage 3/4", 20x27), ou sous évier/lavabo (3/8"). Caleffi 525 : code 525150 pour lave-linge [P].
- Qui l'a : rien ne dit que c'est obligatoire dans une maison (voir § 10). Beaucoup d'installations n'en ont pas ; la machine n'en est pas livrée avec (non vérifié : ne pas le dire).

## 4. Le mécanisme ouvert (Caleffi série 525, fiche 01020 FR lue en entier, + fiche 525 EN) [P]

Pièces, dans le mot du fabricant :
1. **Corps** en laiton chromé (EN 12165 CW617N), cylindre.
2. **Piston** (« amortisseur » en polymère haute résistance) à **deux joints toriques** EPDM.
3. **Chambre fermée** : contient de l'air, joue l'amortisseur par compressibilité.
4. **Chambre ouverte** : reliée au tube, remplie de l'eau de l'installation.
5. **Ressort** en acier inox derrière le piston, dans la chambre à air (« ressort de tarage »).
6. **Raccord** (3/4" femelle à écrou tournant × 3/4" mâle pour la machine).
Taille : ≈ 84,5 mm de long, 46 mm de diamètre, 0,54 kg (modèle 3/4").

Ce qui déclenche : arrêt brusque du débit (fermeture rapide d'une vanne, d'un robinet, d'un mitigeur, d'une électrovanne ; ou arrêt d'un circulateur).

Ordre des événements : la vanne se ferme → l'eau en mouvement est arrêtée au niveau de la vanne → une surpression naît et part de la vanne vers l'amont, se répercute sur les obstacles et courbes → la surpression s'ajoute à la pression déjà là → l'eau pousse le piston de l'anti-bélier, qui comprime l'air et le ressort → l'onde est amortie ; l'efficacité mesurée par KIWA (Pays-Bas, norme BRL K632/02) : **plus de 60 % d'absorption** [P, fiche fabricant, donc revendication fabricant].
Réglages Caleffi : pression d'exercice max 10 bar, **pression min d'utilisation 3 bar**, pression de coup de bélier max supportée 50 bar, 90 °C. Il recommande un réducteur de pression à 3-4 bar à l'entrée du réseau (« valeur optimale pour l'efficacité de l'amortisseur ») [P].

Seuils : Caleffi appelle « manœuvre brusque » toute fermeture plus courte que le temps de réaction t* = 2L/v2 (aller-retour de l'onde). Exemple Caleffi : tube de 10 m, eau à 2 m/s, t* ≈ 14 ms pour acier et cuivre, ≈ 23 ms pour du PE-X. Au-delà de t*, la manœuvre est « lente » et la surpression est négligeable [P].

**Pourquoi ça marche (beat principe)** : l'eau ne se comprime presque pas, donc quand elle s'arrête elle n'a nulle part où aller et sa vitesse devient pression, ΔP = masse volumique × célérité × variation de vitesse, soit environ 10 bars par mètre par seconde d'eau arrêtée net avec c = 1 000 m/s (Joukowsky) [P : TU Delft/lmnoeng/Wikipédia confirment la formule ; calcul 1 000 × 1 000 × 1 = 10⁶ Pa = 10 bar]. L'anti-bélier donne à l'eau un endroit où aller : de l'air, qui se comprime.

## 5. Chiffres

| Fait | Valeur | Source / niveau |
| --- | --- | --- |
| Joukowsky | ΔP = ρ·c·Δv ; ρ = 1 000 kg/m³ | Wikipédia EN, lmnoeng.com, formule établie [P pour la formule] |
| Joukowsky avec c = 1 000 m/s, Δv = 1 m/s | 10 bar (calcul) | [O] ; lmnoeng donne ce même exemple |
| Célérité cuivre | 1 400 m/s (Caleffi : 1 393 pour tube 20x1 ; 1 400 pour 10 m 1/2") | Caleffi 01020 [P] |
| Célérité acier | 1 411 m/s | Caleffi [P] |
| Célérité PE-X (PER) | **885 m/s** | Caleffi [P] |
| Vitesse du son dans l'eau | 1 420 m/s à 7 °C | Caleffi [P] |
| Conversion | 885 m/s = 3 186 km/h ; 1 400 m/s = 5 040 km/h | calcul [O] |
| Surpression (exemple v = 2 m/s, 10 m, fermeture brusque) | acier 28,8 bar ; cuivre 28,5 bar ; PE-X 18 bar | Caleffi [P] ; à v = 1 m/s, diviser par deux (≈ 14 bar cuivre, ≈ 9 bar PER : « 14 bars » est une borne, pas une valeur type) |
| Vitesse d'eau limite DTU | 2 m/s (sous-sol, locaux techniques), 1,5 m/s (colonnes montantes) | Caleffi fiche cite le DTU 60.11 ; texte du DTU **non lu** [S] |
| Recommandation faible bélier | ≤ 1,5 m/s | Wikipédia EN [S] |
| Vitesse dans un tube de 12 mm de diamètre intérieur, 6 à 10 L/min | ≈ 0,9 à 1,5 m/s | calcul maison [O], ne pas dire sans « environ » |
| Aller-retour de l'onde, tube de 10 m en cuivre | ≈ 14 ms | Caleffi (14,3 ms) [P] |
| Temps de fermeture d'une électrovanne | « 30 ms à 2 s » pour une électrovanne courante | brevet US 12 281 719 (lave-linge), via le moteur de recherche ; **page non lue** (scan) [S/O] ; Tameson : « de quelques dizaines de ms à plusieurs secondes » [S] |
| Plafond Caleffi 525 | 50 bar coup de bélier, 10 bar service, mini 3 bar | Caleffi [P] |
| Pression d'essai d'efficacité | > 60 % d'absorption (KIWA) | Caleffi [P, revendication] |
| « plus de 40 bars » | vendeur Bricozor | [S] **à ne pas dire** |

Pour la question 2 : plus le tube est souple (PER), plus l'onde est lente (885 contre 1 400 m/s) et la surpression plus faible (18 contre 28,5 bar dans le même exemple) ; mais Caleffi note que ce tube plus souple se déforme et que l'anti-bélier est « encore plus » utile avec lui ; en encastré (gaine, isolant) le calcul est plus complexe [P].

## 6. Ce qui retourne une idée reçue (candidates de chute)

1. **Pour calmer l'eau, on lui donne de l'air.** Piston et chambre d'air dans un tube d'eau : l'ennemi (la compressibilité nulle de l'eau) est vaincu par l'air [P Caleffi, Futura].
2. **Le bruit n'est pas le choc : le choc a déjà eu lieu.** Le « bang » vient de la tuyauterie qui vibre ; la surpression, elle, traverse le tuyau en quelques centièmes de seconde [S] ; à vérifier avant de l'écrire si l'on veut le dire.
3. **Ce n'est pas la pression de ton réseau, c'est la vitesse de ton eau** (Caleffi : vitesse liée directement à la surpression) : un robinet qui ferme lentement ne cogne pas, une électrovanne si [P].
4. Contre-intuitif : un tuyau plastique souple n'est pas plus sûr : onde plus faible, mais « sollicitations pouvant dépasser la limite de résistance du tube » [P Caleffi].

## 7. La question du commentaire (fermée, à deux camps, un mot)

- « Chez toi, quand la machine finit de remplir : ça cogne… ou pas ? » (écoute à faire chez soi) : la réponse « ça cogne » fait peur. Recommandée.
- « Ton tuyau de machine : PER ou cuivre ? » (un mot, lisible chez soi sous l'évier).
- « Au bout du flexible de ta machine : un anti-bélier… ou rien ? » (se vérifie en regardant derrière la machine).
Écarter « tu le savais ? ».

## 8. L'histoire du système

- Joukowsky (Russie) établit la formule en 1898 (article de 1900) ; Frizell (États-Unis) en 1898 ; Allievi (Italie) en 1902 [Wikipédia EN, S]. Montgolfier invente le bélier hydraulique en 1792 (utilise le coup de bélier à son profit) [Wikipédia FR, S]. Menabréa : note de 1858 sur les chocs d'eau, ne pas lui attribuer la formule.
- Date de naissance de l'anti-bélier à piston ou membrane : **non trouvée**, ne pas dire.

## 9. Pour l'annonce (dite à la fin du 068, ravitaillement en vol du Rafale)

Phrase (15 mots) : « Abonne-toi : prochain dossier, ton mur cogne dès que la machine coupe l'eau. » Je compte 15 mots. Variante avec un fait sûr : « Abonne-toi : prochain dossier, une onde de 885 mètres par seconde traverse déjà tes tuyaux. » (16 mots ; 885 m/s = Caleffi, PE-X [P]).

## 10. À ne pas dire

- « 14 bars » comme valeur type : c'est cuivre à 1 m/s ; l'exemple Caleffi à 2 m/s donne 28,5 bar (borne haute de dimensionnement). Dire « jusqu'à plusieurs dizaines de bars » seulement avec « dans l'exemple du fabricant ».
- « Plus de 40 bars » (vendeur) : [S], pas de source.
- « Le DTU 60.11 impose un anti-bélier » : **non vérifié**. Les DTU 60.1 et 60.11 définissent les règles de pose (selon Caleffi) ; le texte n'a pas été lu (norme AFNOR payante). Ne pas citer comme obligation.
- « Un anti-bélier tous les 6 m » : seuil d'une fiche Watts (via moteur de recherche, PDF scan non lu), non confirmé par le DTU.
- « L'électrovanne ferme en 20 ms » : non trouvé. Brevet : 30 ms à 2 s selon les modèles. Dire « en une fraction de seconde ».
- « Le mitigeur fermé d'un coup » : confirmé comme cause par Caleffi (mitigeur monocommande) [P] ; pas de temps chiffré.
- « Le coup de bélier a fait exploser ta maison » : aucun cas daté en maison trouvé. Le bang n'est pas forcément un coup de bélier : de l'air dans les tuyaux ou des tuyaux mal fixés cognent aussi (forum, S).
- Ne pas dire que la surpression est « instantanée » en tout cas : Joukowsky vaut pour une fermeture plus rapide que 2L/c ; au-delà elle est atténuée [P lmnoeng, Caleffi].
- Ne pas dire que l'anti-bélier « supprime » : Caleffi mesure plus de 60 %.

## 11. Ce que la voix peut dire (phrases vraies telles quelles)

1. La machine finit de remplir. Sa vanne se ferme en une fraction de seconde.
2. L'eau qui roulait dans ton tuyau est arrêtée net.
3. Elle ne se comprime presque pas. Sa vitesse devient pression.
4. Une onde part de la vanne et traverse ta tuyauterie.
5. Dans un tube en PER, elle va à environ 885 mètres par seconde.
6. Dans du cuivre, elle dépasse 1 400 mètres par seconde.
7. Chaque mètre par seconde d'eau arrêtée, ça fait environ dix bars.
8. Dans l'exemple du fabricant, un tube de cuivre encaisse près de trente bars.
9. Pour calmer l'eau, on lui donne de l'air.
10. Un piston recule et comprime l'air. L'onde est absorbée à plus de soixante pour cent.

(Les phrases 7 et 8 : « environ dix bars par mètre par seconde » est une valeur idéalisée c = 1 000 m/s ; 8 vaut pour 10 m de cuivre, v = 2 m/s.)

## 12. Sources

- Caleffi, fiche 01020 FR « Anti-bélier série 525 » (https://www.caleffi.com/sites/default/files/media/external-file/01020_FR.pdf) : lue en entier (via extraction locale du PDF). Formule, tableau acier/cuivre/PE-X, définition manœuvre brusque/lente, principe du piston, KIWA > 60 %, installation, réducteur 3-4 bar, DTU 60.1 et 60.11 cités pour la pose, 3 bar mini.
- Caleffi, fiche 03521 EN (https://www.caleffi.com/sites/default/files/media/external-file/03521_EN.pdf) : lue. Pièces, 50 bar, installation près de l'organe de coupure, sans maintenance.
- Wikipédia FR « Coup de bélier » : lue. Définition, histoire, lave-linge cité ; ne donne pas la célérité. Wikipédia EN « Water hammer » : lue. Joukowsky 1898, 1,5 m/s, causes ménagères.
- lmnoeng.com/WaterHammer/impulse.php : lue. ΔP = ρcΔV, exemple 1 MPa, temps 2L/c.
- ISTA (https://www.ista.com/fr/blog/eau/tout-savoir-sur-les-coups-de-belier/) : lue. Électroménager, risques (raccords, fuites), régulateur de pression.
- Futura (https://www.futura-sciences.com/maison/definitions/maison-antibelier-10509/) : lue. Membrane et gaz, où poser.
- Brevet US 12 281 719 (patentsgazette.uspto.gov, week 16, 2025) : **non lu** (scan illisible ; page 404). Chiffre « 30 ms à 2 s » tiré du résumé du moteur de recherche seulement.
- Tameson « Solenoid valve response time » : non ouverte, résumé du moteur seulement.
- Watts, fiche anti-bélier pneumatique 15M2/05 : **non lue** (PDF image, aucun texte). « 6 m » vient d'un résumé de recherche.
- Texte du DTU 60.1 / 60.11 (AFNOR) : **non lu**.
- Saturation : recherches YouTube et TikTok faites ; pages YouTube non lisibles (pas de compteur). Titres vus (FR) : « installer un anti bélier sur sa plomberie », « Le bruit d'un coup de bélier sur un circuit en cuivre » (Short), « Coup de bellier », « coups de belier », « Le coup de Bélier – Initiation à l'Hydraulique sous pression », « Bruit dans ma tuyauterie (lave-vaisselle, lave-linge) ». TikTok : un seul résultat pertinent, « Je vous montre comment poser un anti bélier » (@plomberiesolution), ≈ 396 j'aime. EN : « What is Water Hammer? LIVE DEMONSTRATION », « Water Hammer Explained: Why Your Pipes BANG! » (Short). Aucune explication de cet angle vue à plus de 1 M (non mesurable : à vérifier à la main).
