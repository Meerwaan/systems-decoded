# 058 — Hors-jeu : le but refusé pour une pointe de pied

Niveaux : **[P]** source primaire lue · **[S]** secondaire · **[O]** ordre de grandeur. Fiche écrite le 18/11/2026 ; 24 requêtes web.

## Verdict sur l'angle

**Tient, à ajuster.** « Comment la machine sait au centimètre » est vrai mais pas aussi net qu'on le croit : le système tranche sur des images à 50 par seconde, et c'est le capteur du ballon (500 mesures par seconde) qui date la passe. Vu et revu : **moyennement**. L'animation officielle FIFA/UEFA tourne partout (CdM 2022, Euro 2024). Peu montré : l'intérieur du ballon et le « pourquoi 20 ms comptent » en 3D.
**Se voit : ●●○.** Ce n'est pas un choc physique, mais une ligne qui se fige sur un corps en pleine course est lisible sans le son.
**Test spectacle** : un tir ou une passe qui part, le ballon quitte le pied, la ligne se plaque sur un orteil (événement en cours, lisible en une seconde). **Test histoire** : toi, supporter, ton but fêté 40 secondes puis retiré ; raison d'envoyer à un proche : « elle tranche une pointe d'orteil ». Les deux passent.
**Angle conseillé** : le but retiré pour quelques centimètres, et le vrai secret : la machine ne regarde pas l'orteil, elle regarde **l'instant** où le ballon quitte le pied. **Alerte production** : la Ligue 1 n'utilise PAS ce système (voir § 3) ; ne jamais dire « en Ligue 1 ».

## 1. La scène

**Cas réel (recommandé)** : Allemagne 2-0 Danemark, 8e de finale de l'Euro 2024, **29/06/2024**. Joachim Andersen marque (48e selon ESPN) ; le but est annulé : le Danois Thomas Delaney était hors-jeu d'une **pointe de pied** quand Christensen a prolongé le ballon. ESPN : avec l'ancien système (marge de 5 cm au bénéfice de l'attaquant), le but aurait été validé ; le système semi-automatique n'a pas de marge. [S ESPN ; heise : « au plus 5 cm », légende de photo] Un club, un pays : aucun parti pris, c'est le système qui tranche. Note : heise décrit tantôt « pointe du pied », tantôt « largeur d'un pied » : ne dire que « la pointe du pied ».
**Variante** : Belgique 2-0 Roumanie, **22/06/2024**, Cologne : but de Lukaku refusé en seconde période (≈ 64e), décision en **46 s** [S ESPN]. Lukaku a eu 3 buts refusés à cet Euro (Slovaquie : un pour hors-jeu ≈ 55e, un pour main d'Openda 86e) [S].
**À montrer** : un joueur en course, ligne de défense, ballon qui part ; le squelette de 29 points ; la ligne qui s'arrête sur la pointe du pied ; le temps (46 à 55 s) au chrono.

## 2. Première image (proposition)

Ras de la pelouse, ballon flou qui quitte la chaussure d'un passeur, une ligne blanche de défense au premier plan, un attaquant lancé en arrière-plan ; aux rayons X, au cœur du ballon, un petit capteur qui clignote. Le ballon bouge dès l'image 1 par son sujet.

## 3. Le système qui sauve (ce qu'il est, où, qui l'a)

- **SAOT** (semi-automated offside technology) : caméras de suivi + IA + (parfois) capteur dans le ballon. **Un arbitre vidéo valide toujours** ; l'arbitre sur le terrain décide. FIFA : le VAR informe l'arbitre, qui prend la décision finale. [P FIFA inside.fifa.com]
- **Coupe du monde 2022** (Qatar) : 12 caméras, 29 points par joueur, 50 fois par seconde, capteur dans le ballon à 500 Hz. [P FIFA]
- **Ligue des champions** : depuis la phase de groupes 2022-23 ; 10 caméras par stade, 29 points, **pas de capteur dans le ballon** : l'IA fixe le point de frappe à partir des images à 50 i/s. [S ESPN]
- **Euro 2024** : SAOT **et** ballon connecté (Adidas Fussballliebe, capteur IMU 500 Hz, mis au point avec Kinexon). UEFA : 10 caméras, 29 points. [P UEFA ; S ESPN/heise]. **Divergence** : heise écrit 12 caméras, UEFA écrit 10. Dire « une dizaine ».
- **Premier League** : depuis le 12/04/2025 (J32), débuts en FA Cup le 28/02/2025 ; système différent : environ 30 caméras (ESPN dit des iPhone, [S] à ne pas relayer), 100 images/s, pas de capteur, **marge de ≈ 5 cm gardée**. [S ESPN]
- **Coupe du monde 2026** : « SAOT avancé » ; 16 caméras par stade ; chaque joueur scanné en 3D pour son avatar ; les hors-jeux nets vont **directement aux arbitres** sur le terrain. [P FIFA inside.fifa.com, 2026]. Ne pas citer « 10 cm / 50 cm » vus dans la presse : non vérifié.
- **Ligue 1 : NON.** Le Phocéen (RMC Sport), 18/11/2026 : hors-jeu tracé à la main par un opérateur sous supervision VAR ; aucune décision annoncée pour passer au semi-automatique (coût). [S, non confirmé côté LFP]. Serie A et LaLiga l'utilisent [S, Sport Buzz Business].

## 4. Le mécanisme ouvert

Pièces (mot du métier) :
1. **Caméras de suivi** sous la toiture : 10 à 12 (selon source/compétition), ≈ 50 images/s. [P/S]
2. **Squelette** : 29 points par joueur (membres, extrémités), pour les 22 joueurs, modèle 3D temps réel (Hawk-Eye « SkeleTRACK », [S heise]).
3. **Capteur inertiel (IMU) au centre du ballon**, suspendu : 500 mesures/s ; ≈ 14 g [S heise, non confirmé ailleurs] ; Euro/CdM, pas en Ligue des champions. [P FIFA, S]
4. **Point de frappe** : l'instant où le pied touche le ballon ; calculé auto, vérifié à l'œil par le VAR ; manuel possible. [P FIFA]
5. **Ligne virtuelle de hors-jeu**, posée sur le 2e dernier défenseur, à l'image du point de frappe.
6. **Salle VAR** : l'opérateur valide, avertit l'arbitre par l'oreillette.
7. **Avatar 3D / animation** : mêmes données ; affichée aux écrans du stade et aux diffuseurs après la décision. [P FIFA]

Ordre : le ballon est joué → l'IMU enregistre le pic d'accélération (contact) → le système fixe l'image du point de frappe → il fige les 22 squelettes à cet instant → ligne → le VAR contrôle → l'arbitre décide → l'animation passe au stade. Délais : décisions Euro 2024 : 46 s (Lukaku-Roumanie), 48 s (Ronaldo, Portugal-Tchéquie), 55 s (Suisse-Hongrie) [S ESPN] ; moyenne rapportée 46 s contre 58 s en Ligue des champions 2023-24 [S ESPN]. FIFA : décision VAR de hors-jeu 70 s en moyenne avant, cible ≈ 25 s [S ESPN].

**Pourquoi ça marche** (beat `principe`) : la loi 11 juge la position **à l'instant où le coéquipier touche le ballon** [P FA, loi 11] ; tout se joue donc sur la date : à 50 images/s, deux images sont séparées de 20 ms ; avec un capteur à 500 mesures/s, 2 ms. À 8 m/s (un sprint), un joueur avance de **16 cm en 20 ms** et de **1,6 cm en 2 ms** (calcul : 8 × 0,02 ; 8 × 0,002 ; [O]). Une estimation de 16 cm par image figure aussi dans un préprint non relu [S]. Le capteur sert à dater, pas à mesurer la position.

Loi 11 : hors-jeu si tête, corps ou pieds sont plus près de la ligne de but que le ballon et l'avant-dernier adversaire ; **mains et bras ne comptent pas** (limite : le bas de l'aisselle) ; à égalité, pas de hors-jeu ; tout se juge au premier contact du passeur. [P FA, loi 11 2025-26]

## 5. Chiffres

| Chiffre | Source | Niveau |
| --- | --- | --- |
| 12 caméras (CdM 2022) | FIFA inside.fifa.com | P |
| 10 caméras (Euro 2024, Ligue des champions) | UEFA ; ESPN | P / S |
| 16 caméras (CdM 2026) ; > 150 millions de points de suivi par match | FIFA 2026 | P |
| 29 points par joueur | FIFA ; UEFA | P |
| 50 fois par seconde (suivi) | FIFA | P |
| 500 fois par seconde (capteur du ballon) | FIFA ; adidas (IMU 500 Hz) | P / S |
| 46 s, 48 s, 55 s (décisions Euro 2024) | ESPN | S |
| 70 s → cible 25 s (VAR hors-jeu avant SAOT) | ESPN (cite FIFA) | S |
| Marge 5 cm de l'ancien système et de la Premier League | ESPN | S |
| Premier League : 100 i/s, débuts 12/04/2025 | ESPN | S |
| 16 cm par image à 8 m/s ; 1,6 cm à 500 Hz | calcul | O |
| Capteur ≈ 14 g | heise | S, douteux |

## 6. Candidates de chute (idée reçue retournée)

1. « La machine ne mesure pas où est l'orteil. Elle date le moment où le pied touche le ballon. » (le vrai exploit = le temps, pas la distance ; [P FIFA, loi 11])
2. « Ce n'est pas un robot : l'arbitre décide encore. » (FIFA, Collina : « someone called it robot offside; it's not » [S]) 
3. « Plus la machine est précise, plus ton but est refusé » : l'ancien système laissait 5 cm ; le SAOT de l'Euro n'en laisse aucun [S ESPN]. Sourcé, mais à dire en fait, sans juger.

## 7. Question du commentaire (fermée, deux camps, un mot)

- « Hors-jeu d'un orteil : but refusé… ou but validé ? »
- « Le but tient à 2 centimètres : tu le valides… ou tu le refuses ? »
- « Une marge de 5 cm pour l'attaquant : tu la gardes… ou tu l'enlèves ? » (sujet vif, mais sans nommer de club)

## 8. Histoire du système

Arab Cup et Coupe du monde des clubs 2021 (essais), puis CdM 2022 [S FIFA/Dawn]. UEFA : saison 2022-23, après plus de 180 matchs d'essai [S ESPN]. Capteur : Adidas et Kinexon (ballon de l'Euro 2024). La suite : Serie A (2023), LaLiga (2023-24), Premier League (avril 2025), CdM 2026 avec avatars.

## 9. Pour l'annonce

- **Phrase (12 à 17 mots)** : « Tu vois la ligne de hors-jeu sur ton écran : cinq centimètres de marge ont disparu à l'Euro. » (17 mots, fait sûr : l'ancien système avait 5 cm de marge, le SAOT à l'Euro n'en a pas [S ESPN]).
- **Fait sûr, fin du film précédent** : « Au Mondial 2022, un capteur dans le ballon mesure 500 fois par seconde. » [P FIFA]

## 10. À ne pas dire

- « La Ligue 1 l'utilise » : faux à ce jour ; hors-jeu tracé à la main [S].
- « Le capteur mesure la position des joueurs » : non, il date le contact. Les joueurs sont suivis par les caméras.
- « Précision d'un millimètre/au centimètre » : aucune précision officielle publiée ; une estimation d'erreur de 34 cm vient d'un préprint non relu [S, 403 à l'ouverture, non lu].
- « 12 caméras » à l'Euro : UEFA dit 10. « 30 iPhone » en Premier League : ESPN seul.
- « Le ballon de l'Euro pèse X » / « UWB » : non confirmé. « 14 g » : heise seul.
- « Il y a un capteur en Ligue des champions » : non, l'IA l'estime. Le capteur est pour l'Euro et la CdM.
- « Le but de Lukaku refusé à 2 cm » : aucun chiffre sourcé ; ne pas citer de centimètres pour un cas précis. Dire « quelques centimètres » pour Delaney (≤ 5 cm, heise).
- Ne pas désigner d'erreur d'arbitrage, ni de club lésé.

## 11. Ce que la voix peut dire

1. Douze caméras suivent chaque joueur sous le toit du stade. (CdM 2022)
2. Chaque joueur devient vingt-neuf points. Mains exclues.
3. Les images arrivent cinquante fois par seconde.
4. Vingt millisecondes entre deux images.
5. Au cœur du ballon, un capteur mesure cinq cents fois par seconde.
6. Il ne voit pas l'orteil. Il date le contact.
7. La ligne se pose sur l'image du coup de pied.
8. Un arbitre vidéo valide. L'arbitre sur le terrain décide.
9. À l'Euro 2024, certaines décisions ont pris moins d'une minute.
10. En Ligue 1, la ligne est encore tracée à la main.

## 12. Sources

- FIFA, SAOT CdM 2022 : https://inside.fifa.com/innovation/world-cup-2022/semi-automated-offside-technology [P, lue : 12 caméras, 29 points, 50 Hz, IMU 500 Hz, point de frappe, animation 3D, rôle du VAR]
- FIFA CdM 2026 : https://inside.fifa.com/news/offside-decisions-referee-body-cams-innovation-world-cup-2026 [P, lue : 16 caméras, avatars scannés, hors-jeux nets directs aux arbitres ; pas de fréquence ni de seuil]
- UEFA Euro 2024 : https://www.uefa.com/news-media/news/028d-1ada99d5c45d-aa9eb88fcf73-1000--football-technologies-at-euro-2024/ [P, lue : 10 caméras, 29 points ; pas de Hz]
- FA, loi 11 (2025-26) : https://www.thefa.com/football-rules-governance/lawsandrules/laws/football-11-11/law-11---offside [P-reproduction de la loi IFAB, lue]
- ESPN, VAR Euro 2024 : https://global.espn.com/football/story/_/id/40340965/euro-2024-var-review-every-decision-germany-analysed [S : Delaney/Andersen, 46-55 s, Kinexon]
- ESPN, Ligue des champions : https://global.espn.com/football/story/_/id/37631613/champions-league-welcomes-semi-automated-var-offside-all-about [S : 10 caméras, pas de capteur, 70 s → 25 s]
- ESPN, Premier League : https://global.espn.com/soccer/story/_/id/44038727/premier-league-fa-cup-semi-automated-var-offside-all-need-know [S : 100 i/s, marge 5 cm]
- heise : https://heise.de/-9783983 [S : 12 caméras, SkeleTRACK, capteur 14 g, ≤ 5 cm]
- Le Phocéen (RMC) : https://www.lephoceen.fr/infos-om/vdm/foot-la-var-va-t-elle-connaitre-une-petite-revolution-les-changements-envisages-239624 [S : Ligue 1 manuelle, 18/11/2026]
- Sportbible (Lukaku) : https://www.sportbible.com/football/football-news/romelu-lukaku-euro-2024-romania-offside-rule-var-044055-20240622 [S]
- Adidas Fussballliebe / Kinexon (résultat de recherche, 500 Hz IMU) [S, page d'article non ouverte].
- Préprint 34 cm : https://www.preprints.org/manuscript/202512.1481 [non lue : erreur 403 ; résumé du moteur seulement].
- Non lu : texte officiel IFAB (loi 11), page LFP/Ligue 1, rapport Hawk-Eye technique.
