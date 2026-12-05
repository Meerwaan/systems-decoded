# 063 · cassette.js — journal

Agent décor, 01/12. Contrat : `docs/063-decors.md` § cassette.js. Planches : `.cache/planches/063/cassette/`.

## Lu
recette-agents, regles-image, 063-decors (haut + section), plan.js, world.js (apply, VIEW, BENCHED/STAGED), bouchon, build3d (API), finish.js (chaînage onBeforeCompile).

## Choix
- **Le flanc qui se rabat est le −x (celui de la fenêtre), pas le +x** : la caméra filme d'az −35 à −52, donc du côté −x ; rabattre le +x n'ouvrait rien de visible. Le −x tombe à plat sur le banc, l'intérieur de la coque se lit.
- **Fenêtre de contrôle large** sur le flanc −x (z −15 → 19,5, y −6,4 → 5) : dans le coffre, couvercle fermé, c'est par elle (et par la bouche de distribution à +z, grande ouverte) que la tranche passe au veille, que la gerbe se voit, que la goutte perle.
- **La tache du billet** part du coin −x −y (`A.corner`) et longe les deux bords (champ `min(px,py) + 0,25·|p|`, R = 2,66 cm → 20 % de la face, calculé). **La coupe (`section`) est donc taillée dans ce coin-là** (x −7 → −2,8, y −3,7 → −0,5), pas au bord +x : VIEW.section de world.js visait le bord +x, où il n'y a pas d'encre → nouvelle pose ci-dessous.
- Front d'encre : 48 billets, chacun son avancement local (front large de 4 billets) ; dans chaque billet, l'encre gagne depuis les bords (tranche d'abord, puis face) avec une marge déchiquetée (bruit) et un liseré clair sur le front ; les billets en cours de bascule portent la « tête de lumière ».

## Ce qui est construit (01/12)
- **Coque** : fond, flanc +x, bout avant avec **bouche de distribution** large (on y voit la face du billet de devant), arrière plein + poignée, quatre cornières claires, rails, deux glissières sous la liasse. **Flanc −x à part** (charnière sur son arête basse) avec la fenêtre et son cadre clair. Tôle peinte rugueuse (`metal` ≤ 0,18), grain `finish` coupé sur les grands aplats (il faisait « sale » sur le couvercle).
- **Couvercle** à nervures, charnière à l'arrière, loquet à l'avant.
- **Liasse** : 48 billets instanciés (shader : avancement d'encre par billet, ton par billet pour la tranche lignée), plaque de pression, deux ressorts.
- **Boîtier** : sombre et lisse (vernis léger), liseré veille sur ses arêtes (respiration 2,8 s), une lentille sur son flanc −x, un socle clair ; câble plat vers le réservoir (lâché à l'éclaté). `sense` : liseré ×2,2 et un anneau qui part (6 → 19 cm). `glitch` : liseré qui grésille (−55 % au plus) et une étincelle sur un coin.
- **Réservoir** : capsule tournée, bouchons sertis, deux colliers, **fenêtre de niveau veille** (elle se vide au `jet`), buse inclinée vers la liasse, pointe lumineuse. `jet` : pincement (−12 %), 44 gouttes qui rasent le haut de la liasse vers +z (visibles par la fenêtre), finies à 1.
- **Éclaté** (colonne) : flanc −x à plat vers la caméra (0 → 0,45), couvercle +12 en y et +10 en z (0 → 0,4, il libère la verticale), liasse +12 en z et s'évente (0,2 → 0,75, pas 0,68 → 0,72, inclinaison ±0,21 rad), réservoir +44 / −2 (0,28 → 0,82), boîtier +30 / −6 (0,4 → 0,9). Aucune collision aux étapes 0,3 / 0,55 / 0,75 (planche p5).
- **`core`** : tout sauf le réservoir en verre (asShell) + contours ink 0,4.
- **Billet** : extrusion 0,05, motif procédural (cadre, rosace, vagues, cartouche flou : rien de réel) ; tache (champ calculé, 20 % à 1, front déchiqueté et liseré clair, plus dense au bord) ; coupe ×200 dans le coin taché (dalle de verre, 7 couches croisées de 11 fibres, ~130 inclusions d'encre là où la tache est arrivée) ; scellé : rectangle arrondi veille 3,2 px qui se resserre (×1,18 → 1) ; déchiré : coin arraché et entaille.

## Planches (images lues : 5 planches, 38 vignettes)
- p1 : couvercle éblouissant (vert marbré, métal 0,3 + `finish`) → tôle rugueuse, `finish` coupé ; éclaté trop large.
- p2 : spray invisible (il plongeait dans la liasse), anneau hors cadre, fibres « tas de bâtons ».
- p3/p4 : éclaté en colonne ; boîtier : reflet du vernis trop fort → coat 0,22.
- p5 : étapes de l'éclaté propres ; cœur net (éclairé 27 %) ; liasse à demi marquée lisible.

## Poses qui cadrent (repère banc : cassette posée, centre y 8 ; prêtes à coller dans VIEW)
- whole : `{ ...P, tx: 0, ty: 9, tz: 0, d: 115, az: -40, el: 16, fov: 30, shift: 100 }`
- exploded : `{ ...P, tx: 0, ty: 29, tz: -4, d: 180, az: -32, el: 12, fov: 30, shift: 40 }`
- bundle (éclaté 1) : `{ ...P, ...CLOSE, tx: 0, ty: 6, tz: 14, d: 85, az: -50, el: 16, fov: 30, shift: 90 }`
- ctrl (éclaté 1) : `{ ...P, ...CLOSE, tx: 0, ty: 36, tz: -24.5, d: 60, az: -40, el: 12, fov: 30, shift: 90 }`
- core (éclaté 1) : `{ ...P, ...CLOSE, tx: 0, ty: 57, tz: -16, d: 50, az: -36, el: 10, fov: 30, shift: 90 }`
- section : `{ ...P, ...CLOSE, tx: 29.4, ty: 6.9, tz: 16.3, d: 24, az: -55, el: 14, fov: 30, shift: 0 }`
- note (tache) : d 50 au lieu de 64 lit mieux (`shift: -60`).
- accident (`drip`, sur le banc, assemblée) : `{ ...P, ...CLOSE, tx: 0, ty: 7, tz: -6, d: 80, az: -55, el: 12, fov: 30, shift: 80 }` — la goutte sur la tranche du 1er billet, par la fenêtre.
- coffre : VIEW.vault et VIEW.climax de world.js marchent (fenêtres lisibles, ink 1 → les quatre vertes).

## Pas encore au niveau
- Éclaté : éclairé 11 % (tôle sombre, intérieur noir) — c'est un plan de milieu d'acte, pas la première image ; se lit.
- Spray du `jet` dans le coffre : il se voit (lueur et traînées dans la fenêtre), sans plus ; le plan du climax est surtout porté par le front d'encre.
- Au climax en station (VIEW.climax, VIEW.slot), **une bande blanche laiteuse couvre le haut du cadre** : ce n'est pas la cassette (le verre du coffre ou de la façade, vu de près) — à voir par facade.js.

## À changer ailleurs
- `world.js`, VIEW : remplacer `whole`, `exploded`, `bundle`, `ctrl`, `core`, `section` par les poses ci-dessus (l'ancienne `section` visait le bord +x, sans encre ; `ctrl` et `core` visaient l'ancien éclaté).
- `world.js`, `apply()` : `{ ...sys, explode: 0, … }` (×3 cassettes) et `{ ...stained, seal: S.seal }` allouent un objet par appel (16 par image) : les remplacer par deux objets préparés une fois (`const quiet = { ... }` mis à jour champ par champ).
