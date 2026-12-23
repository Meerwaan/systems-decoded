# L09 — journal de l'architecte (23/12/2026)

## Ce qui est posé
- `plan.js` (cotes, lieux), `matieres.js` et `lumiere.js` (finis, partagés), `panneaux.js` (finis : tableau de score, en-tête, étiquettes, échelle 0 → 13, cadre de jeu, pièces à conviction), `world.js` (état, poses, repères de l'en-tête), `main.js`, `index.html`, dix décors + `gens.js` en bouchons qui tournent, dix chapitres provisoires (une coupe par beat).
- `docs/L09-decors.md` (onze sections), `docs/L09-actes.md` (haut commun, première image, dix sections). `npm run check -- L09` passe.

## Les choix qui s'écartent de la recette des longs
- **Onze fichiers** : les neuf de la consigne (`rues.js` coupé en `londres.js` et `anvers.js`), plus `traces.js` (camion, parking, table : contrat, photo, liste, livre, liasse) et `gens.js` (la fabrique de personnes et l'éléphant).
- **La lumière appartient à chaque décor** (`lumiere(N, time)` rend un objet de nombres) ; `lumiere.js` l'applique : soleil avec pénombre (les seize instants de l'obturateur parcourent son disque), ciel en dégradé, reflets propres au lieu, deux lampes, un projecteur. `setMood`, `makeBench` et la grille ne servent pas.
- **Plaques de chapitre** : une plaque claire de coffre en bas à gauche, au lieu du voile noir sur la moitié de l'image. Pas de plaque sur `ouvre`.
- **La coupe de la boîte** : elle se fait par un plan vertical (le côté −x s'en va), pas par le dessus : la porte et l'intérieur se voient ensemble.

## Pièges
- La première vignette d'une planche `look` ne tient pas son `state`.
- `stage.focus` ne bouge jamais (les lampes du kit s'y recaleraient) ; `stage.keySize` est à 0 ; `kind: "dip"` ne marche pas (l'exposition est réécrite à chaque image) : `noir`.
- `gen.mjs` (`.cache/planches/L09/architecte/`) évalue `VIEW` et `etat` sans navigateur ; `refs.mjs` vérifie tous les repères de `docs/L09-actes.md`.

## Provisoire (réglé sur bouchons)
- Toutes les poses de `VIEW` sauf `carte`, `ton` (POSE0) et `miniature`, vues et tenues. Vues aussi : `porteTrois`, `porteEclate`, `boiteEclate`, `test`, `salle`, `rangee`, `tonDehors`, `trouDedans`, `trouArchives`, `atelier`, `moule`, `niceCoupe`, `juge`, `fortCoupe`, `north`, `chubb`, `coffres`, `londresCoupe`, `londresRue`, `anversCoupe`, `terrain`, `sandwich`, `camion`, `parking`, `table`. Jamais vues : les autres.
- `episode.json → thumb.cam / state` : la pose `miniature`, à reprendre sur le vrai décor.
- `sfx` : la grille du modèle, pour le `monteur-son`.

## À changer ailleurs
- `scripts/look.mjs` : la première image d'une planche ignore `state` (elle est dessinée avant `SD.force`).
- `kit/lib/long.js` : le tableau de score, les étiquettes et les pièces de `panneaux.js` sont bons pour monter dans le kit après le L09.

Images lues : 8. Première image recommandée : A (depuis ton coffre), puis D (par le trou).
