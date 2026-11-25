# 053 · `src/terminal.js` — journal du décor (le terminal, sa bobine, son champ, la règle)

## Fait
- Lu : recette-agents, regles-image, 053-decors (haut + section terminal), plan.js, world.js, bouchon, journal de la carte (motif `BITS` / `BIT_ON`), journal du tram (les frappes), 050-induction (`flowMat`, `Loop`, sept segments), build3d.
- Choix de construction (avant la première planche) :
  - **le boîtier** : une dalle (face à z 0, 2,7 cm), la bosse de l'imprimante derrière le haut (jusqu'à 4,6 cm), la fente du ticket et un bout de papier, un joint sombre sur les flancs ; un cadre sombre autour de l'écran, un panneau sous le clavier ; douze touches gris clair (une ergot sur le 5). Trois gris : coque, cadre, touches ; l'écran noir. `see` : la coque pleine s'efface, une coque de verre (`glass` + `asShell`, ordre 11 : avant le sac) la remplace ;
  - **l'écran** : un rétroéclairage additif très faible, un trait d'en-tête, le montant masqué « ••,•• € » (quatre cases : un tiret vide, un point tapé), la virgule, l'euro ; `digits` > 1 : la partie entière défile (des points qui courent dans sa fenêtre) ; `screen` 2 : le montant s'efface, un cercle et une coche veille. Jamais de chiffre ;
  - **la bobine** : une spirale de trois tours en rectangle arrondi, cuivre, 0,3 cm sous la face, ses deux sorties vers l'arrière ; dessus, le courant du terminal (des comètes signal qui vont et viennent avec le champ) ;
  - **le champ** : un seul shader pour tout (boucles, courant, anneaux, impulsions) — comètes le long du conducteur (sens qui s'inverse une fois par seconde), mort entre 0,7·`reach` et `reach`, creux de la réponse plus profond à la bobine, éclairci là où il touche la carte, train d'impulsions de la commande ; épaisseur jamais sous 3 px à l'écran (le tube s'élargit avec la distance). Boucles : huit plans autour de l'axe, quatre boucles imbriquées dans les plans x–z et y–z, deux dans les diagonales ;
  - **les anneaux** : cinq rectangles arrondis qui partent de la face et meurent à `reach` ; `wave` les pousse d'un intervalle par cycle (l'emballement devient un flou dans les seize instants de l'obturateur) ;
  - **les bits lus** : douze barres encre sur le bandeau au-dessus de l'écran (haute = 1, basse = 0), qui naissent une à une avec `dip` ; celle qu'on lit s'allume plus fort pendant son creux ;
  - **la règle** : à x −4,6, à hauteur du centre de la carte (y −2,5 : hors des plans de boucles, sinon une boucle vue par la tranche se couche sur elle), dans le plan y–z (face à la caméra de `VIEW.profile`) ; la portée 0 → `reach` en veille, le reste encre, un trait par cm, longs à 0, 5, 10 ; la marque veille à `reach` ; le curseur de la carte à `gap` (encre, signal à portée ; caché au-delà de 10,5).

## Planches (`.cache/planches/053/terminal/p1…p5.jpg`)
- p1 (8) : le terminal se lit partout (écran « ••,•• € », clavier, bosse de l'imprimante). Défauts : 24 boucles = un fouillis ; les bits sur le bandeau du haut tombaient sous l'en-tête dans `VIEW.macro` → **les bits passent sur l'écran, en deuxième ligne** (au-dessus du bord de la carte dans `macro`) ; dans `VIEW.profile` la paroi du sac, vue par la tranche, fait une dalle blanche (tram.js, voir plus bas).
- p2 (8) : boucles réduites à deux plans (x–z, y–z), quatre imbriquées : propre. La coche de « Payé » était cachée par la carte dans l'accroche → remontée à la place du montant. La chute (`tone` 1) : un champ vert qui traversait la carte → **en veille, le champ s'éteint au-delà de la carte** (il ne vit que dans l'écart) et baisse de 30 %. Le lecteur du passant se lit de près ; à `VIEW.quay` ce n'est qu'une petite lueur rouge (voulu : son champ meurt à 4 cm, loin de la vitre).
- p3 (6) : coche visible dans l'accroche ; chute lisible ; impulsions (`pulse` 0,35) lisibles ; `VIEW.wide` : le terminal = un petit objet rouge dans le sac.
- p4 (2, grand) : sur l'établi, la bobine cuivre à la face, les boucles entre les deux, le champ qui meurt ; mais des boucles en « rectangles arrondis » (cadres d'interface, pas des lignes de champ) et des comètes trop étalées pour se voir → ellipses (`e` 0,85), comètes nettes (largeur 0,12, période 1,5 cm), le champ s'amincit en s'éloignant. La coque de verre trop brillante (reflet du studio) → `spec` 0,14.
- p5 (4) : ellipses et comètes lisibles sur l'établi ; accroche, impulsions, profil à 3 cm (curseur signal dans la zone veille) en ordre.

## Poses qui cadrent
- Les poses de `world.js` telles quelles : `hook` (le terminal derrière la carte, la coche au-dessus de son bord), `screen` (le montant masqué lisible à 270 px), `pair`, `profile` (la règle et le curseur), `macro` (montant + bits au-dessus de la carte).
- `macro` : le haut du terminal touche l'en-tête ; la ligne du montant est juste sous lui (≈ 450 px) — ne pas baisser `shift`.

## Pour les actes
- **Écran** : un point s'allume dans la case i quand `typing` a passé la frappe i ET `digits`·4 > i (les deux) : `FIRST` (typing 1, digits 1) = le montant plein ; la coupe `toscene` (typing 0) = quatre tirets vides, puis `typing` 0 → 1 les remplit au moment où le doigt frappe (0,09 · 0,34 · 0,59 · 0,84, même touche que tram.js, qui s'enfonce).
- **Défilement** (`digits` > 1) : la partie entière court de droite à gauche, 2,4 cm par unité de `digits` (≤ 1/7 de pas par image si `digits` monte d'au plus ≈ 1 par seconde) ; **il s'arrête si `digits` s'arrête** : le faire monter jusqu'à la coupe (1 → 2,2 sur « Combien il peut te prendre ? »).
- **`screen` 2** : le montant et les bits s'effacent, cercle et coche veille à la place du montant.
- **`dip`** : même motif que la carte (`BITS`, `BIT_ON` importés de carte.js) ; à chaque « 1 », le champ baisse (de 80 % à la bobine, 40 % à `reach`), le courant de la bobine aussi ; les bits lus naissent un à un sur la deuxième ligne de l'écran, celui qu'on lit s'allume plus fort. `dip` 0 → 0,5 → 1 comme pour la carte (≤ 0,6 par seconde pour qu'un à-coup tienne deux images).
- **`pulse`** : quatre anneaux clairs et quatre bandes sur les boucles, de la face jusqu'à `gap` ; le champ de fond baisse de 45 % le temps de la commande.
- **`wave`** : une inversion par seconde au repos (les comètes repartent dans l'autre sens) ; `wave` ajoute des cycles (les comètes et les anneaux avec). Pour le **flou** de « treize millions de fois », il faut ≥ 4 cycles par image au plus fort (≈ 120 cycles/s : les seize instants de l'obturateur se fondent) ; entre 3 et 15 cycles/s, ça tremble (l'emballement), puis on redescend. **Pas vérifié sur planche** (une image fixe ne le montre pas).
- **`tone` 1** (la chute) : le champ passe veille et **s'éteint au-delà de la carte** : il ne vit que dans l'écart (`gap` 1,5).
- **`see`** : à 1 la coque est de verre, la bobine cuivre et son courant pleins dedans ; à 0,6 (conseillé dans `macro` pour « les deux bobines ») une coque fumée.
- **`lit`** : la bobine cuivre prend un contour veille.
- **`field`** < 1 : le champ pousse hors de la face (les boucles de l'arrière d'abord, puis l'avant jusqu'à `reach`).
- **`ruler`** : zone 0 → `reach` veille, le reste encre, marque veille à `reach`, curseur de la carte à `gap` (signal dès `gap` ≤ `reach`, caché au-delà de 10,5). Elle court à y −2,5 (hauteur du centre de la carte), hors des plans de boucles.

## À changer ailleurs
1. **Actes** (`docs/053-actes.md`, plans `macro` « dicte », « freine », « Payé ») : ajouter `termSee: 0.6` — sans lui, la coque cache la bobine du terminal et son courant (« les deux bobines »).
2. **Actes**, plans `VIEW.profile` (« Le terminal est à 10 », zéro) : ajouter `bag: 0.25` — la paroi du sac, vue par la tranche entre le terminal et la carte, fait une dalle blanche qui couvre le milieu de la règle et l'« écart vide » (ou, dans `tram.js`, éteindre le liseré du sac quand on le voit par la tranche).
3. **Actes**, `VIEW.screen` (« Combien il peut te prendre ? ») : `digits` 1 → 2,2 jusqu'à la coupe (le défilement suit `digits`).
4. Pour celui qui orchestre (carte / établi, pas ce fichier) : dans `VIEW.pair`, la carte à `cardSee` 1 sur la flaque de lumière se lit comme une barre blanche éblouie : la bobine de la carte ne s'y voit pas, et les boucles du terminal s'y perdent.

## Images lues
28 vignettes (p1 8, p2 8, p3 6, p4 2, p5 4).
