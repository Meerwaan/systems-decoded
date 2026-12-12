# 073 siphon : retouche v6 (13/12)

Retoucheur neuf, seul agent sur le film, liste fermée de 5 points. Voix, texte, cues, minutage, audio/ : inchangés. Aucun crédit.
Sauvegardes des sources d'avant (siphon.js, acte1.js, acte2b.js, acte3.js, fin.js, salle.js) : scratchpad `<fichier>.avant-v6`.

## 1. Le panache en vraie fumée (siphon.js « THE PLUME », acte3.js climax)
- Défaut : à 46,5 / 47,5 / 48,2 le panache se lisait en boules à facettes orange (ombrage de surface `N`, bord net `smoothstep(0.56, 0.76)`), « cailloux low-poly » à 270 px ; sommet dans l'en-tête.
- Correction (siphon.js) : nouveau fragment shader des sprites du panache. Plus aucune normale ni bord net : densité = fbm à 5 octaves avec déformation de domaine (deux fbm qui décalent le troisième), qui défile et tourne avec `uTime` (temps de la timeline, aucun hasard) ; enveloppe gaussienne douce ; seules les crêtes du bruit restent au bord (le voile qui se dissout). Lumière en volume : côté fenêtre (uL projeté à l'écran) orange clair, côté opposé rouge profond, autosuppression sur le dense ; diffusion avant en contre-jour ; plafonné vers le rouge (`min(col, (1, 0.62, 0.45))`, jamais blanc). Cœur chaud près de la grille (`vC.g`). Colonne 0 de la matrice d'instance : taille, étirement vertical avec l'âge (0,55 u : les bouffées s'étirent en montant), angle du motif (il tourne). L'ancien code lisait l'angle dans `instanceMatrix[0].y`, toujours 0 : corrigé.
- Plafond d'en-tête (siphon.js, vertex) : une bouffée dont le haut visible passerait au-dessus de y ≈ 470 px (ndc 0,42 → 0,6) s'efface (`vCeil`), quel que soit le plan.
- Plus large : `rr = 1.5 + 0.56 hh` (0,6 + 0,36), taille × 1,15, alpha × 1,7.
- acte3.js : `through` 0,45 → 0,3 au climax ; CLIMAX0 d 77 → 62, shift 100 → 75 ; CLIMAX1 shift 210 → 140 ; CLIMAX2 shift 180 → 110 (la grille au-dessus des sous-titres, le panache ≥ 60 % dès 46,3).
- Vérifié à 46,3 · 46,5 · 47,5 · 48,2 (mesure des pixels rouges sur la planche) : sommet 500–560 px (≥ 470), largeur 59–77 %. Planche `.cache/planches/073/v6/climax-avant-apres.jpg` (v5 en haut, v6 en bas). Acte 1 vérifié à 2 / 8 / 12 et 55 : `acte1-fumee.jpg` (à 12 s : voile doux, pas de boule).

## 2. Le U à 53,4 (fin.js)
- Défaut : U ≈ 28 % de la largeur.
- Correction : U_IN d 118 → 54, ty −9, az −36, el 16, shift 0 ; U_END d 50, az −30. Le U plein en coupe, ≈ 75 % de la largeur, devant la dalle (granulats), sous le titre « L'EAU ». L'allumage sur « laisses » inchangé (verdict − 0,15). La mosaïque du receveur reste hors champ, au-dessus (deux poses plus hautes essayées : la tranche du sol couvrait le U).
- Vérifié à 53,4 et 54,3 (`u-apres.jpg`, `u534.jpg`).

## 3. Le voile laiteux à 36,3 (acte2b LOW / LOW_B)
- Cause : pas le brouillard ni le soleil (essais sun 0, room 0, under 0,95 : `voile.jpg`) ; la lumière rasante du U (`uKey`, siphon.js) posée à y −1,5, juste sous le receveur, brûlait sa tranche et la dalle en blanc laiteux au-dessus du U.
- Correction : `uKey` (170, −1,5, −2) → (176, −9, 12), U_KEY 2600 → 3800 pour garder le PVC satiné.
- Vérifié à 36,2 et 29,9 (`u534.jpg`) : plus de tache blanche, U clair.

## 4. Les heurts 10,6 (18,8) et 41,6 (14,0)
- 10,6 (acte1) : la porte s'ouvrait en 0,8 s power2 tout près de l'objectif. Elle s'ouvre maintenant sur tout le plan (scene − 0,05 → rentres + 0,58), sine.inOut.
- 10,6 : premier rendu, l'ouverture étalée seule laissait 18,0 ; la porte est maintenant déjà entrouverte à la coupe (`door` 0,5 dans l'état de la coupe de scène), elle finit de s'ouvrir sur tout le plan, sine.inOut.
- 41,6 (acte3) : étaler porte / valise / lumière a empiré (17,0 à 41,4) : c'est la porte qui se ferme à un mètre de l'objectif. Remède : une COUPE à pars − 0,12 sur la porte fermée, la valise partie, la lumière déjà basse (SHUT0 : d 360, az −80, el 4, shift −20 — la porte entière, le sol vide ; `shut.jpg`, variante B), poussée lente vers d 345 jusqu'à toevap. Le 0 géant sort avant la coupe (hideAt tgone − 0,42).
- Vérifié sur planches (`portes-2.jpg`, `shut.jpg`) et par qa sur le rendu final : 41,6 a disparu de la liste ; 10,6 devient 10,3 (12,3), au niveau des heurts déjà présents à 3,0 et 17,2 (12,7).

## 5. Le son impact-sec
- `chute$+0.15` (53,97) ne tombait sur rien ; l'allumage du U (53,39 → 53,69) et celui du nom (53,54) sont sous « tu y laisses » : y caler un impact, c'est un son sur un mot (`recette-son`). Retiré de `episode.json → sfx`.

## Rendu
- `npm run check -- 073` : passe (0 erreur ; ⚠ contraste nav 4,41 du kit, déjà connu).
- `npm run render -- 073` (deux rendus : le premier gardait les heurts) → renders/073-siphon.mp4.
- `npm run qa -- 073` : voix calée (écart 0 ms), −14,01 LUFS, aucune image parasite, ✓ oreille (aucun ✗), aucune plage lente ; heurts : 3,0 (12,7) · 17,2 (12,7) · 10,3 (12,3) · 19,0 (11,7) · 1,4 (10,6) · 48,1 (10,0).
- `npm run phone -- 073` → renders/073-siphon-iphone.mp4. Couverture non refaite (cover.at 0,6 : plan non touché).
- Planche contre le 064 (0,04 · 16,8 · 29,9 · 36,3 · 48,2 · 53,4, tirées du MP4) : `.cache/planches/073/v6/rendu-064.jpg`. Tient : climax en fumée rouge sous la pluie, U plein à 53,4, U à 36,3 sans tache.

## Reste un cran en dessous
- Le panache à 46,5 couvre la grille (on la voit naître à 46,3) ; à 47,5 il est un peu plat (peu de relief lumière / ombre au cœur).
- La mosaïque du receveur ne se voit pas derrière le U à 53,4 (hors champ, au-dessus).
- 3,0 et 17,2 s (12,7) restent les mouvements les plus vifs, hors liste.
- Le plan porte fermée (41,5–42,1) est sobre : une porte grise sous lumière basse.

Images lues : 18.
