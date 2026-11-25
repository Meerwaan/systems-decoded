# 057 · acte2b.js — journal

33,01 (`toprincipe`) → 48,07 (`tozero`) : le principe sur l'établi, puis la cuve au repos dans la cuisine, puis les boulons derrière.

## Lu
recette-agents, recette-actes, regles-image, `057-actes.md` (haut + § acte2b + coutures), `057-actes-maj.md`, `world.js`, `main.js` (en-tête : `rpm`, `kgOf`), `index.html` (étiquettes), API `direct.js` (`path`, `cut`, `chip`, `punch`, `times`), `ref.mjs` (repères `beat:mot`), `blocks.js` (`benchCut`), journaux `057-model`, `057-acte1` (couture : walk 10), `057-acte2` (couture), `model.js` (en-tête, ancres, `update` : sway, shove, drum).

## Monté
- **33,01 coupe → établi**, `FACE` (`{ tx 0, ty 29, tz 0, d 360, az −14, el 7, fov 30, shift 110, side 140 }`), état `{ ...BENCHED, skin 0, clump 1, drum 0, pull 0, rpm 0, litWeights 1, litTub 0.2, litDrum 0.15 }` : cuve de verre à gauche, la boule rouge au fond du tambour arrêté, béton allumé ; `chip-beton-c` sur « béton ».
- Une seule caméra `D.path` de la coupe à 41,08 : FACE → (« seconde ») d 330 az −4 → `WEIGHT` (« 500 ») `{ tx −17, ty 24, tz 8, d 600, az 16, el 8, shift 230 }` → `COMPARE` (« Plus » + 0,34) `{ tx 46, ty 28, d 600, az −14, el 10, shift 200 }` → d × 0,97, az −11.
- « À 23 tours par seconde » : `rpm` 0 → 1 400 (« À » → « seconde », en-tête 0 → 1 400 tr/min / 500 kg) ; `drum` 0 → −0,25 (le bas → la paroi GAUCHE, toujours visible) jusqu'à « 500 » ; `chip-23-c`.
- « un kilo de linge mal placé tire comme 500 kilos » : `chip-1kg-c` au-dessus de la boule ; `pull` 0 → 1 sur « tire » ; le poids tombe, impact sur « 500 » (`weight` 0 → 1 en 0,35 s, linéaire : l'impact du modèle est à 0,78) ; punch « 500 » ; `chip-500-c` au-dessus du poids. La caméra passe à droite (az +16) : de la gauche (az −18), la boule sur la paroi gauche est cachée par la lèvre (planche p1).
- « Plus la cuve est lourde… moins ce coup la bouge » : la flèche rentre (`pull` → 0) pendant que la boule passe par le haut (sinon elle balaie l'en-tête, p3) ; `drum` −0,25 → −0,64 (en haut à droite) ; `twin` 0 → 1 ; `chip-sans-c`, `chip-avec-c` sous les cuves ; sur « coup » `pull` → 0,75 (flèches en haut à droite, au-dessus de la jumelle, jamais dedans) et `shove` 0 → 1 en 0,8 s ; punch « bouge » (relâché à 41,07) ; `rpm` → 0 de « bouge » + 0,12 à 41,08 (≥ 0,4 s).
- **41,10 coupe → cuisine**, `REST` (`VIEW.rest`, tz + 10), état `{ ...STAGED, you 0, open 0, walk 10, knock 0, sway 0.5, rpm 0, drum 0, clump 0, bolt 1, caps 0, cab 0.6, litWeights 0.35, litSprings 0, litBolts 0, soak 0, mood 0 }`. `D.path` lent : az −40 → −46 (« ressorts », ty 52) → −50 (« amortisseurs », ty 38) → −54.
- « Ta cuve n'est pas fixée » : `chip-cuve-c`, `sway` 0,5 → 0,8 sur « fixée ». « elle pend à des ressorts » : `litSprings` 1, `chip-ressorts-c` (A.springL). « freinée par des amortisseurs » : `soak` 0 → 1 (les têtes veille meurent dans les jambes) et `sway` → 0,3 ; `chip-amortisseurs-c` (A.damperL). « Elle peut bouger » : `sway` → 1,1, `chip-libre-c` (les deux autres sortent).
- **Coupe derrière** (« Mais » − 0,12), `REAR` (`VIEW.rear`, tz + 10, CLOSE), `{ bolt 0.5, litBolts 0.7, litTub 0.3, litSprings 0.4, soak 0, sway 1 }` ; poussée à d × 0,88, az +5. Sur « plus » : `bolt` → 0 en 0,2 s (ils claquent), `sway` → 0 net, `litBolts` 1, `mood` 1 ; punch « plus » (relâché à 48,04) ; `chip-bloquee-c` de « ne » à 47,93.

## Couture rendue à l'acte 3
Scène, pose `{ ...VIEW.rear, tz: −16, d: 211, az: −117, el: 9 }` (dof 8) ; état `bolt 0`, `sway 0`, `litBolts 1`, `litSprings 0`, `litTub 0.3`, `soak 0`, `rpm 0`, `walk 10`, `cab 0.6`, `mood 1`.

## Planches (`.cache/planches/057/acte2b/`, 30 images)
- p1 (8) : établi. `chip-23` et `chip-1kg` coupés au bord droit (les étiquettes sont larges : ≈ 470 à 690 px) ; boule invisible sur la paroi gauche ; poids + cuve trop serrés (cuve coupée à droite) ; ma flèche entrait dans la jumelle.
- p2 (8) : repos et arrière lus ; trois étiquettes à la fois à « Elle peut bouger » → les deux premières sortent avant.
- p3 (8) : boule visible partout ; flèche qui balaie l'en-tête quand la boule passe en haut → rentrée pendant le balayage ; jumelle qui sort du cadre au coup → cadre élargi.
- p4 (6) : 500, panoramique, coup, coupe repos, libre, coupe arrière : tout se lit.

## Un cran en dessous (dit franchement)
- **Le poids de 500 kg** est une silhouette sombre bordée de traits sur la grille (hors du halo : `fx`/`fs` ne déplacent pas le halo de l'établi) ; la forme se reconnaît à 270 px, mais c'est sombre sur sombre (37,72).
- `chip-500-c` chevauche le coin du dessus de la dalle (37,72 → 38,36) ; `chip-23-c` (34,24 → 35,58) est posé sur le haut gauche de la cuve (la colonne libre est plus étroite que l'étiquette) : lisibles, pas élégants.
- `chip-bloquee-c` ne vit que ≈ 0,5 s (de « ne » à 47,93 : la coupe de l'acte 3 est à 48,07).
- Au repos (`bolt` 1), deux petits points rouges (les boulons tombés derrière) se voient sous la machine à travers le verre.
- Le balancement (`sway` 1,1 = 2,9 cm) n'est pas vérifiable sur des images fixes : à regarder sur le brouillon (« Elle peut bouger », 45,1).

## Sons (pour le monteur-son ; rien posé)
- 33,01 coupe vers l'établi.
- 34,12 → 35,00 le tambour monte à 1 400 tr/min (une montée, à placer dans le souffle après « seconde », 35,40 → 35,68).
- 37,16 la flèche jaillit (« tire ») ; 37,72 le poids se pose → impact dans le souffle après « kilos » (38,28).
- 38,3 → 39,1 la caméra file vers la jumelle (swish) ; 38,4 la jumelle apparaît.
- 40,24 → 40,64 le coup : la jumelle projetée, la nôtre presque immobile → choc dans le souffle après « bouge » (40,76 → 41,10) ; 40,64 → 41,08 le tambour ralentit.
- 41,10 coupe vers la cuisine ; 43,06 les ressorts s'allument (clic) ; 43,6 → 44,6 le balancement meurt dans les amortisseurs.
- ≈ 46,0 coupe derrière ; 47,58 → 47,78 les trois boulons claquent → clac métallique dans le souffle après « plus » (47,72 → 48,07).

## À changer ailleurs
1. `episodes/057-machine-a-laver/index.html`, après `<div id="chip-bloquee" …>` (ligne 73), ajouter :
```html
      <div id="chip-beton-c" class="chip chip--live"><span>Contrepoids</span><b>Béton</b></div>
      <div id="chip-23-c" class="chip chip--live"><span>Vingt-trois tours</span><b>Par seconde</b></div>
      <div id="chip-1kg-c" class="chip chip--live"><span>Mal placé</span><b>Un kilo de linge</b></div>
      <div id="chip-500-c" class="chip chip--live"><span>Il tire comme</span><b>Cinq cents kilos</b></div>
      <div id="chip-sans-c" class="chip chip--live"><b>Sans béton</b></div>
      <div id="chip-avec-c" class="chip chip--live"><b>Avec béton</b></div>
      <div id="chip-cuve-c" class="chip chip--live"><span>Pas fixée</span><b>Cuve</b></div>
      <div id="chip-ressorts-c" class="chip chip--live"><b>Ressorts</b></div>
      <div id="chip-amortisseurs-c" class="chip chip--live"><b>Amortisseurs</b></div>
      <div id="chip-libre-c" class="chip chip--live"><span>Ta cuve</span><b>Peut bouger</b></div>
      <div id="chip-bloquee-c" class="chip chip--live"><span>Ce soir</span><b>Bloquée</b></div>
```
   et dans les règles de couleur : ajouter `#chip-beton-c, #chip-avec-c, #chip-ressorts-c, #chip-amortisseurs-c, #chip-libre-c` à la règle veille (ligne 19-20), `#chip-23-c, #chip-cuve-c` à la règle ink (ligne 21). En attendant, `acte2b.js` les crée au chargement s'ils manquent (`ensureChips`, même résultat à chaque rendu) ; ensuite `ensureChips` ne fait plus rien et peut être retiré.
2. Le poids de 500 kg (`model.js`, `w500`) : une matière un cran plus claire (fonte gris moyen, `metal` ≤ 0,45) le sortirait du sombre sur sombre — au décor de trancher.

## Contrôle
`npm run check -- 057` : passe (0 erreur ; avertissements : bruit des shaders Direct3D, bord du canevas déjà présent).
