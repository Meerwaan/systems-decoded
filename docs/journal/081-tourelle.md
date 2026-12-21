# 081 · tourelle.js — journal

**Construit** : une seule tourelle, celle du 080 découpée (rien n'est échangé à l'ouverture : à `explode` 0,01 rien n'a encore bougé). Mât (semelle, platine boulonnée, goussets, trappes, collier), caisse (plancher, deux montants arrière, vitre fumée côté route, flanc peint à ouïes), capot, façade (deux montants, vitre), porte vitrée au dos, glissières télescopiques. Quatre organes pleins : antenne (32 carreaux cuivre mat), caméra (corps usiné, bague moletée, puits noir), projecteur (ailettes, 24 petites lentilles), calculateur (rack sombre, carte claire à pistes, radiateur, ardoise). Quatre câbles suivent les pièces (Bézier dans le shader).

**Vitres fumées vraies** : les organes se devinent derrière, à l'arrêt ; plus de faux objectifs peints. Le dos est vitré aussi : en porte peinte, la tourelle devenait une boîte pâle dans `POSE0`.

**Courses** (`GO`, en tête du fichier ; `EXPLODE` et `ORGANS` de `plan.js` ne sont plus lus). Ordre gardé : façade, capot, porte, antenne, caméra, projecteur, calculateur. Deux changements : le calculateur AVANCE (z +75, il était caché dans la caisse) ; l'éclaté se voit de dessous, sur le ciel (el -10), avec des écarts en hauteur : pièces 30 % plus grandes qu'en vue plongeante (cadrages cherchés par calcul, `.cache/planches/081/tourelle/opt.mjs`).

**État** : `explode` · `hiAnt hiCam hiPro hiCpu` (avance 6 cm, monte dans ses propres couleurs, le reste baisse de moitié) · `feed` 0 -> 0,6 deux filets courent dans les câbles, 0,45 -> 1 deux traces se dessinent sur l'ardoise · `keep` la sienne et les filets s'éteignent, la tienne prend la couleur de `guilt` et sort vers la caméra · `burst` · `bench` (clé 2,5, contre-jour et bleu baissés, halo de brume derrière les pièces). `wave` et `dark` : rien ici.

**Raté, corrigé** : reflet bleu dans la vitre (lumière `fill`) et point blanc dans la vitre au flash (lampe passée derrière) ; façade et projecteur faisaient de l'ombre au calculateur (plus d'ombre portée pour eux) ; trace rouge additive délavée sur la carte claire.

Planches : `.cache/planches/081/tourelle/` — p4, p10 la cascade ; p5 les gros plans ; p9 grand format.

## À changer ailleurs
`world.js`, `VIEW` (remplacer ; `camera` est une pose neuve) :
```
  exploded: aim(H(0, -6, 60), H(-318, -97, 467), { fov: 37.7, shift: 2, side: 195 }),
  antenna: aim(H(0, -46, 164), H(-112, -39, 330), { ...CLOSE, shift: 70, side: 10 }),
  camera: aim(H(0, 63, 132), H(-121, 45, 257), { ...CLOSE, shift: 60 }),
  optics: aim(H(0, 34, 122), H(-119, 21, 263), { ...CLOSE, shift: 60, side: 10 }),
  brain: aim(H(0, -3, 66), H(-147, -16, 268), { ...CLOSE, shift: 20, side: 10 }),
  window: aim(H(0, 2, 30), H(-169, -31, 300), { ...CLOSE, shift: 10 }),
```
`acte2.js` (la caméra part 0,07 s AVANT la façade, sinon celle-ci sort du cadre à droite) :
```
  shot(t.explode - 0.07, 0.95, VIEW.exploded, "power3.out");  st(t.explode, 1.3, { explode: 1 }, "none");
```
puis poussée continue vers `VIEW.antenna` ; caméra = `VIEW.camera`, projecteur = `VIEW.optics`.
`docs/081-decors.md`, `plan.js` : `EXPLODE` peut être supprimé de `plan.js` et de l'import / export de `world.js`.
