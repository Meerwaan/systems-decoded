# 078 — Contre-vérification (essuie-glace automatique)

**Verdict : 2 phrases à corriger (reponse, zero), le reste tient.** Requêtes : 3 recherches + 3 lectures (dont Volvo, encore en 403) = 6 sur 12.

## Points demandés
1. **« d'après les manuels » (comment) : tient.** Sources lisibles trouvées, en plus de Polestar et Kia déjà lus :
   - Nissan Juke Hybrid 2025 (nissan.ie, lu) : « Be sure to turn off the rain-sensing auto wiper system when the car is in the car wash » ; le levier laissé sur AUTO peut déclencher les balais sans raison.
   - Hyundai (ownersmanual.hyundai.com, lu) : « When washing the vehicle, set the wiper switch in the OFF position to stop the auto wiper operation. »
   - Kia (lu, voir dossier de faits) : OFF au lavage, sinon les balais peuvent fonctionner et être endommagés.
   - Ford (support, résultat de recherche) : couper le système avant un lavage automatique.
   - Volvo : toujours 403 ; seuls les extraits de recherche disent « can start and be damaged ». Ne pas citer Volvo ni Tesla dans la voix. Le pluriel « les manuels » est sourcé par Polestar, Nissan, Hyundai, Kia.
   - Nuance : Nissan écrit que laisser AUTO « ne nuit pas au capteur » : le risque est le déclenchement, pas une casse garantie.
2. **« droit dans la brosse » : à corriger.** Aucune source ne dit que le balai heurte la brosse. Polestar dit seulement « activés et endommagés ». Voir la correction.
3. **Faisceau à 45°, réflexion totale, goutte, photodiode, boîtier derrière le rétroviseur : tient.** 45° est l'angle « de préférence » du brevet US5414257 (30 à 60°) et celui de Wikipedia ; angle critique verre/air ≈ 42° (arcsin 1/1,5), verre/eau ≈ 62°. Hella : « moins de lumière revient à la photodiode ». Le boîtier derrière le rétroviseur est le montage courant. Tesla n'en a pas : la voix dit « ton », pas « toutes ».
4. **Chute : tient.** « Il voit ton verre perdre sa lumière » est la logique Hella (il ne mesure pas la quantité de pluie). « Un lavage, c'est un orage » est une image, pas un chiffre.

## Phrase par phrase
- accroche « Tes essuie-glaces démarrent en plein lavage. Personne n'a touché. » : tient (manuels : déclenchement possible en lavage automatique). Elle dit « peuvent », pas « toujours » : ne pas durcir.
- promesse « Une lumière invisible, dans ton pare-brise, les a lancés. Mais la brosse arrive : qui va les arrêter ? » : tient (infrarouge invisible, brevet US6084519).
- scene « La brosse roule vers ton capot. Tes balais montent vers elle… mais l'ordre vient de derrière ton rétroviseur. » : tient. Image : les balais balaient le pare-brise, ils ne touchent pas la brosse.
- ouvre : tient.
- eclate « Le capteur de pluie : des diodes tirent de l'infrarouge, une colle optique le fait entrer dans ton verre. Il ricoche dehors… et revient au cœur : une photodiode. » : tient (Hella, brevets ; « colle optique » = adhésif/silicone du brevet).
- principe « À quarante-cinq degrés, la lumière est trop penchée pour sortir du verre sec : c'est la réflexion totale. Une goutte lui ouvre une sortie. » : tient.
- repos « Moins de lumière ? Le calculateur lance les balais. Sauf que là, tout ruisselle. » : tient.
- **zero « Zéro. Les jets noient ton verre : la lumière fuit partout. » : à corriger.** « Zéro » dit que la photodiode ne reçoit plus rien ; aucune source ne le dit, et un capteur voit « moins », pas « rien ».
- **reponse « Le calculateur tranche. Les balais partent… droit dans la brosse. » : à corriger.** Elle laisse entendre une collision que rien ne montre.
- chute : tient. comment : tient (voir point 1). like : tient. abo : tient (le groupe de sécurité qui goutte et protège est dans le dossier 079). boucle : tient.

## Corrections
- zero : « Zéro. Les jets noient ton verre : la lumière fuit partout. » → « Presque rien. Les jets noient ton verre : la lumière fuit partout. » (le repère `tozero` et le chiffre géant éventuel « 0 » sont à revoir : l'image ne doit pas afficher un 0 absolu.)
- reponse : « Le calculateur tranche. Les balais partent… droit dans la brosse. » → « Le calculateur tranche. Les balais partent… sous la brosse. » (la brosse passe sur la voiture, c'est tout ce que la source garantit ; mot-choc `brosse` gardé.)

## Reste ouvert
- Unicité sur TikTok FR : non vérifiée à la main (déjà noté dans le dossier de faits).
- Volvo et Tesla restent non lus ; la voix ne les cite pas.
- « 45° » est la valeur préférée des brevets, pas celle de tous les capteurs : la voix reste sur un seul capteur type, acceptable.
