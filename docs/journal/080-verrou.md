# 080 · verrou.js — journal

## Fait
- Huit pièces pleines : `hook cover slide contact pawl blade ptc case`. Boîtier en U moulé + flancs nervurés + connecteur, capot (bouche à collerette, nervures, deux vis, témoin), coulisseau en marteau (tête à fente, tige étroite, ressort), cliquet ivoire, lame laiton / acier dans sa mâchoire, pastille entre deux électrodes, contact cuivre.
- Contacts calculés (script, `bend` 0 → 1) : la lame rejoint le dos rond du cliquet à `bend` 0,35 et ne le quitte plus (jeu ≤ 0,001 cm) ; sous 0,35 le nez est 1,3 mm derrière le coulisseau ; à 1 il dépasse de 1,5 mm devant ; la tête de lame reste à 3,7 mm du coulisseau. Barbe du crochet contre le dos du coulisseau, 9 mm de prise ; 6 mm de jeu coulisseau tombé.
- À l'éclaté, le crochet est d'abord levé (`explode` 0 → 0,03) pour sortir de la bouche sans traverser le coulisseau.

## Raté puis corrigé
- `finish` du kit : rayures sur les petites pièces → coupé sur toutes. Lame chaude rose → l'albédo s'assombrit avec la chaleur, du pied vers la tête. Coulisseau rectangulaire : il cachait la lame au climax → tige étroite. Éclaté de l'architecte (21 cm) : pièces trop petites → resserré à 17,5 cm.

## Poses (L = world.js, repère du verrou)
- `exploded` : `{ ...P, ...L(SHOW, 0, -0.4, 2.6), d: 54, side: 20, shift: 110, az: -47, el: 17, fov: 34 }`, en partant de `d: 46`
- `profile` : `d: 29` au lieu de 34 (le reste inchangé)
- `blade` : `{ ...P, ...CLOSE, ...L(SHOW, 0.3, -0.6, 0), d: 26, az: -54, el: 12, fov: 34 }`
- `climax` : `{ ...P, ...L(LOCK.home, 0.2, 0, 1.2), d: 28, az: 45, el: 8, fov: 40 }`. Au-delà de az 55, la façade à droite du verrou cache la lame ; ne pas finir au-dessus.
- tête, cliquet dans la fente : `{ ...P, ...L(SHOW, -0.3, 2.2, 0.6), d: 15, az: -46, el: 10, fov: 34 }`

## À changer ailleurs
- `world.js`, `VIEW` : les quatre poses ci-dessus (`exploded`, `profile`, `blade`, `climax`).
- `docs/080-actes.md`, climax : path `az 58 → 48` devient `az 50 → 42`.
- `plan.js` : `STACK`, `EXPLODE`, `BLADE` ne sont plus lus par verrou.js (géométrie et courses y sont, `EX`, `BL`) ; ne pas s'en servir pour cadrer. `pawlOf` garde le même seuil de départ (0,35).
- `buanderie.js` : à `pane` 1, effacer aussi la façade à droite du verrou (x > 27) si l'on veut filmer au-delà de az 50.

## Pas au niveau / pas regardé
- L'éclaté occupe ≈ 90 % de la largeur mais ≈ 35 % de la hauteur : à côté du 059, qui remplit le cadre en hauteur, il recule en taille. Piste : `roll` 14 à 16 avec `d` 47 (vu en planche : diagonale plus grande, mais la pièce penche), ou suivre la cascade de près avant de reculer.
- Vu sur la buanderie bouchon : clarté et contraste à revoir sur la vraie, capot et coulisseau clairs devant une façade blanche.
- Réglés après la dernière planche, pas revus : courbe de l'éclaté adoucie (exposant 7 → 5,5), lampe proche du climax 130 → 190. Le crochet à l'éclaté mord un peu sur la colonne des boutons.
- 30 images lues.

# DEUXIÈME PASSE (sur la vraie buanderie) — remplace les poses et « Pas au niveau » ci-dessus

## Fait
- **Fond** : `backdrop()` dans verrou.js, un voile sombre face caméra, 15 cm derrière le verrou, visible quand `seat` 1 seulement. Le hublot y est redessiné en halo doux, à sa vraie place (le rayon est prolongé jusqu'au plan de la porte). `uSeen` : ce qui transparaît dehors / dans le hublot (3 à 6 % / 5 à 20 %, 42 % en `section` : le tambour tourne derrière) ; `uHalo` : la lueur. Le vide sous l'objet est noir.
- **Matières** (`coats`) : crochet acier froid, capot bleu pétrole sombre, coulisseau blanc, cliquet ambre, lame acier / laiton franc, pastille braise, boîtier graphite à arêtes claires. L'ancienne peinture reste tant que `live` > 0,5 et `seat` 0 : **première image identique à l'octet près** (même md5 avant / après).
- **Chaleur** : le métal vire à l'orange profond sous la lueur (`emberMap`), plus de rose. À l'éclaté la lueur redescend de moitié vers le pied : les deux métaux se voient.
- **Cascade** resserrée et mieux étalée (`EX`) ; ordre des départs : crochet, capot, coulisseau, contact, boîtier, cliquet, pastille.
- **Lumière** : lampe de côté (`near`, côté porte) ; dans world.js, clé 2,1, contre-jour 0,5, hémisphère 0,12 quand `seat` 1. `SECTION` : `place` 0,32, `lamp` 0,4 (à 1, le tambour perforé mangeait le coulisseau).

## Raté puis corrigé
- Contre-jour à 2,4 : le plancher du boîtier et le dessus du crochet brûlaient → 0,5. Crochet trop lisse : tache blanche → `rough` 0,42.
- Diagonale à `roll` 14-24 : belle, mais elle sort de x 60–900 / y 440–1160. À 9, elle remplit la zone.

## Poses : dans `VIEW`, à jour (`show exploded profile blade climax lock`). `dof` 10 à l'autopsie, 14 au climax.
Planches : `.cache/planches/080/verrou/passe2.jpg` (cascade puis poses ; `blade` y est encore à d 26, trop grande ; corrigée à 33,5, vue dans `blade.jpg`) ; `p6.jpg` (froid et libre / chaud et tenu).

## À changer ailleurs
- `docs/080-actes.md`, éclaté : partir de `VIEW.show` et arriver à `VIEW.exploded` (az −38, `roll` 9) ; ensuite az −38 → −43, jamais jusqu'à −56 (le hublot et la diagonale se perdent, le crochet part dans les boutons).
- `docs/080-actes.md`, climax : path d 38 → 31 au lieu de 38 → 25 (sous 31, le haut du boîtier passe sous l'en-tête), az 50 → 42. Ne pas remettre `lamp` à 1 sur `SECTION`.
- `docs/080-actes.md`, profil « reculé » : d 52, pas 46 (`VIEW.profile` est maintenant à 41).

## Reste
- De `explode` 0,8 à 1, seule la pastille finit sa course : la caméra doit continuer à tourner.
- La cascade n'a été vue qu'en images fixes.
- 49 images lues, références comprises (budget 30 dépassé).
