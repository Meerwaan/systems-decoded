# L08 · machines.js — journal

2026-11-25. Rôle : `decor`, fichier `episodes/L08-lentille-de-contact/src/machines.js` (la ligne d'usine aux rayons X et, sur le banc, la Merkur, le tour à diamant, le moule qui tourne, les deux brevets). Planches : `.cache/planches/L08/machines/`.

## Lu

recette-agents, regles-image, L08-decors (haut + section), plan.js, world.js (REST → VIEW, apply), le bouchon, journal de l'architecte (haut), L08-actes (lignes qui me nomment), têtes de usine.js / postes.js / build3d.js, bouchon de lentille.js (cotes du moule, de la cuvette, du blister, course de BC au démoulage : 40).

## Décisions

- **Une palette = 8 moules (2 × 4)** : les 7 copies de la palette du héros **reprennent les nombres du héros** (`fc`, `bc`, `dose`, `close`, `demold`, `cure`, `dark`, `blister`, `foil` : nombres existants de lentille.js) — les huit moules d'une palette font la même chose au même instant ; les autres palettes prennent l'état de l'endroit où elles sont (vide avant la buse, goutte, fermé après la cloche, lentille après le démoulage, cuvette après la caméra, blister après la scelleuse). Copies instanciées (8 sortes, sans arêtes), pleines, un ton sous le héros.
- **Chaque poste porte une tête à 8 outils** au pas de la palette (8 aiguilles, 8 cloches, 8 plaques chauffantes, 8 caméras, 8 plaques de scellage) : fidèle au procédé (la palette entière passe d'un coup), et l'outil du héros est le seul plein (les autres en rayons X) — l'œil va où la machine touche le moule du héros.
- **Le bain** : `makeVat` plat est un miroir d'étain (opaque) — il cacherait la lentille dans l'eau. Cuve à moi (rayons X) et une eau de verre claire qui monte avec `bath` (jamais teintée).
- **Le tunnel UV** : `makeFurnace` en « lehr » (voûte basse ouverte aux deux bouts, zones, ventilateurs = l'azote), sans feu ; douze tubes veille en travers, et des cônes `makeLamp` repeints en veille, faibles, pour la lumière qui tombe sur les palettes. Hauteur prise à 0,58 × `ST.uv.h` (voûte basse).
- **L'autoclave** : `makeVat` cylindre ; sa lueur intérieure (signal dans le kit) est repeinte en encre : la vapeur n'est pas une menace. La vapeur : traînées d'encre denses.
- **La presse** : presse horizontale (trémie, fourreau et ses colliers, vis visible dans le fourreau de verre, buse, plateau fixe, plateau mobile sur quatre colonnes, vérin de fermeture, bloc de moule à 8 empreintes) ; la matière chaude est encre (jamais signal) ; le robot de démoulage prend les 8 coques, les retourne et les écarte au pas de la palette.
- **La Merkur** : bandes perforées (trous tous les 10 cm), écrous, deux tours, deux paliers, quatre broches, poulies, courroie, dynamo-bouteille couchée en moteur ; moules en verre, liquide plein dont la surface se creuse (paraboloïde à volume constant, dans le shader) ; `cut` 1 coupe le moule de devant (la courbe en coupe, pour le plan « de profil, au ras du bord »).
- Les vitesses de rotation lisibles sont **par paliers** (`spin` < 0,02 arrêt · < 1,3 vitesse 1 · sinon 1,6) : une vitesse qui suit `spin` en continu ferait tourner la pièce des centaines de fois pendant la rampe (angle = temps × vitesse). Le tour tourne avec `diamond` lui-même (30 tours sur la coupe).

- **Les palettes sont pleines** (aluminium sombre) : en rayons X, les rouleaux du tapis traversaient les gros plans en grands tubes lumineux (planche 3, « dose close ») ; pleines, elles donnent au moule clair un sol sombre et se lisent en dalles régulières sur `lineWide`.
- Ce qui a raté et a été corrigé : la plaque de tête de 1000 × 420 en verre faisait une dalle blanche (→ deux rails et trois traverses) ; l'eau en verre `BODY` voilait toute la cuve (→ presque rien, l'arête de la ligne d'eau) ; les plateaux de l'autoclave en `FRAME` (→ `WALL`) ; le cœur de matière chaude de la presse bavait (→ r 40, k ≤ 0,58) ; les montants de la Merkur trop hauts et trop clairs (→ 250, gris moyen, les moules et le liquide sont le clair).

## Fait (build OK, `npm run check -- L08` passe)

Presse (cycle complet lisible, robot qui retourne et écarte les coques), tapis + élévateurs + rails de transfert, 18 palettes pleines et leurs copies instanciées, buse (8 aiguilles, réservoir de monomère), cloches (verre, bord plein pour le héros, air aspiré), tunnel UV (lehr + 12 tubes veille + 4 lavis faibles + lampe du héros, azote), ligne de quartz (table, petits rouleaux, lampe veille sur `mask`), démoulage (plaques chauffantes encre chaude, doigts qui se ferment et lèvent de 40), bain (cuve, eau claire qui monte), caméras (8, objectif plein du héros, lumière rasante), jet + bac de rejet (5 lentilles rejetées à liseré signal, la lentille qui vole), jauge, scelleuse (8 plaques, bobine d'opercule), autoclave (porte, vapeur, manomètre, chariot à étagères de blisters sous la palette du héros), salle blanche ; banc : Merkur (montage pièce par pièce, 20 écrous en dernier), moule tournant (liquide paraboloïde, coupe sur `cut`), quatre lentilles, tour à diamant (coupe du bord au centre, copeaux), station centrifuge ×1,8, socle de la paire plastique, deux pages de brevet (canvas, tampon « RECONSTITUTION », ligne veille sur `docIn` 1 → 2).

## Pas encore au niveau (dit franchement)

- **`pressOut` / le robot** : à 3 000 cm les coques (24 cm) sont des points ; le geste se lit par le moyeu et ses huit doigts, pas par les coques. Il faut un plan plus serré sur la pose des coques sur la palette (pose proposée plus bas, non vérifiée sur planche).
- **`reject`** : la pose n'a pas été vérifiée sur planche (budget d'images épuisé) ; la lentille qui vole fait 14 cm — à 1 000 cm, ≈ 25 px en 1080p.
- **La vapeur** de l'autoclave (k 0,45, largeur 7) n'a pas été revue après le passage des plateaux en `WALL`.
- La Merkur en plan large : ses moules (12 cm) restent petits devant le cadre de 4 m ; c'est le gros plan `merkurMould` (coupe) qui porte la courbe.
- La lumière rasante de la caméra ne se lit pas en plan large (elle est faite pour `scanTop` / `hook6`).

## À changer ailleurs

1. `docs/L08-decors.md`, section machines.js, « Nombres lus » : ajouter `fc, bc, dose, close, demold, cure, dark, blister, foil` (les 7 copies de la palette du héros font ce que fait le héros), `mask` (la lampe de la ligne de quartz s'allume avec lui), `cut` (le moule de devant de la Merkur en coupe). Nombres existants : rien à ajouter à `REST`.
2. `lentille.js` (agent lentille / chef) : cacher la lentille de la cuvette quand `S.reject > 0.04` — machines.js fait voler sa copie de la cuvette du créneau du héros (`ST.reject.x + HERO.slot[0]`) jusqu'au bac.
3. Chapitres (`c1`, `c5`) : pour `test4`, `along` = `ST.reject.x` (le jet vise le créneau du héros à cette station).
4. Chapitre `c3` (presse) : tenir `fc` 0 pendant `press` 0,86 → 0,995 et passer `fc` 1 à `press` ≥ 0,995 — sinon les huit coques du robot se posent sur huit copies déjà là.
5. `world.js` · `VIEW` (poses vérifiées sur planche, à coller) :
```
  press: { ...P, tx: ST.press.x + 300, ty: 1200, tz: 0, d: 5200, az: -35, el: 10, ...SHARP },
  doseWide: { ...P, tx: ST.dose.x, ty: 1150, tz: 0, d: 1700, az: -30, el: 12, ...SHARP },
  dose: { ...P, tx: DX, ty: DY + 42, tz: DZ, d: 190, az: -32, el: 8, ...CLOSE }, //      the needle, the drop, the mould (the tip is 68 cm above the mould's base: d 110 cuts it off)
  vac: { ...P, tx: VX, ty: DY + 60, tz: VZ, d: 300, az: -30, el: 12, ...CLOSE }, //     unchanged: the glass bell, its solid rim, the BC inside
  quartz: { ...P, tx: QUARTZ.x, ty: QUARTZ.y + 35, tz: QUARTZ.z, d: 150, az: -30, el: 16, ...CLOSE },
  demold: { ...P, tx: MX, ty: DY + 50, tz: MZ, d: 260, az: -32, el: 16, ...CLOSE },
  bath: { ...P, tx: ST.bath.x - 200, ty: 900, tz: 0, d: 1700, az: -32, el: 18, ...SHARP },
  scanRig: { ...P, tx: ST.scan.x - 100, ty: 1080, tz: 0, d: 1100, az: -36, el: 12, ...SHARP },
  pack: { ...P, tx: KX, ty: DY + 70, tz: KZ, d: 420, az: -32, el: 18, ...CLOSE },
  autoclave: { ...P, tx: ST.autoclave.x - 300, ty: 800, tz: 0, d: 4200, az: -40, el: 10, ...SHARP },
  merkur: { ...P, tx: -10, ty: 130, tz: 30, d: 760, az: -30, el: 14, ...SHARP },
  merkurFlat: { ...P, tx: 0, ty: 20, tz: 40, d: 820, az: -30, el: 38, ...SHARP }, //       merkur 0: the kit laid out
  merkurCut: { ...P, tx: SP0, ty: MERKUR.mouldY + 3, tz: 40, d: 40, az: 0, el: 4, ...CLOSE }, // cut 1: the liquid's curve in section (« de profil, au ras du bord »)
```
   Inchangées et vérifiées : `uvWide`, `lineWide`, `trio`, `docs`. Non vérifiées (proposées) : `pressOut` → `{ ...P, tx: 1500, ty: 1000, tz: 0, d: 1400, az: -30, el: 18, ...SHARP }` avec `press` 0,97 ; `reject` → `{ ...P, tx: ST.reject.x + HERO.slot[0] + 20, ty: 820, tz: 450, d: 1000, az: -20, el: 14, ...SHARP }`.

## Poses — états tenus (planches b1 à b4)

- usine : `{ set: 2, queue: 1, mood: 0, fx/fy/fz au héros, fs 400 à 12000 }` + `along` = la station (`ST.<poste>.x`) ; dose `{ nozzle: 1, dose: 0.45, fc: 1 }` ; vac `{ bell: 1, vac: 0.5, bc: 1, close: 0.3 }` ; uv `{ uv: 1, n2: 1, close: 1 }` ; demold `{ heat: 1, grip: 0.5, demold: 0.5, cure: 1 }` ; bath `{ bath: 1, demold: 1 }` ; scan `{ scan: 1, dark: 1 }` ; pack `{ seal: 1, blister: 1, foil: 1 }` ; autoclave `{ along: 20500, door: 0.4, steam: 1, blister: 1 }`.
- banc : merkur `{ item: 4, merkur: 1, spin: 1, pour: 1, depth: 0.5 }` ; coupe `{ cut: 1, spin: 1.6, depth: 1 }` ; trio `{ item: 5, diamond: 0.5, spin: 0.6, depth: 0.5, fc: 1, bc: 1 }` ; docs `{ item: 6, doc: 2, docIn: 1.5 }`.
- Candidates de première image qui me touchent : hook5 (la goutte sous l'aiguille : l'aiguille pleine et claire est à 68 cm au-dessus de la base du moule, une caméra basse sous la collerette la voit) et hook4 (la lampe du héros `uvLamp` au-dessus du moule, veille) — pas tirées sur planche par moi.

Images lues : 30 (planches b1 8, b2 8, b3 8, b4 6).
