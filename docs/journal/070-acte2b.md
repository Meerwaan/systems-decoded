# 070 · acte2b.js — journal (principe, repos · 28,53 → 50,24)

## Monté

| Instant | Plan | État |
| --- | --- | --- |
| 28,53 → 31,11 | coupe → la fusée en coupe (`section` d 44 → 38, orbite az −2 → −14), « Pourquoi il dort… Pas d'interrupteur » | `{ ...BENCHED, tilt 50, section 1, rust 1, warn 0, spin 0 }`, `litLocks` 0,8 à +0,25 s |
| 31,11 → 33,06 | coupe → l'obus dans le tube de verre (onAxis 16, d 145) ; sur « tir » 31,64 : flash à la culasse, `bore` 0 → 130 (1 s, `power2.in`), la caméra vole avec lui hors de la bouche (`FLY`) | `barrel 1`, `grid 0,06`, `spin` 0 → 1,4 ; `litFuse` sur « fusée » |
| 33,06 → 36,8 | coupe → les verrous en gros plan (d 26, shift 0), `path` qui recule doucement | `setback` sur « reculer » 34,04 ; `swing` sur « écarte » 35,72 ; `chip-recule` 34,1 → 35,06 ; `chip-ecarte` 35,8 → 36,75 ; `spin` 1,4 → 5,5 |
| 36,8 → 38,63 | recul par rapport jusqu'à l'obus entier (`whole`, az −30) ; la coupe se referme, l'obus tourne en flou | `section` → 0, `spin` → 15 ; `punch` « tours » 37,56. Aucun chiffre. |
| 38,63 → 42,2 | coupe → la caisse (el 42), puis on serre sur les verrous (d 40) | `{ tilt 90, crate 1, section 1, rust 0, setback 0, swing 0 }` ; `litLocks` sur « verrous » ; `chip-dort` 40,1 → 41,88 ; `rattle` 1 de 40,72 à 41,9 (la caisse cahote, les verrous ne bougent pas) |
| 42,2 → 47,2 | coupe → le champ de 1916 au soir (d 2200), poussée qui plonge vers le champ (el 3 → 16 → 28) | `fall` 0 → 1 (42,5 → 45,7 : gerbes ≈ 43,2 · 43,8 · 44,5) ; le nôtre : `sink` −3000, −700 hors cadre à 45,58, → −6 à 46,08, → 20 (bouffée de terre, sans feu) à 46,86 ; `punch` « pas » 46,76 (relâché avant la coupe) ; keyFigure « ≈ 1 milliard d'obus tirés » 43,58 → 45,18 (ink) ; « 1 sur quatre n'explose pas » 45,55 → 46,9 (**ink**, voir plus bas) |
| 47,2 → 50,24 | coupe → la tranche (`ground` d 170), puis recul vers d 360 pendant que le tracteur arrive | `{ cut 1, sink 40, dusk 1, rust 0, warn 0,4, advance −700 }` ; `chip-arme` 47,85 → 48,74 ; sur « puis » : `dusk` → 0, `rust` → 1 (les années passent), `advance` → −300 ; à 50,24 `sink` 0, `warn` 0,3 (filet de couture) |

## Ce qui a raté, corrigé

- `repos:En` attrapait « en route » (40,7) : la coupe de 1916 tombait en pleine caisse. Pris `guerre` (« quatorze ») − 0,24.
- Tube : l'obus coupé par le bord, le flash hors cadre → visé onAxis(16), d 145, shift 0 ; la grille de l'établi baissée (0,06) dans ce plan.
- Caisse : el 26 → la paroi avant mangeait le cadre ; el 42.
- 1916 à d 1600 : rien ne se lisait → d 2200 en ouverture, gerbes réparties sur 3,2 s. La gerbe du nôtre est liée à `sink` (−6 → 22) : passée en une image, elle restait figée → descente rapide jusqu'à −6, puis −6 → 20 en 0,8 s.
- Contraste (check, 46 s) : le chiffre signal sur la brume du couchant à 1,5:1, puis 1,9:1 sur le champ → caméra qui plonge vers le champ (el 16 → 28) et chiffre en **ink** : passe.
- Tranche : le tracteur (advance −420) entrait en haut à gauche en 1916 → −700 à la coupe.

## Un cran en dessous (dit franchement)

- **46,1 → 47,2 « ne part pas »** : un trou et une bouffée de terre à d 300-480 ; notre obus (enterré) ne se voit pas, ni la fusée. Le plan le plus faible de l'acte.
- **50,0 (fin du recul)** : la pose `GROUND_OUT` (tx 0, ty −22, d 360, az 8) a été corrigée APRÈS ma dernière image (la précédente laissait l'obus au bord droit, sous les sous-titres) : calculée, pas vue. À tirer à 49,9 au premier contrôle.
- **31,1 → 33,05 le tube** : l'obus ≈ 35-40 % de la largeur (sous les 60 % du 064), traits du tube de verre.
- **28,5 → 31,1 « Pas d'interrupteur »** : l'orbite seule, démonstration implicite.
- La goupille de transport et son anneau tournent avec `spin` dans le principe (un obus tiré n'a plus sa goupille) et l'anneau fait un point blanc spéculaire à 34,3 s.
- HUD (nav) à 46 s : 4,13 et 4,31:1 sur l'horizon (avertissement, un seul instant).

## À changer ailleurs

- `episodes/070-obus/src/model.js`, ligne 856 : `fadeMat(pinMat, xs);` → `fadeMat(pinMat, P.spin > 0.001 || P.bore > 0.01 ? 0 : xs);` (pas de goupille de transport sur un obus tiré ; plus de point blanc qui tourne).
- `acte3.js` : sa coupe à `tozero` doit dire `sink: 0` (STAGED ne le dit pas ; je le remets à 0 à 50,24 en filet).
- `index.html` / `#hud-shade` : nav de l'en-tête à 46 s, essayer `rgb(180,172,160)` (proposé par check), ou l'ombre d'en-tête plus forte.

## Sons (pour le monteur-son ; instants à caler dans les souffles)

- 28,53 coupe vers la fusée en coupe · 31,64 le départ du coup (070-canon-75 : « tir » est un mot → dans le souffle avant « seul » ≈ 31,1 ou juste après « fusée » 32,7) · 31,7 → 32,6 l'obus file dans le tube (swish) · 34,1 la masselotte qui recule (clic-mecanisme, souffle après « reculer ») · 35,8 les bras qui s'écartent (clic) · 36,8 → 38,6 le sifflement de rotation (bus fx, bas) · 38,63 la caisse (bois) · 40,72 → 41,9 la caisse qui cahote (coups de bois, fx, sous la voix : très bas) · 43,2 / 43,8 / 44,5 trois gerbes lointaines (fx, sourdes, jamais agressives) · 46,1 la bouffée de terre du nôtre, sans détonation · 47,2 → 50,2 le tracteur qui approche (070-tracteur-ralenti, fx, qui monte).

## Images lues : 26 (planches p1, p2, p3 de 8 ; p4 de 2), dans `.cache/planches/070/acte2b/`.

## Retouche du 09/12 (après le brouillon, `retoucheur`)

- **✗ image parasite 41,60 / heurté 41,5** (la caisse qui cahote) → `rattle` 1 → 0,4 (`sine.out`), retombé à 0 avant « dort » (dort −0,4, 0,35 s) au lieu de 41,9 : les bosses `sin⁸` (model.js) secouaient le gros plan. Vérifié à 41,533 / 41,567 / 41,60 / 41,633 (`.cache/planches/070/retouche/v3.jpg`) : identiques.
- **40,0 « ses verrous, là »** → le `path` de la caisse serre dès « verrous » (+0,3 : `CRATE_IN` d 50, az −27, el 38), puis `CRATE_IN` à dort$ : verrous engagés verts au centre, l'étiquette « Verrous engagés ». Vérifié à 40,0 (`v3.jpg`, `planche-retouche.jpg`).
- **46,1 → 47,2 « ne part pas » : un trou vide** → caméra plus près (DUSK_IN à sur −0,6 ; d 240 à quatre +0,1 ; d 150 à pas +0,44, el 18) ; l'obus entre par le haut (sink −140 → −6 en 0,22 s) puis s'enfonce jusqu'à `sink` 5 (au lieu de 20) : il reste à demi visible. Vérifié à 46,0 / 46,1 / 46,4 / 46,6 / 46,8 / 47,0 (`v4.jpg`, `v5.jpg`, `planche-retouche.jpg`). Coupes inchangées.
- Reste faible : l'obus de 1916 tombe à plat (`sink` le descend en −y, pas sur son axe) et reste petit (≈ 10 % de la largeur) sous le chiffre.
