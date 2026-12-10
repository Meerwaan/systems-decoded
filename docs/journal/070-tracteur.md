# 070 · tracteur.js — journal du décor

Agent décor, 08/12. Fichier : `episodes/070-obus/src/tracteur.js`. Planches : `.cache/planches/070/tracteur/`.

## Construit (premier jet, une écriture)

- Peinture maison (`paint`) : un seul programme pour tout le plein ; le soleil bas (`SUN`) en lumière propre sur les faces tournées vers lui, liseré clair côté soleil (contre-jour), poussière de terre sur le bas, stries de polissage sur l'acier du soc, coupe (`cut`) qui retire z > 0 et noircit l'intérieur.
- Tracteur : roues arrière Ø 170 à crampons en chevrons (21 paires), jantes grises embouties, roues avant, ailes, capot profilé (nez arrondi, calandre à lames, phares éteints), masses avant (8 plaques), réservoir, cabine (4 montants, vitres sombres à 58 %, toit, rétros, feux de toit, siège, volant), marchepied, échappement vertical avec pare-chaleur et clapet qui bat, attelage trois points posé à chaque image entre tracteur et charrue.
- Charrue portée trois corps (classique, sans jumeaux réversibles) : tête d'attelage, poutre diagonale, corps (soc poli, versoir vrillé et creusé poli devant / peint sombre derrière, contre-sep, sep, étançon). Près de l'obus (`advance` > −40) le cadre se cabre de 8,5° autour de l'attelage : la pointe du soc arrière arrive exactement sur `HIT` à 0 ; les corps du milieu et de l'avant restent à profondeur de travail.
- Gerbe : 64 mottes (balistique, seuil par motte, deux tiers basses autour de l'impact, rien vers la fusée), 26 bouffées de poussière dorée (plus claires entre l'œil et le soleil), 3 étincelles le long du tranchant du soc.
- Fumée : 22 bouffées pulsées + deux dernières bouffées liées à la chute d'`engine`.
- Toi (verre, `shell`, mains réelles) : assis au volant (`you` 0), accroupi la main à 6 cm au-dessus de la rouille (`reach` 1), deux pas en arrière téléphone à l'oreille (`call` 1).
- Démineurs : fourgon sombre sans inscription à ≈ 27 m côté soleil, deux figures pleines gris moyen, casque, gilet, une mallette, qui marchent de la porte latérale jusqu'à ≈ 1,5 m du piquet.
- Piquet de bois à ≈ 1 m de l'obus (−20, 0, 90), fanion signal qui flotte.

## Planches (12 lues + 064 et p4 de l'architecte)

- p1 : tracteur reconnu dès le premier jet ; corps de charrue = des dalles grises, reflets roses (vernis + lumière de contour signal du plateau), étincelles qui bavent, vue `cab` de VIEW prise dans la vitre.
- p2–p3 : la charrue réversible (corps jumeaux à l'envers) encombre toutes les vues basses → charrue portée classique. Stries de polissage = moiré → retirées (0,06 sur le soc seul).
- p4–p5 : au cabrage rigide, le corps du milieu sortait de terre derrière l'obus (bloc sombre) → seuls le cadre et le corps arrière se cabrent, le milieu et l'avant restent à profondeur de travail (leurs étançons s'allongent). Versoir refait en cylindroïde vrillé et creusé : il se lit comme un versoir.
- p6–p7 : démineurs en verre invisibles à 15 m en plein jour → pleins, gris moyen mat (comme l'équipage du 064). Main « moufle » = un œuf → mains `real` (doigts ouverts au-dessus de la rouille). Candidate E (tracteur derrière, az 84) rejetée : obus vu de nez, dessous du tracteur, 24 % éclairé.
- p8–p12 : fumée invisible (même valeur que le ciel du crépuscule) → gris chaud plus clair que le ciel, dorée à contre-jour : visible. Coupe : le tracteur coupé en deux faisait une masse noire → il reste entier et roule sur la ligne de surface de la tranche.
- `check` passe (070, 08/12).

## Poses (prêtes à coller dans VIEW)

- hook : `POSE0` (B) tient : 61 % éclairé à 0,04 s, 62 % à 0,3 s ; C : 37 %.
- cab (le moteur, la fumée, toi assis derrière la vitre) : `{ ...P, tx: -330, ty: 250, tz: -40, d: 520, az: -30, el: 4, fov: 36, shift: 0 }`
- tracteur entier à contre-jour, fumée : `{ ...P, tx: -250, ty: 170, tz: -20, d: 850, az: 8, el: 3, fov: 36, shift: 0 }`
- hand (`you` 1, `reach` 1) : `{ ...P, ...CLOSE, tx: -3, ty: 14, tz: 1, d: 140, az: 15, el: 30, fov: 34, shift: 40 }`
- you (`you` 1) : VIEW `you` tient (toi entre les étançons, le tracteur à gauche).
- squad, l'arrivée (`squad` 0 → 0,6) : `{ ...P, tx: 400, ty: 80, tz: -700, d: 1320, az: -25, el: 2, fov: 40, shift: 60 }` (le fourgon au loin, les démineurs qui en sortent, piquet et charrue devant)
- squad, sur place (`squad` 1, `stake` 1, `call` 1) : `{ ...P, tx: 110, ty: 80, tz: 40, d: 800, az: -8, el: 5, fov: 40, shift: 60 }`
- ground (`cut` 1) : `{ ...P, tx: -150, ty: 40, tz: 0, d: 700, az: 0, el: 4, fov: 36, shift: 60 }` avec `advance` −300 → −120 : le tracteur entier sur la ligne de surface.
- share : VIEW `share` (az 75) montre l'obus de nez contre le contre-sep, la roue arrière au fond ; un essai az 160 côté versoir donne une « lance » brillante illisible.

## Positions propres au fichier (pas dans plan.js)

Piquet (−20, 0, 90) · fourgon (1300, 0, −2400), tourné −45° · démineurs : de la porte latérale à (105, 0, 150) et (157, 0, 116) · toi : accroupi à (−33, 0, 41), deux pas en arrière à (−99, 0, 129), main arrêtée à 6 cm au-dessus de l'obus (s = 15).

## À changer ailleurs

- `world.js` → `VIEW` : remplacer `cab`, `hand`, `squad`, `ground` par les poses ci-dessus (réglées sur bouchons, elles cadraient dans la vitre, dans le bras, sur un fourgon derrière la caméra).
- Pour information (pas recommandé maintenant) : « le tracteur qui pousse derrière » ne tient pas dans le cadre de l'accroche avec `FIELD_SHELL.yaw` 60 et un tracteur sur −x (il est à 60–80° du cadre en B et C). Il faudrait l'obus nez vers +z (yaw ≈ 0) et un nouveau `HIT` pour une contre-plongée az ≈ 85 qui voie l'obus de profil et le tracteur derrière : changement de contrat pour model, champ et world.

## Retouche du 08/12 (première image, standard 064)

Planche : `.cache/planches/070/image0-v2.jpg` (essais `.cache/planches/070/retouche/v2.json`) ; vérif. `.cache/planches/070/retouche/verif.jpg`.

- Charrue en plaques grises → peinture : terme de contre-jour (`sdBack`, bord chaud quand on regarde vers le soleil) et reflet du soleil sur l'acier poli (`uGlint` : soc 2,6, versoir poli 1,4) ; charrue, dos du versoir et sep assombris (silhouettes à liseré, le soc seul est l'acier clair). Avec la pose B1 (az −14), le corps arrière sort presque du cadre à droite : on garde la pointe du soc et son éclat sur l'ogive. → vérifié à 0,04 / 0,3 / 0,7 / 0,733 s.
- Gerbe modeste, étincelles invisibles → 120 mottes (64), vitesses ×≈ 1,4 (le tiers haut sort du cadre), tailles 1,2–4,8 ; poussière 30 bouffées, un peu plus grandes ; 8 étincelles (3) de 0,42 cm (0,16), plus longues, plus vives, toujours le long du tranchant, jamais vers la fusée. Les mottes se découpent sur le ciel doré dès l'image 1. → vérifié aux mêmes instants.
- Reste : le corps arrière se lit encore en haut à droite comme une silhouette sombre à angles droits (étançon, sep) ; la pointe du soc touche l'ogive à 3 cm de la fusée (`HIT`, s ≈ 22) et, à 270 px, se lit à la jonction ogive-fusée.
