# Upgrade de la fabrication : diagnostic chiffré (25/11/2026)

La demande de Merwan (25/11) : « des vidéos parfaites, avec du dynamisme, des trucs qui sont affichés… vraiment upgrade, scale au max », pour 1 M de vues sur Facebook avant le 18/12. Ce qui suit dit **où on perd les gens**, **ce que les films qui ont percé ont de plus**, et la **liste fermée** des upgrades, prouvés sur une copie du 056 (le prochain court à sortir, le 26/11).

Sources : `metrics/vues-par-film.json` (TikTok 001-035, relevé du 03/11), `metrics/audience.json` (Instagram et Facebook film par film, 001-019, relevé du 15/10 ; courbes TikTok du 015 et du 012), les 63 rendus de `renders/` mesurés image par image (72 × 128 en gris, 30 i/s), une recherche web (`side-session-notes/…/facebook-reels-recherche.md`). **Aucun chiffre film par film n'existe pour Facebook depuis le 15/10, ni pour aucune plateforme depuis le 035.**

## 1. Où on perd les gens

- **La première seconde.** TikTok écrit « la plupart ont cessé à 0:01 » sur chaque film ; le 015 (165 k, le meilleur) n'a plus que 59 % du public à 0:07, le 012 52 % à 0:09.
- **De la fin de l'accroche à ≈ 25 s** : le 015 y perd ≈ 17 points, le 012 ≈ 23. C'est la scène qui sépare un très bon film d'un film moyen.
- **Facebook** (les deux seuls films qui y ont décollé, 015 et 016 : 140 k de couverture chacun) : 73 à 78 % des gens touchés passent les 3 s, puis 29 à 31 s regardées en moyenne sur 92-98 s. Les mêmes deux fuites, avec une plateforme qui démarre le son par défaut dans l'onglet Reels (Meta) mais où une part du fil défile sans le son (chiffre récent introuvable : seul un vieux « 85 % » de 2016 circule).

## 2. Ce que les films qui ont percé ont de plus (mesuré sur les rendus 007-035, n = 29)

| Mesure (film entier sauf mention) | ρ avec les vues TikTok | ≥ 15 k vues | < 2,5 k vues |
| --- | --- | --- | --- |
| **sujet éclairé**, 1re seconde (part de la bande y 440-1160 plus claire que 70/255) | **0,40** | **37 %** | **20 %** |
| sujet éclairé, film entier | **0,44** | | |
| mouvement de la 1re demi-seconde | 0,09 | 3,2 | 3,0 |
| part du film quasi immobile | 0,27 | | |
| coupes (total, et entre 10 et 25 s) | −0,20 / −0,09 | 3,2 entre 10 et 25 s | 3,2 |

**Le rythme n'est pas ce qui manque.** Coupes, mouvement, plages fixes ne suivent pas les vues. Et la fabrication est déjà devenue plus vive : part du film quasi immobile 43 % (007-017) → 27 % (053-058), un plan toutes les 5,0 s → 3,8 s ; le 056 a 15 `D.punch`, 22 sons et 25 coupes.

**Ce qui suit les vues, c'est un sujet grand, plein et éclairé, tout de suite.** Les premières images du 015 (le réacteur et la crosse), du 009 (le mannequin devant le four), du 010 (la lame et la main) remplissent le cadre ; celles du 026, du 036, du 052 et du 056 montrent des traits fins au loin (planche `2-premiere-image.jpg`). Depuis le 036, la 1re seconde est sous 20 % sur 036 (7 %), 037 (8 %), 042 (14 %), 046 (10 %), 049 (17 %), 052 (9 %) et **056 (5 %)**. Réserve : 29 films, et le sujet, l'heure et la période bougent en même temps (diagnostic du 18/11) ; c'est le seul signal de l'image qui ressorte, pas une preuve.

**Ce qui est affiché ne se lit pas en passant.** Depuis « tout montrer, tout nommer » (15/11), un court porte 34 à 43 étiquettes (10 à 15 avant). Mais elles sont en mono 42 px, ≈ 10 px sur un téléphone vu à 270 px de large, et les chiffres de la voix (6 tonnes, 130 km/h, 500 L/s) sont des étiquettes de la même taille : sans le son, le spectateur ne les voit pas. Le seul texte qui se lit d'un coup d'œil, ce sont les sous-titres.

**Les zones de Facebook** : Meta conseille, pour ses publicités Reels, de laisser libres 14 % en haut, 35 % en bas et 6 % sur les côtés, ce qui couvrirait nos sous-titres (1248-1488). Le gabarit des Reels non sponsorisés n'est pas publié ; nos films ont fait 4 M de vues sur Instagram, dont l'interface est voisine, avec ces mêmes sous-titres. **À trancher sur une capture d'un de nos Reels dans l'appli Facebook**, pas sur le gabarit des publicités.

**Le plan-séquence (pilote du 038)** : aucun chiffre du 036, du 037 ni du 038, sur aucune plateforme, n'est dans nos fichiers. On ne peut pas trancher. Entre-temps, `D.path` est déjà utilisé par la plupart des dossiers 039-058.

## 3. La liste fermée, classée par impact et par coût

| # | Upgrade | Impact attendu | Coût par film | Preuve (copie du 056, planches `look` à 270 px) | Verdict |
| --- | --- | --- | --- | --- | --- |
| 1 | **Le chiffre géant** (`keyFigure`, `kit/lib/blocks.js`) : le chiffre que dit la voix, Barlow Condensed 204 px dans la zone haute, qui compte et se pose sur le mot ; l'unité en toutes lettres | élevé sans le son (Facebook), sert la relance 10-25 s | une ligne par chiffre, 3 à 5 par film | `1-chiffre-et-etiquettes-avant-apres.jpg` : 6 tonnes, 400 m, 130 km/h, 500 L/s, lisibles d'un coup d'œil (avant : ≈ 10 px) | **gain net** |
| 2 | **Les étiquettes XL** (`data-labels="xl"` sur `#root`, `kit/brand.css` ; `direct.js` les garde dans le cadre sûr) : le nom en Barlow Condensed 62 px, le petit mot au-dessus | moyen à élevé : « tout nommer » enfin lisible | nul (un attribut dans la page) | même planche : ailes, coque, redan, écopes, réservoir | **gain net** |
| 3 | **La première image éclairée** : `look` affiche « éclairé x % » sous chaque image de la première seconde (rouge sous 25 %), `qa` l'imprime sous « rythme » ; la première image se choisit à 25 % ou plus | le plus fort (la seule mesure liée aux vues, sur la fuite n° 1) | la planche des quatre candidates, déjà dans la chaîne ; parfois un acte 1 remis en scène | `2-premiere-image.jpg` : les films à 23-70 % contre 3-9 %. Le 056 n'a aucun instant au-dessus de 8 % dans ses 4 premières secondes : la règle demande de mettre l'ouverture en scène autrement, pas de choisir un autre instant | **gain prouvé sur les films passés, pas encore sur un film neuf** |

**Écartés** : plus de coupes, de `punch` ou de sons (aucun lien avec les vues, et le 056 en a déjà) ; remonter les sous-titres pour Facebook (zone non vérifiée, et ils mangeraient le sujet) ; le plan-séquence pour tous (les chiffres du pilote manquent).

## 4. Ce qui change pour un film

Rien pour les dossiers déjà montés (049, 051, 053-058, CR, L07) : le chiffre géant et les étiquettes XL sont des options, la mesure « éclairé » est un affichage.

**Merwan a dit oui aux trois le 26/11.** Le modèle (`kit/template/index.html`) porte `data-labels="xl"` ; `scripts/new.mjs` le retire aux Compte à rebours, qui n'ont pas été essayés avec. Les recettes les demandent : `docs/recette-actes.md` → « Ce qui s'affiche », et `docs/recette-agents.md` pour la barre des 25 % « éclairé ». Les rôles `acte`, `architecte`, `chef-de-production` et `retoucheur` aussi, et CLAUDE.md. Un dossier créé avant le 26/11 mais pas encore monté (059-066) reçoit l'attribut de son architecte.
