# 083 · chambre.js (23/12)

- Construit : chambre (bureau, écran animé sans texte, clavier, souris, tasse, lampes, PC, multiprise et câbles, étagère, fenêtre et façades, rideaux, guirlande, chevet, lit, tapis, chaussons, cadre), sapin du 082 importé, autopsie, rue (voiture du 067 importée, clé, entrée), toutes les lumières.
- **Lumière** : la lampe de chevet est derrière la chaise (x 186, z 27) et chauffe le mur sur lequel la chaise noire se découpe ; écran froid devant ; sapin et `rim` du plateau en contre-jour ; `KEY` porte l'ombre ; `SOL` débouche le dessous de l'assise.
- Raté puis réglé : `SOL` trop près brûlait le piètement alu (reculé à −190, 30, 150, et le parquet s'éteint de ce côté) ; le violet venait de l'environnement du studio dans le bois (baissé sur le parquet et le bureau).
- Le tapis est près du lit, pas sous la chaise : le parquet sous les roulettes est le même dans la pièce et dans l'autopsie.
- Les reflets du parquet (écran, lampe, sapin) sont calculés dans la matière ; la chaise n'y est pas reflétée.
- L'ombre portée du sapin est éteinte (coût), remplacée par une ombre de contact.

## À changer ailleurs

`world.js`, `VIEW` :
```
rue: { ...P, tx: -16, ty: 80, tz: 0, d: 200, az: 0, el: 7.5, fov: 40, shift: -180 },
fenetre: { ...P, tx: 78, ty: 150, tz: -112, d: 118, az: -54, el: 7, fov: 42, shift: -40 },
```
`fin.js` :
- dans le plan de la rue, l'arrivée du `path` : `[t.toloop, { d: 184, az: 1 }]` (au lieu de `{ d: 205, az: 2 }`, essayé sur aucune image)
- la boucle : `D.shot(t.toloop, t.rewind - t.toloop, { d: 150, az: -58 }, "sine.in");` (az −34 ferait passer la caméra dans la personne). Le milieu du recul a été vu à la pose `{ tx: 42, ty: 122, tz: -68, d: 205, az: -61, el: 0, fov: 45, shift: -80 }`, propre ; le trajet entier reste à voir.
- la question (≈ 52,5) : `{ ...VIEW.profil, tx: 0, ty: 84, tz: -8, d: 350, az: -84, el: 2, fov: 36, shift: -20 }` pour voir les deux repères du `trait`.
