# 071 · cuisine.js — journal

2026-12-09. Décor neuf, plein et ensoleillé (idiome : `069/src/buanderie.js`). Planches dans `.cache/planches/071/cuisine/`.

## Ce qui est construit

- **Le soleil = la clé du plateau.** Les surfaces de la pièce (`roomMat`) ne prennent qu'une part de la clé (`uKey` 0,3 à 0,8), sauf **dans la tache de soleil** : l'ouverture d'une fenêtre projetée le long de la direction même de la clé (plan x = −120, ouverture virtuelle `AP` = [110, 172, 130, 300] en (z, y), meneau à z 141, traverse à y 250 : deux traits d'ombre qui croisent la tache près de la bouilloire), pénombre qui s'élargit avec la distance. La tache couvre le plan de travail de x ≈ −45 à +53 autour de la bouilloire et monte sur la crédence (x ≈ −6 … +43) : elle reçoit la vraie ombre de la bouilloire (la carte d'ombre de la clé). Une lumière, une ombre, une direction. (La géométrie « vraie » depuis la fenêtre de `plan.js` n'atteint pas la bouilloire avec `SUN.dir` : la tache serait loin d'elle. On a gardé l'image, pas la règle à calcul.)
- Une lumière d'appoint chaude (ponctuelle) juste à l'intérieur de la fenêtre ; la fenêtre émet (ciel bas et doré, éblouissement en bas à gauche vu de l'intérieur, une ligne de toits très douce : le décorateur habille), 1,85 au plus ; poussière dans le faisceau.
- Plan de travail quartz anthracite (texture grain, rugosité 0,4, nez arrondi, seul élément de la pièce qui porte ombre : sur les façades basses). Crédence métro 15 × 7,5 en quinconce, biseaux (texture + carte de relief), joints gris, assombrie sous les placards. Mur peint (plâtre) qui s'assombrit vers le plafond. Mur de gauche : carreaux le long du plan, fenêtre à la française (dormant, deux vantaux, petits bois, crémone), tableau de 20, appui. Placards hauts (5 portes, poignées barres, dessous gris vert foncé où la vapeur s'étale), bas (tiroir + porte par module, plinthe, barres inox). Sol carrelage 45 × 45 gris chaud qui se fond vers la caméra. Plafond, mur de droite et sa porte (chambranles). Prise française sur la crédence, fiche coudée, cordon (tube sur courbe) du socle à la prise.
- **Toi** : `makeFigure({ hands: "flat", shell: true, glassK: 2 })`, tout en verre (`ghost`), téléphone (bloc plein sombre) à l'oreille gauche, marche à pas réguliers (`leave` = distance parcourue : les pieds ne glissent pas), de `YOU.from` à `YOU.to` (z porté à 60 pour ne pas entrer dans les façades), puis par la porte du mur de droite (x 262, z 44–134) ; s'efface entre `leave` 0,9 et 1.
- `room` : `uDim` partagé (tout baisse ensemble ; la fenêtre garde ≥ 0,4 de sa lueur) ; `sun` : la tache, l'appoint, la lueur de la fenêtre, la poussière. `mood` : inutilisé (la pièce est éclairée, jamais teintée).

## Planches

1. `071-cuisine-1.jpg` : les cinq images de la liste + deux variantes de `POSE0`. Lieu reconnu ; crédence et tache avec ses ombres de croisillon ; `room` 0,3 se lit encore. **La fenêtre n'est pas dans le cadre de `POSE0` (az 44)** : demi-champ horizontal ≈ 11,7°, la fenêtre est à ≈ 27° de l'axe. À az 66–70 (ou az 58, `side` −150) elle entre, derrière à gauche : vrai contre-jour.
2. `071-cuisine-2.jpg` : crédence plus contrastée (clé 0,3 hors tache), plan de travail un peu plus clair, personnage plus visible (glassK 2). Fenêtre de près : dormant, petits bois, ciel doré se lisent. Dessous des placards presque noir (→ lueur de rebond ajoutée).
3. `071-cuisine-3.jpg` : dessous des placards en gris vert (rebond émissif chaud, suit `sun` et `room`) : la vapeur s'y lira. `room` 0,3 et l'éclaté : rien du décor ne traverse les pièces.
4. `071-cuisine-4.jpg` (sans zones) + comparaison à `064-planche.jpg` : un vrai lieu chaud, profond, là où le 064 avait un col ; on ne recule pas sur le lieu ni la lumière. **Le plan de travail était rose** : c'était le contre-jour du plateau (`rim`, signal avec `mood` 1).
5. `071-cuisine-5.jpg` : `rim` et `fill` coupés sur toutes les surfaces de la pièce (seule la clé y entre) : plan gris neutre, même image à `mood` 0 et 1. Plan de travail ramené un peu plus sombre (clé 0,7, tache 2,3).

`npm run check -- 071` : passe (2 avertissements de contraste de l'en-tête à 43,85 s et 82,83 s : à voir par les actes avec `#hud-shade` si la crédence claire est derrière).

## Poses qui cadrent bien

- **Contre-jour avec la fenêtre dans le cadre** (proposée pour `POSE0`) : `{ tx: -1, ty: 15, tz: 0, d: 124, az: 64, el: -3, fov: 40, shift: -95, side: -70, roll: 0, drift: 0, dof: 0 }` — la fenêtre lumineuse et son dormant derrière à gauche, le mur de gauche carrelé éclairé par l'appoint, la crédence à droite ; la bouilloire en contre-jour, plus grise (à surveiller : ombre côté caméra).
- `POSE0` tel quel (az 44) : la crédence ensoleillée et ses traits de croisillon derrière la bouilloire, mais **pas de fenêtre** (à 27° de l'axe).
- `VIEW.sunlit`, `VIEW.whole` (room 0,3), `VIEW.exploded` : tels quels.
- `VIEW.room` : toi n'est dans le cadre que pour `leave` ≤ ≈ 0,15 (au bord droit, grand, en verre) ; à 0,8 il est sorti. Faire courir `leave` de 0 à ≈ 0,25 pendant la phrase : il sort du cadre à droite.
- Le dessous des placards (vapeur qui s'étale) : `{ tx: 0, ty: 40, tz: 0, d: 90, az: 30, el: -14, fov: 40, shift: 0 }`.
- La fenêtre seule : `{ tx: -100, ty: 70, tz: 15, d: 120, az: 75, el: 0, fov: 40 }`.

## À changer ailleurs

- `episodes/071-bouilloire/src/world.js`, `POSE0` (si la planche des quatre veut la fenêtre derrière) : `export const POSE0 = { tx: -1, ty: 15, tz: 0, d: 124, az: 64, el: -3, fov: 40, shift: -95, side: -70, roll: 0, drift: 0, dof: 0 };`
- `episodes/071-bouilloire/src/plan.js`, `YOU` (la marche réelle, z 60 pour ne pas traverser les façades basses ; le fichier le fait déjà de lui-même) : `export const YOU = { from: [80, FLOOR, 45], to: [230, FLOOR, 60], door: [312, FLOOR, 89] };`
- `episodes/071-bouilloire/src/plan.js`, `SUN` (ce qui est dessiné : la tache suit la direction de la clé, pas `SUN.dir`) : `export const SUN = { dir: [0.422, -0.732, -0.535], worktopPatch: [4, 0, -6], wallPatch: [18, 30, -30] };` (informatif : aucun fichier ne lit `SUN`).

## Pas encore au niveau

- Le plan de travail vu en rasant (`POSE0`, el −3) est presque noir : pas de reflet de la crédence (pas de miroir dans le kit). Bas du cadre, sous les cartes d'accroche.
- La pièce est vide d'objets : le décorateur l'habille (rien n'est prévu pour un `habillage.js` dans ce fichier ; une ligne `dressCuisine()` à ajouter comme au 069).
