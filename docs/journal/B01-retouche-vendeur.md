# B01 · retouche « vendeur et moins statique » (10/12)

Demande de Merwan sur le brouillon : « beaucoup trop statique et pas très vendeur, parce qu'on va lier un produit ». Ajout du coordinateur : le booster prend la silhouette du TOPDON JS3000 (aucun texte, logo ni chiffre).

## Mesures (`npm run camera -- B01`)

| | avant | après |
| --- | --- | --- |
| image quasi fixe | 13 % | 8 % |
| plages fixes ≥ 1 s | 30,4–32,3 | aucune |
| vitesse médiane | 7 °/s | 11 °/s |
| 60 → 95 s, par seconde | 66 33 22 21 · 4 7 6 3 9 9 6 5 5 4 4 5 5 5 4 4 5 5 5 10 3 6 6 3 5 5 5 5 4 3 11 2 | 19 19 22 30 · 18 13 13 12 14 14 11 11 10 9 10 10 10 10 9 9 10 10 10 15 13 15 15 12 9 10 10 9 9 5 11 2 |

À 93 s, 5 °/s : c'est la respiration de la boucle (poussée de `D.loop` vers `POSE0`). À 95 s, ce sont les 0,2 dernières secondes.

## Plan par plan (défaut → correction → vérifié à)

- **Souffle à 0,3 s** : la bouffée faisait une boule blanche. Elle devient un voile plus large et plus pâle, qui entre par le bord (voiture.js : `uScale` 0,8, `uGain` 0,15). Vérifié à 0,04 et à 0,3 : 40 % et 45 % éclairé.
- **Promesse** : la montée du booster depuis l'aile faisait un flou de bougé. La coupe tombe maintenant sur le booster déjà levé (`lift` 0,82 → 1), la LED allumée (`live` 1), en gros plan `dof` de trois quarts bas. La caméra tourne autour de lui (az −58 → −44), la voiture floue derrière. Vérifié à 3,9 et à 4,2.
- **30,4–32,3** : le chemin du principe tourne et recule (az −7, d × 1,15). Vérifié par `camera` à 11 °/s.
- **46,5, pince noire** : le plan « loin » est pris côté trottoir, en hauteur (az 150, d 115). La pince est au premier plan et la batterie derrière. Vérifié à 46,5 et 46,6.
- **À-coup à 47,5** : il y a maintenant une poussée lente sur les pinces inversées, puis une coupe sur le boîtier à `repos:Sur` − 0,12. Vérifié à −0,153 et −0,087 : coupe nette.
- **À-coup à 60,4** : orbite packshot sur la boîte, puis coupe sur `reponse:Il` − 0,12 vers la baie aux rayons X (`skin` 0 posé par la coupe). Vérifié à −0,153 et −0,087 : coupe nette.
- **Climax « Le moteur prend »** : la voiture est en contre-jour, car `voiture.light` reçoit `fs` et baisse la key de 65 % quand `fs` ≥ 200. Les phares s'allument avec `idle` (dans le shader de peinture, `uLamp`) et deux lumières éclairent le givre devant. La planche de bord éclaire l'habitacle (`idle × dash`). L'orbite passe de az −55 à −38 à vitesse constante, et le soleil sort au-dessus du capot. Le tremblement et la vapeur sont gardés. Vérifié à 63,5, 63,85, 63,9, 64,0 et 64,2.
- **La porte (64,4 → 67,4)** : l'orbite va de az −72 à −53 et ne passe jamais dans la brûlure du soleil (az −36 à −42).
- **Chute** : le booster au premier plan sur l'aile, câbles vivants, orbite de az −24 à +8. Le chip « alternateur » est fixé sous le titre, en (70, 880) ; ancré, il montait dans le titre. Vérifié à 68,0, 69,5, 70,0 et 72,3.
- **Comment, batterie** : orbite élargie (az −32 → −60).
- **Comment, coffre** : deuxième lampe dans le coffre, place en pointillés veille qui respire, silhouette fantôme du booster qui pulse avec `slot`. Il n'y est jamais posé. Orbite de az 96 à 124. Vérifié à 81,5 et 81,6.
- **Like** : packshot du booster, capot fermé, LED vivante, rue givrée et voiture garée derrière. Travelling de az −6 à −28, avec `side` 80 pour rester hors des boutons TikTok. Vérifié à 84,6, 85,6 et 87,1.
- **Prochain dossier, la bouilloire** : orbite élargie (az +10 → −14). Vérifié à 93,0.
- **LED** : les voyants du booster respirent quand il est sous tension (model.js).

## Point 3 : la silhouette du JS3000 (model.js)

Corps gris foncé, face presque noire, quatre coins en caoutchouc gris clair (moitié basse sur le bac, moitié haute sur la coque), nervures sur les flancs, bande grise plus claire, quatre voyants ronds en ligne qui s'allument en veille (en vague), deux boutons ronds et une fenêtre de lampe plus large sur un petit côté. La taille, les ancres, les paramètres d'`update()` et `OPEN` n'ont pas bougé. Vérifié à 3,9, 19,6, 20,4, 21,0, 59,6, 68,0, 85,6 et 87,1 : l'éclaté s'ouvre en cascade comme avant. Copie de sauvegarde de l'ancien model.js dans le scratchpad de session.

## À voir sur le prochain brouillon

- Chute : le moteur derrière le booster ne se lit pas comme « qui tourne ». La baie reste sombre et seuls les câbles vivants bougent.
- Like : la rue derrière reste en partie sous le panneau des voisins.
- Le climax ne dure qu'environ 1 s (de `reponse:moteur` − 0,2 à `porte` − 0,32). Le soleil y est fort : à juger sur le MP4.
- `qa` aux nouvelles coupes et sur les nouvelles lumières (l'allumage des phares et de l'habitacle change le nombre de lumières de la scène).

## Fichiers

`src/acte1.js`, `src/acte2.js`, `src/acte2b.js`, `src/acte3.js`, `src/fin.js`, `src/voiture.js`, `src/model.js`, `src/world.js` (une ligne : `voiture.light(stage, …, S.fs)`). Pas de changement à `episode.json → sfx` : aucun son ne suit un événement déplacé.
