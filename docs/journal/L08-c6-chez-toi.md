# L08 · c6-chez-toi.js — journal (agent chapitre, 25-26/11)

Fichier : `episodes/L08-lentille-de-contact/src/c6-chez-toi.js` (478,07 → 590,47). Planches : `.cache/planches/L08/c6-chez-toi/` (p1 à p4). `npm run check -- L08` passe ; `npm run camera` : plus aucune plage fixe ≥ 1 s entre 478 et 590 ; le directeur ne signale rien (la dernière image est la première, aucun plan dans un `path`).

## Lu
Recettes (agents, règles d'image, long, rétention, image § 2), `L08-actes-maj.md`, `L08-actes.md` (haut commun + § c6 + couture c5), `world.js`, `plan.js`, `main.js`, `direct.js` (match, path, loop, verdict), `blocks.js` (retitle, threadCall), `long.js` (fact), journaux `oeil`, `machines`, `c5-bain-controle` (couture rendue), têtes d'`oeil.js` / `lentille.js` / `machines.js` (doigt, amibe, blister, jet).

## Couture reçue (c56)
c5 rend l'autoclave entier qui pousse (d 4600 → 3800, `sine.in`) jusqu'à 478,07. **Ma moitié n'utilise pas `HAND.c56.to`** : il vise (ST.reject.x, DY+6, ST.reject.z), la place du bac, où le blister n'est pas (le blister suit le créneau du héros, z −140). Je pose `D.match` avec la même sortie et mon propre `to` : le blister au poste de rejet (`along` = `ST.reject.x`, créneau devant le jet), d 104 → 92, az −8, el 36 (règle de c5 : az ≥ −12, el 34–37, pas de tache du studio sur l'opercule). Fondu `mix` 0,15 sur une image, la poussée continue.

## Monté (un plan par ligne · raccord de la coupe)
- 478,07 blister percé, 45 % (`pierce` sur « percé ») · couture : la poussée continue · étiquette « Opercule percé / coque fendue ».
- 482,30 le bac de rejet vu de haut, les rejetées à liseré signal ; le jet souffle (`reject`, la pièce atterrit sur « jette ») ; punch « jette » · raccord : la caméra descend avec ce qui va tomber.
- 483,80 toute la ligne, les palettes filent (`along` +300 cm/s), `path` bas vers la droite ; panneau « > 1,5 MILLIARD / AN » (sa ligne « ≈ 50 par seconde » monte sur « seconde ») · raccord : le travelling vers la droite continue.
- 491,95 OEIL : ton doigt de verre, la lentille au bout, ton visage ; il monte, s'approche (`finger`, `onEye` 0,5 sur « poser ») ; la caméra tourne vers la tempe sur « derrière ton œil ? » · fondu `mix` 0,2, raccord : la ligne file vers la droite, le doigt monte vers la droite.
- 501,13 carte + fil « Le liquide interdit ? Juste après. » ; fouet sous la carte (`dip` 0,25) vers la coupe de la cornée, d 10 (les couches larmes / lentille / cornée se lisent ; à d 20 non) · raccord : la poussée vers l'œil continue dans la coupe.
- 505,60 l'œil de trois quarts, lentille décentrée ; clignement, elle se recentre · même lieu.
- 508,20 retour dans la coupe, la larme dessous · même lieu, même plan de coupe.
- 509,96 l'œil entier en coupe, puis `path` le long de la conjonctive jusqu'au repli (`fornix` 0 → 1) ; étiquettes « Conjonctive », « Cul-de-sac / fermé » ; punch « Fermé » · raccord : même face de coupe, plus large, le recul continue.
- 519,42 plus près du repli : la lentille glisse sous la paupière (`slip`), étiquette « Paupière du haut » · raccord dans l'axe, même pli.
- 523,56 la lentille sur l'œil de trois quarts sous le titre barré (`retitle`) · coupe dans le même lieu, la lentille au centre.
- 527,10 BANC, le filet gorgé d'eau, 50 % ; une goutte arrive et s'étale (« boit »), `mood` 1 sur « le pire » ; le nom du compte s'allume (`D.verdict`, kFiletC) · fondu `mix` 0,2, raccord de forme : le dôme de la lentille devient le bloc, au même endroit.
- 532,65 carte « Le liquide… » ; fouet vers le bas sous la carte (`dip`) vers la douche sur ton visage (signal), 45 % à gauche ; étiquette « L'eau du robinet » · raccord : la caméra tombe avec l'eau.
- 536,61 l'œil sous les gouttes, puis plongée dans une goutte sur la lentille ; l'amibe y paraît (« amibe »), étiquette « Acanthamoeba » (mot-clé tu par `D.quiet`) · coupe dans l'axe, l'œil à la même place.
- 547,38 la coupe : l'amibe passe le bord et se plaque entre lentille et cornée (`amoeba` 1,4 → 2) ; étiquettes « Ta lentille », « Ta cornée » ; `mood` 1 sur « l'attaquer » · raccord : l'amibe qui contourne le bord continue dans la coupe.
- 554,42 recul jusqu'à l'œil entier (la coupe se referme), l'amibe petite ; panneau « < 1 SUR 10 000 » · le même plan qui recule.
- 560,13 ton visage sous l'eau ; « jamais d'eau » : la pluie s'arrête, `mood` 0 · même lieu, plus large.
- 566,92 en contre-plongée : ton doigt vient sur la lentille et la retire · même lieu, plus bas.
- 570,33 ton visage, la douche s'allume sur « sous la douche » · même lieu.
- 574,43 « gardes » : la lentille sur l'œil sous les gouttes ; 575,28 « retires » : la lentille sur ton doigt — même cadre, la lentille à la même place, aucun camp montré comme la réponse.
- 575,28 → 582,39 like : recul lent (d 70 → 104), sujet à gauche (`side` 460–480).
- 582,39 rendez-vous : même doigt, plus bas, la lentille repart vers l'œil (`onEye` 0,35), orbite vers le trois-quarts.
- 587,23 la boucle : fondu `mix` 0,2 sur `FIRST` et une poussée (d 43 → 36, az −12 → −20) qui arrive sur `POSE0` à la vitesse où c1 repart (`D.loop`, `glide(0.9, 1.4)`) · raccord : la lentille qui allait vers l'œil y est.

## Poses qui cadrent (vues sur planche)
- blister au poste de rejet : `{ tx: RX, ty: DY + 5, tz: RZ, d: 74–104, az: −8 → 1, el: 36–38, CLOSE }`.
- bac (rejetées lisibles) : `{ tx: BX − 10, ty: 600, tz: ST.reject.z, d: 380, az: −25, el: 52, SHARP }` (à d 560 de côté : on est dans les parois).
- coupe des larmes : `{ tx: AX + 0.2, ty: 2.5, tz: 0, d: 10, az: 4, el: 2, fov: 32 }` (`cut` 1).
- douche : `{ ...VIEW.shower, side: 320 }` ; goutte de l'amibe : visée `A1 = (−13.72, 3.83, 0.15)`, d 12–15.
- l'oxygène (`o2` 1) encombre tous les plans de l'œil hors de la première image : il est à 0 partout ici, la boucle le rallume (`FIRST`).

## Un cran en dessous (dit franchement)
- **482,30 → 483,80 le bac** : les rejetées font ≈ 5 % du cadre chacune ; ce qui vole au bac est une **lentille** (machines.js ne fait voler que sa copie), pas le blister ; `blister` 0 sur la coupe efface aussi les sept copies de la palette (hors cadre).
- **491,95 → 501,13 le doigt** : recadré de d 122 à d 100 → 64 sans planche après coup (vu à d 122 et en test à d 34 : la lentille au bout du doigt se lit à d 34).
- **574,43 → 587,23** (les deux camps, like, rendez-vous) : recadrés par le calcul (d 70 → 104, `side` 460–480) après la dernière planche ; à la fin du rendez-vous le bord droit de l'œil atteint ≈ 54 % de la largeur.
- **587,23 → 590,47** : la boucle revient sur `POSE0`, l'œil au centre : la moitié droite n'est plus libre les 3,2 dernières secondes (choix du plan).
- La retitre (523,5 → 529,3) passe la coupe vers le filet (527,10) : voulu par le plan (« filet » tombe sur le filet).

## Ce que qa risque de signaler
Coupes : 482,30 · 483,80 · 491,95 (mix) · 501,13 (dip) · 505,60 · 508,20 · 509,96 · 519,42 · 523,56 · 527,10 (mix) · 532,65 (dip) · 536,61 · 547,38 · 560,13 · 566,92 · 570,33 · 574,43 · 575,28 · 582,39 · 587,23 (mix). Mouvements les plus vifs : 539–541 (la plongée dans la goutte), 554–557 (le recul, la coupe qui se referme). Deux coupes à 0,85 s d'écart (574,43 / 575,28, le duel). Les palettes qui filent (483,8 → 491,9) : rayures à 300 cm/s en plan très large.

## À changer ailleurs
1. `world.js` · `HAND.c56.to` (information : c5 ne le lit pas, c6 pose le sien) → `to: { ...VIEW.pack, tx: ST.reject.x + HERO.slot[0], tz: HERO.slot[2], d: 104, az: -8, el: 36 },` (et `HERO` dans l'import de `plan.js` s'il n'y est pas).
2. Optionnel, `machines.js` / `lentille.js` : quand `S.blister > 0.5` et `S.reject > 0.04`, faire voler le blister du héros (au lieu de la lentille) le long de la trajectoire de `flying` — « Ce blister-là se jette » montrerait alors le blister.
3. Sons, pour le monteur-son (rien écrit dans `sfx`) : `hit` dans le souffle après « jette » (`perce$`) et après « Fermé » (`derriere$`), sous les deux punchs ; `swish` sous les deux fouets de carte (501,13 et 532,05 → 532,65) ; `click` léger quand l'amibe paraît (`kAmibe`, dans le souffle après « microscopique »).

## Images lues
30 (p1 8, p2 8, p3 7, p4 7).
