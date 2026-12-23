# 087 : refaire la première image et les deux premières secondes (à lancer le 23/12 à 8 h 57)

But : arrêter le pouce. Sur TikTok, l'accroche décide de tout. Aujourd'hui la première image est une belle photo d'objet : la fumée est mince, personne n'est là, le mouvement est à 2,9 (0 → 0,5 s).

**À montrer dès l'image 1, sans le son** : une vraie fumée épaisse qui sort de la tartine noire coincée, et quelqu'un qui approche un couteau. Le couteau est l'erreur, pas la solution : il n'entre jamais dans la fente, il ne touche ni le pain ni l'appareil, il est lu comme une menace (approche, tension), et « Stop. N'y mets rien » (10,25 s) garde tout son sens.

**La personne** : un vrai corps rattaché à la main (tête, buste ou épaule dans le cadre, au moins le bras jusqu'à l'épaule), jamais un bras seul, jamais une main « pâte à modeler » en gros plan. `src/personne.js` existe (robe de chambre, 172 cm) mais sa main n'est pas faite pour le gros plan. Si la main ne tient pas à 270 px ni en pleine résolution : montrer le couteau et la fumée autrement (reflet dans le chrome, silhouette entière en contre-jour derrière la fumée, ombre du couteau sur l'appareil).

**Mesures** : mouvement 0 → 0,5 s ≥ 3,8 au `qa`, par le sujet (fumée, couteau, tranche) et pas par la seule caméra ; sujet éclairé ≥ 25 % de sa bande, viser 37 % ; grille-pain reconnu en un tiers de seconde.

**Méthode**
1. Quatre premières images au moins, vraiment différentes (axe, place de la personne, place du couteau, fumée). Planche SANS texte à 270 px, l'image actuelle à côté. Choisir la plus forte, dire pourquoi.
2. Monter 0 → 2,8 s, puis regarder les deux premières secondes image par image (un pas de 0,1 s au plus).
3. La dernière image du film (boucle) = la nouvelle première image ; raccord de la plongée 61,2 → 63,47 s à revoir.
4. La coupe de la version courte à 2,77 s (→ 7,60 s, la personne près du tiroir) : la même personne, même tenue. Le plan de 7,6 s (« Tu cherches un couteau ») doit rester logique : si le couteau est déjà en main à l'image 1, adapter ce plan sans changer la voix (par exemple la personne tient déjà le couteau et hésite).

**Interdits** : voix, sons, texte, repères ; kit ; tout autre dossier ; crédits ; rendu (la conversation principale le lance). Sauvegarde : `.cache/087-rendu-1/` et l'étiquette git `sauvegarde-2026-12-23-avant-courtes`. On ne remplace l'ancienne accroche que si la nouvelle est nettement plus forte.
