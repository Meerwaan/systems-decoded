# 067 — personnages.js (les deux personnages)

Passe qualité après le brouillon (« un cran sous le 064 ») : le conducteur se lisait comme un mannequin de bois à capsules (1,7 ; 17 ; 44,8 ; 46,5 ; 47,3 s), son pied droit comme un ballon (59,8) ; l'enfant comme un jouet (tête énorme, trou noir sous la capuche, mains en boules noires, bottes géantes : 49,5 ; 60,5).

## Ce qui est fait

- `src/personnages.js` (neuf) :
  - `makeDriver({ seat, foot, wheel, tilt, rim })` → `{ group, head, mats }` : un adulte sculpté dans le repère de la voiture (veste ardoise sur un buste en tour aplati, fermeture, col, V de chemise ; bassin enfoncé dans l'assise ; cuisses et jambes de pantalon en membres doux à plis ; chaussures de cuir à semelle claire, pied droit à plat à 12 cm derrière la pédale ; bras en IK à deux os, coudes bas et dehors ; mains fermées sur la jante : paume, quatre doigts enroulés autour du tube, pouce par-dessus ; cou, tête sculptée — crâne plus plein derrière, mâchoire, nez, arcade, sans yeux —, oreilles, cheveux courts en calotte inclinée). Matières `solid` mates, `finish` coupé.
  - `makeChild({ coat, stride })` → `{ kid, mats, pose }` : même squelette et même `pose` que l'ancien `makeKid` (la phase suit la distance), proportions d'un enfant de 7 ans (tête 14 × 20 cm, capuche 18 × 23, épaules 30 cm), ciré `signal` × 0,86 verni (une peinture), capuche relevée sur un vrai visage d'enfant (joues, petit nez, pas d'yeux) en retrait, doublure rouge sombre à l'intérieur au lieu du trou noir, frange sous la visière, mains de chair (paume, quatre doigts repliés, pouce), pantalon gris moyen, bottes de caoutchouc à sa taille, semelle claire.
- `voiture.js` : le bloc « YOU » remplacé par `makeDriver` (import `makeFigure` → `makeDriver`, la ligne `you.body.uniforms…` retirée ; `you.group.visible` et `fadeMats(youMats, dr)` gardés).
- `rue.js` : `makeKid()` délègue à `makeChild` puis `keep()` chaque matière (contrat `{ kid, mats, pose }` inchangé).

## Planches

- `apres-1.jpg` (8 × 270 : 1,7 ; 17 ; 46,5 ; 59,8 ; 49,5 ; 60,5 ; 47,3 ; 44,8) : les deux se lisent comme des personnes. Conducteur trop sombre sur l'intérieur brun → veste 0x8b9198, pantalon 0x4a4e55 ; pantalon de l'enfant 0x5d636b.
- `gros-1.jpg` (4 × 540) : mains fermées sur la jante lisibles, chaussure au lieu du ballon (59,8), enfant aux bonnes proportions ; son visage trop clair et uniforme (œuf de mannequin) → matière à part `faceSkin` 0x9f7b66, plus sombre que les mains (l'ombre de la capuche). Chaussure abaissée (H 8,8, pointe plus basse).
- `gros-2.jpg` (4 × 540 : 1,7 ; 46,5 ; 49,5 ; 59,8) et `apres-2.jpg` (4 × 270 : 17 ; 44,8 ; 55 ; 60,5) : tenu ; sous `seen` (55) l'enfant reste une silhouette plate claire.
- `rue.js` : `warp`, `ss` et l'import `mergeVertices`, qui ne servaient qu'à l'ancien enfant, retirés. `npm run check -- 067` passe (les deux ✗ de contraste sont dans l'en-tête, pas à moi).

## Ce qui n'est pas encore au niveau

- Le visage de l'enfant reste un ovale lisse (voulu : pas de traits) ; de face, en gros plan, il peut faire « mannequin ». Le soleil à 6° ne fait pas d'ombre de visière : l'ombre est peinte dans la matière.
- La chaussure du conducteur est propre mais simple (pas de laçage) ; en très gros plan à 59,8 elle reste un peu « galet ».
- Le conducteur n'existe que sous `xray` (`dr = driver × smooth(0.05, 0.6, xray)` dans voiture.js) : derrière le pare-brise peint, la place est vide. Pas changé (hors de ma consigne).

## Poses

Celles du film suffisent (1,7 ; 46,5 ; 59,8 pour le conducteur ; 49,5 ; 60,5 pour l'enfant).

## À changer ailleurs

Rien d'obligatoire. Option : montrer le conducteur derrière le pare-brise peint (voiture.js, update) — `const dr = clamp01(S.driver) * Math.max(0.35, smooth(0.05, 0.6, x));` — à juger sur planche (le vitrage reflète la rue).
