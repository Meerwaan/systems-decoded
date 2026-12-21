# La recette du script (courts)

Écrite le 2026-10-21, pour « scale TikTok » (Merwan : le contenu prend partout, sauf sur TikTok). À lire avant d'écrire un `episode.json`. La loi reste CLAUDE.md (« L'accroche, c'est 99 % du travail », « La structure d'un épisode », « Appels à l'action », « La voix ») ; ici, ce qu'on fait phrase par phrase, et ce que `npm run script` vérifie. Le diagnostic chiffré d'où elle sort : `docs/scale/1-script-voix.md`. Premier script écrit avec elle : le 026 (Soyouz MS-10).

## Ce que disent les chiffres (des pistes, pas des lois)

- **Le mot-choc avant 3 s.** Les trois films qui ont percé sur TikTok disent le mot qui fait peur ou qui retourne à 3,2 s au plus : 015 « plein (gaz) » 3,2 s · 009 « (ton) visage » 3,2 s · 010 « lame » 2,3 s, « (tu le) gardes » 3,2 s. Les huit autres films postés à partir du 8 octobre le disent entre 3,6 et 4,3 s et plafonnent à 16 k. Biais connu : les trois ont été postés entre 19 h et 23 h (007, posté à 2 h du matin : 2,8 k).
- **La première seconde est la première fuite** (TikTok l'écrit sur les deux courbes, 015 et 012). Dans les deux, l'accroche perd ≈ 20 points et la promesse encore ≈ 20 : c'est la décroissance normale, pareille sur le meilleur film et sur un film moyen.
- **Ce qui sépare le meilleur film : la scène (10 → 25 s).** 015 : −10 points dans la scène (1,3 par seconde), −17 de 10 à 24 s. 012 : −13 (1,8 par seconde), −23. La scène du 015 reste dans l'instant de l'accroche et ajoute une image et un enjeu par phrase ; celle du 012 saute à « toute une nuit » (une hypothèse, des litres par minute). Le 015 la dit vite (+4 % sur le débit médian du film), le 012 à +0 %, le 025 à −9 %.
- **Qui arrive à l'acte 3 reste** : l'acte 3 ne perd presque rien (0,2 point par seconde sur les deux courbes). L'effort se met avant.
- **Les commentaires** (TikTok, pour 1 000 vues) : « Sur ton tableau, tu lis 30 mA… ou rien ? » 3,5 ‰ · « tu sauterais au dernier moment ? » 2,0 · « il chauffe encore combien de temps ? » 1,7 · « pour ou contre ? » 1,1 — contre « tu le tentes ? » 0,03 · « ta pédale a déjà tremblé ? » 0,06 · « il a quel âge ? » 0,3 · « tu y vas ? » 0,7. Les premiers films avaient peu de vues : le taux baisse quand les vues montent. Mais le partage est net : une lecture à faire chez soi ou un camp à choisir fait écrire ; une expérience passée ou un « tu le ferais ? » sans enjeu, non. Et une question à laquelle le film répond lui-même (008) ne fait rien.

## 0. Avant d'écrire : qu'est-ce qui déraille à l'image 1 ? (depuis le 086)

L'étude du 22/12 (`docs/etude-2026-12-22.md`) : les 071 à 079 font 403 vues de médiane sur TikTok, la pire série du compte. Presque tous ouvrent sur **un objet posé qui marche bien** (la bouilloire s'éteint, le feu passe au vert, l'égout ne sent rien). Les 069 et 070, juste avant, ouvraient sur une chose qui casse le calme (« Ton mur cogne », « Ta charrue heurte un obus ») : 14 k et 19 k.

- **Écris `derape` avant l'accroche**, dans le beat `accroche` : une ligne, jamais affichée, qui dit **ce qui déraille à l'image 1, et chez qui**. « Le courant saute, son poêle reste en feu dans le noir » passe. « Quelqu'un dort devant son poêle » ne passe pas : rien n'arrive. Si tu ne sais pas l'écrire, c'est l'angle qui est à changer, pas les mots. `npm run script` le réclame.
- **L'objet du quotidien reste bon**, à condition qu'il se comporte mal : la machine avance, le mur cogne, la chaise descend toute seule. « Pourquoi ton objet marche si bien » se garde pour la chute.
- **Loin de toi, le spectacle ne suffit pas** : le Concorde en feu (53 % à 3 s), la fusée qui se déchire (52 %), la tour qui plie (52 %), le faisceau du CERN (53 %) sont en bas de la banque. Ce qui déraille touche ta main, ta maison, ta voiture, ou te met à la place de celui qui conduit.
- **Le repère** : sous 56 % à 3 s, aucun film sur 9 n'a passé 2 000 vues ; à 65 % et plus, 11 sur 18 ont passé 4 000 (53 films, `npm run accroches`).
- C'est une **piste solide, pas une loi** : elle vient de films déjà sortis, et quelques accroches calmes ont marché (012, 018, 050). Elle se juge sur les 080 à 086, écrits ou montrés avec un événement dès l'image 1.
- **Un lot s'arrête quand il coule** : si 3 des 4 derniers dossiers restent sous 1 000 vues après deux jours, `npm run releve`, `accroches` et `salle` affichent « ARRÊT DE LOT ». On n'enregistre plus de voix avant d'avoir dit ce que ces films ont en commun.

## 1. Les trois premières secondes, mot à mot

| Instant | Ce qui est dit | A marché | À ne pas faire |
| --- | --- | --- | --- |
| 0,2 → 1 s | deux ou trois mots : **ta / ton / tes + une chose que tu as (ou une partie de ton corps) + un verbe d'action au présent** — ou la menace elle-même | « Ta main glisse. » « Tes roues touchent… » « Un sanglier. » | une date, un lieu, une durée, une offre (« On t'offre un vol »), un calme (« L'IRM s'est tue »), un contexte (« Premier tour ») |
| ≤ 3 s | **le mot-choc** : ce qui fait peur ou ce qui contredit, en fin de phrase | « …tu mets *plein gaz*. » « …touche la *lame*. » | un « … » avant lui : la pause le pousse au-delà de 3 s |
| ≤ 5 s | **le retournement** : ce qui ne colle pas avec ce qu'on attend | « Tu le gardes. » « C'est voulu. » « …vient de partir. » | expliquer |
| ≤ 10 s | A · B · C remplis (CLAUDE.md) | | une présentation, un « Saviez-vous », un « Imagine » |

- Première phrase : huit mots au plus, elle finit sur le mot-choc. La première image le montre déjà (sans texte : les mots montent quand ils sont dits).
- Le mot-choc se déclare dans les repères : `"choc": "accroche:lame"`. `npm run script` dit à quelle seconde il tombe et prévient au-delà de 3 s (voix réelle) ou de la 8ᵉ parole (minutage estimé).

## 2. La promesse (4 → 10 s) : ne pas rassurer

- **B est un fait qu'on a du mal à croire, pas un soulagement.** « C'est voulu : un câble va t'arrêter, en cent mètres » (015) tient ; « il se coupe tout seul » (012) libère le spectateur : il a sa réponse, il part.
- **C est concrète** : deux menaces qu'on voit (« Sauf si tu le rates… ou s'il casse ») ou un mystère précis (« elle le doit… à un élan »). Jamais « une condition », « cette pièce ».
- A + B + C : 26 à 32 mots, finis avant 10 s.

## 3. La scène (10 → 25 s) : la cible n° 1

1. **Elle reste dans l'instant de l'accroche** : même lieu, même seconde. Pas de « Sans elle… », pas de « Laisse-le toute une nuit », pas de date ni de « Ce n'est pas un scénario » en tête, pas de statistique.
2. **Une phrase = une image de plus et un enjeu plus haut** (015 : la vitesse → le pont finit dans la mer → trois câbles → ta crosse doit en accrocher un).
3. **L'enjeu se voit** : la mer, le fossé, le vide — une chose que l'image peut montrer (vérifier que le décor l'a).
4. **Elle finit sur une tâche ou un dilemme pour le spectateur, et sur l'objet qu'on va ouvrir** : sa dernière image est ce que « Alors… on l'ouvre » ouvre.
5. **Elle se dit vite** : phrases de trois à huit mots, **une seule pause** (un `[short pause]` ou un « … »), jamais deux. Son débit ne descend pas sous la médiane du film (mesuré par `npm run voice`) : 015, une pause, +4 % ; 025, deux, −9 %.
6. **22 à 30 mots, 9 s au plus.** Les scènes des 018 à 025 en font 33 en médiane (11,6 s), jusqu'à 42 (15,5 s) : trop pour la zone qui coûte le plus.

## 4. Un fil ouvert toutes les 8 à 12 s

Chaque phrase ouvre une question ou en paie une en ouvrant la suivante. Le parcours type :

| ≈ s | Phrase | La question que le spectateur se pose |
| --- | --- | --- |
| 0-4 | accroche | Quoi ?! |
| 4-10 | promesse | Comment c'est possible ? Et cette condition (C) ? |
| 10-19 | scène | Il reste quoi pour te sauver ? |
| 19-21 | « Alors… on l'ouvre. » | Qu'y a-t-il dedans ? |
| 21-30 | éclaté | Qu'y a-t-il dedans ? (on suit la pièce qui agit, jusqu'au cœur) |
| 30-38 | principe | Pourquoi ça marche ? (la loi, montrée sur la pièce, et un chiffre qu'on retient) |
| 38-45 | repos | Et ça va marcher ? (la dernière phrase retend) |
| 44-48 | seuil (depuis le 080) : né de la phrase d'avant, « abonne-toi » au milieu, une relance au bout | Je vais voir le moment ? |
| 45-62 | zéro, réponse | À temps ? |
| 60-67 | chute | Alors c'est l'inverse de ce que je croyais ? |
| 67-80 | ce qui est dû + commentaire | La réponse au C… et toi ? |
| 80-98 | like, prochain dossier (sans redemander l'abonnement depuis le 080), boucle | Et le prochain ? (la boucle relance le film) |

**Les portes d'acte finissent sur une question** : la scène sur l'objet qu'on ouvre ; l'autopsie sur une phrase qui retend (de préférence avec les mots de l'accroche : « Et ta fusée lâche… pile dans cette fenêtre. ») ; la réponse sur la victoire, que la chute retourne ; la chute sur le retour du C. **L'éclaté suit un chemin** — la pièce qui agit, d'un bout à l'autre (015 : « Sur le pont… Dessous, il continue… et au bout… ») — il n'énumère pas (« Un capteur… Un capteur… Un capteur… »).

## 4 bis. L'autopsie apprend quelque chose (depuis le 03/11)

Merwan, sur le 035 (passage à niveau) : « la vidéo est très bien, mais on passe sur le sujet assez vite… détailler un peu plus pour en apprendre, que ce soit plus éducatif ». Le 035 nomme les pièces (mât, feu, demi-barrière, lisse) et dit l'ordre des événements, mais ne dit jamais **pourquoi** la lisse casse (où elle est fragile, quelle force il faut) : on sait quoi, pas comment.

- **Le spectateur repart avec une chose qu'il peut expliquer à quelqu'un.** Le test : à la fin du principe, peut-il répondre à « et pourquoi ça marche ? » en une phrase ? Sinon, le principe est à réécrire.
- **Le principe = la loi + le geste + un chiffre** : la physique en mots de tous les jours (« le métal chauffé se dilate », « la pression pousse sur la plus petite surface »), montrée sur la pièce même pendant que la voix la dit, et un ordre de grandeur qui frappe (« une barrière qui casse sous le poids d'une main »). Le chiffre est sourcé (`sources`) ou devient un ordre de grandeur.
- **Le vocabulaire du métier, expliqué une fois** : le mot juste (« la lisse », « le fusible mécanique ») suivi de ce qu'il veut dire. C'est ce que les électriciens et les techniciens partagent.
- **Vulgarisé pour tout le monde, irréprochable pour le pro** (Merwan, 14/12 : « on vulgarise pour toucher un max de monde, mais on doit être pro »). Le test, sur chaque phrase : un ado de 12 ans la comprend du premier coup, et un pro du métier n'y trouve rien à corriger. Donc : **trois mots du métier au plus par film**, chacun traduit dans la même phrase par une image du quotidien (« une photodiode, un œil qui compte la lumière ») ou par son étiquette à l'écran ; jamais deux mots du métier dans la même phrase ; une simplification oui, une approximation fausse non (le pro décroche et le dit en commentaire) ; pas de familier qui fait amateur (« genre », « truc », « machin ») — on tutoie, on ne bricole pas.
- **Pas de cours** : une seule loi par film, jamais deux. Pas de formule, pas d'unité à symbole à l'écran. Le principe reste au présent, à la 2ᵉ personne quand c'est possible.
- **Le dossier de faits le prépare** : la section « Le mécanisme ouvert » de `faits` donne déjà « pourquoi ça marche » en une phrase sourcée ; le scénariste n'a qu'à la dire.

## 5. La question du commentaire

- **Fermée, à deux camps, une réponse d'un mot** : une lecture à faire chez soi dont l'une des deux réponses fait peur (« tu lis 30 mA… ou rien ? », « d'avant… ou d'après ? »), ou un camp à choisir (« pour ou contre ? », « tu remontes… ou plus jamais ? »).
- **Jamais** « tu le tentes ? », « tu y vas ? », « il a déjà… ? », « tu as déjà… ? », « tu le savais ? » ; jamais une question à laquelle le film répond.
- Elle termine la légende, et l'épinglé la reprend (§ 9).
- **Depuis le 09/12 (`docs/plan-commentaires.md`)** : jamais « … ou pas ? » ni « … ou jamais ? » — le deuxième camp doit avoir quelque chose à écrire (« ou rien ? » qui inquiète, « ou ouvert ? », « ou juste avant ? »). Une habitude à avouer ou une lecture à faire ce soir, pas un souvenir (« quand ça finit de remplir, ça cogne ? » ne fait rien). **Si la scène a donné une chose à vérifier** (« cherche-le sur ton robinet », « regarde le rectangle »), la question l'encaisse. Les 45 questions des 025 à 069 avaient toutes la même forme « Toi… X ou Y ? » ; 031 (« tu obéis, ou tu hésites ? », 69 commentaires) et 004 (« 30 mA… ou rien ? ») restent les modèles.

## 6. Le budget de mots

**La règle depuis le 14/12 (Merwan : « 60 à 65 s max, comme ça on max la complétion ») : un seul film de 60 à 65 s, partout, soit 170 à 185 mots affichés** (mesuré sur 073-079 : ≈ 3 mots par seconde, 216 mots → 72 s). On resserre la scène, le repos et les phrases des CTA ; **l'éclaté ne se raccourcit pas et reste détaillé** (Merwan, 11/12 : c'est le cœur du film) ; on ne touche ni à l'accroche A · B · C, ni à « Alors… on l'ouvre. », ni au principe, ni à la chute, ni à l'ordre de la fin (chaque CTA garde sa phrase, plus courte). `npm run script` signale au-delà de 185 mots et au-delà de 65 s de voix.

**Où les gens partent, mesuré sur le 070 (obus, 18 k vues, TikTok Studio du 14/12)** : 100 % → 67 % à 3 s → 43 % à 10 s → 28 % à 25 s ; puis **l'autopsie tient** : 26 % à 30 s, 21 % à 50 s, 19 % à 60 s, 16 % à 70 s (on perd 10 points en 40 s : ce qui cultive retient) ; puis **la fin s'effondre** : 8 % à 80 s, 2 % à 90 s — la chute finit à 71 s, et le commentaire de 11 s qui suit perd la moitié de ceux qui restaient. D'où trois règles : tout se joue avant 10 s (accroche, première image, titre-choc) ; le principe et l'éclaté ne se coupent jamais ; **après la chute, 12 s au plus jusqu'à la dernière image** (réponse au C et question ≈ 5 s, like ≈ 2, abonnement ≈ 4, boucle ≈ 1). `npm run script` le signale.

Avant le 14/12 (films de 66 à 100 s, jusqu'au 079) : 265 à 280 mots, puis 175 à 216 sur les 073-079. Le principe garde sa place dans le budget de 60 à 65 s : on coupe la scène et le commentaire d'abord, **jamais le principe**.

| Phrase | Mots | Phrase | Mots |
| --- | --- | --- | --- |
| accroche (A) | 10-15 | zéro | 13-20 |
| promesse (B·C) | 13-18 | réponse (+ relâchement) | 22-32 |
| scène | 22-30 | chute | 17-23 |
| « Alors… on l'ouvre. » | 3 | ce qui est dû + commentaire | 25-35 |
| éclaté | 20-28 | like | 7-12 |
| repos | 20-28 | prochain dossier | 10-15 |
| seuil (depuis le 080) | 8-18 | | |
| principe | 18-32 | boucle | 4-6 (2 s au plus) |

## 7. La voix : la direction par défaut

La recette des 17 premiers films, confirmée : **le film d'une seule requête**, `eleven_v4_turbo`, stabilité 0,4, `--takes 1` ; **une balise de direction au plus par phrase, en tête de ligne, jamais au milieu** (`[short pause]` est un silence, pas une direction : il reste permis) ; jamais trois phrases de suite sur la même balise.

| Phrase | Balise | Si Merwan dit non à B |
| --- | --- | --- |
| accroche, scène, réponse | `[tense]` | — |
| promesse, zéro, chute | `[firm, matter-of-fact]` | — |
| « Alors… on l'ouvre. » | `[calm]` (`voAlt` : avec `[short pause]`, si la pause n'est pas jouée) | — |
| éclaté, principe, commentaire | `[conversational, curious]` | `[curious]` |
| repos, like | `[warm, conversational]` ; `[amused]` une fois par film au plus, sur un paradoxe mécanique de l'autopsie | `[curious]`, `[firm, matter-of-fact]` |
| seuil (« Si tu veux voir… abonne-toi, on y arrive. ») | `[conversational, curious]`, sans pause | — |
| prochain dossier | `[serious]` | — |
| boucle | `[calm]`, une virgule au bout du `vo` | — |

- **Le banc du 21/10 (025, scène → « on l'ouvre » → éclaté → repos, deux requêtes courtes, 228 crédits)** : la direction du long (B) relève l'autopsie (éclaté +1,4 dt contre −0,2 pour celle du film) mais **aplatit la menace** (`[serious]` sur la scène : −0,5 dt contre +1,8 pour `[tense]`, mêmes mots) — `[serious]` n'est donc pas `[tense]` ; et **« on l'ouvre » traîne dans les deux** (1,47 et 1,39 s, 8,9 et 9,4 l/s, −36 % de débit, au-delà du seuil de `npm run voice`), alors que la reprise que garde le film, enregistrée elle aussi en requête courte, tient 1,31 s, et que les prises entières des 021 à 025 le donnent entre 1,07 et 1,31 s. Une requête courte ne le garantit pas : la prise du film entier reste sa source, une reprise se juge à la mesure. D'où le tableau : la conversation pour l'autopsie et les appels à l'action, la menace et l'acte 3 comme avant. Le verdict de Merwan sur B tranche la colonne de droite (le modèle porte les deux : `vo` et `voAlt`).
- **Interdits sur un court** : `[urgent]`, `[dramatic]`, `[ominous]`, `[low, grave voice]`, `[relieved]`, `[nervous]`, `[slowly]`, un mot en MAJUSCULES, un « ! ».
- **`[amused]`** jamais sur la menace, une victime, la chute, un accident (« voix dragueuse », 019).
- Le relief de l'acte 3 vient de l'écriture : des points là où l'on mettrait des virgules, des phrases de trois à six mots.

## 8. La grille d'autocontrôle, phrase par phrase

Avant la voix, pour chaque phrase :

1. **Quelle question le spectateur se pose-t-il à cet instant ?** Si la réponse est « aucune », la phrase est à réécrire ou à retirer.
2. **Peut-elle sauter ?** Lue sans elle, l'histoire y perd-elle ? Sinon, elle saute.
3. **Qu'est-ce qu'on voit ?** Chaque phrase a sa démonstration à l'image (CLAUDE.md, « L'animation raconte aussi ») ; le décor doit l'avoir.
4. **Quel mot la porte ?** Il est à la fin de la phrase.
5. **Est-elle dans son budget de mots ?** (§ 6)
6. **Chaque fait est-il dans le dossier de faits, au bon niveau ?** Rien de la section « À ne pas dire ».

## 9. La légende TikTok

- **Première ligne : le mot que les gens cherchent**, avec son synonyme courant (« ESP, le contrôle de trajectoire : », « Soyouz : »), puis l'accroche prolongée sans la répéter et sans la chute.
- Elle finit par la question du commentaire. Cinq hashtags au plus, sans accents (`#fusee`), **tous de niche** : l'objet, son métier, ses passionnés (`#rafale`, `#plombier`, `#1418`). Plus jamais `#apprendresurtiktok` ni `#commentcamarche` (Merwan, 09/12 : « des dead trucs, pas nichés »), ni aucun hashtag fourre-tout.
- **La vidéo associée du Short** (`post.youtube.related` : "L04", et `post.youtube.relatedWhy` : une phrase) : seulement si un long prolonge vraiment le sujet — la raison se vérifie dans le script du long, et dit ce que le spectateur y trouvera de plus. Sinon, rien : jamais un lien « pour rien » (Merwan, 05/11). Le bureau l'affiche sur la carte YouTube ; les courts déjà faits sont dans `front/bureau.js` → `RELATED`.
- **L'épinglé** (150 caractères au plus) : **un fait vrai du dossier que le film ne dit pas** (dans `sources`), puis la question à deux camps, tutoyée. C'est la récompense de celui qui ouvre les commentaires, et ce qui lance le débat. Jamais « Réponds juste : … » (Merwan, 05/11 : sec, « il faut changer »), jamais la réponse du film, jamais un fait que la voix a déjà dit. 038 : « Son commandant a été relevé après l'enquête. Le sous-marin, lui, navigue depuis avec la proue d'un autre. Toi : la carte, ou ceux qui la lisent ? »

## Ce que vérifie `npm run script`

Après la table du minutage, `Écriture` (`scripts/lib/ecriture.mjs`) : le nombre de mots (film, accroche, scène), le mot-choc et sa seconde, une 2ᵉ personne dans les dix premiers mots, « Alors… on l'ouvre. » mot pour mot et une seule fois, l'ordre de la fin (chute → commentaire → like → prochain dossier → boucle), le principe (18 à 32 mots, un chiffre), « Abonne-toi » au prochain dossier et nulle part ailleurs, la boucle (« … » à l'écran, virgule dans la voix), la question du commentaire (« ? », deux camps), les balises (une par phrase, en tête, aucune interdite, `[amused]` une fois, jamais trois fois la même de suite), les MAJUSCULES et les « ! » dans la voix, une unité à symbole dans les sous-titres (« µs » se lit « MS »), la légende (mot cherché en tête, cinq hashtags) et l'épinglé (150 caractères). Ce sont des avertissements : rien n'est bloqué.

Depuis le 27/10 (salle d'écriture), ce qu'un script écrit par un agent peut laisser passer : du **texte du modèle** resté en place (`__TITLE__`, `#sujet1`, une phrase de `kit/template/episode.json` mot pour mot) ; `vo` (et chaque `voAlt`) qui n'a **pas les mêmes mots que `text` dans le même ordre**, balises et `[85|quatre-vingt-cinq]` lus comme la voix les dit (le contrôle de la voix, lui, accepte un mot en trop) ; **`sources` vide** ; **`post.keyword` absent** ; un **titre YouTube** de plus de 100 caractères ; un **repère `beat:mot`** dont le début attrape plusieurs mots différents (« accroche:t » → « ta », « tension » : le premier est pris). Vérifiés sur 001 à 030 : aucun ne sonne sur 026 à 030 ; `post.keyword` manque aux 001 à 025, d'avant ce champ.

**`npm run salle -- 031 032 …`** met un lot de scripts sur une page avant le message à Merwan : pour chaque dossier l'accroche, les mots dits (film, accroche, scène), la durée (sans voix : mots × 0,343 s, mesuré sur 026 à 030 — l'estimation du minutage, elle, compte ≈ 35 % de trop), le mot-choc et sa seconde, le nombre de ⚠ ci-dessus, et le **devis voix tel que `npm run voice` l'annonce** (même code : `planVoice` + `estimateVoice` de `scripts/voice.mjs`, tarif lu le jour même) ; puis le total. Elle compte en ✗ ce qui empêcherait la séance : un script illisible, une `vo` que la voix refuserait, « Alors… on l'ouvre » en tête d'une requête voix ou seul dans la sienne. Rien n'est enregistré ; le détail des ⚠ est dans `.cache/logs/salle-<dossiers>.log` (ou `--verbose`).
