# 087 · la nouvelle accroche (23/12)

**Image 1** : le grille-pain crème, la tartine noire, une fumée épaisse éclairée par la fenêtre ; à gauche, quelqu'un en robe de chambre, de profil dans l'ombre, avance un couteau de table. Choisie sur six candidates : la seule où couteau, visage et fumée se détachent chacun sur un fond clair ou sombre qui les découpe, sans visage de face ni appareil trop petit.

- `personne.js` : `who` 3 (`HOOK` : place, pointe et direction du couteau, `geste` 0 → 1 ; la pointe s'arrête à ≈ 5 cm du pain, jamais au-dessus de la fente). Le couteau mène, la main puis le bras suivent. `relaxed()` étale les poids de peau à l'aisselle : le bras levé déchirait la robe (vaut aussi pour `who` 2, vu à 55,5 s). Robe en double face.
- `tranche.js` : `epais` 0 → 1 (colonne plus large, plus dense, 2,5 × plus rapide). Constant dans un plan, sinon la fumée saute. À 0 : la fumée d'avant, inchangée.
- `world.js` : `POSE0`, `FIRST` (who 3, geste 0,4, epais 1, char 0,8, fumee 1, nappe 0,5).
- `acte1.js` : plan 1 (le couteau vient, hésite sur « fume », revient, s'arrête sur « coincée », se retire à « Temps ») ; plans 3 et 5 : la même personne, même place, vue entière ; « Stop » l'arrête, « rien » la fait reculer. Fumée `epais` 0,55 sur les plans 3, 5, 6.
- Version courte : `acte2b.js` étiquette « Un temps » sortie 0,11 s plus tôt ; `fin.js` titre « Un aimant le lâche » sorti 0,21 s plus tôt. Le titre-choc est encore là à 2,87 s et disparaît sur la coupe (rien à 7,67 s).

**Mesures** (méthode du qa : 30 images/s, 72 × 128 gris, sur images de la page ; l'ancienne y redonne le 2,90 du qa) : mouvement 0-0,5 s 2,90 → 4,05 ; éclairé 46 % → 67 %. Boucle : dernière image = première, écart 0,0 sans texte. Fumée suivie image par image : elle monte toujours, 20 à 36 px par image.

**Faible** : grille-pain plus petit qu'avant (43 % de la largeur contre ≈ 65 %) ; main sans ongles ; le nez passe derrière le T de « TON » après ≈ 0,5 s ; minuscule trait clair sous le nœud de la ceinture (déjà dans le modèle).

**À changer ailleurs** : `episode.json` → `cover.at` : `"accroche:encore"` au lieu de `"accroche:temps"` (là, une lame seule entre par la gauche). Couverture à refaire.

Planches : `.cache/planches/087/accroche/` (candidates, bande-0-2s, bande-2-11s, bande-boucle, coupes). Sources d'avant : `.cache/087-avant-accroche/`.
