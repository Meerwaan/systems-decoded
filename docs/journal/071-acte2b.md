# 071 · acte2b.js — journal (principe et repos, 29,85 → 46,03)

09/12. Lu : recette-agents, recette-actes, regles-image, standard-064, 071-actes (haut + acte2/acte2b/acte3), 071-actes-maj, world.js, main.js (grep), index.html (étiquettes), API direct/blocks, journaux controle / bouilloire / habillage / état. Planches dans `.cache/planches/071/acte2b/` (p1 → p4).

## Ce qui est monté
- **29,85** coupe invisible sur `VIEW.heart` avec l'état complet que laisse acte2 (`BENCHED` + explode 1, inside 1, litDisc 1, jet 1).
- **principe** : `D.path` heart → coupe ×8 (d 72, az −30) → orbite vers le profil (az −22 → −3, d 72 → 67, shift −10/−20 : la coupe sous les chiffres). `section` 0 → 1 (29,91 → 30,96), `litDisc` → 0 ; `punch` sur « bilame » ; `warm` 0 → 0,85 de « gonflent » à « chaleur »+0,3, puis → 1 jusqu'au claquement ; `disc` 0 → 1 en 0,06 s à `flip` −0,12 + `jolt` 0,3.
- **Chiffres géants** : « 2 MÉTAUX » (Collés, ink, posé d'un coup) de `deux` −0,15 à `cent` −0,75 ; « < 100 DEGRÉS » (Il se retourne, veille, compte de 20) de `cent` −0,15 à `repos` −0,15. Seuls dans la zone haute, la coupe dessous (y ≈ 880–1320).
- **repos** : coupe `repos` −0,12 dans la cuisine **reculée** (`room` 0,3, `sun` 0,4 : sur la cuisine au soleil, le verre de la poignée et le conduit ne se lisaient pas), `see` 0,5, `inside` 1, `jet` 0,15, `boil` 0,3 ; pose `{ tx 11.5, ty 13.5, d 54, az 12, el 8, shift 0 }`, orbite lente ; `chip-froid` ; sur « bout » `boil` 1 ; le jet descend (`jet` → 1) et la caméra le suit jusqu'au disque (d 32 → 28) ; `chip-jet`.
- **« Sauf qu'aujourd'hui »** : coupe `sauf` −0,12 au présent (`STAGED`, couvercle entrouvert 0,12, eau 0,2, bouilloire pleine), pose `VIEW.lid` d 82 az −30 el 9 shift −40 → az −41 d 70 ; `lost` 0 → 1 sur « sort » (le panache rouge sort de la fente) ; `chip-perdu` (620, 470) ; `punch` sur « couvercle ».
- **#hud-shade** : `scaleY` 1,32 (origine en haut) de la coupe du repos à `tozero`, remis à 1 sur la coupe de l'acte 3. Le ✗ de contraste de la nav à 43,85 a disparu de `check`.

## Rendu à l'acte 3 (46,03)
`VIEW.lid` à d 70, az −41, el 11, shift −20 ; `STAGED`, mood 1, lid 0,12, lost 1, steam 0,9, water 0,2, boil 1, rocker 1, see 0, inside 0, jet 0. acte3 coupe.

## Un cran en dessous
- **Repos 37,4 → 41,5** : le conduit translucide et le filet de vapeur à `jet` 0,15 se devinent à peine ; le cadre est dominé par le contour de verre de la poignée et le contrôleur en bas. Le jet (42,1 →) se lit, lui, très bien. Piste : un `jet` 0,25–0,3 visible dans le tube, ou un cadre plus serré sur le haut du conduit puis descente.
- **30,1 → 30,7** : la coupe ×8 qui grandit déborde du cadre pendant ≈ 0,5 s (caméra encore proche) ; transition, pas un plan.
- `check` info : à 35,43 le kicker « IL SE RETOURNE » touche le chiffre pendant son grossissement (1,14 → 1, propre au kit).
- Planche 4 tirée avant la dernière retouche de `chip-perdu` (560 → 620 px) : non revue.

## Sons (pour le monteur-son)
- 29,9–30,9 la coupe ×8 grandit (souffle doux) · 36,88 **le disque claque** (071-clac / 071-disque, dans le souffle après « coup ») · 37,38 coupe vers la cuisine · ≈ 41,4 l'eau bout (071-ebullition, fx) · 41,9–42,9 le jet descend le conduit (swish léger) · 43,28 coupe au présent · 44,73 la vapeur perdue sort par la fente (071-vapeur-couvercle, **fx**, jamais sous un mot).

## À changer ailleurs
- Rien d'obligatoire. Les ✗ de contraste restants (4,87 · 24,36 · 82,83 s) sont ceux des autres actes.

## Couverture (proposée, non tirée)
Repère `repos:jet+0.7` ; pose `{ tx: 10.5, ty: 8, tz: 0, d: 42, az: 30, el: 30, fov: 34, shift: 60 }` ; état `{ room: 0.3, sun: 0.4, see: 0.5, inside: 1, boil: 1, jet: 1, warm: 0.9, rocker: 1 }` (le jet vert sur le disque, la cuve qui bout).

## Images lues
32 (4 planches de 8) : budget de 26 dépassé de 6.

## Retouche du 09/12 (retoucheur, film entier)
- **Heurté 30,0 (15,6) à la couture** → la couture (29,85, `VIEW.heart` et son état) est intacte ; le cœur tient (d × 0,97) pendant que la coupe ×8 sort du disque, puis coupe à `claque` − 0,12 (30,15) sur `SEC0` (`d 74, az −32, el 8, shift 40`) et la même orbite lente. Vérifié à 30,05 et 30,20 (`retouche/v2.jpg`).
- **39,5 : la poignée de verre domine, contrôleur petit** → `REP` `{ tx 10,6, ty 8, d 36, az 12, el 9, shift 40 }` puis d 35 sur `chauffe` et `bout` (au lieu de d 54 → 48 sur ty 13,5). Vérifié à 39,5 : le contrôleur et le disque froid au centre, le conduit qui y descend.
- Reste : à 30,2 la coupe ×8 est encore petite près du contrôleur (elle grandit dans le cadre jusqu'à 31,0).
