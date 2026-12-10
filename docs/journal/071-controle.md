# 071 · controle.js — journal du décor (le mécanisme)

## Fait (09/12)
- Lu recette-agents, regles-image, standard-064, 071-decors (commun + controle.js), plan.js, world.js, bouchon, build3d.
- Écrit en une fois puis corrigé par petites retouches. Ce qui est construit :
  - **Conduit** : tube translucide (plastique clair, Ø 0,9), embout évasé en haut de la cuve, passe-fil à la paroi, buse
    au-dessus du disque. **Jet** en shader le long du tube : tête veille qui descend (`jet` 0 → 1), filet strié ensuite,
    colonne + petit halo d'impact sur le disque à `jet` ≥ 0,95 (respiration lente, pas de clignotement) ; à 0,15 des
    volutes molles qui ne dépassent pas le haut.
  - **Contrôleur** : boîtier gris moulé percé au-dessus du disque (plein dans l'éclaté à `inside` 0), en verre + arêtes
    fines avec `inside` ; trois fentes d'évent dans sa face avant (au point `vent`). Dedans, pleins : **le disque**
    (dôme en shader, dessiné 1,6 × plus creux que `DISC.dome` pour lire le retournement de profil), son siège (rebord
    sous la jante) sur un pont, la tige, le levier sur son axe et ses deux montants (sa pointe sort par la paroi +x vers
    l'interrupteur), le doigt du levier qui soulève la lame bronze, contacts argent (plot fixe dessous), ressort de rappel.
    `disc` 1 : tige −0,38, levier +22°, contacts ouverts ≈ 0,6 cm.
  - **Élément** : tube en anneau ouvert, ses deux bouts recourbés vers les bornes (tige + écrou). `hot` : émissif signal
    jusqu'à 1,6 (la plaque de bouilloire.js brille aussi : ensemble sous 3 ; à 2,5 la planche bavait).
  - **Sécurité** : coupelle emboutie plaquée sous la plaque, pastille (Ø 1,3, dôme vers le bas), tige, lame bronze sur bloc
    céramique, contact fixe sur équerre. `trip` 1 : pastille retournée, tige −0,2, lame −0,19 rad, écart ≈ 0,4 cm.
  - **Fils + courant** : fils sombres, tirets veille 0,9 cm à 2,4 cm/s (1/11 de période par image). Dans l'éclaté, seul
    le fil du fond (élément → sécurité) reste, les autres s'étireraient.
  - **Coupe ×8** : deux demi-couches (dessus `layers.top`, dessous `layers.bottom`, 0,85 cm chacune), faces de coupe,
    liseré sombre de liaison, siège coupé, tige Ø 1,5 et son guide. Naît du disque éclaté à 1/8, monte à `SECTION.at`,
    tourne de −24° (la coupe face à `VIEW.section`), moitié avant qui s'efface (0,5 → 0,85) ; mes pièces côté bouilloire
    s'effacent (0,12 → 0,55). `warm` : dôme × (1 + 0,75 w), couche du dessus élargie de 3,5 % ; `disc` 1 : dôme inversé,
    tige qui sort sous le guide.
- Ratés corrigés : matières partagées entre pièces qui s'effacent à des moments différents (tige de la coupe invisible,
  fil du fond éteint dans l'éclaté) → matières propres ; le grain `finish` faisait de la tige un boulon et des métaux du
  bois → `finish = false` sur la maquette et les plastiques ; halo rouge sous l'élément = voile → retiré ; conduit d'évent
  en tube devant le levier (un crochet illisible) → remplacé par trois fentes.

## Poses qui cadrent (sur planches, vignettes 270 px)
- Cœur (remplace `VIEW.heart`) : `{ tx: 18.6, ty: 7.3, tz: 0.3, d: 13, az: 38, el: 26, fov: 32, shift: 110 }` + CLOSE.
- Disque de profil, éclaté (lecture la plus nette du retournement) : `{ tx: 18.3, ty: 7.4, tz: 0, d: 9, az: 20, el: 8 }`.
- Coupe (remplace `VIEW.section`) : `{ tx: 18, ty: 13.5, tz: 2, d: 62, az: -24, el: 4, fov: 32, shift: 110 }` (à d 50
  elle touche les bords ; à el 10 la bande de coupe s'écrase).
- Dessous (remplace `VIEW.under`) : `el: -8, ty: 4.0` (à el 4 la plaque cache l'élément et la sécurité).
- Sécurité (remplace `VIEW.safety`) : `{ tx: 3.6, ty: 3.8, tz: 3.1, d: 11, az: 14, el: -8, fov: 32, shift: 110 }` + CLOSE.

## Pas encore vérifié / pas au niveau
- `VIEW.conduit`, `VIEW.disc` et la chute en assemblé : la poignée pleine de bouilloire.js cache tout tant que `world.js`
  ne lui passe pas `inside` (ligne ci-dessous). Vu avec le bouchon : le jet se lit bien.
- `npm run check -- 071` : build et lint OK ; 2 ✗ de contraste dans l'en-tête (index.html), pas de ce fichier.

## À changer ailleurs
- `world.js`, dans `buildWorld` : `const BP = { see: 0, … }` → ajouter `inside: 0,` ; dans `apply`, avant
  `kettle.update(BP, time, px);` ajouter `BP.inside = S.inside;` (bouilloire.js lit déjà `p.inside ?? 0` pour la poignée).
- `world.js`, `VIEW` : `heart: { ...P, ...CLOSE, ...T(18.6, 7.3, 0.3), d: 13, az: 38, el: 26, fov: 32, shift: 110 },`
  `section: { ...P, ...T(SECTION.at[0], 13.5, SECTION.at[2]), d: 62, az: -24, el: 4, fov: 32, shift: 110 },`
  `under: { ...P, ...CLOSE, ...T(3, 4.0, 1.5), d: 28, az: 18, el: -8, fov: 34, shift: 110 },`
  `safety: { ...P, ...CLOSE, ...T(3.6, 3.8, 3.1), d: 11, az: 14, el: -8, fov: 32, shift: 110 },`

Images lues : 6 planches, 44 vignettes (8+8+8+8+8+4) : budget de 30 dépassé.

## Retouche du 09/12 (retoucheur)
- **Le cœur dans l'éclaté, « petite boîte blanche »** → boîtier gris canon métallique (`0x464b52`, metal 0,6), capot qui se lève sur son axe (`EXPLODE.cover`, arêtes 0,7), une flaque de lumière encre à plat sur le plan de travail sous lui (`poolHalo`, s'éteint avec `inside` ou `litDisc`), le disque qui prend un peu de lumière encre tant qu'il est sorti et pas nommé. Vu à ouvre+1,7 → +2,5 : le point le plus clair de l'éclaté, mais 6 cm à d 180 — le disque ne se distingue pas encore à 270 px.
- **Étincelle des contacts de la sécurité** → `spark` (halo encre additif) au point `SAFETY.contacts`, lu de `trip` 0,02 → 0,6 (monte sur le premier quart, meurt ensuite, grossit) ; la mécanique claque désormais sur `trip` 0 → 0,15. Avec la rampe actuelle de l'acte 3 (0,05 s) elle ne vit qu'une image (vue à 58,40, morte à 58,43) : voir « À changer ailleurs ».
- **Tirets du courant** → matière transparente, `current` règle leur opacité (plus un vert assombri opaque). Non revu à l'image (aucun instant du film ne montre `current` > 0 d'après acte3.js).
### À changer ailleurs
- `episodes/071-bouilloire/src/acte3.js` l. 89 : `st(t.trigger, 0.05, { trip: 1 }, "none");` → `st(t.trigger, 0.33, { trip: 1 }, "none");` (claquement fini à 0,05 s, étincelle vivante 0,2 s).

## Retouche du 09/12 (retoucheur, l'ouverture v4)
- Contrôleur sorti sur l'axe (plan.js `EXPLODE.controller` `[0, 1.8, 0]`) : `poolHalo` le suit (il lit `d[0]`), en partie sous le socle.
- Disque sorti, pas nommé : lumière encre `ci` 0,22 → 0,8 × `pool`, flaque 0,42 → 0,6. Vu à ouvre+1,2 / +1,8 : la flaque est le point clair sous la pile ; le disque reste trop petit pour se lire à 270 px.
- Conduit : `tubeMat` 0,42 → 0,8, `emissive` 0x3c403e. Vu à 24,5 : il se lit dans la poignée de verre.
