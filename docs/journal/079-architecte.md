# 079 · Groupe de sécurité — journal de l'architecte

2026-12-15. Contrat du dossier 079 : plan, monde, bouchons, page, repères, plans des décors et des actes. Voix réelle 68,93 s, rien touché dans `audio/` ni aux beats.

## Fait
- Lu : catalogue (têtes, maison/intérieurs), recettes agents / actes / décorateur (sections utiles), standard 064, faits 079 et contre-vérification (« À ne pas dire » : pas d'explosion, pas de « toujours normal », pas de boucher ni de régler), journal 025, `world.js` du 064, `plan.js` et tête de `buanderie.js` du 069. Table mot à mot tirée de `schedule()` (scratchpad `words.mjs`).
- **Lieu réutilisé : la buanderie du 069** (`buildBuanderie`, importée, jamais modifiée), regardée sur une planche du 069 (carrelage, mur peint, cuivre, lave-linge plein et peint : tient la barre du 064). De nuit : `sun` 0, `xray` 0, `voisin` 0 tenus par `world.js`. Le ballon du 060 (verre, petit, derrière un mur) et la buanderie du 030 (d'avant le 064) écartés.
- **Deux décors neufs** : `ballon.js` (le 200 L peint, son cuivre, l'ampoule nue, la cuve aux rayons X, bouteille et piston du principe, les mains) et `model.js` (le groupe 3/4" en laiton, la coupe de la soupape, le tuyau, l'entonnoir-siphon, l'eau, le calcaire, l'éclaté en cascade sur les axes de montage). Bouchons gris, API définitive, tout construit.
- `plan.js` dans le repère du 069 (azimut vérifié dans `stage.js` l. 381 : az 0 depuis +z, −90 depuis −x). `world.js` sur le modèle du 064 (SP/HP/RP sans allocation). `FIRST` : 35 nombres + 8 de lumière. `main.js` : horloge de nuit (`clock`, minutes après minuit) et pression (`bar`, rouge dès 6,8).
- `index.html` : 12 étiquettes XL, titre barré « Une panne → Preuve de vie », duel « Ça goutte / C'est sec », like (panneau `#net` gardé : `likeCall` en a besoin), prochain dossier 080 (la porte du lave-linge, sans chiffre). `#cta-field` retiré (pas de `commentCall`).
- `episode.json` : 48 repères vérifiés sur la table (aucun ne porte le nom d'un beat) ; `cover` sur un plan dans la pièce (`scene:bloc+0.3`, shift −430, provisoire) ; deux impacts sortis des mots (`apres` 40,46, `apanne` 48,18) ; une ligne de `sources` sur la reconstitution.
- Actes : squelettes qui construisent et placent chaque étiquette à son moment (à réécrire en entier). `npm run check -- 079` passe (0 erreur ; 3 avertissements de contraste sur la nav de l'en-tête à 65,1 s, sur bouchon).

## Planches (5 images lues sur 25)
1. Couverture du 069 et planche du 069 à 0,04 / 4 / 9 / 48 s : la buanderie tient la barre ; décision de la réutiliser.
2. `planche-1.jpg` (8 : quatre candidates, ballon de nuit, groupe dans la pièce, éclaté, principe) : conventions justes, HUD lisible ; l'ampoule à 9e4 brûle tout ; le banc montre la grille verte.
3. `planche-2.jpg` (A et C recadrées, éclaté, soupape) : A lisible (entonnoir, bout du tuyau, groupe) ; la grille du banc vient de `benchCut` (ses `pool`/`grid` par défaut) : l'acte 2 doit passer `grid: 0`.

## Décisions
- L'accroche est la goutte de 03:12:04 à 7,0 bars, la même que « Une goutte » de l'acte 3 ; la scène revient à 03:04 et court jusqu'à elle.
- Le groupe est horizontal (entrée à gauche, colonne au ballon au centre, soupape à droite, ressort vertical) : l'éclaté suit le chemin de l'eau de gauche à droite et tient dans un cadre vertical. Le `voir` de `ouvre` est tenu (robinet à gauche, clapet au centre, soupape et ressort en haut, manette au-dessus, entonnoir en bas).
- Le tuyau et l'entonnoir font partie du système (`model.js`) : la goutte est dans le même fichier que la soupape qui la lâche. Garde d'air portée à 5,5 cm pour que la chute se voie.
- Pas de second tuyau « côte à côte » : le sec est le même tuyau avec `tartre` 1, en coupe franche au même cadre (promesse, chute, duel).
- L'éclaté se fait au banc (le ballon au-dessus bloque l'éclaté vers le haut dans la pièce) ; le banc sans grille ; la couverture est prise dans la pièce.
- Annonce : panoramique du ballon vers le hublot du lave-linge (le 080 est sa porte).

## Provisoire (à recaler par le chef de production sur les vrais décors)
- `POSE0` et toutes les poses de `VIEW` (`drip`, `tank`, `xray`, `group`, `valve`, `funnel`, `exploded`, `soupape`, `whole`), `cover.cam`.
- La puissance de l'ampoule (bouchon 3e4) : c'est `ballon.js` qui la règle.
- `BENCH.lift` 19,5 (l'entonnoir posé sur le banc) si le modèle change de hauteur.

## À changer ailleurs
- `kit/lib/blocks.js` → `benchCut` : `grid` 0,16 par défaut redessine une grille dans le noir, contraire au point 3 du standard 064 ; défaut à 0 ?
- `scripts/sd.mjs` (`script`) : une option `--words` (la table mot à mot) — toujours demandée depuis le 021 ; ici tirée de `schedule()`.
- La buanderie du 069 sert deux fois (069, 079) : la monter dans le kit ou au catalogue (`docs/catalogue-notes.json`), avec son option « nuit » (`sun` 0).
- Script : 199 mots affichés, 68,9 s, 17,1 s après la chute (les avertissements de `npm run script`) — non touché, voix enregistrée.
