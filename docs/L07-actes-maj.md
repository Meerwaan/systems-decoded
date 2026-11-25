# L07 · ce que les décors ont changé (à lire avant ta section de docs/L07-actes.md)

1. `VIEW` recalé sur les vrais décors (14/11) : poses nouvelles `fibreBend`, `latheCut`, `proportions`, `echo`, `thumbDrop`, `crushed` ; `preformEnd` se filme corps REMONTÉ (`sink` 0, `sinter` 1, `section` 1). Poses non vues sur planche, à contrôler dans tes `look` : `bendWide`, `docs`, `splice`, `plug`, `spliceTight`, `cleaver`, `ricochet`, `subseaEnd`, `landing` (faible), `beach` (conduit peu lisible).
2. **`spin`, `wind`, `flow` sont des VITESSES** (angle = temps × vitesse) : on les change par `now` ou sur une coupe, JAMAIS par une rampe `tl`/`st` (à t ≈ 300 s, une rampe fait des centaines de tours en une seconde). « spin ralentit » = un `now` plus bas.
3. Mer (`voyage.js`) : `ship` > 0 et `pay` > 0 (grappin et boucle à 0) = « mode pose » : le câble du fond n'existe que derrière le navire. `AT.mer` pose `pay: 0, amp: 1`. Sans `amp`, la lumière tombe à ≈ 38 % au répéteur suivant (chapitre `repeteur` : 0 puis 1). `grapnel` > 0 déplace la coupure à `SEA.repair` jusqu'à `mend` 0,5.
4. `blow` (soufflage) ne saute pas quand `crushed` passe à 1 ; `talk` = 2,2 foyers/s ; `pinch` 0 → 1 = le pli sous le pied du meuble (signal).
5. Banc (`fibre.js`) : `named` 5 allume le cœur ; `assemble` 0 → 3 ; la cliveuse disparaît dès que la soudure commence ; l'ONT est posé sur le banc (y local −14). Le brouillard du banc est borné (`Math.max(d, 400)`).
6. Usine : `burner`/`flame` suivent le chariot du tour ; `tank` = surface du liquide ; `claque` (pas `snap`) casse la fibre, éclair de deux images.
7. Première image : **hook1** (derrière ta box) retenue ; `POSE0 = VIEW.hook1` recalé (box ≈ 45 % de la largeur). Les impulsions y sont petites : c1 les fait courir franchement dès l'image 1. Miniature : `thumbDrop` (goutte orange, `heat` 1, `drop` 0,5).

## 8. Exigence de Merwan (15/11) — tout ce qui est dit est À L'IMAGE, et NOMMÉ

« Tout ce qui est dit doit être à l'image… si il y a plusieurs éléments à l'image, on doit décrire c'est quel détail : ça, c'est la prise, ça, c'est le truc… que ça se regarde tout seul et qu'on comprenne au premier coup d'œil. »

- **Chaque phrase a sa démonstration** : l'objet ou le geste dont parle la voix est à l'écran, grand, pendant qu'elle le dit. Une phrase sans image correspondante = un plan à ajouter, pas un plan « d'ambiance ».
- **Dès que deux éléments ou plus sont dans le cadre, chacun porte son nom** : une étiquette (callout de `createCallouts`, leader qui suit l'ancre 3D, `title` en deux à trois mots simples, `sub` facultatif pour un chiffre), posée au moment où la voix le nomme, ou dès la coupe si la voix n'a pas le temps. Mots de tous les jours : « Cœur (le verre qui guide) », « Gaine », « Prise de la box », « Préforme », « Four », « Bobine »… Le terme technique vient en `sub`, jamais seul.
- **Un vocabulaire nouveau = une étiquette** la première fois qu'il est dit, sur la pièce elle-même.
- **Lisible au premier coup d'œil** : trois étiquettes à la fois au plus, jamais sur un mouvement rapide, jamais sur le sujet ; elles restent assez longtemps pour être lues (≥ 1,5 s) et partent à la coupe suivante. Rien dans les zones interdites du 16:9 (titre YouTube en haut, barre de lecture en bas).
- **Un spectateur qui n'a jamais vu de fibre doit comprendre sans le son** : sur chaque planche de relecture, une vignette où l'on ne sait pas ce qu'on regarde est un défaut à retoucher.
