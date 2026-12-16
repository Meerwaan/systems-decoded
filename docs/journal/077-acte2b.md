# 077 · acte2b.js — journal (15/12)

## Ce qui est monté (27,49 → 36,80)
- **27,49 coupe** (souffle avant « Pourquoi ») du contrôleur au transformateur qu'il commande, dans l'éventail (`explode` 1, `heart` 0,6, `burst` 0 : le découpage continu, muet ; `whine` 0, `flow` 0,4 ; `BENCHED`, donc `room` 0,3). Pose `TRANS_A` = `VIEW.transformer` d 12, az 22, el 26, `shift` 120 (transfo ≈ 65 % de la largeur, au-dessus des sous-titres) ; trajet lent vers az 15 (28,82).
- **29,55** le transfo s'enfonce sous la zone haute (`LOW_A` = `VIEW.transformerLow` d 16,5, az 8, el 30, `shift` 0 : la pièce en y ≈ 810–1 170, ≈ 45 %) ; **chiffre géant 20 000** (`at` 30,10, compte 0,5 s, sorti à 31,80 ; « Ton oreille s'arrête vers » / « vibrations par seconde », ink) ; le trajet continue (az 8 → −5, el 30 → 25).
- **31,84 coupe** (souffle avant « Lui ») : raccord sur les barres, on remonte à la pièce qui les découpe — le transistor BAS dans le cadre (`TR_A` = `VIEW.transistor` d 12, az −34, el 14, `shift` −20), ses barres qui descendent vers le transfo : plus rien du courant derrière la bande. **L'oreille** 32,05 → 32,30 (`ear` 1, `cad` 0 : la bande nette à 20 000, l'onde serrée au-delà, « MUET »), punch « silence » 33,51, `ear` → 0 de 34,00 à 34,24. Trajet az −34 → −24 → −17.
- **34,31 coupe** (souffle après « silence ») : fermé, aux rayons X (`see` 1, `explode` 0, `room` 0,6, `screen` 1, `flow` 1) sur **le téléphone** (« ta batterie se remplit » : « 99 % » énorme, la pile verte, le fil vert qui arrive par le câble ; `charge` 99 → 99,4, jamais 99,5 : l'écran lirait 100 avant « Zéro »). Raccord sur le courant.
- **35,70 coupe** (souffle avant « moins ») : on redescend le câble jusqu'au **chargeur aux rayons X** (`XR_A` d 22, az −38 → `XR_B` d 19,5, az −28) ; le filet s'amincit (`flow` 1 → 0,3, 35,24 → 36,69) ; punch « donne » 36,20 relâché à 36,76.
- Rendu à acte3 à 36,80 : `XR_B` `{ tx 0,5, ty 20,5, tz 3,5, d 19,5, az −28, el 18, fov 36, shift 0 }`, `see` 1, `explode` 0, `flow` 0,3, `charge` 99,4, `room` 0,6, `screen` 1, `burst` 0, `ear` 0, `mood` 0.
- `npm run camera -- 077` : 10 · 14 · 41 · 11 · 12 · 14 · 22 · 20 · 18 · 30 °/s de 27 à 36 s, aucune plage fixe dans l'acte. Relances : 27,49 · 29,55 · 30,10 · 31,84 · 32,05 · 33,51 · 34,31 · 35,70 · 36,20.
- `npm run check -- 077` passe (avertissement : le kicker du chiffre géant chevauche le chiffre pendant son rebond, 30,20–30,32 ; c'est l'animation de `keyFigure`).

## Ce qui a raté et pourquoi
- v1 : transfo à `shift` −300 trop bas (sous les sous-titres) ; **sur la bande « TON OREILLE », la colonne de barres vertes passait DEDANS** — à 270 px elle se lisait « le son est dans la bande », le contraire de la phrase. → coupe sur le transistor, bas dans le cadre : ses barres partent vers le bas.
- v1 : un seul trajet du chargeur au téléphone (`VIEW.xray`) traversait le vide (pied de table noir, coin de prise) à 35,3 et coupait le téléphone au bord. → deux plans, chacun sur son mot : le téléphone sur « ta batterie se remplit », le chargeur sur « moins il donne ».

## Un cran en dessous
- 30,10 → 31,80 : la colonne de barres vertes monte derrière le « 20 000 » (entre « 20 » et « 000 ») ; le chiffre se lit, mais il n'est pas seul sur fond calme. Le transfo n'y fait que ≈ 45 % (plus gros, il entre sous les sous-titres).
- Le sous-titre écrit aussi « 20 000 » sous le chiffre géant (30,24 → 31,9) : `buildCaptions` n'a pas d'option pour taire un mot ; même chose sur tous les films à `keyFigure`.
- 32,05 → 34,24 : derrière la bande, la plinthe et la plaque de prise claires (pas gênant à 270 px, mais pas noir).
- « paquets, pause, paquet » : je ne les montre PAS ici — le principe dit le découpage continu au-delà de 20 000 (muet) ; les paquets naissent sur « Alors il change de rythme » (acte3, 42,20), sinon on dévoile la réponse. `ring` n'est pas touché (rien ne le montre : `whine` 0, `cad` 0).
- « Un dixième de watt » (40,56) est dans l'acte 3 (tableau du haut commun) : pas dans mon intervalle.

## Sons (pour le monteur-son ; rien d'écrit dans `sfx`)
- 27,49 : coupe sur le transfo (souffle 26,96 → 27,61).
- 29,54 → 30,10 : le chiffre géant entre et compte jusqu'à 20 000 (souffle d'avant : 28,84 → 29,24).
- 31,84 : coupe sur le transistor ; 32,05 la bande de l'oreille s'allume (souffle suivant 33,00 → 33,51 : le « silence », un `hush` y irait bien).
- 33,51 : punch « silence » (souffle 33,88 → 34,43).
- 34,31 : coupe sur le téléphone (le « 99 % ») ; 35,70 : coupe sur le chargeur (souffle 35,56 → 35,84).
- 36,20 : punch « donne », le filet s'amincit (souffle 36,44 → 36,80).

## Poses qui cadrent (vues)
- `TRANS_A` (27,55) ; `LOW_A` (30,4) ; `TR_A`/`TR_B` (32,4, 33,6) ; `PH_A` `{ tx 25, ty 49, tz 31, d 38, az −36, el 28, fov 36, shift −60 }` (34,9 : l'écran « 99 % » plein cadre) ; `XR_A`/`XR_B` (36,3, 36,75 : le chargeur aux rayons X ≈ 75 %).

## Couverture
Celle de l'acte 2 (18,45, l'éventail) reste la meilleure ; pas de plan à el ≥ 28 tout éclairé ici.

## À changer ailleurs
Rien d'obligatoire. (Facultatif, `index.html` : le contraste du menu des actes à 21,11 s, déjà noté par acte2.)

## Images lues : 26 / 26
v1 (8), v2 (8, essais de poses et de `flow`), v3 (8), v4 (2). Planches dans `.cache/planches/077/acte2b/`.

## Retouche du 15/12
- 30,1 → 31,8, barres vertes derrière le « 20 000 » → `flow` 0,4 → 0 (29,74 → 30,10) et `chop` 0 à 30,10, rendus sur la coupe de 31,84 (`flow` 0,4, `chop` 1). Vérifié 30,6, 30,9, 31,5 : le chiffre seul, le transfo calme dessous.
- 32 → 34, plinthe claire derrière « TON OREILLE » → `TR_A/B/C` le long du mur (az −72 → −66 → −61 au lieu de −34 → −17) ; sur la coupe : lumière sur le transistor (`fx 2, fy 24, fz 5,6, fs 5`), `room` 0,08 (`BENCHED` revient sur la coupe de 34,31). Vérifié 32,1, 32,9, 33,7, 34,25 : la bande sur le noir, les barres qui descendent.
- Couture inchangée (entrée `TRANS_A` 27,49, sortie `XR_B` 36,80). Images lues : 3 (d, e, h ; essais de poses g).
