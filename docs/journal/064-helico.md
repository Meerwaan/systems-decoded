# 064 · `src/helico.js` — journal

## Lu
recette-agents, regles-image, 064-decors (haut + section helico), plan.js, world.js, bouchon, build3d (matières, asShell, lineMat), figure.js (leg/reach/hold/lean), 031 cockpit (pilotes assis, glowSprite).

## Bouchons (état de départ)
Candidates A–D de `.cache/planches/064/architecte/premiere-image.json` sur bouchons : éclairé 17 / 18 / 21 / 17 %. L'hélico n'occupe qu'≈ 45 % de la largeur et ≈ 20 % de la hauteur de la bande : même plein et blanc, la cellule seule ne fait pas 37 % à `d` 2300. Il faudra des poses plus proches (voir plus bas).

## Construction (plan)
- Cellule : UNE peau lissée (loft de sections super-elliptiques, nez → racine de poutre), ses faces classées en peinture / verre / porte (peinture, verre) dans l'espace (x, angle) : les bords des vitres tombent sur la grille, les cadres sont des traits nets.
- Peinture « paint » : solid clair mat + un léger éclairage propre (lift) et un liseré (rim) encre, et la lueur signal du capot (fumée, détonation) au point d'échappement.
- `skin` 1 : peinture ; 0 : la même géométrie en verre (asShell). La bulle et les vitres toujours en verre.
- Capots (gris moyen), poutre, dérive, stabilisateur à plaques d'extrémité, rotor de queue à gauche, patins à spatule avant, traverses cintrées (sombre).
- Quatre occupants `makeFigure` en plein gris moyen ; le pilote tient la poignée du levier (`hold`), il se penche à gauche quand le levier descend.
- Fumée : quads instanciés dans le repère de l'hélico, racine signal ; détonation : glowSprite + lueur sur le capot.
- Air qui monte : sept flèches veille (tête + traîne), leur course pilotée par `rotor` (donc plus vite quand nr est haut, à l'arrêt quand le rotor l'est).

## Avancement
- Fichier écrit (une fois), corrigé par Edit. `npm run check -- 064` passe (avertissements = bruit de shaders connu).
- Silhouette lue comme un Écureuil dès la première planche (bulle, cadres de porte, capots en bosse, poutre, dérive + quille, stab à plaques, rotor de queue à gauche, patins à spatule).
- `lift` 0,12 → 0,24 (testé 0,3 : +1 à 2 points seulement, ombrage aplati : écarté). Gris clair 0xdcddd8.
- Occupants : en X-ray (skin → 0) ils passent en verre avec la cellule (sinon quatre mannequins gris passaient devant le système en `VIEW.system`). `crew` reste le dosage global.
- Flèches d'air : d'abord sur un anneau de 430 cm → hors cadre en `VIEW.profile` (la vue verticale ne couvre que ±290 cm). Repassées en colonne |x| ≤ 270, neuf flèches, sept devant (+z), deux derrière la cabine ; traîne 4,2 cm, plus dense. Lisible à 270 px.
- Capot de transmission bombé de 9 cm autour du mât : la BTP de model.js dépassait du toit en boîte.
- Fumée : sur ciel sombre le noir pur disparaissait ; le haut des bouffées prend un peu de lumière (soleil bas), la racine reste signal. Lisible en `VIEW.wide` sur le ciel du col (traînée sombre et rouge), faible sur fond noir.

## Mesures « éclairé » (planche avec en-tête et titre-choc, recalculées par litShare sur la planche ; col.js et model.js en cours chez les autres agents, les chiffres bougent avec eux)
| pose | éclairé | sans la cellule (skin 0, crew 0) |
| --- | --- | --- |
| A3 `{ tx:-40, ty:150, tz:0, d:1100, az:-38, el:-22, fov:50, shift:20 }` alt 9 | 41 % | 37 % |
| A4 `{ tx:-50, ty:150, tz:0, d:950, az:-38, el:-22, fov:50, shift:20 }` alt 9 | 46 % | 40 % |
| B3 `{ tx:-60, ty:120, tz:0, d:1000, az:-35, el:-50, fov:50, shift:20 }` alt 20 | 44 % | 25 % |
| C3 `{ tx:-80, ty:140, tz:0, d:950, az:-62, el:-12, fov:46, shift:20 }` alt 5 | 41 % | 33 % |
| C4 `{ tx:-90, ty:140, tz:0, d:820, az:-62, el:-12, fov:46, shift:20 }` alt 5 | 46 % | 35 % |
| D3 `{ tx:20, ty:180, tz:0, d:1150, az:-22, el:-10, fov:48, shift:20 }` alt 12 | 50 % | 38 % |
| D4 `{ tx:0, ty:170, tz:0, d:980, az:-24, el:-12, fov:48, shift:20 }` alt 12 | 52 % | 38 % |
Les poses de l'architecte (d 1800–2400) restaient à 18–23 % avec la vraie cellule : l'hélico n'y fait que 45 % de la largeur. ATTENTION : le titre-choc compte dans la bande ; sans texte (`--bare`), A3 tombait à 28 %. Toutes les poses complètes : `roll:0, drift:0, dof:0, side:0`. Planche : `.cache/planches/064/helico/p3.jpg`, `p9.json` / `p10.json`.

## Poses qui cadrent (vérifiées)
- cabine, de l'arrière-GAUCHE (les quatre par les vitres) : `{ ...P, ...T(-90, 130, 0), d: 620, az: 55, el: 20, fov: 36, shift: 120 }`
- cabine par la bulle, avant-gauche (les quatre de face, la console) : `{ ...P, ...T(-100, 125, 0), d: 560, az: -70, el: 14, fov: 36, shift: 120 }`
- levier, d'au-dessus (la main sur la poignée, lever 0,3) : `{ ...P, ...CLOSE, ...T(-118, 82, -8), d: 190, az: -80, el: 42, fov: 30, shift: 100 }` — le montant central du pare-brise passe flou près de l'objectif (bande claire) : y mettre `skin` 0 ou accepter le flou.
- debout dans l'herbe (`out` 1, `door` 1, alt 0), de l'arrière-gauche : `{ ...P, ...T(-60, 120, 120), d: 1000, az: 60, el: 10, fov: 36, shift: 140 }`
- porte ouverte, d'au-dessus avant-gauche : `{ ...P, ...T(-130, 110, 110), d: 900, az: -60, el: 35, fov: 34, shift: 0 }`
- `VIEW.profile` (flow 1), `VIEW.wide` (smoke, blast), `VIEW.system` (skin 0, shell 0,35), `VIEW.belly` : bons tels quels.

## Ce qui n'est pas au niveau
- `VIEW.lever` de l'architecte (az −60) : les jambes du passager avant gauche sont entre l'objectif et le levier ; la main se lit, mais le cadre est encombré.
- La porte ouverte est surtout une vitre : elle se lit comme un cadre qui pivote, pas comme un panneau.
- La fumée noire sur fond noir ne se lit que par sa racine signal ; elle dépend du ciel de col.js.
- Les occupants sont les mannequins du kit (pas de casque, pas de vêtements) : bons de loin, jamais en gros plan.
- Budget images dépassé : 39 vignettes lues (planches de 8 comptées 8) ; les derniers réglages (lift) ont été jugés au chiffre, sans relecture d'image.

## À changer ailleurs
- `world.js`, `VIEW.rear` (az 120 = arrière-DROIT, les quatre debout sont à gauche, cachés derrière la cabine) : `rear: { ...P, ...T(-60, 120, 120), d: 1000, az: 60, el: 10, fov: 36, shift: 140 },`
- `world.js`, `VIEW.cabin` (az 125 = arrière-droit, une seule silhouette visible) : `cabin: { ...P, ...T(-90, 130, 0), d: 620, az: 55, el: 20, fov: 36, shift: 120 },`
- `world.js`, `VIEW.lever` : `lever: { ...P, ...CLOSE, ...T(-118, 82, -8), d: 190, az: -80, el: 42, fov: 30, shift: 100 },`
- `world.js`, `VIEW.door` (az −45 voit la porte ouverte par la tranche) : `door: { ...P, ...T(-130, 110, 110), d: 900, az: -60, el: 35, fov: 34, shift: 0 },`
- `world.js`, `POSE0` : rapprocher (`d` 950–1150) — D4 `{ tx: 0, ty: 170, tz: 0, d: 980, az: -24, el: -12, fov: 48, shift: 20, side: 0, roll: 0, drift: 0, dof: 0 }` (alt 12) ou A4 `{ tx: -50, ty: 150, tz: 0, d: 950, az: -38, el: -22, fov: 50, shift: 20, side: 0, roll: 0, drift: 0, dof: 0 }` (alt 9) ; à trancher sur la planche des quatre une fois col.js et model.js finis.
- `.cache/planches/064/architecte/premiere-image.json` : remplacer les quatre poses par A4, B3, C4, D4 ci-dessus.

## Pour docs/catalogue.md
`064/helico.js` — hélicoptère léger (Écureuil AS350) à l'échelle : cellule en loft lissé, vitres et porte par classes de faces (cadres nets), `skin` plein ↔ verre, quatre occupants pleins (verre en X-ray), pilote main sur le collectif (`lever`), porte avant gauche, sortie des occupants (`out`), fumée instanciée + détonation localisée (`smoke`, `blast`), flèches d'air montant (`flow`, menées par `rotor`).
