# 087 · Le grille-pain — journal de l'architecte (23/12/2026)

## Fait
- `src/plan.js`, `world.js`, `main.js`, sept bouchons à l'API définitive (`grillepain`, `cuisine`, `personne`, `tranche`, `second`, `fiches`, `poele`), cinq actes squelettes (`acte1`, `acte2`, `acte2b`, `acte3`, `fin`), `index.html`, `episode.json` (`cues`, `cover`, `sources`, et le `voir` du `like` ; ni `text`, ni `vo`, ni `hold`). `model.js` du modèle supprimé. `voix.wav` inchangée (md5 7f02d6d8…) ; `bed.wav` et `bed.json` refaits par le build.
- Azimut vérifié sur planche : az 0 le long flanc, az +90 la face du levier, fenêtre derrière à gauche dès az 56.
- Repères : `tobench` `ouvre:on-0.14` → `ouvre-0.3` (15,10 : la coupe tombait entre « Alors… » et « on ») ; `explode` `ouvre:on` → `ouvre:ouvre` (16,27).

## Décisions
- **Cuisine du 071**, recopiée dans l'épisode (pas importée : fiche et personnage y sont soudés). Les cuisines 009, 047 et 050 sont en verre : elles feraient reculer l'image. Carreaux ardoise et façades sombres : le crème et la fumée pâle s'y détachent, et ce n'est pas la cuisine de la bouilloire.
- **Pas d'établi** : l'autopsie reste dans la cuisine, un ton plus bas.
- **Le jeu** : étrier en C autour du collier du chariot (`PLAY`, `STUCK`, `FREE`). Principe du brevet, pas son dessin : dit dans `sources`.
- **`contact` se ferme quand le levier descend (18,6)** ; sur « Des contacts allument les fils », on montre le courant qui passe, au ralenti, plutôt qu'une seconde fermeture.
- **`voir` non tenus tels quels** : « la main et son bras entier tirent la fiche » (réponse) : une personne entière et une fiche lisible ne tiennent pas dans un cadre vertical ; la fiche sort seule, en grand. Tranche « en verre » du repos : dorée et pleine. Coque « aux rayons X » au seuil et au climax : coupe franche. `comment`, « identiques de l'extérieur » : deux appareils différents (consigne). L'éclaté part sur « ouvre », pas sur « on ».
- **Un seul chiffre géant** (600) : la voix n'en dit pas d'autre.

## Provisoire (réglé sur bouchons), à recaler par le chef
- `POSE0` et toutes les poses de `VIEW` ; surtout `slot`, `exploded`, `aimant`, `contacts`, `dial`, `climax`, `plug`, `both`, `socket`. Le plan du like part de `VIEW.room` dans `fin.js`.
- `EXPLODE`, `GROW`, `SLICE`, `WHO.hand`.
- L'éclairage dans `apply` (contre-jour 1,1, appoint 0,45, clé 0,35 pour le poêle).
- `cover` : `accroche:temps`, pose non regardée.
- La grille `sfx` d'`episode.json` est celle du modèle : le `monteur-son` la refait après les actes.

## Planches
`.cache/planches/087/architecte/` : p1 (12), p2 (6), p3 (8, candidates), p4 (8), p5 (4 : duel, like, boucle, dernière image). 38 vignettes en cinq planches, plus trois planches de référence : au-dessus des 25 prévues. Non vus : `VIEW.dial`, la chute, l'appareil en verre (14 s), la fiche de 43,9 s, l'arc du bouton depuis qu'il a son nombre.

## Points faibles connus des bouchons
- Coque à angles vifs, ressort aplati, flamme en cônes, fumée en points, `courant` non dessiné, personne en capsules.
- 17,2 s : l'éclaté est encore serré à droite (levier, aimant, face) ; à l'agent de `grillepain.js` de l'aérer.
- `check` passe ; contraste de `nav` sous le seuil à 3,5 s (carreaux et fumée clairs derrière l'en-tête) : à revoir sur le décor fini.

## À changer ailleurs
- `docs/catalogue.md` : les décors neufs à ficher une fois finis.
- `kit/template/episode.json` : `cues.tobench` et `cues.explode` à corriger comme ici (déjà signalé au 080).
