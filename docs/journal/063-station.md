# 063 · station.js — journal

## 01/12 — premier jet écrit
- Boutique de verre (une coque, ordre 20) : pilier de pierre autour du trou du distributeur (x ±120), vitrines de part et d'autre (socle, montants tous les ≈ 170 cm, imposte, bandeau d'enseigne VIDE), portes coulissantes fermées (x −500 → −300).
- Dedans (coque ordre 14) : gondoles, frigos du fond, corps du comptoir. Dessus du comptoir PLEIN, sombre et mat (0x17191b), caisse pleine sombre (tiroir, écran éteint tourné vers le caissier), plateau de monnaie.
- Sols : grilles seules (trottoir 60 cm, aire 120 cm, boutique 60 cm), bordure en verre + traits.
- Auvent (dalle, 4 poteaux sur les îlots, 4 rampes ink + flaque), 2 îlots × 2 pompes (pistolets + flexibles en traits), totem vide, route (bords, axe en double tiret), lampadaires tous les 25 m (tête, halo, flaque).
- Fumée : ≈ 88 bouffées (idiome de 061/panache.js) ; côté +x le gros du nuage, côté −x tenu loin ou haut (les cassettes se voient à travers le mur juste à gauche de la façade), au-dessus de la capuche sous le toit. Ventre signal (lit `flash` s'il est passé, sinon une lueur tirée de `smoke`), dessus sombre. `settle` : chaque bouffée tombe à sa place sur le trottoir, aplatie, plus mince.
- Mains de verre modélisées (paume découpée, trois phalanges, pouce, avant-bras effilé) ; la tienne paume en l'air, doigts vers le caissier ; celle du caissier arrive (give 0 → 0,7), bascule (0,66 → 0,84) et verse trois pièces dans ta paume (0,78 → 0,96).
- Ligne `trace` : tracé veille paume → coffre (dos, z −110), segment chaud de 26 pas derrière la tête, halo de tête, lueur au coffre à 1.
- Jour : lampes et rampes éteintes, verre +35 %, trois clients de verre dans les rayons.

## À changer ailleurs
- `world.js` l. 211 : passer le flash à la station (la fumée et le trottoir prennent sa lumière) —
  `station.update({ shell: S.shell, day: S.day, smoke: S.smoke, settle: S.settle, palm: S.palm, give: S.give, trace: S.trace, flash: S.flash }, time, px);`

## 01/12 — planches p1 à p4 (32 vignettes lues : budget dépassé de 2, plus aucune image après p4)
- p1 : la fumée haute côté −x s'allumait dans la zone haute → l'éclairage du ventre tombe avec la hauteur (120 → 250 cm) ET avec la place dans le cadre (rien d'éclairé au-dessus de y ≈ 790 px, quel que soit le plan). Rampes de l'auvent vues d'en dessous = barre blanche dans l'en-tête → rampes plus fines (6 cm), glow 1,2 ; halos des lampadaires effacés quand l'objectif s'en approche (`uNear` 400).
- p1-p2 : marbrures orangées sur le comptoir = `finish` → `topM.userData.finish = false` (fond mat).
- p4 : CASHIER est à 1,6 m de ta paume (aucun bras ne l'atteint par-dessus un comptoir de 1,1 m) : la main du caissier part sur la même ligne à 85 cm au plus de ta paume ; `A.cashier` est mis là (START), pas à `CASHIER`. Avant-bras du caissier raccourci (24 cm), bascule 0,32 rad.
- Mesuré sans lire d'image (script `litShare` sur les images de `look`, sans zones ni texte) : **A 58 % éclairé** (la façade et son flash font l'essentiel ; ma fumée y ajoute peu), **C 26 %** (61 % et 41 % sur la planche avec le titre, qui compte dans la bande).

## Poses
- Accroche A (POSE0) telle quelle : 58 %, cassettes à gauche à travers le mur, fumée signal à droite de la façade, rien d'éclairé dans la zone haute.
- VIEW.empty, vu sur p4 (l'auvent au milieu, plus de barre blanche, la nappe rouge au pied de la boutique quand `settle` 1) :
  `empty: { ...P, tx: 0, ty: 380, tz: 600, d: 2800, az: -26, el: 3, fov: 36, shift: 0 },`
- VIEW.wide tel quel : se lit (boutique, auvent, pompes, fumée).
- VIEW.palm tel quel : la paume et le billet se lisent ; la main remplit le cadre.
- VIEW.till : l'ancienne pose met ta paume au bord bas. Proposée (NON vérifiée après le déplacement de START, à tirer par l'acte) :
  `till: { ...P, tx: -440, ty: 114, tz: -368, d: 150, az: -30, el: 32, fov: 32, shift: 0 },`
- La ligne `trace` : `{ tx: -260, ty: 110, tz: -230, d: 420, az: -34, el: 34, fov: 34 }` la montre bien à 0,5 (la paume sort à gauche) ; pour la voir partir de la paume ET arriver au coffre, reculer (d ≈ 600, tz −200) — non vérifié.

## Pas encore au niveau
- Les mains : lisibles, mais phalanges en capsules séparées ; l'avant-bras du caissier, vu dans l'axe, peut faire « bâton ».
- Dans A, la bordure du trottoir est DERRIÈRE la caméra (z 300, caméra à z 272) : ce qui file, ce sont les joints du trottoir et le pied du mur, pas la bordure.
- Le jour : verre +35 %, lampes éteintes, trois clients de verre ; le « bleu-gris » n'est pas à moi (fond, `gel` du plateau).
- `check` : contraste de l'en-tête en défaut à 46,95 s (coupe sur POSE0, « explose ») — probablement le flash de la façade, à vérifier.

## À changer ailleurs (complété)
- `plan.js` (facultatif, le code s'en passe) : `export const CASHIER = [-418, 116, -404]; // the cashier's hand, over the counter, 85 cm from your palm`
- `world.js` VIEW.empty et VIEW.till : les lignes ci-dessus.
