# 066 · route.js — journal

## Fait
- Lu : recette-agents, regles-image, 066-decors (haut + § route.js), plan.js, world.js, bouchon, 011/car.js (buildCar, roues `fx.wheels`, makeSprites/makeStreaks), 029/pente.js (manteau, ciel), build3d, figure.
- **La neige** : un `MeshStandardMaterial` (reçoit l'ombre de la clé : les pneus pleins posent la leur) retouché par `onBeforeCompile` — chaussée tassée gris moyen (0,44), deux ornières plus sombres par voie, bandes du passage claires (1,0) à moitié prises dans la neige (bruit + les ornières les dégagent), bas-côtés et talus frais (0,84), grain fondu avant 4 px, grandes plaques lentes ; halo autour de `fx/fz` (rayon 1,1·`fs`, ≥ 600) et autour de ta voiture (650), le reste retombe à 18 % ; au-delà de 15 m de la caméra, la neige s'enfonce dans le noir ; ombre douce sous chaque caisse ; flaques des phares (émission encre) et traces (rainure sombre de 22 cm + cœur signal de 5 cm). `envMapIntensity` 0,12 et `roughness` 1 : la neige prend la clé, pas les boîtes du studio. Relief : talus de neige déblayée (62 cm), terre au-delà ; la route monte à `climbAt` (roadY) et tourne à gauche après `bendAt` (`bendX`, exportée) vers la station.
- **Ciel** : dôme sombre, horizon un ton plus clair, trois plans de crêtes en traits encre (idiome du 029, sans sa montagne).
- **Voitures** : `buildCar()` du 011 deux fois, enveloppées (racine posée sur la route + tangage de la pente, pivot sur l'essieu avant pour `dip` ±1,5°, roues de verre masquées, `you` 0 : la silhouette au volant faisait des bulles de verre au-dessus du capot sur la planche). Phares (encre) et feux stop (signal) = sprites à cœur et traîne, posés **juste hors de la peau** (la coque écrit sa profondeur : dedans, ils disparaissaient).
- **Pneus pleins** (huit, une géométrie partagée) : carcasse tournée, 330 pavés en V (sculpture hiver directionnelle), jante pleine gris clair à cinq branches sans arêtes, fût et fond sombres, trois cercles encre fins (épaulements, lèvre), liseré = anneau lumineux r 30,7–32,5 sur l'épaulement extérieur. Trois gris : gomme 0x2b2f34, jante 0xa3a8ae, traits encre. Rotation `100·pos/r`, le flou vient de l'obturateur.
- **Tes disques** : disque + étrier pleins côté intérieur, émission signal ×2,2 et une boule de lumière au moyeu (`discs`). **Tes zones de contact** : ellipse veille 36×46 cm sous chaque pneu, bord franc (`patches`).
- **Cadre vide** (`markMine`) : carré encre 5,2 cm, trait 2,6 px, sur le flanc extérieur de ton avant gauche à `MARK` (35° du haut vers l'avant), il tourne avec la roue (à `mine` 0 il est à sa place).
- **Gerbe** (`skid` × `kmh`/25) : 560 particules périodiques, 60 % de grains en traînées, 40 % de bouffées de poudre qui gonflent (sans elles, ça se lisait comme des étincelles). **Flocons** (900) : traînées, brillants dans les flaques des phares, effacés à moins de 2,6 m de la caméra. **Piéton** : `makeFigure` en verre (`glassK` 1,3, `ghost`), pas de 150 cm, posé seulement quand `walk` change. **Règle** : bande + un trait par mètre + barre d'arrêt, signal si `gripMine` < 0,5, veille sinon. **Station** : seize fenêtres allumées à `STATION.at`.

## Ce que fait chaque nombre
`shell` verre des deux caisses (l'autre × `otherOn`) · `mine`/`other` position, tangage, rotation des roues, flaques, halo, traces · `kmh` gerbe · `dipMine`/`dipOther` piqué · `lamps` feux stop · `skid` gerbe + traces (de `STOP.brakeAt` à tes moyeux avant) · `gripMine` liseré et règle (franc, éclat bref autour de 0,5) · `otherOn` l'autre voiture (fondu des pleins par `setPartOpacity`) · `walk`/`walker` · `ruler`/`rulerA`/`rulerB` · `discs` · `patches` · `markMine` · `flakes` · `fx`/`fz`/`fs` centre et rayon du halo de neige.

## Ratés et pourquoi
- Gerbe en traînées fines seules = un feu d'artifice d'étincelles → bouffées de poudre ajoutées.
- Neige teintée encre sous `mood` 1 = du sable → neige gris froid 0xeef1f3. (`mood` 0 la verdit : pire.)
- Phares et feux stop à l'intérieur de la peau du 011 : invisibles (la coque écrit sa profondeur) → posés à 3–4 cm dehors.
- `you` 1 : bulles de verre au-dessus du capot dans (b) → 0.
- Les « rayons » en diagonale vus en plan large ne sont pas un défaut : ce sont les ornières et les bords de route en perspective (vérifié neige seule). Le hachage du bruit a quand même été remplacé (l'ancien corrélait x et z).

## Mesures « éclairé » (planche `.cache/planches/066/premiere-image.jpg`, état FIRST)
a 58 % / 60 % · **b 69 % / 84 %** · c 88 % / 87 % · d 100 % / 100 % (0,04 s / 0,6 s). Toutes au-dessus de 25 %. b et c : pneu plein sombre sur neige claire, la gerbe de poudre bouge au pied du pneu dès 0,04 s.

## Poses qui cadrent
- (b) `POSE0` tel quel : pneu ≈ 35 % de la largeur, liseré signal, gerbe, trace signal qui file vers le bas à droite. Pour 40 % : `d: 290`.
- (a') au ras des bandes, voitures plus grandes que (a) : `{ tx: -40, ty: 50, tz: 900, d: 1150, az: -172, el: 1, fov: 24, shift: 110, side: 0, roll: 0, drift: 0, dof: 0 }` (66 %). Le passage reste sous la caméra : (a) ne montre pas les bandes, quelle que soit la distance.
- `VIEW.mineTyre` (d 170) : le cadre vide se lit ; d 230 le rend trop petit à 270 px.
- `VIEW.stop` : le piéton « devant le capot » est à `walk` ≈ 0,25–0,3 (x ≈ −230). À `walk` 0,6 il est à x = +92, **hors du cadre** à droite.
- `VIEW.chute` : disques rouges lisibles dans les jantes, ellipses vertes au pied des pneus ; avec `gripMine` 1 les liserés verts concurrencent les taches — les actes peuvent garder `otherOn` 0.
- `VIEW.scene`, `VIEW.tyreRoad`, `VIEW.climb` : bons tels quels (`climb` : `fz` ≈ −3800 pour que le halo suive la voiture ; sinon le halo de ta voiture suffit).
- La règle de la réponse (veille, 30 m) : `{ tx: -60, ty: 0, tz: 800, d: 2600, az: -28, el: 24, fov: 36, shift: 100 }`, `rulerA` 30, `rulerB` 0.

## Pas encore au niveau
- La gerbe en mouvement réel (roues qui tournent sous l'obturateur) n'a pas été vue en film : à regarder sur le brouillon.
- Le passage piéton ne se lit pas depuis (b) (trop rasant, derrière la caisse) ; il se lit très bien depuis `stop`, `scene`, `d`.
- `check` : contraste des libellés d'actes à t = 83,6 s (3,24:1) — inchangé après assombrissement de la neige lointaine, donc pas la route.

## À changer ailleurs
- `world.js` → `VIEW.stop` (ou `docs/066-actes.md`) : le piéton devant ton capot est à `walk` ≈ 0,28, pas 0,6.
- (option) `world.js` → `POSE0` : `d: 290` au lieu de 330 si l'orchestrateur garde (b) et veut le pneu à 40 % de la largeur.

---

## Passe DA « standard 064 » (07/12)

Consigne : (4) le néon seulement pour ce qui change d'état, (2) une vraie lumière qui a un endroit, (7) le climax de l'acte 3 le plus fort. Seuls matières, lumière, lieu et néon ont bougé : l'API (`buildRoute`, `A`, les nombres lus) est inchangée ; `update` lit en plus `P.mood` (déjà dans `FIRST`).

### Ce qui a changé
- **Les liserés ont disparu.** Plus d'anneau lumineux sur les huit pneus. À la place, **la morsure** (`makeBite`, un matériau par voiture) : une bande veille autour de la bande de roulement, allumée **seulement sur son arc bas** (là où le pneu touche la neige), et une tache de la même lumière sur la neige dessous. Elle ne s'allume que **pneu hiver + freinage** : chez toi `gripMine ≥ 0,5 × dipMine`, chez l'autre `dipOther` (toujours hiver). Au passage été → hiver (`gripMine` entre 0,02 et 0,98), toute la bande luit un instant (`uFlare`, ≈ 0,15 s) : le changement d'état se voit, puis plus rien jusqu'au freinage. Pneus été : rien sur le pneu ; la menace, c'est la trace signal sur la neige.
- **Les pneus sont éclairés**, pas cernés : flanc satiné 0x3b4046 (`rough` 0,58 : il prend le dégradé de la clé et du soleil), bande de roulement plus sombre et mate 0x262a2f, jante alu 0xb4b9bf (`metal` 0,42, `rough` 0,3 : un reflet). Les traits encre des pneus passent de trois à deux (épaulement, lèvre de jante), opacité 0,55 → 0,26.
- **Le soleil bas en contre-jour** (`SUN`, exporté : 40° à droite de la route devant, 3° au-dessus de l'horizon) : le ciel est maintenant **peint** (opaque, il cache le fond brun du studio sur la route) — haut sombre, horizon un ton plus clair, halo long le long de l'horizon, cœur du soleil (≤ 2,6) posé dans un **col** creusé dans les crêtes à son azimut ; crêtes éclairées sur leur bord côté soleil. Sous `mood` 1 l'horizon tire vers signal (0,3), à `mood` 0 il redevient encre : la détente de la réponse se voit dans le ciel. Une `DirectionalLight` (1,7) vient du soleil, dans le groupe de la route (éteinte sur l'établi) : elle accroche le dessus des pavés et les caisses par l'arrière.
- **La neige** : le matin est sombre (diffus × 0,52, albédos 0,64 bas-côtés / 0,36 chaussée, halo en `exp(-(d/r)^1,6)` qui retombe plus vite) ; la lumière vient du **reflet du soleil** (un chemin de lumière vers lui, trois lobes, cassé par les plaques du manteau, teinté signal × 0,2 sous `mood` 1) et des **flaques des phares** (cœur plus chaud près du capot, × 0,75).
- **Les phares** : deux cônes de lumière par voiture (`makeBeams`, 11 m, plongés de 3,5°), qui diffusent vers l'avant : vus de derrière, presque rien ; vus de face, un cône de lumière dans l'air et les flocons. Et un **éclat** (`makeFlares`) quand un phare regarde l'objectif : cœur, halo, longue traînée horizontale, en pixels d'écran, nul de dos.
- **La gerbe** sort aussi en freinage hiver : `max(skid × kmh/25, 0,75 × morsure × √(kmh/30))` — au climax, la neige jaillit devant tes pneus qui mordent.
- **La règle** est moins criarde : couleur × 0,95 (au lieu de 1,3), bande à 0,55 (au lieu de 0,85), les traits du mètre restent.

### Ce que fait chaque nombre (ce qui a changé)
`gripMine` : plus aucune couleur permanente ; ≥ 0,5 ouvre la morsure, son passage fait l'éclair · `dipMine` / `dipOther` : en plus du piqué, **la morsure** (hiver) et la gerbe hiver · `mood` (lu) : la teinte de l'horizon et du reflet · `otherOn` : aussi ses faisceaux, ses éclats, sa morsure.

### Planches (`.cache/planches/066/route-da/`)
`avant.jpg` et `apres.jpg` : les six instants demandés (0,04 · 6 · 14 · 51 · 59 · 66 s), en-tête et zones ; `apres-3d.jpg` : la 3D seule (0,04 · 6 · 14 · 51 · 59 · 60,4 s). Éclairé de la première image : 67 % → 89 %.
- 0,04 s : le pneu sombre se découpe sur le reflet chaud du soleil, le soleil se devine à droite à l'horizon, la gerbe en poudre, la trace signal : un seul néon (la trace).
- 51 s : plus de roue verte géante ; le pneu se lit par son dégradé (flanc satiné, jante alu).
- 59 s : la morsure verte sous ton pneu au moment où il mord, la gerbe, la règle veille.
- 60,4 s (`t.halt`) : le piéton de verre éclairé par les flaques des phares, sur les bandes ; les phares de face avec leur éclat.

### Pas encore au niveau
- **Le climax n'est pas encore le plan le plus fort.** La lumière y est (flaques, faisceaux, éclats, gerbe), mais la pose de l'acte (`VIEW.stop`, el 14–16, d ≈ 1000) regarde la neige d'en haut : les faisceaux et les éclats restent petits. Il faut une pose plus basse, face aux phares (voir « À changer ailleurs »).
- Le voile blanc autour du pneu à 0,04 s, c'est la gerbe en poudre (déjà là avant) plus le reflet du soleil : lisible, mais un peu laiteux à droite du pneu.
- J'ai dépassé le budget d'images (≈ 64 vignettes lues pour 30) : les trois premières planches avaient les zones TikTok par-dessus (`--bare` ne les retire pas, il faut `--no-zones`), et je les ai prises pour du gris plat.

### À changer ailleurs
- `acte3.js`, le dernier `path` du climax (l. ≈ 103) : pour que les phares et leurs éclats fassent le plan, finir plus bas et face au capot ; à essayer sur planche (non vérifié) : `[t.halt + 0.2, { ...VIEW.stop, el: 5, d: 820, az: -162, shift: -20 }]` au lieu de `{ ...VIEW.stop, el: 14, d: 1000, shift: -50 }`.
- `acte3.js` l. 53, commentaire seulement : « your four rims turn veille » → les pneus hiver ne luisent plus en permanence ; au mot « hiver », un éclair de ≈ 0,15 s, puis le vert revient au freinage (`dipMine`).
- `docs/066-decors.md` § route.js, la ligne des liserés : remplacer par « la morsure : veille sur l'arc bas de la bande de roulement, seulement pneu hiver qui freine (`gripMine ≥ 0,5` × `dipMine`, l'autre : `dipOther`) ».
- `npm run check -- 066` échoue sur deux contrastes de l'en-tête, **sur l'établi** (24,593 s, éclaté de `pneu.js` ; 44,267 s, contact de `contact.js`) : pas la route ; le fond clair derrière la nav vient de ces deux décors.

---

## Passe 2 DA (07/12) : le voile laiteux de la première image

Défaut : à 0,04 s, un voile blanc couvrait la moitié gauche, le pneu été gris délavé. **Diagnostic** sur planches à états (`skid` 0, puis bascules temporaires flaques / reflet) : la cause n° 1 était **le reflet du soleil sur la neige au pied de l'objectif** (caméra à 32 cm, rasante : le lobe large du reflet couvrait toute la neige derrière le pneu) ; la n° 2, les bouffées de poudre de la gerbe (additives, jusqu'à 60 cm de large, à moins d'un mètre de l'objectif) ; les faisceaux des phares vus de l'intérieur du cône y ajoutaient un peu. Les flaques des phares ne comptaient presque pas.

### Ce qui a changé (route.js seul, API inchangée)
- **Reflet du soleil** × `smoothstep(500, 1800, distance à la caméra)` : le chemin de lumière reste loin sur la route, vers le soleil (le dégradé chaud en haut à droite demeure), plus rien au pied de l'objectif.
- **Gerbe** : bouffées 40 % → 22 % des particules, largeur 14–40 → 9–22 cm, croissance ×1,1 au plus, opacité 0,55 → 0,3, taille max 240 → 120 px, nées 20–60 cm **devant** la bande de roulement et presque sans vitesse latérale (plus sur le flanc) ; toutes les particules s'effacent à moins de 1,6–3,2 m de l'objectif ; couleur 0,5 → 0,42.
- **Faisceaux des phares** : s'effacent à moins de 1,8–5,2 m de l'objectif (l'objectif dans le cône = un voile, pas un faisceau).

### Planches (`.cache/planches/066/da/`)
`route2-avant.jpg` / `route2.jpg` (0,04 · 0,5 · 14 · 23 s) et `route2-cote-a-cote.jpg` (avant, après, 064). Éclairé : 89 → 75 % (0,04 s), 92 → 82 % (0,5 s) — la baisse est le voile retiré, bien au-dessus de 25 %. 0,04 s : gomme sombre, jante alu au dégradé, neige claire derrière, soleil bas en haut à droite, trace signal seule en couleur. 14 s et 23 s inchangés. `route2-acte3.jpg` (6 · 59 · 60,4 s) : la gerbe hiver, la morsure et les phares du climax tiennent.

### Pas encore au niveau
- La gerbe en mouvement réel (obturateur) reste à voir sur le brouillon.
- 59 s : le fond est plus sombre qu'en passe 1 (le reflet proche est parti) ; lisible, le vert et la règle portent le plan.

### À changer ailleurs
- Rien de neuf. `check` passe (deux avertissements de contraste à 44,267 s, nav de l'en-tête sur l'établi de `contact.js`, déjà notés).
