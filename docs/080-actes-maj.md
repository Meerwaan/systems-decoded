# 080 — ce que les décors ont changé (prime sur 080-actes.md)
- Première image : A = `POSE0`, figée. `VIEW` (world.js) est à jour : partir de ces poses, pas de celles du plan.
- « On l'ouvre » : `VIEW.show` → `VIEW.exploded` (az −38, roll 9), puis az −38 → −43, jamais −56. De `explode` 0,8 à 1 seule la pastille finit : la caméra continue de tourner. Verrou sur voile sombre (`seat` 1), hublot en halo. Planche de référence : `.cache/planches/080/verrou/passe2.jpg`.
- Profil « reculé » : d 52. Climax : d 38 → 31 (pas 25), az 50 → 42 ; ne pas remettre `lamp` à 1 sur `SECTION` (qui dit `kid` 0).
- Enfant : `grip` 1 → 0 prend 0,9 à 1,3 s (doigts, se redresse, deux pas en arrière). `pull` 0–0,2 pieds au sol, dès 0,36 un pied contre la machine, 1 tout son poids. Pas d'yeux : JAMAIS de caméra devant lui ni de profil serré, ni gros plan de main.
- « La porte tient » : `{ tx: 27, ty: 38, tz: 56, d: 135, az: -60, el: 6, fov: 42 }`, `pull` 1 (à vérifier).
- `VIEW.open` : enfant entier, d 215, az −32. Pour voir la porte s'écarter : az 60 (T(14, 46, 40), d 150), mais l'enfant y est coupé : `kid` 0 ou décaler.
- Route : `cut(t.abo - 0.14, SET.ROUTE, VIEW.route, { car: 45, fx: -150, fy: 150, fz: 0, fs: 500, mood: 0 })` ; `st(t.abo - 0.14, t.toloop - t.abo + 0.14, { car: -6 }, "none")` ; `shot(t.abo - 0.14, t.toloop - t.abo + 0.14, { d: 940 }, "none")`. Aucun éclair.
- Mouvement : `npm run camera` ✗ au-delà de 10 % d'image quasi fixe ou d'une plage de 1,5 s : chaque plan glisse (path / glide), jamais une pose tenue.
