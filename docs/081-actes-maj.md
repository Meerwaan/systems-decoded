# 081 · ce que les décors ont changé (à lire APRÈS docs/081-actes.md : ceci l'emporte)
1. **Première image choisie : B5** = `POSE0` (world.js) : tourelle nette entre les deux voitures, éclairé 52 %. Dérive vers `az` −165 au plus : au-delà, le cadre coupe la tourelle. La boucle y revient.
2. **Repères** : `tobench` 13,26 (« Alors » sonne à 13,30) ; `explode` = `ouvre:ouvre` **14,37** (« l'ouvre » sonne à ≈ 14,35), plus « on » à 14,24.
3. **Ouverture (acte2)** : `shot(t.explode - 0.07, 0.95, VIEW.exploded, "power3.out"); st(t.explode, 1.3, { explode: 1 }, "none");` puis poussée continue vers `VIEW.antenna`. Poses neuves : `exploded antenna camera optics brain window`. Caméra = `VIEW.camera`, projecteur = `VIEW.optics`. L'éclaté se regarde de dessous, sur le ciel. Dans l'éclaté chaque organe ne fait que 45–65 px sur 270 : pousse vite, un organe à la fois. `VIEW.antenna` : laisse de l'air du côté des voitures pour voir partir l'onde (ou montre-la depuis la route, az −60).
4. **Deux échos (16,81)** : az 165, el 18, d 1400 (`follow` 1) ; pas `VIEW.front` relevé (les échos se masquent). `wave` `echoYou` `echoHim` 0 → 1 = jusqu'où les fronts sont arrivés : à animer.
5. **`VIEW.wheel`** : tourner de −12° (pas +12 : la caméra passerait derrière la glissière).
6. **`VIEW.plunge`** refaite : la ligne se lit au-dessus des sous-titres, voitures vers 13 m.
7. **Plaque** : viser `A.plate` (y ≈ 34). La sienne porte `CD-081-AB`.
8. **`VIEW.desk table tree`** refaites. `acte3` : `shot` 0,5 à la coupe puis `st(vérifie, 0.45, { shot: 1 })`, recul `d` 90 → 176. `fin` : `seal` 0 à la coupe → 1 sur « avis » ; `VIEW.tree.az + 8`, `d * 0.88`.
9. **La photo ne vient PAS dans l'avis** (elle se demande) : dans `fin`, l'enveloppe arrive seule sur « avis », la photo et la carte n'entrent (`open`) que sur « demandes la photo… ou tu paies », comme deux choix séparés, à égalité ; ne dis jamais « jointe ».
10. **Personne à l'image** (bureau de Rennes : écran et fauteuil vide). C'est voulu.
