# 083 · ce que les décors et la première image ont changé (à lire AVANT d'ouvrir son acte)

- **Première image : profil bas** (`POSE0`, d 310, az −72). Ouverture faite dans `plan.js` → `ouverture(D)` : ne pas y toucher avant 2 s sans refaire `.cache/planches/083/bande.json` (la bande de référence : `bande3.jpg`).
- **Nouvel état `leve`** (0 → 1) : le bassin décollé de l'assise (6,5 cm). `FIRST` = descente 0, elan 0,35, leve 1. Partout ailleurs `leve: 0` (`STAGED`, `RACCORD`). Une chute se lit parce que le corps DESCEND (`descente` + `leve` → 0) pendant que les mains MONTENT (`elan` → 1). Même recette au climax.
- `elan` 1 renverse le buste, lève les mains et décolle les pieds de 13 à 21 cm ; à ne pas tenir en gros plan. À 10,5 s la main est grande et le visage se voit : reculer (d ≥ 300) ou garder le visage dans l'ombre.
- **acte1** : de 2,0 à 3,4 s la chute continue sans jamais s'arrêter (« descend… toute seule ») ; bascule pièce → halo vers 4,4 s : la cacher derrière la chaise ou la fondre, c'est un trou noir aujourd'hui.
- **acte2, « on l'ouvre »** : `PIECES` recalé (départ franc, fin douce). La caméra RECULE pendant que l'assise monte (d ≈ 330, ty ≈ 80, roll 14 : la chaise entière se reconnaît), se pose sur `VIEW.eclatee` (d 235), puis pousse vers le tube (d ≈ 160, ty 46, roll 32) pour la suite. Une seule trajectoire, sans coupe. Aucune traînée à 13,35 et 13,6 : la caméra suit la pièce qui part. Le sous-titre ne couvre pas le tube (jouer `shift`). Référence : `.cache/planches/083/ouverture.jpg`.
- **acte3** : la colonne est petite au climax (40,5) ; s'approcher (d ≈ 150) en gardant le bassin et les cuisses, jamais un membre isolé. Gros plan du joint : regarder la file de points EN MOUVEMENT.
- **fin** : boucle par az −58 (−34 traversait la personne) ; mains et bassin se lèvent dans les 0,24 s avant 49,47 et avant `rewind`. À 61,3 s le premier plan est flou et plein du dossier : contourner plus large. `VIEW.rue`, `VIEW.fenetre` recadrés ; le panneau couvre le toit et le pare-brise de la voiture : la descendre dans le cadre.
- Après chaque acte : `node .cache/planches/083/architecte/raccords.mjs` doit dire « égale / égal » quatre fois.
- **fin, plan de la rue (55,5 → 59,9 s)** : la caméra ne bouge presque pas, `npm run camera` passe en ✗ (10 %, plage fixe de 4,4 s) et bloque le brouillon : lui donner un vrai trajet (glisser de la clé vers les phares).

## Relecture de la conversation principale (23/12, avant les actes) : passe avant le reste

- **Acte 1, 0 → 4 s (le plus important du film).** À 2 s la personne est revenue au clavier : le danger est retombé. À la place, elle ne se remet JAMAIS : elle s'agrippe au bord du bureau et continue de s'enfoncer par à-coups nets, calés sur la voix (« gaz » 1,59 ; « descend » 2,88 ; « toute seule » 3,61-3,80), jusqu'à avoir le bord du plateau à hauteur de poitrine. Une seule descente cumulée, jamais de remontée visible dans le plan. Les à-coups se voient à 270 px (4 à 6 cm chacun, le corps suit avec un temps de retard, la tasse ou la lampe du bureau ne bouge pas : c'est elle qui donne l'échelle).
- La colonne est sombre entre l'assise et le pied : un éclat de lumière dessus dès l'image 1, c'est « le tube de gaz » dont on parle à 1,16 s. Elle raccourcit à vue.
- Les sous-titres couvrent l'assise qui tombe : les descendre au plus bas de leur zone (≤ 1488) pendant l'accroche, sur deux lignes au plus.
- 4,41 s : la pièce ne passe pas au noir d'un coup. La caméra descend sur la colonne, la chambre reste là (guirlande, sapin flous au fond), puis la coque passe en rayons X progressivement pendant « il porte ».
- 6,8 s : le tube est petit et bas de contraste. Plus grand (60 % de la hauteur de la bande sujet), le gaz qui se serre et rougit sur « exploser » (6,92). Aucune explosion.
- 10,5 s : main plus petite que la tête, visage de trois quarts dos (le casque, pas l'œil).
- **Ouverture** : partir du cadrage « milieu » et finir sur « vérin » ; à 13,37 (« l'ouvre ») toutes les pièces sont déjà séparées et lisibles, donc le départ se fait sur « on » (13,25) avec une sortie très amortie, sans traînée ; le sous-titre n'est jamais sur le tube. Une planche de 8 instants à côté de `docs/standard/064-planche-2.jpg`.
- **Acte 3, 40,3 → 41,7 s, le climax** : reprendre la force de l'image 1 (le corps entier qui tombe, bras levés) avec le tube en coupe au milieu, piston immobile, le plus grand possible. C'est le plan le plus mobile du film.
- 43,5 s : le titre barré est collé à gauche et touche le sujet ; le centrer dans la zone haute, sorti avant 45,1.
- 55,5 → 59,9 : la caméra avance vers la clé ou les phares balaient la pièce ; jamais plus de 1 s d'image fixe ; panneau au-dessus du toit de la voiture.
- `episode.json → sources` dit que la vitesse de la descente est mise en scène.
