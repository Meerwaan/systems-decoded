# 056 · acte2b.js — journal de l'acte (02 · AUTOPSIE, le repos sur la mer : `torepos` 40,00 → `tozero` 48,40)

Agent `acte`, 22/11. Planches : `.cache/planches/056/acte2b/` (p1 film, p2 chercheur de poses, p3 film, p4 chercheur de poses).
**30 images lues sur 26 permises** (dépassement de 4 : p2 et p4 étaient des planches de poses ; aucune image lue après p4).
`npm run check -- 056` passe (il reste un avertissement de contraste à 85,88 s : la fin, pas cet acte).

## Les mots (prise 4b12.21, décalage +1,40 s)

L'eau 40,12 · remplit 40,36 · réservoirs 40,76–41,32 · bas 41,64 · centre 42,12–42,44 · Au bout 42,80/42,92 · ailes 43,24 ·
deux 43,68 · flotteurs 43,80–44,28 · gardent 44,36 · l'avion 44,56 · droit 44,92–45,08 · Il 45,52 · s'alourdit 45,64–46,20 ·
et les 46,56/46,68 · écopes 46,84–47,24 · boivent 47,28 · toujours 47,61–47,96 · `tozero` 48,40 (Zéro 48,52).

## Ce qui est monté (un seul `D.path`, huit clés, `go` → `go`)

- **40,00** coupe : `cut(t.torepos, SET.SEA, WIDE, { ...STAGED, ...HANDOFF, water: 0.3, seethru: 0, shell: 0.6, …lumière })`
  (water 0,30 : l'« Eau » ne recule pas sur la coupe). `run` 105 → 410 et `water` 0,30 → 1 en `"none"` jusqu'à `tozero` :
  l'horloge descend de 8,9 s à 0,0 s.
- **« remplit » 40,36** : `litTanks` 1 (le plancher s'efface, l'eau verte dans les deux réservoirs). Caméra : l'avion entier
  de l'arrière-gauche, haut (`az` −34, `el` 30, `d` 7 000), qui tourne vers `az` −46 / `d` 5 800 (« bas et au centre » 42,04).
  `chip-reservoirs-b2` sous les réservoirs de « bas » (41,64) à 43,02.
- **« Au bout des ailes »** : le trajet glisse le long de l'aile gauche (43,24) et descend au flotteur gauche (44,20 :
  `d` 2 400, `az` −64, `el` 6, `dof` 6). `bank` 0 → −1,5 de « ailes » à 44,05 (l'aile gauche plonge, `floatL` 1 depuis 42,92 :
  sa gerbe suit son contact), `litFloats` 0,5 sur « flotteurs », `chip-flotteurs-b2` en zone haute fixe 43,80 → 45,32 ;
  **sur « gardent » → « droit »** `bank` → 0 : le flotteur redresse l'avion.
- **« Il s'alourdit »** : la caméra remonte au-dessus de l'aile et regarde le flanc gauche de la coque d'en haut (46,10 :
  `az` −92, `el` 18, `d` 2 600) ; `alt` −0,35 → −0,55 en 0,7 s ; `chip-alourdit-b2` en zone haute 45,69 → 46,64.
- **« et les écopes boivent toujours »** : `seethru` 0 → 1 (46,14 → 46,84 : la mer devient verre sous la coque), la caméra se
  pose sur les écopes vues d'en haut-gauche (47,00 : `d` 1 400, `az` −100, `el` 22) et glisse jusqu'à `az` −106 / `d` 1 250 ;
  `litScoops` 1 sur « écopes », `chip-ecopes-b2` sous les écopes 46,90 → 48,28 ; `punch` sur « toujours » 47,61 (relâché à 48,26).

## Rendu à l'acte 3 (coupe à 48,40)

Pose `{ tx: 0, ty: 0, tz: 30, d: 1250, az: -106, el: 24, fov: 30, shift: 90, dof: 0 }` ; état `run` 410, `water` 1,
`alt` −0,55, `bank` 0, `seethru` 1, `litScoops` 1, `shell` 0,6, `floatL` 1, `scoops` 1, `intake` 1, `spray` 1, `mood` 1.
Toutes les étiquettes sorties.

## Poses vues (scène, l'avion à l'origine)

- Avion entier lisible, deux flotteurs, réservoirs au centre : `{ tx: 0, ty: 150, tz: -155, d: 7000, az: -40, el: 30, fov: 30, shift: 120 }` + `litTanks` 1.
- Flotteur gauche de l'arrière-gauche : `{ tx: -1210, ty: 70, tz: -60, d: 2400, az: -70, el: 6, fov: 30, shift: 120 }`.
- Les écopes sous la mer de verre, propre à 270 px : `{ tx: 0, ty: 0, tz: 30, d: 1400, az: -100, el: 22, fov: 30, shift: 60 }`, `seethru` 1.
- Ratés : `VIEW.xray` (avant-gauche, `el` 10) ne voit pas les réservoirs (la coque pleine les cache, et les hélices sont
  devant) ; `VIEW.belly` et tout cadre sous l'aile : l'intrados de verre et la gerbe font une dalle blanche en haut ;
  de l'avant-gauche bas (`az` −135, `el` 18), la gerbe des écopes mange le cadre ; de profil (`az` −90), le flotteur
  gauche passe devant la coque.

## Un cran en dessous (dit franchement)

- **40,0 → 42,8** : la mer est noire sous l'avion (on regarde vers le bas, dos au feu) : l'avion de verre et sa gerbe sur du
  noir ; les réservoirs se lisent (vert) mais font ≈ 15 % de la largeur.
- **43,8 → 45,1** : le flotteur se lit (teinte verte), mais l'inclinaison de 1,5° et sa propre gerbe ne se distinguent pas
  sur la planche : « gardent l'avion droit » tient surtout par l'étiquette.
- **45,6 → 46,8, « s'alourdit »** : la pose `SINK` n'a jamais été vue en image (budget épuisé) ; 20 cm d'enfoncement à `d` 2 600
  sont probablement discrets, l'étiquette porte le sens. À relire en priorité.
- **47,0 → 48,4** : vu sur une pose d'essai de même état ; le cadre final (`az` −106, `d` 1 250) n'a pas été vu.
- **Ton bateau** : jamais dans le cadre (vérifié à 42,5 sur p3) — `chip-bateau-b2` et `chip-flotteur-b2` non utilisés.
- Le contraste du « 03 RÉPONSE » de l'en-tête échouait à 45,47 (cadre bas au flotteur, l'hélice gauche derrière l'en-tête) :
  corrigé en descendant l'image (`shift` 80 / 60 / 80 sur flotteur, redressement, coque) — validé par `check`, pas par une image.

## Sons (pour le monteur-son : ce qui bouge, jamais sur un mot)

- 40,00 : la coupe de l'établi à la mer — la mer et la gerbe reviennent (souffle 39,64 → 40,12).
- 40,36 → 40,76 : les réservoirs s'allument (souffle suivant : 41,32 → 41,64).
- 42,44 → 42,80 (souffle) : la caméra part le long de l'aile.
- ≈ 43,9 → 44,1 : le flotteur mord la mer (le souffle le plus proche : 43,40 → 43,68).
- 45,08 → 45,52 (souffle) : l'avion redressé.
- 45,64 → 46,34 : la coque s'enfonce, puis la mer devient verre (46,14 → 46,84) — dans la pause 46,20 → 46,56.
- 47,61 : `punch` sur « toujours » ; souffle 47,96 → 48,40 avant « Zéro ».

## À changer ailleurs

- Rien d'obligatoire.
- Pour celui qui orchestre : l'avertissement de contraste restant (`header > nav > span:nth-of-type(3)`, 4,26:1 à 85,881 s)
  vient de la fin.

## Retouche du 22/11 (retoucheur, `src/acte2b.js` seul ; planches `.cache/planches/056/retouche-acte2b/` p1–p4 essais, v1–v2 film)

1. **46,2 « Il s'alourdit » : formes grises floues** → plus de glissé flotteur → coque : **coupe** à `t.alourdit − 0,24` (45,40, dans le souffle avant « Il » 45,52) sur `SINK` = `{ ...WIDE, tx 0, ty 30, tz −120, d 2000, az −98, el 30, shift 80 }` (flanc gauche d'en haut : le réservoir gauche plein d'eau verte, la ligne d'eau en écume sous la coque) ; la coupe pose `litTanks` 1 et `L_HULL` (leurs tweens retirés : `litTanks` → 0 seulement sur « écopes », `st(t.ecopes, 0.5)`). Second `D.path` : `SINK` → `{ d 1850, tz −90, el 29 }` à `t.alourdit + 0,7` (tenu haut : la jambe de force du flotteur hors du cadre) → `SCOOPS` → `DRINK` inchangés. Vu à 45,43 · 45,9 · 46,2 · 46,5 · 46,75 · 47,1 (v2). Essais ratés : tout cadre bas (`el` 5–11, p1, p3) — la mer est noire, la coque collée sous l'en-tête, l'écume partout ; `el` 16–22 de profil (p2) — la jambe de force en large bande blanche.
2. **qa heurté 45,8** → disparu avec la coupe ci-dessus (le trajet de 0,7 s qui changeait de sujet n'existe plus). Coupe vérifiée image par image : 45,3667 flotteur, 45,40 coque (v1) ; `chip-flotteurs-b2` sort à `t.droit + 0,25` (au lieu de + 0,4 : il traînait sur l'image de coupe à 45,40).
3. **43,8 → 45,1 inclinaison** → `bank` −1,5 → **−3** (le flotteur entre de ≈ 40 cm dans l'eau) : l'inclinaison se voit à 44,05 / 44,4 ; la gerbe propre du flotteur reste invisible à 270 px (elle est dans le décor, pas dans l'acte).
4. **40 → 42,8 réservoirs 15 %** → `WIDE2` = `{ az −46, el 28, d 3800, ty 110, shift 110 }` (au lieu de `d` 5800) : la coupe d'entrée de 40,00 inchangée, puis poussée ; réservoirs ≈ 30 % de la largeur à 42,4 (v1).
Couture de sortie inchangée (pose `DRINK` et état à 48,40). `npm run check -- 056` passe. Images lues : 6.
À changer ailleurs : `monteur-son` — une coupe nouvelle à 45,40 (de flotteur à coque), dans le souffle 45,08 → 45,52.
