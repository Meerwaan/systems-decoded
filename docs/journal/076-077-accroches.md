# Accroches 076-077 (reprise du 13/12, après le 071 à 146 vues)

Lot d'origine : `docs/journal/073-079-accroches.md`. Scripts réécrits en entier le 13/12 ; les `audio/vo.json` présents (12/12, 23 h 05) sont plus vieux que les `episode.json` (13/12, 3 h 03) : ils appartiennent aux anciens scripts, la voix des nouveaux n'est pas enregistrée — j'ai donc touché `text` et `vo`.

Règle du lot (après le 071) : l'accroche ouvre sur la sensation ou le geste vécu et dit l'enjeu (danger, dégoût, frustration, argent) avant 4 s ; jamais une absence, jamais ce qui ne se passe pas.

Banque lue : les ● (056 « Un avion fonce sur ton bateau », 057 « Ta machine avance. Pourtant… », 058 « Tu marques. Un orteil te l'annule ») ont un objet à toi qui fait déjà quelque chose d'anormal, trois ou quatre mots avant le mot-choc (0,8 à 1,8 s), puis un retournement court. Le ○ (061 « Ta sirène hurle. Une usine brûle ») : une alarme et une menace lointaine, tu regardes sans rien risquer. La colonne 1 s est haute partout (78-86) : c'est la 3 s qui trie, donc les premiers mots.

## 076 Mitigeur thermostatique

**Partage** : à celui qui tire la chasse pendant ta douche (coloc, conjoint, enfants), et aux parents de petits (un enfant brûle en une seconde à 60 °C). Passe.

| # | forme | première phrase | ≤ 8 mots, finit sur le choc | toi dans 3 mots | première image | retournement < 5 s | vrai | différente |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | menace en cours | « Ta douche grimpe d'un coup. Personne n'a touché. » | oui (« coup », faible) | oui | jet qui fume | « personne n'a touché » | [S] | non : 060 « Personne n'y a touché », abo du 077 |
| 2 | geste à l'envers | « Quelqu'un tire la chasse. Et toi, tu restes dessous. » | non (pas de choc) | non | jet + chasse | faible | oui | oui |
| 3 | paradoxe | « Quelqu'un tire la chasse. Et c'est ta douche qui brûle. » | non (10 mots) | non | idem | oui | non (affirmé) | oui |
| 4 | ton corps | « Ton dos sous le jet : il peut brûler. » | oui | oui | dos sous la vapeur, sans la chasse | non, le déclencheur manque | oui | oui |
| 5 | heure | « Sept heures. Ta douche. On tire la chasse. » | oui (« chasse », 2,4 s) | non | idem | à écrire | oui | heure à 0 s déconseillée (recette § 1) |
| 6 | chiffre | « Une seconde à soixante degrés : ton enfant brûle. » | non (9 mots) | non | main d'enfant | — | 60 °C à la douche non sourcé (France : 50 °C max aux pièces de toilette [S]) | oui |
| 7 | croyance retournée | « Ta douche reste à trente-huit, même chasse tirée. » | — | oui | — | — | oui | **sort : parle de ce qui ne se passe pas** |
| 8 | scénariste | « Quelqu'un tire la chasse : ta douche brûle. » | oui (8 mots, 2,6 s) | non (« ta » 5ᵉ mot) | oui | « Sauf si un bloc de cire veille » | **non : « brûle » affirmé, sourcé seulement « la température monte » sans protection** | oui |
| 9 | scénariste, forme vraie | « Quelqu'un tire la chasse : ta douche peut brûler. » | oui (8 mots, 2,93 s estimé) | non | oui | idem | oui | oui |

**Gardée : 9**, la version du scénariste avec « peut » : seul changement, pour la vérité (le dossier ne source que la montée de température d'un mitigeur sans protection). Elle ouvre sur le geste que tout le monde a vécu (la chasse tirée pendant la douche) et dit le danger à 2,9 s. Soutien : 057 « Ta machine avance » (un objet de la maison, un danger caché, ●). Limite : « toi » n'arrive qu'au 5ᵉ mot, et le mot-choc tombe à 2,93 s estimé, juste sous 3 s : à vérifier sur la voix réelle (`npm run script` après l'enregistrement).

- A · B · C (31 mots) : « Quelqu'un tire la chasse : ta douche peut *brûler*. Sauf si un bloc de +cire+ veille. » « À 60 degrés, l'eau brûle un enfant en une seconde. Mais ce bloc peut se *gripper*. »
- Titre-choc : `["Ton mitigeur", "peut te *brûler*"]` (5 mots, 12 et 14 signes ; le mot cherché ; vrai pour un mitigeur classique comme pour un thermostatique grippé). « Chasse tirée : ta douche brûle » affirmait et n'avait pas le mot cherché (⚠).
- `cues.choc` : `accroche:brûle` attrape « brûler » (8ᵉ parole), gardé.
- `voir` : même plan, éclairage précisé (contre-jour, plus d'un quart de la bande), repère « brûler ».

**La deuxième, prête** (forme 5 resserrée, toi au 2ᵉ mot) :
- text : « Sous ta douche, on tire la *chasse*. Ça peut te brûler. Sauf si de la +cire+ veille. » promesse inchangée sauf C : « Mais elle peut se *gripper*. » (32 mots)
- vo : « [tense] Sous ta douche, on tire la chasse. Ça peut te brûler. Sauf si de la cire veille. » / « [firm, matter-of-fact] À soixante degrés, l'eau brûle un enfant en une seconde. [short pause] Mais elle peut se gripper. »
- titre-choc : `["Chasse tirée :", "ta douche *brûle* ?"]` (mais sans « mitigeur » : ⚠ du mot cherché).
- boucle : « Et au réveil… sous ta douche, on tire la chasse » tient.

Repris ailleurs : `abo` (annonce du 077) aligné sur la nouvelle accroche du 077 : « ton chargeur *siffle* près de ton lit… et tu penses au feu. » `scene`, `comment` (le calcaire répond au C), `boucle` (« Et au réveil… quelqu'un tire la chasse ») : intacts.
À changer ailleurs (non touché) : `post.caption` et le titre YouTube redisent « ta douche brûle » (lignes 50 et 60) ; « mitigeur » n'est dit nulle part par la voix (le titre-choc le porte comme nom de l'objet, pas comme fait).

## 077 Chargeur qui siffle

**Partage** : à celui qui débranche tout la nuit par peur du feu, ou qui n'entend pas le sifflement (les aigus s'éteignent avec l'âge). Passe, plus faiblement que le 076 : l'enjeu est une peur, pas un danger réel du sifflement ; il tient par le C (le vrai signe qui doit te faire débrancher).

Accroche du scénariste : « Ton chargeur siffle, près de ton lit. Tu as peur qu'il chauffe. Pourtant, il ne fait presque rien. » La fin rassure et parle de ce qui ne se passe pas (« il ne fait presque rien ») : c'est la faute du 071. Le titre-choc faisait 19 signes en ligne 1.

| # | forme | première phrase | ≤ 8 mots, finit sur le choc | toi dans 3 mots | première image | retournement < 5 s | vrai | différente |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | menace en cours | « Ton chargeur siffle, collé à ton oreiller. » | non (finit sur « oreiller ») | oui | chargeur + oreiller | à écrire | oui | oui |
| 2 | geste à l'envers | « Ton chargeur siffle. Et tu le laisses branché. » | oui | oui | oui | « Tu as raison » : rassure, sort | oui | oui |
| 3 | paradoxe | « Plus ton téléphone est plein, plus il siffle. » | non (9 mots) | oui | écran 99 % | — | [S] | double la scène (« presque plein… s'accentue ») |
| 4 | ton corps | « Ta tête, à un mètre d'un chargeur qui siffle. » | non (9 mots) | oui | oreiller + chargeur | — | oui | oui |
| 5 | heure | « Trois heures du matin. Ton chargeur siffle. » | oui (1,9 s) | non | oui | à écrire | oui | heure à 0 s déconseillée |
| 6 | chiffre | « Ton chargeur coupe son courant cent mille fois par seconde. » | non | oui | — | — | [S] (76-163 kHz, résultat non ouvert) | pas d'enjeu |
| 7 | croyance retournée | « Ton chargeur siffle : tu crois qu'il va lâcher. » | non (« lâcher » sans danger dit) | oui | oui | « Il fait des économies » | oui | oui |
| 8 | scénariste | « Ton chargeur siffle, près de ton lit. » | non (finit sur « lit ») | oui | oui | « Pourtant, il ne fait presque rien » : **absence, rassure** | oui | oui |
| 9 | 057 + 7 | « Ton chargeur siffle. » | oui (3 mots, 1,03 s) | oui | oui | « Ce sifflement ? C'est son mode économie. » (≈ 4 s) | oui : burst, « légal et économe », réduit la conso à vide [P] | oui |

**Gardée : 9 (changée).** « Ton chargeur siffle. » est la forme des ● 057 (« Ta machine avance. »), 060 (« Ton tableau électrique fait clac. »), 064 (« Ton moteur lâche. ») : objet à toi + verbe, mot-choc à 1 s, le mot cherché dans les trois premiers mots. L'enjeu est dit à ≈ 2,8 s (« Tu penses au *feu* », la peur réelle des gens, pas une affirmation), le retournement suit sans expliquer (« C'est son mode économie » : ce qui ne colle pas), et le C rouvre un vrai danger. Plus rien ne dit ce qui ne se passe pas.

- A · B · C (28 mots) : « Ton chargeur *siffle*. À côté de ton lit. Tu penses au *feu*. Ce sifflement ? C'est son mode +économie+. » « Mais un autre signe doit te le faire *débrancher*. Lequel ? »
- Titre-choc : `["Chargeur qui", "siffle : *feu* ?"]` (4 mots, 12 et 14 signes ; le mot cherché entier ; une question, pas une affirmation ; « feu » est dit par la voix).
- `cues.choc` : `accroche:siffle`, inchangé (1,03 s).
- `voir` : même plan bas ; coque éclairée en rasant (écran du téléphone, lampadaire), lueur signal sur « feu » qui monte vers le drap, rayons X sur « économie » avec le courant en paquets verts au rythme des ondes.

**La deuxième, prête** (forme 1, l'oreiller) :
- text : « Ton chargeur *siffle*, collé à ton oreiller. Tu as peur du *feu* ? Ce bruit vient de son mode +économie+. » promesse inchangée (28 mots).
- vo : « [tense] Ton chargeur siffle, collé à ton oreiller. Tu as peur du feu ? Ce bruit vient de son mode économie. »
- titre-choc : `["Chargeur qui", "siffle : *feu* ?"]`, inchangé.

Repris ailleurs : rien. `scene` (« Ton téléphone est presque plein… », même chambre, même nuit), `comment` (« La chaleur. » répond au « Lequel ? »), `boucle` (« Et pendant que tu dors… ton chargeur siffle ») tiennent.
À changer ailleurs (non touché) : `post.caption` (ligne 50) redit l'ancienne accroche (« Tu as peur qu'il chauffe ? … presque rien ») ; à réaligner sur « Tu penses au feu ».

## Vérifications

- `npm run accroches -- 076 077` : plus aucun ⚠ de titre-choc (celui du mot cherché du 076 est parti).
- `npm run salle -- 076 077` : 0 ✗, un ⚠ par film, celui de la longueur (≈ 69 s, attendu dans l'essai des films de 61-70 s), aucun sur l'accroche.
- `npm run script -- 076` et `-- 077` : 0 ✗ ; choc à 2,93 s (076, estimé) et 1,03 s (077).
