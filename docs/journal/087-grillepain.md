# 087 · `grillepain.js` — journal (23/12/2026)

## Fait
- **Coque** : contour en plan monté sur un profil (flanc à peine bombé, longue épaule, dessus plat), émail crème verni, face du levier moulée à part, jonc et plaque de dessus chromés, deux bouches à lèvre, fente du levier, bouton cannelé, socle et pieds noirs. Bouche de fente plus étroite (4,3 cm) que la chambre.
- **Entrailles**, d'après les photos iFixit : cadre en tôle zinguée (deux flasques, brides, ajours, rivets), carte **à plat** sous le mécanisme (debout, les bras du chariot la traversaient : `CARD` n'est plus lu), chariot presque blanc à collier, étrier sombre en C **ouvert vers la caméra**, doigt blanc, vraies spires de cuivre, ressort à section de fil constante, lame du haut qui fléchit, ruban sur mica encoché, grilles évasées, tiroir et 230 miettes, deux câbles gainés qui restent branchés dans l'éclaté.
- **Nombres** : `levier`, `chariot`, `contact`, `aimant` (impulsions vertes dans les spires, il faut `time`), `fils` (gris → rouge sombre → orange, plus vif au milieu), `courant` (tête de lumière dans les deux câbles), `dore`, `arc`, `explode`, `coupe`, `xray`, `hi…` (la pièce monte, les autres baissent de moitié). Une lampe douce s'ajoute avec `coupe` ou `explode` (intensité seule).
- `parts.bouton` : le bouton noir seul, à masquer dans `second.js` (`E.parts.bouton.visible = false`).

## Raté puis corrigé
- Face du levier devant le levier et l'aimant : elle monte maintenant avec la coque.
- Trait trop fort de loin (effet fil de fer) : les arêtes baissent de 60 % avec `explode`.
- Mica en camouflage, laiton orange, éclat blanc au bout des lames : textures et rugosité reprises.
- Aimant caché par le bouton du levier entre az 60 et 75 : le filmer à az ≈ 88.
- Dans la fente avant, la tranche cache les fils : on regarde par la fente **arrière**, vide, la tranche au premier plan.

## À changer ailleurs
`plan.js` (mon fichier porte déjà ces courses dans `COURSE` et `GROWN` ; les délais ne changent pas) :
```js
  coque: { d: [0, 18, 0], delay: 0 },
  facade: { d: [9, 18, 0], delay: 0.07 },
  levier: { d: [13, 0, 0], delay: 0.15 },
  chariot: { d: [8.5, 0, 0], delay: 0.22 },
  ressort: { d: [3.5, 0, 0], delay: 0.29 },
  aimant: { d: [8, 0, -7], delay: 0.36 },
  contacts: { d: [9, 0, 8], delay: 0.43 },
  carte: { d: [1.5, 0, 0], delay: 0.46 },
  mica: { d: [0, 0, 8], delay: 0.5 },
  grilles: { d: [0, 0, 4], delay: 0.56 },
  tiroir: { d: [-9, 0, 0], delay: 0.62 },
export const GROW = 1.6;
```
`world.js`, `VIEW` (vus sur planche, sauf mention) :
```js
  slot: { ...P, ...CLOSE, tx: -1.5, ty: 15, tz: -3, d: 38, az: 28, el: 57, fov: 38, shift: 60 }, // vue avec dof 0
  whole: { ...P, tx: 1.5, ty: 10.5, tz: 0, d: 94, az: 50, el: 12, fov: 34, shift: 90 },
  exploded: { ...P, tx: 5, ty: 13, tz: -2, d: 132, az: 43, el: 20, fov: 34, shift: 50 },
  aimant: { ...P, ...CLOSE, tx: 18.2, ty: 5, tz: -11.5, d: 28, az: 56, el: 16, fov: 32, shift: 110 },
  contacts: { ...P, ...CLOSE, tx: 19.2, ty: 5.2, tz: 11, d: 28, az: 68, el: 14, fov: 32, shift: 110 },
  dial: { ...P, ...CLOSE, tx: 14, ty: 7.2, tz: 3.6, d: 30, az: 60, el: 8, fov: 32, shift: 90 }, // appareil refermé : explode 0
  aimantMonte: { ...P, tx: 10, ty: 5.6, tz: -3.4, d: 27, az: 88, el: 15, fov: 34, shift: 110 }, // nouvelle : l'aimant monté, coupe 1
```
`VIEW.climax` et `VIEW.meca` : inchangées. Ressort dans l'éclaté : `tx 15.5, ty 8, tz 0, d 46, az 52, el 12, fov 32, shift 110`. Appareil en verre (14,2) : `tx 1, ty 11, tz 0, d 88, az 36, el 8, shift 90`.

Actes :
- `acte1.js`, plan 2 : garder `el` ≥ 55 et `az` entre 10 et 35, sinon la tranche cache les fils (les `az 54 / el 50` et `az 45 / el 54` actuels sont à refaire).
- `acte2.js` : la caméra met 0,85 s de `whole` à `exploded` (`smoothstep`), pas 1,0 ; les poses intermédiaires (`tx 17`, `tx 14`, `tx 18.5`) sont à recaler sur les courses ci-dessus.
- `acte2b.js`, plan 1 (la bobine) : `explode: 1` → `explode: 0, coupe: 1`, depuis `VIEW.aimantMonte`. Dans l'éclaté, la plaque est loin de l'aimant : elle ne peut pas s'y coller.
- `acte2b.js`, plan 2 (le bouton) : `explode: 1` → `explode: 0`.
- `acte3.js`, « L'aimant lâche » (36,8) : passer par `VIEW.aimantMonte`.

## Points faibles
- 17,4 : l'étrier, le collier et le ressort restent serrés à droite ; les plans suivants les détaillent.
- À `explode` 0,01, la coque a déjà monté de 1,5 cm (courbe `explodeOf`) : pas « la même image » qu'à 0.
- `check` passe, mais le contraste des actes 01 et 03 de l'en-tête est sous le seuil à 17,63 s (3,3 à 3,9 pour 4,5) : la coque crème passe derrière. Renforcer `#hud-shade` pendant l'éclaté, ou baisser le cadre.
- 31,4 : le pain doré ne se voit pas dans la planche v6 alors que le chariot est en haut (`thin`, côté `tranche.js`) : à revoir une fois ce fichier fini.
- Non vus sur planche : 18,3, 25,2 et 47,3 dans leurs vraies poses, le tiroir de près. La couleur des câbles sous `courant` a été foncée après la dernière planche (elle tirait sur le rose).

## Planches
`.cache/planches/087/grillepain/` v1 (8), v2 (4), v3 (8, l'ouverture), v4 (8), v5 (8), v6 (4) : 40 vignettes, plus trois planches de référence. Au-dessus des 30 prévues.
