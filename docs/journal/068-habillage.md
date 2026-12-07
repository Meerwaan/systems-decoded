# 068 · `src/habillage.js` — journal du décorateur

Agent décorateur, 07/12. Ciel et Phénix. Planches : `.cache/planches/068/habillage/` (`avant-apres.jpg` : avant en haut, après en bas, mêmes 8 instants ; `gros-av-ap.jpg` : POSE0, phenix, probe à 405 px ; `t2.jpg` avec en-tête et zones ; `t3.jpg` phenix peint / rayons X à 270). Projections : `proj.mjs`, `arc.mjs`, `dir.mjs`, `unproj.mjs` (même dossier). 7 images lues.

## Ce qui est posé

- **Une traînée de condensation très haute** (≈ 32° au-dessus de l'horizon, derrière à droite), dessinée à l'infini comme le dôme (renderOrder −19, liste opaque, additive, sans profondeur : jamais devant un avion ; fondue sous l'en-tête). Tête fine et vive (le liner au soleil), queue qui s'élargit (1,4 → 15 px de demi-largeur) et s'éteint. Ink. Raison : le vrai ciel de fin de journée en altitude, le trafic, l'échelle en kilomètres. Vue **seulement** dans `VIEW.phenix` (au-dessus de la silhouette, peint comme aux rayons X) — vérifié par projection sur POSE0 et les 18 poses de `VIEW`.
- Suit `shell` (accrochée au groupe du Phénix : partie quand il s'efface). Immobile : en mouvement, les filets de ciel.js filent et elle reste, c'est la parallaxe qui la met loin.
- Accroche : `phenix.js`, trois lignes (import l. 32, `dressSky()` + `group.add` l. 191, `dress.update` l. 587). `SD_KIT='{"habillage":0}' npm run look` tire la planche « avant ».

## Essayé et retiré

- **T1, une traînée basse à droite de l'image 0** (entre le tuyau et le bord, au-dessus de la brume) : à 270 px, un trait de plus parmi les filets d'air de ciel.js, rien de « loin » ; sur `VIEW.probe`, elle finissait contre le tuyau. Retirée : l'image 0 reste celle d'avant.
- **Le second Rafale en attente** (proposition de l'architecte) : **pas posé**. Aux vraies places d'attente (derrière la nacelle droite, ou en observation à gauche-arrière, ATP-56), il sort de POSE0, `linked` et `wide` (cadres portrait étroits : ≈ 23° de large) ; là où il entre (`chase`, en haut ; `phenix`), il tombe dans l'en-tête ou la zone haute du chiffre géant « ≈ 500 », et à 80–140 m, au téléobjectif de ces poses, il fait 27 à 44 % de la largeur : un second héros, pas une vie lointaine. Pour qu'il entre dans `linked` sans toucher le Rafale, il faudrait le poser sous le fuselage du Phénix, en avant : faux.

## Pas au niveau

- La traînée ne paie qu'un plan (21–24 s) et, à 270 px sur l'image fixe, se distingue mal d'un filet d'air : c'est en mouvement qu'elle se lit comme lointaine. À juger sur le brouillon ; si elle se confond, retirer les trois lignes de `phenix.js`.
- La planche avant / après n'est pas propre hors du plan `phenix` : `ciel.js` a été retouché par un autre agent entre les deux tirages (horizon, nuages, cadrages `linked` et `chase`).

## À changer ailleurs

- Rien d'obligatoire. Si l'on veut le ciel lointain hors du groupe du Phénix (gros plans où `shell` 0) : déplacer les trois lignes de `phenix.js` vers `ciel.js` (`import { dressSky } from "./habillage.js";` · `const dress = dressSky(); group.add(dress.group);` dans `buildCiel` · `dress.update({ shell: 1 }, time, px);` dans son `update`) — une fois sa retouche finie.
