# 081 · voitures.js — journal

## Construit
- Carrosserie du 067 importée sans copie, rhabillée ici : peinture au shader (pli de flanc, nervures de capot, montants noirs, passages de roues et bas de caisse mats, ligne de hayon), vernis qui reflète ce crépuscule (`duskEnv`), jantes claires, plaques `AB-081-CD` en traits (aucune police à attendre), silhouettes sombres au volant.
- La tienne : blanc, barres, deux paires de skis, bâtons, coffre plein (deux valises, sac, paquet à ruban doré). La sienne : ardoise, coffre de toit, plaque `CD-081-AB` (la même plaque sur deux voitures aurait été fausse à l'image).
- Cadres : quatre coins dessinés en pixels, calés par le shader sur la boîte projetée de la voiture ; 5 à 10 px d'épaisseur sous tous les angles.
- Ondes : arcs dans un plan qui pivote autour du faisceau pour faire face à la caméra ; bord avant net, traîne derrière. Onde encre tous les 150 cm ; ton écho 150 cm à `tight` 0, 50 cm à `tight` 1 ; le sien 120 cm.

## Les nombres
- `you` `him` place + roues ; `hero` `pal` visibles ; `lamps` ; `brake` stop (feux de position permanents) ; `blink` clignotant gauche avant, arrière, rétroviseur, 1,5 par seconde.
- `frameYou` `frameHim` opacité ; `lock` 0 large et dérive → 1 serré (les deux cadres) ; `guilt` 1 = signal même à `lock` 0 ; `guilt` 0 = encre puis vert.
- `wave` `echoYou` `echoHim` : 0 → 1 = jusqu'où les fronts sont arrivés (les animer, ils partent) ; `tight`.
- `pal` 0 : l'onde vise ta voiture seule, et s'efface dans le cône de l'écho. `pal` 1 : elle vise entre les deux, échos plus étroits.

## Poses
- Deux échos (16,81), à prendre plutôt que `VIEW.front` relevé : `{ tx: 0, ty: 60, tz: -150, d: 1400, az: 165, el: 18, fov: 40 }`, `follow` 1. À az 196, l'écho de la tienne passe devant la sienne et on ne comprend plus.
- L'antenne lance, vue de la route : `{ tx: 330, ty: 290, tz: -1950, d: 1100, az: -60, el: 6, fov: 50 }`, `wave` 1.
- Coffre et skis : `{ tx: -175, ty: 80, tz: 220, d: 760, az: -18, el: 10, fov: 36 }`, `follow` 1.
- `VIEW.profile` à garder : onde au-dessus, écho dessous.

## Raté, et pourquoi
- Peinture du 067 telle quelle : beige plat, « jouet ». Ce qui a changé l'image : montants et bas noirs, pli de flanc, ciel sombre avec un horizon franc dans le reflet.
- Entailles noires aux quatre coins de pare-chocs : la peau du 067 a un trou à ses deux bouts. Bouché par quatre pièces de peinture (reste un trait très pâle à l'arrière droit en très gros plan).
- Coffre de toit et skis vernis : tache blanche au soleil. Passés en mat.

## À changer ailleurs
- `world.js`, `VIEW.antenna` : à 16 s l'onde part vers la droite, hors cadre, tourelle ouverte ; le plan doit laisser de l'air du côté des voitures.
- `PLATE.front` / `PLATE.rear` de `plan.js` : la vraie plaque avant est à y ≈ 34 ; viser `A.plate`.

## Planches
`.cache/planches/081/voitures/` a, b (bouchon), c à k.
