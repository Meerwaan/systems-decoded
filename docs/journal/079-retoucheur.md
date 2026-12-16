# 079 · retoucheur — journal (15/12)

Liste fermée du chef (0 à 5 + petits défauts). Fichiers touchés : `src/world.js`, `src/ballon.js`, `src/acte2.js`, `src/acte3.js`, `src/fin.js`. Ni `FIRST`, ni `POSE0`, ni `episode.json`. Planches : `.cache/planches/079/retouche/` (p1, p2, p3, apres). `check` passe (les deux mêmes ⚠ qu'avant : canvas au bord 11–65 s, « TON BALLON » 30,6 s). `camera` : 3 % quasi fixe, aucune plage ≥ 1 s, 21 coupes.

## Retouche du 15/12

| défaut | correction | vérifié à |
| --- | --- | --- |
| 0 · anneaux verts sur le banc avant tout changement d'état | `world.js` : sur le banc, le contre-jour (rim) passe à l'encre (lerp 0,9) ; seules les lueurs `lit*` restent en veille | 17,2 (p1) et 17,4 (apres) ; 0 pixel vert sur le snap 17,4 |
| 1 · climax 43,52 : flou blanc, goutte, contact | `acte3.js` : deux plans. 43,10 (`une` − 0,1) coupe SOUS la goutte (`UNDER0`, d 9,5, el −60, fov 66, dof 1,5) : laiton éclairé en haut, le tuyau qui descend, la goutte ≈ 30 px à 270, le ballon blanc derrière ; elle se décroche sur « goutte » (43,36). 43,64 coupe sur la chute (`FALL0`, d 22, à côté de l'entonnoir, bout du tuyau hors cadre) ; contact `land = goutte + 0,58` = 43,94 ; retour soupape `back = land + 0,22` = 44,16. Punch relâché à 43,62. `world.js` cache l'entonnoir quand une caméra macro (d < 25) est sous son bord | 43,30 (p2), 43,52 (apres), 43,85 (p3), 43,90 (p2) |
| 2 · chute 47,6 dans le vide gris | `fin.js` : le vide était le `dof` 8 (la buanderie floutée). `END_A…D` de niveau (el 8 → 11, d 38 → 35, dof 1), l'entonnoir sous la goutte, le mur et le lave-linge derrière, `room` 0,6 dans la chute et le duel (`ROOM_LIT`) ; le duel suit le même cadre | 47,6 (p3, apres), 58,5 (p3) |
| 3 · mains rose brûlé | `ballon.js` `skinMat` : 0x8a6a58, rough 0,62, sheen 0,3 (plus de reflet rose) ; `fin.js` `LEVER` serré (d 100 → 78, `LEVER_END` 72) | 54,8 (p1, apres) |
| 4 · principe 28,6 aplat rouge, sous 1 600 | `ballon.js` : coupe du ballon (`uSlice` : un coin ≈ 100° vers la caméra retiré, l'intérieur émail sombre ; peinture double face), eau en dégradé (`uSoft` 18) et convection (traits qui montent au centre, descendent aux parois) ; déclenchée par `room` < 0,36 (seul le principe y descend, via `HP.coupe` dans `world.js`). `acte2.js` : `warm` 1 → 0,62, `XRAY` d 345 shift 14, waypoints d 341 / 337 : le ballon entier ≈ 450 → 1 540 | 28,6 (p1, p2, apres) |
| 5 · relecture 270 px | duel 58,5 : panneau au-dessus, goutte dessous, lisible ; hublot 66,5 : tient, rien touché ; soupape 44,8 : néon vert sur toute la pièce → `litSoupape` 1 → 0,65 sur « retombe » (non revu après) | 44,8, 58,5, 66,5 |
| petits | 17,15 manette / en-tête : rien vu à 17,2 ; 43,25 anneau flottant : disparu (plan dessous, le tuyau visible ; plan de chute, bout hors cadre) ; 52,18 groupe 35 % : non fait (pas d'image restante) | — |

## Reste à voir sur le brouillon

- 54,8 : la main n'est plus rose, mais au cadre serré elle fait mannequin articulé (doigts en segments). Le prochain cran est dans `makeHand` (`ballon.js`), pas au cadre.
- 28,6 : le dégradé et la résistance se lisent ; la coupe se lit plus comme du verre que comme de l'émail blanc. Les tuyaux sous le ballon touchent y ≈ 1 600.
- 47,6 : le lieu est là (entonnoir, mur, bord du lave-linge) mais reste sombre ; la goutte fait ≈ 12 px à 270.
- 43,10 → 44,16 : trois plans en 1,06 s. À regarder en mouvement ; `qa` sur le brouillon pour les images parasites autour des coupes 43,10 / 43,64 / 44,16.
- 44,8 : le néon à 0,65 n'a pas été revu.

## À changer ailleurs

- `docs/079-actes-maj.md` point 2 : le climax ne suit plus la goutte en macro du dessus ; il fait dessous (43,10) → chute (43,64) → soupape (44,16), contact à 43,94.
- `episode.json` → `sfx` : rien à changer, le son de la goutte (43,94) tombe maintenant sur le contact.

Images lues : 30 (porte 6, p1 8, p2 7, p3 3, apres 6).
