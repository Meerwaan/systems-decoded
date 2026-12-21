# 082 · Sapin qui s'embrase — journal de l'architecte (21/12/2026)

## Fait
- `src/plan.js`, `world.js`, `main.js`, `outils.js` (petits outils du 081, exportés, fini) ; décors en bouchons qui tournent : `salon.js`, `sapin.js`, `feu.js`, `coupe.js`, `chaise.js` ; cinq actes squelettes. `model.js` du modèle supprimé.
- `index.html` : étiquettes, titre barré, duel, prochain dossier ; `#film` et `#cta-field` retirés. `episode.json` : `cues`, `cover`, `hookTitle.until`, une ligne de `sources`. Ni `text`, ni `vo`, ni `hold`, ni rien d'`audio/`.
- Repères : `tobench` 13,98 → **13,22** (il tombait entre « Alors… » et « on ») ; `explode` 14,12 → **14,24** (sur « l'ouvre ») ; `tozero` 33,23, `toverdict` 41,61, `tocta` 46,05, `toloop` 60,22 (chacun touchait l'attaque de la voix).
- `hookTitle.until` = **3,25** : c'est la **fin** de la sortie (0,24 s) dans `titleCard` ; « brasier » finit à 3,03, la coupe chez le voisin est à 3,27.

## Décisions
- **L'arbre et la pièce sont ceux du 081**, recopiés. Seul écart : le premier étage de branches commence à 28 cm (au lieu de 17) et deux cadeaux sont écartés, pour que le pied se voie.
- **L'ouverture descend l'arbre** : les étages se lèvent de l'étoile vers le bas, la caméra descend avec la cascade et finit sur la coupe. Les étages du haut sortent donc du cadre, exprès : à l'échelle de l'arbre entier, le tronc ferait 6 px sur 270. Aucun échange de modèle : l'arbre qui s'ouvre porte dès 13,22 le tronc et le pied de `coupe.js`.
- **Le tronc grossit de 1 à 1,6** à l'ouverture, l'aiguille devient géante : dit dans `sources`.
- **Labo en deux coins cloisonnés** : les essais ont été faits séparément ; la cloison le rend crédible et sépare sec et arrosé.
- **« Lequel ? »** : deux silhouettes noires sur deux halos (`contour`), pas des liserés néon.
- **Personne ne porte l'arbre** sur « sors-le » : il est déjà sur le perron. L'arrosoir entre par son bec, sans main.
- **Un cinquième petit fichier**, `chaise.js` : le 083 n'a pas encore de modèle, `fin.js` avait besoin d'une chaise.
- Le second compteur de l'en-tête dit à qui est le sapin (aucun nombre sourcé utile ne tient tout le film).

## Provisoire (réglé sur bouchons), à recaler
- `POSE0` et `VIEW` entiers ; surtout `exploded`, `bough`, `needle`, `cut` (dépendent de `PIECES`), `hall`, `foot`, `lick`.
- `PIECES`, `OPEN`, `BOUGH` (`plan.js`) : l'agent de `coupe.js` propose, le chef reporte (`sapin.js` et `coupe.js` lisent tous deux `plan.js`).
- `cover` : à « Trente secondes », l'arbre en feu dans le salon, passé sous le titre ; vu avec `look`, jamais exporté.
- `CLOCK` (main.js).

## Défauts connus des bouchons
Feu en cartes qui lave l'arbre · vapeur en boule · halo d'autopsie plat · figurants en capsules · branche-héros noire et de profil · vis du pied en travers de la vue en coupe · bloc d'eau trop vert · `hang` et `days` ignorés · ombre portée qui ne suit pas la levée. Tous sont dans les sections de `docs/082-decors.md`.

## Pour le monteur-son
Sons du sujet, présents dans `kit/sons/` : `feu` 2,4 s · `061-porte` 1,5 s (à poser dans 10,43–10,67) · `082-flamme-meurt` 1,8 s (5,45–5,62 et 41,20–41,67) · `082-eau-pied` 2,6 s (à partir de 49,09, bas) · `082-aiguille-casse` 0,4 s (48,24–48,36 et 53,22–53,73). La grille `sfx` est encore celle du modèle ; `impact-lourd` à `tozero` et `trigger` touchent un mot, et un son est tenu trop près de la voix à 33,4 s.

## Contrôles
`npm run camera` : 2 % d'image quasi fixe, une plage fixe 33,3 → 34,5 (acte3 la reprend). `npm run check` : passe ; deux avertissements de contraste dans la barre des actes, un chevauchement dans le chiffre géant (son propre libellé).

## Planches
`.cache/planches/082/architecte/` : `arbre081.jpg` (la fin du 081), `p1` à `p3` (tout le film, 48 vignettes), `p4` (candidates et corrections, 12), `p5` (l'ouverture, 8), `p6` (4) ; plus la planche du 064. Huit fichiers d'images lus, 82 vignettes : au-dessus des 25 prévues.

## À changer ailleurs
- `docs/catalogue.md` : décors du 082 à ficher ; `081/interieurs.js` à marquer « repris par 082 ».
- `kit/template/episode.json` : `tobench` `ouvre:on-0.14` coupe entre « Alors… » et « on » (déjà signalé aux 080 et 081).
- 083 : `082/src/chaise.js` peut servir de point de départ.
