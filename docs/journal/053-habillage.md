# 053 · `src/habillage.js` — journal du décorateur

Agent décorateur, 21/11. Décor habillé : `src/tram.js` (rien sur la poche, le sac, la carte, le terminal ; `terminal.js` pas touché). Planches : `.cache/planches/053/habillage/` (`avant.jpg`, `apres1.jpg`, `apres2-540.jpg`, `apres3-zones.jpg`, et leurs `essais*.json`).

## Les lignes dans le décor (trois)

`tram.js` : l'import (`import { dressTram } from "./habillage.js"`), `const dressing = dressTram(U); group.add(dressing.group);` juste après la rue, et `dressing.update(p, time, px);` dans `update`. `dressTram(U)` reçoit les uniformes du tram (`uTop` : le fondu avant l'en-tête ; `uLean` : le freinage ; `uTime`, `uPx`) : tout ce que je pose fond dans le noir avant l'en-tête comme le reste du tram. Attention au nom : `tram.js` a déjà une fonction `dress(fig, …)` ; la variable s'appelle `dressing`.

## Ce qui est posé (trois touches)

- **Les sangles** le long des deux mains courantes du plafond (une bande et un triangle arrondi, tous les 36 cm), en traits de lumière ≥ 1,9 px, encre. Elles **balancent vers +x avec `brake`** (`uSwing` 0,32 rad par unité de `brake`) et oscillent lentement d'elles-mêmes (± 0,04 rad, 1,25 rad/s, phase semée). Aucune dans le vestibule de la première porte au-dessus de toi et de l'inconnu (sa tête est sous la main courante +z), ni contre une barre ou une descente de main courante. **Vues** : la rame d'en haut (59 s) — elles disent « tram » d'un coup d'œil, sans toucher aux cartes. Suit `shell`, `brake`.
- **Les affichettes** sur les vitres à côté des deux portes (21 × 30 cm, à 1,1 m : un cadre, une feuille très pâle, la place d'un pictogramme — aucune lettre). **Vues** : le plan des portes (like, abonnement). Suit `shell`.
- **L'arrêt** sur le quai : un abri en traits de lumière (poteaux, toit, vitres en rails, banc) et son panneau éclairé tourné vers le tram (sans texte, 0,11), une lumière sous le toit (dans le fondu). Il arrive avec le quai (`x = 1800·(1 − quay)²`, comme `tram.js`), apparaît comme lui (`smooth(0, 0,3, quay)`). Placé à x −110…190 : dans le plan des portes, hors du plan du passant (`VIEW.quay` regarde x ≈ −360…−130 à cette profondeur). Suit `quay`, `shell`.

## Essayé et retiré

- **Les vitrines de la rue** (rez-de-chaussée éclairés sous les façades de `tram.js`, rejoués avec les mêmes tirages `rng(531)`, défilant avec `run`) : **toutes les caméras du tram regardent vers +z**, et à hauteur de hanche les vitres montrent le rez-de-chaussée d'en face juste sous l'en-tête : de grands blocs pâles en haut du cadre (secousse, quai, portes) et, dans la première image, une tache claire contre le bord du sac. Rien vu dans « Tram bondé » (les corps couvrent). Retirées.
- Le panneau de l'abri à 0,42 puis 0,22 : un bloc gris sous le panneau du like. À 0,11 il se tait.

## Planche avant / après

Instants (`essais.json`) : 0,04 accroche (`POSE0`), 9,3 bondé (`VIEW.wide`), 14,8 plan de ligne (pose du journal du tram), 44,2 secousse (pose du journal du tram), 59 rame, 62,6 quai, 77 portes, 84 abonnement (orbite az −118).
- **Image 0** : identique à l'avant (rien de l'habillage n'y entre) — au moins aussi forte.
- Bondé, plan de ligne, secousse, quai : inchangés (rien n'y entre).
- Rame : les sangles. Portes, abonnement : affichettes, abri et son panneau, sous les panneaux du like et du prochain dossier sans les gêner (planche avec zones). `npm run check -- 053` passe, contraste 69/69.

## Ce qui n'est pas au niveau

- Le balancement des sangles sur la secousse ne se voit dans **aucun plan prévu** : la secousse est en gros plan (`VIEW.profile`), sous la main courante. Un plan large à 44 s (`{ tx: -120, ty: 90, tz: 0, d: 900, az: -135, el: 28 }`, la rame d'en haut) le montrerait.
- Le plan des portes (77 → 88 s) reste confus avant comme après (beaucoup de verre superposé) : l'abri ne se lit pas comme un abri à 270 px, seul son panneau se devine derrière l'inconnu qui sort. C'est le cadrage de l'acte qui le réglera, pas l'habillage.
- La rue reste presque noire dans tous les plans : c'est voulu par l'axe des caméras (voir « Essayé et retiré »).

## À changer ailleurs

Rien d'obligatoire. Pour l'acte 3, si on veut voir la secousse sur les sangles : un plan large de la rame à 44,04 (ci-dessus). Pas d'air de plateau à proposer : aucune lampe derrière le sujet dans les plans qui comptent.

Images lues : 24 (avant 8, après 8, après à 540 px 4, après avec zones 4).
