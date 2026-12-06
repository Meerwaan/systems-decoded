# 067 — ce que les décors ont changé (à lire avant `docs/067-actes.md`)

1. **Première image CHOISIE (chef)** : `POSE0` = dans ta voie, à 30 cm du sol, 9 m derrière le piéton (fov 24) — le piéton court dans son cadre veille (`FIRST.box` 1), ta voiture plonge derrière lui, le soleil au bord gauche. Pas les candidates a–d de `067-actes.md`. À kidX ≥ 200 le piéton sort du cadre : l'acte 1 le fait avancer, pas reculer, sur la première seconde.
2. **Le piéton** est refait (ciré à capuche, mains, bottes) ; à l'écran il s'appelle « PIÉTON », jamais « ENFANT » (puce HTML du cadre `box`).
3. **Poses recalées** (`VIEW`, vérifiées sur planche) : `radar` d 110, `eye` d 100, `ecu` (tx 82, ty 172 ; `EXPLODE.ecu` = [60, 100, 20], au-dessus du pavillon), `hydro` d 95 (nouvelle), `exploded` à el ≈ 20 (fov 38), `cabin` reculée, `wideLow` = trois-quarts arrière gauche bas, soleil dans le dos, ta voiture grande, le piéton (kidX 130) devant le nez : le climax.
4. **Les pièces grossissent en sortant** (radar × 2,2, bloc × 2, caméra × 2, calculateur × 1,8) et les câbles se tendent en arc pendant `explode` 0,25 → 0,85.
5. **Les lumières des capteurs** ne s'allument que pièce sortie (`explode`) ou voiture en rayons X (`xray`) : à la voiture peinte, rien ne luit.
6. Une lampe s'allume sous le capot levé avec `explode` ; une autre éclaire le disque avant gauche avec `xray` (plan `brakes`).
7. `kidBack` : utiliser `kidX` 90 (à 30 le piéton sort à gauche). `wideLow` : à `kidX` 330 le piéton passe derrière ton capot — le faire revenir après « pile ».
8. La rue a ses réverbères et platanes (`habillage.js`), rien sur la ligne du soleil ; la gerbe est une nappe de gouttes ; plaques vierges.
9. Barre : `docs/standard-064.md` et `docs/standard/064-planche*.jpg` ; point 7 : `wideLow` (ou mieux) est le plan le plus fort du film.
