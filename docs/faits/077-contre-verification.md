# 077 — Contre-vérification (13/12/2026, script réécrit)

## Verdict
4 phrases à corriger sur 15 beats (promesse, comment, reponse, accroche en nuance) + 2 textes de légende (TikTok, Instagram). Aucune fausseté franche : un singulier qui promet un signe alors que la réponse en donne trois, un « c'est » trop catégorique, un verbe qui ne dit que la moitié de la force. Le reste tient. Film : ≈ 200 mots, inchangé après corrections. 3 requêtes web (sur 30).

## Points demandés
1. **Sifflement = mode rafales (burst) : tient, formulation à nuancer.** À faible charge le contrôleur passe en burst pour réduire la consommation ; le bruit apparaît quand la cadence des paquets (marche + pause) tombe dans l'audible, et il est pire près de la résonance mécanique du transformateur (ferrite : souvent 8 à 15 kHz) — AN4148 [P], brevets US 8698477, 8274801, 9742265 (lus par recherche) [S]. Mais le même brevet cite d'autres causes (condensateur céramique piézoélectrique, résonance), et un chargeur peut aussi siffler en charge. « C'est son mode économie » est donc vrai pour le cas décrit (presque plein, ou seul dans la prise), pas pour tout sifflement : « souvent » est la forme juste. Le mot « économie » est du langage courant pour « burst / veille » : acceptable.
2. **Chaleur, odeur, crépitement : [S] seulement, et le singulier ne tient pas.** Aucune norme ni note constructeur. Concordent : Anker FR, Meilleure-Innovation, pompiers britanniques cités par Electrical Safety First (odeur de brûlé, étincelles, surchauffe, traces de brûlure = on arrête) ; « tiède, confortable = normal, inconfortablement chaud = à vérifier » ; aucun seuil officiel en °C (le 60 °C vu en ligne vient d'un site commercial : ne pas le dire). La promesse dit « UN signe » et la réponse en donne trois : à corriger. Les sources donnent aussi d'abord le geste du débrancher, la main vient après : voir « reste ouvert ».
3. **« Tu penses au feu » : tient.** C'est la crainte prêtée au spectateur, au présent, et la phrase suivante la nie (« Ce sifflement ? C'est son mode économie »). Rien dans la voix ne lie sifflement et feu. À l'image, la lueur orange doit rester dans la tête du spectateur (bulle de pensée, vignette, fondu court) et s'éteindre à « mode économie » ; elle ne doit jamais s'allumer sur le chargeur lui-même ni revenir pendant le burst. « Mais un autre signe » (promesse) laissait entendre que le sifflement est lui aussi un signe d'alerte : corrigé en « un signe, lui ».
4. **Vocabulaire.**
   - « Transistor » : tient (MOSFET ou GaN HEMT sont des transistors) ; « le cœur : le contrôleur » tient (circuit de commande du découpage).
   - « Le secteur est redressé » : tient (pont de diodes, puis condensateur de filtrage). Le « le » du « le découpe » reprend le courant redressé, pas la sinusoïde : acceptable à l'oreille, un électricien le lira juste.
   - « Des dizaines de milliers de fois par seconde » : plancher honnête (≈ 20 à 160 kHz et plus selon TI, Infineon).
   - « Ton oreille s'arrête vers vingt mille vibrations par seconde » : tient (Purves, NCBI NBK10924 : 20 kHz, souvent 15-17 kHz chez l'adulte) ; « vers » est le bon mot. « Lui découpe plus vite : silence » : vrai à fréquence constante au-dessus de 20 kHz [P].
   - « S'accentue en fin de charge » : [S] (Meilleure-Innovation : « sifflent davantage à l'approche de la fin de la charge »). Cohérent avec le burst (charge qui baisse). Ne signifie pas « plus aigu » : le mot « s'accentue » est le bon, ne jamais « monte ».
   - « Un dixième de watt » : 0,10 W max, AC-DC ≤ 49 W, depuis le 01/04/2020 (UE 2019/1782 [P]) ; « ne lui laisse qu'un » est un plafond, juste.

## Phrase par phrase
- accroche « Ton chargeur siffle. À côté de ton lit. Tu penses au feu. » : tient.
- accroche « Ce sifflement ? C'est son mode économie. » : à corriger (nuance, léger) : catégorique, et d'autres causes existent.
- promesse « Mais un autre signe doit te le faire débrancher. Lequel ? » : à corriger : « autre » fait du sifflement un signe d'alerte ; « un » contre trois signes.
- scene « Ton téléphone est presque plein... mais le sifflement s'accentue. Tu tends l'oreille : le chargeur. » : tient.
- ouvre : tient.
- eclate : tient.
- principe : tient.
- repos « Mais plus ta batterie se remplit, moins il donne. » : tient (le courant décroît en fin de charge).
- zero : tient. « Zéro. Batterie pleine. » est le courant demandé, la limite légale vise le chargeur seul : la phrase dit « seul dans la prise ».
- reponse « Les bobines se tirent. » : à corriger (léger) : AN4148 parle d'attraction et de répulsion ; « se tirent » n'en dit que la moitié. Reste « Le noyau vibre » : tient.
- chute : tient (simplification : le sifflement vient du rythme des pauses qui tombe dans l'audible).
- comment « La chaleur. Pose la main : tiède, normal ; trop chaud, odeur, crépitement : débranche-le. » : à corriger : la réponse annoncée est « un signe » mais en liste trois ; odeur et crépitement ne sont pas de la chaleur.
- comment « seul dans la prise, le tien siffle... ou rien ? » : tient.
- like, abo (essuie-glaces : « parfois », « personne n'a touché » : tient, dossier 078), boucle : tiennent.

## Phrases de remplacement
- accroche : « Ce sifflement ? C'est souvent son mode économie. » (+1 mot ; si l'accroche doit rester à 26-32 mots, alternative : « Ce sifflement ? Son mode économie, souvent. »)
- promesse (text) : « Mais un signe, lui, doit te le faire débrancher. Lequel ? » (vo identique, balises inchangées)
- reponse : « Alors il change de rythme. Un paquet. Une pause. Un paquet. Cette cadence, tu l'entends. Les bobines tirent, poussent. Le noyau vibre. »
- comment (text) : « La chaleur. Pose la main : tiède, normal ; trop chaud, débranche-le. Odeur, crépitement : pareil. En commentaire : seul dans la prise, le tien siffle… ou rien ? » (vo : mêmes balises, `[short pause]` après « La chaleur. » et avant « En commentaire »)
- post.caption : « Chargeur qui siffle, le « coil whine » : ce sifflement aigu, la nuit, près de ton lit, quand ton téléphone est presque plein. Tu penses au feu ? Ce bruit-là est souvent le mode économie du chargeur, pas une panne. Un signe, lui, doit te le faire débrancher. Toi, ton chargeur seul dans la prise : il siffle… ou rien ? »
- post.instagram.caption, première ligne : « Ton chargeur siffle, près de ton lit. Tu penses au feu. Ce sifflement, c'est souvent son mode économie : il ne fait presque rien. » ; avant-dernière phrase du paragraphe : « Le signe qui doit te le faire débrancher, ce n'est pas le bruit : c'est la chaleur. Une odeur ou un crépitement, pareil. »
- sources (episode.json) : ajouter « sifflement : souvent le burst, parfois d'autres causes (condensateur, résonance) — brevets US, AN4148 [S/P] » et « seuil de chaleur : aucun chiffre officiel, jamais dit ».

## Reste ouvert
- Aucune source primaire sur chaleur / odeur / crépitement : tout est [S].
- « Pose la main » sur un chargeur qui crépite ou à boîtier fissuré : un électricien dira de débrancher avant de toucher. Le film dit « tiède, normal » d'abord, mais l'image doit montrer une main sur un chargeur intact, jamais abîmé. Option : « Effleure-le du dos de la main » (même longueur), à décider.
- « Fin de charge » : aucune note constructeur lue, seulement des sites tiers [S].
- Vérifier sur TikTok qu'aucun film francophone n'explique déjà le sifflement des chargeurs.
- Image : la phrase la plus dure pour la 3D est « Un paquet. Une pause. Un paquet. » (rafales visibles + noyau qui vibre) ; l'image ne doit pas laisser croire que la vibration abîme le chargeur (amplitude de quelques micromètres, exagérée).
