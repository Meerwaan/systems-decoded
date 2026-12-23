# 087 · acte2b.js — journal (23/12/2026)

## Monté (23,22 → 35,59, quatre plans)
1. **23,22 · le principe**, appareil assemblé (`explode` 0, `coupe` 1), filmé d'az 106 à 121 : vu de derrière le bouton du levier, qui sinon masque le ressort et l'aimant. Le vert court dans la bobine, la plaque claque dessus sur « aimant » ; le vert s'éteint, elle se décolle sur « lâche », le ressort se détend. **Sans pain** : la tranche noire serait remontée avec le chariot, contredisant « le tien coince ».
2. **26,97 · le bouton** (`explode` 0) : il tourne, l'arc vert grandit, `chip-dorure`.
3. **28,98 · cycle normal** : on plonge sur les lames, elles s'écartent sur « s'ouvrent », les fils meurent, on remonte, la tranche dorée monte sur « monte ».
4. **31,66 · la tienne**, noire, exactement même pose ; elle force (`strain` 0,85) sur « coince ». Puis, sans coupe, descente vers les lames encore fermées ; `followCall` à 34,21, ni panneau ni étiquette.

## Raté puis corrigé
- Az 78 à 93 : le bouton noir couvrait le tiers gauche.
- `fils` 1 blanchissait la tranche noire et le mica : 0,6 (plan 3), 0,5 → 0,75 (plan 4). Acte3 repart à son propre `fils`.
- `fils` 0,7 dans le plan de la bobine : tache rouge sur la plaque ; 0,25.
- `char` 0,75 se lisait brun : 0,88.

## Sons (instants)
23,54 le courant arrive · 24,95 → 25,07 la plaque claque · 26,45 → 26,75 elle se décolle, le ressort se détend · 27,3 → 28,9 le bouton tourne · 30,18 les lames s'écartent · 31,14 → 31,44 le pain monte · 32,10 la tranche force.

## À changer ailleurs
- `acte2.js`, éteinte des `hi…` : `hiFils` finit à `end + 0.05`, après la coupe de 23,22 (vu dans le code, pas à l'image). Remplacer `st(b - 0.15, 0.2, { [k]: 0 })` par `st(b - 0.2, 0.2, { [k]: 0 })`.

## Contrôles
`check` passe. `camera` : 4 % quasi fixe, aucune plage fixe dans cet acte ; le ✗ vient de 56,6 → 58,5 (fin.js). Pics de l'acte : 69 °/s à 30 s.

## Un cran en dessous
- 31,6 → 32,5 : reflet blanc sur le chrome du dessus de la coque coupée, à droite.
- 26,57 → 26,97 : le ressort détendu ne tient que ≈ 0,25 s avant la coupe.
- Mouvement jugé sur images fixes et `camera` : ni brouillon ni `qa`.

Planches : `.cache/planches/087/acte2b/` v1 (8), v2 (8), v3 (6), v4 (4) : 26 vignettes.

## Retouche du 23/12 (relecture avant rendu)
- 30,2-30,8 : le trajet aller-retour devient une coupe à 30,74 (souffle entre « s'ouvrent » et « ton ») ; 29,0-30,7 part déjà près des lames. Vérifié à 29,1 à 31,3.
