# 082 · acte2b.js — journal

## Monté (20,53 → 33,23)
- 20,53 principe : départ serré sur l'aiguille verte (raccord avec la coupe cerclée de vert), recul sur les DEUX. Même nappe de chaleur : la pleine souffle et reste verte. Sur « sèche » la chaleur remonte, la braise parcourt la brune, on plonge sur elle pour « < 10 ». Le chiffre sort à `frein` − 0,4 (au lieu de − 0,02) pour revenir sur les deux : « plus de frein » = verte intacte au-dessus, brune en braise dessous.
- 27,23 repos : le pied et le tronc en verre, le vert descend et s'éteint, deux nuits (`days` 2/3, pas 1 : trois cycles en 2 s clignotaient trop vite), l'arbre redevient plein, brun, beau ; on entre dans la guirlande.
- 30,37 seuil : coupe sur la même ampoule et la même pose, au labo (`here` = `bulb` + LAB.sec[0]). Recul continu, le deuxième sapin entre par la droite dès 31,0, grand sur « abonne-toi » ; `followCall` ; la caméra descend vers la droite, vers l'entrée d'acte3 (190, 12, 590).

## Écarts au plan
- Les guirlandes ne s'éteignent pas sur « abonne » : elles baissent à 0,25 sur « regarde » (le seuil du 081 était trop sombre).
- `xray` 0,2 seulement au seuil : au-delà le sec perd son brun et les deux arbres deviennent gris-vert.
- Couleur de `chip-vapeur` posée dans l'acte (veille) : absente de la liste d'`index.html`.

## Sons
- 21,0 la chaleur arrive ; 22,8 la vapeur ; 24,6 → 26,6 la braise court dans la sèche ; 25,6 le chiffre ; 27,3 → 28,3 l'eau descend ; 30,37 la coupe sur l'ampoule, puis le recul ; 32,6 les guirlandes baissent.

## À changer ailleurs
- `src/sapin.js` ligne 319 : `sap.update(s, xray);` → `sap.update(s, Math.min(1, xray * 5), time);`. Sans `time`, les perles d'eau ne bougent jamais ; sans le facteur, le filet du sapin arrosé est presque invisible au seuil. Essayé sur une copie hors dépôt : le filet se lit à 270 px, et le sec n'en a pas (`sap` 0).

## Planches
`.cache/planches/082/acte2b/` : base (squelette), p1 (essais), a1 et a2 (première passe), final.

## Retouche du 21/12
- 27,6 gros tubes néon, pied illisible → corrigé dans `sapin.js` (fins filets `r` 0,065, `glow` 0,88 ; tronc et pied à l'encre en `xray`), `acte2b.js` inchangé → vérifié à 27,6 (`.cache/planches/082/retouche/e2.jpg`).
