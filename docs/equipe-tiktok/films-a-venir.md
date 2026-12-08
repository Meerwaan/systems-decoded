# Films à venir : faire commenter sans réenregistrer (relevé du 09/12/2026)

Films non publiés au 09/12 (`metrics/publication.json` s'arrête au 067 ; le 068 sort ce soir et n'est pas traité ici) : **069, 070, 071, 072**. Les quatre ont leur voix enregistrée (`audio/vo.json`, `eleven_v4_turbo`) : la question dite dans le beat `comment` ne change plus sans dépenser de crédits. Ce qui reste gratuit : la légende TikTok, l'épinglé, le premier commentaire de l'équipe.

Rien n'a été écrit dans les `episode.json` : tout est ici, prêt à copier.

## Ce qui ne marche pas dans nos questions actuelles (diagnostic commun)

Repères (`docs/recette-script.md`, en pour 1 000 vues TikTok) : « Sur ton tableau, tu lis 30 mA… ou rien ? » **3,5 ‰** ; « pour ou contre ? » 1,1 ; « ta pédale a déjà tremblé ? » 0,06 ; « tu le tentes ? » 0,03. Ce qui fait écrire : **une lecture à faire chez soi, sur un objet précis, dont une des réponses fait peur**, ou un camp à choisir.

Les quatre questions du lot ont la même forme « X… ou pas / jamais ? », et trois défauts reviennent :

1. **Le deuxième camp est vide** (« ou pas », « ou jamais ») : celui qui répond « pas » n'a rien à défendre, il ne l'écrit pas.
2. **Elles demandent un souvenir, pas un geste** (« quand la machine finit de remplir, ça cogne ? », « la nuit, il t'attend ? ») : c'est la famille « ta pédale a déjà tremblé ? ».
3. **Le film a préparé une lecture… et ne l'encaisse pas.** Le 069 dit « cherche-le sur ton robinet », le 072 dit « regarde la route avant ton feu : un rectangle découpé » : ce sont des 30 mA tout prêts, mais la question finale porte sur autre chose.

Règle tenue partout ci-dessous : la légende ouvre sur `post.keyword` et finit sur la question **que dit le film** (voix et texte doivent se répondre) ; l'épinglé donne un fait vrai du dossier que le film ne dit pas, puis la même question ; **le premier commentaire de l'équipe** (posté juste après l'épinglé, non épinglé) porte la question la plus forte, celle qu'on mettrait dans la voix si on la reprenait. Aucun « commente si / like si », aucune faute volontaire, aucun fait hors de `sources` ou de `docs/faits/<ep>-*.md`.

---

## 069 — Coup de bélier (sortie mer. 10/12, 20 h)

**État** : voix enregistrée, film rendu (`renders/069-coup-de-belier.mp4`, version téléphone faite). Une reprise de la question = `--retake` d'une phrase + nouveaux repères du `duelCall` dans `src/fin.js` (`t.cogne`, `t.non`) + nouveau rendu + `qa`, la veille de la sortie.

**Question actuelle** (beat `comment`) : « En commentaire : chez toi, quand la machine finit de remplir, ça cogne… ou pas ? »
Pourquoi elle ne fera pas commenter : elle demande un souvenir d'un bruit qu'on n'a pas forcément remarqué ; le camp « pas » n'a rien à dire ; et le film avait donné une vraie tâche (« cherche-le sur ton robinet ») qu'elle laisse tomber.

### Gratuit (sans voix)

| Champ | Actuel | Proposé |
| --- | --- | --- |
| `post.caption` | Coup de bélier, le bang dans les tuyaux : ton mur cogne juste quand la machine coupe l'eau, et personne n'y touche. Ce qui frappe, c'est l'eau elle-même. Chez toi, quand la machine finit de remplir : ça cogne… ou pas ? (≈ 215 car.) | Coup de bélier : ton mur cogne quand la machine coupe l'eau. C'est l'eau qui frappe. Chez toi, en fin de remplissage : ça cogne… ou pas ? (137 car.) |
| `post.pinned` | Fin XVIIIe siècle, Montgolfier en a fait une pompe sans moteur : le bélier hydraulique. Toi : quand ta machine finit de remplir, ça cogne, ou pas ? | Le PER encaisse un coup plus faible que le cuivre (18 bars contre 28,5, exemple du fabricant)… mais il se déforme. Chez toi : ça cogne, ou pas ? (≈ 140 car.) |
| Premier commentaire de l'équipe | — | Le film te disait de chercher sur ton robinet. Alors, derrière ta machine : un petit cylindre de laiton… ou rien ? |

Source de l'épinglé : Caleffi fiche 01020 FR [P] — même exemple, cuivre 28,5 bar contre PE-X 18 bar ; le tube souple se déforme et l'anti-bélier y est « encore plus » utile (`docs/faits/069-coup-de-belier.md` § 5 ; `sources`, ligne « on n'arrête pas le coup avec du dur »). Le film ne dit ni PER ni cuivre. Le Montgolfier actuel est vrai mais ne mène nulle part ; celui-ci fait regarder ses tuyaux.

Réponse type si on te répond « rien » : « Normal, il n'y en a pas partout. Il se visse sur l'arrivée d'eau de la machine, près du robinet. » (Caleffi série 525 [P].) Ne jamais écrire qu'il est obligatoire (DTU non lu : `docs/faits/069…` § 10).

### Seulement avec la voix (reprise d'une phrase)

| | Actuel | Proposé |
| --- | --- | --- |
| `comment.text` | Qu'est-ce qui l'arrête avant ton raccord ? Un piston… et un peu d'+air+. En +commentaire+ : chez toi, quand la machine finit de remplir, ça cogne… ou *pas* ? | Qu'est-ce qui l'arrête avant ton raccord ? Un piston… et un peu d'+air+. En +commentaire+ : derrière ta machine, sur le robinet, un petit cylindre de laiton… ou *rien* ? |
| `comment.vo` | [conversational, curious] Qu'est-ce qui l'arrête avant ton raccord ? [short pause] Un piston... et un peu d'air. [short pause] En commentaire : chez toi, quand la machine finit de remplir, ça cogne... ou pas ? | [conversational, curious] Qu'est-ce qui l'arrête avant ton raccord ? [short pause] Un piston... et un peu d'air. [short pause] En commentaire : derrière ta machine, sur le robinet, un petit cylindre de laiton... ou rien ? |

Question proposée : 15 mots avec « En commentaire ». Fermée, deux camps (« laiton » / « rien »), une lecture à faire ce soir, « rien » inquiète, le film n'y répond pas (il dit que la pièce existe, pas que tu l'as). `duelCall` : repères `laiton` et `rien`. Avis : vu la sortie demain, **ne pas reprendre** ; le premier commentaire de l'équipe porte cette question.

---

## 070 — L'obus de 14-18 (sortie jeu. 11/12, 20 h pile)

**État** : voix enregistrée, film rendu (`renders/070-obus.mp4`). Reprise = `--retake` + repères `t.encore` / `t.jamais` du `duelCall` (`src/fin.js` l. 115) + rendu + `qa`.

**Question actuelle** : « En commentaire : dans ta région, on en déterre encore… ou jamais ? »
Pourquoi elle ne fera pas commenter : c'est une question de géographie, pas de choix ; hors du Nord et de l'Est, presque tout le monde est dans le camp « jamais », qui n'a rien à ajouter ; le spectateur ne se met pas en jeu. Le like qui suit (« ton ami qui garde un vieil obus sur sa cheminée ») contient la vraie question, mais comme blague.

### Gratuit (sans voix)

| Champ | Actuel | Proposé |
| --- | --- | --- |
| `post.caption` | Obus de 14-18, les munitions non explosées de la Grande Guerre : chaque année, la France en retire encore environ cinq cents tonnes. Celui-là a dormi plus de cent ans sous un champ, sans jamais exploser. Et il peut encore partir. Dans ta région, on en déterre encore… ou jamais ? (≈ 270 car.) | Obus de 14-18 : la France en retire encore environ 500 tonnes par an, et il peut encore partir. Dans ta région, on en déterre encore… ou jamais ? (≈ 145 car.) |
| `post.pinned` | Plus de 600 démineurs sont morts en service en France depuis 1945. Toi : dans ta région, on en déterre encore, ou jamais ? | La moitié des accidents mortels viennent d'engins de moins d'un kilo. Pas des gros obus. Dans ta région, on en déterre encore, ou jamais ? (138 car.) |
| Premier commentaire de l'équipe | — | Et l'obus de la famille, sur la cheminée ou au garage : vous le gardez… ou vous appelez les démineurs ? |

Source de l'épinglé : DDRM Haut-Rhin 2023 [P], « 50 % des accidents mortels causés par des engins de moins d'1 kg » (`docs/faits/070-obus.md` § 5 et § 6, chute candidate n° 2). Le film ne le dit pas. L'épinglé actuel (617 démineurs morts de 1945 à 2001, Sénat n° 429 [P]) est juste aussi : il peut servir de réponse plus tard dans le fil.

Réponse type à « je le garde » : « À l'œil, rien ne dit dans quel état est sa fusée. La consigne des préfectures : ne pas le déplacer, prévenir la mairie ou la gendarmerie. » (DDRM Haut-Rhin [P] ; `docs/faits/070…` § 6 et consignes.) Ne pas dire « le 17 » ni « le 112 » (§ 11). Ne pas affirmer qu'un obus décoratif est vidé ou non : rien de sourcé.

### Seulement avec la voix (reprise d'une phrase)

| | Actuel | Proposé |
| --- | --- | --- |
| `comment.text` | Pourquoi le tien ne s'éteint pas ? Parce qu'un raté garde tout : sa charge… et sa fusée, peut-être armée. En +commentaire+ : dans ta région, on en déterre encore… ou *jamais* ? | Pourquoi le tien ne s'éteint pas ? Parce qu'un raté garde tout : sa charge… et sa fusée, peut-être armée. En +commentaire+ : l'obus sur la cheminée de ton grand-père, tu le *gardes*… ou tu appelles les +démineurs+ ? |
| `comment.vo` | [conversational, curious] Pourquoi le tien ne s'éteint pas ? [short pause] Parce qu'un raté garde tout : sa charge... et sa fusée, peut-être armée. [short pause] En commentaire : dans ta région, on en déterre encore... ou jamais ? | [conversational, curious] Pourquoi le tien ne s'éteint pas ? [short pause] Parce qu'un raté garde tout : sa charge... et sa fusée, peut-être armée. [short pause] En commentaire : l'obus sur la cheminée de ton grand-père, tu le gardes... ou tu appelles les démineurs ? |

Question proposée : 17 mots. Deux camps défendables (« il est là depuis cinquante ans » contre la chute qu'on vient d'entendre), personnelle, et le film ne la tranche pas : il parle du champ, pas de la maison. Le like qui suit (« ton ami qui garde un vieil obus sur sa cheminée ») devient un rebond, pas une redite. Les collectionneurs sont la population exposée (`docs/faits/070…` § 7, [P]). `duelCall` : repères `gardes` et `démineurs`. Avis : sortie après-demain, film rendu ; reprise possible mais pas indispensable, le premier commentaire de l'équipe porte la question.

---

## 071 — La bouilloire (sortie sam. 12/12, 20 h)

**État** : voix enregistrée, brouillon rendu (`renders/071-bouilloire-draft.mp4`), rendu final pas fait : **c'est le moment le moins cher pour reprendre une phrase.** Témoin du « réflexe à emporter » (`docs/lot-2026-12-12.md` point 4) : changer la question n'ajoute pas de réflexe, le témoin tient. Reprise = `--retake` + repères `t.clic` / `t.ou` du `duelCall` (`src/fin.js` l. 98).

**Question actuelle** : « En commentaire : ton couvercle se ferme d'un clic… ou pas ? »
Pourquoi elle ne fera pas commenter : presque tous les couvercles claquent, la réponse est évidente (« ben oui ») ; et elle arrive juste après la réponse du film (« pas le disque : la pièce cachée »), le spectateur a l'impression que c'est réglé. Pas d'habitude à avouer, pas de camp.

### Gratuit (sans voix)

| Champ | Actuel | Proposé |
| --- | --- | --- |
| `post.caption` | Bouilloire électrique, l'arrêt automatique : ton eau bout, clac, elle s'éteint toute seule. Pourtant, aucun thermomètre ne trempe dans l'eau. Et le jour où le couvercle ferme mal, c'est une autre pièce qui doit la couper. Chez toi, ton couvercle se ferme d'un clic… ou pas ? (≈ 270 car.) | Bouilloire électrique : elle s'éteint pile quand l'eau bout, sans aucun thermomètre. Elle écoute la vapeur. Ton couvercle se ferme d'un clic… ou pas ? (150 car.) |
| `post.pinned` | Le fabricant Strix dit que ses contrôles gèrent environ un milliard d'ébullitions par jour. Toi : ton couvercle se ferme d'un clic, ou pas ? | Elle coupe un peu sous 100 °C exprès : en montagne, l'eau bout plus bas, et elle doit s'éteindre aussi. Ton couvercle se ferme d'un clic, ou pas ? (146 car.) |
| Premier commentaire de l'équipe | — | Question du soir : ta bouilloire, tu la lances couvercle fermé… ou ouvert ? |

Source de l'épinglé : Wikipedia « Electric kettle » [P lu], thermostat réglé « bien en dessous » de 100 °C pour marcher en altitude (`docs/faits/071-bouilloire.md` § 6, n° 3 ; `sources`, ligne 5). Le film dit « sous 100 degrés » mais pas pourquoi. L'épinglé Strix actuel est juste aussi (strix.com [P entreprise]).

Réponse type à « ouvert » : « Alors c'est la vapeur qui part par le haut, le disque ne la reçoit pas : c'est la deuxième pièce, contre le fond, qui coupe. » (Ce que dit le film ; guide Philips [S], brevet US4645910 [P].) Ne pas dire « dangereux » sans nuance ni donner de température de marche à sec (§ 10).

### Seulement avec la voix (reprise d'une phrase)

| | Actuel | Proposé |
| --- | --- | --- |
| `comment.text` | Ton couvercle ferme mal : qui la coupe ? Pas le disque : la pièce cachée contre le fond. En +commentaire+ : ton couvercle se ferme d'un clic… ou *pas* ? | Ton couvercle ferme mal : qui la coupe ? Pas le disque : la pièce cachée contre le fond. En +commentaire+ : ta bouilloire, tu la lances couvercle +fermé+… ou *ouvert* ? |
| `comment.vo` | [conversational, curious] Ton couvercle ferme mal : qui la coupe ? [short pause] Pas le disque : la pièce cachée contre le fond. [short pause] En commentaire : ton couvercle se ferme d'un clic... ou pas ? | [conversational, curious] Ton couvercle ferme mal : qui la coupe ? [short pause] Pas le disque : la pièce cachée contre le fond. [short pause] En commentaire : ta bouilloire, tu la lances couvercle fermé... ou ouvert ? |

Question proposée : 11 mots. Une habitude à avouer, deux camps réels (le like suivant vise justement « celui qui laisse toujours le couvercle ouvert »), le camp « ouvert » apprend qu'il compte sur la sécurité cachée ; le film ne sait pas ce que tu fais. `duelCall` : repères `fermé` (veille) et `ouvert` (signal). Avis : **à reprendre avant le rendu final**, c'est le film où ça coûte le moins.

---

## 072 — Le feu rouge (sortie dim. 13/12, 20 h)

**État** : voix enregistrée, rien de monté (`src/fin.js` encore en attente, `duelCall` commenté). **Reprise la moins chère du lot** : aucune image à recaler.

**Question actuelle** : « En commentaire : ton feu du coin, la nuit, il t'attend… ou il tourne tout seul ? »
Pourquoi elle ne fera pas commenter : personne ne sait répondre sans être allé voir la nuit (souvenir, pas lecture) ; le spectateur ne se met pas en jeu ; et le film a déjà dit « la nuit, ce n'est pas la chance », donc la réponse « il t'attend » est soufflée. Le film avait préparé une lecture (« regarde la route avant ton feu : un rectangle découpé ») qu'elle n'utilise pas.

### Gratuit (sans voix)

| Champ | Actuel | Proposé |
| --- | --- | --- |
| `post.caption` | Feu rouge, le feu tricolore à la demande : la nuit, au carrefour vide, tu arrives et il passe au vert pile pour toi. Quelque chose sous la route t'a senti venir. Mais à vélo, il peut t'oublier. Ton feu du coin, la nuit : il t'attend… ou il tourne tout seul ? (≈ 255 car.) | Feu rouge : la nuit, il passe au vert pile quand tu arrives. Un fil sous la route t'a senti. Ton feu du coin : il t'attend… ou il tourne tout seul ? (≈ 147 car.) |
| `post.pinned` | Une fois lancé, ce vert dure au moins six secondes : la réglementation l'impose. Ton feu du coin, la nuit : il t'attend, ou il tourne seul ? | Pour les vélos, le Cerema prévoit un capteur thermique ou vidéo près du feu, pas une boucle. Ton feu du coin : il t'attend, ou il tourne seul ? (143 car.) |
| Premier commentaire de l'équipe | — | Cyclistes : la nuit, ton feu te sent… ou il t'oublie ? Et s'il t'oublie, le rouge reste le rouge : le passer reste une infraction. |

Source de l'épinglé : Cerema fiche n° 38 (août 2021) [P], capteur thermique ou vidéo près du feu pour les cyclistes (`docs/faits/072-feu-rouge.md`, « Menace de l'acte 3 » ; `sources`, ligne « Une boucle ignore les petites masses de métal »). Le film ne le dit pas. L'épinglé actuel (vert ≥ 6 s, Cerema [P]) est juste aussi.

Garde-fou : ne jamais laisser entendre qu'on peut passer au rouge (§ « À ne pas dire ») ; ne pas parler de vélo carbone « invisible » (non prouvé : dire « peu de métal »).

### Seulement avec la voix (reprise d'une phrase)

| | Actuel | Proposé |
| --- | --- | --- |
| `comment.text` | Alors, pourquoi peut-il t'oublier à vélo ? Souvent, trop peu de métal. En +commentaire+ : ton feu du coin, la nuit, il t'attend… ou il tourne tout *seul* ? | Alors, pourquoi peut-il t'oublier à vélo ? Souvent, trop peu de métal. En +commentaire+ : à ton feu, tu t'arrêtes +sur+ le rectangle… ou juste *avant* ? |
| `comment.vo` | [conversational, curious] Alors, pourquoi peut-il t'oublier à vélo ? [short pause] Souvent, trop peu de métal. [short pause] En commentaire : ton feu du coin, la nuit, il t'attend... ou il tourne tout seul ? | [conversational, curious] Alors, pourquoi peut-il t'oublier à vélo ? [short pause] Souvent, trop peu de métal. [short pause] En commentaire : à ton feu, tu t'arrêtes sur le rectangle... ou juste avant ? |

Question proposée : 14 mots. Encaisse la lecture que la scène a donnée (le rectangle découpé), deux camps (« sur » / « avant »), le spectateur avoue une habitude et vérifiera au prochain feu ; le film montre son cycliste sur le rectangle mais ne dit pas où toi tu t'arrêtes. Elle ne pousse à aucune infraction. Variante tirée du dossier (`docs/faits/072…`, question n° 1) : « Au feu, tu t'arrêtes sur le trait découpé… ou avant ? ». `duelCall` : repères `sur` et `avant` (à vérifier sur la table de `npm run script` : « sur » est court, un repère `rectangle` peut être plus sûr pour le premier camp). Avis : **à reprendre maintenant**, avant l'architecte.

---

## Ce qui ne peut changer qu'en réenregistrant

- La question dite et son texte à l'écran (`comment.text` = `comment.vo`, mêmes mots) : sous-titres mot à mot et `duelCall` lisent les instants de la voix.
- Le like (« pour ton ami… ») et l'annonce du prochain dossier : non touchés ici (ordre de fin et CTA inchangés).
- Toute reprise : coût lu le jour même avec `npm run voice -- <ep> --retake comment` sans `--budget`, puis oui de Merwan ; ensuite repères du `duelCall` dans `src/fin.js`, `post.instagram.caption` et la fin de `post.youtube.description` à aligner sur la nouvelle question, rendu, `qa`.
- Ordre de priorité si on reprend : **072** (rien de monté), **071** (brouillon seulement), puis 070 et 069 (déjà rendus ; le premier commentaire de l'équipe suffit).
