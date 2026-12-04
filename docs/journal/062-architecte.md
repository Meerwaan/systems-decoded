# 062 · Appel au 112 — journal de l'architecte

2026-12-01. Contrat du dossier 062 : plan, monde, bouchons, page, repères, plans des décors et des actes. Voix réelle 89,27 s, rien touché dans `audio/` ni dans les beats.

## Fait
- Lu : catalogue (route 025, route/model/satellite 049, téléphone 022), recettes (agents, actes, décorateur en titres, règles d'image), faits 062 et contre-vérification (« À ne pas dire »), `voir` des beats, modèles 025 (journal, décors) et 049 / 061 (world, main, index, plan des actes).
- **Réutilisé** : la route de nuit du 025 importée telle quelle dans `fosse.js` (groupe tourné de 180°, glissé de `ROAD_X` 365 : son fossé droit en x 0, la route à +x) ; sa voiture de verre sortie par `road.A.nose.parent` et retournée sur le toit — **vérifié sur bouchon** (roues en l'air, toi tête en bas côté champ). `telephone.js` part d'une copie du téléphone du 049 ; `campagne.js` peut importer `buildSky` du 049 pour les satellites.
- `src/plan.js` (sans import) : trois repères (SCÈNE au fossé, BANC, SALLE), azimut vérifié (`stage.js` l. 381), maquette assumée (antenne à 0,8 km, zone 1,2 km, satellites à ≈ 450 m, aucune distance affichée).
- `src/world.js` : `SET` { BENCH, SCENE, ROOM }, `FIRST` (`set` + 38 nombres + 8 de lumière), `VIEW` (16 poses), `BENCHED`, `STAGED`, `ROOMED`, `HOME`, `LOOK` { dof 8 }, `CLOSE` sur phoneGrass, receivers, screen. Le téléphone est un seul objet re-parenté : herbe (`flip` 1), siège passager (`flip` 0, le like), banc.
- Bouchons : `fosse.js` (025 réel + boîtes), `telephone.js` (six couches en rangée, trois puces, paquet, accessoires du banc), `campagne.js` (sol en anneau, colline, mât, disque, villages, bois, fermes, satellites, message, salle et écran). `model.js` du modèle supprimé.
- `src/main.js` : en-tête = `search` (« 0:20 », la fenêtre AML, EENA) + `pos` (Inconnue / Recherche / Envoyée). Actes : quatre bouchons qui construisent (pas d'`acte2b` : 11 phrases à l'acte 2).
- `index.html` : `data-labels="xl"`, 16 étiquettes (un ou deux mots), retitle « L'antenne » → « Ton téléphone », duel « Téléphone / WhatsApp », prochain 063 (« Il tache d'encre l'argent arraché. »), `#cta-field` retiré (inutilisé, il chevauchait tout).
- `episode.json` : 60 repères, tous vérifiés sur la table (`npm run script`) ; `tobench` avancé à `ouvre-0.12` (17,94 : « Alors… on l'ouvre » entier sur le banc) ; `cover` sur l'éclaté (el 30) ; `sfx` : trois sons déplacés dans les souffles (impact de `trigger` → +0,32, `verdict` → `chute:C'est-0.24`, boucle → `boucle:la-0.3`) ; trois lignes de `sources` (en-tête illustratif, maquette, deux récepteurs).
- `npm run check -- 062` passe (0 erreur).

## Planches (17 images lues sur 25)
1. `p1` (8) : conventions — voiture retournée, toi tête en bas, route vide, vue de haut et disque, banc, salle. L'éclaté sortait à droite (cible recentrée), VIEW.wide vide (antenne hors champ).
2. `p2` (6) : quatre candidates, éclaté recadré (tient), wide alt (raté). B à 29 % « éclairé », les autres 10–14 % (verre seul).
3. `p3` (4) : A, C, D reposées ; **VIEW.wide à az −47** : l'antenne au-dessus du fossé dans le cadre vertical (la ligne fossé → antenne court à az −47).

## Décisions
- La voiture reste de verre (règle des grands objets), malgré le `voir` « pleine » : la barre des 25 % se gagne par la brume éclairée par ses phares et l'écran du téléphone. Écrit dans `docs/062-decors.md` › fosse.js.
- Trois décors, pas quatre : la salle des secours (un bureau, un écran, un dos) va dans `campagne.js`, qui est le plus lourd. Si son agent déborde, la salle se sort en `secours.js` (API déjà séparée : `room`).
- Acte 1 en un mouvement et deux coupes : la scène passe du téléphone à la voiture, au talus, à la main, puis monte par rapport jusqu'à VIEW.top et redescend.
- Cercle des secours : il s'affiche d'un coup (contre-vérification), le principe seul fait s'effondrer le disque (14 km → 6 m, Lituanie).
- Trois chiffres géants : 20, 14, 6 ; « 112 » reste écrit sur l'écran.

## À changer ailleurs (pour le chef de production)
- **Poses provisoires, réglées sur bouchons** : `POSE0` et toutes les poses de `VIEW` de la scène (hook, phoneGrass, inside, road, roadBack, like) dépendent de la vraie brume et de la vraie position de la voiture ; `top`, `wide`, `antenna`, `room`, `map` de `campagne.js` ; `bench`, `exploded`, `receivers`, `benchSky`, `twins`, `screen` de `telephone.js`. À recaler sur les journaux des décors (`docs/journal/062-fosse.md`, `062-telephone.md`, `062-campagne.md`).
- `CRASH.at[1]` (86) et `GRASS`, `YOU.hand` : à recaler par `fosse.js` sur le vrai profil du fossé du 025.
- Le brouillard de la scène (`world.js`, `MIX(0.000008, 0.0000012, high)`) : à vérifier sur l'antenne à 0,8 km.
- `POSE0` se choisit sur la planche des quatre candidates (`docs/062-actes.md`) après les décors.
- Kit : une option `--words` à `npm run script` (déjà demandée aux 021 et 025 ; j'ai relu les mots par `scripts/lib/episode.mjs`).
