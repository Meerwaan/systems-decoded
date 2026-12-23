# L09 — journal de porte.js (23/12/2026)

## Fait
- Porte entière dans `src/porte.js` (≈ 60 Ko). Tout ce qui ne bouge pas est cuit dans le repère du vantail, une maille par pièce et par matière (`lot`). Un seul habillage de shader (`P`) sur les matières de `matieres.js` : trait de scie (`uCut`), trou (`cavite` : la même fonction creuse la tôle, la section et la cavité), chaleur, lueur des étincelles, verre fumé, assombrissement, lumière d'état.
- Le mouvement des pênes est vrai : un pignon sur l'arbre du volant, trois crémaillères (gauche, haut, bas).
- La barre anti-dégondage passe derrière une marche du cadre : gonds partis, elle retient.
- Le verre trempé : réseau de fissures (0 → 0,08), puis 2 196 dés qui tombent (`pVitre` 1 = 1,2 s) ; porte coupée, ils se déversent par la tranche ; porte éclatée, ils tombent au sol du hangar.
- Cadran gravé, volant à cinq branches, horloge à trois mouvements (d'après `horloge.jpg` : cadrans blancs, balanciers au-dessus, vis à fente), répétée derrière la vitre du dos : c'est ce que lit le banquier.
- 383 k triangles en tout, dont 97 k pour les dés du verre (visibles seulement pendant la casse) : ≈ 285 k le reste du temps. 193 mailles.

## Les nombres (ce qui s'ajoute au contrat)
- `couche` 0 → 1 : la porte avance puis se pose. 1 → 2, 2 → 3, 5 → 6 : l'organe arrive par l'avant pendant que l'émail devient du verre fumé tout seul, luit en veille en se posant, puis l'émail se referme. Porte éclatée, la vitre descend par le haut dans son logement.
- `pEclate` : cascade incluse (garniture, capot, tôle, mécanisme, cœur, puis serrure et horloge se décollent de leur platine). Le donner en linéaire ou en ease doux. Le cadre s'efface (0 → 0,14 porte seule ; 0,28 → 0,5 dans la boîte).
- `pBarre` : la barrette passe en veille quand elle est tombée (> 0,86). `pFaux` : le disque du milieu passe en signal (si `pDisques` > 0,9). `pOrgane` 6 : la barre fixe luit en veille. Rien d'autre ne luit.
- `pCoupe` : le trait de scie avance de gauche à droite ; il emporte le cadran et la serrure (côté −x) avec leur moitié.
- `pChauffe` : 0,25 rouge sombre, 0,55 orange, 0,8 et plus jaune au bord. L'émail reste brûlé tant que `pPerce` > 0.
- `pBeton` demande `pPerce` ≥ 0,5. `pFumee` 0,3 à 0,6 ; à 1 elle voile la section.
- `pOutil` : tête d'acier lisse, ni marque ni manche, qui se fond dans l'air à 27 cm.
- `pGonds` (nouveau, facultatif) 0 → 1 en ≈ 1 s : les fûts des deux gonds tombent au sol, la porte ne bouge pas.
- Ancres en plus : `disques`, `barrette`, `ressort`, `cable`, `doigt`.

## À changer ailleurs
- `world.js` › `VIEW` :
  - `porteTrois: aim(P(-4, 106, -10), P(-300, 122, 500), { fov: 29 }),`
  - `porteBord: aim(P(-52, 116, 98), P(-250, 160, 150), { fov: 34, ...CLOSE }), // pOuvre 0,45`
  - `porteEclate: aim(P(0, 106, 8), P(-590, 200, 300), { fov: 26 }),`
  - `porteDos: aim(P(-2, 108, -50), P(-150, 146, -400), { fov: 34 }), // porte seule (couche ≤ 3) ; dans la boîte, garder l'ancienne pose`
  - `serrure: aim(P(-18, 126, -38), P(-84, 166, 22), { fov: 30, ...CLOSE }),`
  - `cadran: aim(P(-12, 118, 4), P(-62, 130, 88), { fov: 30, ...CLOSE }),`
  - `test: aim(P(-6, 92, -14), P(-225, 128, 205), { fov: 31 }),`
  - `testPres: aim(P(-8, 85, -16), P(-104, 104, 48), { fov: 34, ...CLOSE }),`
  - `miniature: aim([4, 140, 200], [-150, 150, 640], { fov: 33 }), // et episode.json → thumb.cam`
  - `horloge`, `vitre`, `porteOuverte` : bonnes, inchangées.
- `world.js` › `FIRST` : ajouter `pGonds: 0,` (les gonds tombent) ; `docs/L09-actes.md`, ligne `gonds` : `pGonds` 0 → 1.
- **`boite.js` › `update`, après la boucle des panneaux : `if (N.pEclate > 0.5) for (const p of panels) p.g.visible = false;`** Sans cela, à `couche` 6, le mur avant cache la vitre, le mécanisme et le capot dans `porteEclate` (vu, planche p1). Les actes `eclatePorte` et `vitre` en dépendent ; couper dessus avec `pEclate` déjà > 0,5, ou les panneaux disparaissent en plein plan.
- `boite.js` › `lumiere` : l'ombre couvre r 600 (0,6 cm par texel), molle en gros plan de porte. Quand `couche` ≤ 3,2 ou que `pRayx`, `pEclate` ou `pCoupe` > 0 : `ombre.at` [60, 130, 200], `ombre.r` 280 (à changer sur une coupe seulement).
- `plan.js` › `PORTE.verrous[1]` : `[-46, 150, -39]` (à 170, un pêne est déjà là ; `porte.js` le corrige chez lui, `YDIS`).

## Pas vu à l'image
- `pGonds`, `pOrgane` 1 à 5, l'arrivée de la serrure (1 → 2) et de la vitre (5 → 6), `porteTrois` au `fov` 29 (cadre calculé).
- L'éclaté avec la vitre a été vu porte seule, avec un interrupteur d'essai retiré depuis ; jamais à `couche` 6 sans la boîte.
- Coût d'une image : 0,7 s sur les trois premières planches, 8 à 10 s sur les dernières, d'autres agents dessinant en même temps. Cause non établie : à remesurer seul avant le rendu.

## Pas au niveau
- À `pChauffe` < 0,3, le rouge sombre sur l'émail tire vers la peinture : descendre vite ou rester au-dessus.
- Le dos est sombre dans `SALLE` (éclairé par la salle seule) : il se lit, sans éclat.

Images lues : 52 (huit planches, 50 vignettes, plus deux planches de référence) : au-dessus des 30 prévues.
