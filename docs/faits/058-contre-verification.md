# 058 Hors-jeu : contre-vérification (18/11/2026)

## Verdict

**5 phrases à corriger sur 14 : 3 vraies corrections (zero, chute, reponse), 2 précisions légères (principe, comment).** Le reste tient. Aucun « Ligue 1 » dans le script. 8 requêtes web utilisées (sur 12).

## Points demandés

1. **« orteil » / « pointe du pied » : tient.** Sky Sports : Delaney hors-jeu « by a toe » ; ESPN : « toenail offside » ; heise : « tip of the foot, at most 5 cm ». C'est le mot courant. Garder « orteil » (accroche, chute), « pointe de pied » (reponse).
2. **Geste de Christensen : NON ÉTABLI, et les sources divergent sur le déroulé.** ESPN : « flick on by Christensen » (sans dire tête ou pied). Sky Sports : but venu d'un coup franc d'Eriksen ; Delaney va au ballon après qu'il a touché l'épaule de Højlund. heise ne nomme personne. Ce n'est donc ni établi comme « passe », ni comme « pied ». Conséquences : « La passe part » (zero) et « un coup de pied » (chute) affirment plus que les sources. Le nom de Christensen ne figure pas dans la voix (bien) ; il reste dans `sources` : à ne pas répéter ailleurs. **Image** : la première image « le ballon qui quitte la chaussure » est un geste générique (le film explique un coup de pied type) ; la voix ne doit pas affirmer que c'est ce geste-là dans le cas réel de l'Euro.
3. **« Avec l'ancienne marge, ce but comptait » : tient, ESPN seul [S].** ESPN dit mot pour mot que le but aurait tenu à cause de la marge de 5 cm de l'ancienne technologie. Mais la presse dit que la marge est surtout celle de la Premier League (lignes épaisses) et que sa taille n'est pas officielle ailleurs. Rester sur « l'ancienne marge » sans chiffre dans la promesse ; mettre « environ » devant le chiffre (comment).
4. **500 mesures par seconde à l'Euro 2024 : tient.** heise (« 500 readings per second », une mesure toutes les 0,002 s), adidas/Kinexon, IMechE : capteur IMU 500 Hz dans le ballon de l'Euro. FIFA [P] ne couvre que le Qatar 2022, mais trois [S] concordants pour l'Euro.
5. **50 images par seconde à l'Euro : tient, [S] heise (12 caméras, 50 images/s).** UEFA est muette ; FIFA [P] donne 50 Hz au Qatar. La phrase dit « les caméras filment 50 images par seconde » en général, pas « à l'Euro » : acceptable.
6. **16 cm entre deux images : calcul correct** (8 m/s x 0,02 s). 8 m/s = 29 km/h, un sprint de milieu/attaquant ; à 10 m/s, 20 cm. Dire « environ ».
7. **« L'arbitre vidéo vérifie, l'arbitre décide » : tient** (FIFA [P] : le VAR informe, l'arbitre prend la décision finale).
8. **Chute « il sent un coup de pied et donne l'heure » : à corriger** : « coup de pied » est faux si le contact était de la tête ou de l'épaule (Sky parle d'une épaule de Højlund dans la séquence). Le capteur sent un contact, quel qu'il soit : « donne l'heure » = image pour « date le contact », vrai.
9. **Annonce 059 « par air sec, il fait neiger à deux degrés au-dessus de zéro » : tient.** Wikipedia (snowmaking) : à +2 °C et 30 % d'humidité, température de bulbe humide ≈ -2,8 °C, sous le seuil de fabrication ; TechnoAlpin : jusqu'à +3 °C à 20 % d'humidité. Il s'agit de la température de l'air, pas du bulbe humide : la phrase dit bien « degrés au-dessus de zéro » de l'air.

## Phrase par phrase

- **accroche** : tient. « Un orteil te l'annule » : le but d'Andersen est annulé pour un orteil de Delaney (Sky/ESPN) ; « ce n'est même pas le tien » vrai (Delaney ≠ buteur).
- **promesse** : tient (ESPN seul, voir point 3). « La machine… ou un humain » ouvre le C, répondu dans `comment`.
- **scene** : tient. Scène générique, rien d'affirmé sur le cas réel. « Pile quand le ballon part » : la loi 11 juge l'instant du jeu du ballon par le coéquipier [P].
- **ouvre** : tient.
- **eclate** : tient. « Tout le ballon accélère, jusqu'en son centre », IMU suspendu, 500/s : conforme (FIFA, heise, adidas). Explication générique d'un coup de pied : acceptable dans une démonstration type.
- **principe** : à préciser (« environ » devant seize). Le reste tient : loi 11 [P], 50 images/s, 10 fois plus souvent (500 ÷ 50).
- **repos** : tient. « Sous le toit » : caméras sous les toits des stades (FIFA, heise) ; 22 joueurs, 29 points.
- **zero** : **à corriger.** « La passe part » : voir point 2.
- **reponse** : **à corriger (mot technique).** « l'avant-dernier défenseur » : la loi dit l'avant-dernier **adversaire** (le gardien compte). Si le gardien est le dernier, l'avant-dernier adversaire est le dernier défenseur de champ (ESPN : « marginally ahead of the last defender ») ; « avant-dernier défenseur » désignerait un autre joueur.
- **chute** : **à corriger** (point 8).
- **comment** : à préciser (« environ cinq centimètres », [S] ESPN, chiffre non officiel). « Un humain : l'arbitre vidéo vérifie, l'arbitre décide » tient.
- **like** : tient.
- **abo** : tient (point 9).
- **boucle** : tient.

## Phrases de remplacement (au plus aussi longues, même rôle, même ton)

- **zero** : « Euro deux mille vingt-quatre, Allemagne-Danemark. Le ballon est touché. Au centre du ballon, le capteur date le contact. Tu marques. »
  (`text` : « Euro 2024, Allemagne-Danemark. Le ballon est touché. Au centre du ballon, le capteur date le contact. Tu marques. »)
- **reponse** : « L'image du contact se fige. Vingt-deux squelettes, à l'arrêt. Une ligne tombe sur l'avant-dernier adversaire. Ton coéquipier la dépasse… d'une pointe de pied. But refusé. »
- **chute** : « Voilà son secret : le capteur ne voit aucun joueur. Pas même cet orteil. Il sent un contact… et donne l'heure. »
- **principe** (précision, +1 mot) : « Pourquoi lui ? La règle juge l'instant de la passe. Les caméras filment cinquante images par seconde : entre deux, un attaquant lancé avance d'environ seize centimètres. Le capteur mesure dix fois plus souvent. » Si le total de mots est serré : « avance de seize centimètres environ ».
- **comment** (précision, +1 mot) : « Alors, qui l'a refusé ? Un humain : l'arbitre vidéo vérifie, l'arbitre décide. L'ancien système laissait environ cinq centimètres à l'attaquant. En commentaire : tu les rends… ou jamais ? »

Note : dans `principe`, « la passe » désigne l'instant où un coéquipier joue le ballon : acceptable en général, mais « l'instant du jeu du ballon » serait plus exact si la place le permet (non exigé).

## Image

- **Première image** : rien de faux tant que le ballon quitte « un pied ou un contact » sans nommer le geste réel ; ne pas montrer Delaney ni Christensen.
- **zero / reponse** : le plan le plus difficile est la ligne qui se pose sur le corps d'un joueur à la pointe du pied ; l'image ne doit pas faire dire que le capteur voit le joueur (chute), ni dire que la ligne est tracée « au centimètre ».

## Reste ouvert

- Déroulé exact du but d'Andersen (qui a touché le ballon avant Delaney, et avec quoi) : ESPN et Sky divergent ; aucune source primaire lue. Le script n'en dépend plus après correction.
- Marge de 5 cm de « l'ancien système » : ESPN seul pour l'Euro ; chiffre non officiel (UEFA/IFAB n'en fixent pas). Gardé avec « environ ».
- Fréquence 50 images/s à l'Euro : heise seul (UEFA muette).
- `episode.json` → `sources` mentionne toujours « Christensen a prolongé le ballon » : à nuancer par le scénariste (sources divergentes).

## Sources lues

ESPN revue VAR Euro 2024 (global.espn.com/football/story/_/id/40340965) ; Sky Sports Allemagne-Danemark ; heise (Euro 2024, VAR) ; recherches : ballon Fussballliebe/Kinexon 500 Hz (IMechE, adidas), marge de l'ancien système (ESPN Premier League, Sky), fabrication de neige (Wikipedia Snowmaking, TechnoAlpin).
