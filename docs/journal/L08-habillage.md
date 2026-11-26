# L08 · habillage.js — journal du décorateur

## Lu

recette-decorateur (entière), recette-agents (cadre, première image, économie), regles-image, L08-actes (haut, c1, c3, c6 en partie, candidates), plan.js, world.js, journal de machines.js (décisions, poses), têtes de machines.js / oeil.js, details.js (makeDresser, glow, wash, motes, done, update), figure.js (API), postes.js (makeCleanRoom : la salle blanche a déjà parois, FFU, sas, rideaux, flux laminaire).

## Méthode

Le décor ne pouvait pas être branché pendant que trois chapitres se montent (consigne : aucun autre fichier). Planches tirées sur une **copie fantôme** de l'épisode (`.cache/planches/L08/habillage/ep/` : `src`, `episode.json`, `index.html`, `audio/*.json`), dont `world.js` porte les quatre lignes ci-dessous ; `look()` appelé sur ce dossier (`.cache/planches/L08/habillage/look.mjs`). Mêmes états et mêmes poses avant / après (`essais.json`, `essais2.json`).

## Planche avant (8) — ce qu'elle disait

- hook1 (image 0) : l'œil de profil, l'oxygène veille depuis la gauche, le noir derrière. Rien à ajouter : tout ce qui entrerait voilerait la gauche ou brouillerait la silhouette.
- eyeWide / shower : ton visage de verre dans le vide ; se lit déjà (rebord clair).
- merkur : la machine seule sur le banc, la flaque verte ; rien ne dit « chez lui, la nuit, sa goutte de liquide ».
- press : la presse flotte dans le noir, sans échelle (elle est hors de la salle blanche).
- lineWide, doseWide, scanRig : la salle blanche est déjà habitée par son décor (parois, FFU, sas, rideaux, flux laminaire) ; aucun plan moyen n'a de place pour une figure sans qu'elle se dresse, énorme, derrière une station.

## Posé (final)

1. **USINE — un opérateur de verre à la presse** (`makeFigure` shell, `ghost`, glassK 0,5, ×10 : 17,6 m ici = 1,76 m), debout au bout aval de la presse, côté loin (x 900, z −1000), tourné vers elle, la main droite sur la commande. Raison : l'échelle — la presse fait 2,2 m, lui 1,76 m ; la ligne est faite pour des gens. Suit `set` (USINE). Vu dans `VIEW.press` (à ≈ 70 % de la largeur, plus sombre que la presse) ; hors cadre, par projection, dans pressOut, doseWide, uvWide, bath, scanRig, pack, reject, autoclave, lineWide.
2. **BANC · Merkur — la bouteille de son liquide et son compte-gouttes** (`bottle` r 22, h 95, à moitié vide ; la pipette de verre plantée dedans, sa poire au-dessus du col), à droite de la machine (288, 0, 111) : « Dans chaque moule, une goutte de liquide ». Suit `item` (MERKUR seulement). Dans `VIEW.merkur`, à ≈ 88 % de la largeur, détachée du montant avant droit (≈ 83 %), au bord de la flaque : plus sombre que la machine.

## Essayé et retiré

- **La vapeur de la douche** (OEIL, `motes` gardés par `rain` × `face`, au-dessus du sourcil) : à k 0,32 invisible ; à k 0,7, psize 2,4–5, des points ronds — de la neige, de la poussière, jamais de la vapeur. Retirée.
- **Un second opérateur au bout aval de la salle** (x 17 300) pour `lineWide` : hors du cadre de `lineWide` tel qu'il est rendu ; partout ailleurs le long de la ligne, il se dresse derrière une station (bath, demoldRig, pressOut). Retiré.
- **Le tournevis du Merkur** : invisible à 270 px (un coût sans image). Retiré.

## Planches

- avant : `.cache/planches/L08/habillage/avant.jpg` (8)
- après : `.cache/planches/L08/habillage/apres.jpg` (8, mêmes instants ; hook1 identique) ; en grand : `grand.jpg` (hook1, shower, merkur, press) ; reprise : `reprise.jpg` (lineWide, merkur avec la bouteille déplacée)

Images lues : 22 (8 + 8 + 4 + 2).

## À changer ailleurs

`world.js` (quatre lignes, celles de la copie fantôme) :

1. après `import { buildMachines } from "./machines.js";` → `import { buildHabillage } from "./habillage.js";`
2. après `const machines = buildMachines();` → `  const dress = buildHabillage();`
3. après `places[SET.USINE].add(machines.line.group, lentille.mould, lentille.scan, lentille.pack);` → `  places[SET.BANC].add(dress.banc); places[SET.USINE].add(dress.usine);`
4. dans `apply`, après `lentille.update(S, time, px);` → `      dress.update(S, time, px);`

Proposé, non fait : la lampe de sa nuit de travail au-dessus du banc Merkur (un `glow` k ≤ 1 en haut à droite du cadre, son bras qui sort du champ) — la flaque aurait une source ; à essayer seulement si le chapitre c3 garde du noir en haut à droite.

## Pas au niveau (franchement)

- Deux touches au lieu de trois à six : l'œil n'a rien (son vide sert l'oxygène, et le kit ne dessine pas de vapeur en volutes) ; la ligne n'a pas de plan large qui montre une figure sans qu'elle encombre un plan moyen.
- L'opérateur traverse en partie les traits du portique du robot dans `VIEW.press` ; il se lit comme « un homme à sa machine », pas comme un sujet.
