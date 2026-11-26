# HS08 — la promo du L08 (lentille de contact) : état

- 25/11, ≈ 22:15 → 22:45 : agent `promo`, script et devis seulement (le L08 n'est pas rendu : sa 3D se monte cette nuit). Rien dépensé, aucun agent, aucune 3D ; rien touché dans `episodes/L08-*` ni `docs/L08-*`.
- Dossier créé : `npm run new -- HS08 lentille-de-contact "Lentille de contact"` → `episodes/HS08-lentille-de-contact/`. `serie` hors-série, actes « 01 Menace / 02 L'usine / 03 Rendez-vous ».
- `npm run script -- HS08` : **rien à signaler**. 207 mots affichés ; estimé 93,7 s brut (l'outil compte ≈ 35 % de trop) ; au débit réel de HS05 (0,31 s par mot, 223 mots → 69,7 s) ≈ **65 s**. Mot-choc « respire » ≈ 0,7 s ; A·B·C en 29 mots ; scène 28 ; morceau 59 ; test 23 ; commentaire 21 ; rendez-vous 11.

## Le script, en bref

- **A·B·C** : « Ton œil *respire*. Tu poses un *plastique* dessus. » / « Sans vaisseau sanguin, ta cornée prend son oxygène dans l'air. » / « Chez toi, un liquide ne doit jamais toucher ta lentille. Lequel ? » — la C est celle du L08 (fil `du`), jamais payée ici.
- **Scène** : le mur entre l'œil et l'air, la cornée qui gonfle, « souvent plus fin qu'une feuille de papier » → « Alors… on l'ouvre. » (l'éclaté de la lentille du L08).
- **Morceau payé** : fil `bulle` — une goutte de 60 µL entre deux coques, une seule bulle et la lentille naît trouée, la deuxième coque descend sous vide (« moins d'un centième de l'air ambiant ») : sans une bulle (`paye`). Puis le tunnel UV fige le liquide ; relance « un œil qui ne pardonne rien ».
- **Test joué en entier** : la caméra, l'anneau de lumière, la bulle qui brille, le bord ébréché, « Rejetée ». Le L08 garde le pourquoi (`reponse`), l'oxygène qui bloque la réaction (`oxygene`, `azote`), comment l'air traverse (`mur`, `silicone`), Wichterle, le bain, l'autoclave, la chute, « derrière ton œil ».
- **Commentaire** : « Et ce liquide, interdit sur tes lentilles de contact : tu le croises tous les jours… ou presque jamais ? » (dit le mot cherché). **Rendez-vous** : « Le film entier, dix minutes : notre chaîne YouTube, lien en bio. » **Boucle** : « Et sous ce plastique, ton œil… » → « Ton œil respire. »

## Devis du 25/11 (sans `--budget`)

- `npm run credits` : 169 147 crédits restants sur 193 087 (remise à zéro le 15/12).
- `npm run voice -- HS08` : 1 prise turbo, une requête, **≈ 726 crédits** → `--budget 750`.
- `npm run sons -- HS08` : 4 sons du sujet, tous repris du L08 (`L08-goutte-dose`, `-moules-ferment`, `-tunnel-uv`, `-rejet-souffle`, faits à 22:08) : **0 crédit** à fabriquer + réserve 99 (seulement si le monteur son en a besoin).

## EN ATTENTE du oui de Merwan

L'accroche et le script, puis la voix (750). Ensuite : `npm run voice -- HS08 --takes 1 --budget 750`, lire les drapeaux (« on l'ouvre » traîne ?), puis l'image quand le L08 est monté.

## À savoir pour la suite

- **L'image n'existe pas encore** : chaque phrase suppose un plan du L08 (lentille sur l'œil et mur d'air, cornée qui gonfle, éclaté de la lentille, buse et goutte, deux coques sous vide, tunnel UV, caméra et anneau de lumière, jet d'air du rejet). À vérifier sur ses décors dès qu'ils sont montés ; si l'un manque, réécrire la phrase plutôt que modéliser. **Aucune image d'eau, de robinet ni de douche** sur la C et le commentaire (ce serait la réponse).
- La couverture (`cover`) garde la caméra du modèle : à poser sur l'éclaté de la lentille du L08 ; le pied « 9 min 50 » vient de la voix du L08 (590 s), à relire sur son rendu, comme « dix minutes » dans le rendez-vous.
- `post.instagram` et `post.youtube` sont écrits directement dans `episode.json` : `scripts/posts.mjs` n'a pas été lancé (il réécrit les `episode.json` de tous les dossiers listés, L08 compris si on l'y ajoute). L'entrée `"HS08-lentille-de-contact"` est à y ajouter à l'étape (d).
- Sortie : le L08 public le 26/11 à 18 h (sinon le 27/11), liens posés, HS08 vers 19 h 30, et **pas de court à 20 h ce soir-là** (`post.lien`).
- Jauge non relevée (`chrono jauge` demande les chiffres de /usage, que l'agent ne voit pas).

## HS03 et HS04 (promo-1 § 1.4, TikTok seul)

Relevé du 03/11 (`metrics/exports/2026-11-03/releve.md`), à 7-11 jours et non à 48 h. HS03 : 564 vues ÷ médiane 6 742 des courts du 19 au 25/10 = **0,08** (sorti le soir du 027, 20 k). HS04 : 2 931 ÷ médiane 3 066 des courts du 26/10 au 01/11 = **0,96** (1,7 avec la médiane du relevé, qui écarte le 031). Instagram et Shorts : aucun chiffre par promo dans le dépôt, la règle ne s'applique pas.

## 26/11 — voix enregistrée
- ≈ 03:40 : OUI de Merwan (« Oui, les deux »). `npm run voice -- HS08 --budget 750` : 1 prise turbo, 14 beats, voix montée 70,8 s (film 71,2 s), **facturé 319 crédits**. Solde 168 828. Verdict MÊME TON PARTOUT (laissé à l'oreille de Merwan). « on l'ouvre » : 1,22 s, 12,1 l/s (dans la plage), drapeau **« pause non jouée »** (souffle 0,16 s pour 0,2 attendu) : Merwan juge en cabine ; une reprise (`--retake ouvre`, devis du jour 535 pour 3 reprises, ≈ 180 pour une) se décide et se fait dans la conversation principale, jamais par un agent.
- `scripts/posts.mjs` : entrée HS08 ajoutée et passée (titre 90 car., légende Instagram 563 car., tout tient).
- 3D : agent `promo` neuf lancé ≈ 03:45 pour l'étape (c), de la première image à `cover` et `phone`. Le L08 est re-rendu en même temps (son de douche ajouté), jusqu'à ≈ 04:00.

## 26/11 — l'image (étape c), ≈ 03:45 → 04:25, agent `promo` seul (aucun agent lancé)
- Le L08 a fini son rendu à 03:57:20 (590,5 s : « 9 min 50 » et « dix minutes » tiennent ; `posts.mjs` non relancé). Rien touché dans `episodes/L08-*`.
- **Monde** : `src/world.js` importe le monde du L08 tel quel (œil, lentille, machines, habillage ; ni `main.js` ni `c*.js` du L08), poses recadrées 9:16 dans `VIEW`. `model.js` du modèle retiré. En-tête : le lieu ou l'étape (« Ton œil », « Étape 01/05 »… « Contrôle », `S.step`) et l'oxygène là où le long le source (100 % l'œil nu, « < 1 % » sous la cloche) ; sur `youtube` : « Film 9 MIN 50 · Réponse Sur YouTube ».
- **Première image** (planche de quatre, `.cache/planches/HS08/candidates.jpg`) : h1, l'œil de profil, la lentille posée, l'oxygène qui entre (l'image 0 du L08), cadre C de quatre (`h1-cadres.jpg`). h3 (doigt) cachait la lentille ; h4 (miniature) se lisait comme un bol ; h5 (goutte) éclairée à 3 %. Un clignement dès 0,12 s + une poussée : mouvement de la première demi-seconde 6,9.
- **Plans** : A' la lentille de face sur la cornée ; B la cornée nue ; C la lentille sur le bout du doigt (vue de dessus) ; scène : la lentille va du doigt à l'œil, coupe (l'oxygène bloqué, la cornée gonfle), puis le banc : le centre de la lentille en coupe à côté de la tranche du papier (travelling). « on l'ouvre » : l'éclaté sur « on ». Usine : les deux coques en coupe, la goutte qui tombe dans la creuse (+ `keyFigure` 60 microlitres), la coque bombée qui descend, la bulle et le trou, la cloche à vide, « sans une bulle » (payé), le tunnel UV, la miniature (la prise), le poste de contrôle, l'objectif vu de dessous (« un œil… », « Une caméra »). Test joué en entier : la cuvette en lumière rasante → l'anneau, la bulle qui brille, le bord ébréché, « Rejetée », le jet d'air chasse la lentille hors du cadre (sans plan large : un large du rejet recadré 9:16 se lisait en blocs gris). Commentaire : la lentille seule sur son halo sous le duel (« Tous les jours » / « Presque jamais »). Rendez-vous : la miniature sous UV + `filmTitle` « La lentille de contact ». Boucle : retour sur l'œil de profil ; le temps du monde repart à −(fin − toloop) à la coupe pour que l'oxygène retombe où il était à l'image 1 (écart de boucle 1,2).
- **Son** : 18 ponctuels (signature, 4 sons du sujet repris du L08 : goutte-dose sur la goutte qui se pose, moules-ferment quand la coque s'assied, tunnel-uv quand les tubes s'allument, rejet-souffle après « Rejetée » ; whooshes sur les coupes de lieu, `drop` avant le rejet), `amb-usine` sous l'usine. Aucun crédit, réserve intacte.
- **Livré** : `renders/HS08-lentille-de-contact.mp4` (71,2 s), `-couverture.png` (la vue éclatée, choisie sur `couv-planche.jpg` à 270 et 130 px), `-iphone.mp4` (28,9 Mio). Le brouillon est rangé dans `.cache/planches/HS08/`.
- **qa (final)** : voix calée (0 ms), −14,06 LUFS, aucune image parasite, première demi-seconde 6,9, aucune plage lente avant 25 s, aucun son sur un mot, noir 0 s, appel au long en 3,0 s, écart de boucle 1,2. En dessous de la cible : 7 attaques de téléphone de 0 à 25 s (cible ≥ 8). `check` passé (contraste : un seul instant, 3,96 s, les mots de la carte d'accroche en train d'apparaître).
- **Un cran en dessous** : l'objectif vu de dessous (47,7 → 50,4 s) se lit comme un disque plus que comme une caméra ; le tunnel UV (41,1 → 42,9 s) est un plan large aux rayons X ; la cornée nue (B, 3,4 → 6,4 s) ressemble au plan d'avant (la lentille de face).
- 04:35 — conversation principale : livraison vérifiée (trois fichiers dans `renders/`, planche de contrôle à 0,1 · 14 · 30 · 45 · 58 · 70,8 s : tout se lit, la dernière image retombe sur la première). Couverture (vue éclatée) **gardée** : c'est moi qui tranche les couvertures. Agent `promo` : 478 k, 141 appels, 42 min. Restent à Merwan : l'écoute de « on l'ouvre » (garder ou reprendre ≈ 180 annoncés) et la publication (L08 18 h, HS08 ≈ 19 h 30, vidéo associée → L08).
