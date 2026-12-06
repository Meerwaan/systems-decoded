# 066 · contact.js — journal

Agent décor, fichier `episodes/066-pneus-hiver/src/contact.js` (section `## contact.js` de `docs/066-decors.md`).
Planches : `.cache/planches/066/contact/`.

## Choix de construction (avant la première image)

- **La neige** : une plaque de 90 × 220 cm, dessus à y = 0, faite de trois maillages de dessus (centre dense 0,1 cm
  autour du contact, bande du principe dense en z de 20 à 74, le reste à 1 cm) + quatre parois + la face de coupe.
  Un seul nuanceur : le relief `bumpAt` de `plan.js` porté en GLSL (même formule, mêmes constantes `BUMP`), déplacé
  là où le maillage est dense, en normales calculées au pixel partout ailleurs ; grain en trois échelles effacé sous
  4 px (`fwidth`). `rolled` fait défiler relief et grain (`z − 100·rolled`), la plaque ne bouge pas.
- **L'empreinte** (`press`) : un rectangle arrondi `PATCH` enfoncé de `CRUSH.depth`, les bosses gardées (le `hug` de
  pneu.js moule `bumpAt` décalé de −CRUSH.depth), neige plus sombre dedans, un bourrelet au bord, des mottes chassées.
- **Le principe** : à 2,6× la vraie échelle, les bosses sont grossies aussi sous la paire (`PAIR.grow` sur `bumpAt`,
  presque constantes en x) — sinon le jour sous le pavé d'été ferait 3 px sur une vignette de 270.

## Ce qui est construit (fin de séance, check 066 passé)

- **Neige** : plaque au bord irrégulier (bruit 9 cm), qui **s'étale depuis le contact** avec `slab` (au lieu de monter :
  sous le sol opaque de l'établi, une montée ne se voyait qu'à la fin) ; son bord s'arrondit de 3 cm vers le bas.
  Grain trois échelles + taches de 14 et 38 cm (jamais une dalle unie) ; relief et grain défilent avec `rolled`.
  `press` : empreinte `PATCH` à −CRUSH.depth, plus sombre, bourrelet, 2 × 40 mottes qui sortent du sol.
  `cutaway` (lu en plus de la liste du bouchon) : la moitié −x de la plaque coupée en x = 0, face de coupe grise à
  liseré clair, lentille de neige tassée plus sombre sous l'empreinte, qui se fond dans le noir en profondeur.
- **Bande** (`strip`, `spread`) : 5 × 5 pavés à 4 tranches (3 lamelles en zigzag, fentes 1 mm), sur un fond de bande
  gris clair (les rainures). `solo` : le héros monte et grossit, les autres s'effacent ; `litSipes` : rubans veille
  dans les fentes. `core` : cube de gomme (gris plus clair) sorti d'une cavité au cœur du héros, 276 grains de silice
  clairs à demi enfoncés, arêtes veille ; il finit centré en `CORE.out` (= cible de `VIEW.core`).
- **Principe** (`pair`) : relief grossi ×2,6 en plan, ×4,2 en hauteur, lissé (le terme le plus fin de `bumpAt`
  annulé : plus de pics), presque constant en x ; **une coupe de la neige au ras des faces avant des pavés** (le
  devant retiré, la face de coupe grise à liseré clair = le profil des bosses, lisible). Hiver : liseré veille,
  lamelles sombres, pied veille moulé dans le profil avec `squeeze`. Été : moulé avec `squeeze`, puis `cold` : rigide,
  à plat sur le sommet le plus haut, arêtes et dessous tracés signal, **aucune ombre portée** (le jour reste clair
  sous lui) ; `slip` le glisse vers −z. Thermomètre de verre (asShell), bulbe et colonne encre, un seul repère ;
  sous le repère la colonne passe au signal.

## Poses qui cadrent (essayées, `docs`/VIEW tels quels)

- `VIEW.strip`, `VIEW.block`, `VIEW.core`, `VIEW.pair`, `VIEW.section` : bons tels quels.
- Gros plan du jour sous le pavé d'été (insert possible sur « durcit ») :
  `{ fov: 32, side: 0, roll: 0, drift: 0.3, dof: 8, tx: 0, ty: 2, tz: 50, d: 36, az: -90, el: 6, shift: 0 }`.

## Ce qui n'est pas encore au niveau

- Le jour sous le pavé d'été se lit à 270 px surtout par le dessous tracé rouge ; le blanc entre les bosses est fin
  dans `VIEW.pair` (d 70). Le gros plan ci-dessus le montre net.
- `slip` limité à ≈ 2,1 cm (31 % de la longueur) : le tube du thermomètre (x = 3) est dans le chemin du pavé.
- Vu sur `VIEW.contact` (explode 1) : le bas de la bande de pneu.js ne semblait pas à l'origine (à gauche du cadre)
  alors que ma bande déroulée y est — à vérifier par pneu.js / le chef avant l'acte 2 (« sans saut »).
- Défilement de `rolled` vu sur deux images fixes seulement (pas de mesure `qa`).

## À changer ailleurs

1. **world.js** (indispensable : sans lui, l'empreinte, le bas du pneu pressé et le bord arrondi de la neige sont
   cachés par le sol de l'établi, qui est à y = −0,04) — dans `buildWorld`, après `scene.add(road, bench.group);` :
   `const sunk = [bench.surface.group, bench.pool.mesh].map((o) => [o, o.position.y]); // the floor sinks under the snow plaque`
   et dans `apply`, après `bench.set({ … });` :
   `for (const [o, y] of sunk) o.position.y = y - 2.5 * Math.min(1, S.slab * 4);`
   (essayé dans contact.js le temps des planches, puis retiré : tout se lit.)
2. **plan.js** (souhaitable) : `PAIR.thermo: [3, 0, 46]` → `PAIR.thermo: [6.5, 0, 46]` — le tube passe derrière les
   pavés, l'été peut glisser d'≈ 4,8 cm (contact.js le calcule seul).

## Passe DA « standard 064 » (07/12, nuit) — matières et néon seulement, API inchangée

- **La neige ne fait plus « eau matelassée »** : les bosses régulières (`bumpAt`) ne sont plus ombrées en plein que là où elles comptent — l'empreinte pressée (`press`) et la bande du principe ; ailleurs 6 % (le soleil rasant du lieu fait d'un cinquième de sinus une gaufre). À la place, des normales de neige tassée en trois échelles (0,45 / 1,8 / 6 cm, effacées sous 3–7 px). La géométrie (le profil des bosses, le moulage) est inchangée.
- **Les pavés des rainures (28 s) sur la neige** : le fond de bande est devenu sa propre pièce (`stripBase`), en gomme de la bande (0x202428) ; il s'efface avec `spread` — écartés, les pavés sont posés sur la neige, ombre portée. Gomme 0x2a2e33 rough 0,55, héros 0x2f3439.
- **Un seul néon par plan** : lamelles du héros (`litSipes`) éteintes quand le cube sort (`core`) ; cube : arête encre fine (plus veille), grains de silice mats (émissif retiré : au soleil ils fleurissaient en étoiles). Principe : pavés en gomme noire (0x2c3136, rough 0,5) ; liseré de l'hiver encre ; l'été encre jusqu'à `cold`, puis signal ; le pied veille de l'hiver s'allume avec `squeeze`, s'éteint pendant `cold` et revient avec `slip` (« reste souple »). Thermomètre moins lumineux (0,95–1,25, repère 1,1).
- **Faces de coupe de la neige** (36 s, 54 s) : plus de fondu au noir (la « bande blanche sur du noir ») — neige tassée sur toute la hauteur, strates marquées (15 %), grain, ombrée vers le bas, pied à 45 % ; la coupe sous le pneu 1,3 × plus claire que le noir des tranches de gomme. Lèvre de la coupe +15 % (au-delà : un trait de lumière qui bave au soleil). `env` de la neige 0,5 → 0,3.
- **Thermomètre** : une planchette sombre derrière le tube (+x, 0x2a2f34, pièce `pair`) — sur le champ de neige clair de `lieu.js`, la colonne encre disparaissait. Le relief grossi du principe tenu à 76 % sous le soleil rasant (il faisait une tache blanche sous le pavé d'été à 36 s).
- Planche avant / après (23, 28, 31, 36, 44, 54 s) : `.cache/planches/066/da/avant-apres.jpg` ; le principe à 34,2 et 39,6 s : `pair.jpg`, `thermo.jpg`.
- Ce qui n'est pas au niveau : à 39,6 s, deux lumières (le pied veille de l'hiver et l'été signal) — voulu, c'est le duel « reste souple » ; la face de coupe de la neige reste grise (neige à l'ombre de sa coupe), pas blanche.
