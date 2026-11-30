# 060 · `src/acte2b.js` — le principe et le repos (`toprincipe` 30,61 → `tozero` 46,21)

## Lu
recette-agents, recette-actes, regles-image, 060-actes (haut + ma section + couture), 060-actes-maj, world.js, main.js, index.html (étiquettes), journaux model / couloir, API direct.js / blocks.js (`cut`, `path`, `punch`, `chip`, `keyFigure`, `benchCut`), forme 017/acte2. Mots de la voix lus dans `gen/episode.data.js` (instants réels).

## Monté (un plan par phrase)
- **30,61 « Pourquoi ça marche ? »** — coupe à la maison, raccord sur la bobine : `COIL_H` = `VIEW.coil` porté à `HOME`, visé 1,6 cm plus bas (sur l'établi `heart` soulève la bobine de 1,6) ; `STAGED` + `xray` 1, `shell` 0,3, `halo` 1, `mood` 0, `litCoil` 1 qui s'éteint (31,0 → 31,7). Lent tour autour de la bobine.
- **31,80 « Un petit courant en commande un gros. »** — le même mouvement recule (`D.path`, par rapport) jusqu'à `WIDE` (Linky en bas à gauche, le tableau en haut à droite, les fils fins entre eux) ; « petit » : `dry` 1 (le relais du Linky) puis `cmd` 0 → 0,86 (2 A → Linky → remonte au contacteur) ; `chip-commande` de « courant » à 33,82 ; « gros » : léger glissement à droite, la ligne 20 A (gaine sombre et épaisse) sous le tableau.
- **34,00 « Le compteur ne commande que la bobine. »** — retour serré sur le contacteur de verre (`CLOSE_H`, plus bas et plus de côté que la coupe) ; `cmd` 0,86 → 1 (dans la bobine) ; « bobine » (35,32) `coil` 1 : son champ.
- **36,00 « Et la bobine ferme la ligne de 20 ampères : le chauffe-eau. »** — « ferme » (36,68) `shut` 1 + `clack` (les quatre éclats, caméra presque immobile : le moment se voit en entier) ; la tête épaisse part (`power` 0 → 0,5 jusqu'à 37,17, hors champ dans le mur) ; **coupe sur « la ligne » (36,92)** vers `TANKV` (le bout de la ligne qui descend le mur du fond et entre dans le capot, la résistance à droite) : raccord sur la tête qui continue ; chiffre géant **20 ampères** (« La ligne du ballon », encre, posé 37,21, sorti 38,64) au-dessus, la résistance et le capot dessous (y ≈ 800–1250) ; la ligne s'allume en descendant (0,5 → 1, 37,17 → 38,20) ; « chauffe-eau » (38,28) `hot` 1, `convect` 0,6, punch (relâché à 38,86). Lente poussée qui entre lancée dans la coupe.
- **38,945 « Ton compteur suit un calendrier : 8 heures creuses par jour. »** — coupe à l'établi (`BENCHED` + `xray` 0,7 : l'écorché), `BW` (cadran en haut, contacteur dessous) ; `hc` 0 (midi est en heures pleines sur le calendrier d'origine) ; `hour` 12 → 36 en ligne droite de « suit » à 42,05 : l'aiguille entre dans les huit cases de nuit (22 h) à 40,55, **dans le souffle avant « 8 »** → `dry`/`cmd`/`coil` 1, `shut` 1 + `clack`, `hc` 1 ; elle en sort (6 h) à 41,41 → tout retombe, `hc` 0. L'en-tête dit creuses / pleines avec le cadran.
- **42,12 « Enedis le fixe, pas toi. »** — `litLinky` 0,5 (à 1 le boîtier pâle devient une tache menthe) ; la caméra monte le long du câble d'arrivée (`UP`, en contre-plongée), le câble file vers le haut du cadre.
- **43,84 « Et quand le réseau a besoin de toi… il le réécrit. »** — `downlink` 0 → 1 (43,92 → 45,42) : l'anneau veille descend le câble, la caméra descend avec lui jusqu'au cadran (`DIAL`) ; « réécrit » (45,72) `plage` 1 en 0,3 s, les trois cases sautent à midi sous l'aiguille, `hc` 1 (« creuses ») ; punch relâché à 46,18.
- **Couture** : BENCH, `DIAL` → `{ d: 39,5, az: −16, el: 6 }` à 46,21, `plage` 1, `hour` 36 (12:00:00), `hc` 1, `mood` 0, `xray` 0,7, rien qui coule.

## Poses (vérifiées sur planche)
- `COIL_H = { ...VIEW.coil, tx: HX + 0, ty: HY + 5 − 1,6, tz: HZ + 3 }`
- `WIDE = { tx: HX − 15, ty: 144, tz: 2, d: 252, az: −30, el: 5, fov: 30, shift: 200, side: 50, dof: 0 }`
- `CLOSE_H = { tx: HX, ty: HY + 3,8, tz: CZ − 0,5, d: 44, az: −66, el: 3, fov: 30, shift: 20, dof: 8 }`
- `TANKV = { tx: −20, ty: 196, tz: −114, d: 290, az: −30, el: 2, fov: 30, shift: −15, dof: 0 }` (la résistance sous un chiffre géant)
- `BW = { tx: 2,7, ty: 15, tz: 3, d: 94, az: −46, el: 12, fov: 30, shift: 70, side: 30, dof: 0 }`
- `UP = { tx: 2,7, ty: 32, tz: 3, d: 48, az: −24, el: −8, shift: −60 }`
- `DIAL = { ...VIEW.dial, d: 41, shift: 20 }` : à `VIEW.dial` (d 34, shift 40) le haut pâle du Linky passe derrière l'en-tête et `check` échoue au contraste (45,87 s, quatre libellés).

## Planches (26 images lues sur 26)
- p1 (8) : le suivi de la tête de 36,6 à 38,3 (comme l'acte 1) était un flou de mouvement illisible à 36,72 et presque noir à 37,40 ; le « 20 » couvrait la résistance à 38,45. → coupe sur « la ligne » vers `TANKV`, la caméra reste sur les contacts jusqu'au clac.
- p2 (8) : `xray` 1 et 0,7 identiques à 270 px sur le gros plan (gardé 1, comme le plan). Clac lisible (quatre éclats). `TANKV` : la ligne qui s'allume en descendant, la résistance rouge sous le chiffre — le meilleur plan de l'acte.
- p3 (8) : le repos se lit (cadran, cases, aiguille, « creuses / pleines »). `litLinky` 1 trop fort ; cadran trop bas à 42,6.
- p4 (2) : corrections vérifiées.

## Ce qui n'est pas au niveau
- 30,6–31,5 et 34,5–36,9 : deux gros plans du même contacteur de verre, proches. Le filet qui « entre dans la bobine » ne se voit pas (le bout du fil de commande est caché sous le bornier) ; le champ de la bobine (35,32) n'est qu'une lueur douce.
- 33,0–33,9 (`WIDE`) : le contacteur n'est qu'un module au bord droit du tableau ; la moitié haute du cadre est noire.
- 37,2–38,6 : la descente de la ligne passe derrière le « 2 » du chiffre géant (à gauche) ; le bas de la ligne, le coude et le capot sont dessous.
- 40,5–41,4 : sur l'établi, le contacteur fermé est petit (≈ 60 px à 270) : c'est le fil vert allumé et la lueur de ses pièces qui le disent. L'horloge de l'en-tête tourne à ≈ 9 h/s (les chiffres défilent) : à surveiller dans `qa` (scintillement).
- Le raccord de 30,61 n'est pas vérifié contre la dernière image de l'acte 2 (monté en même temps) : il suppose `VIEW.coil`, `heart` 1.

## Sons (pour le monteur-son ; rien d'écrit dans `episode.json`)
- 30,61 coupe maison (souffle 30,00 → 30,73).
- 31,90 le relais du Linky se ferme — sur « petit » : à avancer dans le souffle 31,52 → 31,80, ou rien.
- 31,96 → 33,92 le filet veille court (léger) · 35,30 le champ de la bobine (souffle 35,64 → 36,00).
- 36,58 → 36,73 les contacts claquent, éclats (souffle 36,84 → 36,92) · 36,92 coupe vers le ballon.
- 37,17 → 38,20 la tête épaisse descend le mur du fond et entre dans le capot · 38,26 la résistance passe au signal (souffle 38,60 → 39,06).
- 38,945 coupe vers l'établi (souffle) · 39,48 → 42,05 l'aiguille fait le tour du jour.
- 40,55 le contacteur claque sur l'établi (souffle 40,28 → 40,65) · 41,41 il retombe (sans éclat).
- 43,92 → 45,42 l'anneau descend le câble · 45,70 → 45,98 les cases sautent à midi (souffle 46,12 → 46,21, juste avant la coupe de l'acte 3).

## À changer ailleurs
- `world.js` · `VIEW.dial` (facultatif, pour que la couture porte un nom juste) : `dial: { ...P, ...CLOSE, tx: LINKY.bench[0], ty: LINKY.bench[1] + LINKY.screen.y, tz: 5.5, d: 41, az: -18, el: 6, fov: 30, shift: 20 },` — à `d` 34 / `shift` 40 le haut du Linky passe sous l'en-tête et le contraste échoue. Mon acte finit sur `{ ...VIEW.dial, d: 39.5, az: -16, el: 6, shift: 20 }` : l'acte 3 raccorde l'anneau de la France sur celui-là.
- Rien d'autre.

## Retouche du 28/11 (retoucheur ; 3 planches, 3 images lues)
- **31,6 s heurté (qa 19,4)** : le recul ×7 bobine → `WIDE` en 1,8 s, démarré presque à l'arrêt à 31,45. → **coupe** `wCut = t.petit − 0,26` (31,70, « Un » à 31,80) vers `WIDE0 = { ...WIDE, d: 266, az: −33 }` ; avant, le lent tour autour de la bobine continue (clé `{ az: −51,8, d: 37,6, el: 13,2 }` à la coupe) ; après, `WIDE0` → `WIDE` en poussée lente, puis la suite inchangée (« gros », `CLOSE_H`, clac, coupe ballon). Vérifié à 31,40 · 31,667 · 31,70 · 32,5 : la coupe tombe entre deux images consécutives, aucune image mêlée. Le score de `qa` reste à lire sur le prochain brouillon.
- **43,5 « pas toi »** : le Linky pâle sous 1186, le haut vide. → `UP = { tx 2,7, ty 27, tz 2, d 132, az −24, el 2, shift 208 }`, clé d'« Enedis » `{ ty 21, tz 2, d 106, el 4, shift 120 }` : le Linky entier ≈ 640–1140, son câble monte au-dessus jusqu'en haut ; la descente de l'anneau se voit en entier (lent tour jusqu'à `az −15`) ; puis **coupe dans l'axe** sur `DIAL` à `dCut = t.reecrit − 0,38` (45,34, « il » à 45,44) au lieu de la poussée ; `DIAL` → couture inchangée (46,21). Vérifié à 42,6 · 43,5 · 44,3 · 45,0 · 45,30 · 45,367.
- Reste : sous le Linky, le contacteur écorché (sombre) passe sous les sous-titres de 42,1 à 45,3 ; `npm run camera` : 169 °/s à la seconde 34 (la poussée `WIDE` → `CLOSE_H`, hors liste) — à lire dans le `qa` du prochain brouillon.
- `npm run check -- 060` passe.
