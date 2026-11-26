# CR05 · acte1.js — journal de l'acte (01 L'HEURE : accroche → seuil, 0 → `tot1` 29,82)

Consigne : `docs/CR05-actes.md` § acte1.js, puis `docs/CR05-actes-maj.md` (première image = `VIEW.face`). Planches :
`.cache/planches/CR05/acte1/` (b1, b2, b3 + essais json).

## Lu
recette-agents, recette-actes, regles-image, CR05-actes (haut + § acte1), CR05-actes-maj, world.js, main.js, squelette, API de
direct.js (`path`, `cut`, `punch`, `now`), `feutre` (reconstitution.js), `createCallouts` (overlay.js), journal avion.js (poses),
journal piste.js (ancres, promesse, code-barres), forme : CR04 acte1.js.

## Monté (les plans)
| repère | plan |
| --- | --- |
| 0 → 5,87 | `POSE0` (la soufflante), `engL` 0,35 → 0 en 1,6 s dès l'image 1 ; UN `path` : on recule d'un rien (punch `choc`, « moteur gauche » sur `A.fanL`), puis on monte par-dessus le bord d'attaque jusqu'au réservoir ouvert, vu d'au-dessus (b3 « A » : `around([0, -200, 1500], 4600, -25, 38)`) ; SUR « carburant » `fault` 0,6 → 1, cercle sur `A.tankL`, « réservoir : vide » |
| 5,87 → 9,20 | coupe : derrière et au-dessus de l'avion (`around([-200, -150, 0], 22000, 90, 24, { shift: -120 })`, avion ≈ 75 %) ; l'île en haut ; SUR « plané » la ligne ambre se trace (`glide` 0 → 1) ; « Atlantique » sur la mer à droite de l'île (point `Vector3(-80000, sol, -25000)`) |
| 9,20 → 11,89 | coupe : d'au-dessus, avant-gauche (`around([-220, -200, -420], 9500, -60, 56)`), peaux ouvertes ; SUR « fuite » la traînée rouge derrière la nacelle droite (`leak` 0,85, `culprit` 1), cercle sur `A.jet`, « une fuite ? » ; SUR « procédure » `culprit` 2 (vanne + ligne jusqu'au moteur droit), la traînée s'éteint, cercle sur `A.xfeed`, « ta procédure ? », punch |
| 11,89 → 19,62 | coupe (même angle, la nuit devient le studio) : `VIEW.dessus`, moteurs froids, carburant couleur argile ; SUR « ailes » `ok` 1 (le carburant vert) + « aile gauche » (à droite de l'écran : vue de l'avant, l'aile gauche est à droite) / « aile droite » ; SUR « nourrit » les deux moteurs s'allument ; le `path` plonge sur la vanne fermée (`VIEW.vanne`), « crossfeed » |
| 19,62 → 25,41 | coupe plus large (vanne + aile droite, `around([-200, -190, -520], 5200, -52, 60)`) : SUR « s'allège » l'aile droite se vide (`fuelR` → 0), « aile droite » ; SUR « l'ouvres » `xfeed` 1, « crossfeed ouvert » ; on remonte à la vue d'ensemble : SUR « boivent » `pumpsR` 0, seule l'aile gauche (verte) nourrit les deux ; SUR « relie » la caméra s'élève, les deux ailes nommées de part et d'autre de la ligne |
| 25,41 → 29,82 | coupe : le cœur droit capots levés (`VIEW.coeur`, d × 1,1, `shift` −110), `engR` 0,25 → 1 SUR « brûle », la jauge entre, la barre monte à 2,5 SUR « 2,5 tonnes » ; poussée lente ; la jauge sort 29,52 → 29,77 |

## Rendu à l'acte suivant
À `tot1` : `SET.CIEL`, studio, le moteur droit capots levés en marche, `jauge` 0 ; acte2 coupe sur Toronto avec un état complet.

## Ce qui a raté, et pourquoi
- Réservoir vu de DESSOUS (b1 5,6, b2 5,6) : une dalle rouge en travers, on ne lit ni l'aile ni un réservoir → vu d'au-dessus (b3 A).
- `VIEW.promesse` tourné vers az 93–99 (b1 8,6) : l'avion sort à gauche → caméra recentrée sur l'avion, az 90 → 81.
- Étiquettes des ailes inversées (b1 15,6 : les traits se croisaient) : vu de l'avant-gauche, l'aile gauche est à DROITE de l'écran.
- **Le niveau du carburant ne se lit pas** (b2 20,4 / 21,1 d'au-dessus ; b3 C / D de l'avant-droit, 23,45 t contre 3 t : identiques) :
  « s'allège » est montré par l'aile droite qui se vide jusqu'au bout (son vert disparaît à ≈ 20,7). Plus fort que « s'allège » —
  à reprendre si le décor rend la hauteur lisible (`aDrop` vu de biais, ou un vert qui pâlit avec le remplissage).

## Un cran en dessous (dit franchement)
- 5,87 → 9,20 (promesse) : **le « code-barres » de avion.js** (les traînées blanches qui convergent en faisceau vertical dans les
  vues de dos — maj § 7) est dans le cadre, au-dessus de l'avion et sur l'île (b2 7,0 et 8,6). Pas contourné, à corriger dans avion.js.
- 19,62 → 21,4 : l'aile qui « s'allège » se vide entièrement (voir plus haut).
- 25,41 → 29,82 : la jauge recouvre le haut gauche de la nacelle (le bord de l'aile), lisible mais serré.

## Sons (pour le monteur-son ; rien n'est écrit dans `sfx`)
- 0 → 1,6 : la soufflante qui ralentit (le réacteur qui s'arrête), dès l'image 0, avant « Ton » (0,33).
- souffle 1,5–1,9 (après « s'éteint ») : le coup du punch `choc`.
- 5,16 → souffle 5,6–5,95 : le cercle rouge sur le réservoir ; la coupe 5,87 dans le même souffle.
- 7,48 : la ligne de plané qui se trace (jusqu'à 8,4, sous la phrase : un son très court en tête, ou rien).
- 9,20 : coupe + peaux qui s'ouvrent (souffle 9,0–9,3).
- 9,92 « fuite » → souffle 10,25–10,40 : la traînée rouge, le cercle.
- 10,88 « procédure » → souffle 11,4–11,85 : la vanne rouge, le cercle (punch).
- 11,89 : la nuit devient le studio (changement d'ambiance).
- 15,02 « ailes » → souffle ≈ 15,3 : le vert qui s'allume (clic).
- 15,97 « nourrit » : les deux moteurs qui démarrent (montée continue jusqu'à ≈ 16,8 — à poser dans le souffle 16,9–17,2 ou à garder très bas).
- 17,0 → 18,3 : la plongée sur la vanne (glissé), sous « Entre les deux, une vanne ».
- 19,62 : coupe plus large (souffle 19,4–19,7).
- 20,82 « l'ouvres » : la vanne qui tourne (le disjoncteur / clac de vanne) dans le souffle 21,1–21,35.
- 25,41 : coupe sur le moteur droit (souffle 25,1–25,5).
- 26,34 « brûle » : la chambre qui s'embrase (whoomp court) ; 26,98 la barre de la jauge qui monte (tic).

## À changer ailleurs
- `avion.js` : les traînées blanches de l'air en « code-barres » vertical dans les vues de dos (promesse 5,9 → 9,2 de l'acte 1).
  Ligne exacte : à effacer quand la caméra regarde dans l'axe de l'avion (ou baisser leur opacité dans ces plans).
- (option) `avion.js` : rendre la hauteur du carburant lisible d'au-dessus (le vert qui pâlit avec `fill`), pour que « s'allège »
  se joue sans vider l'aile : alors, dans acte1.js, `st(t.allege, 0.75, { fuelR: 0 }, "power1.in")` → `{ fuelR: 8 }`.

## Images lues
b1 (8) + b2 (8) + b3 (8) + b4 (2 : 4,3 la montée sur l'aile, propre ; 8,75 « Atlantique » à droite, la ligne de plané jusqu'à
l'île, le code-barres sur l'île) = **26**.

## Check
`npm run check -- CR05` : rien de l'acte 1. Deux erreurs de mise en page à 47,55–50,95 s (`#j-val` dans `#j-unit`, `#j-m25` dans
`#j-note` : la jauge « fuite » de l'acte 2 / index.html), avertissements de shaders connus.

## Retouche du 22/11/2026 (retoucheur ; qa du brouillon + relecture à 270 px)
- **Images parasites 0,03 · 0,10 · 0,13** → cause : la soufflante (avion.js, 22 pales, `uPhase = 0,12 t + 2,2 (1 − engL²)`) ;
  `engL` 0,35 → 0 en 1,6 s `power1.out` la faisait avancer d'une demi-pale par image (image ↔ image : Δ(préc., suiv.) 0,6 × Δ préc.).
  Correction : même départ (FIRST, POSE0 intacts), `engL²` qui baisse en ligne droite sur 4,6 s (ease `1 − √(1 − x)`) : 0,13 pale
  par image. Vérifié sur 8 images consécutives 0 → 0,233 (snap, mesure chiffrée) : Δ(préc., suiv.) ≈ 1,9 × Δ préc., mouvement régulier.
- **Heurté 17,7** (plongée × 15 en 1,4 s sur la vanne) → coupe sur `VIEW.vanne` à « vanne » − 0,12 (18,06), petite poussée jusqu'à c4.
- **Lent 12–17** → la maquette arrive fermée, de près, dans l'axe du plan de nuit (d 4800) ; elle s'ouvre sur « comment ça marche »,
  la caméra recule jusqu'à l'avion entier pour « ailes » (× 3,5 en 4,1 s), tourne sur « nourrit », pousse sur « Entre les deux ».
  Mesure (Δ image à image, 72 × 128, caméra seule, sans les mots) : 0,25–0,62 → 0,5–1,9 ; le creux 14,5–16 reste à 0,5–1.
- **21 s « tu l'ouvres »** → l'aile droite se vide avant « Tu » (19,72 → 20,32) ; coupe à 20,59 sur la vanne de près
  (`VIEW.vanne`, d 760, az −50, el 56 : la poignée ≈ 40 % de la largeur), la poignée tourne sur le mot (0,6 s), « crossfeed ouvert » ;
  la caméra recule vers l'aile gauche (les tirets passent par la vanne) jusqu'à « Le crossfeed » (23,38), coupe sur la vue d'ensemble
  qui recule et monte (× 0,8 → × 1,04). Lent 22,5–25 : 0,4–0,8 → 3,2 / 2,2 (recul), cut 23,38, puis 0,5–0,8 (3 demi-secondes).
- **Jauge sur la nacelle 26–29,8** → `COEUR.shift` −110 → −240 : la nacelle passe sous la jauge (27,5 : seul le bord de l'aile
  reste derrière la barre).
- **Textes empilés à 5,0** : pas dans acte1 (voir « À changer ailleurs »).
- Vérifié à : r1 (5,05 · 13 · 15,6 · 17,6 · 21,1 · 22,7 · 24,5 · 27,5), r2 (12,3 · 14,2 · 16,3 · 23,6) dans
  `.cache/planches/CR05/retouche-acte1/` ; snaps chiffrés (0 → 0,233 ; paires 12,1 → 17,75 et 22,75 → 24,75). `check` passe.
- Reste à voir sur le prochain brouillon : `qa` → rythme 14,5–16,5 (limite) ; 12,0–12,6 ouvre serré sur le fuselage (lisible, mais
  d 5600 si la relecture le trouve confus) ; 22,7 (le recul, la vanne petite en haut à gauche, l'aile gauche verte à droite).

### À changer ailleurs
- `episodes/CR05-air-transat/episode.json` → beat `accroche`, `text` : « Il n'a rien : ton Airbus est sans carburant. » →
  « Il n'a rien. Ton Airbus est sans carburant. » — `buildHook` ne fait une carte que par phrase : à 5,0 la carte porte « 6 H 26 »
  + « IL N'A RIEN : TON AIRBUS EST SANS [CARBURANT] » sur quatre lignes décalées (places réservées). Deux phrases = deux cartes. `vo` inchangé.
