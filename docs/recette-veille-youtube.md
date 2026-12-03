# La veille YouTube des longs : regarder ce qui marche ailleurs, lire nos courbes (01/12)

Ce qui manquait aux longs. Ils plafonnent autour de 500 vues malgré 42 k abonnés Instagram, et deux angles morts expliquent une partie du problème :
1. **On n'a jamais regardé ce qui cartonne chez les autres** : quels sujets, quels titres, quelles miniatures, quelles durées, dans la vulgarisation technique en français.
2. **On ne lit aucune courbe de rétention des longs** (`docs/recette-long.md`, § « Ce que disent les deux premiers longs » : « aucune courbe YouTube n'est encore lue »).

La recette vient d'un pack public de skills YouTube (`AgriciDaniel/claude-youtube`, licence MIT, lu le 01/12 ; c'est l'équivalent ouvert des « 11 skills » montrés par @le_raphine sur TikTok). **On n'a pas installé le pack** : ses conseils sont génériques, pensés pour l'anglais, et plusieurs contredisent nos règles. On en a gardé deux méthodes, réécrites à notre façon.

## Ce qu'on a écarté, et pourquoi

| Le pack dit | Chez nous |
| --- | --- |
| 3 variantes de titre et 3 miniatures en A/B | Un seul emballage depuis le L07 (Merwan, 12/11) |
| Titres « How to… », « X erreurs que… » | Titre limite putaclic mais fidèle : le fait le plus incroyable du film |
| Visage sur la miniature, fond jaune saturé | L'objet plein éclairé, nos trois couleurs |
| Miniatures générées par IA (NanoBanana) | Jamais : la miniature sort de notre 3D |
| « La production compte moins que le volume » | L'inverse : le rendu studio est notre identité |
| Scripts « retention-engineered », relance toutes les 60–90 s | `docs/recette-long-retention.md` est plus strict (un nouveau plan toutes les 5 à 10 s, un fil à chaque fin de chapitre) |
| DataForSEO (payant) | Pas de service payant sans l'accord de Merwan |

## 1. La veille de niche : avant de choisir le sujet d'un long

**Quand** : à chaque fois qu'on propose une liste de sujets de longs à Merwan, et une fois par mois pour le reste. **Qui** : l'agent `veille` (`.claude/agents/veille.md`), sur le modèle léger. Il lit YouTube dans le panneau navigateur, sans clé API. **Coût** : ≈ 30 pages lues, aucun crédit.

**Les chaînes** : cinq à huit chaînes francophones de vulgarisation technique, scientifique ou d'ingénierie, actives depuis moins de 6 mois. Elles se choisissent sur la page de recherche YouTube, sur les sujets de nos longs. On ajoute deux chaînes anglophones du même créneau, seulement pour les sujets et les formats, jamais pour la langue.

**Ce qu'il relève, par chaîne** :
- **La moyenne de la chaîne** : la médiane des vues de ses 15 dernières vidéos longues.
- **Les vidéos hors norme** : au moins **3 fois la médiane** de leur chaîne. Le seuil ne se baisse jamais. Une vidéo à 2 M chez une chaîne qui en fait toujours 2 M ne nous apprend rien ; une vidéo à 300 k chez une chaîne à 40 k nous apprend quelque chose.
- Pour chaque vidéo hors norme : son titre mot pour mot, sa durée, sa date, ce que montre la miniature (objet, texte, nombre de mots, visage ou non), le sujet, et **pourquoi elle sort du lot** en une phrase.
- **Les commentaires** des trois plus grosses vidéos hors norme : les questions restées sans réponse et les « fais une vidéo sur… ». Ces commentaires donnent nos sujets, à condition que le système soit filmable chez nous.

**Ce qu'il écrit** : `docs/veille/<date>.md`, une page au plus.
1. le tableau des vidéos hors norme ;
2. **trois tendances, avec des preuves** : chaque tendance doit s'appuyer sur au moins deux vidéos hors norme ;
3. **cinq sujets pour nous**, chacun validé par deux indices (une vidéo hors norme sur un sujet voisin + une demande en commentaire, par exemple), passés au filtre de `docs/memoire/sujets.md` (déjà faits, écartés) et aux critères d'un long (varier, universel, technique, de la matière, fait réagir et apprendre, très visuel) ;
4. ce qu'on ne copie pas : le titre, la miniature ou l'angle d'un autre, qu'on ne reprend jamais tel quel.

**Règle** : la veille nourrit le choix du sujet et de l'emballage ; elle ne change ni la DA ni la structure des films. Rien ne se copie : ni image, ni extrait, ni titre.

## 2. Lire la courbe d'un long : 48 h puis 7 jours après sa sortie

À demander à Merwan, comme pour les courts : capture de YouTube Studio → la vidéo → Audience et Engagement. Les chiffres vont dans `metrics/audience.json`.

**L'entonnoir** : impressions → taux de clic → vues → durée moyenne regardée. Une seule fuite principale, avec sa preuve. Repères des agences, **à remplacer par les nôtres dès qu'on aura cinq longs mesurés** :

| | À réparer | Moyen | Bon |
| --- | --- | --- | --- |
| Taux de clic | sous 3 % | 4–6 % | 7 % et plus (Accueil : 3,5 % est normal ; Recherche ≈ 12 %) |
| Part de la vidéo regardée | sous 35–40 % (YouTube la recommande moins) | ≈ 40 % (moyenne d'une chaîne éducative) | au-delà de 50 % |

**La forme de la courbe**, et ce qu'on change :

| Forme | Ce qu'elle dit | Ce qu'on change |
| --- | --- | --- |
| **Falaise** dans les 30 premières secondes | La promesse du titre et de la miniature n'est pas tenue tout de suite | Les 30 premières secondes (`recette-long.md` § 2) |
| **Creux** à un instant précis | Un passage sans enjeu, un chapitre qui n'a pas sa relance | La relance du chapitre d'avant ; couper le passage |
| **Bosse** | Les gens reviennent en arrière : le moment le plus fort | Le mettre dans la miniature ou la promo |
| **Pont suspendu** (début et fin forts, milieu qui s'affaisse) | Le milieu explique sans menace | Une menace par étape (DA des longs) |
| **Dents de scie** | Chaque relance marche | À garder |
| **Déclin régulier** | Une courbe saine | Rien |

**Les sources de trafic** : au-delà de 60 % d'une seule source, on le signale. Pour nous, la part « Sources externes » (Instagram, TikTok) mesure le pont (`metrics/pont.json`). Sur la fin de 2025, les agences notent que l'Accueil montre beaucoup moins de vidéos longues : un long vit surtout par Recherche et Suggestions. Le mot que les gens cherchent dans le titre et dans les deux premières lignes de la description compte donc plus qu'avant.

**La sortie** : cinq actions au plus, classées par effet attendu, chacune avec le chiffre qui dira si elle a marché. Elles vont dans `docs/memoire/dossiers-longs.md`, à la ligne du long.

## 3. Les commentaires des deux premières heures

Le pack affirme que répondre à beaucoup de commentaires dans les deux heures après la sortie donne 15 à 20 % de portée en plus. C'est un **chiffre d'agence, non vérifié** : on ne le cite pas. La pratique, elle, ne coûte rien. Merwan répond dans les deux premières heures d'un long, et on lui prépare des réponses aux questions qu'on attend (celles des fils ouverts du film).

## Plus tard, avec son accord

- **Une clé API YouTube (gratuite, à créer par Merwan dans Google Cloud)** : la veille et nos statistiques arriveraient par script au lieu de passer par le navigateur et par les captures. 10 000 unités par jour, une recherche coûte 100 unités. À proposer quand la veille manuelle aura montré qu'elle sert.
- **La transcription des vidéos hors norme** (`yt-dlp`) : elle permettrait de lire leur structure minute par minute. Il faudrait installer un outil ; on ne le fait pas sans son oui.
