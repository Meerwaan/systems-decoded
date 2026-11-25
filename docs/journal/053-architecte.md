# 053 · Carte sans contact — journal de l'architecte

2026-11-20, nuit. Contrat du dossier 053 (court, voix réelle 90,9 s, rien touché dans `audio/` ni dans les beats).

## Fait
- Lu : catalogue (extraits : transports, personnages, systèmes), recettes agents / actes / décorateur (« Où il entre », « Ce qu'il reçoit »), `regles-image.md`, faits 053 (« À ne pas dire ») et contre-vérification, les `voir` des beats, le 025 (journal, `world.js`, `main.js`, tête de `025-decors.md` et de `025-actes.md`), l'index du 052, l'azimut de `kit/lib/stage.js` (caméra = cible + d·(sin az·cos el, sin el, cos az·cos el) : az 0 depuis +z, az −90 depuis −x — confirmé sur planche).
- `src/plan.js` (sans import) : repère du tram (+x sens de marche, +z portes et quai), `CARD` (ID-1 vraie, feuilles, module ISO, puce dans le module, bobine dessinée non comptée, levées de l'éclaté), `TERMINAL` (origine au centre de sa bobine, face +z, règle à −x), `PAIR` (repos 10, zéro 3, portée 4, loin 40, `rise` 2,5), `TRAM`, `YOU`, `POCKET` (carte en (−224, 84, 33), `n` = +z), `STRANGER`, `BAG`, `CROWD` (18), `QUAY`, `PASSANT`, `BENCH`, `SYSTEM.size` 6.
- `src/world.js` : SET TRAM / BENCH ; la carte et le terminal re-parentés (poche `tram.A.card` / établi couché recto en haut ; sac `tram.A.term` / établi face en bas à `gap` au-dessus) ; le lecteur du passant = un second `buildTerminal({ reader: true })` sur `tram.A.reader` ; `FIRST` fermé (`set`, 39 nombres de décor — 18 du tram, 13 du terminal, 8 de la carte — et 8 de lumière ; aucun nom de propriété GSAP) ; `VIEW` (24 poses) ; `BENCHED`, `STAGED` ; `LOOK` (dof 8 sur les seules poses `CLOSE`, air 0, finish 1).
- Bouchons : `carte.js` (`buildCard`), `terminal.js` (`buildTerminal`), `tram.js` (`buildTram`) — API définitive, volumes gris, tout construit. `model.js` du modèle supprimé.
- `src/main.js` : en-tête = l'écart carte → terminal (`gap`, cm, signal à portée, « — cm » sac loin ou parti) + « Portée ≈ 4 cm » (Service-Public), veille.
- Squelettes d'actes qui construisent (à réécrire en entier).
- `index.html` : 41 étiquettes (couleur par identifiant), retitle (« Depuis le trottoir » → « Presque au contact »), duel (« Dans un étui » / « Nue »), `#next` 054 (« Une tour de 95 mètres. 800 kilos d'explosif. »), `#net` gardé (likeCall en a besoin), `#film` et `#cta-field` retirés.
- `episode.json` : 66 repères vérifiés sur la table mot à mot (`dix` → « 10 » à 43,32, `trois` → « 3 » à 46,60 ; aucun nom de beat) ; `cover` (eclate$, el 30, shift −430) ; grille `sfx` de 21 entrées dans les souffles (le riser sous « …centimètres. Le terminal est à 10 » retiré, `impact` du trigger déplacé après « champ », `impact-sec` du verdict après « trottoir », `sig-boucle` à `rewind` + 0,18 : tous sortis des mots) ; `sources` : « cinq puis trois » → « dix puis trois », et une ligne « l'image reconstitue ».
- `npm run check -- 053` : passe (un défaut de contraste à un seul instant, sur bouchon).

## Décisions
- **Pas le TGV du 021** : Duplex de 200 m, passagers « sucettes », tous nos plans à hauteur de hanche dans UN module bondé debout : un intérieur de tram neuf et simple (12 m), gens par `figure.js`.
- **Trois fichiers de décor**, le plus lent probablement `tram.js` (foule) ou `terminal.js` (le champ) : le champ et la règle vont avec le terminal (ils ne dépendent que de `gap`), le sac et les gens avec le tram.
- **Le recto de la carte regarde ta cuisse** : vu depuis ton côté, à travers toi, on lit le module et le terminal est juste derrière — la seule façon d'avoir « la menace derrière le sujet » quand le sac est plaqué sur la carte (de l'autre côté, le terminal passe devant). Vérifié sur bouchon.
- **Un seul nombre pour la réponse, `dip`**, lu par la carte et le terminal (même motif de bits semé) : les deux restent synchrones. Idem `pulse`.
- **L'en-tête lit `gap`** : la voix ne donne aucune durée (et les faits interdisent d'en inventer) ; elle donne 10 et 3 cm. C'est la question du film : « est-il assez près pour qu'elle réponde ? ».
- Repos dans le tram (profil de la paire, règle horizontale), principe sur l'établi (paire verticale : idéal en portrait).

## Planches (22 images lues sur 25)
1. p1 (8) : bouchons — la plupart mangés par une tache blanche : `setGlow(mat, k, hue)` attend un `THREE.Color`, je lui passais un nombre → couleur folle. L'éclaté de l'établi se lit déjà (cinq feuilles, module doré).
2. p2 (6) : même tache (j'avais baissé le mauvais nombre).
3. p3 (2) : diagnostic — `term` 0 : la carte de trois quarts, son module, à travers toi ; c'est bien le terminal.
4. p4 (6), corrigé : conventions confirmées — (b) carte recto + terminal derrière + anneaux qui la traversent ; (a) carte rasante ; (c) le terminal passe devant (faible) ; (d) caméra dans un bouchon de foule ; `pair` : la carte en bas, le terminal de verre au-dessus, le champ entre ; `profile` : règle et marque 4 lisibles, mais **la main droite de ta figure (bras ballant) tombe sur la poche** — écrit dans `053-decors.md`.

## Poses provisoires (réglées sur bouchons — à recaler sur les journaux des décors)
`POSE0` (candidate b, d 34 non vérifié à cette distance), `hip`, `under`, `aisle` (à refaire : foule), `orbit`, `bagUp`, `screen` (jamais tirée), `wide` (vue sur p1 : lisible), `lineMap` (jamais tirée), `pocket` (jamais tirée), `profile` (vue : la main gêne), `macro`, `rame`, `quay`, `door` (jamais tirées) ; établi : `benchWhole`, `exploded` (vue : bonne), `coilClose`, `moduleClose`, `chipClose` (jamais tirées), `pair` (vue : bonne). Toutes les poses du tram dépendent de la foule et de la poche réelles.

## Ce qui reste ouvert
- Le choix de `POSE0` sur la planche des quatre, sur les vrais décors habillés.
- `#osc-v` (le compteur qui s'emballe) : un `D.readout` dans `acte2.js` ; s'il n'y suffit pas, l'écrire sous « À changer ailleurs ».
- Les sons du sujet (`episode.json` → `sons`) ne sont pas générés (banque seule, consigne) : la grille actuelle n'utilise que `kit/sons/` ; le monteur-son la refait après les actes.

## À changer ailleurs
- `scripts/` (`npm run script`) : une option `--words` qui imprime la table mot à mot — j'ai dû la lire dans `gen/episode.data.js` (déjà demandé aux 021 et 025).
- `kit/lib/build3d.js` → `setGlow(mat, k, hue)` : accepter un nombre ou une chaîne pour `hue` (`new THREE.Color(hue)`), ou au moins refuser ; un nombre donne une couleur folle sans erreur.
- `kit/template/index.html` : dire en commentaire que `likeCall` a besoin de `#net` (le retirer casse la page sans message clair : « Cannot read properties of null (reading 'append') »).
- Décorateur : `tram.js` seulement (sangles, affichettes sans texte lisible, bandeaux du plafond, lumières de la rue) ; rien sur la poche, le sac, la carte, le terminal, ni derrière l'en-tête.
