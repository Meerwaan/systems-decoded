# 066 — ce que les décors ont changé (à lire avant ton acte)

- Première image retenue : **b « la roue »** (POSE0 inchangée, éclairé 66 → 76 %) : ton pneu été (liseré rouge) plein sur la neige, gerbe et trace signal.
- `world.js` → `VIEW` recalées par pneu.js : `exploded` (d 400, az −162), `contact` (d 200, az −160, ty 12), `section` (d 28, ty 0,5 : les pavés font 25 px), `flank` (centré sur le pictogramme, exige `rolled` 0). `BENCHED` remet `rolled: 0`.
- `VIEW.stop` : le piéton est devant ton capot à `walk` ≈ 0,28 (pas 0,6 : à 0,6 il sort du cadre à droite).
- Le pneu tourne de −100·rolled/r (signe inverse du bouchon) : son bas va vers +z avec la neige.
- `contact.js` : la plaque `slab` s'étale depuis le point de contact ; le sol de l'établi descend de 2,5 cm sous elle (world.js). `PAIR.thermo` passe à [6.5, 0, 46] : l'été glisse d'≈ 4,8 cm avec `slip`.
- Section AVEC `press` : une bande verte de contact.js peut masquer les pavés devant le plan de coupe — préférer la section sans `press`, ou `press` faible, en attendant la retouche.
- Duel : `VIEW.duel` inchangée (d 420) ; le flocon y est petit, c'est la lueur verte contre le liseré rouge qui se lit.
- `whole` == `tyreRoad` (raccord route → établi), pneu ≈ un tiers de la largeur.
- Gerbe et flou des roues pas encore vus en mouvement : à juger sur ta planche.
