# 078 · acte2b.js — journal (agent acte, 15/12)

## Lu
recette-agents, recette-actes, regles-image, standard-064 (entiers) ; 078-actes-maj ; 078-actes (haut, chiffres géants, § acte2, § acte2b, § acte3) ; world.js ; plan.js (BEAM, GANTRY) ; capteur.js (le faisceau dans `update`) ; index.html (étiquettes) ; table des mots (gen/episode.data.js) ; direct.js (cut, path, punch, chip) ; journaux capteur, voiture, lavage, acte2. Pas relu 017/acte2.js : l'acte2 du 078 en a déjà la forme.

## Plan monté (24,76 → 36,56)
- **24,76 coupe sur le rebond** (`coupeLow`, az −89) — raccord sur le faisceau de la fin de l'acte 2. `BENCHED`, `coupe` 1, `wet` 0 et `flood` 0 (« verre sec »), `clock` −1,74. **Le faisceau est retiré** (`beam` 0,1) : « Pourquoi ? » sa tête remonte et touche le premier rebond SUR « 45 » (25,68, `beam` 0,228, `sine.out`) ; **chiffre géant 45 degrés** 25,53 → 28,70 ; l'arc (`angle`) se dessine sur « 45 ».
- « trop penchée pour sortir du verre sec » : la tête repart vers la face intérieure (`beam` 0,319) puis le 2ᵉ rebond sur « sec » (0,409) ; la caméra recule (d 6 → 8 → 11), l'arc s'efface.
- « c'est la réflexion totale » : la tête court tout le zigzag jusqu'à la photodiode, rallumée à 30,45 (`beam` 1) ; `chip-reflexion` 29,15 → 30,55 ; punch `totale` 29,80 ; la caméra finit sur tout le zigzag (d 13,5, az −91).
- « Une goutte lui ouvre une sortie » : poussée vers le rebond (d 6,6 → 6) ; `drop` 1 sur « goutte », `leak` 1 sur « ouvre », `seen` 1 → 0,75 ; punch `sortie` (relâché à 32,24).
- Tout le principe est UN `D.path` (7 clés, 24,76 → 32,30), rien d'immobile.
- **32,30 coupe** (souffle) sur le capteur et sa jauge (`VIEW.sensor`, `gauge` 1) : « Moins de lumière ? » la barre passe sous son cran (`seen` 0,6), le signal part dans le fil (`wire` 0 → 0,3).
- **33,28 coupe** (souffle) sur le calculateur (cowl en verre, d 64 : calculateur en bas, fil, moteur en haut à droite) : le fil arrive (0,3 → 1, raccord sur le signal), `ecu` 1 sur « calculateur », `motor` 1 sur « lance », la manivelle tourne (`wipe` 10,66 → 12 en 1,4 s, ≈ 1,04 s le cycle) ; `chip-calcul` ; punch `balais` (relâché avant la coupe).
- **34,84 coupe dehors**, `STAGED` : rasant le pare-brise depuis le montant gauche (`T(0,120,−80)`, d 160 → 142, az −79 → −72) : les balais finissent leur course et se garent (12 à 35,44), l'eau ruisselle (`flood` 0,5 → 0,9, `jets` 0,6 → 1), la brosse et l'arche arrivent ; **le chrono repart** en temps réel (−1,74 → −0,12 à 36,56).

## Choix
- Le faisceau rejoué plutôt que tenu à 1 : « trop penchée pour sortir » a sa démonstration (la tête qui touche la face et repart dedans), et « totale » rallume la photodiode.
- Dehors : `skim`, le toit, le capot ¾ sont pleins de lanières orange à `clock` −1,7 (la brosse à z −161, rayon 52) ; `front` cache le verre sous la brosse ; `profile` voilé. Le POV montre bien l'eau mais le rétroviseur entre dans l'en-tête et l'écran de bord fait une dalle noire au centre ; l'acte 3 ouvre dedans sur le même verre. → **rasant gauche** (vu à 35,7 s, d 150, az −75) : le verre mouillé en diagonale, les balais, la brosse, la veille du capteur.
- `wipe` : je ne le pose pas aux coupes (continuité de « Balayages ») ; 12 en valeur absolue (l'acte 1 rend 10,66 à 13,56).

## Images lues : 26
p1 8 (le minutage) · p2 8 (dehors : skim, front, profile, capot ; calculateur ; goutte) · p3 6 (toit ×3, POV, calculateur d 64) · p4 4 (calculateur, POV ×2, rasant).

## Un cran en dessous (franchement)
- **Dehors 34,84 → 36,56** : la pose rasante n'est vue qu'à 35,7 s (d 150, az −75) ; le trajet (d 160 → 142, az −79 → −72) ne l'est pas, et à 36,4 la brosse est plus près : à regarder sur le brouillon (34,9 et 36,45). Si la brosse remplit le cadre, garder d 150 et az −75 tenus.
- La coupe du verre (24,76 → 32,30) : une large bande pâle sur la baie grise ; se lit par le zigzag vert, pas « plein et peint » (rayons X voulus, deux phrases et demie).
- La jauge (32,30 → 33,28) : fond de lanières orange floues derrière le capteur ; 1 s.
- Le fil du calculateur est un gros tube néon (décor) ; lisible, un peu « néon ».
- La goutte à d 6,6 → 6 non revue (vue propre à d 6,3).

## À changer ailleurs
- `episodes/078-essuie-glace-auto/src/acte3.js` : à 36,56 ne pas redonner `wipe` sous 12 (balais garés sur 12 à 35,44) ; `clock` y vaut −0,12 avant la coupe (l'acte 3 pose 0).
- `docs/078-actes.md` § acte2b, dernière ligne : `VIEW.front` ou `skim` → « rasant depuis le montant gauche, `T(0, 120, −80)`, d 160 → 142, az −79 → −72, el 13 → 11, fov 44 ».

## Sons (pour le monteur-son ; rien d'écrit par moi)
- 24,76 coupe sur le rebond (souffle 24,16–24,88).
- 25,68 la tête touche le rebond, l'arc se dessine → souffle 26,44–26,68.
- 28,6 le 2ᵉ rebond (sur « sec ») → souffle 28,84–29,12.
- 29,3 → 30,45 la tête court le zigzag ; 30,45 la photodiode se rallume (souffle 30,52–30,68 : un « ting »).
- 30,78 la goutte se pose (sur « goutte » : le son `078-goutte` juste avant le mot ou dans 31,96–32,43).
- 32,30 coupe (souffle 31,96–32,43) ; 32,55–33,0 la jauge passe sous son cran.
- 33,28 coupe sur le calculateur (souffle 33,00–33,37) ; 33,44 il s'allume ; 34,0 le moteur démarre, la manivelle tourne jusqu'à 35,44 (bus `fx`).
- 34,84 coupe dehors ; 35,44 les balais se garent (souffle 35,24–35,44) ; jets et brosse qui montent jusqu'à 36,56 (`078-jets`, `078-brosse`, bus `fx`).

## Couverture
Proposée par l'acte 2 (son journal : repère `ordre`, pose de dehors el 35).

## Retouche du 15/12 (retoucheur)
- Coupe 24,76–32,3 pâle → `bay` 0,25, `spin` 0,35 sur la coupe 24,76 (même valeur que la sortie de l'acte 2). Même limite que l'acte 2 : le fond reste gris clair.
- Dehors rasant 34,84–36,56 pâle et flou → dedans, côté conducteur, en contre-jour (`OUT0` `T(−20,112,−200)`, d 150 → 142, az −15 → −10, fov 58) : brosse orange, verre perlé et ruisselant, les balais qui finissent leur course. → vérifié 35,0 · 36,45 (les rangées de points blancs de l'eau : plafonnées dans voiture.js).
