# 071 · Bouilloire — journal de l'architecte

2026-12-09. Contrat du dossier 071 : plan, monde, bouchons, page, repères, plans des décors et des actes. Voix réelle 87,7 s (rien touché dans `audio/`, ni `text` ni `vo`).

## Fait
- Lu : catalogue (maison, personnages, effets), recettes (agents, actes : la barre, l'ouverture, ce qui s'affiche, la grille ; décorateur : où il entre, ce qu'il reçoit), `regles-image.md`, `standard-064.md`, contre-vérification 071 et « À ne pas dire » des faits, le lot du 12/12 ; modèles : journal de l'architecte du 025, `world.js` / `main.js` / `plan.js` (tête) / haut de `docs/069-actes.md` et `docs/069-decors.md` (le 069 est le plus proche : intérieur plein au soleil bas, standard 064).
- **Réutilisation** : aucune cuisine du catalogue n'est pleine (009, 018, 047, 050 : verre et traits) — elles feraient reculer la planche au 064 (« un décor neuf vaut mieux qu'un décor réutilisé qui fait reculer la planche »). Trois décors neufs : `cuisine.js` (le lieu, toi), `bouilloire.js` (le héros plein et peint, l'eau, la vapeur), `controle.js` (le mécanisme et la coupe du principe). Idiome indiqué : `069/buanderie.js` (soleil, taches, fenêtre) et `069/model.js`.
- **Pas d'établi** : l'autopsie se fait dans la cuisine reculée (`room` 0,3). `BENCHED` = l'état de l'autopsie, `STAGED` = le récit. `SET` n'a plus qu'une valeur (gardée pour `cut()`).
- `src/plan.js` (sans import) : origine au centre du socle sur le plan de travail ; bec vers −x (fenêtre), poignée vers +x ; az vérifié dans `kit/lib/stage.js` l. 381 et sur planche (az 44 : poignée à droite, bec à gauche ; az −56 : côté bec). Mur de gauche reculé à x −120 après la planche 1 (à x −80 la pose éclatée passait derrière le mur). `EXPLODE` + `explodeOf()` partagés par bouilloire.js et controle.js (cascade couvercle → corps → fond → contrôleur). `SECTION` : la seule maquette (×8).
- `src/world.js` : `FIRST` = `set` + 23 nombres + 6 de lumière (liste dans le message final) ; `VIEW` 13 poses ; `LOOK` `dof` 8 sur les seules poses `CLOSE`.
- **En-tête** (main.js) : aucune durée n'est sourcée (la scène est un scénario) → le chrono lit ce qu'il y a dans la bouilloire (« 100 °C » ; « > 100 °C » signal de « Zéro » à « lâche », jamais un chiffre au-dessus de 100), comme le 059 lisait des degrés ; « Eau » : décompte du récit 100 % → 0 % sur « Zéro ». Ni l'un ni l'autre ne lit un nombre d'état.
- Bouchons gris des trois décors avec l'API définitive ; `model.js` du modèle supprimé ; actes squelettes (`acte1`, `acte2`, `acte2b` créé, `acte3`, `fin`) qui construisent.
- `index.html` : `data-labels="xl"` déjà là ; 13 étiquettes, en-tête (100 °C / Eau), retitle (Ce clac : Sa sécurité → Son travail), duel (Ton couvercle ? D'un clic / Pas), prochain 072 (Le feu rouge ; « Sous la route, un fil t'a senti. »). Retiré `#cta-field` (inutilisé : il chevauchait tout et faisait échouer `check`).
- `episode.json` : 33 repères vérifiés sur la table de `npm run script` (tous au bon mot, `explode` = `ouvre:ouvre` → « l'ouvre » 19,43, `ou` = 75,80 et pas « Pas » de 70,56) ; `sfx` recalée dans les souffles (impact du climax à `trigger+0,4` = 58,78, impact du verdict à `verdict+0,82` = 64,27, signature de boucle à `boucle$+0,02`, riser sur `fx`) ; trois lignes de `sources` (ce que l'image reconstitue, l'en-tête, la maquette) ; `cover` (éclaté, provisoire).
- `npm run check -- 071` passe (1 avertissement de contraste sur « 02 Autopsie » à 4,87 s : bouchon clair derrière l'en-tête, à revoir sur les vrais décors).

## Décisions
- **Le couvercle est fermé à l'image 0** (contre la piste du lot « la vapeur qui fuit par le couvercle mal fermé ») : l'accroche dit « s'éteint » et la contre-vérification (Philips) dit qu'un couvercle mal fermé ne s'éteint pas. La vapeur de l'image 0 sort du bec (toujours vrai) ; la fente du couvercle arrive sur « couvercle ferme mal » (7,48). La boucle rend le couvercle fermé.
- La bouilloire est blanc chaud laqué (le blanc qui tourne au gris de l'hélicoptère du 064), sur un plan anthracite : clair sur sombre, sur la tache de soleil.
- Deux fenêtres de niveau : l'eau bouillonne à l'image 0 sans rayons X (le héros reste plein).
- Trois chiffres géants seulement (deux, < cent, zéro) : la voix n'en dit pas d'autre.
- Le like ne montre pas de main (mannequin de près interdit) : le couvercle s'ouvre seul.

## Planches (22 images lues sur 25)
1. p1 (8) : candidates trop près (la bouilloire mangeait le titre et descendait sous 1550) ; l'éclaté à az −36, d 165 passait derrière le mur de gauche → mur à x −120 ; toi devant la bouilloire dans la pose `room`.
2. p2 (8) : candidates d ≈ 105 encore basses ; coupe du principe et pose `under` bien placées ; toi encore devant → trajet déplacé au fond à droite.
3. p3 (6) : candidates à d 112–124, shift −95 : la bouilloire 840–1400, ≈ 38 % de la largeur, éclairé 43 à 72 % sur bouchons ; `room` lisible (toi à droite, la bouilloire dégagée) ; couverture trop basse (shift −430) → −280, d 175, à vérifier.

## Poses provisoires (réglées sur bouchons) — à recaler par le chef de production
Toutes les poses de `VIEW` sont provisoires, en particulier : `POSE0`/`hook` (candidate A), `exploded` (d 165 : vérifier que le couvercle à +28 ne touche pas les placards hauts, y 62), `heart` (vise le disque éclaté calculé depuis `EXPLODE`), `section`, `under`, `safety` (très près : plan de coupe de la caméra à vérifier), `room` (dépend du trajet de toi), `cuve` (el 26 : vérifier qu'on voit la plaque à travers le verre). `cover.cam` dans `episode.json` aussi. `SIZE` 40 (taille de la lumière et des ombres) : à juger sur le vrai décor.

## À changer ailleurs
- `docs/catalogue.md` : après les décors, une fiche « cuisine pleine » (`071/cuisine.js`) — la première cuisine peinte du compte, réutilisable pour tout objet de cuisine (grille-pain, micro-ondes refait, cafetière).
- `scripts/sd.mjs` (`script`) : une option `--words` qui imprime les mots avec leurs fins (j'ai lu `gen/episode.data.js`).

## Retouche du 09/12 (retoucheur, l'ouverture)
- `EXPLODE` : corps 16 → 11, fond 8 → 5,5, `lid` 23 → 16 (bouilloire.js le pose à corps + `LID_GAP` 5) : pile 0 → ≈ 43 cm au lieu de ≈ 50, la caméra de l'éclaté tient à d 180. Le contrôleur garde `[8, 3, 0]` (`VIEW.heart` cadre son disque : la couture de l'acte 2b). Nouveau groupe `cover` `[0, 2.6, 0]`, délai 0,3 : le capot du contrôleur se lève en dernier sur son axe. Vérifié sur `ouverture-v2.jpg` et `retouche2/v.jpg` (22,3 / 23,5 / 25,6 : les poses du `path` suivent).
