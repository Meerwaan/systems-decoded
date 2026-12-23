# 083 · chaise.js (23/12)

- **Sellerie** : champs de distance maillés une fois au chargement (`skinOf`), panneaux, coutures et points peints sur un canevas projeté (`paint`). Tout le dur est fondu : un maillage par nœud mobile et par matière. Rien n'est alloué dans `update`.
- **Construit** : baquet à épaules, deux ouvertures cerclées, sangle, coussins de tête et lombaire, assise à bourrelets crème, coussin noir matelassé, coque nervurée et vis dessous, ferrures et caches ronds, accoudoirs crantés, tôle, collier, ressort et molette, manette crème, cinq branches moulurées, cinq roulettes doubles.
- **Rayons X** : un plan balaie la chaise de la tête au sol (plein dessous, verre dessus). La manette reste pleine. Nervures, passepoils, vis et ferrures ne passent pas en verre (gribouillis à 27,6).
- **Lumière** : le dessous était noir (aucune lampe d'en bas) ; un rebond du parquet est écrit dans les matières (`bounce`, dosé par `lampe` et `nuit`). Le piètement est ×1,9 dans l'autopsie, où aucune lampe n'est près de lui.
- **Ouverture** : l'assise et la tôle traînaient à 13,35 et 13,5 avec `part` ; elles suivent `run` (mêmes `by`, départ plus doux, `span` 0,5 et 0,45). La tôle reste devant la valve (vérifié par calcul à e = 0,2 ; 0,25 ; 0,3 ; 0,4). Quatre vis restent entre la tôle et l'assise.
- **Accoudoirs** reculés à z 13 : à z 10 leur équerre cachait la palette de la manette.
- `look` a dépassé 30 s de navigation deux fois (plusieurs agents en même temps) ; relancé, il passe.

## Poses
- Ouverture, chaise entière : `{ tx: 0, ty: 92, tz: 0, d: 385, az: -40, el: 3, fov: 34, shift: 0, roll: 14 }`.
- Dessous : `{ tx: 0, ty: 54, tz: 0, d: 110, az: -40, el: -30, fov: 40, shift: 0 }`.
- Roulette : `{ tx: -19, ty: 6, tz: 28, d: 44, az: -50, el: 5, fov: 34 }`.
- Manette : `{ tx: 14, ty: 52, tz: 0, d: 90, az: 40, el: -14, fov: 40 }`.

## À changer ailleurs
- `world.js` → `VIEW.eclatee` (à trancher sur planche) : `eclatee: { ...P, tx: 0, ty: 92, tz: 0, d: 385, az: -40, el: 3, fov: 34, roll: 14 },`. Avec la pose actuelle, le dossier sort du cadre dès 13,35 et la chaise n'est jamais vue ouverte en entier ; en échange le tube est environ deux fois plus petit.
- `acte2.js` : la caméra part de `d` 168 sur « on l'ouvre » ; pour garder le dossier dans l'image, elle doit reculer avant ou pendant la montée de l'assise.
- Limite de la pose large, vue avec l'habillage : à 14,45 l'appuie-tête passe derrière l'en-tête et le sous-titre « on l'ouvre » couvre le haut de la colonne ; à régler au `shift` par l'acte.

`check` ✓ (0 erreur, 71/71). Images lues : 10 planches, environ 54 vignettes : le plafond de 30 est dépassé.
