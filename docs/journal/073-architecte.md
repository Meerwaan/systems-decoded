# 073 · Le siphon — journal de l'architecte

2026-12-12. Contrat du dossier 073 : plan, monde, bouchons, page, repères, plans des décors et des actes, candidates de la première image. Voix réelle 72,4 s (rien touché dans `audio/`, ni `text` ni `vo`).

## Fait
- Lu : catalogue (maison, systèmes, kit, recommandations), `recette-agents`, `recette-actes` (la barre, l'ouverture, ce qui s'affiche, la grille), `recette-decorateur` (où il entre, ce qu'il reçoit), `regles-image`, `standard-064`, faits 073 (§ 10 « À ne pas dire », § 11) et contre-vérification ; modèle : le 071 (le plus proche : intérieur plein au soleil bas, sans établi) — journal de l'architecte, `world.js`, `main.js`, tête de `071-actes.md` et de `071-decors.md` ; têtes de `069/buanderie.js`, `071/cuisine.js`, `057/cuisine.js` pour l'idiome.
- **Réutilisation** : aucune salle de bain pleine au catalogue (008/house, 004/room : verre) ; la buanderie du 069 et la cuisine du 071 sont pleines mais ce ne sont pas des salles de bain (un réemploi garde son habillage). **Deux décors neufs** : `salle.js` (le lieu) et `siphon.js` (le système entier : cuvette, bonde, coude, tuyaux, colonne, eau, air). Idiome indiqué : 069/buanderie (soleil `sunOnly`, plans tournés vers l'intérieur), 071/bouilloire + controle (héros plein, éclaté), 069/tuyau (tubes).
- `src/plan.js` (sans import) : origine au sol à l'aplomb de l'avant de la cuvette ; fenêtre à −x (le soleil = la clé), douche et porte à +x ; **az vérifié** (`kit/lib/stage.js` l. 381 : position = cible + d·(sin az·cos el, sin el, cos az·cos el)) et sur la planche p2 : à az −36 la douche est à droite, à az +38 la fenêtre est à gauche derrière la cuvette. Deux plans de coupe, chacun tourné vers sa caméra (cuvette : x = 0, vue depuis la fenêtre ; coude de douche : z = −23, vu depuis la pièce). `EXPLODE` + `explodeOf()` (cascade grille → écrou → corps → coude → tuyau, sur l'axe vertical du coude), `levelY()`, `FLUSH` (les phases de la chasse sur un seul nombre). Échelle vraie, aucune maquette.
- `src/world.js` : `FIRST` = `set` + 7 nombres du lieu + 16 du système + 6 de lumière ; `VIEW` 17 poses ; `LOOK` `dof` 8 sur les seules poses `CLOSE`. `BENCHED` = l'autopsie dans la salle reculée, `STAGED` = le récit.
- Bouchons gris `salle.js`, `siphon.js` (API définitive) ; `model.js` du modèle supprimé ; actes squelettes (`acte1`, `acte2`, `acte2b` créé, `acte3`, `fin` qui pose déjà retitle, verdict, duel, like, prochain, boucle).
- **En-tête** (main.js) : aucun délai sourcé → l'horloge lit le siphon de douche en mots (« Plein » / « Sec » signal), « Garde » en % ; les deux lisent `level` (100 % à la crête, 0 % au haut du coude). Rien à faire dans les actes.
- `index.html` : `data-labels="xl"` déjà là ; 9 étiquettes, en-tête, retitle (Ce qui te protège : Le tuyau → L'eau), duel (Ta douche oubliée… Plein / Sec), prochain 074 (La vitre anti-pincement ; « Elle ne sent pas ton doigt. Elle redescend. »). Retiré `#cta-field` (inutilisé).
- `episode.json` : 52 repères vérifiés sur la table de `npm run script` ; **corrigés** : `tobench` était `ouvre:on-0.14` (17,02 : une coupe entre « Alors… » et « on ») → `ouvre-0.12` (16,25) ; `explode` `ouvre:on` → `ouvre:ouvre` (17,24) ; `verdict` → `chute:laisses` (le `voir`) ; `rien` retiré (il attrapait le premier « Rien », 2,00) → `ferme`, `sent`. `sfx` recalée dans les souffles : impact du climax `trigger` (49,07, sur « se ») → `reponse$+0.06` ; impact-sec `verdict`/`pas` (sur un mot) → `chute:protège+0.4` (52,50, le souffle avant « C'est ») ; sig-boucle `rewind` (sur « chez ») → `boucle$+0.02` ; riser (sous « personne ne la remplit ») → `bus: fx`, 1,6 s. `cover` : un plan du film dans le vrai lieu (0,6 s, `shift` −430), provisoire. Trois lignes de `sources` (ce que l'image reconstitue, l'en-tête, la bonde sans cloche).
- `npm run check -- 073` passe.

## Décisions
- **Bonde : un seul siphon, le coude en U.** Le `voir` de l'ouverture listait « grille, cloche, corps du siphon, coude » : une cloche ET un coude font deux gardes en série (faute de plomberie) ; la voix dit « Sous la grille, un coude ». L'éclaté : grille, écrou, corps, coude, tuyau.
- **Cuvette à sortie verticale** (le S de Cumming, l'épinglé) : le tuyau plonge sous la cuvette à travers la dalle, la menace est sous le sujet dès l'image 0.
- **L'éclaté sort par le trou de bonde**, vers le haut, au-dessus du receveur (le coude flotte sur le halo du receveur) : en place, dans le vrai lieu, sans établi.
- **Deux chiffres géants** seulement (≈ 5 centimètres ; 0 / Jour / le départ) : la voix ne dit pas d'autre nombre.
- **Le chute montre la salle de bain, pas toute la maison** : trois gardes (cuvette, douche, lavabo) ; l'évier du `voir` n'est pas dans le lieu et la voix ne le dit pas.
- Les murs de côté et le plafond sont des plans tournés vers l'intérieur : la coupe de la cuvette se filme depuis la fenêtre, caméra hors de la pièce (le 069 fait pareil).

## Planches (8 + 8 + 2 = 18 images lues sur 25)
1. p1 (4) : planche bloquée d'abord par une erreur de page (bouchon : paramètre de courbe négatif quand `look` demande un temps < 0 → borné ; écrit dans `073-decors.md`) ; candidates trop près (la cuvette mangeait le titre).
2. p2 (8) : candidates à d 290, `shift` −140 : la cuvette y ≈ 800–1480, ≈ 45 % ; éclaté, coupe, colonne, salle en verre posés. `VIEW.stack` ne voyait que le noir → visée remontée (40, −40, −50), d 320, **à vérifier**. Les « éclairé » des bouchons (85–95 %) ne valent rien (murs gris clairs).
3. c (1) : le contraste de l'en-tête échouait sur un receveur bouchon brillant (36,2 s) → bouchons assombris et mats ; le vrai décor doit garder le haut du cadre sombre.

## Poses provisoires (réglées sur bouchons) — à recaler par le chef de production
Toutes les poses de `VIEW` sont provisoires, en particulier : `POSE0`/`hook` (candidate A), `plunge` (on doit voir le tuyau ET la lueur), `wcHalf` / `wcTrap` (caméra hors de la pièce à az −68/−72 : vérifier que le mur de gauche disparaît bien de dehors), `door` (la valise ne doit pas cacher la douche), `exploded` (pile grille +50 : tout dans 440–1160), `heart`, `stack` (jamais vue correctement sur bouchons), `section` / `sectionLow` / `dip` (le coude Ø 4 : d 30 à 72), `rise` (le climax, à régler sur les vraies volutes), `house`. `cover.cam` aussi. `SIZE` 40 (taille de la lumière et des ombres) : à juger sur le vrai décor.

## À changer ailleurs
- `docs/catalogue.md` : après les décors, une fiche « salle de bain pleine » (`073/salle.js`) — la première du compte, réutilisable pour tout objet de salle de bain (mitigeur thermostatique 076, sèche-serviettes, VMC).
- `scripts/sd.mjs` (`script`) : une option `--words` qui imprime les mots avec leurs fins (relu `gen/episode.data.js` à la main, comme au 071).
