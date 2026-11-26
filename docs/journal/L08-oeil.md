# L08 · oeil.js — journal (agent decor)

2026-11-25. Fichier : `episodes/L08-lentille-de-contact/src/oeil.js` (l'œil aux rayons X + la maquette du filet). Planches : `.cache/planches/L08/oeil/`.

## Ce qui est construit (premier jet, écrit en une fois)

- **L'œil** (origine au centre du globe, regarde −x, nez −z) : sclère (verre, `through` 0,22), cornée (verre plus dense ; en coupe, un croissant plein, le gris le plus clair), iris (anneau plein sombre), tout en **deux moitiés** : la coupe (`cut`) efface la moitié z ≥ 0 en fondu et fait apparaître les faces de coupe pleines (sclère et paupières gris moyen, cornée gris clair, iris sombre, larmes pâles translucides). Les moitiés gardées baissent à 40 % en coupe : ce sont les faces qui portent la coupe.
- **Les paupières** : une bande de la sphère autour de l'œil, recalculée sur `blink` / `shut` (marge qui descend en suivant le globe ET la bosse de la cornée, coins fixes aux canthus ±62°), une lèvre arrondie à la marge, l'intérieur qui s'écarte du globe vers le fond (le cul-de-sac est profond, 1,1 cm à l'échelle) ; 30 cils en haut, 16 en bas (traits 1,9 px, courbés vers l'extérieur) ; le ménisque de larme (trait clair) le long des deux marges.
- **La conjonctive en coupe** : un trait du limbe le long du globe jusqu'au repli, le U du repli, retour le long de l'intérieur de la paupière jusqu'à la marge ; le sac entre les deux est une bande veille (6 % → 38 % avec `fornix`), le trait passe d'encre à veille et s'épaissit.
- **Les larmes** : en coupe, film nu (0,12) ou, lentille posée, film sous la lentille (jusqu'à la courbe arrière SOFT) et film devant ; en 3D, un reflet qui coule lentement vers le bas (shader additif sur la cornée ou sur la face avant de la lentille).
- **Les vaisseaux** : 24 boucles au limbe (encre, toujours, jamais sur la cornée), 36 pousses signal qui avancent vers le centre avec une tête lumineuse (`vessels`), décalées entre elles.
- **L'oxygène** : 120 paires veille ; chacune a un cycle fixe (12–17 s) : l'air (3,5–4,5 cm/s), le film (lent, rétrécit à 55 %), la lentille, le film arrière, la cornée, puis s'éteint ; `through` est une porte par molécule (0,33 = un tiers passe), lissée pour qu'aucune ne saute ; `shut` : l'air est remplacé par la paupière fermée et un tiers seulement entre. En coupe, les molécules vivent dans une tranche juste devant le plan.
- **Le siège** : selon `kind` (SOFT −9,64 sur la sclère, PMMA −11,65 sur la cornée, GLASS 1888 −6,75 sur le blanc), `decenter` vers la tempe, `slip` jusqu'à 50° vers le haut (bord haut de la lentille à 85,7°, avant le repli à 87,7°), un clignement la soulève de 2,5°.
- **Le doigt** : un index tourné (phalanges, deux articulations renflées, bout arrondi, aplati), un ongle en verre plus dense, les plis des articulations ; la pulpe tourne de « vers le haut » à « face à l'œil » ; la lentille posée **concave vers le haut, dôme sur la pulpe** (comme le dit `plan.js`) : `A.fingertip` a son +y DANS la pulpe ; avec `finger` 1, `onEye` amène la pulpe contre la face avant de la lentille posée (le transfert), puis `finger` → 0 retire le doigt.
- **Le visage** : la tête de verre (SKULL du 055) ×10, ramenée dans le repère de l'œil (œil gauche), un masque : l'orbite enfoncée en douceur derrière l'œil, le côté lointain aplati en plans (tempe z 23, au-delà du nez z −46, derrière x 24).
- **La pluie** : 64 gouttes (traînées claires) qui tombent en biais et finissent sur le visage (sommets tournés vers le haut) ou sur l'œil.
- **L'amibe** : une cellule signal translucide aux cinq pseudopodes lents (sommets recalculés, normales sans allocation), un noyau sombre ; 1 dans une goutte posée haut sur la lentille, 1 → 2 elle contourne le bord de la lentille et se plaque, aplatie (épaisseur ×0,1), entre la face arrière et la cornée à y 2.
- **Le filet** (bloc de verre 32 × 20 × 20, arêtes fines) : 16 chaînes de 16 perles (marches aléatoires semées) + 30 molécules libres ; `chain` 0 → 1 chaque chaîne pousse depuis son déclencheur, 1 → 2 des ponts sombres (tige + nœud) ; `trig` : chaque déclencheur (gris moyen, devant sa chaîne) étincelle à son seuil puis reste éveillé ; `soak` : 160 molécules d'eau (V de trois sphères) et le bloc qui gonfle de 72 % à 100 % ; `sil` : perles 3 à 12 d'une chaîne sur deux en gris froid ; `o2net` : 10 paires lentes en zigzag (eau) → 24 rapides le long des chaînes de silicone ; `block` : un trou de 3,9 cm, ses perles s'effacent, six paires signal le tiennent ouvert ; `leach` : les libres sortent par la face la plus proche ; `wetting` : une calotte d'eau de même volume, 115° → 18°.

## Planches

1. `b1.jpg` (8) : construit et dessiné. Défauts vus : une tache blanche à la cornée (verre de cornée trop chaud + la lentille, enduite, de `lentille.js`) ; le masque du visage déchiqueté (triangles retirés) et gris ; en coupe, la demi-sphère gardée se lit comme une boule ; `fornix` trop large pour lire le U. Corrigé : cornée plus froide (rim 0,72, spec 0,42), reflet de larmes divisé par deux, moitiés gardées à 40 % en coupe, masque par enfoncement lisse et plans, molécules plus grosses (0,3) et plus nombreuses (120).

2. `b2.jpg` (8) : la cornée ne brûle plus ; le pli se lit (bande veille fermée en U). Défauts : visage gris plein (reflet du softbox étalé sur une grande surface), cils qui flottent en coupe, cornée et lentille trop proches en coupe, filet = nuage. Corrigé : visage `spec` 0,14 ; cils et ménisque éteints en coupe ; faces de coupe plus sombres (cornée 0xa6abaf, sclère 0x7d8287, paupière 0x63686d, iris 0x34383c) ; filet plus lisible (voir 4).
3. `b3.jpg` (8) : visage = tête de verre lisible ✓ ; coupe cornée + `starve` ✓ (croissant épaissi) ; amibe dans sa goutte ✓, plaquée ✓ (trop fine : épaissie à ×0,17) ; filet encore un nuage. hook1 à az −28 : l'iris ne se voit toujours pas, l'œil se lit par les cils seulement.
4. `b4.jpg` (6) : **traits de marge des paupières** (la ligne avant de chaque lèvre) : l'amande de l'œil se lit enfin de profil ✓. Filet : 12 chaînes de 20 perles moins tordues, 80 molécules d'eau plus petites et translucides, lueurs des déclencheurs réduites (pic puis 12 %) : chaînes de perles lisibles ✓, filet avec ses maillons froids et l'oxygène qui court dessus ✓. Le trou (`block`) se lisait mal (petit, de biais) : **agrandi à l'aveugle** après la dernière planche (rayon 4,5, face caméra, 8 paires signal plus grosses) — à vérifier.

30 images lues (budget atteint). `npm run check -- L08` passe (le ✗ de contraste à 164 s vient d'un texte de `index.html`, pas d'ici).

## Poses qui cadrent (prêtes à coller dans `VIEW`)

```js
hook1: { ...P, tx: AX + 1.7, ty: 0.5, tz: 0, d: 46, az: -20, el: -5, fov: 40, side: 0, ...SHARP }, // l'œil ≈ 45 % de la largeur, l'amande des paupières, l'O2 qui entre depuis la gauche
fornix: { ...P, tx: -5, ty: 9, tz: 0, d: 34, az: 0, el: 2, ...CLOSE }, // cut 1, fornix 1 : la paupière coupée, le sac veille, le U du cul-de-sac
filet: { ...P, tx: 0, ty: FILET.at[1], tz: 0, d: 70, az: -30, el: 12, ...SHARP }, // le bloc à ≈ 50 % de la largeur (à 96 il est trop petit)
```
Tiennent tels quels : `eye34`, `eyeWide` (face 1, rain 1), `sectionCornea`, `colle`, `cornea`, `filetClose`.

**hook1, état à tenir** : `{ ...AT.oeil, onEye: 1, o2: 1, through: 1, tears: 1, face: 0, mood: 1 }` — elle bouge par son sujet dès l'image 1 (les paires d'oxygène à 3,5–4,5 cm/s, ≈ 5 px par image, et celles qui ralentissent dans la cornée). `face` 0 : à 0,4 le masque de verre fait un voile gris sur la gauche, là où arrive l'oxygène.

## Pas encore au niveau (dit franchement)

- Le doigt avec la lentille dessus n'a pas été vu (planche 2 : le doigt se lit, la lentille au bout non) ; le transfert (`finger` 1 + `onEye` 0 → 1) jamais regardé.
- hook2 (de l'intérieur de l'œil), `shut` (la nuit, un tiers), `decenter`, `through` 0 → 1 en mouvement : écrits, pas regardés.
- De profil, le bord arrière des paupières (elles vont jusqu'au repli + 6°) dessine un trait vertical sur le globe : l'œil a un air de casque.
- La lentille de `lentille.js` (vernie, `env` 1,6) est un disque très clair sur `eye34` : c'est elle qui domine l'œil de trois quarts, pas la cornée.

## À changer ailleurs

- `world.js` · `FIRST` : `face: 0.4` → `face: 0` ; `VIEW.hook1`, `VIEW.fornix`, `VIEW.filet` : les trois lignes ci-dessus.
- `docs/L08-decors.md` · oeil.js, nombres lus : ajouter `kind` (le siège dépend de la lentille : SOFT sur la sclère, PMMA sur la cornée, GLASS sur le blanc).
- `docs/L08-decors.md` / `docs/L08-actes.md` : **`wetting` 0 = pas de goutte** (REST la laisse à 0 dans toutes les scènes du filet) ; 0,05 la goutte posée qui perle (silicone), 1 étalée. Un chapitre qui montre la goutte qui perle écrit `wetting: 0.05`.
- `docs/L08-decors.md` (et le commentaire de `world.js` si besoin) : `A.fingertip` a son +y **dans** la pulpe (la lentille dôme sur le doigt, concave vers le haut, comme `plan.js`) ; « +y hors de la pulpe » montrerait la lentille à l'envers.
