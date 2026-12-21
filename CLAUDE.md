# Système Décodé

Compte TikTok qui ouvre les systèmes de sécurité (détecteur de fumée, airbag, disjoncteur, sprinkler, ascenseur…) et les explique en **storytelling + motion design 3D**. Merwan envoie un thème ; tu livres une vidéo verticale prête à publier : script, voix ElevenLabs, image HyperFrames, habillage sonore, MP4.

Tout se parle et s'écrit en français. Le public est francophone, on le tutoie.

L'ambition, dans les mots de Merwan : pas un compte qui suit la tendance, **le meilleur** — un rendu « digne d'un vrai studio d'animation », une 3D irréprochable, un storytelling aux petits oignons. Une image où « on ne distingue rien » ou qui « fait amateur » ne sort pas d'ici.

**Ce fichier ne garde que les règles en vigueur.** Le détail, les mesures, l'histoire de chaque dossier et les citations complètes sont dans `docs/memoire/` (voir l'index en bas) : on ne les lit que quand la tâche le demande. La version intégrale d'avant le 27/10 : `docs/memoire/CLAUDE-complet-2026-10-27.md`.

## Le compte

| | |
| --- | --- |
| Nom affiché | **Système Décodé** |
| Comptes | TikTok et Instagram **@systemesdecodes**, YouTube **@SystèmesDécodé** (adresses : `brand/profil.json` → `comptes`) |
| Bio | Ils veillent pendant que tu dors.⏎On les décode, un système à la fois. |
| Instagram, YouTube Shorts, Facebook | Bios : `brand/profil.json`. Textes de chaque dossier (`post.instagram`, `post.youtube`, `title` ≤ 100 caractères) écrits par `node scripts/posts.mjs`, où un nouveau dossier s'ajoute. **Cinq hashtags au plus sur chaque plateforme** ; jamais la chute, le mot que les gens cherchent, la question du commentaire à la fin. |
| Photo de profil | `brand/avatar.png` (source `brand/avatar.svg`, export `npm run brand`) |
| Couverture de grille | `npm run cover -- <ep>` → `renders/<ep>-couverture.png`, toujours la même mise en page : DOSSIER 00X, titre sur deux lignes. **Depuis le 068 (Merwan, 10/12), plus l'éclaté sur la grille sombre** : un plan du film où le sujet est dans son vrai lieu, sous une vraie lumière (`cover.at` sur ce plan, `cam: { shift: -430 }` pour le passer sous le titre) |

Le nom n'existe qu'à un endroit dans le code : `BRAND.name` (`kit/lib/brand.js`). Il est affiché à droite de l'en-tête de chaque vidéo et **s'allume en vert au moment de la chute** (`brandHud`) : le nom du compte est aussi le verdict du dossier. Pas d'emoji dans le nom ni la bio.

## La règle qui passe avant tout : storytelling et rétention

**Une vraie expérience, pas du brainrot** (Merwan, 03/11) : chaque film se vit comme une scène de cinéma et apprend quelque chose de vrai. Le spectacle sert l'histoire et le savoir ; jamais un effet, un bruit ou une émotion plaqués pour retenir sans rien donner. La voix se dirige comme un acteur (souffles, silences, soulagement) quand la scène le demande, pas pour faire du bruit.

C'est ce qui fait grimper le compte. Un épisode n'est pas une fiche technique, c'est une scène : quelqu'un, un danger, et un système qui a quelques secondes pour agir. La technique arrive **quand l'histoire en a besoin**.

### L'accroche, c'est 99 % du travail

Elle tient en trois temps, dans les 8 à 9 premières secondes — la **méthode ABC** de Merwan :

- **A · Accroche** (0 → 4 s) : une phrase choc, concrète, à la 2ᵉ personne, au présent. Elle menace ou contredit. Jamais de « Saviez-vous que », jamais de présentation.
- **B · Bénéfice** : pourquoi ça le concerne, ce qu'il y gagne. Une phrase.
- **C · Curiosité** : une question ouverte, précise et personnelle, dont la réponse n'arrive **qu'à la fin**, avec l'appel au commentaire.

002 : « Cinquante kilomètres-heure. Dans une seconde, ton volant t'explose au visage. » (A) « C'est ce qui va te sauver la vie. » (B) « Sauf si tes mains sont au mauvais endroit. » (C). Formes possibles : l'heure précise et la scène, le paradoxe, le chiffre qui ne colle pas. Quelle que soit la forme, les trois fonctions A, B, C doivent être remplies avant la 10ᵉ seconde. Une accroche tient en 26 à 32 mots ; **le mot-choc avant 3 s** (repère `choc`). **Elle a son agent** (Merwan, 26/11 : « les hooks, c'est le plus important ») : à chaque lot de scripts, `accroche` met celle du scénariste en concurrence avec sept autres formes, sur la banque de ce qui a tenu à 3 s (`npm run accroches`), et écrit le titre-choc ; la deuxième meilleure reste prête dans son journal si Merwan dit non.

- **Avant d'écrire : qu'est-ce qui déraille à l'image 1, et chez qui ?** (depuis le 086, `docs/recette-script.md` § 0). Un objet qui marche bien n'arrête personne : les 071 à 079 ouvraient ainsi, 403 vues de médiane sur TikTok (`docs/etude-2026-12-22.md`). La réponse s'écrit dans `derape`, sur le beat `accroche`.
- **La première image** est la plus forte du film, et elle montre déjà ce que dit l'accroche. Elle doit tenir seule, sans le son. **Six points** : un événement déjà en cours ; une perspective basse ; la menace derrière le sujet ; une forme reconnue en un tiers de seconde, vue d'où on ne la voit jamais, sur 40 % de la largeur ; le système déjà là, petit mais lisible ; et elle bouge dès l'image 1 **par son sujet**, pas par la seule caméra. Avant les six points, une barre : **le sujet éclairé sur 25 % au moins de sa bande** (y 440–1160). `look` l'écrit sous chaque vignette de la première seconde et `qa` le rappelle ; c'est la seule mesure de l'image qui suive les vues (37 % sur les films à plus de 15 k vues, 20 % sous 2 500). Elle se choisit sur une planche de quatre candidates, AVANT les actes (`docs/recette-agents.md`).
- **Les textes s'affichent au moment où ils sont dits** (`buildHook`, `buildCaptions`) : chaque mot monte à sa place quand la voix le dit, rien n'est affiché en attente, la place de chaque mot est réservée. **Une exception, en pilote depuis le 26/11 (057, 058) : le titre-choc** (`episode.json → hookTitle`, `titleCard`) — la promesse en deux lignes énormes dans la zone haute dès la première image, partie quand l'accroche est dite ; sans le son, la première seconde ne montrait que « TA… ». Quatre à sept mots, le mot cherché dedans, un `*mot*` en signal, rien que la voix ne dise. `docs/plan-scale-decembre.md`.
- **La voix démarre vite** (`lead` ≈ 0,2 s) et l'accroche se joue avec de l'énergie, **sans crier**.
- **La boucle est sacrée** : la dernière phrase du film est inachevée et se termine par les premiers mots de l'accroche. Réécrire une accroche, c'est d'abord garder ces premiers mots. Cette dernière phrase est la queue de l'annonce du prochain dossier, qui passe en tout dernier.

### La structure d'un épisode (60 à 65 s, depuis le 14/12)

1. **Accroche A · B · C**.
2. **La scène et le compte à rebours** : ce qui se passe si rien n'agit. Le chrono reste à l'écran jusqu'à la fin. **C'est la cible n° 1 (10 → 25 s)** : même instant que l'accroche, une image et un enjeu par phrase, l'enjeu visible, une tâche pour le spectateur, 30 mots au plus, une seule pause, dite vite.
3. **« Alors… on l'ouvre. »** : la vue éclatée. Énumération courte, puis on isole **le cœur**. **C'est la phrase signature du compte** : mot pour mot, jamais reformulée ni fondue dans une autre phrase ; seule dans son beat, une seule fois par film ; jouée `[calm]` avec sa pause (une prise où la pause manque se reprend) ; l'éclaté s'ouvre sur le mot. **Son animation est le plan le plus soigné de chaque film** (Merwan, 08/12 : « c'est notre gimmick… au top du top à chaque fois ») : cascade sur l'axe de montage, sur le mot, lisible à 270 px, une planche dédiée comparée au 064 avant le brouillon (`docs/recette-actes.md` → « L'ouverture »). **Son ton : nonchalant, sûr de lui, charismatique** (1,06 à 1,36 s, 10,5 à 15,9 l/s sur les 005 à 017). Elle se dit **toujours dans la même requête que la scène tendue qui la précède**, jamais en tête d'une requête ni reprise seule : `npm run voice` la rattache d'office et signale « « on l'ouvre » traîne » au-delà de 1,5 s ou sous 9,5 l/s — une prise ainsi signalée se reprend avant le montage.
4. **Le principe** (beat `principe`, depuis le 03/11) : **pourquoi ça marche**, la loi physique en mots simples, montrée sur la pièce elle-même, et un chiffre qu'on retient (18 à 32 mots). C'est ce que le spectateur repart en sachant — Merwan, sur le 035 : « on passe sur le sujet assez vite… plus éducatif ». Le principe ne se coupe jamais pour gagner du temps : on coupe la scène, le repos, les phrases des CTA.
5. **Le mécanisme au repos** : comment il attend. Phrases courtes, une idée par phrase ; la dernière retend vers l'acte 3.
5 bis. **Le seuil** (depuis le 080) : une phrase née du sujet, « abonne-toi » au milieu, une relance au bout (« Si tu veux voir ce qui la retient… abonne-toi, on y arrive. »), collée entre le repos et « zero » — la seule demande d'abonnement du film (voir « Appels à l'action »).
6. **Le danger arrive** : on reprend le chrono, le mécanisme réagit, climax.
7. **Chute** : on retourne l'idée reçue (« Tu ne percutes pas un airbag qui se gonfle. Tu t'enfonces dans un airbag qui se dégonfle. »).
8. **Ce que le film doit encore** : la réponse à la curiosité du C, et la question du commentaire. Juste après la chute.
9. **Le like**, puis **le prochain dossier, en tout dernier** (« Prochain dossier : … » ; l'abonnement a été demandé au seuil).
10. **Rebouclage** : dernière phrase inachevée — la queue de l'annonce du prochain dossier —, dernière image = première image.

**60 à 65 s, 170 à 185 mots affichés, un seul film partout** (Merwan, 14/12 : « comme ça on max la complétion »). **Et un sujet toujours intéressant** : la première image et le titre-choc portent un enjeu — un danger, un dégoût, un bruit qui inquiète, de l'argent perdu — et le sujet est quelque chose que les gens cherchent. Un sujet seulement curieux (« comment le feu sait que tu arrives ») ne passe pas : 071 et 072 sont restés sous 300 vues avec 45 et 56 % à 3 s, contre 62 et 67 % pour 069 et 070 (`metrics/iterations.md`, relevé du 14/12). **Sortie à 20 h, jamais après 21 h** : un film pas prêt prend le créneau du lendemain 20 h. **Programmée d'avance** (Merwan, 18/12 : « j'arrive pas à être régulier » ; ses TikTok partaient entre 16 h et 5 h) : TikTok Studio sur le PC jusqu'à 10 jours, Instagram et YouTube Studio aussi ; le bureau donne l'heure à taper, coche « Programmé » et dit jusqu'où les soirs tiennent (`docs/memoire/publication.md`).

Relance la tension toutes les 8–12 s (un fait, une question, un changement de plan). Aucune phrase ne doit pouvoir être coupée sans que l'histoire y perde. Recette d'écriture complète : `docs/recette-script.md` (à lire avant d'écrire un script ; `npm run script` la vérifie). **La promesse ne rassure pas** ; **la question du commentaire est fermée, à deux camps** ; **l'épinglé TikTok donne un fait vrai que le film ne dit pas, puis la question** (plus jamais « Réponds juste : … ») ; la légende TikTok ouvre sur le mot cherché (`post.keyword`). Les films qui ont percé sont sortis entre 19 h et 23 h.

### L'animation raconte aussi

- **Chaque phrase a sa démonstration** : ce qu'elle dit se passe à l'écran pendant qu'elle le dit. Une image qui illustre « à peu près » est à refaire.
- **Les plans s'enchaînent** : un plan naît du précédent — on suit la pièce qui bouge, on recule depuis le détail, on raccorde sur une même forme. Pas de plans déconnectés.
- **Pilote en cours : la caméra en plan-séquence** (05/11, sur le 038 seul) : elle glisse d'un sujet au suivant sans freiner sur chaque pose (`D.path`) ; image quasi fixe 3 % au lieu de 36 % (`npm run camera`). Les autres dossiers ne changent pas avant que Merwan ait comparé les chiffres du 038 à ceux du 036 et du 037. `docs/recette-actes.md` → « Le plan-séquence ».
- **On distingue tout, tout de suite** : un sujet par plan, grand, clair sur fond sombre. Si une capture réduite à 270 px de large ne se lit pas, le plan est raté.
- **Moins d'habillage, plus de mécanisme** : un panneau n'entre que s'il apporte un chiffre que l'image ne peut pas montrer.
- **Ce qui s'affiche se lit sans le son** (depuis le 26/11, pour Facebook) : trois à cinq chiffres que dit la voix et qu'on doit retenir passent en **chiffre géant** (`keyFigure`). Il est seul dans la zone haute, le sujet est cadré dessous, et il est sorti avant la coupe. Les étiquettes sont **XL** (`data-labels="xl"` dans le modèle), un ou deux mots chacune. `docs/recette-actes.md` → « Ce qui s'affiche ».

**La grille seconde par seconde** : les gens partent à la première seconde, puis de la fin de l'accroche à ≈ 25 s ; `npm run qa` → « rythme » le mesure. Dispositifs (`docs/recette-actes.md`) : `D.punch` (un mot qui frappe par phrase au plus, jamais sur une coupe), `glide`, `D.captionStyle({ hit })`, `duelCall` (**le film ne répond jamais à la place du spectateur**) ; les sons de `sfx` entre 600 Hz et 5 kHz, dans les souffles de la voix, jamais sur un mot. Depuis le 12/11 (« des ting, boum, bah »), un son suit ce qui bouge à l'image, 12 à 18 par film, de vrais sons de la banque `kit/sons/`, montés après les actes : `docs/recette-son.md`. C'est l'écoute de Merwan, sur un téléphone, qui le valide. **Rien d'agressif sous la voix** (04/12, après le grésillement du 062 et la sirène du 061 : « les gens partent ») : un son qui dure sous une phrase va sur le bus `fx`, jamais `main` ; une sirène ou un moteur ne se tiennent jamais sous la voix ; **un ✗ « oreille » (`npm run sfx`, `npm run qa`) ne part pas au rendu** — `docs/recette-son.md`, règle 6.

### Appels à l'action : jamais à la va-vite

Trois CTA par épisode — **like, commentaire, abonnement** — chacun avec sa phrase, sa raison tirée de l'histoire, et son moment d'image. Un CTA expédié (« like et abonne-toi ») est interdit. Sa règle : « qu'on ne les sente pas passer, qu'on les entende, qu'on les comprenne, mais que ça ne coupe pas dans le dynamisme de la vidéo ».

**L'ordre de la fin (depuis le 018) : rien ne passe avant ce que le film doit encore.**

1. **la chute** ;
2. **ce qui est dû** : la question du C revient et on y répond, puis la question du commentaire — tout de suite, sans rien entre les deux ;
3. **le like**, une phrase ;
4. **le prochain dossier, en tout dernier** : plus rien du sujet en cours ne revient après lui. « Prochain dossier : … », avec un seul fait ; depuis le 080 la voix ne redemande pas l'abonnement (le seuil l'a dit), le panneau (« S'abonner pour l'ouvrir ») et ses chevrons le montrent ;
5. **la boucle** : la queue de cette annonce — une demi-phrase inachevée, deux secondes au plus, aucun fait nouveau, qui retombe sur les premiers mots de l'accroche.

Dans le modèle : `kit/template/episode.json` (beats `chute → comment → like → abo → boucle`, repère `tocta` sur `comment`) et `kit/template/src/fin.js`.

- **Like** : un motif altruiste ou utile, lié au sujet.
- **Commentaire** : la question du C revient, on y répond en un mot.
- **Abonnement : au seuil de l'acte 3 (depuis le 080).** Merwan, 21/12 : « bien calé, bien timé, que ça coupe pas dans la parole, que tu te dis pas c'est la fin de la vidéo… toujours bien amené dans le sujet, que ça sorte pas le spectateur, et que ça le pousse à l'action ». Un beat `seuil` entre `repos` et `zero`, 8 à 18 mots (≈ 4 s), dans la forme des longs : **il part du sujet** (la phrase d'avant continue), **« abonne-toi » au milieu**, **ses derniers mots relancent le film** (« on y arrive », « et regarde ») : « Si tu veux voir ce qui la retient… abonne-toi, on y arrive. » Jamais « Abonne-toi : » en tête (« trop brut », L01), jamais en dernier mot, jamais une formule de fin ; la tournure change à chaque film. **Le calage** : entre deux idées finies, jamais au milieu d'une explication ; 0,35 s de blanc au plus avant et après, ni pause ni `hold` ; dit complice, `[conversational, curious]`. **L'image ne s'arrête pas** : aucun panneau, le mécanisme bouge, le chrono reste, la caméra file vers le climax ; le nom du compte s'allume et les chevrons `#rail-seuil` montrent le bouton sur le mot (`followCall`). La fin ne redemande pas : « Prochain dossier : … ». `npm run script` vérifie tout cela. C'est le pari des 080 → 085 (`metrics/iterations.md`). Les 036 à 079, en ligne, gardent leur fin ; les longs gardent leur seuil.

À l'image, les chevrons `.rail` désignent la colonne de boutons de TikTok ; on n'imite pas l'interface. `npm run voice` signale un CTA dit trop vite : le redonner à jouer avec une pause.

### Exactitude

C'est un compte qui apprend des choses aux gens : chaque fait est vérifié (recherche web) avant d'entrer dans le script, et noté dans `episode.json` → `sources`. Simplifier oui, inventer non. Les chiffres douteux sortent du script ou deviennent des ordres de grandeur. Quand aucune source ne décrit un geste que l'image montre, la voix ne le dit pas et `sources` dit que l'image reconstitue.

## Notre patte (et ce qu'on ne copie pas)

On ne reprend pas le trait de @souslecapot_ (dessin blanc sur bleu nuit, vues en plan). Notre identité :

- **Le dossier** : chaque épisode est un « DOSSIER 00X », avec un HUD (titre, chrono, compte à rebours, actes 01 MENACE / 02 AUTOPSIE / 03 RÉPONSE, et le nom du compte qui s'allume à la chute).
- **Le temps réel** : l'histoire se déroule à la seconde, le chrono affiché est celui que dit la voix.
- **De la vraie 3D éclairée comme en studio** (Three.js) : pièces pleines aux arêtes fines, ombres douces, reflets, flou de mouvement, vue éclatée qui s'ouvre et se referme.
- **Deux matières** : le système qu'on autopsie est **plein** (sombre, arêtes claires, posé sur un halo de lumière) ; ce qui l'entoure est vu **aux rayons X** (coque de verre, traits fins, et à l'intérieur, pleins, les seuls éléments qui comptent).
- **Trois couleurs qui ont un sens** : `ink` #E9E4D8 (structure, texte) · `veille` #5CFFB0 (le système vivant) · `signal` #FF5B2E (la menace). Rien d'autre. (Le « Compte à rebours » a sa propre DA, « le noir chaud », validée le 05/11 : la même 3D studio et les mêmes polices que les dossiers, en noir chaud éclairé à l'ambre, horloge ambre géante ; **vert quand ça marche, rouge quand c'est l'incident** — jamais de fond clair, de papier ni de typo à empattements. `docs/recette-compte-a-rebours.md`, `kit/lib/reconstitution.js`.)
- **Typo** : Barlow Condensed (titres, sous-titres) + JetBrains Mono (HUD, données).
- **Sous-titres mot à mot** : chaque mot apparaît quand il est dit, jamais avant ; `*mot*` = signal, `+mot+` = veille. Ils sont en capitales : une unité à symbole (« 10 µs ») s'écrit en toutes lettres dans `text`, ou va dans l'en-tête.

**Les zones de TikTok comptent** : sur un écran haut, l'app rogne ≈ 53 px de chaque côté, sa barre de recherche couvre le haut jusqu'à y ≈ 205, ses boutons le bord droit (x > 905) de y ≈ 880 à 1760, le nom du compte et la légende tout ce qui est sous y ≈ 1620. Nos zones, en variables dans `kit/brand.css` (`--safe-l`, `--safe-r`, `--clear-r`, `--hud-top`, `--slot-top`) : HUD 236–410 · **zone haute 436–790** (une seule chose à la fois : chiffre géant, étiquette ou panneau) · sujet 3D 440–1160, plutôt à gauche du centre s'il descend sous 880 (`cam.side`) · cartes d'accroche 1186–1542 et sous-titres 1248–1488, marge droite 190 · rien d'important sous 1600. `npm run review` dessine ces zones sur chaque vignette : rien de lisible ne doit tomber dedans.

## Du thème à la vidéo

```
npm run new     -- 003 ascenseur "Ascenseur"   crée episodes/003-ascenseur depuis kit/template (Lnn : kit/template-long ; HSnn : kit/series.json ; une affaire réelle : `-- L05 hudson "Hudson" --affaire`)
npm run script  -- 003                         script, minutage, repères (et vérification de l'écriture)
npm run salle   -- 031 032 033                 un lot de scripts : accroche, mots, ✗/⚠, devis voix de chacun et total (ne dépense rien)
npm run accroches [-- 064 065 …]               la banque d'accroches : chaque accroche publiée et sa tenue TikTok à 1, 3, 10 s, classées ; puis le titre-choc et l'A · B · C du lot
npm run releve [-- --tout | --lire]            vues TikTok de chaque film, lues sur les pages publiques, et « ARRÊT DE LOT » si 3 des 4 derniers dossiers sont sous 1 000 vues
npm run credits                                solde ElevenLabs (appel gratuit)
npm run voice   -- 003                         séance de doublage : annonce le coût, n'enregistre rien sans --budget ; affiche la courbe de tension, acte par acte
npm run essai   -- 003 --file essais.json      banc d'essai voix : un passage sous plusieurs directions, mesuré contre le narrateur du film (même règle : rien sans --budget)
npm run review  -- 003 [--from s --to s --every s]   planche-contact : le film entier sur une page
npm run look    -- 003 --at 0.04,beat:mot+0.2  images d'essai côte à côte, zones TikTok par-dessus
                   --file essais.json          …chacune avec sa pose ({ "at", "pose", "label" }) et son état ("state": { "explode": 1 })
                   --out <fichier>             toute planche de travail hors de renders/ (Merwan voit renders/)
npm run snap    -- 003 --at 1,8,20             images en pleine résolution
npm run check   -- 003                         lint + audits HyperFrames, doit passer
npm run preview -- 003                         lecture en direct dans le studio
npm run render  -- 003 [--draft]               MP4 dans renders/, audio à -14 LUFS
npm run camera  -- 003                         la caméra sans rendu : part du film où l'image est quasi fixe, plages fixes, coupes (pilote 038)
npm run qa      -- 003 [--file renders/003-ascenseur-draft.mp4]   le MP4 rendu (ou le brouillon) : voix calée, niveau, aucune image parasite, fluidité, rythme
npm run cover   -- 003                         couverture de grille (long : --alt 2, --alt 3 ; essais : --thumbs essais.json --out … --gpu)
npm run srt     -- L01                         sous-titres et chapitres horodatés d'un long
npm run compil  -- C01 [--draft]               compilation YouTube 16:9 : nos courts rendus + une voix neuve (docs/recette-compil.md)
npm run phone   -- 003                         copie du film sous 30 Mio (renders/<ep>-iphone.mp4), pour l'envoyer au téléphone par la conversation
npm run coupe   -- 003                         version TikTok (pilote 26/11) : le film arrêté sur la question du commentaire, sans like/abo/boucle (renders/<ep>-tiktok.mp4)
npm run eclate  -- E01 film [--draft]          le format « éclaté », « On l'ouvre » face au public (17/12) : un objet seul, 20-25 s en boucle, dit par Eric depuis le 18/12 (`eclate -- E01 voix` chiffre, rien sans `--budget`) ; planche : `planche --draft --zones --at 0,2.4,4` (docs/recette-eclate.md)
npm run eclate  -- E01 cover | posts           sa couverture (renders/<ep>-couverture.png) · ses légendes TikTok, Instagram, YouTube, vérifiées ; contre les reposts, notre nom est coulé dans la pièce (`node scripts/marque.mjs`), jamais de filigrane
npm run eclate  -- new E01 <slug> "Nom"        un éclaté neuf depuis kit/template-eclate (moteur commun kit/blender/sdb/eclate.py, page kit/eclate/) ; puis `E01 coupe` (dos/avant depuis detail.sculta), `lot E01 E02` (le message du lot, devis du jour, ne dépense rien), `E01 tranches`, `E01 check` (tout ce qui se mesure avant d'envoyer) — pas à pas : docs/chaine-eclate.md, agent `eclate`
npm run reel-essai -- 004 --titre "Ligne 1|*mot* ligne 2" --jusqua 5.95   réel d'essai Instagram d'un film publié : coupe + titre-choc, jamais le fichier identique (≈ 150 vues de plafond) → renders/<ep>-essai.mp4 < 30 Mio
npm run social  [-- --out <dossier>] [--only facebook|stories|youtube]   stories, bannière YouTube, post Facebook (scripts/social.mjs)
npm run pont    -- L06 [--video <id>] [--out <dossier>] [--textes]   le pont Instagram → YouTube d'un long : liens de la bio, stories J-1/J0/J+2 (visuels), légendes des courts liés, épinglé, relevés (renders/pont-<dossier>/)
npm run chrono  -- 012 <étape> | stop | agent <nom> --jetons N … | jauge --session N --hebdo N   chronomètre de la fabrication
npm run metrics [-- 012]                       ce que coûte un dossier et ce qu'il rapporte
npm run front                                  le bureau : Publier · Calendrier · Chiffres (comptes en direct) · Films, + cabine d'écoute (même Wi-Fi ; `publier.cmd` le garde ouvert)
```

**Ordre de travail** : faits → script (`scenariste`) → **accroches (`accroche`, un agent pour tout le lot : titre-choc, A · B · C, première image, contre ce qui a tenu à 3 s — `npm run accroches`)** → contre-vérification (les seules phrases du script) → **un seul message à Merwan : l'accroche, le budget voix et le budget sons (les sons du sujet, `episode.json → sons`, + la réserve), oui ou non** → **voix** (elle fixe le minutage) et **sons du sujet** (`npm run sons -- <ep> --budget …`, ils entrent dans la banque pour les films suivants) → architecte (`plan.js` sans import, `world.js`, page, repères, `docs/<ep>-decors.md`, `docs/<ep>-actes.md`) → décors en parallèle → **habillage** (`docs/recette-decorateur.md`) → première image sur planche de quatre → quatre actes en parallèle → **son** (`monteur-son`, `docs/recette-son.md`) → relecture sur planches `look` de 8 instants au plus (au-delà, chaque vignette est lue trop petite pour juger) → `check` → `render --draft` + `qa --file` (les images parasites se corrigent sur le brouillon) → retouches (`retoucheur`) → `render` → `qa` → `cover` → `node scripts/posts.mjs`. Préparer des sujets = lui donner la liste à valider ; ni agents ni films sans voix avant son oui. **Plusieurs courts à la fois** : `docs/salle-d-ecriture.md` (faits × N, `scenariste` × N, `accroche` × 1, contre-vérif × N, puis `npm run salle -- 031 032 …` : un seul message à Merwan pour tout le lot).

### La chaîne, économe (cible : ≈ 2 h et ≈ 1,5 M de jetons par épisode, sans rien céder sur l'image)

- **Une conversation neuve par épisode.** C'est le projet (ce fichier, `docs/`, le code) qui porte la mémoire, pas la conversation. Une conversation d'orchestrateur qui dépasse 500 k jetons coûte plus que ses agents : un chef de production neuf la remplace.
- **Agents** : recherche et contre-vérification sur un modèle léger (`model: "sonnet"`, `effort: "medium"`, 30 requêtes) ; architecte, décors, décorateur et actes sur le modèle de la session. Un agent par fichier, liste fermée, **30 images lues au plus**, un journal sur le disque. Jamais d'audit, jamais de relecteur par agent. Recette : `docs/recette-agents.md`.
- **Celui qui orchestre** : ne lit pas un dossier de faits en entier (le message final de l'agent suffit, avec ses sections « à ne pas dire ») ; aucun fichier lu en entier s'il a un résumé ; **n'appelle rien pendant que les agents travaillent** ; relance la relecture dès la notification de fin, sans attendre Merwan ; écrit ses bouchons par script ; lance un `render` avec sa sortie jetée.
- **Les retouches** se confient à UN agent neuf pour tout le film, `retoucheur` (depuis le 01/12 : chaque fichier, son journal d'origine, sa liste fermée de défauts ; un agent par fichier coûtait ≈ 0,2 M chacun, 3 à 4 par film) ; `SendMessage` à l'agent d'origine seulement pour une retouche de trois appels au plus (il relit tout son contexte à chaque appel : 0,35 à 0,69 M la reprise).
- **Chaque agent ne reçoit que ses outils** (`tools:` dans son en-tête, depuis le 01/12) : sans cette liste, il démarrait à 110 k jetons, dont ≈ 45 k de connecteurs et de plugins sans rapport (Vercel, Shopify, Notion, juridique…), relus à chacun de ses ≈ 40 tours. Les connecteurs jamais appelés ici sont aussi bloqués pour tout le projet (`.claude/settings.json` → `permissions.deny`) ; en rouvrir un, c'est retirer sa ligne. Un agent qui a besoin d'un outil de plus, on l'ajoute à sa liste ; on ne retire jamais la liste.
- **Les rôles sont définis une fois** dans `.claude/agents/` (`faits`, `scenariste`, `accroche`, `contre-verif`, `eclate`, `architecte`, `decor`, `decorateur`, `acte`, `monteur-son`, `chapitre`, `retoucheur`, `chef-de-production`, `promo`, `veille`) : la consigne d'un agent ne donne que le dossier, le fichier et ce qui est propre au dossier. La chaîne entière, qui lance quoi et en quel modèle : `docs/chaine-optimisee.md`.
- **Les commandes impriment un résumé** (verdict, ⚠ et ✗, chiffres clés, chemins) ; la sortie complète est dans `.cache/logs/<ep>-<cmd>.log`, `--verbose` la rend. `npm run -s` retire l'en-tête de npm. Détail : `docs/outillage.md`.
- **Réutiliser les décors** au lieu d'en modéliser un par épisode (un décor neuf ≈ 435 k jetons) : un décor qui sert deux fois monte dans le kit. Catalogue des décors existants : `docs/catalogue.md` (`npm run catalogue` le régénère, `--check` signale un décor sans fiche) ; l'histoire de chacun : `docs/memoire/dossiers-*.md`. Un décor réutilisé garde son habillage.
- **La fenêtre de 5 h est le plafond, pas le temps.** Un court entier (≈ 80 points de fenêtre) ne tient plus dans une fenêtre : architecte, décors et décorateur dans une, actes, relecture et rendu dans la suivante ; quatre agents à la fois au plus ; un gros lot se lance juste après une remise à zéro, jamais au-delà de ≈ 85 %. Des agents déjà lancés continuent de consommer. Sur une limite de jauge la nuit : un réveil programmé à la remise à zéro, courts avant longs, jamais les crédits voix.
- **Tout dossier est chronométré** (`npm run chrono`) : `chrono <étape>` à chaque changement d'étape (`faits`, `script`, `decors`, `actes`, `relecture`, `brouillon`, `voix`, `passe`, `rendu`), `chrono agent …` à chaque notification de fin d'agent, `chrono jauge` au début, à mi-parcours et à la fin. Données dans `metrics/`.

Le squelette d'un épisode (`world.js` : `FIRST`, `POSE0`, `VIEW`, `BENCHED`, `STAGED`, `apply` ; `kit/lib/direct.js` ; `kit/lib/blocks.js`), les mesures et ce qu'elles ont appris : `docs/memoire/production-chaine.md`.

### Le script (`episode.json`)

Chaque beat = `{ id, text, vo, voAlt?, hold? }` ; `text` s'affiche (`*…*`, `+…+`, `[85|quatre-vingt-cinq]`), `vo` est le même texte **dirigé** — mêmes mots, même ordre. Plus `post` (`caption`, 5 `hashtags`, `pinned` ≤ 150 caractères, `keyword`), `cover`, `cues` (`beat`, `beat$`, `beat:mot`, `±s` : image **et** son lisent les mêmes repères), `sfx`, `duck`. Un repère `beat:mot` attrape aussi la forme dite des nombres et le début des mots : le vérifier sur la table de `npm run script`. Détail : `docs/memoire/script-et-voix.md`.

### La voix : une séance de doublage, et des crédits qui se respectent

Voix « Eric – Calm, Low & Reflective » (`9osbeK6KzhDRV0yX4rTq`) — **on reste sur Eric** (Merwan le redit le 06/11, contre une voix française native). **Accent français parisien, jamais autre chose** : sans langue imposée, le modèle devine l'accent depuis le texte et Eric a glissé vers le québécois par moments sur le CR02 ; depuis le 06/11 les modèles d'épisode portent `voice.language: "fr"` (envoyé en `language_code` par `voice` et `essai`). Modèle **`eleven_v4_turbo` à partir du 018** (moitié prix, « exactement pareil » à l'oreille de Merwan) ; les 001 à 017 restent sur `eleven_v4` (une reprise chez eux se paie au plein tarif). Exigence : **jouée, jamais monotone** — et jamais criée. On garde Eric dans son registre (ferme, posé, `[tense]` sans majuscules pour l'énergie).

- **Les crédits sont à Merwan.** Rien ne s'enregistre sans qu'il ait vu le coût et dit oui : `npm run voice` annonce l'estimation et s'arrête ; il faut `--budget <crédits>` pour dépenser, et seulement après son accord. `npm run credits` donne le solde.
- **Le tarif se lit, il ne se retient pas.** Avant d'annoncer un coût à Merwan : lancer la commande sans `--budget` le jour même et lui donner le chiffre qu'elle affiche, jamais un ordre de grandeur de mémoire. `--budget` est un **plafond sur ce qui est réellement facturé** (`spendGuard`). Le turbo est facturé ≈ 0,44 de l'estimation.
- **La recette en vigueur (courts)** : **le film en UNE requête**, une prise (`DEFAULT_TAKES = 1`), `stability` 0,4, **une balise au plus par beat et aucune au milieu d'une ligne** ; le relief de l'acte 3 vient de l'écriture (phrases de trois à six mots, des points là où l'on mettrait des virgules), pas d'une balise. Jamais trois phrases de suite sur la même balise. Toute nouvelle façon d'enregistrer s'écoute d'abord sur un passage de 20 à 30 s qui traverse une porte d'acte, jamais sur deux phrases.
- **Balises** : `[calm]` pour « Alors… on l'ouvre » ; `[tense]`, `[firm, matter-of-fact]` pour la menace ; `[curious]` pour l'autopsie (pas `[serious]` sur une menace) ; la chute `[firm, matter-of-fact]` — **plus jamais `[low, grave voice]`** (« il essaye de draguer ») ; jamais `[dramatic]` sur l'accroche ni avec un « ! » ; `[urgent]` avec un mot en MAJUSCULES crie : interdit. `[short pause]` pour une pause qui compte (`...` n'est joué qu'une fois sur deux). La dernière phrase s'écrit dans `vo` avec une virgule au bout. `speed` est ignoré : pour raccourcir, on coupe du texte. Table mesurée sur Eric : `docs/memoire/script-et-voix.md`.
- **Quatre tons, pas un** : MENACE ça presse ; « on l'ouvre » la rupture, calme d'un coup ; AUTOPSIE curieux, complice, plus lent ; RÉPONSE le pic, puis le relâchement ; chute ferme et nette ; CTA complices. `npm run voice` affiche la courbe de tension (`audio/vo.json` → `arc`) ; une séance notée `MÊME TON PARTOUT` ne se monte pas en film — sur les 021 à 030, ce verdict a été laissé à l'oreille de Merwan.
- **Une phrase ne va pas** → on réécrit **sa** ligne `vo` et on la reprend seule (`--retake <phrase>`), jamais une séance complète. Un choix qui doit tenir s'écrit dans `audio/picks.json`. **L'oreille tranche** : la cabine (`/voix.html?ep=<dossier>`) ; lire ses notes avant de toucher à la voix ; ne pas rendre pendant qu'il choisit. Vérifier que rien n'est coupé.
- **La clé de secours (`elevenlabs_secours`) n'est branchée nulle part**, et ne doit pas l'être sans sa décision. Les clés sont dans `.env` (jamais affichées, jamais committées). Le MCP ElevenLabs ne sert jamais pour la voix des films.

L'histoire de ces règles (tarif du 13/10, essai turbo, bancs, échec du 018) : `docs/memoire/voix-historique.md`.

### L'image

`kit/` est le moteur partagé (plateau, matières, overlays, `direct.js`, `blocks.js`, `figure.js`, `details.js`) ; un acte n'écrit que `st`, `shot`, `cut` (pose complète), `tl` sur des instants lus dans le script. Options `LOOK` dans `world.js` (`{ dof: 8, air: 0, finish: 1 }` sur un court) : `dof` **aux seuls gros plans**, toute autre pose dit `dof: 0` ; une option n'entre que si la planche avant / après montre un gain net à 270 px. Détail et pièges : `docs/memoire/kit-et-plateau.md`.

**La barre, c'est le 064** (Merwan, 07/12 : « ma meilleure vidéo… un banger total » ; « que ce soit banger tout le temps et que ça s'améliore à chaque fois ») : un héros reconnu, plein et peint, sous une vraie lumière (soleil bas, contre-jour), dans un vrai lieu ; le néon seulement pour ce qui change d'état ; les rayons X seulement pour voir dedans. Chaque court se compare à `docs/standard/064-planche*.jpg` avant les actes et avant le rendu, et ne recule pas : `docs/standard-064.md` (les huit points), à lire par l'architecte, les décors, le décorateur, les actes et le chef de production. **Jamais de recul (17/12, après le 076 : « on devient paresseux »)** : « un cran sous le 064 » n'est plus une issue — on reprend, ou Merwan l'apprend avant le brouillon ; `npm run camera` ✗ (plus de 10 % d'image quasi fixe, ou une plage fixe de 1,5 s) bloque le brouillon ; jamais un membre sans corps ni une main « pâte à modeler » en gros plan ; l'accroche montre le lieu dès la première seconde (`docs/standard-064.md` → « Jamais de recul »).

**Pour que ça ne fasse jamais amateur** et **net et fluide** : `docs/memoire/regles-image.md`, à lire par tout agent de décor, de décorateur ou d'acte. L'essentiel : le sujet est le plus lisible du cadre (sombre **sur un halo**, ou clair sur sombre ; jamais sombre sur sombre) ; un mécanisme de trois quarts, jamais de face ; une coupe se pose quelques images **avant** sa phrase ; le mécanisme suit **la voix** ; plus d'un quart de tour en une seconde est une **coupe** ; ce qui ne sert pas au plan est **invisible**. Un rendu ne se livre pas avec une image parasite non voulue (`qa`).

### Avant de livrer

- `npm run review` : chaque vignette se lit, la première image arrête le pouce, la dernière est identique à la première.
- `npm run check` passe (au contrôle de contraste, un même texte en défaut à deux instants compte comme une erreur) ; `npm run qa` confirme la voix calée et le niveau.
- Merwan a écouté la voix dans la cabine (au moins l'accroche et les trois CTA).
- Le MP4 fait ≥ 60 s.
- Ne montrer à Merwan que des images dont on est fier : un essai technique raté se corrige avant, pas devant lui. Il voit `renders/` et le panneau du navigateur : les planches de travail sortent avec `--out` dans un dossier temporaire ; dès qu'une vraie image existe, on la lui envoie. L'outil d'écriture ouvre tout `index.html` écrit dans son panneau navigateur : écrire les pages par script.

**Hors de chez lui**, les films passent par la conversation (30 Mio par fichier : `npm run phone`) ; ne pas ouvrir le PC à Internet. **Ce qui est en ligne** se lit dans `metrics/publication.json`. Le bureau sert `front/` tel quel : on construit à côté (`front/next.*`, port 4174). Détail : `docs/memoire/publication.md`.

**Chaque itération, on scale** (Merwan, 06/12) : aucun film ne sort « comme d'habitude ». Chacun porte **un pari** — un seul changement nommé par rapport au précédent (structure, première image, durée, sujet, heure…) —, écrit dans `metrics/iterations.md` avant la sortie, relevé à 3 jours, et son verdict (on garde / on jette) entre dans la recette avant le film suivant. Étude d'origine : `docs/etude-de-cas-2026-12-06.md`.

**Après publication** : 24 à 48 h après la mise en ligne, demander à Merwan la courbe de rétention et les chiffres (vues, durée moyenne, % qui finissent, abonnés gagnés) ; ils vont dans `metrics/audience.json` (`npm run metrics` en tire les ratios). L'épisode suivant s'écrit avec ça sous les yeux. Ce qu'on en a tiré jusqu'ici : `docs/memoire/audience.md`. On ne reposte jamais un dossier publié : l'ordre de la grille fait la DA.

## Le format long (YouTube)

Des longs de 9 à 14 minutes, 16:9, numérotés `L01`, `L02`… — « un vrai rendu pro », « un vrai but » : le spectateur repart avec de vraies connaissances. D'abord « comment c'est fait » (L01 le pare-brise), puis un lieu où tu n'entres jamais (L02 le poste haute tension) : **ce n'est pas une série** — jamais « série » ni « Accès interdit » face au public. Ses critères pour choisir un long : varier, universel, technique, de la matière, fait réagir et apprendre, très visuel.

- **La DA, transposée** : 3D aux rayons X, l'objet plein ; à chaque étape, sa menace ; l'acte 3 est le test ; « Alors… on l'ouvre » garde sa place. Le réel entre comme **pièce du dossier** (brevet, règlement, photo du domaine public vérifiée) ; jamais d'images de stock ni de vidéos d'autres chaînes.
- **La rétention d'abord** : la promesse du titre et de la miniature dite dans les 30 premières secondes ; pas de sommaire dit ; **chaque chapitre finit sur une relance** ; **coupures pub** (`"midroll": true`) juste après un fil laissé ouvert ; jamais de remplissage. Un nouveau plan toutes les 5 à 10 s ; **chaque coupe est un raccord** (forme, objet, mouvement).
- **La fin d'un long n'annonce pas le sujet suivant** : un rendez-vous, sans date ni sujet, puis la boucle.
- **Titres, miniatures, descriptions : c'est moi qui les gère.** La miniature fait 70 à 99 % du travail ; les titres « limite putaclic mais fidèles ».
- **Un seul titre, une seule miniature, une seule description (Merwan, 12/11, à partir du L07)** : plus de test A/B, plus de `thumb2` / `thumb3` ni de `titleAlts` — trois variantes coûtaient trois fois pour « les mêmes stats ». Tout le travail va sur l'unique version, et « il faut que vraiment les trois soient parfaites », **la description surtout** : ses deux premières lignes (le mot cherché dans une phrase qui donne envie, puis l'accroche), les chapitres, les sources, la question du commentaire. La miniature se choisit toujours sur une planche de candidates, mais une seule sort. `npm run script` signale toute variante.
- **La voix du long** : turbo, un narrateur qui raconte ; une requête par chapitre (`voice.parts` ; 10 000 caractères au plus par requête) ; `[conversational, curious]`, `[warm, conversational]`, `[curious]` en rotation, `[amused]` sur quatre paradoxes au plus, `[calm]` pour « on l'ouvre » ; jamais `[firm, matter-of-fact]`, `[thoughtful]`, `[urgent]`, `[dramatic]`, `[ominous]`, `[low, grave voice]`, ni `[tense]` hors de l'accroche, ni `[serious]` au test.
- **Les recettes, à lire avant tout long** : `docs/recette-long.md`, `docs/recette-long-image.md`, `docs/recette-long-retention.md`. Version longue : `docs/memoire/long-reference.md` ; L01 à L04 : `docs/memoire/dossiers-longs.md`.

**Depuis le rush du 29/10 (`docs/plan-rush-youtube.md`), deux formes de plus sur YouTube** : **l'affaire réelle** (un long de 12 à 14 min sur un vrai jour où un plan de sécurité a été mis à l'épreuve, reconstitué en 3D à l'heure réelle, qui finit sur ce qui te protège depuis ; jamais d'extraits d'autres chaînes : le réel entre comme pièce du dossier — `docs/recette-long-affaire.md`) et **la compilation** (`Cnn` : nos courts rendus, une voix neuve qui les relie en une histoire — `docs/recette-compil.md`). Et toujours un court par jour.

**Les promos des longs** sont des courts hors-série (`HSnn`), faits par l'agent `promo` (`.claude/agents/promo.md`, `docs/recette-promo*.md`) : ne pas spoiler le long, frustrer, garder la boucle et « on l'ouvre » ; le long et ses liens d'abord, la promo ensuite.

## Index : où trouver le reste

| Pour… | Lire |
| --- | --- |
| écrire un script court | `docs/recette-script.md` ; justifications et citations : `docs/memoire/regles-recit.md` |
| organiser un dossier, ses agents, sa jauge | `docs/recette-agents.md`, `docs/memoire/production-chaine.md` |
| monter un acte | `docs/recette-actes.md`, `docs/<ep>-actes.md`, `docs/<ep>-actes-maj.md` |
| le son d'un court (banque `kit/sons/`, `npm run sons`, `monteur-son`) | `docs/recette-son.md` |
| habiller un décor | `docs/recette-decorateur.md` (catalogue `kit/lib/details.js`) |
| passer un film dans Blender en rendu « schéma » (pièce nommée en avant, coupes craie, halo ; pilote 079 du 17/12) | `docs/recette-blender-schema.md`, `kit/blender/sdb/schema.py` |
| réutiliser un décor | `docs/catalogue.md` (vignettes `docs/catalogue/`, promotions `docs/catalogue-promotions.md`), puis `docs/memoire/dossiers-*.md` |
| les règles d'image | `docs/memoire/regles-image.md` ; le kit et ses pièges : `docs/memoire/kit-et-plateau.md` |
| préparer une séance voix, une reprise, un banc | `docs/memoire/script-et-voix.md` (table des balises) ; l'histoire : `docs/memoire/voix-historique.md` |
| livrer, envoyer au téléphone, le bureau | `docs/memoire/publication.md` |
| les chiffres d'audience et ce qu'ils disent | `docs/memoire/audience.md`, `metrics/audience.json` |
| un long ou une promo | `docs/recette-long*.md`, `docs/recette-promo*.md`, `docs/memoire/long-reference.md`, `docs/memoire/dossiers-longs.md` |
| une affaire réelle (un long sur un vrai jour) | `docs/recette-long-affaire.md` |
| une compilation (nos courts + une voix neuve) | `docs/recette-compil.md` |
| la veille YouTube des longs (vidéos hors norme ailleurs, sujets, lire la courbe d'un long) | `docs/recette-veille-youtube.md`, agent `veille` |
| l'état et les leçons d'un dossier court | `docs/memoire/dossiers-001-017.md`, `docs/memoire/dossiers-018-030.md` ; les nuits : `docs/journal/` |
| proposer la suite (sujets faits, écartés, demandés) | `docs/memoire/sujets.md` |
| le rush YouTube (4 000 h avant le 31/01/2027 : rythme, affaires réelles, compilations, stock de courts) | `docs/plan-rush-youtube.md` |
| faire grandir TikTok (10 k), l'argent (plan du 03/11) | `docs/plan-scale-novembre.md`, relevé `metrics/exports/2026-11-03/releve.md` |
| le plan en vigueur (26/11) : titre-choc, version TikTok, test du partage, point du 03/12 | `docs/plan-scale-decembre.md`, relevé `metrics/exports/2026-11-26/` |
| **le cap TikTok (09/12) : le seul chiffre qui juge, ce qu'on ne fait plus, deux paris au plus jusqu'au 18/12 — à relire avant chaque lot** | `docs/cap-tiktok.md` ; faire commenter (routine du soir, question, relevés) : `docs/plan-commentaires.md`, `docs/equipe-tiktok/` |
| **pourquoi TikTok a floppé sur les 071 → 079, et le test des 080 → 086** (22/12) | `docs/etude-2026-12-22.md`, relevé `metrics/exports/2026-12-22/` |
| faire s'abonner sur TikTok (08/12 : profil en listes, story Instagram chaque soir, réponses, banque des demandes) | `docs/plan-tiktok-conversion.md`, `docs/demandes.md` |
| le format « Compte à rebours » (CRnn : un vrai jour à la seconde en ≈ 65 s, une narratrice, pilotes en réels d'essai Instagram) | `docs/recette-compte-a-rebours.md` |
| les passes « scale » du 21/10 | `docs/scale/` |
| emmener Instagram vers les longs YouTube (bio, stories de lien, légendes, mesure) | `docs/recette-pont-instagram-youtube.md`, `npm run pont`, `metrics/pont.json` |
| le format court « éclaté » (Enn : l'objet seul qui s'ouvre et se referme en 20-25 s, textes de schéma et voix d'Eric, TikTok et Shorts, en plus du film de 20 h) | `docs/chaine-eclate.md` (pas à pas, agent `eclate`), `docs/recette-eclate.md` (les règles), planche de référence du pilote (E90, le groupe de sécurité, qui ne sort pas : le premier éclaté publié est E01) `docs/standard/eclate-pilote-planche.jpg` |
| un fait sourcé | `docs/faits/<ep>-*.md` et `<ep>-contre-verification.md` |
