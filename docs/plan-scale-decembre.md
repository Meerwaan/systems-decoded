# Plan « scale » de décembre : relancer les quatre comptes

Écrit le 26/11/2026 au soir, à la demande de Merwan : « j'ai l'impression que ça va jamais arriver les 10 000… je veux un vrai taf de scaling avec ce qui marche en ce moment… si les améliorations doivent toucher des vidéos qu'on a déjà faites, on va les refaire ». Chiffres : `metrics/exports/2026-11-26/releve.md` (TikTok, Instagram, YouTube) et `facebook.md` (même soir). Il prend la suite de `docs/plan-scale-novembre.md`.

## 1. Où on en est

| | Abonnés | 03/11 → 26/11 | Rythme actuel | Ce qui débloque l'argent |
| --- | --- | --- | --- | --- |
| TikTok | **2 600** | +200 | **+38 par semaine** | 10 000 (il en manque 7 400 : 3 ans à ce rythme) |
| Instagram | **42 429** | +1 636 | 32 à 64 par jour (305 le 29/10) | partenariats |
| Facebook | — | +3 121 en 28 j | 9,3 k vues par jour (−44 %) | aucun programme proposé pour l'instant |
| YouTube | **1 296** | +169 | ≈ 5 h qualifiées par jour | **645 h sur 4 000 : le 31/01 n'est plus atteignable** (il faudrait 51 h par jour) |

## 2. Ce que disent les chiffres

1. **Les quatre comptes baissent ensemble depuis début novembre** (TikTok −57 % en 7 jours, Instagram −76 % en 28 jours, Facebook −44 %). Ce n'est pas l'algorithme d'une plateforme : c'est ce qu'on publie.
2. **Le sujet décide, et on s'en est éloigné.** Même mois, même format, même voix : lave-vaisselle 90 k vues et 736 partages sur Instagram, 10 k sur TikTok ; torchère 7,5 k et 2 partages ; parachute 92 k, CERN 17 k ; tunnelier 556 vues sur TikTok. Ce qui marche partout : **toi, un objet que tu as ou un endroit où tu peux être, un danger, quelqu'un à qui l'envoyer** (ceinture, cocotte, ABS, TGV, bloc opératoire, voie de détresse, parachute, abri anti-feu, lave-vaisselle, Tchernobyl). Ce qui coule : la belle machine du bout du monde sans enjeu pour toi (CERN, tunnelier, fusée, char, GPS, brise-glace, torchère, carte sans contact, démolition). Médiane d'un court sur Instagram : 61 k du 030 au 040, **19 k du 041 au 055** ; sur TikTok : 9,7 k du 014 au 029, 5,5 k du 030 au 040, **732 du 041 au 055**.
3. **On ne partage plus et on n'enregistre plus.** Pour 1 000 vues TikTok : enregistrements 4 à 9 en octobre (ceinture, cocotte, bloc), 1 à 2 en novembre ; partages 2 à 4, puis 0 à 1. C'est sur ces deux gestes que TikTok et Instagram montrent un film à de nouvelles personnes.
4. **La première seconde.** Les films à plus de 10 k gardent en moyenne 84 % des gens à 1 s, 65 % à 3 s, 50 % à 10 s ; ceux sous 1 000 : 81 %, 56 %, 35 %. Et la phrase d'accroche s'écrit mot par mot : sans le son, pendant la première seconde on lit « TA… ». Toutes nos premières images se ressemblent (fil de fer sombre, en-tête DOSSIER) : un habitué reconnaît le compte et passe.
5. **Sur TikTok, la fin n'existe pas.** 1 à 3 % voient le film en entier ; le bloc like → abonnement → boucle perd 60 à 80 % de ceux qui restent ; un film de novembre rapporte 0 à 10 abonnés TikTok. L'« abonne-toi » de fin y est entendu par une poignée de personnes.
6. **L'heure.** 11 des 20 derniers TikTok sont sortis hors de 19 h-23 h (12 h 27, 1 h 32, 10 h 27, 17 h 45…). Médiane des vues : 2,1 k dans la fenêtre, 730 hors d'elle.
7. **Facebook paie le temps regardé**, et le Compte à rebours y est le format le plus fort (CR01 97 k spectateurs ; les CR tiennent 35 à 42 s en moyenne). Instagram aussi : CR01 125 k vues et 448 abonnements, le meilleur reel du mois.

## 3. Ce qui change, dès demain (sans crédit voix)

**Validé par Merwan le 26/11 au soir** (« Oui, on y va ») : le 057 sort le 27/11 avec le titre-choc, et TikTok reçoit `renders/057-machine-a-laver-tiktok.mp4`.

**a. Le titre-choc (fait sur le 057 et le 058).** La promesse entière, en deux lignes énormes, sur la toute première image ; il part quand l'accroche est dite. `episode.json → hookTitle`, `kit/lib/overlay.js · titleCard`. Il se lit à 270 px sans le son, il sert de vignette sur la grille, et il dit le mot que les gens cherchent (18,8 % des vues TikTok viennent déjà de la recherche). 057 : « 25 KG DE **BÉTON** / DANS TA MACHINE » ; 058 : « UN **ORTEIL** / ANNULE TON BUT ».

**b. La version TikTok (fait : `npm run coupe -- 057`).** Le même film, arrêté sur la question du commentaire, sans like, abonnement ni boucle : 057 ≈ 75 s au lieu de 89, 058 ≈ 83 au lieu de 96. Il reboucle sur le titre-choc pendant que la question est encore dans la tête. Instagram et Facebook gardent le film entier (ils récompensent le temps regardé, et c'est là que la fin est vue).

**c. Sortie à 20 h, toujours.** TikTok d'abord, puis Instagram et Facebook, puis Shorts. Plus rien hors de 19 h-23 h ; un film en retard prend le soir suivant.

**d. Instagram pousse TikTok.** 42 400 abonnés, 19 clics sur un lien en 28 jours : chaque soir à 20 h, une story « Dossier du soir », autocollant lien vers le TikTok (Merwan, une minute dans l'appli).

## 4. Pour les films suivants (059 → 069, voix faites, pas encore montés)

- **Chaque film a son titre-choc** : quatre à sept mots, le mot cherché dedans, un mot en signal, rien que la voix ne dise. Écrit par le scénariste dans `hookTitle`, vérifié sur la planche de la première image (rien d'autre dans la zone haute avant sa sortie).
- **Chaque rendu a sa version TikTok** (`npm run coupe` juste après `npm run render`).
- **La première image change de tête** : le sujet plein et éclairé, plus grand, la menace déjà en mouvement, au lieu du fil de fer sombre qui ressemble au film d'hier.
- **Le test du partage, avant d'écrire un sujet** : « je l'envoie à qui, et pourquoi ? ». Pas de réponse → le sujet sort, ou il se réécrit autour de toi. La liste en cours le passe presque entière : 057 machine à laver, 058 hors-jeu, 060 heures creuses (actualité de décembre), 061 sirène (essai du 1er mercredi, le 02/12), 062 appel 112, 063 distributeur, 065 antivol, 066 pneus hiver, 067 freinage d'urgence, 069 coup de bélier. Plus faibles : 059 canon à neige, 068 ravitaillement en vol (spectacle sans enjeu pour toi).
- **Les sujets « grandes machines » ne sortent plus seuls** : ils doivent te mettre dedans (« ta rue s'enfonce » ne suffit pas quand personne n'habite au-dessus d'un tunnelier).

## 5. Comment on juge, et quand

| Indicateur (TikTok, 3 jours après la sortie) | 041 → 055 | Cible 057 → 063 |
| --- | --- | --- |
| Médiane des vues | 732 | 3 000 |
| % encore là à 3 s | ≈ 58 | 65 |
| Enregistrements pour 1 000 vues | 1 à 2 | 4 |
| Abonnés gagnés par film | 0 à 10 | 30 |

Point le **03/12** avec le relevé TikTok (fiches vidéo, comme ce soir). Si la médiane des 057 → 063 reste sous 3 000 alors que la courbe à 3 s s'est relevée, la question n'est plus le film mais le compte TikTok lui-même (né d'une autre vie, médiane divisée par treize en six semaines) : on posera alors à Merwan la question d'un compte neuf.
