# CR05 · acte3.js — journal (issue → depuis, toissue 107,84 → tocta 129,91)

## Lu
recette-agents, recette-actes, regles-image, CR05-actes (haut + § acte3 + voisins), CR05-actes-maj, world.js, main.js, index.html
(étiquettes), acte2c.js (idiome du dossier, `tag`, `feutre`), acte1.js (principe au studio), direct.js (cut/path/punch/chip),
overlay.js (`co.add`), reconstitution.js (`heal`, `setMood`, `feutre`), journaux avion/piste/cockpit (poses, nombres).

## Monté (trois plans)
| repère | image |
| --- | --- |
| `toissue` 107,84 → `todepuis` | **coupe** (les pneus → l'avion entier à hauteur de piste, `VIEW.arret` −7°) ; il glisse ses 12 derniers mètres (`ahead` −0,185 → −0,2, `power2.out`) et s'arrête SUR « s'arrête » ; « Piste · Lajes » ; les camions finissent d'arriver (`trucks` 0,75 → 1) et sont en place SUR « là », « Pompiers » sur le premier ; UN `path` qui monte sur le flanc gauche (el 10 → 41) : SUR « Évacuation » les quatre toboggans se déroulent (vus en entier), « Toboggans » (y 1130) et `chip-evac` ; puis l'avion entier d'au-dessus, toboggans sortis, camions autour, `chip-bord`, punch « mort » ; `dawn` 0,15 → 0,28 (le jour qui vient). |
| `todepuis` → `depuis:Et#2` −0,12 | **coupe** (la caméra qui monte sur l'avion → qui monte sur les deux écrans) : 2002, 03 DEPUIS, `depuis` 0 → 1 (lampe blanche, zone d'alarme cerclée de vert) ; moteurs en marche, ailes pleines, FOB de 04:38 qui défile (35,0 → 34,5) ; « Brûlé · les moteurs » sur les cadrans EPR SUR « brûlé », « Reste · à bord » sur le FOB SUR « reste » ; SUR « contre » la jauge en mode écart, la caméra recule sur l'écran du haut seul, posé sous la jauge ; SUR « 3,5 tonnes » la barre monte à sa marque et verdit (« 3,5 t · alerte ») ; SUR « alerte » FUEL FU/FOB DISCREPANCY se tape en ambre (0,45 s), punch léger ; la jauge sort avant la coupe. |
| `depuis:Et#2` −0,12 → `tocta` | **coupe** (le crossfeed de la page → le crossfeed de la maquette) : le studio d'au-dessus, avant-gauche (la famille d'angles du principe), vanne ouverte rouge, l'aile gauche qui file par elle vers la fuite de la nacelle droite (`leak` 1), « Fuite » ; cercle de feutre sur la vanne SUR « consigne » ; plongée sur la vanne (d 2200) : SUR « isole » elle se ferme et verdit (`xfeed` 1 → 0, `depuis` 0 → 1 en 0,7 s, `pumpsR` 1), « Crossfeed fermé » ; recul SUR « L'inverse du crossfeed » jusqu'aux deux ailes vertes, « Réservoirs isolés ». |

Rendu à `tocta` : `SET.CIEL`, studio, `depuis` 1, crossfeed fermé vert, pose `around([-150, -170, -150], 9000, -60, 57)` ; toutes les étiquettes sorties à 129,87. `fin.js` coupe sur `VIEW.ecran`.

## Ce qui a raté, et pourquoi
- `depuis:Et` attrape le « et » de « trois tonnes **et** demie » (forme dite) → `depuis:Et#2`.
- p1 : le cadre des écrans entiers met la jauge (zone haute) sur les cadrans du haut → recul sur l'écran du haut seul, visé sous la jauge (`AT.ewd`, d × 1,22, shift −20). Les deux camions et les toboggans à hauteur de piste se lisaient mal, beige sur hangars beiges → le trajet monte plus tôt (el 24 sur « pompiers », 27 sur « Évacuation ») : l'avion se détache sur le sol sombre.
- p2 : `MID` (d 5600) au studio = un fuselage gris en travers, la vanne minuscule → plongée sur la vanne seule (d 2200) pendant qu'elle se ferme, puis recul sur les deux ailes. « FU/FOB DISCRE » à moitié tapé à la coupe → frappe en 0,45 s dès « une ».

## Un cran en dessous (dit franchement)
- 109,4 → 113 : les camions sont de petites boîtes, les gyrophares ne se voient pas à 270 px ; deux ou trois toboggans sur quatre, des planches claires ; le nez sort à gauche dans les cadres hauts (115,6). Lisible, pas spectaculaire.
- 121,3 → 122,7 : la jauge entre pendant que la caméra recule : ≈ 1 s où elle chevauche le haut de l'écran.
- 127,3 → 127,7 : le passage de la lumière chaude au vert (`depuis`) passe par un olive ≈ 0,35 s.
- 124,96 : le studio revient à la lumière chaude après le poste blanc (voulu : on retourne à l'erreur de la nuit, la consigne la corrige SUR « isole »).

## Sons (pour le monteur-son ; rien n'est écrit dans `sfx`)
- ≈ 108,7 : le frottement des pneus qui meurt, l'avion arrêté (fin du glissement ; dans le souffle après « s'arrête sur la piste », 109,2–109,5 pour un éventuel coup).
- 109,2–109,5 : les camions qui arrivent (moteur, sirène brève), avant « Les pompiers ».
- 111,6–111,85 : le gonflage des toboggans (pschhh), entre « Évacuation » et « environ ».
- 115,8–116,5 : le coup du punch « mort », dans le souffle avant la coupe.
- 123,4–124,1 : un « ting » quand la barre touche 3,5 t et verdit (dans le souffle après « d'écart »).
- 124,6–124,9 : le carillon ambre de l'alerte (souffle après « alerte »), avant la coupe.
- ≈ 126,9–127,2 : le clac de la vanne qui se ferme (elle part à 127,19), dans le souffle avant « isole ».

## À changer ailleurs
La voix dit « contre le plein du départ » : rien ne nomme le plein du départ à l'image. Faire dire à la jauge ce qu'elle compare :
- `episodes/CR05-air-transat/index.html`, après la ligne 48 : `#jauge[data-mode="ecart"] #j-note { display: block; }`
- `episodes/CR05-air-transat/src/world.js`, `writers()` : ajouter `, note = $("j-note")` à la ligne `const g = $("jauge"), …` ; dans la branche `debit` : `set("t", "au plus fort, vers 05:30", (v) => (note.textContent = v));` ; dans la branche `ecart` : `set("t", "brûlé + reste, contre le plein du départ", (v) => (note.textContent = v));`

## Images lues : 26 (p1 8, p2 8, p3 8, p4 2), toutes avec l'en-tête et les zones TikTok.

## Check : `npm run check -- CR05` passe (0 erreur ; 2 avertissements de compilateur de shaders et un « canvas at edge » générique, hors de cet acte).

## Retouche du 22/11 (retoucheur, relecture à 270 px)
- **109–113 camions / toboggans** → le trajet ne passe plus par le haut lointain : poussée sur le premier camion SUR « pompiers » (+0,15 : `tx −2700, tz 1300, az −60, el 20, d 7800`, camion ≈ 30 % de la largeur, nez derrière, « Pompiers » lisible), puis grue vers l'avant-gauche haut (`evac` el 30 d 12000 → `secondes` el 32 → `bord` el 40) : le fuselage monte dans le cadre, les toboggans côte à côte à droite. Trois toboggans entiers (portes 1, 2, 4) ; le 3ᵉ (derrière l'emplanture) reste en partie sous l'aile — plus haut l'aile le cache entièrement, plus bas l'avion ne tient plus dans la largeur. Gyrophares : toujours trop petits à 270 px (taille fixée dans piste.js, `beaconsMat`). Vérifié à 109,8 · 110,4 · 111,2 · 112,4 (pleine résolution) · 113,3.
- **115,6 nez hors cadre** → `mort` az −62 el 46 d 13000 (tx −600), `todepuis` az −66 el 50 d 14000 (tx −500) : avion entier, nez dedans. Vérifié à 115,6 et 116,5.
- **121,3–122,7 jauge sur l'écran** → la caméra a fini de reculer sur l'écran du haut à `contre` +0,2 (au lieu de `3,5 tonnes`), départ du recul à `reste` −0,25 ; la jauge entre à `contre` +0,1 ; `shift` −24 jusqu'à `alerte` (retour −20 pour l'alerte tapée). Vérifié à 121,25 · 121,45 · 121,65 · 121,7 · 122,4 · 123,6 · 124,6 : la barre et le chiffre au-dessus de l'écran ; seule la ligne de note touche le haut du cadre de l'écran à 122,4.
- **127,3–127,7 olive** → `depuis` 0 → 1 en 0,2 s `power3.inOut` dès « isole » (au lieu de 0,7 s `sine.inOut`). Vérifié à 127,27 · 127,30 · 127,333 · 127,367 : chaud jusqu'à 127,333, blanc-vert à l'image suivante, aucune image olive.
- `npm run check -- CR05` passe. Images lues : 9.
