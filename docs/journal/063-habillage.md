# 063 · habillage.js — journal

## 01/12 — la station de nuit (station.js)
- Planche avant (`.cache/planches/063/habillage/avant.jpg`, 8 instants forcés par pose et état : POSE0, hookWide, vault, empty, wide, slot calme, trace, till de jour). Le vide qui ne sert à rien : au-dessus de l'auvent dans `empty` (« Personne n'est là ») et toute la moitié haute de `wide` (« Comme à Houssen ») — la station flotte dans le noir, sans lieu autour. Les autres plans sont serrés ou intérieurs : rien à y poser.
- Touches (toutes ≥ 40 m derrière le mur de façade : rien sur le trottoir, l'aire, devant la façade ; POSE0, hookWide, vault, comptoir n'en voient rien) :
  1. le village derrière la boutique : sept maisons basses à toit raide (verre, traits `faint`, tone 0,5), z −4400 → −5800 ;
  2. un clocher plus loin (z −8200), la flèche en verre plat ;
  3. trois fenêtres encore allumées (`glow` « lamp », size 300, k 1,6) : des gens dorment là, personne ne vient ;
  4. la rue du village, deux traits au sol devant et derrière les maisons (sans eux, vues d'en haut, elles flottaient).
- Reprise 1 : premier jet à z −2500 avec des arbres en boules de verre : le village était aussi grand que l'auvent, le clocher concurrençait la station, les arbres faisaient « boules ». Village reculé, arbres retirés, clocher raccourci (1100 + 800).
- Nombres suivis : `shell` (le village s'efface avec la station), `day` (les fenêtres s'éteignent le jour).
- Image 0 : inchangée (63 % éclairé avant et après, rien dans le cadre).
- Essais faits sur une copie de l'épisode dans `.cache/` (station.js branché là seulement) : la consigne interdit de toucher station.js pendant que les actes se montent.

## À changer ailleurs
- `episodes/063-distributeur/src/station.js` (trois lignes) :
  - sous les imports : `import { dressStation } from "./habillage.js"; // the village behind the shop (docs/journal/063-habillage.md)`
  - avant `/* ── anchors ── */` : `const dress = dressStation(); group.add(dress.group); // the dressing`
  - dans `update`, juste après `if (!group.visible) return;` : `dress.update({ shell: sh, day: clamp01(p.day) }, time, px);`

## Pas au niveau
- Dans `wide`, le haut du clocher monte jusqu'au bas de l'en-tête (traits faibles : contrôle de contraste à refaire une fois branché) et le village est dans la zone haute, sous `chip-houssen`.
- La flèche garde un reflet un peu brillant ; une maison à droite de `wide` se lit sans son toit.
- Fenêtres : un point de lumière, pas une fenêtre dessinée.

Images lues : 6 (avant, après, après 2 avec zones, 2 × paire 540 px).
