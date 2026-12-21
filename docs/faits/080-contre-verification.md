# 080 — Contre-vérification

**Verdict : 0 phrase fausse, 1 retouche de précision recommandée (comment).** 1 requête web utilisée (brevet US4032180, relu).

## Points demandés

- **« mille tours par minute »** : ordre de grandeur correct (EngineerFix ≈ 1 000 ou plus ; beaucoup de machines font 1 200-1 400). Tient, pas de « exactement ».
- **« Même finie… peut la bloquer encore deux minutes »** : Samsung FR 2-3 min, Electrolux 1-4, Whitegoods/EngineerFix ≈ 2. « Peut » + « deux » = ordre de grandeur honnête. Tient.
- **« Et débranchée ? Pareil : le métal est encore chaud »** : vrai pour le verrou CTP + bilame (le brevet vise justement la coupure de courant : « si le courant tombe, le circuit est coupé avant que la porte puisse s'ouvrir » ; Electrolux : 1 à 4 min de refroidissement après coupure). Faux pour un verrou à solénoïde : « Pareil » seul peut s'entendre comme « toutes les machines ». Précision recommandée (voir plus bas).
- **Climax** : tient. Le courant du verrou est bien maintenu pendant tout le cycle, à demi-puissance via une diode (« limiting its power to half for the entire duration of the operation »), puis coupé à la fin : la lame refroidit, le cliquet se relève, le coulisseau est libre. Le brevet calcule le délai sur le temps d'arrêt du tambour à vitesse maximale : « ne surveille pas ton tambour » est exact (c'est un délai calé, pas une mesure). « Dans beaucoup de machines » est dit au beat `eclate`, et « Ce verrou » (et non « ta machine ») dans la chute : suffisant.
- **Sens de la courbure / ce qui bloque le crochet** : le brevet ne dit pas dans quel sens la lame se courbe. Le film dit seulement « la lame se courbe » : bon, il ne faut pas que l'image ou la voix précise un sens sourcé. Chaîne réelle : lame chaude → fourchette → cliquet qui descend dans une fente du coulisseau → coulisseau immobile → crochet retenu. Le film dit « une pièce bloque le crochet » : exact, simplifié. L'image peut montrer cliquet + coulisseau ; elle ne doit pas faire dire « la lame pousse le crochet ».

## Phrase par phrase

- accroche « Ta machine essore. Ton enfant tire la porte. Derrière : mille tours par minute. » : tient (scène reconstituée, rien n'affirme un accident réel).
- promesse « Même finie, ta machine peut la bloquer encore deux minutes. Et débranchée… elle s'ouvre ? » : tient.
- scene « La porte tremble. Ton enfant tire plus fort. Ce qui l'arrête ? Un verrou. » : tient.
- ouvre : signature, pas vérifiée.
- eclate « Dans beaucoup de machines, une pièce bloque le crochet de ta porte. Une résistance chauffe… le cœur : le bilame. » : tient (la résistance chauffe le bilame ; le « cœur » est le bilame, c'est le minuteur).
- principe « Deux métaux collés. À chaud, l'un s'allonge plus : la lame se courbe. Refroidie, elle se redresse. Environ deux minutes. » : tient.
- repos « Le courant la garde chaude. À la fin, ton tambour doit s'arrêter avant qu'elle refroidisse. » : tient (brevet).
- seuil « Si tu veux voir qui gagne… abonne-toi, on y arrive. » : tient.
- zero « Zéro. Courant coupé. Le tambour tourne encore. » : tient (le tambour continue sur son élan, brevet).
- reponse « La lame refroidit. La porte tient. Le tambour ralentit… s'arrête. Elle se redresse. Clac : libre. » : tient.
- chute « Ce verrou ne surveille pas ton tambour. Il refroidit, assez lentement pour le laisser s'arrêter. » : tient.
- comment « Et débranchée ? Pareil : le métal est encore chaud. En commentaire : la tienne s'ouvre tout de suite… ou elle te fait attendre ? » : tient pour ce verrou ; précision recommandée.
- like « Like : pour celui qui tire dessus. » : tient.
- abo « Prochain dossier : À FAIRE. » : non vérifié (annonce).
- boucle : tient.
- Légendes et épinglé : tiennent (brevet TI, priorité 1973, publié 1977 ; « de ce type » correct ; Instagram « deux à trois minutes » = Samsung ; YouTube « de une à cinq » couvre Whitegoods 1 à Samsung BE 5).

## Remplacement proposé (recommandé, pas obligatoire)

- comment : « Et débranchée ? Pareil : le métal est encore chaud. » → « Et débranchée ? Avec ce verrou, pareil : le métal est encore chaud. » (+3 mots : 181 au total, sous 185)

## Reste ouvert

- Les 2 minutes sont un ordre de grandeur ; la durée réelle va de 1 à 5 minutes selon les modèles.
- Le sens de la courbure n'est dans aucune source lue.
- Le bilame est chauffé par une résistance : le brevet ne dit pas si c'est une CTP ; l'appellation CTP vient d'Electrolux/LG (cohérent avec la légende YouTube).
- Les deux alertes `npm run script` : « À FAIRE » en capitales dans `abo` (annonce, à remplir).
