# 083 · personne.js (23/12)

**Construit** : une personne entière, chaque vêtement sculpté d'un seul tenant (champ de distance maillé une fois au chargement, ≈ 2 s sous node), porté par un squelette sur la carte graphique. Sweat crème à capuche (plis aux coudes, à la taille, aux poignets, bord-côte, cordons), jean, baskets claires à lacets, cheveux bruns mi-longs en 140 mèches, casque audio, visage sculpté sans œil ouvert, mains à doigts groupés sous la manche.

**Les nombres**
- `elan` 0 → 1 : bassin décollé de 3,4 cm, épaules aux oreilles, la main gauche monte de 32 cm et s'ouvre vers l'objectif, la droite de 25 cm, dos rejeté, talons puis pointes décollés (gauche 6,5 cm), genoux ouverts ; capuche et cheveux suivent en plus tard (courbe en carré). < 0 : il s'écrase, menton qui pique, mains revenues sur le clavier et la souris.
- `elan` 0 : main droite sur la souris (`MAINS.souris`), gauche sur le clavier, loin de la manette.
- `descente` : bassin (`assiseY`), coudes, genoux ; siège haut, il est sur la pointe des pieds (sinon la cuisse entre dans l'assise).
- `debout` : vraie trajectoire (buste penché, bassin qui recule) ; vu à 0,7 et 0,35. À 1 pas regardé (le film ne dépasse pas 0,7).
- `geste` : la main droite passe par l'extérieur de l'accoudoir jusqu'à la manette ; le corps se penche à droite.
- `personne`, `xray` : plein et verre se croisent, une passe de profondeur évite de voir l'intérieur.

**Raté puis corrigé** : plis trop réguliers (doudoune) → plis larges, décalés d'un côté à l'autre, cassés par un bruit ; créneaux à l'aisselle → l'ombre des plis se fond d'une pièce à l'autre au lieu de basculer ; cordons qui volaient devant la bouche (on lisait une cigarette) ; coude vers l'extérieur → vu de dos, l'avant-bras cachait la main et semblait coupé : coude en bas, main en haut.

**Poses** : `VIEW.climax`, `VIEW.profil`, `VIEW.chaise` cadrent bien tels quels. Le côté gauche (az −40 à −90) est le bon côté.

## À changer ailleurs
- `world.js` → `POSE0`, si la candidate 3 est choisie : la tête et la main levée passent sous le titre-choc. `{ ...P, tx: 0, ty: 78, tz: -16, d: 310, az: -72, el: -7, fov: 50, shift: -250 }` les dégage.
- `docs/083-premiere-image.json` : les candidates 1, 2 et 4 cachent la tête derrière l'appuie-tête.

**Pas encore au niveau** : la main gauche ouverte est grande et nette dans `VIEW.profil` à 10,5 (jamais plus près que d = 170) ; le visage de profil se voit vraiment dans ce plan, à garder dans l'ombre. Coût à l'image non isolé (mesures bruitées par les autres agents).
