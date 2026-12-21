# 080 · enfant.js — journal (décor, 21/12)

## Ce qui est fait
- Un squelette de 23 os (matrices écrites à la main) et des peaux continues déformées par la carte graphique (`SkinnedMesh`) : marinière, pantalon de jersey, tête et cou, mains (4 doigts + pouce), chaussettes. Chaque peau est la surface d'UN champ de distance (unions douces, plis, ourlets, bords-côtes), tirée une fois au chargement (`polygonise`, surface nets) dans une posture à mi-chemin accroupi / debout. Ombres de creux cuites dans les couleurs. Coutures, rayures et grain du tissu dans le shader.
- Cheveux : calotte + 1 700 mèches qui partent de l'épi du sommet ; rigides avec la tête, ne reçoivent pas d'ombre (l'ombre d'une mèche sur la suivante faisait des trous noirs à la nuque).
- Bras et jambes en cinématique inverse ; le tronc recule seulement jusqu'où les bras le laissent : les mains ne quittent pas la poignée.
- Mouvements lents calés sur la durée du film : dernière image = première image. Le tremblement de la main recopie la formule de `door.position` de `buanderie.js` : si l'une change, changer l'autre.

## Les nombres
- `kid` ≤ 0,5 : invisible. `grip` 1 → 0 : ouvre les doigts (0 → 0,14 du trajet), recule la jambe gauche, se redresse, recule la droite, attend debout bras le long du corps (respire, se balance). Compter 0,9 à 1,3 s, `power1.inOut` ou `sine.inOut`.
- `pull` 0 : debout penché, mains sur la poignée ; 0,2 : pieds encore au sol (beat `comment`) ; 0,2 → 0,36 : le pied gauche monte contre la tôle, sous la porte ; 0,4 → 1 : tout son poids en arrière. À-coup toutes les ≈ 1,2 s, amplitude × `pull`.
- `tremble` : poignée, mains et épaules. `door` : la poignée tourne avec la porte (tant qu'il la tient).

## Écarts au brief, voulus
- Haut rayé (crème et ardoise) au lieu d'uni : il se détache du blanc de la machine et les rayures donnent le volume. Pour l'uni : `stripe * 0.0` dans `TOP_LOOK`.
- Un pied contre la machine dès `pull` 0,36 : l'effort se lit en silhouette.
- Attente à z 79 et non 93 (`KID.wait`) : à 93 il sortait du cadre de `VIEW.open`.

## Ce qui a raté
- 1er jet : doigts à travers la poignée ; cheveux brillants (casque) ; tissu lisse ; dos trop droit. 2e : cheveux en chaume ; pointe de pantalon à travers l'ourlet. 3e : trous noirs à la nuque ; pied en l'air à `pull` 0,2. Corrigés.

## Poses qui cadrent bien
- `POSE0` tel quel (éclairé 46–56 %), `VIEW.scene` tel quel.
- Profil, le plus fort pour l'effort : `{ tx: 22, ty: 38, tz: 56, d: 120, az: -60, el: 6, fov: 42 }`, `pull` 1 (« La porte tient »). La tête touche le bord droit : `tx` 27, `d` 135 conseillés (non tirés).
- De dos : `{ tx: 27, ty: 60, tz: 66, d: 95, az: -20, el: 4, fov: 42 }`.
- Il attend : `{ tx: 24, ty: 50, tz: 60, d: 215, az: -32, el: 5, fov: 42 }`, `grip` 0.

## Limites
- Pas d'yeux (voulu) : jamais la caméra devant lui ni de profil serré sur le visage.
- Un léger crénelage à la rencontre ourlet / cuisse gauche en très gros plan.
- Candidate D (à travers le verre) : une seule image tirée, mal cadrée, l'enfant presque caché ; non jugée.
- Le mouvement a été vu sur cinq instants d'un à-coup, pas en lecture. Le passage `grip` 1 → 0 sur deux instants (0,7 et 0,35).
- Planches comparées de mémoire au standard, pas posées à côté de `064-planche.jpg`.

## À changer ailleurs
- `world.js`, `VIEW.open` : `open: { ...P, ...T(24, 50, 60), d: 215, az: -32, el: 5, fov: 42 },` (l'enfant entier dans le cadre).
- `plan.js`, `KID.wait` (n'est plus lu par `enfant.js`, pour que le plan reste vrai) : `wait: { feet: [[29.5, 0, 77.5], [40.2, 0, 80.8]], hips: [35, 49.6, 79], chest: [35, 73, 79], head: [35, 96, 78] },`
- `buanderie.js` : à `POSE0`, tache très brillante entre la main et le genou (la lampe du tambour sur la main) ; à baisser si elle gêne.
