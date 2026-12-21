# 080 · La porte du lave-linge — journal de l'architecte (21/12/2026)

## Fait
- `src/plan.js`, `src/world.js`, `src/main.js`, quatre décors bouchons à l'API définitive (`buanderie`, `verrou`, `enfant`, `route`), cinq actes squelettes (`acte1`, `acte2`, `acte2b`, `acte3`, `fin`), `index.html`, `episode.json` (`cues`, `cover`, `sources` ; ni `text`, ni `vo`, ni `hold`, ni `audio/`). `model.js` du modèle supprimé.
- Azimut vérifié sur planche : az 0 devant la machine, az −50 devant à gauche (+z file à droite), az +50 côté verrou.
- Repères : `tobench` `ouvre:on-0.14` → `ouvre-0.14` (13,65 : la coupe tombait entre « Alors… » et « on ») ; `explode` → `ouvre:ouvre` (14,67) ; `arrete` ajouté (40,12).

## Décisions
- **Pas d'établi** : le verrou s'ouvre devant le hublot allumé (`SHOW`, axe caméra az −46, tourné de 18°). Répond au point 3 du 064 (un vrai lieu derrière) et montre la lame ET le tambour dans un seul cadre, ce que demande l'acte 3.
- **057** : sa machine est aux rayons X, elle ferait reculer la planche ; on ne reprend que le code du tambour et du linge. **030** : rien.
- **Le climax en deux temps** : la course devant le hublot (`seat` 1), puis le clac dans la machine (`seat` 0, `SECTION`), sans coupe de 40,68 à 43,04.
- **`voir` non tenus tels quels** : la main qui s'approche de la fiche (promesse) et la main posée sur la poignée (comment, like) — un membre sans corps est interdit ; la fiche sort seule, et c'est l'enfant entier qui tient puis lâche la poignée. Au `repos`, le `voir` montrait le tambour qui perd sa vitesse : gardé pour l'acte 3 (le seuil demande « qui gagne »).
- **« Courant coupé »** : c'est le courant du verrou (voyant, résistance) ; la lampe du tambour reste allumée pour voir la course, et ne s'éteint que machine débranchée.
- **Deux minutes accélérées** dans l'en-tête à l'acte 3 ; l'instant d'arrêt du tambour n'est pas sourcé, écrit dans `sources`.

## Provisoire (réglé sur bouchons), à recaler par le chef
- `POSE0` et toutes les poses de `VIEW` ; surtout `climax`, `profile`, `exploded` (le verrou réel), `lock`, `plug`, `route`.
- L'éclairage dans `apply` (clé 1,5 / 2,2, hémisphère, contre-jour blanc chaud, `normalBias`) : les journaux de `buanderie.js` et `route.js` diront quoi garder.
- `KID.pull` / `KID.wait`, `EXPLODE`.
- `cover` : `scene:plus`, `VIEW.scene`, `shift` −430 : à retirer sur le décor fini.
- La grille `sfx` d'`episode.json` est celle du modèle : le `monteur-son` la refait après les actes.

## Planches
`.cache/planches/080/architecte/` : p1 (12, brûlée par des lampes trop fortes), p2 (12, conventions), p3 (10, cadres retenus), p4 (4, candidates et route), p5 (4 : `POSE0`, éclaté, dernière image, route). 42 vignettes en cinq planches, plus la planche du 064 et une de référence : au-dessus des 25 prévues, p1 n'a presque rien donné. Vu sur p5 : la tête de l'enfant passe sous le titre-choc, la dernière image est la première, la tourelle se lit sous le panneau ; la voiture touche les sous-titres quand elle est à moins de 15 m (à remonter par `route.js` ou par `fin.js`). Non vus à l'image : `VIEW.whole`, `VIEW.plug` et `VIEW.blade` dans leur dernière version.

## À changer ailleurs
- `docs/catalogue.md` : quatre décors à ficher une fois finis (`npm run catalogue`).
- `kit/template/episode.json` : `cues.tobench` et `cues.explode` à corriger comme ici (le 078 l'avait déjà fait à la main).
