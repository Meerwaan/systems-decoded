# 079 · ce que les décors ont changé (à lire avec docs/079-actes.md, qui reste le plan)

1. **Image 0 = D'** (`POSE0` : tx 92 ty 70 tz 31 d 56 az 15 el -62 fov 60 shift 180) : sous le ballon, le groupe laiton énorme, le dôme blanc derrière. Planche : `.cache/planches/079/image0.jpg`. La goutte du bout du tuyau n'est PAS dans ce cadre (36 cm plus bas) : ce qui bouge dès l'image 1, c'est **`bead`** (nouveau, model.js) — une perle d'eau qui descend DANS le tuyau translucide (0 ajutage → 1 bout). `FIRST.bead` 0,05 ; acte 1 : `bead` 0,05 → 0,35 de 0 à 0,85 s en `none` (y ≈ 1 030 → 1 240, juste au-dessus des cartes). Au-delà de 0,6 elle sort de ce cadre.
2. **Raccord conseillé sur « goutte » (0,92)** : coupe à ≈ 0,80 sur le macro du bout du tuyau (`VIEW.drip`, à resserrer : à `drop` 0,4 la goutte n'y fait que 5 px), la perle devient la goutte qui tombe et touche (`drop` → 1 vers 1,05) ; puis 1,55 le ballon entier comme prévu. Le bout du tuyau ne se voit bien qu'en macro (goutte ronde Ø 0,5 → 0,66 cm, reflet chaud).
3. **`room` vaut 0,4** (plus 1) : `FIRST`, `STAGED`. Les murs restent sombres, le ballon garde sa lumière (ses lampes × 0,7 + 0,3 room). Tout `room: 1` dans un acte devient 0,4 ; 0,3 au plus bas (le principe aux rayons X).
4. **`skin`** : 1 → 0,84 rien ; 0,84 → 0,74 une bande chaude sur le cylindre seul (y ≈ 99, accent) ; sous 0,74 les rayons X. **`heat` > 0,5 allume le voyant de chauffe** du capot (point signal + petit halo) : c'est le seul néon de la scène tant que rien ne change d'état.
5. **`jet`** : le tuyau ne se remplit qu'au-delà de 0,45 (climax, manette). `FIRST.jet` 0.
6. **Le banc** : un établi en chêne, le groupe posé sur un chiffon bleu marine, mur d'atelier gris-bleu au halo peint ; plus de poteau, plus d'entonnoir sur le banc. `BENCHED` : `pool` 0, `grid` 0 ; `benchCut` dans acte2 → `view: VIEW.whole, pool: 0` (déjà écrit).
7. **L'éclaté** : cascade dans model.js (robinet −x, manette +y, clapet −x, chapeau +y, ressort +y, disque en dernier, 0,096 s d'écart, fini à 1,08 s) ; `VIEW.whole` (d 155) → `VIEW.exploded` (d 134, shift 100) : la pousse lente est le `shot` existant. Éclaté ≈ 62 % de large à 19,3 s. Planche : `.cache/planches/079/model/ouverture-p2.jpg`.
8. Le tuyau de vidange du lave-linge du 069 est masqué dans `world.js` (traverse) : plus de colonne noire dans les plans bas.
9. `bead` est mis à 0 par `BENCHED` ; il est caché sur le banc, avec `tartre` > 0,5 et quand `jet` remplit le tuyau.

## Retouche du 15/12 (retoucheur)
- Climax : dessous (43,10) → chute (43,64) → soupape (44,16) ; contact de la goutte à 43,94, son de la goutte au même instant (hors du mot « goutte »).
- Banc : contre-jour à l encre, plus de vert avant le changement d état.
