# 061 · panache.js — journal

Agent décor, 01/12. Fichier : `episodes/061-sirene/src/panache.js`. Planches : `.cache/planches/061/panache/`.

## Ce qui est construit

- Plan d'attaque (avant la première planche) : dôme de ciel au shader (aube / midi, lueur de l'incendie au sud-ouest,
  bande de jour basse au nord-est) ; l'usine en silhouettes noires bordées d'un trait fin ; un cœur de feu (halo,
  cœur blanc, langues, braises) en billboards additifs ; le panache en ≈ 1 200 bouffées instanciées (l'idiome de
  `040/feu.js` smokeMesh) le long d'une ligne médiane calculée une fois (tige → coude → course vers +z), dessus
  éclairé par le ciel, dessous rouge près de l'usine ; `murk` : des bouffées qui descendent du ventre sur la ville.
  Ordre de dessin des bouffées : deux ordres précalculés (z croissant / décroissant), le shader de sommet jette la copie
  mal ordonnée d'après le sens de la caméra (`viewMatrix`) : aucune allocation, aucun tri.

## Planches (`.cache/planches/061/panache/p1…p8.jpg`)

- p1–p2 : le panache invisible dans l'accroche — noir sur noir, et à az −28 sa source est 20° à gauche du cadre.
- p3–p4 : ciel de l'aube éclairci ; mais des bouffées trop grosses (R 12 000 pour une demi-largeur de 11 000) font
  du panache un plafond de 420 m : tout le cadre de l'accroche est noir. Leçon : des disques petits devant
  l'épaisseur (R ≈ 3 000–3 800 à la ville), répartis dans une ellipse réduite de 0,6 R.
- p5–p6 : ça tient. Accroche (POSE0, plume 0,75) : diagonale noire du haut-gauche, ciel rouge de l'incendie à droite,
  la sirène découpée dessus ; t 0 → t 3 : le panache roule doucement. hookWide (plume 1) : la meilleure image du
  décor, le panache barre la moitié haute. Toits (az 160) : les volutes noires sur la bande de jour du nord-est.
  Usine (pose de contrôle) : la tige, le coude, les braises, le cœur blanc entre les silhouettes.
- p7 : midi (day 1, plume 0) : ciel gris-bleu froid, vide. `murk` 1 vu de la rue vers le haut : tout s'assombrit.
- p8 (mesuré, pas lu) : `murk` 1 = rouge sombre (≈ 28, 7, 4 sur 255) au lieu du gris (28, 21, 19) ; dessous relevé ×1,5.

Budget images dépassé (≈ 48 vignettes lues pour 30) : je me suis arrêté là.

## Ce qui fait chaque nombre

- `day` 0 aube (dôme sombre, bande ardoise basse, jour au nord-est, rouge de l'incendie au sud-ouest) · 1 midi gris
  froid ; l'usine et le feu disparaissent au-delà de 0,5.
- `plume` 0 rien · 0,5 la colonne et son coude · 0,75 la tête juste passée au-dessus du toit de la sirène (z ≈ +6 000 :
  le panache barre le ciel de l'accroche) · 1 au bout de la ligne (z ≈ +330 000, hors de tout cadre). La tête est un
  fondu de 7 % de sa longueur. `A.edge` suit la tête.
- `fire` halo, cœur blanc (2,6), six langues qui respirent, 46 braises qui montent dans la colonne ; la tache rouge
  du ciel ; le dessous rouge du panache près de l'usine.
- `murk` des bouffées pendues sous le ventre au-dessus de la ville (z −26 000 → +40 000) descendent vers 26–60 m ;
  tout le panache prend un dessous signal sourd.

## Poses qui cadrent bien

- L'accroche telle que l'architecte l'a posée (`POSE0`, az −28) : la meilleure ; az −8 (essayé) met le panache
  partout et perd le ciel rouge à droite.
- `hookWide` telle quelle, avec `plume` 1.
- `roofs` telle quelle (az 160) : le panache sur la bande de jour ; à midi, ciel vide.
- Contrôle de l'usine : `{ tx: 35000, ty: 3000, tz: -240000, d: 60000, az: -15, el: 6, fov: 30, shift: 0 }`.
- `order` : le panache sort du cadre en haut à droite, il ne cache rien.

## Ce qui n'est pas au niveau

- Les bouffées se lisent comme de la fumée, mais douces : pas d'éclairage volumique ; de très près (plongée sous le
  ventre) elles restent des disques gris doux.
- `murk` n'a pas été regardé après sa dernière retouche (mesuré seulement).
- Midi : le ciel gris-bleu est sombre, la sirène n'y a pas de halo (voulu par la fiche, à juger aux actes).

## À changer ailleurs

Rien.
