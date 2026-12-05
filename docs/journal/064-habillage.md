# 064 · `src/habillage.js` — journal du décorateur (le col)

2026-12-04. Décor habillé : `col.js` (jamais `helico.js` ni `model.js`). Planches dans `.cache/planches/064/habillage/`.

## Lu
Recette décorateur, recette agents (cadre, première image, économie), règles d'image, `docs/064-actes.md` (haut, acte 1, actes 2 à fin), `docs/064-actes-maj.md`, journaux `064-col.md` et `064-helico.md`, `world.js` (`POSE0` A4, `FIRST`, `VIEW`), `col.js` (en-tête, `height`, terrain, `buildCol`), `kit/lib/details.js` (en-tête, `motes`, `done`, `update`), `052/habillage.js` (les sapins).

## Planche avant (`avant.jpg`, 8 instants, état forcé, `--bare`)
A4 (alt 9), `above` 450, `wide` 450, `profile` 300, `ground` 10 (threat), `ground` 0 (glissade), `rear` (les quatre dehors), `door`.
Ce qu'elle dit : l'image 0 ne voit PAS le sol (caméra 7 m au-dessus de l'herbe, regard à +22° : le sol sous l'hélico est à −37°, hors cadre) ; elle ne montre que le ciel, le V du massif et le halo. Rien à y poser sans toucher la brèche ou le halo. Les vallées (|x| > 130 m) ne sont dans aucun plan ; `wide` regarde dans la brèche. Les plans au sol sont serrés (champ horizontal ≈ ±10°) : un cairn ou un poteau n'y entrerait que derrière l'hélico.

## Essais
1. **Névés** dans les couloirs des faces à l'ombre (drapés sur le maillage du terrain lu dans sa grille), **mélèzes** sous le col, **souffle** (quatre essaims de `motes` radiaux sous le mât). `apres1.jpg` : névés = taches floues (nuages ratés), une colonne pâle derrière l'hélico en `profile` ; mélèzes invisibles ; souffle invisible (points de 3 px).
2. Reprise (`apres2.jpg`) : névés en traînées étroites → en `profile`, des coulures qui pendent derrière l'hélico ; en `ground`, des confettis dans le ciel. Mélèzes toujours absents (aucun plan ne voit les vallées). Souffle grossi (4–8 cm, k 0,5).
3. Budget d'images atteint (24). Le souffle vérifié AU CHIFFRE, sans le lire : différence avec / sans sur quatre plans à 540 px (`wash-on.jpg` / `wash-off.jpg`, non lues) : 562 px touchés en `ground` 0, 143 en `rear`, 325 à 3 m de l'herbe, 142 sur une orbite de like ; pic 174/255.

## Ce qui reste
- **Le souffle** seul : brins et poussière chassés vers l'extérieur sous le rotor, 4 à 150 cm au-dessus de l'herbe, 2,6 à 11 m du mât, 170 cm/s (au ralenti du film), en traînées. Suit `smooth(25, 8, alt) · nr` (la loi de l'herbe couchée de `col.js`), `shell`, et le point sous le mât (−`travel`).
- `apres.jpg` (planche après, mêmes instants) : différence avec `avant.jpg` mesurée = 0 px sur l'image 0 et sur les cinq plans en l'air ; 149 / 31 / 3 px sur `ground` 0, `rear`, `door`. L'image 0 est identique au pixel près : 45 % éclairé avec le titre, inchangé.
- Les quatre lignes dans `col.js` : l'import, `const dress = dressCol(ground); ground.add(dress.group);`, la signature `update(P, time, px)`, `dress.update(P, time, px);`.
- `npm run check -- 064` passe.

## Pas au niveau
- Le souffle n'a pas été jugé à l'œil (budget) : sa lecture à 270 px et son absence de grouillement restent à voir sur la relecture des actes ou le brouillon (`qa`).
- Le massif en contre-jour reste un aplat noir (déjà noté par `col.js`) : les névés ne l'ont pas réglé ; ce serait au décor (son shader), pas à l'habillage.

## Images lues
24 (avant 8, après 1 8, après 2 8). `apres.jpg`, `wash-*.jpg` mesurées, pas lues.
