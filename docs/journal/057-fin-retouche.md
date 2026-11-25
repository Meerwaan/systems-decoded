# 057 · fin.js — retouche du 22/11

Liste fermée du chef (brouillon renders/057-machine-a-laver-draft.mp4). Planches : .cache/planches/057/retouche-fin/ (avant, essais1, apres1 à apres4 : 6 images lues). Le même relevé est à la fin de 057-fin.md.
- **61,9–66,4 cuve verdâtre avant « grâce »** → la coupe `toverdict` posait `soak 0,3` (ressorts et amortisseurs allumés veille sous la cuve) : `soak 0` ; carrosserie `litCab 0,7` sur la coupe et `0` (au lieu de 0,25) sur « pas ». Vérifié à 63,5 · 65,8 (neutre) · 66,9 (le vert arrive sur « grâce »).
- **72,5–77 duel sur le haut de la cuve, caches illisibles** → `REAR_HIGH`/`REAR_END` remplacés : clé `REAR_DUEL` à « commentaire » + 0,7 (d 355, az −141, el 10, shift −85, side 95 : la cuve entière et les trois têtes sous le duel), puis **coupe caméra seule** à « retirés » − 0,12 sur `CAPS` (d 150, az −152, les deux trous du haut presque de face, y ≈ 830 ; poussée lente → toLike). `chip-caches` à (−365, −175) : entre les caches et les sous-titres. Vérifié à 73,0 · 73,4 · 74,4 · 74,6 · 74,767 / 74,80 (coupe) · 75,1 · 75,5 · 76,4.
- **73,5 « Derrière » gris** → pas un défaut : c'est l'apparition du mot (`buildCaptions`, 0,14 s depuis 73,49) ; à 73,65 il est plein. Rien changé.
- **77–80,4 machine petite au like** → le large (ami, cartons) garde `CALM` jusqu'à « première » − 0,12, puis **coupe dans l'axe** sur `MACHINE` (d 570, az −55, el 24, shift −205 : la machine ≈ 820–1390, hublot à ≈ 1 130), `chip-ami-f` s'éteint avant (première − 0,34) ; à « Abonne-toi » − 0,16 coupe sur `{ ...CALM, ...CALM_LIKE }`, l'abonnement repart comme avant. Vérifié à 78,6 · 79,04 · 79,50 / 79,54 (coupe) · 79,7 · 80,2 · 80,567 / 80,60 (coupe).
- Coutures intactes (coupe 61,93 et sa pose, `D.loop`, POSE0, FIRST). `npm run camera` : seconde 72 à 49 °/s (pas de quart de tour), image quasi fixe 20 %. `check` passe.

## À changer ailleurs
Rien.
