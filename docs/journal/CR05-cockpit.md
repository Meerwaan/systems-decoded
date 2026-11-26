# CR05 · cockpit.js — journal

## Fait
- Bouchon remplacé en entier (API gardée : `buildCockpit() → { group, A, update(S, time, px) }`, toutes les ancres).
- Poste d'A330 en diorama d'argile : planche (6 écrans, seuls E/WD et SD vivent), auvent + FCU, montants du pare-brise, toit coupé, paroi côté copilote avec ses fenêtres, pylône (MCDU, manettes, masters), consoles latérales + mini-manches, deux sièges VIDES, plafonnier incliné (face vers le bas et l'arrière) avec le panneau FUEL plus clair au centre. Le plancher du poste s'arrête derrière les sièges (x 41) : les documents sont sur le sol chaud du studio.
- Écrans : E/WD et SD en `CanvasTexture` 1024², redessinées seulement quand une valeur affichée change ; « ADV », le cadre de la zone d'alarme, le texte ambre et le FOB sont des plans à part (le clignotement ne redessine rien). Polices JetBrains Mono, redessinées après `document.fonts.load`.
- Une lampe de plafond (PointLight chaude, decay 0, portée 340) dans le groupe : la clé du studio vient de −x (par le pare-brise) et n'éclaire ni la face de la planche ni le plafonnier. Elle blanchit avec `depuis`.

## Choix à connaître
- **Symbole de la vanne** : barre DANS l'axe de la ligne = ouverte, EN TRAVERS = fermée (convention Airbus du FCOM ; la consigne disait l'inverse). `xfeed` fait tourner la barre de 90°.
- `OVERHEAD.tilt` (−32) lu en valeur absolue : la face du plafonnier regarde vers le bas et vers l'arrière (les pilotes), sinon la caméra de `VIEW.plafond` la voit par la tranche.
- Ailes de la page carburant : remplies du bord de fuite vers l'avant sur toute l'envergure (surface ∝ carburant), pleines à 9 t (échelle illustrative, jamais écrite).
- Rien ne verdit au poste avec `ok` ; `depuis` cerne la zone d'alarme en vert (celle qui existe désormais), `culprit` 5 la cerne en rouge.

## Planches
- p1 (8 images) : écran, mémo « ADV », plafond ON/OFF, page et note rouge : lisibles d'emblée. Ratés : l'écart entre les ailes illisible (remplissage horizontal) → remplissage le long de la corde ; couverture du bulletin presque blanche, confondue avec la page → gris moyen ; les deux documents trop écartés en diagonale vus d'az 40 → têtes orientées pour az ≈ 15 (l'un au-dessus de l'autre dans le cadre vertical).
- p2 (8) : ailes remplies le long de la corde → l'écart se lit (gros plan de la page) ; FOB qui roule entre deux centaines (t5) ; vanne à mi-course en diagonale ; `depuis` + `caution` (cadre vert, ambre tapé lettre à lettre) ; bulletin gris barré de feutre rouge ; page et note rouge. Tout lisible.
- p3 (2, avec l'en-tête) : **à 85 % de la hauteur, l'horloge ambre du CR cache les cadrans et le FOB tombe sous y 1600** (zone de TikTok). → le FOB passe EN HAUT de la page carburant (sous le titre FUEL), les deux écrans se cadrent entre y ≈ 440 et 1600 (≈ 62 %), encadrés par l'instrument de secours et l'horloge (z +21) et le levier de train (z −21), rapprochés pour ça.
- p4 (6) : à d 140 et el 4 la caméra entre dans l'appui-tête du siège commandant (cadre vide) → au-dessus de l'épaule, el 16. Mémo, plafond, page carburant t5 : bons.
- p5 (6, avec l'en-tête et les légendes) : écran t3, écran `depuis` (avec la jauge à gauche), ailes, bulletin t1, page `toverdict` : bons. La paire de documents d 165 déborde encore sous l'en-tête.
- 30 images lues : budget épuisé. `npm run check -- CR05` passe.

## Les poses qui cadrent (repère du poste ; `around` et `AT` de world.js)
- **ecran** (t3, `depuis`, `comment`) : `around(AT.ecam, 140, 62, 16, { fov: 30, shift: -40, ...CLOSE })` — les deux écrans entre y ≈ 440 et 1600, cadrans sous l'horloge, ADV et zone d'alarme vers y 850, FOB vers y 1060. El 16 obligatoire : plus bas, la caméra est dans l'appui-tête.
- **carbu** (page carburant, FOB qui défile, t5) : `around(AT.sd, 80, 64, 3, { fov: 30, shift: -60, ...CLOSE })`.
- **ailes** (« l'aile gauche plus pleine », fin de t3) : `around([-82, 99, 0], 62, 64, 3, { fov: 30, shift: 0, ...CLOSE })`.
- **memo** : `around([-82, 122.5, -5.6], 34, 60, 4, { fov: 30, shift: 0, ...CLOSE })` (= `A.memo`) : « ADV » ≈ 60 % de la largeur.
- **plafond** : `around([-31.5, 179, -8.5], 95, 70, -40, { fov: 30, shift: 0, ...CLOSE })` — FUEL, WING X FEED « ON », R TK PUMPS « OFF » ; caméra entre les sièges.
- **bulletin** (t1) : `around(AT.bulletin, 78, 16, 60, { fov: 30, shift: -40, ...CLOSE })` — livret ≈ 75 % de la largeur.
- **page** (`toverdict`) : `around([60, 0.3, 28], 76, 16, 62, { fov: 30, shift: -40, ...CLOSE })` — page ≈ 85 %, la note au centre.
- **docs** (les deux) : `around(AT.docs, 190, 16, 62, { fov: 30, shift: -50 })` — NON VÉRIFIÉE (d 165 déborde sous l'en-tête) ; vue d'az 16, la page en haut, le bulletin en bas.
- Lumière : `lit(AT.ecam, 40)` pour les écrans ; pour les documents, `lit(AT.docs, 40)` (le pool chaud tombe sur eux).

## Ce que font les nombres (pour les actes)
- `ecam` allume les deux écrans · `engL`/`engR` les aiguilles (> 0,5 : la nacelle de la page carburant verte, sinon grise) · `fob` (t) le FOB en kg, ses chiffres roulent entre deux centaines : interpoler `fob` donne le défilement · `adv` fait paraître « ADV », qui clignote seul à 1 Hz sur `time` · `caution` tape « FUEL / FU/FOB / DISCREPANCY » lettre à lettre (21 lettres sur 0 → 1) · `culprit` 5 + `fault` : cadre rouge autour de la zone d'alarme vide · `depuis` : cadre vert, lampe du poste qui blanchit · `xfeed` > 0,05 : « ON » au plafond ; sur la page, la barre de la vanne tourne de 90° (dans l'axe = ouverte), la ligne de crossfeed verte au-delà de 0,5 · `pumpsR` 0 : « OFF » allumé, symboles de pompes en travers, ligne droite grise · `fuelL`/`fuelR` : remplissage des ailes (plein à 9 t) · `culprit` 2 + `fault` > 0,5 : la vanne de la page en rouge · `bulletin`/`page` : présents (> 0,05) · `cross` 0 → 1 : la bande de feutre se trace · `culprit` 3 : tranche du livret rouge · `culprit` 4 : la note encadrée rouge.

## À changer ailleurs
- `world.js` VIEW (remplacer) :
  `ecran: around(AT.ecam, 140, 62, 16, { fov: 30, shift: -40, ...CLOSE }),`
  `memo: around([-82, 122.5, -5.6], 34, 60, 4, { fov: 30, shift: 0, ...CLOSE }),`
  `plafond: around([-31.5, 179, -8.5], 95, 70, -40, { fov: 30, shift: 0, ...CLOSE }),`
  `docs: around(AT.docs, 190, 16, 62, { fov: 30, shift: -50 }),`
- `world.js` VIEW (ajouter) :
  `carbu: around(AT.sd, 80, 64, 3, { fov: 30, shift: -60, ...CLOSE }),`
  `ailes: around([-82, 99, 0], 62, 64, 3, { fov: 30, shift: 0, ...CLOSE }),`
  `bulletin: around(AT.bulletin, 78, 16, 60, { fov: 30, shift: -40, ...CLOSE }),`
  `page: around([60, 0.3, 28], 76, 16, 62, { fov: 30, shift: -40, ...CLOSE }),`
- `world.js` STAGED (ajouter) : `docs: { set: SET.POSTE, site: SITE.STUDIO, ...lit(AT.docs, 40) },`
- `docs/CR05-decors.md` : « VIEW.ecran ≈ 85 % de la hauteur » est intenable dans ce format (horloge ambre en haut, zone de TikTok sous 1600) : ≈ 62 %, FOB en haut de la page carburant. Symbole de vanne : DANS l'axe = ouverte (la consigne disait l'inverse).
- Facultatif, `plan.js` : `DOCS.page: [60, 0.6, 34]` rapprocherait la paire de documents (aujourd'hui 42 cm entre centres : la paire ne tient pas à 80 % dans les zones).

## Pas encore au niveau
- La paire de documents ensemble (`docs`) : pose à d 190 non vérifiée, les documents y sont petits ; les plans d'un seul document sont bons.
- Le plan large du poste (hors liste) vu une fois : lisible comme poste, montants du pare-brise jamais vérifiés à l'image.
