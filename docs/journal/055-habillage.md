# 055 · habillage.js — journal (agent decor, le cabinet + touches de vie)

Consigne : le cabinet, échelle vraie, contre le bouchon de l'architecte (`docs/055-decors.md` § habillage.js). Pas de décorateur après moi : je pose aussi les touches de vie. Planches : `.cache/planches/055/habillage/`.

## Ce qui est construit (`src/habillage.js`)

- **Sol** : la grille de `makeSurface` seule (la dalle mate cachée), son attrapeur d'ombre garde l'ombre de la pédale.
- **Toi** : figure de verre du kit + tête sculptée (idiome `glassFigure` du 022/017), allongée à 14° (le dossier), la tête tournée de 20° vers le dentiste, menton levé ; **placée par la dent** : la première molaire inférieure droite (repère de la tête) tombe sur `HAND_CAB.tip`, là où world.js pose la fraise. Jambes sur la têtière de jambes, genoux un peu levés ; mains sur les accoudoirs (`hold`, mains « real »). Toutes les figures chaussent la botte de verre de la VACMA (021, `shoeUpper`/`shoeSole` recopiés).
- **Le fauteuil** (verre, une seule coque, arêtes 1,8 px) **taillé autour de toi** : assise, dossier + sa coque, têtière + deux rails, repose-jambes, corps, colonne, socle, deux accoudoirs.
- **Le dentiste** (verre plus pâle, k 0,72) sur son tabouret (assise ronde, vérin, cinq branches, roulettes) : face à toi (PSI 180°), penché de 22°, tête baissée ; main droite qui tient le manche de la roulette au point de prise (calculé comme world.js : `handQuat(HAND_CAB)`), main gauche sur ta joue gauche ; pied gauche à plat, **pied droit sur la pédale** (sa jambe suit la botte à chaque changement de `press`/`foot`).
- **La pédale (pleine)** : socle rond sombre, butée caoutchouc, plateau clair strié qui bascule sur sa charnière arrière (`press`), embout du tube ; un petit halo veille dessous. La botte pivote sur son talon posé au sol derrière le plateau, la pointe sur les stries ; `foot` 0 la lève de 8 cm.
- **Le tube** (plein, gris moyen, r 1,1) : de l'embout de la pédale, le long du sol, monte la colonne, suit le bras du bloc (`CAB.tube`). **Le cordon** (plein, gris plus clair, r 0,95), posé par `hoseTo(v)` : pend de son support, s'affaisse, remonte dans le prolongement du manche.
- **L'air** : un manchon additif autour de chaque tuyau (shader) : allumé entre la queue et la tête, tête chaude qui avance (traîne de 9 cm), tirets de 7 cm qui courent à 16 cm/s (1/13 de période par image), plus clair au cœur (face à l'œil).
- **Le bloc** (verre) : bras autour du tube (le tube court dedans : rayons X), console tournée vers le dentiste, trois supports, deux instruments posés avec leurs tuyaux qui bouclent.

## Les nombres de l'état

- `room` 0–1 : toutes les coques (fauteuil, tabouret, bloc, touches, les deux figures, leurs bottes, le bavoir), la grille (à 35 % au minimum). La pédale, sa botte, le tube et le cordon restent : ce sont le système.
- `press` 0–1 : le plateau bascule de 9° à 0 ; la botte suit (pivot au talon), la jambe du dentiste aussi.
- `foot` 0–1 : 0 la botte levée de 8 cm, sa pointe à 10° ; la jambe suit.
- `air` 0–2 : 0 → 0,22 la tête parcourt le tube, 0,22 → 0,4 le cordon ; ≥ 0,4 tout est plein, les tirets courent ; 1 → 1,22 la queue quitte la pédale et vide le tube, 1,22 → 1,4 le cordon. Au-delà, plus rien ici (model.js prend la suite).
- `calm` 0–1 : 0 tes poings serrés sur l'avant des accoudoirs, pieds fléchis ; 1 les mains reposées en arrière, ouvertes, pieds tombés. Re-posé seulement quand `calm` bouge (les poses de figure ne sont pas gratuites).

## Ce qui a raté et pourquoi

- Planche 1 : la botte de verre ne se lisait pas — de près, une botte de verre nue n'est qu'un reflet de la boîte à lumière (une bande blanche). Corrigé : un peu de corps (`base`), des rims larges (`power` ≈ 2), peu de reflet, le contour de la semelle tracé. Le plateau brillant (métal 0,35 + vernis) se lisait comme un disque de lumière verte : dépoli.
- Planche 1 : vu du côté du dentiste (az −20 à −55), il couvre toujours ta tête (il est assis à 9 h, à côté de toi). Seule une vue **depuis tes pieds** sépare les deux. Le dentiste tourné face à toi (PSI 180°) se voit alors de profil, assis, cuisses à plat.
- `dressMouth` reste vide : côté langue, `bouche.js` a déjà la langue contre la dent ; côté joue, c'est la caméra ; un rouleau de coton ou une canule serait derrière la molaire dans l'image 0, ou hors de tous les plans.

## Touches de vie (raison en une ligne)

1. **Le scialytique** au plafond, au-dessus de ta poitrine, tourné vers ta bouche : c'est lui qui éclaire la bouche ; un cœur de lumière (`details.glow`), pas de faisceau.
2. **Le côté assistante** (−z, à hauteur de ta poitrine) : le crachoir, son gobelet et son bec, deux tuyaux d'aspiration dans leurs supports — le cabinet se reconnaît à son crachoir.
3. **Le plateau** sur le bloc : miroir, sonde, précelles — la séance a commencé.
4. **Ton bavoir** et sa chaînette : tu es un patient en séance, sans un mot.

## Poses retenues (planches 6 et 7, zones TikTok dessinées)

- **`VIEW.pedal`** `{ ...P, tx: -52, ty: 14, tz: 80, d: 235, az: -30, el: 10, fov: 30, shift: 250, side: 40 }` — la botte de profil sur le plateau, le tibia du dentiste qui descend du haut, le tube qui part derrière et monte la colonne ; pédale + botte ≈ 60 % de la largeur, entre y ≈ 850 et 1020, le bord droit du socle juste à la ligne des boutons (x 905). Plus serré (d 175–190) : la pédale déborde sous les boutons. La tête d'air (`air` 0,12) se lit sur la colonne, derrière la pédale.
- **`VIEW.chair`** `{ ...P, tx: -44, ty: 60, tz: 26, d: 580, az: 64, el: 33, fov: 32, shift: 120 }` — **depuis tes pieds**, côté dentiste : toi en diagonale, le dentiste de profil à gauche, penché sur ta tête sans la couvrir, la brume verte à ta bouche (y ≈ 640), la pédale en bas à gauche sur son halo (y ≈ 1230, x ≈ 160–270), le tube au sol jusqu'à la colonne, le cordon jusqu'à ta bouche. Orbite du like : `az` 64 → 54 (vérifié), les pieds sortent à droite sous les boutons (sans importance). Lumière : `fx -40, fy 60, fz 20, fs 120`.
- Vues à éviter : depuis le côté du dentiste (az −20 à −60), il couvre ta tête ; depuis ta tête (az −78), ton corps se replie derrière lui.
- Étiquettes : `A.pedal` (devant du plateau), `A.foot` (cou-de-pied de la botte, suit `foot`), `A.tube` (au sol), `A.unit`, `A.chair` (flanc de l'assise, sous tes hanches : loin des deux figures et des boutons), `A.patient` (ta poitrine), `A.mouth` (tes lèvres), `A.dentist` (au-dessus de sa tête).

## À changer ailleurs

1. `world.js`, bloc `if (inCab)` : ajouter `PC.mood = S.mood;` après `PC.calm = S.calm;` — le halo de la pédale passe de veille à signal avec l'humeur (acte 1 : `mood` 1), comme celui de l'établi.
2. `world.js`, `VIEW` : `pedal: { ...P, tx: -52, ty: 14, tz: 80, d: 235, az: -30, el: 10, fov: 30, shift: 250, side: 40 },`
3. `world.js`, `VIEW` : `chair: { ...P, tx: -44, ty: 60, tz: 26, d: 580, az: 64, el: 33, fov: 32, shift: 120 },` (et `docs/055-actes-maj.md` point 6 : le like orbite de `az` 64 à 54, lumière `fx -40, fy 60, fz 20, fs 120`).

## Ce qui n'est pas au niveau

- Dans le plan large, la jambe droite du dentiste jusqu'à la pédale est pâle (verre k 0,72) : on lit la botte sur la pédale, moins la jambe qui y va. Dans le plan de la pédale, le tibia se lit.
- La pédale est un peu grosse dans `VIEW.pedal` (≈ 60 % au lieu de 45 %) : plus loin, le tabouret et le fauteuil de verre envahissent le cadre.
- Le cordon passe devant ton buste en boucle (il pend de son support jusqu'à ta bouche) : il se lit, mais le centre du plan large est chargé (cordon, tube, bras du bloc).

## Catalogue (ligne proposée)

- **Le cabinet dentaire** `055/habillage.js` — fauteuil de verre taillé autour d'un patient allongé (placé par la dent qu'on soigne), dentiste de verre sur son tabouret, pédale pleine (plateau strié qui bascule, botte de verre de la VACMA), tube et cordon pleins où l'air court (manchon additif `airSleeve` : tête chaude, tirets), bloc, scialytique, crachoir, bavoir. entrée `dressCabinet()` · état `room press foot air calm mood` · `hoseTo(v)`.

## Images lues

29 / 30 (planches 1 : 8, 2 : 2, 3 : 1, 4 : 8, 5 : 4, 6 : 4, 7 : 2 ; la 5 et la 6 avec les zones).
