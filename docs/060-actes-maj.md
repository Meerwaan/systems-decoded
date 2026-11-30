# 060 · ce que les décors ont changé (à lire avec `docs/060-actes.md`, 27/11, 23 h 25)

1. **Image 0** : `POSE0` est maintenant **d 68, az −68** (36 % éclairé, résistance orange à gauche du contacteur). La poussée de l'accroche part de là : d 68 → ≈ 60, az −68 → −70 au plus ; **jamais vers −61** (la résistance passe derrière le contacteur). `FIRST` inchangé (`shell` 0,55, pas de fil de fer).
2. **`xray` du contacteur** (model.js) : jusqu'à 0,75 c'est un **écorché** (demi-coque proche ôtée, lointaine pleine) ; le verre et ses traits n'arrivent qu'entre 0,75 et 1. Au principe (`xray` 1) les deux coques sont de verre.
3. **Éclaté resserré à 33 cm** : `VIEW.exploded` d 118 ; `contacts`, `dry`, `brk` sont faites pour `explode` 1. Dans l'éclaté le contacteur ouvert ne fait que ≈ 60 px sur 270 (le Linky domine) : pour nommer ses pièces, couper sur `VIEW.contacts` / `VIEW.coil`.
4. **Manette** : la position se lit à l'inclinaison du levier (`VIEW.knob` neuf, de profil, az −68), pas aux crans. Halo recentré (x +6) : il ne touche plus la résistance.
5. **Couloir** : ligne 20 A neuve (elle descend à côté de la cuve et entre dans le capot par le côté) ; mur du fond de la salle de bain à z −140 ; rail du 016 raccourci à x −191. `VIEW.chain` neuf (petit, 4 % éclairé : un plan large bref). `VIEW.hookPlacard` reste faible (9 %) : ne pas s'en servir.
6. **Réseau** : `VIEW.rows`, `france`, `curve`, `siren` neufs (ligne rouge de la courbe à y ≈ 800). Les rangées restent le plan le plus faible (12–13 % éclairé) : plan court, le chiffre géant 4,3 le porte. Sous la courbe, la France en rasant est confuse : la garder dans l'ombre du cadre.
7. **Sirène** (`fin.js`) : `cycles` va jusqu'à 4 ; après « *trois* », tenir `cycles` 3 → 3,8 jusqu'à la coupe (les derniers anneaux s'éloignent, le plan ne fige pas).
8. **`habillage.js` n'est pas branché** (il dépend d'un ajout au kit non validé) : aucun acte ne compte dessus.
