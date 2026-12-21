# La chaîne d'un éclaté (Enn), pas à pas

Depuis le 18/12, faire un éclaté ne demande plus de relire l'histoire du pilote : le moteur, la page des textes, la coupe, la voix, la vérification et le modèle sont outillés. Ce document dit **qui fait quoi, dans quel ordre, avec quelle commande**. Les règles du format (ce qui rend l'image, les textes et le son bons) restent dans `docs/recette-eclate.md` ; le pilote complet est `episodes/E90-groupe-de-securite/` (le groupe de sécurité, fait pour monter la chaîne : il ne sort pas — c'est le sujet du dossier 079 —, d'où son numéro d'essai, E90 ; **le premier éclaté publié est E01**), et sa planche de référence `docs/standard/eclate-pilote-planche.jpg`.

Un éclaté se fait dans **une conversation neuve**, comme un dossier : c'est le projet qui porte la mémoire.

## Ce que Merwan voit (trois fois, que des oui / non)

1. **La liste des objets** du lot, avant tout agent (Merwan, 18/12 : « des trucs complexes qui parlent à tout le monde, qu'on voit souvent et qui intriguent les gens » — quatre tests à la fois : **complexe dedans** (assez de pièces pour un éclaté qui hypnotise), **à tout le monde** (chez soi, ou une niche énorme de passionnés), **vu souvent** (tous les jours, pas une machine qu'on ne croise jamais), **intrigant** (une question qu'on ne s'était jamais posée sur un objet banal) ; plus un enjeu pour la couverture — une fuite, un bruit, un danger, de l'argent. Pas un objet déjà fait en dossier dans le mois, ni le sujet d'un film de 20 h proche).
2. **Un seul message pour tout le lot**, une fois les éclatés montés sans voix : pour chacun la couverture, l'accroche et les lignes dites, et le devis voix du jour. C'est la sortie de `npm run eclate -- lot E01 E02 …`, recopiée telle quelle. Rien ne s'enregistre avant son oui.
3. **Les films** dans `renders/`, avec leur couverture et leurs légendes, prêts pour 22 h.

Entre ces trois moments, on ne lui montre rien : les planches de travail sortent avec `--out` hors de `renders/`.

## Les étapes

| # | Quoi | Qui | Commande | Sort |
| --- | --- | --- | --- | --- |
| 0 | choisir les objets | orchestrateur | — | la liste, à Merwan |
| 1 | les faits | agent `faits` (léger), un par objet, en parallèle | — | `docs/faits/Enn-<slug>.md` : pièces et cotes, ce que fait chaque organe, le chiffre qu'on retient, ce qui inquiète les gens, « à ne pas dire » |
| 2 | le dossier | orchestrateur | `npm run eclate -- new E01 <slug> "Nom"` | `episodes/E01-<slug>/` depuis `kit/template-eclate` : une petite vanne de démonstration qui tourne déjà |
| 3 | l'éclaté sans voix | agent `eclate` (modèle de la session), un par objet, quatre à la fois au plus | voir l'agent | pièces, coupe, animation, textes, texte de la voix, sons, couverture, légendes ; une planche brouillon |
| 4 | la relecture | orchestrateur | `eclate -- E01 check` ; la planche de l'agent à côté de `docs/standard/eclate-pilote-planche.jpg` | une retouche à l'agent (`SendMessage` si trois appels au plus, sinon un agent neuf), ou bon |
| 5 | le message du lot | orchestrateur | `npm run eclate -- lot E01 E02 …` | un message à Merwan |
| 6 | la voix, après son oui | orchestrateur | `npm run eclate -- E01 voix --budget <le chiffre annoncé>` puis `eclate -- E01 tranches` | `audio/voix.mp3` + `voix.json` ; où tombe chaque tranche dans le film |
| 7 | les textes sur la voix | orchestrateur | chaque `at` / `from` / `in` des textes passe en `"voix:<premiers mots>"` | les lignes arrivent quand Eric les dit |
| 8 | le film | orchestrateur | `eclate -- E01 film --draft` → `check` → `eclate -- E01 film` → `cover` → `posts` → `check` | `renders/E01-<slug>.mp4`, sa couverture, ses légendes ; `check` dit « ✓ prêt » |

**Ce que l'orchestrateur ne fait pas** : modéliser, animer ou écrire les textes lui-même (c'est l'agent), lire un dossier de faits en entier (le message final de l'agent suffit), regarder plus de huit instants par planche, appeler quoi que ce soit pendant que les agents travaillent.

## Les commandes

```
npm run eclate -- new E01 <slug> "Nom"        le dossier, depuis kit/template-eclate (eclate.json, blender/eclate.py, sculta/detail.sculta)
npm run eclate -- E01 coupe                   dos.sculta et avant.sculta écrits depuis detail.sculta (eclate.json → coupe), les trois .glb compilés (≈ 2 s)
npm run eclate -- E01 planche --draft --zones --at 0,2.6,4,7,10,13,16.5,21 --out <hors de renders>   huit instants côte à côte (≈ 20 s)
npm run eclate -- E01 check                   tout ce qui se vérifie avant d'envoyer (≈ 10 s) : ✗ ne part pas, ⚠ à regarder
npm run eclate -- lot E01 E02 E03             le message du lot : couverture, accroche, lignes dites, mots, devis du jour, solde (ne dépense rien)
npm run eclate -- E01 voix [--budget N]       la voix : chiffrée ; enregistrée seulement avec --budget, après le oui de Merwan
npm run eclate -- E01 tranches                la prise coupée en tranches, et où chacune tombe dans le film
npm run eclate -- E01 film [--draft]          le film (brouillon : renders/<ep>-draft.mp4 ; --out ailleurs)
npm run eclate -- E01 cover | posts           la couverture · les légendes TikTok, Instagram, YouTube, vérifiées
```

## Ce qui est outillé (et qu'on ne refait plus à la main)

- **Le moteur** `kit/blender/sdb/eclate.py` : chargement des pièces à l'échelle, rendu schéma (bronze, craie, hachures, fondu), dévissage vrai et envol en cascade (`explode`), ressorts, coupe en quart, eau et gouttes, studio, lieu qui s'efface et revient, caméra d'un seul mouvement qui boucle, ancres des bulles, événements pour le son. Le `eclate.py` d'un dossier ne garde que ce qui est propre à l'objet (le pilote : de 770 à 260 lignes, images identiques).
- **La coupe** : on n'écrit que `detail.sculta` ; `eclate -- E01 coupe` écrit `dos_<pièce>` et `av_<pièce>` pour chaque coque de `eclate.json → coupe.coques`, et compile sans `--unit` (avec `--unit cm`, tout sortait cent fois trop petit).
- **La page des textes** : une seule, `kit/eclate/etiquettes.html`, pour tous les éclatés. Seul `eclate.json → textes` change.
- **La voix sans recopier de secondes** : une tranche s'écrit `{ "dit": "…" }` ; la commande la trouve dans la prise, la coupe au point le plus calme du vrai silence (l'alignement d'ElevenLabs fait déborder un mot suivi d'une ponctuation dans la pause qui suit : couper sur lui seul coupait 0,1 à 0,25 s trop tard), et la pose à la suite de la précédente. `pose`, ou `mot` + `sur`, la placent ailleurs ; un mot qui chevaucherait le précédent arrête tout.
- **Les textes sur la voix** : `"at": "voix:Un quart de tour"` (avec `#2` pour la deuxième fois que la voix le dit, `+0.1` pour décaler) remplace l'instant recopié à la main.
- **La vérification** (`check`) : durée, sources, fond ; Sculta à jour et marque coulée ; chaque son sur un événement et un fichier qui existe ; la voix posée, la dernière ligne qui reprend l'accroche avec sa virgule ; les textes (durées, réponse, plages mortes de plus de 1,5 s, **la boîte de chaque texte sur chaque image** contre les zones de TikTok) ; le son monté (niveau, crête, aigus des sons ≥ 12 LU sous la voix — ou sous la piste sans voix —, couture de la boucle) ; la boucle de l'image sur le film rendu ; la couverture et les légendes. Restent à l'œil : la planche à 270 px et l'écoute au casque.

## Les pièges déjà rencontrés

- **Le garde-fou de la voix ne se réécrit jamais** : un script de chiffrage écrit à la main a lu un `--budget` absent comme `NaN` et a enregistré sans accord (18/12). On passe par `eclate -- <ep> voix`.
- **Les ancres se projettent en 1 080 × 1 920** : le moteur règle la résolution lui-même.
- **Les textes avant la voix** se calent sur l'animation (secondes ou événements) ; une référence `voix:` avant l'enregistrement arrête la planche — c'est voulu.
- **La marque coulée** va du côté qui reste après la coupe, au bord des gros plans, jamais au milieu (sur la vanne du modèle, elle occupait les trois gros plans : déplacée).
- **Un gros plan trop serré** fait monter la pièce dans la barre de recherche de TikTok (y < 205) : la coupe entière tient dans la bande y 440–1160.

## Ce que coûte un éclaté

- Voix : un lot de 252 caractères est annoncé ≈ 126 crédits ; le pilote a été facturé 93 crédits pour 211 annoncés (le turbo est facturé ≈ 0,44 de l'annonce). Toujours le chiffre du jour (`lot`), jamais de mémoire.
- Sons : la banque `kit/sons/` (famille « doux ») suffit ; aucun son neuf à payer.
- Calcul : coupe ≈ 2 s, planche brouillon de huit instants ≈ 20 s, `check` ≈ 10 s ; le film final (660 images Cycles à 64 échantillons) est la seule étape longue : il se lance seul, sortie jetée, et se chronomètre (`npm run chrono`).
- Jetons, relevés sur l'E01 (18/12, « on met le paquet », cadre élargi à 45 images et 90 appels) : `faits` 93 k (25 appels, 3 min) ; `eclate` 126 k (81 appels, 43 min) ; une retouche par un agent neuf sur huit défauts 298 k (51 appels, 32 min) — la retouche a coûté plus que la fabrication : sur les suivants, les quatre points qui l'ont demandée (le vrai lieu à l'image 0, l'ouverture d'une seule moitié serrée, une pièce flottante sans son contexte en craie, rien de nommé dans la colonne des boutons) entrent dans la consigne de l'agent `eclate` dès le départ.
