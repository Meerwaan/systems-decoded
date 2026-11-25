# 053 — Contre-vérification du script (La carte sans contact)

Faite le 18/11/2026. 7 requêtes web utilisées (sur 12).

## Verdict

**2 phrases à corriger** sur 16 beats : `repos` (« à moins de quatre centimètres… à cinq », trop net pour la physique) et `comment` (la réponse à « combien il peut te prendre ? » laisse croire 50 € au total). Tout le reste tient. Les corrections sont des précisions, pas des erreurs de fond ; l'angle, la scène et la chute sont sûrs.

## Points demandés

1. **« Ta banque doit te rembourser » : tient.** Code monétaire et financier, en vigueur au 18/11/2026 (Légifrance) : L133-18 (remboursement immédiat, au plus tard à la fin du jour ouvrable suivant le signalement, sauf soupçon de fraude du client ; signalement dans les 13 mois). L133-19 II : pas de responsabilité si l'instrument ou ses données sont détournés à l'insu du payeur. L133-19 V : aucune conséquence financière si la banque n'a pas exigé d'authentification forte (c'est le cas du sans contact sous plafond). L133-19 IV : le client supporte tout seulement en cas de fraude de sa part ou de négligence grave. Que Choisir 2021 : c'est à la banque de prouver la négligence. « Doit » est donc juste ; la voix ne promet pas « toujours » et c'est bien. Le film ne dit pas « tu n'as rien à faire » : à garder. Reste ouvert : le délai (24 h ouvrées, 13 mois) n'est pas dit, bien.
2. **« Elle répond sans émettre, elle freine le champ, par à-coups » : tient.** Modulation de charge : la carte n'a pas d'émetteur, elle fait varier la charge de sa bobine et le terminal lit ces variations comme des bits (sous-porteuse 847,5 kHz, [S] Wikipédia ISO/IEC 14443). « Freine » est une image acceptable. Pour l'image : montrer la variation vue **au niveau de la bobine du terminal**, pas le champ de toute la rame qui faiblit.
3. **« Plus de treize millions de fois par seconde » : tient.** 13,56 MHz (ISO/IEC 14443, NFC), [S] mais constant et sans ambiguïté ; « plus de treize » est exact.
4. **« Moins de quatre centimètres » : le chiffre est officiel, la formulation est trop forte.** Service-Public F2910 (vérifiée le 10/09/2026, relue) dit « à moins de 4 centimètres d'un boîtier spécial » : c'est la distance d'usage, pas une limite physique. La norme parle d'environ 10 cm nominal ; des essais de laboratoire avec lecteur de 4 W atteignent 27 cm, un chiffre jusqu'à 60 cm (SSTIC 2024). Dire « ne répond qu'à moins de quatre » est donc faux au sens strict, et « le terminal est à cinq » laisse entendre qu'à 5 cm rien ne se passe (un vrai terminal lit souvent à 5 cm). Voir `repos`.
5. **« Cinquante euros » : tient comme chiffre, pas comme réponse.** Service-Public : « limité à 50 € par opération » (relu). Mais la banque fixe un cumul (code exigé après 5 paiements ou autour de 150 €, selon la banque ; Que Choisir : « code après 5 paiements »). Le C demande « combien il peut te prendre ? » : « 50 euros au plus » s'entend comme un total. Voir `comment`.
6. **Annonce du 054 : tient, 800 kg passe de [S] faible à [S] solide.** France 3 Hauts-de-France : tour Kennedy de Loos, 95 m, abattue le 20/07/2025 à 11 h 30 avec 800 kg d'explosifs placés à différents endroits ; Loos Hebdo reprend 800 kg ; Démotivateur aussi. « Quelques secondes » : ICI et Batiweb (effondrement concentré sur quelques secondes). « Sur place » : foudroyage, la tour tombe dans son emprise. Aucun chronométrage réel trouvé : la voix ne donne aucun nombre de secondes, bien. La phrase dit « une tour de 95 mètres », sans nommer Loos : aucune fausseté. Seule condition : le 054 doit rester sur la tour Kennedy (95 m, 800 kg), sinon l'annonce ne tient plus.

## Phrase par phrase

- **accroche** « Ta carte paie. Sans sortir de ta poche. » : tient (le paiement a lieu avec la carte au fond de la poche, Service-Public ; fait vrai, ton de défi).
- **promesse** « Elle n'a pas de pile. Le terminal d'un inconnu l'allume… et elle lui répond. Combien il peut te prendre ? » : tient. Carte passive, alimentée par couplage inductif ([P] Black Hat 2019, p. 4). « D'un inconnu » : un terminal de paiement réel (Montpellier 2021), sans prétendre que ça arrive à tout le monde.
- **scene** « Tram bondé. Un sac se plaque contre toi… ne te demandera rien. » : tient comme **reconstitution** (cas de Montpellier, Que Choisir : TPE dans un sac, montant saisi, ≤ 50 €). « Il descend au prochain arrêt » et le décor sont inventés, mais la voix ne les donne ni comme réels ni avec un chiffre ; les sources et la description YouTube le disent. « Ne te demandera rien » : vrai sous plafond, pas de code. Ne rien ajouter qui donne un nombre de victimes ou une durée réelle.
- **ouvre** « Alors… on l'ouvre. » : phrase signature, intacte.
- **eclate** « Pas de pile. Un fil fait le tour de la carte : la bobine. Elle nourrit le module doré… et au cœur, la puce. » : tient. Antenne en bordure ([S] brevets de cartes double interface). Pour l'image : la puce est **dans** le module doré (petit), pas un élément séparé au centre de la carte ; pas de nombre de spires.
- **principe** « Le terminal fait osciller un champ magnétique : plus de treize millions de fois par seconde. Et un champ qui bouge fait naître un courant dans ta bobine. Ce courant nourrit ta puce. » : tient (induction, loi de Faraday ; 13,56 MHz). « Bouge » pour « varie » : image acceptable pour l'oreille.
- **repos** « Loin d'un terminal, ta carte dort. Elle ne parle jamais la première. Elle ne répond qu'à moins de quatre centimètres. Le terminal est à cinq. » : **à corriger** (voir plus bas). « Ne parle jamais la première » tient ([P] Black Hat p. 4).
- **zero** « Secousse. Le sac s'écrase contre toi. Trois centimètres. Le champ traverse ta poche. Ta bobine s'allume. » : tient (un tissu ne bloque pas un champ magnétique ; 3 cm est dans la portée d'usage).
- **reponse** « Ta puce s'éveille. Le terminal dicte le montant. Elle répond sans émettre. Elle freine le champ. Par à-coups. Payé. Dans la rame, une seule carte s'allume : la tienne. » : tient. Le terminal envoie montant, devise, nombre imprévisible ([P] Black Hat) ; modulation de charge, voir point 2. « Une seule carte » : sous-entendu vrai dans la scène (les autres sont à plus de quelques centimètres) ; ne pas montrer deux cartes qui répondent.
- **chute** « Voilà son secret : on ne te vole pas depuis le trottoir. Pour que ta carte réponde, il faut presque la toucher. » : tient. Les attaques par relais demandent un appareil près de la carte ; les lecteurs de laboratoire à forte puissance (27 cm) ne tiennent pas dans un sac et ne sont pas un « trottoir ». « Presque la toucher » est cohérent avec « quelques centimètres ».
- **comment** « Combien il peut te prendre ? Cinquante euros au plus, par paiement sans code. Ta banque doit te rembourser. En commentaire : ta carte, dans un étui… ou nue ? » : **à corriger** (la réponse au C, voir plus bas). Le reste tient : question fermée à deux camps ; étui recommandé par Service-Public.
- **like** « Like : pour ton ami qui prend le tram, carte en poche. » : tient.
- **abo** « Abonne-toi : prochain dossier, la démolition. Une tour de quatre-vingt-quinze mètres, huit cents kilos d'explosif… et tout s'effondre en quelques secondes, sur place. » : tient (point 6).
- **boucle** « Pendant ce temps, dans le tram, » : tient (se raccorde sur « Ta carte paie. »).

## Phrases de remplacement

**repos** (même rôle, un mot de moins) :
« Loin d'un terminal, ta carte dort. Elle ne parle jamais la première. Elle ne répond qu'à environ quatre centimètres. Le terminal est à dix. »
Dans `text` : `Elle ne répond qu'à environ [4|quatre] centimètres. Le terminal est à *[10|dix]*.` (l'ancien `*cinq*` est à remplacer ; aucun repère de `cues` ne tombe sur « cinq »). Dans `vo`, même texte avec la balise `[warm, conversational]`. L'image : 10 cm au repos, puis 3 cm à `zero`.

**comment** :
« Combien il peut te prendre ? Cinquante euros par paiement, et ton code revient vite. Ta banque doit te rembourser. En commentaire : ta carte, dans un étui… ou nue ? »
Ligne `vo` : `Cinquante euros par paiement, et ton code revient vite.` à la place de `Cinquante euros au plus, par paiement sans code.` (9 mots contre 7 : le beat reste dans la même durée à une pause près ; à reprendre seulement si la voix le dépasse). Le répondant à « combien » est maintenant honnête sur le fait que plusieurs paiements de suite sont possibles, sans chiffre qui varie selon la banque. À signaler : `post.pinned` donne déjà un fait vrai que le film ne dit pas (9 € pour 100 000 €) : inchangé.

## Reste ouvert

- Cumul exact avant le code : 5 paiements ou ~150 €, plafond fixé par la banque. Sources : Que Choisir, comparateurs, questions de l'Assemblée ; la règle européenne n'a pas été lue à la source. La voix ne donne donc **aucun** chiffre de cumul.
- Portée : le chiffre « 4 cm » reste à l'écran dans `text` du beat `repos` (Service-Public), avec « environ » à la voix. La norme ISO/IEC 14443 (≈ 10 cm) n'a pas été lue à la source, seulement via des résumés.
- Vérifier au montage que le 054 reste sur la tour Kennedy (95 m, 800 kg).
- 13,56 MHz n'est cité que depuis des résumés de la norme ([S]) ; le chiffre est standard et stable.
