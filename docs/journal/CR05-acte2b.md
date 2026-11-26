# CR05 · acte2b.js — journal (t4 → t6, `tot4` 59,90 → `toverdict` 88,70)

Agent acte, 22/11. Planches : `.cache/planches/CR05/acte2b/` (p1…), projections de poses : `proj.mjs` (même dossier).

## Lu
recette-agents, recette-actes, regles-image, CR05-actes (haut + § acte2b), CR05-actes-maj, recette-compte-a-rebours, world.js,
main.js, index.html (étiquettes), plan.js (FUEL), direct.js (cut, path, punch, chip), reconstitution.js (feutre), overlay.js
(createCallouts), avion.js (`update` : les écoulements), journaux avion, cockpit, piste, acte1, acte2 ; forme : CR05 acte2.js.

## Ce qui est monté (plans)
| plan | repères | image |
| --- | --- | --- |
| A | `tot4` → `t4:crossfeed` | coupe (on lève les yeux de la page carburant) : le panneau FUEL du plafond d'en dessous, « Crossfeed » + « Pompes droites » ; SUR « ouvres » le bouton « ON », les pompes « OFF » |
| B | `t4:crossfeed` → `tot5` | coupe (le bouton → la vanne qu'il commande) : la vanne tourne (63,7 → 64,3) ; UN `path` qui recule jusqu'à l'avion d'au-dessus (`VIEW.fuite`) : les tirets de l'aile gauche, par la vanne, au moteur droit ; « Moteur droit », « Aile gauche » ; la traînée ; SUR « fuite » vanne + ligne rouges, cercle sur `A.lineX`, punch court |
| C | `tot5` → `t5:Ces` | coupe : de dos, un peu à gauche et au-dessus (`around([-4500,-200,-600], 26000, 80, 10)`) : la ligne Lisbonne droit devant (« trop loin ») ; SUR « détournes » `bank` −18 (aile DROITE basse : virage à droite, vers −z) et `route` 0,2 → 1 ; « Açores » |
| D | `t5:Ces` → `t5:On` | coupe : la page carburant (`VIEW.carbu`), FOB 8,7 → 8,2 qui roule ; « Carburant à bord » puis « Panne d'affichage ? » |
| E | `t5:On`−0,27 → `tozero` | coupe : la rangée de hublots, un éclairé, la silhouette se penche SUR « regarde » ; coupe à `t5:ailes` sur `VIEW.trainee` : l'aile noire, la traînée rouge ; punch « rien » ; « Fuite · invisible de nuit » |
| F | `tozero` → `t6:Puis` | coupe : la nacelle droite de face ; SUR « s'éteint » `engR` → 0 ; recul jusqu'à l'avion entier de l'avant-droit ; `chip-mayday` |
| G | `t6:Puis`+0,3 → `t6:Sous` | coupe sur `POSE0` exactement (`FIRST`, `engL` 1, `fault` 0) ; SUR `trigger` `engL` → 0, le réservoir vide rougit (0,6, comme à l'image 0), punch |
| H | `t6:Sous` → `toverdict` | coupe sous le ventre, avant-gauche, en dessous (`around([-850,-430,95], 1150, -70, -12)`) : la trappe SUR « Sous », le bras SUR « l'éolienne », hélice verte (`ok` 1) ; « Éolienne de secours · garde tes commandes » |

## Planches
- p1 (8) : plafond lisible, « Pompes droites » posé sur un voyant → déplacé ; la poussée sur le bouton sortait « ON » du bord gauche → poussée réduite ; vanne lisible ; vue d'au-dessus pleine (≈ 100 %) ; cercle rouge sur la ligne OK. **Route (`VIEW.route`) : l'avion sous les sous-titres (y ≈ 1 440), les lignes sortent à gauche** → refait de dos. Page carburant bonne.
- p2 (8) : hublot seul = un œuf beige sur un aplat ; **le recul hublot → traînée frôle l'aile (une dalle beige floue à 76,3)** → deux plans (coupe sur « ailes »). Traînée, nacelle droite, Mayday, POSE0 : bons. Ventre (`VIEW.ventre` el −14) : aile et fuselage, l'éolienne introuvable → refait.
- p3 (8, poses en essai) : route de dos `k3` bonne (avion ≈ 80 %, Lisbonne droit devant, le virage vers la droite) ; hublots d 620–750 (une rangée, un éclairé) mieux que d 320 ; ventre « v2 » (az −70, el −12) le plus net.

- p4 (8, le film) : plafond et ses deux étiquettes, « ON » / « OFF » : bons ; recul vanne → avion (64,75) : image de passage floue (le plancher de la caisse centrale, beige) ; vue d'au-dessus, « Moteur droit » / « Aile gauche » : bons ; route de dos avec « Lisbonne · trop loin » puis le virage et « Açores » : bons, l'île partie ; hublots : lisibles mais petits ; traînée sur « rien » : bonne.
- `npm run check -- CR05` passe (le seul avertissement de l'acte, un `path` qui débordait sur la coupe des hublots, corrigé).
- **Images lues : 32** (4 planches de 8) — 6 au-delà du budget de 26 : la planche d'essais p3 n'a pas été comptée avant d'être tirée. Les plans F à H n'ont pas été revus après p2/p3 (ventre : pose « v2 » à d 1 150 au lieu de 1 300, vue seulement à 87,9).

## À surveiller / pas au niveau
- Vue de dos de t5 : le « code-barres » de avion.js (traînées blanches verticales) est dans le cadre, en bas à gauche et sous l'avion (maj § 7) — pas contourné.
- Vue de dos de t5 : l'île en terrasses (piste.js, `ahead` 1 = 800 m dessinés) tombe droit devant, SOUS la ligne Lisbonne, alors que la voix part à droite vers les Açores → `ahead` 2,5 pendant ce plan (l'île dans la brume). À vérifier.

## Sons (pour le monteur-son)
- 63,30 (souffle après « ouvres ») : le clic du bouton « ON » (et des pompes « OFF »).
- 63,7 → 64,3 : la vanne qui tourne (le disjoncteur / clac de vanne en fin de course, ≈ 64,3, avant « ton »).
- 68,40 (souffle après « fuite ») : le coup du rouge et du cercle.
- 71,4 → 72,4 : le virage (souffle large, sous « vers les Açores » : à poser dans le souffle 72,4–72,7).
- 75,3 : la silhouette qui se penche (rien, ou un froissement très bas).
- 79,6 → 80,3 : le réacteur droit qui s'arrête (la descente du sifflement, souffle 80,0–80,3).
- 84,42 → 85,2 : le réacteur gauche qui s'arrête (souffle 84,9–85,2), puis le silence.
- 85,3 : la trappe ; 86,05 → 87,3 : l'éolienne qui sort et prend sa vitesse (le sifflement de l'hélice, dans le souffle 87,3–87,5).

## Couverture (proposée, la même que celle de l'acte 2)
Repère `t4:gauche` (65,70), pose `VIEW.fuite` (`around([-200,-200,-300], 9000, -60, 55, { fov: 34 })`, el 55), état nuit :
`wingcut` 1, `bodycut` 1, `xfeed` 1, `pumpsR` 0, `fuelL` 6,7, `fuelR` 4, `crack` 1, `leak` 1, `engL` 1, `engR` 1, `culprit` 2,
`fault` 1 : l'avion d'au-dessus ≈ 100 %, les tirets verts de l'aile gauche par la vanne, la ligne rouge, la traînée rouge.

## À changer ailleurs
- `docs/CR05-actes.md` § acte2b, ligne `tot5` : « `bank` 0 → 22 » → « `bank` 0 → −18 SUR « détournes » » (`bank` + = aile GAUCHE basse ;
  les Açores sont à droite, −z, piste.js). Rien à changer dans le code.
- `avion.js` (déjà signalé par piste et acte1) : le « code-barres » des traînées d'air dans les vues de dos — aussi dans t5 (70 → 72,6).
- `piste.js` (pour mémoire) : à `ahead` 1, l'île est droit devant sous la ligne « Lisbonne » ; t5 tient `ahead` 2,5 pour la noyer
  dans la brume (aucun défaut vu à l'image).

## Retouche du 22/11 (agent retoucheur, planches `.cache/planches/CR05/retouche-acte2b/` r1 et r2)
| défaut | correction | vérifié à |
| --- | --- | --- |
| 1. 64,6 heurté 15,9 et image floue beige à 64,75 (recul de la vanne à la vue d'au-dessus) | le `path` de la vanne s'arrête à `t4:moteur` − 0,1 (64,37) ; **coupe** (`cut`, état `{}`) sur `FUI1` = `VIEW.fuite` az + 8, el + 4, d × 0,7 ; nouveau `path` d × 0,75 sur « boit », × 0,9 sur « gauche » (le reste inchangé) | r1 64,333 (la vanne) / 64,40 (l'avion d'au-dessus) : coupe nette, rien entre les deux |
| 2. 81,1 heurté 13,4 (recul nacelle → avion entier en 0,6 s) | **coupe** sur « 10 minutes » (`t6:10` − 0,07 = 80,24) vers `AVF` (cible [−300, −250, −350], d 7 000, az −114, el 7), puis `path` lent jusqu'à `puis` + 0,28 ; la lumière (`leak` 0,3, `lit(AT.plane, 3200)`) posée par la coupe au lieu du tween de 2 s sur `t.dix` ; « Moteur droit » tenu jusqu'à `t.tard`, il désigne le moteur mort dans l'avion entier | r1 80,233 / 80,267, r2 80,6 |
| 3. 71 avion ≈ 45 % dans le noir | la pose était déjà à ≈ 80 % (projection `proj.mjs` : ailes 129 → 1 002 px) : c'est la lumière, restée sur le moteur de l'image 0 → `...lit(AT.plane, 3400)` dans l'état de la coupe `tot5` | r1 71,0 (avion entier éclairé ≈ 85 %, ligne Lisbonne et étiquette lisibles), r2 72,5 (virage, inflexion vers les Açores lisible) |
| 4. 75,1 hublots petits, sans étiquette | `HUB` = `around(AT.lookout, 430, 166, 5)`, `HUB0` d 500 ; la silhouette se penche dès `regarde` − 0,12 (0,34 s, entière avant la coupe) ; étiquette « Hublot droit · un passager regarde » (`A.window`, y 600, 75,04 → 75,64) | r1 75,6, r2 75,7 : la vitre grande et nommée ; la silhouette reste un ovale noir (voir « À changer ailleurs ») |
| 5. F, G, H en film | F : coupe nette, la nacelle puis l'avion, le moteur droit éteint ; G : POSE0 exacte, « le deuxième s'éteint », le réservoir rouge ; H : l'éolienne verte lisible, **le ventre reste noir** : el −7 essayé (r2 87,9), aucun gain, remis à −12 — toutes les lumières du plateau viennent d'en haut (stage.js : key, rim, fill directionnelles ; hemi sol 0x06080a) | r1 80,233 / 84,9 / 87,9, r2 87,9 |

- `npm run check -- CR05` passe (avertissements : shaders, bord du cadre sur tout le film, rien de cet acte).
- Images lues : 12 (r1 : 8, r2 : 4).

### À changer ailleurs (retouche)
- `world.js` (ou `kit/lib/stage.js`), vues sous l'avion (H, 85,2 → 88,7) : une lumière d'en dessous — un rebond chaud sous le ventre quand `rat` > 0, ou le sol de la `HemisphereLight` moins noir en `STAGED.nuit` — sinon le ventre derrière l'éolienne reste noir quelle que soit la pose.
- `avion.js` `lookoutMat` (75,0 → 75,8) : la silhouette se lit comme un ovale noir dans une vitre beige ; il faut une tête et des épaules de profil qui se penchent, et un ou deux hublots voisins allumés à ± 53 cm pour que la peau se lise comme un fuselage.
