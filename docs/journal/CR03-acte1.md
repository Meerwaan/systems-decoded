# CR03 — acte1.js (01 L'HEURE : accroche → principe, 0 → `toreservoir` 21,18)

## Lu
recette-agents, recette-actes, regles-image, CR03-actes-maj puis § acte1 de CR03-actes, world.js, main.js, plan.js, `npm run script -- CR03`, direct.js (cut, path, punch, match), journaux concorde / piste / état, CR02 acte1 (forme), `feutre`.

## Monté
- **0 → 1,90** : POSE0 (arrière 3/4, d 900), `path` qui suit l'avion un peu moins vite que lui (il prend de l'avance dans le cadre). L'avion roule (`run` 10 300 → 10 860, ≈ 290 /s) et cabre (`pitch` 2 → 6) ; « feu » : `fire` 0,85 → 1, punch court (relâché avant la coupe).
- **1,90 coupe sur « 16 »** : devant lui, bas, sur sa gauche, au téléobjectif (d 1 700, az −58, fov 22 → 30) : une caméra quasi fixe (elle glisse de 70 /s) qui panote quand il passe ; il quitte le sol sur « Trop » (`alt` 0 → 6 de 3,09 à 3,89), punch « freiner » court.
- **4,47 coupe sur « Il te reste »** : sous l'aile gauche, de l'avant (d 210, az −26) → `VIEW.aile` atteint sur « aile » (el −12 au lieu de −6 : l'intrados et le réservoir 5 face caméra). L'état revient avant la rupture (`tear` 0,25, `leak` 0,2, `fire` 0,5). « réservoir » : `culprit` 2, `fault` 1. « ouvert » : `tear` → 1, `leak` → 1, `fire` → 1, la caméra recule sans lâcher le réservoir (d 90 → 205, az 31 → 49). « l'intérieur » : cercle `feutre` sur `concorde.A.tank5` (pas `A.panel` : il part avec le panneau), punch. L'avion ralentit à 130 /s (plan d'explication), `alt` 9 → 20.
- **10,67 coupe** : la piste d'en haut (`VIEW.runway`, `shift` 220 : l'avion au-dessus des sous-titres), état propre, `stop` 1 ; « V1 » : `v1` 0 → 1, punch ; recul qui fait entrer le bout de piste sous l'en-tête à « Avant » ; le train avant sur la ligne SUR « Après » (`run` 6 200 pile) ; punch « non-retour » ; `run` → 11 300 à la sortie, `pitch` 0 → 7 à la fin (« tu décolles ») ; `chip-v1` de « 150 » à la sortie, punch court.
- Toutes les visées et la lumière (`fx fy fz fs`) de 0 à 10,67 sont calculées depuis l'état de l'avion à l'instant de chaque clé (`onPlane` + la même loi linéaire que les tweens).

## Planches (`.cache/planches/CR03/acte1/`, 26 images lues : budget épuisé)
- p1 (8) : 0 → 6,96. POSE0 bon. La « charge » à d 950 : l'avion coupé, trop gros, sorti à gauche → refait. Sous l'aile à el −6 : intrados en bande en haut, réservoir illisible → el −12.
- p2 (8) : charge à d 1 500 az −40 : un profil, presque la même image que POSE0 (faux raccord) → az −58 au téléobjectif. Sous l'aile : le 5 rouge se lit bien ; le jet et le feu invisibles (la traînée passe à côté de la caméra à az 31) → recul sur « ouvert ». Piste : l'avion sous les sous-titres à 10,75.
- p3 (8) : charge 3/4 avant, il fonce, le feu derrière : ✓ (≈ 60 % de la largeur). Sous l'aile après « ouvert » : le 5 rouge, le cercle, le train, la lueur du feu derrière : ✓ (le jet de kérosène lui-même reste peu net). Piste : barre verte → rouge, ligne V1, chip ✓, mais le bout de piste sous l'en-tête à 14,0.
- p4 (2) : recul à d 19 000 : le bout toujours sous l'en-tête. Corrigé ensuite **par le calcul** (projection vérifiée sur la planche : 1 427 calculé / ≈ 1 420 vu), clés résolues pour l'avion à y ≈ 1 100–1 180 et le bout à y ≈ 470 : **non revu à l'image**.

## Pas au niveau (dit franchement)
- **Principe 13,6 → 21,2** : clés résolues par projection, pas regardées. À tirer en relecture : 14,0 · 15,6 · 18,0 · 20,8 (le bout de piste sous l'en-tête ? la lumière fs 7 500 couvre-t-elle le bout ?). L'avion y fait ≈ 15 px (le plan l'acceptait : la piste est le sujet).
- **Sous l'aile, « ouvert » → « Comment ? »** (8,04 → 10,67) : le panneau part et le feu prend, mais le jet de kérosène se lit en lueur orange plus qu'en jet (il file derrière les nacelles).
- **Charge** (1,90 → 4,47) : le feu se lit en lueur derrière l'avion, pas en traînée (vu de l'avant, comme le disait le journal du décor).

## Sons (pour le monteur-son)
- 0 → 1,3 : le grondement du feu et des réacteurs (l'image bouge dès l'image 1) ; « feu » 1,36 : le feu qui enfle.
- 1,90 : coupe (souffle entre « feu » et « 16 », ≈ 1,4–1,8).
- ≈ 3,3–3,9 : l'avion quitte le sol (« Trop ») ; passage devant la caméra jusqu'à 4,4.
- 4,47 : coupe sous l'aile ; 8,04 « ouvert » : le panneau qui part et le jet (souffle après « ouvert ») ; 8,76 cercle.
- 10,67 : coupe vers la piste ; 12,02 la ligne V1 qui se trace ; 15,38 la barre qui vire au rouge (souffle après « Après ») ; 20,24 la puce.

## À changer ailleurs
Rien.

## Retouche du 13/11 (retoucheur ; planches `.cache/planches/CR03/acte1-retouche/r1–r5.jpg`, 5 images lues)
- **Piste vue d'en haut, 10,67 → 21,18 (avion ≈ 15 px, plage lente)** → plus de vue à 15–21 000 : une **poursuite** au-dessus, derrière lui sur sa gauche (d 1 350 → 1 600, fov 32, el 14), visées calculées sur sa course (`runAt`/`rollAt`, la même loi que les tweens `run` / `pitch`), az 80 → 48 sur le plan (il glisse vers son flanc quand il cabre), `side` 50–80 à partir de « décolles » (sa queue hors des boutons TikTok). La lumière le suit (`glow`, fs 1 600, en tweens linéaires sur la même loi). → vérifié à 10,8 · 12,1 · 13,5 · 15,4 · 16,5 · 18,0 · 19,5 · 21,1 : Concorde ≈ 30 % de la largeur, barre verte devant lui en perspective, ligne V1 en haut à gauche à 13,5 puis sous son nez SUR « Après » (15,4), barre rouge ensuite, puce 150 lisible ; le sol défile. État du raccord à 21,18 inchangé (run 11 300, pitch 7, stop 1, v1 1) ; la **pose** à 21,18 change (poursuite az 48, d 1 600 au lieu de la vue haute) — l'acte 2 coupe à cet instant.
- **Charge, 1,90 → 4,47 (petit, lent, feu en lueur)** → caméra au sol plus près (1 030 → 690 au lieu de 1 700), qui **avance vers lui** à 120 /s pendant qu'il charge, fov 30 → 44 → 50. → vérifié à 1,95 · 2,5 · 3,0 · 3,5 · 4,0 · 4,4 : il occupe ≈ 90 % de la largeur et grossit jusqu'à déborder, le feu une traînée rouge derrière lui à partir de 3,5. Faible : il reste presque de profil (vu au ras du sol, le delta se lit mal de trois quarts avant), il ne « passe » pas la caméra.
- **Jet de kérosène, 8,04 → 10,67 (lueur orange)** → `fire` 0,02 à la coupe c2 (au lieu de 0,5) et le feu ne prend qu'à `interieur1` + 0,3 ; la caméra recule **sur le côté** après « ouvert » (az 22 → 9 → 2, d 105 → 240, `side` 120–160) : le jet traverse le cadre au lieu de venir vers l'objectif. → vérifié à 8,3 · 8,7 · 9,2 · 10,0 · 10,5 : jet pâle qui file vers la droite sous l'aile, puis le feu au bout. Le panneau arraché passe en rouge flou devant l'objectif vers 8,7–9,2 et masque le jet un instant.
- `eye` retiré (plus utilisé). `npm run check -- CR03` passe.

## Reprise du 15/11 (agent `acte`, 26 images lues : budget épuisé ; planches `.cache/planches/CR03/acte1-reprise/p1–p4.jpg`, ancien fichier `acte1.avant.js` au même endroit)
Consigne : sujet GRAND comme la locomotive du CR04, aucun plan vide ocre ou noir ; éviter soleil sous l'en-tête, bord du feu en aplat orange, feu en amas de près en enfilade. **Attention minutage** : `abo` et `boucle` ont changé dans `episode.json` → le `beatHash` ne colle plus, toute la page tourne sur le minutage ESTIMÉ (205 s au lieu de 148 ; `choc` 1,73 au lieu de 1,36). Tout est écrit en repères : la voix réenregistrée recalera. Les instants des planches ci-dessous sont estimés.

### Monté
- **0 → c1 (« 16 » − 0,1)** : POSE0, `path` qui suit l'avion de près (d 480 → 455, az 50 → 39, el 1 → 2,4 : on tourne vers son flanc, le soleil sort du cadre dès « feu »). `fire` 0,85 → 1 sur « feu », punch court.
- **c1 → c2 : son train gauche** (bogie, jambe, intrados et nacelles au-dessus), de l'avant et bas, la caméra à 3 du bitume qui court avec lui (`gearKey` : el calculé pour la hauteur), az −64 → −82, d 125 → 118, fov 36 ; « Trop » : les roues quittent le sol ; punch « freiner ». `fire` 0,7 à la coupe : de l'avant, la racine du feu passe derrière le train (à az −48 elle faisait une dalle jaune à droite : p1, p2).
- **c2 → c3 : sous l'aile, par-dessous** : l'avion monté à `alt` 110 → 135 (coupe et plan d'explication : il faut de la place sous l'intrados), la caméra dessous et devant à gauche (el −52 → −60, d 125 → 100, shift 90), l'intrados plein cadre, le 5 rouge sur « réservoir », le panneau sur « ouvert », cercle `feutre` + punch « l'intérieur », puis la caméra tourne vers son flanc (az −40 → 26) sans reculer loin (d 150–175) quand le feu prend.
- **c3 → toreservoir : poursuite basse** derrière lui sur sa gauche (d 880 → 1 000, el 8 → 6, fov 32), az 84 → 38 (de dos : la piste, la barre verte et la ligne V1 droit devant, sous l'en-tête ; puis son flanc quand il cabre) ; `glow` fs 1 100 (au lieu de 1 600). Avion ≈ 55–60 % de la largeur (≈ 30 % avant). Loi `run` / `pitch`, V1, barre, punchs, `chip-v1` inchangés.

### Vu (p3, p4)
- Train : grand, roues, nacelles, le feu en langues orange entre la nacelle et le train, plus de dalle. Bas du cadre : bitume sombre sous les sous-titres.
- Sous l'aile (« ouvert ») : intrados plein cadre, contour rouge du 5 net, train. Le haut du cadre était noir (ciel au zénith) → shift 90 et caméra plus près à « Comment » : **non revu**.
- Poursuite : V1 (16,42 estimé) — la piste en perspective, la barre verte jusqu'en haut à gauche, la ligne V1 ambre sous l'en-tête, l'avion de dos ≈ 55 %. Après / 150 (az 55, ancienne valeur) : barre rouge, ligne sous le nez, puce lisible, l'avion de trois quarts ≈ 60 %. Pas de soleil.

### Pas au niveau / non vérifié (dit franchement)
- **Image 0 (POSE0, imposée)** : le disque du soleil à y ≈ 460, juste sous l'en-tête ; il sort du cadre avant « feu ». La moitié basse est du bitume sombre.
- **Sous l'aile après les derniers réglages** (shift 90, « Comment » d 150 az 16, sortie d 175 az 26) : non revu. À tirer en relecture : `promesse+0.1`, `promesse:ouvert+0.4`, `promesse:Comment+0.3`, `toprincipe−0.05`. Le jet de kérosène se voit peu par-dessous ; la racine du feu, jaune, peut refaire une dalle à droite à « Comment ».
- **Poursuite après les nouveaux az** (Avant az 72, Après 60, décolles 50) : seul V1 revu. À tirer : `principe:Avant+0.3`, `apres+0.1`, `principe:décolles`.
- Bitume ocre un peu plat autour de l'avion dans la poursuite (lumière `fs` 1 100) : lisible (marquages, herbe), pas une dalle.

### Sons (pour le monteur-son)
- 0 → c1 : grondement réacteurs + feu ; « feu » : le feu qui enfle.
- c1 (souffle avant « 16 ») : coupe sur le train, roulement des roues sur le bitume ; « Trop » + 0,4 : les roues quittent le sol (le roulement s'arrête net).
- c2 (« Il te reste » − 0,12) : coupe sous l'aile ; souffle après « ouvert » : le panneau arraché + le jet ; `interieur1` + 0,3 : le feu qui prend.
- c3 (`toprincipe`) : coupe ; « V1 » + 0,1 : la ligne qui se trace ; souffle après « Après » : la barre qui vire au rouge ; « 150 » − 0,1 : la puce.

### À changer ailleurs
- Rien dans le contrat. (Info chef : le minutage estimé tient tant que `abo` / `boucle` ne sont pas réenregistrées.)

## Retouche du 15/11 (agent `retoucheur`, 4 planches lues : `.cache/planches/CR03/acte1-retouche/r1–r4.jpg` ; minutage sur la vraie voix)
- **Heurté à 4,0 s (qa 14,3)** → `gearKey` : l'objectif ne reste plus à 3 du bitume, il monte avec l'avion (`3 + 0,85·alt`) ; avant, il basculait de ≈ 50° vers le haut entre « freiner » et la coupe c2 pendant que le train grimpait (alt 6 → 110 en ≈ 1 s). Clé de plus au coude de la montée (`Trop` + 0,6) pour que la visée colle au train. POSE0, image 0, c2 et son état intacts. Vu à 3,5 / 3,9 / 4,0 / 4,3 (r1, r2) : le train reste au même endroit du cadre, le sol s'éloigne dessous. **Non mesuré par qa** (pas de brouillon rendu ici) : `camera` donne encore 132 °/s à la seconde 4 (144 avant), la translation à 290 /s y compte.
- **12–21 s, poursuite** → l'avion ACCÉLÈRE (loi `run` quadratique : 2 500 à c3, 6 200 pile sur « Après », 11 300 à `toreservoir`, posée en tweens droits entre les clés caméra) ; la caméra passe **derrière lui sur sa DROITE** (az 98 → 124 : le soleil bas, ouest-sud-ouest, n'entre jamais) et **le rattrape** (d 600 → 440, el 12 → 7, `shift` −300 à −330 : l'avion bas, le delta sur toute la largeur, la piste, la barre et la ligne V1 au-dessus de lui). Vu (r4) à 11,0 · Avant+0,3 · Après+0,05 · décolles+0,2 · Ce+0,3 · 150 · 20,8 · 21,12 : avion ≈ 90–100 % de la largeur, bas du cadre rempli jusqu'à y ≈ 1 550, nez sur la ligne à « Après », barre rouge, nez levé à la fin, aucun disque de soleil, puce lisible. `camera` : 88 → 129 °/s de 12 à 20 s (63 → 59 avant).
- Essayé et abandonné : un passage de profil (coupe sur « tu décolles », az 235 → 150, r3) — un delta de profil est un trait dans un cadre vertical, ciel noir au-dessus.
- À revoir sur le brouillon : qa « heurté » à 4,0 et le rythme 16–21 s ; aucune image parasite attendue (aucun tween ne se chevauche, la coupe c3 remet `run` 2 500 = la loi).
- À changer ailleurs : rien.

## Retouche du 15/11, deuxième (agent `retoucheur`, 2 planches lues : `.cache/planches/CR03/acte1-retouche2/avant.jpg`, `apres.jpg`)
- **Heurté à 4,1 s (qa 14,1 sur le brouillon 2)** → la cause n'était pas la visée mais la **montée filmée** : alt 6 → 110 en 0,58 s (`Trop` + 0,6 → c2), objectif collé au train, les marquages de piste traversaient le cadre (à 4,1 le train sautait en haut, les tirets blancs en traînées). Maintenant l'avion monte doucement à l'écran (alt 6 → 20, ≈ 24 /s, `run` inchangé ≈ 310 /s) jusqu'à `jb` = dernière image avant c2 (k/30 < c2), et **saute le reste dans la coupe** (tween de `jb` à c2 : aucun échantillon d'obturateur entre les deux). Dernière clé caméra du train sur `jb` (az −81, d 119) au lieu de c2. POSE0, image 0, c2 (pose, état, alt 110, lumière) intacts ; instants de la voix inchangés.
- Vérifié : fluidité mesurée sur 43 images snap (formule de qa, 270 × 480) : 12,5 → **5,8 à 4,1 s**, ≤ 6,7 de 3,4 à 4,8 s. `camera` seconde 4 : 132 → 116 °/s (le reste est la translation de la caméra qui court avec le train, comme aux secondes 2–3 : 144, 147, non relevées par qa). Planche à 3,5 · 3,9 · 4,1 · 4,4 · 4,4667 · 4,5 : le train au même endroit, roues en l'air, bitume dans la moitié basse ; 4,4667 encore le train (pas d'image de saut), 4,5 sous l'aile comme avant.
- À revoir sur le prochain brouillon : qa « heurté » à 4,1 (attendu ≤ 9).
- Sons : rien à recaler (le roulement s'arrête toujours sur `Trop` + 0,4).
- À changer ailleurs : rien.
