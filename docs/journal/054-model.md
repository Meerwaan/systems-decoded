# 054 · model.js — journal du décor (le système)

Agent décor, 20-21/11. Contrat : `docs/054-decors.md` § model.js, bouchon de l'architecte (API gardée : `buildSystem()` → `{ root, box, parts, A, update(p, time, px) }`, clés ajoutées seulement). `npm run check -- 054` passe. 30 images lues (4 planches : p1–p4 dans `.cache/planches/054/model/`).

## Choix

- **La coupe passe par l'axe des trous** (plan x = 0), pas par un « tiers avant » parallèle à la face : un tiers avant qui glisse vers +z laisserait les charges cachées au fond du béton plein (le trou fait 40 cm, la charge est dans ses 16 derniers). La demi-tranche côté caméra (−x, `cap`) glisse de 25 cm vers −x, passe en verre puis s'efface : la face de coupe (plus claire) montre les trois forages en demi-cylindre, la charge au fond, le détonateur planté dedans, le bourrage devant, le fil qui ressort.
- Trois valeurs : béton 0x7a776f (grain de banche procédural, `grainCompile`), faces de coupe et de cassure 0xa29d92 (le shader les reconnaît : plan x = 0, faces y = 55 et 245), charge crème 0xe8e1d0 avec sa bande (signal en `mood` 1, veille en 0). Dalles plus sombres que le poteau.
- Arêtes du poteau tracées à la main : aucune ligne de joint quand il est assemblé ; les bords de la coupe et de la cassure n'apparaissent que quand elles s'ouvrent.
- Fils et ligne : des tubes à cible de morph (assemblé → éclaté) ; la tête de lumière est un shader sur le tube (`runCompile`, tête + traîne veille) et une boule `softGlow`.
- Éclaté : capot 0 → .22 (verre .04 → .2, effacé à .36), bourrage .42 → .6, charges .48 → .82 (+84 cm dans l'axe), détonateurs .6 → .94 (+108), fils qui se soulèvent (suivent exactement le détonateur), exploseur qui monte (.36 → .6) puis vient sous la rangée des charges, à droite (.5 → .8). Deux colonnes verticales : le poteau ouvert à gauche, charges / détonateurs / exploseur à droite.
- `shear` : cœurs blancs aux trois bouches (bas → haut, tous visibles à .12, halo signal en `mood` 1), éclats (46 icosaèdres semés, balistique pure fonction de `shear`, posés sur la dalle), six aciers pliés vers l'extérieur ; `sag` replie les aciers.
- Dans le site (`bench` 0) : dalles et poutres cachées (la tour a les siennes), un court câble part du bout du câble de `site.js` (plan.js `CABLE`, dernier point) et monte au boîtier de raccordement.

## Fait — planches

- p1 : un NaN (exp d'un grand nombre × 0 dans le shader de fil) faisait un grand halo blanc → borné. p2 : tout se lit ; verre des étages trop clair → rim 0,06. p3 : liners des trous restés en l'air après la cassure → cachés ; aciers trop fins → r 1,5 ; grain en carrés → deux octaves décalées. p4 : avec en-tête et zones — éclaté, ouverture (.12), holeClose, shear .4, carry, poste du site : bons.

## Poses (prêtes à coller dans `VIEW`)

```js
whole: { ...P, tx: -55, ty: 135, tz: 50, d: 700, az: -36, el: 10, fov: 36, shift: 100 },
opening: { ...P, tx: 0, ty: 150, tz: 20, d: 330, az: -46, el: 8, fov: 30, shift: 0 }, // explode 0 → .4 : la coupe s'ouvre
exploded: { ...P, tx: 14, ty: 135, tz: 38, d: 640, az: -42, el: 10, fov: 30, shift: 0 }, // CALCULÉE (vue à d 570, ty 133 : exploseur dans la zone basse)
boxClose: { ...P, ...CLOSE, tx: -150, ty: 12, tz: 112, d: 180, az: -38, el: 26, fov: 30, shift: 40 },
holeClose: { ...P, ...CLOSE, tx: 0, ty: 150, tz: 9, d: 125, az: -52, el: 10, fov: 30, shift: 0 }, // explode .4
detClose: { ...P, ...CLOSE, tx: 0, ty: 151, tz: 112, d: 48, az: -45, el: 12, fov: 30, shift: 0 }, // explode 1, delays 1
runClose: { ...P, tx: 0, ty: 150, tz: 30, d: 420, az: -40, el: 10, fov: 30, shift: 0 }, // run .8 → 1 : les trois fils
shear: { ...P, tx: 0, ty: 140, tz: 30, d: 760, az: -28, el: 8, fov: 32, shift: 120 },
carry: inchangée (bonne).
```

## Pas encore au niveau

- `whole` : l'exploseur ne fait que ≈ 45 px sur 270 (échelle vraie) ; le nommer se fait sur `boxClose`.
- `exploded` : les charges font ≈ 6 px de diamètre sur 270 (trois cartouches à bande lisibles, détonateurs minuscules) ; le détail vit dans `holeClose` / `detClose`. Vu de az −42, les demi-forages vides se lisent comme des fentes noires. La dernière pose est calculée, pas revue.
- Éclats en icosaèdres : gravats à 270 px, un peu « gemmes » en gros plan.
- `sag` 1 au cadre `shear` : la dalle descendue occupe le haut du cadre et masque le poteau ; filmer plus bas ou plus large.
- `litBox`, `litColumn` : la pièce entière vire au vert (émission 0,11) — à baisser si ça fait trop.

## À changer ailleurs

1. `world.js` → `VIEW` : remplacer `whole`, `exploded`, `boxClose`, `holeClose` et ajouter `opening`, `detClose`, `runClose`, `shear` par les lignes ci-dessus.
2. `index.html` (tout nommer, 15/11) : deux étiquettes pour les pièces sans nom, ancres `A.stem` et `A.bus` —
   `<div id="chip-bourrage" class="chip chip--live"><b>Bourrage</b></div>` et `<div id="chip-raccord" class="chip chip--live"><b>Boîte de raccordement</b></div>`, avec `#chip-bourrage` (ink) et `#chip-raccord` (veille) dans les listes de couleurs.
3. `docs/054-decors.md` § model.js : « le tiers avant glisse vers +z » → « la demi-tranche côté caméra (−x) glisse et s'efface : coupe par l'axe des trous ».
4. Ancres en plus pour les actes : `A.stem`, `A.ring` (anneau de retard du détonateur du milieu), `A.wire`, `A.section`, `A.rebar` ; parties en plus : `cap`, `stems`, `rebars`, `frags`.

## Catalogue

`054/model.js` — **Poteau miné (démolition)** : poteau en béton armé entre deux dalles, trois trous de mine ouverts en coupe par l'axe, charges à bande, détonateurs à retard (anneau d'arc), fils qui suivent l'éclaté (morph), boîte de raccordement, ligne au sol à tête de lumière, exploseur (clé, bouton sous capot, écran à barre) ; cisaillement en éclats et aciers pliés, affaissement. Options : `bench`, `explode`, `load`, `shear`, `sag`, `delays`, `run`, `lit*`, `mood`. Réutilisables : `grainCompile` (béton), `runCompile` + `morphTube` (tête de lumière sur un tube qui change de forme).
