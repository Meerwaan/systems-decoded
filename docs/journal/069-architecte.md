# 069 · Coup de bélier — journal de l'architecte

2026-12-08. Contrat du dossier 069 : plan, monde, bouchons, page, repères, plans des décors et des actes. Voix réelle 91,5 s, rien touché dans `audio/` ni aux beats.

## Fait
- Lu : catalogue (maison, 030/buanderie, 057/model et cuisine, 047), recettes (agents, actes, décorateur), `standard-064.md` + `064-planche.jpg`, faits 069 (§ 3, 4, 10) et contre-vérification, `067-069-accroches.md` § 069, `064/world.js` (modèle le plus proche de la barre), convention d'azimut dans `kit/lib/stage.js` (caméra = t + d·(sin az·cos el, sin el, cos az·cos el) : az 0 regarde le flanc +z, −90 depuis −x — **vérifié sur planche** : az +75 filme depuis le côté du robinet, +x).
- **Réutilisation écartée** : 030/buanderie (aux rayons X, en chantier) et 057/model (carrosserie de verre) feraient reculer la planche sur les points 1 à 3 du 064 ; trois décors neufs. Le 057 sert seulement de cotes pour la machine (`057/plan.js`).
- `src/plan.js` (sans import) : pièce, mur en couches (plâtre / vide / parpaing), fenêtre X, voisin, fenêtre et soleil, machine (coin `see`, arrivée), tube 12/14 (`ROUTE` : montée → **C1** le raccord héros → course y 105 → C2 → robinet), 5 colliers, robinet, anti-bélier en té (`AB`), flexible, électrovanne, manomètre, **`PATH`** (abscisse du front, partagée par tuyau.js et model.js), banc, `BENCHCUT_ORIGIN`, `RIGID` (la chute).
- `src/world.js` : SET SCENE / BENCH ; `FIRST` fermé (`set` + 27 nombres + 8 de lumière ; aucun ne porte un nom de propriété GSAP) ; `VIEW` 19 poses ; `BENCHED`, `STAGED` ; l'anti-bélier re-parenté (robinet ↔ banc).
- Bouchons gris : `buanderie.js`, `tuyau.js`, `model.js` (API définitive). `main.js` : chrono du récit (figé au coup → décompte réel T−36,5 → 0 sur « Zéro » → ralenti +0,00 → +0,05 s), second compteur « Coup au raccord » = 100 × `jolt` (100 % / 38 %) ; toutes les `.chip--live` cachées à 0. Squelettes d'actes (`acte1`, `acte2`, `acte2b` neuf, `acte3`, `fin`) qui construisent et passent les bons états.
- `index.html` : 11 étiquettes XL, retitle (Un coup de bélier · Du dur → De l'air), duel (Ça cogne / Pas), prochain dossier (L'obus de 14-18, « Cent ans sous un champ, il peut encore partir. »), en-tête « Coup au raccord » ; `#cta-field` retiré (inutilisé, il chevauchait tout).
- `episode.json` : repères ajoutés (`onde`, `saute`, `refill`, `fitted`, `coeur`, `claque`, `part`), `tobench` → `ouvre-0.12` (19,93 : « Alors… » seul dans son plan, l'éclaté sur « on » 20,84), `verdict` → `chute:air` (69,94, « l'air »), tous vérifiés sur la table ; `sfx` : l'impact du `trigger` (sur « recule ») déplacé dans le souffle `reponse:mais-0.32` (56,60), celui du verdict (sur « pas ») à `chute$+0.1` ; `cover` sur l'éclaté du banc ; 4 lignes de `sources` (ce que l'image reconstitue, le té, le bang = le tube, l'en-tête, la jauge).
- `npm run check -- 069` : lint 0, construit ; restent 7 ✗ de contraste de la nav de l'en-tête sur la scène-bouchon (plâtre clair derrière l'en-tête) — à revoir sur les vrais décors.

## Planches (5 images lues sur 25)
1. p1 (8 poses, bouchons) : conventions bonnes ; la fenêtre X sur fond noir = 2 % éclairé → décision : **le parpaing derrière est plein et éclairé** (écrit dans `069-decors.md`) ; C1 déplacé de x −80 à −55 (plus près de la machine, cadre plus serré).
2. p2 : contre-jour (B) 35 %, ras du sol 35 %, robinet 52 % ; le tube du voisin et la coupe se posent ; le tube rigide de la chute trop long → 22 cm.
3. p3 (avec en-tête) : **le titre-choc couvre la course du tube** dans la première seconde, et les étiquettes inutilisées s'empilaient en haut à gauche → POSE0 recadré (tube sous le titre, y 900–1160), étiquettes cachées par main.js.
4. p4 : A 25 %, B 40 %, C 34 %, D 14 %, E 20 % (sur bouchons gris, sans soleil peint).

## Décisions
- Héros : le lave-linge émaillé et le cuivre (scène), le laiton de l'anti-bélier (banc, climax). Lieu : buanderie, soleil bas par la fenêtre à −x (la clé du plateau). Néon : le front (signal), l'air et le voyant de remplissage (veille). Rayons X : la fenêtre du plâtre (`xray`), le coin de la machine (`see`), le corps de l'anti-bélier (`inside`).
- « Ton mur cogne » : le bang = le tube qui saute (`jolt`), jamais l'eau. Le front qui revient par réflexion donne le second coup sur « frappe ».
- « en silence » : le plâtre se referme sur la tache (`xray` 1 → 0).
- Pas de compteur de remplissages (aucun chiffre sourcé) : trois coups rapprochés à la place.
- L'anti-bélier se visse sur « robinet » (`fitted`) : l'accroche et la scène sont un remplissage sans lui, l'acte 3 un remplissage avec ; la boucle le retire.
- Le principe : la coupe du tube et de la vanne dans la pièce assombrie (`room` 0,25), pas sur le banc (le lieu reste, règle 3 du 064).
- Acte 2 coupé en deux (`acte2.js` ouvre + éclaté, `acte2b.js` principe + repos) : 11 phrases et deux lieux, l'agent le plus lent aurait été celui-là.

## Provisoire (à recaler par le chef de production après les décors)
- `POSE0` (candidate A) et **toutes les poses de `VIEW`** : réglées sur bouchons. À recaler d'après les journaux des décors : `system` (d ≈ 26–30 pour 60 % de largeur), `raccord`, `valve`, `section`, `machine`, `neighbour`, `compare`, et les quatre du banc.
- `FIRST.front` 150 et `jolt` 1 à l'image 0 : à vérifier sur le vrai tube (le front sous le titre, dans la fenêtre X).
- Le contraste de la nav de l'en-tête (`check`) : sur les vrais décors (plafond sombre ou `#hud-shade`).

## À changer ailleurs
- `scripts/sd.mjs` (`script`) : une option `--words` (redemandée depuis le 021 ; j'ai repris un script dans le scratchpad, `schedule()` de `scripts/lib/episode.mjs`).
- Modèle `kit/template/index.html` : `#cta-field` (commentCall) chevauche tout si on prend `duelCall` ; et les `.chip--live` inutilisées s'empilent en haut à gauche tant qu'aucun acte ne les cache — la ligne de `main.js` du 069 (toutes cachées à 0) pourrait monter dans le modèle.
- Décorateur (après les décors) : `buanderie.js` seulement — un panier à linge, une bouteille de lessive sur la machine, un étendoir replié contre le mur de gauche, un seau, une serpillère, la prise de la machine ; rien devant la fenêtre X ni sur le robinet, rien dans la tache de soleil du premier plan.

## Retouche du 08/12, seconde passe (retoucheur)
- `FIRST.front` 150 → 100 : à l'image 0, le front sort du robinet et traverse toute la course jusqu'à C1 sur « cogne » (acte1). `POSE0` est inchangée. La boucle revient à `FIRST` (fin.js, `D.loop`).
