# 082 — Contre-vérification du script (sapin qui s'embrase)

Relu : `npm run script -- 082` + `beats[].vo` + dossier de faits. Beat `abo` ignoré (« À FAIRE », voulu). 9 requêtes web utilisées sur 12.

## Verdict

**3 phrases à corriger sur 14** (une vraie : la chute ; deux légères : l'accroche et « zéro »). Le reste tient. Aucune ne rallonge le film (un mot de plus au pire, voir budget).

## Points demandés

### 1. La chute, « Passé douze heures sans boire, sa coupe se bouche » : FAUX tel quel

Le « 12 h » du dossier est mal rattaché. Ce que disent les sources :

| Source | Ce qu'elle dit | Niveau |
| --- | --- | --- |
| Penn State Extension | « coupé il y a moins de 12 h : pas besoin de recouper ; au-delà, recouper pour améliorer l'absorption ». C'est un délai **entre l'abattage et la mise en place**, jamais un délai « sans boire chez toi avant que la coupe se bouche ». La page ne dit même pas que la coupe se ferme. | P (relue) |
| Purdue (FNR) | « environ 6 à 8 h après la coupe, les cellules vivantes commencent à mourir » ; « si le sapin manque d'eau, les cellules du bout exposé se bloquent et l'absorption ultérieure est empêchée » ; recouper si pas en place sous 6-8 h | P |
| NC State (Christmas Trees) | sapin stocké à sec après une coupe fraîche : bonne absorption encore 1 à 2 jours, puis « elle décline » ; recouper si sec **plus de 3 jours**. Ne parle pas de coupe « scellée ». | P |
| Michigan State, Penn State | l'eau ne doit jamais passer sous la base du tronc | P |
| Chastagner (WSU), via presse | « si le niveau passe sous la base assez longtemps, même en remettant de l'eau il ne boira plus » (pas de durée) | S |

Conclusion : **aucun délai commun** (6-8 h, 12 h, 1 à 3 jours selon la source et selon ce qu'on mesure). Le mécanisme, lui, est solide pour Purdue [P] et Chastagner [S] : coupe à sec, bout bloqué, le sapin ne boit plus (ou beaucoup moins) même si on remet de l'eau. « Ne boit plus du tout » est trop fort (NC State : l'absorption « décline »). Donc : **on retire le chiffre**, on garde le fait, sans cause (résine ou air).

**Remplacement (chute)** : « Ton sapin peut avoir soif les pieds dans l'eau. Une fois à sec, sa coupe se bouche. » (7 mots au lieu de 8.) Le paradoxe « soif, les pieds dans l'eau » reste porté par la phrase d'avant, sans durée. Vo : `[firm, matter-of-fact] Ton sapin peut avoir soif les pieds dans l'eau. Une fois à sec, sa coupe se bouche.`
Cohérence : `comment` dit « l'eau au-dessus de la coupe » (jamais sous la base), `repos` dit « S'il ne boit plus, il sèche » : les trois lignes se tiennent.
Image : ne pas afficher « 12 h » ; ne pas colorer la coupe en « résine » ni en « bulle d'air ».

### 2. « Chez ton voisin, le même s'éteint tout seul » / « Trente secondes : un brasier » (NIST TN 2131, relu en texte)

- **31 s** : tient. « Peak HRR 7362 kW reached 31 s after ignition », sapin sec. « Brasier » = ordre de grandeur, acceptable. La phrase de l'accroche ne dit pas « sec » : c'est le « Le tien, c'est lequel ? » qui ferme le sens, acceptable.
- **Mais** : un seul sapin sec, un seul arrosé, **sans répétition** ; le NIST écrit que les résultats « ne doivent pas être extrapolés » (salon-maquette, source d'allumage : allumettes à fil chauffant). L'arrosé : 3 tentatives, 2 premières sans flamme durable, 3e avec **deux** pochettes d'allumettes placées sur la zone la plus sèche : la flamme grandit un instant puis « s'éteint seule » (pic 6,7 kW à 71 s). « S'éteint tout seul » dit comme une loi générale vient d'un essai. D'où la correction légère (« peut »).
- **Sec = jamais arrosé depuis la coupe**, arbres coupés 4 semaines avant l'essai (TN 2131). Le film ne dit pas « jamais arrosé » avant « Le sec » : « sec » suffit, mais le chiffre 31 s ne vaut pas pour un sapin « un peu moins arrosé ».
- « Trente secondes » (accroche) puis « trente et une » (réponse) : cohérent (le premier est le dire des pompiers, le second la mesure).

### 3. Principe

- « Avant de brûler, l'aiguille doit changer son eau en vapeur : ça mange la chaleur » : **physique correcte** (l'eau doit chauffer et s'évaporer avant que le bois brûle, ce qui absorbe de la chaleur). Tient.
- « moins de dix pour cent d'eau » : NIST 2010 (page relue) : « moisture content of the other tree's needles is less than 10 percent », **un Fraser**, base de calcul non définie. Le NIST 2020 (Douglas, TN 2131) ne donne aucun taux. À l'oreille le chiffre tient (c'est ce qu'un spectateur retient) ; **réserve** : c'est la mesure d'une démonstration NIST, pas un seuil de sécurité (voir « à ne pas dire »). Aucun changement de mot nécessaire ; l'image ne doit pas afficher « seuil » ni une jauge qui donne 10 % comme limite sûre.
- « L'eau du pied monte par les canaux du bois » : **tient** (xylème, trachéides). Piège d'image : ne pas montrer les canaux **résinifères** comme chemin de l'eau ; ce sont d'autres canaux. Piège de voix : « Sa porte d'entrée, le **cœur** : la coupe du tronc » : « cœur » ici = le cœur du système (signature), mais à l'oreille d'un professionnel « cœur du tronc » = duramen, qui ne conduit pas l'eau. L'image doit mettre l'entrée de l'eau sur l'anneau clair (aubier) de la coupe, pas au centre.

### 4. Consignes de sécurité

- « Une guirlande a lâché. Tout le monde dehors. » : **tient** : une guirlande défectueuse est la cause citée par Groupama, Que Choisir, ministère ; « sortir de la pièce / du logement » est la consigne reprise partout (Groupama, ville de Paris, Allianz). Le film ne dit pas d'appeler le **18** (omission, pas erreur). « Un seul frein » : légère exagération de récit (extincteur et alerte existent), acceptable car la scène dure 30 s, sans correction.
- « Plie une aiguille. Cassante : sors-le. Sinon, l'eau au-dessus de la coupe. » : **tient**. Penn State (relue) : « si les aiguilles cassent facilement ou tombent dans la main, l'arbre est sec et doit être retiré » ; eau jamais sous la base du tronc (Penn State, MSU). Réserve : le test « plier » (plutôt que « passer la main ») est la version courante, mais je ne l'ai pas relue à la source ; le geste est sans danger et la logique PSU est la même. Source française officielle de « sors-le » : non trouvée (Groupama / sante.fr disent « vérifier que les aiguilles ne sont pas sèches », « arroser régulièrement ») : [S].

### 5. « S'il ne boit plus, il sèche : décoré, allumé. »

**Tient, clair.** « Il ne boit plus » → « il sèche » est vrai (aiguilles sèches sans eau). « Décoré, allumé » = à l'oreille « avec ses guirlandes allumées » : un néophyte comprend, c'est le danger de la scène. Un peu télégraphique mais la phrase suivante (« Pour garder le tien du bon côté ») continue le raisonnement. Rien à changer.

## Phrase par phrase

| Beat | Verdict |
| --- | --- |
| accroche | **à corriger (léger)** : « le même s'éteint tout seul » = un seul essai (voir 2). |
| promesse | tient. « Tout s'est joué sous le tronc » = l'eau, vrai ; la question ferme le C. |
| scene | tient (voir 4). |
| ouvre | tient (signature intacte). |
| eclate | tient avec pièges d'image (voir 3). |
| principe | tient (voir 3), réserve sur « dix pour cent ». |
| repos | tient (voir 5). |
| seuil | tient. |
| zero | **à corriger (léger)** : « même flamme » est faux : l'arrosé a reçu une source plus grosse (2 pochettes d'allumettes, placées sur la zone la plus sèche) et 3 essais ; ce qui est identique, c'est la pièce-maquette. L'erreur joue contre le film (l'arrosé est testé plus durement), mais l'image ne doit pas non plus montrer « la même flamme ». |
| reponse | tient (31 s = pic du sec ; arrosé : la flamme grandit un instant puis s'éteint). « Mégawatts » : unité que le néophyte ne sait pas situer ; le chiffre géant doit porter le « 7 000 000 W vs 6 700 W » ou un simple rapport « mille fois moins » (calcul 7362 / 6,7 ≈ 1 100, noté dans le dossier). |
| chute | **à corriger (fond)** : « douze heures » (voir 1). |
| comment | tient (voir 4). |
| like | tient (éteindre les guirlandes la nuit : sante.fr, ministère). |
| abo | ignoré. |
| boucle | tient. |

## Phrases de remplacement

- **accroche** : « Ton sapin prend feu. Trente secondes : un brasier. Chez ton voisin, le même peut s'éteindre tout seul. » (+1 mot ; neutre si le budget est serré : l'accroche reste à 28 mots environ, A·B·C intacts.) vo : `[tense] Ton sapin prend feu. Trente secondes : un brasier. Chez ton voisin, le même peut s'éteindre tout seul.`
- **zero** : « Zéro. Un vrai essai : deux sapins, même pièce. » (même longueur ; « même pièce » = la maquette de salon identique, vrai). vo : `[firm, matter-of-fact] Zéro. Un vrai essai : deux sapins, même pièce.`
- **chute** : « Ton sapin peut avoir soif les pieds dans l'eau. Une fois à sec, sa coupe se bouche. » (−1 mot). vo : `[firm, matter-of-fact] Ton sapin peut avoir soif les pieds dans l'eau. Une fois à sec, sa coupe se bouche.`

Budget : −1 (chute) +1 (accroche) = 0, le film reste à 184 mots. Si l'accroche ne doit pas bouger, garder le texte d'origine : la phrase reste défendable parce que « zéro » dit « un vrai essai » juste après.

## Pour l'image (le chapitre unique du court)

La phrase la plus difficile pour la 3D : « L'eau du pied monte par les canaux du bois » (eclate) : l'eau doit monter dans l'anneau clair (aubier) depuis la coupe, pas par la résine ni par le centre ; la voix ne doit pas laisser croire que l'eau monte « toute seule » ni que la coupe se referme au bout de 12 h (aucun chiffre d'heures à l'écran). Sur `zero`/`reponse` : deux départs de feu ne doivent pas être montrés « identiques » (le dossier interdit d'ailleurs de montrer la façon d'allumer).

## Reste ouvert

- Cause du bouchon (résine ou air) : aucune source sur *Abies* / Douglas. La voix dit « se bouche », jamais la cause.
- Délai de fermeture : 6-8 h (Purdue), 12 h (PSU, pour recouper), 1-3 jours (NC State). Non tranché, donc retiré.
- Source française officielle pour « Cassante : sors-le » : non trouvée.
- NIST 2010 : base de calcul du « moins de 10 % » non définie.
- Fait « 155 incendies par an aux États-Unis » : non utilisé dans le film, rien à vérifier.
- Le film ne dit jamais « appelle le 18 » : choix d'écriture, pas une erreur.

Sources relues : Penn State Extension (caring-for-your-cut-christmas-tree), Purdue FNR (extension, post 5884), NC State Christmas Trees (maintaining-freshness), NIST TN 2131 (PDF, texte extrait), NIST 2010 (page vidéo), résultats Groupama / sante.fr / Futura / MSU / UPI (vus en résultats, non relus en entier).
