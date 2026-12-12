# 075 · salon.js — journal du décor

2026-12-13. Le salon plein au soir et l'aspirateur traîneau (son moteur aux rayons X), remplace le bouchon de l'architecte. API gardée : `buildSalon({ vacuum = true })` → `{ group, A, update(P, time, px), env }`.

## Lu
recette-agents, regles-image, standard-064 (+ planche `073/v6/rendu-064.jpg`), `075-decors.md` (commun + salon.js), journal de l'architecte, `plan.js`, `world.js`, bouchon ; idiome `069/buanderie.js` (soleil `sunOnly`, `roomMat` à clé baissée, plans tournés vers l'intérieur), `073/salle.js` (`bathEnv` : panorama HDR des reflets), têtes de build3d / atmo.

## Choix de construction
- **Le soleil** : un spot lointain le long de `SUN.dir`, qui n'entre que par la porte-fenêtre (écrans `sunOnly` percés à sa taille, dormant, ouvrants et petits bois portent leur ombre dans la tache). Il rase le mur du fond du coin jusqu'au-delà de la prise et se pose en bande sur le parquet.
- **Le parquet** : procédural dans le shader (lames de 14 le long de x, longueurs par rangée, joints anti-crénelés par `fwidth`, teinte miel par lame) + une texture de fil du chêne (2048 × 1024) prise à un endroit différent pour chaque lame : net à 50 cm de l'objectif, sans répétition.
- **Le mur** : grège mat, trame de rouleau en couleur + grain en relief (`bumpMap`), assombri vers le plafond ; le bloc de la coupe (`SECTION.box`) est ôté par `discard` quand `half` > 0.
- **Le lampadaire** : abat-jour tissu (émission ≤ 1,8), deux cônes de lumière (haut et bas) qui dessinent les festons sur le mur ; posé à z 26 (l'abat-jour Ø 40 traversait le mur à z 16).
- **L'aspirateur** : coque laquée gris perle (superellipsoïde), châssis anthracite, deux grandes roues, roulette, poignée, deux pédales (marche/arrêt = `pedal`, enrouleur), flexible annelé, poignée, tube télescopique alu, brosse ; cordon (Ø 0,7) de l'arrière au `CORD.drop`. Moteur universel (stator feuilleté, deux bobines de champ en cuivre à trois brins, induit, collecteur, balais, turbine).

## Planches (dossier `.cache/planches/075/salon/`)
1. `p1.jpg` (8) : premier jet. Parquet, mur, lumière rasante : OK. « Éclairé » sur le vrai salon : A 64 %, B 28 %, C 67 %, D 54 %. MAIS la pose A de l'architecte (az −74, tz 6, d 52) ne voit **ni l'aspirateur ni la lampe** : depuis la caméra (−42, 17, 20), l'aspirateur est à 18° du centre, le cadre vertical n'en fait que ±11,6° (fov 40). `climaxWide` ne voit pas la porte-fenêtre. Le contrôle `room` 0,3 : mur brun sombre, plinthe éclairée — tient.
2. `p2.jpg` (8) : A1 (caméra à z 8,7, presque parallèle au mur) : la prise à gauche, le canapé au point de fuite, l'aspirateur coupé à droite. L'aspirateur peint se reconnaît (coque perle, châssis anthracite, grandes roues, poignée) mais la laque est brûlée au soleil ; défauts : pédale enfoncée qui se bat avec son puits (z-fighting), une « montagne » noire en triangle dans le ciel (la haie). Lampe + canapé : se lisent. Contre-jour (az 92) : la porte-fenêtre au point de fuite, les petits bois, la prise à droite. Bobines : stator feuilleté, cuivre, boucles veille lisibles.
3. `p3.jpg` (6) : **A2** (`tx 40, ty 19, tz 8, d 80, az −89,5, el −2, fov 46`) : la prise grande à gauche, la fiche de profil, la plinthe qui file, **l'aspirateur au point de fuite, le canapé derrière lui, le pied du lampadaire** — 68 % éclairé. Pédales réparées (course 0,65, puits plus petit), haie en cimes douces, laque baissée (0xbdb9b1 → 0xaba79f), joint du capot (trait fin sur la laque).

4. `image0.jpg` (5, avec l'en-tête et le titre-choc, prise.js encore en chantier : pas d'arc à l'image) : « éclairé » — A architecte 61 %, **A2 59 %**, B 38 %, C 64 %, D 57 %. Toutes passent 25 %. A2 est la seule qui coche « la menace derrière » (l'aspirateur au point de fuite) : c'est ma candidate.

Images lues : 28 (référence 064/073 1, p1 8, p2 8, p3 6, image0 5). `npm run check -- 075` passe.

## Pas encore au niveau
- La pose `VIEW.pedal` (d 80, el 22) ne raconte pas « l'interrupteur à pied » : à recadrer plus bas, de l'arrière gauche (az ≈ −120, el ≈ 25, d ≈ 55, `T(104, 24, 22)`), non vérifié.
- Le canapé est juste (deux assises, dossiers inclinés, accoudoirs, pieds de chêne) mais nu : le décorateur l'habille (plaid, coussins).
- Le moteur vu à `VIEW.vacXray` (d 130) est petit ; les bobines se lisent à `VIEW.coil` (d 42).
- Vu sur prise.js (pas à moi) : des stries ondulées sur la plaque blanche de la prise et sur le mur coupé de D — le grain d'usinage (`finish`) sur le polycarbonate et le plâtre ; `material.userData.finish = false` les retire.

## Raccord avec prise.js
Cordon au sol : Ø 0,7 (r `PLUG.cord`), `solid(0x2b2d30, { rough: 0.5, coat: 0.25 })`, arrive à `CORD.drop` avec la tangente `CORD.tangent` (dernier point avant : (12, 0,35, 14,6)).

## Poses qui cadrent (prêtes à coller)
- **Accroche A2** (POSE0 proposé) : `{ tx: 40, ty: 19, tz: 8, d: 80, az: -89.5, el: -2, fov: 46, shift: -150, side: 0, roll: 0, drift: 0, dof: 0 }` — la caméra doit rester à z ≈ 8–9 (au ras de la fiche) : au-delà, l'aspirateur sort à droite.
- **Aspirateur peint** : `{ ...P, ...T(125, 15, 40), d: 95, az: -32, el: 16, fov: 34, shift: 0 }`.
- **Salon, lampe et canapé** : `{ ...P, ...T(190, 80, 60), d: 330, az: -18, el: 8, fov: 40 }`.
- **La porte-fenêtre** : `{ ...P, ...T(-300, 100, 90), d: 260, az: 62, el: 4, fov: 40 }`.
- **Contre-jour** (la porte-fenêtre au point de fuite, la prise à DROITE — c'est la géométrie : depuis +x le mur du fond est à droite) : `{ ...P, ...T(-39, 29, 11.5), d: 100, az: 92, el: -8, fov: 44 }`.
- `VIEW.coil` tel quel lit les bobines ; `VIEW.pedal` trop près et trop haut pour lire « l'interrupteur à pied » (deux boutons ronds sur une bosse claire).

## À changer ailleurs
- `world.js` : `export const POSE0 = { tx: 40, ty: 19, tz: 8, d: 80, az: -89.5, el: -2, fov: 46, shift: -150, side: 0, roll: 0, drift: 0, dof: 0 };` (A2 : l'aspirateur au point de fuite ; l'ancienne A ne le voit pas) — et la même pose dans `.cache/planches/075/image0.json` (candidate A).
- `docs/catalogue.md` (via `catalogue-notes.json`) : « Salon plein au soir (075/salon.js) : parquet de chêne procédural, mur grège à grain rasant, porte-fenêtre à petits bois et soleil bas qui n'entre que par elle, lampadaire allumé, canapé, aspirateur traîneau peint (moteur universel aux rayons X) — `buildSalon({ vacuum })`, état `room sun lamp run see coil pedal flow half` ».
- `plan.js` : `LAMP.at` z 16 → 26 (`export const LAMP = { at: [160, 0, 26], …`) — l'abat-jour (r 20) traversait le mur ; salon.js le pose déjà à 26.

## Retouche du 13/12 (passe 2 de décor ; essais `.cache/planches/075/retouche/r6–r8b`)
- Mur plein derrière l'éclaté → deux trous Ø 6,7 (`SOCKET.box.r`) aux postes (0 ; 20) et (7,1 ; 20), dans le shader du mur (`SD_CUT`) : la boîte d'encastrement se voit derrière le support. Vérifié à 19,6 s (éclaté forcé). Bloc `SECTION.box` : le mur y était déjà ôté sans face au bord (rien à changer).
- Cordon au sol : rayon `PLUG.cord`, 12 côtés, `solid(0x2b2d30, { rough: 0.62, coat: 0.12 })` comme celui de prise.js ; une bille de 0,94 r à `CORD.drop` bouche les deux bouts ouverts (on voyait le parquet à travers). Vérifié à 30 s, d 30 et d 12 : le trou a disparu ; à d 12 un petit genou reste visible (le cordon de prise.js arrive en remontant fort dans les 2 derniers cm, `v2 = DROP − 5,5 TAN`).

## Retouche du 13/12 (passe 3)
- Rien à changer dans salon.js : la gerbe du climax et la brûlure de la plaque se règlent dans prise.js (journal `075-prise.md`). Vérifié à 46 s : mur du fond plein et peint derrière la fiche, salon éclairé.
