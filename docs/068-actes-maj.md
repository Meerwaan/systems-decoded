# 068 — ce que les décors ont changé (à lire par chaque acte)

1. **Première image = le Rafale de dos** (pas « derrière la perche ») : `POSE0 = { tx: 600, ty: -20, tz: 0, d: 2900, az: 100, el: 4, fov: 40, shift: -100 }`, 68 % éclairé ; le panier et le tuyau sont en haut à droite du Rafale. acte1 : « Ta perche vise un panier » se joue sur ce plan (la perche avance, `gap` ; le panier danse puis `dodge` sur « fuit »), puis les coupes du plan.
2. Poses recalées (déjà dans `world.js`) : `tail` az 95, `pod`, `principle` (tx 45), `linked`, `under`, `wing`, `next`. `VIEW.probe`, `basket`, `reel` sont bons tels quels. `chase` reste sombre (14–25 % éclairé) et laisse le panier hors champ : acte1 le recadre (plus près, soleil de face).
3. Le ciel (passe 2) : mer de nuages en volume, horizon chaud continu ; les traînées fines restent à 6 m au moins de l'objectif. `flown` fait défiler les nuages : le tenir fige tout.
4. Le contre-jour du plateau est chaud dans le ciel (`apply`) : le vert et le rouge ne marquent plus que ce qui change d'état (anneau du raccord, carburant, fouet).
5. `air` (filets dans la corolle, `model.js`) fait encore de gros rubans blancs devant le panier en gros plan : à réduire au retoucheur ; acte2 le donne sur `VIEW.principle` (d 440), jamais sur `basket`.
6. Le tuyau sans carburant fait 2 px en plan large : en plan large, `flow` ou l'onde du fouet le montrent.
7. Le Rafale : perche à 62 cm à droite de l'axe ; `VIEW.tail` de dos ; le piéton : `{ tx: 100, ty: -60, tz: -60, d: 1100, az: 205, el: 6, fov: 38 }` avec `gap` 1,5 (`VIEW.principle` ne le voit pas).
8. Habillage : une traînée de condensation lointaine, visible sur `VIEW.phenix` seulement. Pas de second Rafale.
9. « ≈ 600 kg/min » : étiquette `chip-debit` sur le tuyau qui verse, jamais chiffre géant ni « débit » de la nacelle.
