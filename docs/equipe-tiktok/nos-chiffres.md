# Nos chiffres : qui a fait commenter, et pourquoi (TikTok, 040 → 069)

Écrit le 09/12/2026, à partir de `metrics/` et des relevés, en lecture seule. Rien de ce qui suit n'est mesuré au-delà de ce que les relevés contiennent : les cases « n.d. » sont des trous, pas des zéros.

## 1. Les cinq constats

1. **Il n'y a pas « presque jamais de commentaires » parce que les questions sont mauvaises, mais d'abord parce qu'il n'y a presque personne.** Sur les 16 films 040 → 055 (7 premiers jours, relevé du 26/11) : **19 commentaires pour 41 576 vues = 0,46 pour 1 000**. À la médiane actuelle (≈ 2 300 vues par film, relevé du 07/12), ce taux donne **1,1 commentaire par film**. Les cibles du plan (2 puis 3 ‰) demandent ×4 à ×6 le taux observé, sur des vues qui ont elles-mêmes fondu. Les films qui ont fait écrire en nombre sont ceux qui ont été montrés à des inconnus : 031 TCAS 69 commentaires (36 k vues), 021 TGV 29 (40 k), 010 scie 24 (30,5 k), 027 voie de détresse 23 (22 k), 019 prétensionneur 15 (21 k).
2. **La forme de la question ne distingue rien : elle n'a pas varié depuis le 025.** Les 45 questions (025 → 069) sont la même figure : « *Toi, [situation] : X… ou Y ?* », mot final en signal, posée à 74-78 % du film. Variable constante = rien à mesurer. Les trois films qui ont fait le plus réagir par 1 000 vues parmi ceux de plus de 800 vues (029 : 9,9 ‰ sur 806 vues, 031 : 2,1 ‰, 027 : 1,1 ‰) portent exactement la même forme (épinglé « Réponds juste : … ») que 025, 032, 034 qui font 0 à 0,1 ‰. Ce qui change, c'est le nombre d'inconnus qui voient le film et, en deuxième, ce que la question engage (voir 3).
3. **Quand une question a marché, elle engageait un choix à conséquence chez celui qui répond, pas une vérification.** 031 (« cinq secondes… tu obéis, ou tu hésites ? », juste après une collision réelle où un seul avion a obéi), 004 (« tu lis 30 mA… ou rien ? » 3,5 ‰), 050 (« tu lis un H… ou rien ? » 1,2 ‰, 6 commentaires sur 4,9 k vues : le meilleur taux des 040 → 055 au-dessus de 4 k vues). À l'inverse les questions à réponse connue ou sans enjeu ne font rien : « tu le tentes ? » 0,03 ‰, « cette pédale, tu connaissais ? » (021) 0,9 ‰ malgré 34 k vues.
4. **La question est dite quand 80 % des spectateurs sont partis.** Elle tombe à 74-78 % des mots du film, soit vers 65-70 s d'un film de 90 s. Sur les 11 films 056 → 065, la courbe dit **15 à 28 % encore là à 60 s** (médiane 18 %), et la fiche TikTok des 040 → 055 donne **0,6 à 4,7 % qui voient le film en entier** (médiane ≈ 1,7 %). Le commentaire est demandé à une minorité qui est restée jusqu'au bout, qui est la plus fidèle mais aussi la moins nombreuse : 2 % de 2 300 vues = 46 personnes.
5. **Le commentaire n'est pas ce qui fait s'abonner chez nous, la diffusion l'est.** Abonnés pour 1 000 vues TikTok : 021 TGV 6,5 · 024 bloc opératoire 4,7 · 019 prétensionneur 4,4 · 039 corium 4,1 · 046 torchère 3,9 · 018 cocotte 3,9 · 031 TCAS 2,7 · 015 brin d'arrêt 1,8 (297 abonnés en valeur absolue : record du compte) ; sur 056 → 065 : 22 abonnés pour 18,4 k vues (≈ 1,2 ‰). Dans tous les cas gagnants, 93 à 98 % des vues venaient de « Pour toi » : le film a été poussé à des inconnus. Et les abonnés TikTok ne viennent pas des films qui font commenter (015 : 6 commentaires, 297 abonnés).

## 2. Ce qui est mesuré, ce qui manque

| Donnée | 040 → 055 | 056 → 065 | 066 → 069 |
|---|---|---|---|
| Vues, abonnés gagnés, temps moyen TikTok | oui (26/11) | oui (07/12) | **non** (066 posté 07/12, 067 le 08/12 sans relevé ; les notes de `iterations.md` disent « < 300 vues » pour 067 et 068) |
| Commentaires TikTok | **oui** (26/11, 7 premiers jours) | **non : la colonne n'a pas été relevée le 07/12** | non |
| Partages, enregistrements TikTok | seulement 050 | oui | non |
| Commentaires Instagram | **non** (le tableau Meta du 26/11 donne partages, enreg., abonnements, pas les commentaires) | non | non |
| Texte des commentaires | quasi rien (voir § 5) | rien | rien |

`metrics/audience.json` ne contient les commentaires par film que pour 002 → 017 (TikTok et Instagram). Pour 018 → 039, la source est `metrics/vues-par-film.json` (relevé du 03/11, 3 premiers jours en général : chiffres plus bas que les 7 jours). Le relevé de compte du 26/11 donne 6 commentaires TikTok en 7 jours pour 16,4 k vues (0,37 ‰) et 430 sur 60 jours pour 675 k vues (0,64 ‰).

## 3. Tableau par film (TikTok, 040 → 069)

Légende : « Comm. » = commentaires TikTok des 7 premiers jours (relevé du 26/11) ; « n.d. » = non relevé. Place de la question = part des mots du film qui la précèdent (mesure sur `episode.json`, beat `comment`). Les petites bases (< 1 000 vues) font des taux sans valeur : 0 ou 1 commentaire fait basculer le rapport.

| Film | Posté | Vues TT | Comm. TT | Comm. /1000 | Abonnés TT | Abo /1000 | Partages TT | Enreg. TT | Place de la question (% des mots) |
|---|---|---|---|---|---|---|---|---|---|
| 040 abri-anti-feu | 08/11 22:09 | 6 300 | 4 | 0.6 | 9 | 1.4 | n.d. | n.d. | 75 % |
| 041 bouclier-iss | 09/11 21:45 | 2 100 | 1 | 0.5 | 0 | 0.0 | n.d. | n.d. | 72 % |
| 042 toit-du-char | 10/11 17:45 | 472 | 1 | 2.1 | 0 | 0.0 | n.d. | n.d. | 75 % |
| 043 faisceau-cern | 11/11 18:00 | 517 | 0 | 0.0 | 1 | 1.9 | n.d. | n.d. | 78 % |
| 044 gilet-pare-balles | 12/11 19:08 | 4 900 | 1 | 0.2 | 2 | 0.4 | n.d. | n.d. | 77 % |
| 045 autodestruction-fusee | 13/11 17:48 | 489 | 0 | 0.0 | 2 | 4.1 | n.d. | n.d. | 77 % |
| 046 torchere | 14/11 12:43 | 6 400 | 1 | 0.2 | 25 | 3.9 | n.d. | n.d. | 75 % |
| 047 lave-vaisselle | 15/11 21:54 | 10 000 | 1 | 0.1 | 10 | 1.0 | n.d. | n.d. | 75 % |
| 048 tunnelier | 16/11 18:42 | 556 | 0 | 0.0 | 2 | 3.6 | n.d. | n.d. | 76 % |
| 049 gps | 17/11 18:07 | 399 | 0 | 0.0 | 1 | 2.5 | n.d. | n.d. | 75 % |
| 050 induction | 18/11 19:58 | 4 900 | 6 | 1.2 | 4 | 0.8 | 1 | 9 | 76 % |
| 051 brise-glace | 19/11 23:43 | 1 200 | 0 | 0.0 | 1 | 0.8 | n.d. | n.d. | 76 % |
| 052 telesiege | 21/11 12:27 | 1 600 | 1 | 0.6 | 0 | 0.0 | n.d. | n.d. | 75 % |
| 053 carte-sans-contact | 23/11 21:47 | 390 | 1 | 2.6 | 1 | 2.6 | n.d. | n.d. | 74 % |
| 054 demolition | 25/11 01:32 | 732 | 2 | 2.7 | 0 | 0.0 | n.d. | n.d. | 74 % |
| 055 roulette-dentiste | 25/11 19:14 | 621 | 0 | 0.0 | 0 | 0.0 | n.d. | n.d. | 76 % |
| 056 canadair | 26/11 18:31 | 2 889 | n.d. | n.d. | 5 | 1.7 | 0 | 15 | 74 % |
| 057 machine-a-laver | 27/11 17:54 | 3 621 | n.d. | n.d. | 3 | 0.8 | 5 | 20 | 76 % |
| 058 hors-jeu | 29/11 00:19 | 786 | n.d. | n.d. | 0 | 0.0 | 0 | 1 | 76 % |
| 059 canon-a-neige | 30/11 18:10 | 8 137 | n.d. | n.d. | 6 | 0.7 | 8 | 25 | 74 % |
| 060 heures-creuses | 01/12 18:08 | 4 085 | n.d. | n.d. | 2 | 0.5 | 3 | 14 | 77 % |
| 061 sirene | 02/12 21:23 | 407 | n.d. | n.d. | 1 | 2.5 | 3 | 3 | 76 % |
| 062 appel-112 | 03/12 18:48 | 816 | n.d. | n.d. | 2 | 2.5 | 1 | 2 | 75 % |
| 063 distributeur | 04/12 17:46 | 917 | n.d. | n.d. | 0 | 0.0 | 2 | 2 | 74 % |
| 064 autorotation | 06/12 01:25 | 3 623 | n.d. | n.d. | 3 | 0.8 | 3 | 12 | 76 % |
| 065 antivol | 06/12 21:28 | 346 | n.d. | n.d. | 0 | 0.0 | 0 | 2 | 74 % |
| 066 pneus-hiver | 07/12 19:43 | n.d. | n.d. | n.d. | n.d. | n.d. | n.d. | n.d. | 76 % |
| 067 freinage-urgence | 08/12 20:18 | n.d. | n.d. | n.d. | n.d. | n.d. | n.d. | n.d. | 75 % |
| 068 ravitaillement | non posté (relevé du 09/12) | n.d. | n.d. | n.d. | n.d. | n.d. | n.d. | n.d. | 75 % |
| 069 coup-de-belier | non posté | n.d. | n.d. | n.d. | n.d. | n.d. | n.d. | n.d. | 77 % |
Total films 040 → 055 avec commentaires relevés : **19 commentaires pour 41 576 vues = 0,46 ‰.** Pas d'équivalent possible pour 056 → 069 (colonne absente).

Instagram (vues, partages, enregistrements, abonnements) des 040 → 065 : `metrics/exports/2026-11-26/releve.md` et `metrics/exports/2026-12-07/releve.md`, sans commentaires. À retenir seulement pour les abonnements : 047 lave-vaisselle 168 abonnements (90 k vues, 736 partages), 040 abri anti-feu 92, 059 canon à neige 102 (89,8 k vues, 393 partages), et pour les Comptes à rebours CR01 448, CR04 212.

## 4. Les films qui ont fait commenter

Toutes périodes confondues (TikTok, commentaires des 3 à 7 premiers jours) :

| Film | Vues | Commentaires | Pour 1 000 vues | Question | Forme de l'épinglé |
|---|---|---|---|---|---|
| 031 TCAS | 36 k | 69 | 1,9 | « cinq secondes… tu obéis, ou tu hésites ? » | « Réponds juste : « j'obéis » ou « j'hésite » » |
| 021 TGV | 40 k | 29 | 0,7 | « cette pédale, tu connaissais ? » | fait + « Tu connaissais ? » |
| 010 scie | 30,5 k | 24 | 0,8 | « toi, tu poses le tien ? » (ton doigt sur la lame) | fait + « ton doigt : tu le poses ? » |
| 027 voie de détresse | 22 k | 23 | 1,0 | « en descente… frein, ou moteur ? » | « Réponds juste : « frein » ou « moteur » » |
| 019 prétensionneur (demandé en commentaire) | 21 k | 15 | 0,7 | « ta voiture… elle a déjà tapé ? » | fait + question |
| 009 micro-ondes | 48 k | 15 | 0,3 | « ton micro-ondes, il a quel âge ? » | fait + question |
| 004 différentiel | 3,5 k | 12 | 3,5 | « tu lis 30 mA… ou rien ? » | consigne détaillée + « Tu as lu quoi, toi ? » |
| 029 airbag d'avalanche | 0,8 k | 8 | 9,9 | « en hors-piste… avec airbag, ou sans ? » | « Réponds juste : « avec » ou « sans » » |
| 050 induction | 4,9 k | 6 | 1,2 | « sur ta plaque, tu lis un H… ou rien ? » | fait + « tu lis un H… ou rien ? » |

Les 2 films les plus vus du compte font **presque rien** : 015 brin d'arrêt (167 k : 6 commentaires, 0,04 ‰), 009 micro-ondes (0,3 ‰). Ce sont des films de spectacle, regardés par des gens qui ne se sentent pas concernés.

Ce qu'ils ont en commun (hypothèses, base de 8 films, à ne pas prendre pour des lois) :

- **Un test à faire chez soi, dont l'une des deux réponses fait peur ou fait honte** (004, 050 : lire une inscription sur son tableau ou sa plaque ; 029 : avoir ou non un airbag en hors-piste). 004, 029, 050 : les seuls films à plus de 1 ‰ sur de petites bases où la question demandait *ce que tu as chez toi*.
- **Une conséquence entendue juste avant** : 031 (la collision de 2002, un seul avion a obéi, donc obéir devient l'enjeu), 027 (le conducteur qui freine sans arrêt). La question reprend la dernière image forte du film.
- **Une communauté à identité** : l'hors-piste (029), l'électricien (004, 024 : « électriciens, dites-nous ce qu'on a simplifié »), le pilote (031). Un public qui se reconnaît dans le mot du choix.
- **Beaucoup d'inconnus** : 031, 021, 027, 010, 019 ont 21 à 40 k vues et 91 à 96 % de « Pour toi ». C'est le facteur le plus net : à taux équivalent (≈ 0,7 à 1 ‰), le volume de commentaires suit le volume de vues.
- **Sujet vécu ou lointain** : les deux. 031, 021, 027 et 010 sont lointains (avion, train, camion, scie) et ont fait commenter ; 018 cocotte et 047 lave-vaisselle (vécus) n'ont pas fait mieux (018 : 11 pour 20 k = 0,55 ‰ ; 047 : 1 pour 10 k = 0,1 ‰). **Un sujet vécu seul n'ouvre pas le débat** : il faut que la question mette la réponse en jeu.
- **Heure de sortie** : 031 à 20 h 42, 021 à 23 h 02, 027 à 19 h 06, 010 (heure non relevée ici) : tous entre 19 h et 23 h, comme le reste du compte ; l'heure ne distingue donc pas ces films.
- **Place de la question** : toujours entre 74 et 78 % des mots sur les 040 → 069. Aucun test de position n'a été fait ; les films antérieurs (≈ 025 → 039) ont la même place.
- **Réponse donnée ou non** : dans les films récents (040 → 069), la question porte souvent sur un point que le film vient d'expliquer (044, 056, 062, 066 : vrai/faux ou case à cocher), donc la bonne réponse est connue de celui qui a suivi. Les questions qui ont marché sont celles où chacun a *sa* réponse, qui n'est pas celle du film.

## 5. Les défauts récurrents de nos questions (040 → 069)

Les 30 questions sont dans l'annexe. Constats, par ordre de poids :

1. **Une seule forme, trente fois.** « Toi, [situation] : X… ou Y ? » avec le mot final en *signal*. On n'a jamais essayé : une question ouverte à un mot, une confession (« la dernière fois que tu… »), un pari chiffré (« combien de… ? »), une question qui demande de défendre (« qu'est-ce qui t'en empêche ? »), une consigne d'action (« va voir et dis-moi »). Le seul qui sortait de la forme est le 004 (« va le voir, et dis-moi ce que tu lis »), et c'est l'un des meilleurs taux du compte (3,5 ‰, sur 3,5 k vues).
2. **Binaire à réponse évidente ou à bonne réponse unique.** 044 « un gilet arrête un couteau : vrai ou faux ? » ; 056 « un Canadair peut aspirer un plongeur : vrai ou faux ? » ; 062 « le bouton vert, c'est le téléphone… ou WhatsApp ? » ; 066 « le flocon… ou rien ? » ; 067 « activée ou coupée ? » ; 057 « tes boulons : retirés ou encore là ? ». Il n'y a pas de camp à défendre, seulement une bonne et une mauvaise réponse : celui qui sait n'a pas besoin de dire, celui qui ne sait pas se tait.
3. **Fausses oppositions, sans enjeu.** 040 « pieds vers le feu… ou tête ? » (la réponse est dans le film), 041 « le gros ou le petit ? », 042 « un homme ou une machine ? », 045 « un humain, ou la machine ? », 043 « trop prudent, ou juste assez ? », 059 « la neige du canon, ou celle du ciel ? » : le spectateur n'a rien à perdre ni à défendre.
4. **Question posée à 65-70 s sur un film où 15 à 28 % restent à 60 s.** Voir constat 4. La question n'est pas dans l'accroche ni au milieu : le C de l'accroche (« sauf si… ») reste sans réponse à l'écran jusqu'à la chute, et la question du commentaire arrive après. Personne n'a mesuré combien de ceux qui répondent écoutent la fin.
5. **Vocabulaire qui demande un diplôme pour répondre.** 043 « un grain », 050 « un H » (symbole pictogramme, mais il faut aller vérifier), 062 « la carte SIM », CR05 « crossfeed », CR02 « BOP », 039 « un e-pé-erre » : on pose une question dont il faut aller chercher le sens. À l'inverse 004 fonctionnait parce que la lecture est une action, pas une définition.
6. **La question est répétée trois fois sous la même forme** : à la voix, dans la légende (post.caption se termine par la même question, « Sur ta plaque, tu lis un H… ou rien ? »), et dans l'épinglé (qui la reprend après un fait). Le spectateur qui lit la légende voit la question avant le film, celui qui lit l'épinglé la revoit après : trois fois la même chose au lieu d'une relance. (Depuis le 05/11, l'épinglé ne dit plus « Réponds juste », ce qui retire peut-être le seul coût de frappe que le compte offrait, voir § 4 : hypothèse, non testée.)
7. **Pas de lien avec la suite.** La question ne promet rien (« tu me dis, et je réponds » ; « les trois premières réponses entrent dans le prochain film »). Les spectateurs n'ont pas de raison de croire qu'on lira.
8. **Pas de réponse du compte.** Aucun relevé ne mentionne de réponses du compte aux commentaires de 040 → 065 ; la réponse dans l'heure n'est décidée que le 08/12 (`plan-tiktok-conversion.md`) et sa tenue n'est pas mesurée. Un commentaire sans réponse apprend aux suivants à ne pas écrire.

## 6. Ce que disaient les commentaires, quand on le sait

Très peu de texte a été conservé. Ce qu'on a :

- **Instagram, sous le 015 (13/10, trois captures de Merwan)** : « à quand un épisode sur les prétensionneurs de ceinture de sécurité ? » (44 j'aime, devenu le 019, qui a fait 15 commentaires, 4,4 abonnés / 1 000 vues) ; « un épisode sur l'ESP bientôt ? » (5, devenu le 025, 0 commentaire sur 6,7 k vues) ; « Tyranos » (non identifié) ; « Votre compte est d'une idée et d'une réalisation incroyable » (153 j'aime) ; une image de « C'est pas sorcier ».
- **« Alors, on l'ouvre » revient en commentaire** : Merwan, 10/10 : « les gens adorent le "alors on l'ouvre" dans les commentaires, ça revient souvent » (`docs/memoire/regles-recit.md`), repris le 07/12 (« les spectateurs la recopient en commentaire », `metrics/iterations.md`). Aucun relevé ne donne leur nombre.
- **Les spectateurs demandent des sujets** : trois demandes en tout dans `docs/demandes.md`, toutes du 13/10 sur Instagram, toutes sous le 015 ou le 017. Rien depuis : la banque n'a pas été alimentée en deux mois, alors que Merwan dit que les électriciens « réclament des sujets » (09/10). Les 017 IRM et 019 sont nés de ces demandes.
- **Un commentaire négatif utile** (13/10, sous le 015) a changé l'ordre de la fin : l'annonce du prochain dossier en plein milieu coupait l'histoire.
- **Ce qu'on ne sait pas** : le contenu de tous les commentaires TikTok des 031, 021, 027, 029, 050 (les films qui ont réellement fait écrire). On ne sait donc pas si les gens répondaient à la question (« j'obéis »), débattaient entre eux, corrigeaient le film, ou demandaient un sujet.

## 7. Ce qu'il faudrait relever dans l'appli TikTok

1. **Colonne « Commentaires » des 056 → 069**, à 7 jours, dans TikTok Studio → Contenu (déjà affichée dans la liste, elle n'a simplement pas été recopiée le 07/12).
2. **Le texte des 20 premiers commentaires** de 031, 021, 027, 029, 050, 004, 010, et de 059 et 064 : répondent-ils à la question, entre eux, ou parlent-ils d'autre chose ? Combien ont reçu des j'aime ? Combien demandent un sujet ou citent « on l'ouvre » ?
3. **Instagram : commentaires par reel** (Meta Business Suite → Contenu a la colonne ; elle n'a pas été recopiée pour 018 → 065), surtout pour 059 (89,8 k vues, 393 partages), 047, 037, CR01.
4. **Pour 5 films, le moment du commentaire** : la courbe de rétention à 65-70 s ; la part qui voit la question ; les réponses reçues dans l'heure.
5. **Les commentaires déjà épinglés** : combien de réponses y ont été faites, par qui (Merwan, le compte), et leur délai.
6. **La liste des auteurs récurrents** (mêmes pseudos sous plusieurs films) : ce sont les premiers abonnés à qui répondre.

## 8. Annexe : questions dites et épinglés, 040 → 069 et Comptes à rebours

`Question dite` = beat `comment` de `episode.json` entier (le contexte compte). L'épinglé est le champ `post.pinned`. Les CR et HS sont donnés pour comparaison.

| Film | Question dite (beat `comment`, balises retirées) | Épinglé |
|---|---|---|
| 040 | En Idaho, sans zones dégagées ni abris, au moins soixante seraient morts, estiment les enquêteurs. Et ta tête ? Lève-la, et tu respires l'air chaud : le plus dangereux. En commentaire : pieds vers le feu… ou tête ? | À la Butte, des abris déchirés sur dix à quarante-cinq centimètres protégeaient encore. Et toi : pieds vers le feu… ou tête ? |
| 041 | Et au-dessus, tu te caches où ? En deux mille vingt et un, un missile russe détruit un satellite : plus de mille cinq cents morceaux suivis. Les sept astronautes se réfugient… dans leurs capsules. En commentaire : le plus dangereux… le gros, ou le petit ? | Un fragment de quelques millièmes de millimètre a fait un éclat de 7 mm dans un hublot de l'ISS. Le plus dangereux : le gros… ou le petit ? |
| 042 | Et si ta porte est ouverte ? Elle ne s'ouvre que le temps de saisir un obus. D'autres chars confient ce geste à une machine. En commentaire : un homme… ou une machine ? | Un brevet allemand déposé en 1976 décrivait déjà une soute derrière l'équipage, aux parois qui cèdent. Toi : à cette porte, un homme ou une machine ? |
| 043 | Et ces grains, combien ont gagné ? Trente-sept fois, en moins de deux ans. En commentaire : couper pour un grain… trop prudent, ou juste assez ? | Après neuf ans de service, ses plaques de graphite étaient fissurées, l'une sur 50 cm. Toi : couper pour un grain, trop prudent… ou juste assez ? |
| 044 | Et ce choc dans ton ventre ? C'était le tissu, creusé contre toi. La norme américaine tolère quarante-quatre millimètres de creux. En commentaire : un gilet pare-balles arrête aussi un couteau… vrai, ou faux ? | La fibre du Kevlar sort, en 1965, d'une solution trouble qu'on jetait d'habitude. Toi : un gilet pare-balles arrête un couteau, vrai ou faux ? |
| 045 | Et qui a déclenché la charge ? Les boosters eux-mêmes : en s'arrachant, ils ont coupé leurs fils. En commentaire : une fusée qui dévie… un humain décide, ou la machine ? | Sa panne ? Un nombre trop grand pour sa case, dans un code d'Ariane 4 qui ne servait plus en vol. Toi : un humain, ou la machine ? |
| 046 | Et sa plus petite flamme ? La flamme pilote, allumée jour et nuit. Sans elle, le gaz sort sans brûler : au Mexique, une torche éteinte, un gaz toxique, vingt-deux morts. En commentaire : une torchère qui fume… bon signe, ou mauvais ? | Milford Haven, 1994 : le ballon d'une torche déborde, le liquide casse le tuyau. Explosion. Toi : une torchère qui fume, bon ou mauvais signe ? |
| 047 | Et ton rinçage, avant ? Une étude a suivi deux cents foyers : ce rinçage est le plus souvent inutile. Il gaspille de l'eau. En commentaire : toi, tu rinces encore… ou plus jamais ? | En Italie, rincer avant la machine coûterait en moyenne 5 600 litres d'eau par foyer (extrapolé, Bonn). Toi : tu rinces encore, ou plus jamais ? |
| 048 | Et si cette terre pousse trop fort ? Le sol se soulève : ta rue monte. En commentaire : sous chez toi, il passe un tunnel… oui, ou non ? | Un seul lot de la ligne 16 : 9 720 anneaux, 66 799 voussoirs, 19 km de tunnel. Toi : sous chez toi, un tunnel… oui, ou non ? |
| 049 | Et ces horloges trop lentes ? Einstein. Là-haut, le temps passe plus vite : sans réglage, trente-huit millionièmes d'avance par jour. Onze kilomètres de lumière. En commentaire : toi… le point bleu, ou les panneaux ? | En 1977, un satellite portait un correcteur à n'allumer que si Einstein avait raison. On l'a allumé. Toi : le point bleu, ou les panneaux ? |
| 050 | Et pourquoi ce verre peut te brûler ? Parce que c'est ta casserole qui le réchauffe. En commentaire : sur ta plaque, tu lis un H… ou rien ? | Ce bourdonnement à feu vif ? Le plus souvent, il vient du fond de ta casserole, qui vibre. Toi : tu lis un H… ou rien ? |
| 051 | Et qui l'a bloqué, le Xuelong ? Le vent et la marée : six jours, la banquise s'est serrée autour de lui. En commentaire : toi, coincé là-bas : le brise-glace… ou l'hélico ? | Le 2 janvier 2014, c'est un hélicoptère qui a évacué les 52 passagers. Leur navire s'est dégagé le 8. Toi : le brise-glace, ou l'hélico ? |
| 052 | Et assez fort, c'est combien ? Deux fois ce qu'il faut pour ne pas glisser, dans la pente la plus raide. En commentaire : pour ta pince, tu fais confiance à la machine… ou au mécanicien ? | Sun Peaks, 2018 : une pièce probablement oubliée au remontage d'une pince. Le siège a reculé jusqu'au suivant. Toi : la machine, ou le mécanicien ? |
| 053 | Combien il peut te prendre ? Cinquante euros par paiement, et ton code revient vite. Ta banque doit te rembourser. En commentaire : ta carte, dans un étui… ou nue ? | En 2025, en France : 9 € de fraude pour 100 000 € payés sans contact (Banque de France). Toi : ta carte dans un étui, ou nue ? |
| 054 | Et ce qui l'empêche de basculer ? Le plan de tir. Des appuis retirés niveau par niveau, à quelques millièmes de seconde d'écart. En commentaire : le jour du tir, tu regardes… ou tu pars ? | À Amiens en 2010 : 1 062 charges, 25 millièmes de seconde entre deux. Toi, le jour du tir : tu regardes, ou tu pars ? |
| 055 | Et s'il lâche la pédale ? L'air se coupe. Pas la rotation : elle tourne encore une fraction de seconde, parfois plus. En commentaire : son sifflement te glace… ou te laisse froid ? | Il suffit d'environ 50 ml d'eau par minute. À 15 ml, la dent chauffe déjà nettement. Toi : son sifflement te glace, ou te laisse froid ? |
| 056 | Et toi, tu t'écartes de combien ? Il lui faut plus d'un kilomètre de mer libre : reste à cinq cents mètres, au moins. En commentaire : un Canadair peut aspirer un plongeur. Vrai… ou faux ? | Ses deux écopes font à peine dix centimètres de large. Toi : un Canadair peut aspirer un plongeur… vrai, ou faux ? |
| 057 | Et la pièce oubliée, derrière ? Les boulons de transport : ils bloquent la cuve pour le camion. En commentaire : derrière ta machine, ils sont retirés… ou encore là ? | 2017, Nottingham : un étudiant teste un réservoir à remplir d'eau à la place du béton. Toi : tes boulons de transport, retirés ou encore là ? |
| 058 | Alors, qui l'a refusé ? Un humain : l'arbitre vidéo vérifie, l'arbitre décide. L'ancien système laissait environ cinq centimètres à l'attaquant. En commentaire : tu les rends… ou jamais ? | Tes bras ne comptent pas : au hors-jeu, ton corps s'arrête au bas de l'aisselle. Toi : 5 cm de marge pour l'attaquant, tu les rends… ou jamais ? |
| 059 | Et plus deux, alors ? Par air sec, ça fait presque moins trois, en température humide : assez pour neiger. En commentaire : tu préfères la neige du canon… ou celle du ciel ? | Un mètre cube d'eau donne environ deux mètres cubes de neige de canon. Toi : la neige du canon, ou celle du ciel ? |
| 060 | Et ce dernier mot ? Sur auto, ton ballon suit le compteur. En marche forcée, il chauffe aussi en heures pleines. En commentaire : ta manette, auto… ou marche forcée ? | Les heures creuses sont nées dans les années 60, pour écouler la nuit le courant des premières centrales nucléaires. Toi : auto, ou marche forcée ? |
| 061 | Et quand elle se tait pour de bon, tu fais quoi ? Tu restes à l'abri : la fin, c'est trente secondes d'un son continu. En commentaire : demain, chez toi, tu l'entends… ou rien ? | Une étude dans les Bouches-du-Rhône, citée par le Sénat : la sirène n'alerterait que 35 % des habitants. Toi, demain : tu l'entends, ou rien ? |
| 062 | Et le mauvais bouton ? Celui de WhatsApp : par là, pas de cent douze, aucun message. En commentaire : sous ton pouce, le bouton vert, c'est le téléphone… ou WhatsApp ? | Sans carte SIM, en France, ton 112 ne passe pas. Toi : sous ton pouce, le téléphone… ou WhatsApp ? |
| 063 | Et dans ta main, il vaut combien ? Pour toi : peut-être rien. Le remboursement est prévu pour le premier détenteur, la victime. En commentaire : ta monnaie, tu la vérifies… ou jamais ? | Ce système antivol est obligatoire dans les fourgons suédois et belges depuis 2007. Pas en France. Toi : ta monnaie, tu la vérifies… ou jamais ? |
| 064 | Et le sol, tu le freines avec quoi ? Avec l'élan de tes pales : la seule énergie qui reste. En commentaire : toi, tu remontes en hélico… ou plus jamais ? | La panne ? 13,5 g de poussière rouge de Madagascar, coincés dans l'arbre creux du moteur. Toi : tu remontes en hélico, ou plus jamais ? |
| 065 | Alors pourquoi toi ? Le plus souvent, la caisse ne l'a pas rendue sourde. Parfois, l'étiquette vient d'un autre magasin. En commentaire : le portique sonne… tu t'arrêtes, ou tu continues ? | L'autre famille d'étiquettes n'a pas de lamelle : un circuit accordé, grillé à la caisse. Toi : le portique sonne, tu t'arrêtes ou tu continues ? |
| 066 | Et ce symbole, sur tes pneus ? Un flocon dans une montagne à trois pics : le seul qui compte pour la loi Montagne. En commentaire : chez toi, le flocon… ou rien ? | Depuis le 1er novembre 2024, un pneu marqué seulement MS ne compte plus pour la loi Montagne. Toi : le flocon, ou rien ? |
| 067 | Alors, quelqu'un… ou un sac ? Sa caméra compare cette forme à celles qu'elle a apprises : piéton. En commentaire : dans le menu de ta voiture, l'aide au freinage d'urgence… activée, ou coupée ? | Pour la couper, le règlement exige deux gestes, jamais au-dessus de 10 km/h, et un voyant reste allumé. Toi : activée… ou coupée ? |
| 068 | Et pourquoi il te fuyait ? L'onde de proue : l'air que ton nez pousse devant lui… repousse le panier. En commentaire : tu le rates… tu insistes, ou tu recules ? | Juin 2021 : trois Rafale volent 12 h de la France à la Californie sans se poser, ravitaillés en vol. Toi : tu le rates… tu insistes, ou tu recules ? |
| 069 | Qu'est-ce qui l'arrête avant ton raccord ? Un piston… et un peu d'air. En commentaire : chez toi, quand la machine finit de remplir, ça cogne… ou pas ? | Fin XVIIIe siècle, Montgolfier en a fait une pompe sans moteur : le bélier hydraulique. Toi : quand ta machine finit de remplir, ça cogne, ou pas ? |