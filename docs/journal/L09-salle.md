# L09 — journal de `salle.js` (23/12/2026)

## Ce qui est construit
- **Le trou, calé sur `police-trou.jpg`.** Photo résolue : objectif à 105 cm du mur, 3,2 cm à gauche et 5,2 cm au-dessus de l'axe, focale 753 px pour 1 200 (fov vertical 48,28° en 16:9). Contour du plâtre relevé sur la photo (`DECHIRE`), cratère de béton à galets, alésage rond et lisse Ø 84, mur de 84 cm, montant bleu nuit et son chant ocre, coulures, rayures, miettes jaunes aux mêmes places. Derrière : rayonnages de bois clair en perspective, boîtes, dossiers au sol, tubes au plafond. Ni barres tordues ni outil (la photo n'en montre pas) ; la forme jaune pixélisée de la photo n'est pas représentée.
- **≈ 2 070 petites portes** en groupes de cinq colonnes alignées entre des montants : serrure à deux trous, plaque illisible, revers et barre de serrure, vraie niche claire, un bac tiré sur trois. Portes voilées, angles de 15 à 120°.
- **La vague** : les portes, puis 280 bacs et 210 papiers qui sortent de leur case, tombent et se posent, et une poussière au passage. Tout est fonction pure de `vague`.
- **Ton coffre** : tôle brossée éclairée par la seule ouverture (la feuille coupe la lumière quand elle est presque fermée), écrin bordeaux, alliance, montre, enveloppe, deux photos sans visage. Porte n° 2417, charnière côté −z, comme `plan.js`. Les cases voisines restent fermées à `force` 0,9 : il se lit seul.
- **Quatre habits par uniformes** ; en plus Nice (panneau à la craie, cordon de soudure, eau, deux projecteurs sur pied), Anvers (deux boîtiers), Londres (brique, ampoule, armoire enfoncée).

## Les nombres : ce qui change ou se précise
- `nSoude` est lu aussi dans SALLE / NICE : le cordon court autour de la porte (0 → 1, pointe orange). À 0, le cordon est entier : pour partir de rien, poser 0,001.
- `sDebris` : gravats dès 0,01, puis part des bacs et papiers ; ils ne sont au sol que là où `vague` est passée. `vague` 0 + `sDebris` 0,2 : gravats seuls.
- `sTrou` : bascule à 0,5 (le même plâtre, sans trace). `sBeam` : rai, flaque au sol et son ombre ; seulement en Gelsenkirchen. `sEau` en cm (6 = une flaque sur tout le sol).
- `sPoste` : enfoncement de l'armoire de Londres (elle est là dès que l'habit est LONDRES).
- `sLampes` : 0,35 fait ressortir le trou ; 1 donne une salle claire.

## Le raccord avec la photo
- `trouPhoto`, bords projetés contre la photo recadrée au centre en 16:9 (repère 1 200 × 675) : bord avant, centre (581, 322) contre (582, 322), Ø 580 contre 574 × 600 ; bord du fond, centre (575, 312) contre (573, 307), Ø 342 contre 360 × 314. Centres à moins de 1 % du cadre ; diamètres à ± 2 % du cadre en largeur, mais 3 % (avant) et 4 % (fond) d'écart en hauteur : l'ouverture de la photo n'est pas ronde, la nôtre l'est. Calcul : `.cache/planches/L09/salle/projection.mjs`.
- Une mesure automatique par contraste (`calage.mjs`) donne plus d'écart : 11 px en hauteur sur le bord avant, 25 px en largeur sur celui du fond. Elle accroche les étagères sombres et le plâtre ; je me fie à la projection, à juger à l'œil au fondu.
- État : `etat({ habit: HABIT.GELSEN, sTrou: 1, sDebris: 1, vague: 1, sBeam: 0.25 })`. La photo doit être plein cadre, `pos: "50% 50%"`, `zoom: 1` ; point de sortie `entre: [0.478, 0.455]`. `piece()` la pose aujourd'hui en tirage plus petit que le cadre.

## À changer ailleurs
`world.js` → `VIEW`, à ajouter :
```js
trouPhoto: aim([HX + 1.84, HY - 1.05, HZ], [HX - 3.18, HY + 5.21, HZ + 105], { fov: 48.28, drift: 0 }),
trouPersonne: aim([-215, 108, -440], [-122, 114, -806], { fov: 50 }), // candidate D : par le trou, quelqu'un au fond
trouPorte: aim([20, 108, -640], [150, 124, -120], { fov: 50 }), // candidate F : la porte intacte, le trou à côté
nicePhrase: aim([190, 118, -480], [-150, 150, 230], { fov: 44 }),
poste: aim([300, 116, -330], [-40, 150, 190], { fov: 44 }),
```
`world.js` → `VIEW.trouArchives`, à remplacer (l'actuelle frôle un rayonnage à 8 cm) — calculée, PAS vue :
```js
trouArchives: aim([HX + 4, HY, HZ], [HX + 23, HY + 24, HZ - 290], { fov: 38 }),
```
`plan.js` → `SALLE` (pour que le contrat dise vrai ; `salle.js` a ses propres constantes) : `mur: 84`, `archives: { x: [-420, 20], z: [-1820, -724] }`.

## Vu / pas vu (30 images lues, budget épuisé)
- Vus et tenus : A, F, `salle` à `vague` 0,5, `trouPhoto` (avant le dernier réglage de teinte), D et Nice (avant le dernier réglage de lumière).
- **Pas revus après correction** : le creux de l'armoire de Londres (son relief était inversé, corrigé par le calcul), le reflet des plafonniers au sol, la lumière de Nice et de Londres, le mur des archives côté D.
- **Jamais vus** : l'habit Anvers (mesuré : 0,3 % brûlé, 99 % éclairé, peut-être plat), `rangee`, `tonDehors` avec les voisines fermées, `trouDedans` avec le nouveau rai, les candidates B, C, E, `sGens` 2 et 3.
- Nice est le lieu le plus sombre : 29 % de l'image au-dessus de 70/255.
- Le cordon de soudure est posé sur la porte bouchon : à recaler si le dos ou le dormant de `porte.js` change (`cw`, `cy0`, `cy1`, `zc`).
- Triangles : ≈ 330 000 estimés à la main, tout visible ; pas mesurés.

## Planches
`.cache/planches/L09/salle/premiere-image.png` : les six candidates, éclairé A 58 %, B 71, C 73, D 80, E 70, F 68 (image entière). `tirer.sh eN pN largeur colonnes` retire une planche et la mesure.
