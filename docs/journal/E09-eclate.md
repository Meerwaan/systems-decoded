# E09 : le compteur d'eau, à remplacer (proposition du 23/12, à valider par Merwan)

**Pourquoi** : avec un compteur, il n'arrive rien à personne. Une étoile tourne, une facture monte : aucun accident visible en 1,5 s, aucun geste engagé, et le mécanisme ne répond à rien. Le forcer donnerait un E01 de plus. Rien n'est modélisé (seul le modèle est dans le dossier) : on ne perd que les faits, gardés dans `docs/faits/E09-compteur-d-eau.md`.

**Remplaçant proposé : le bouchon sécurité enfant** (déboucheur, Javel). Tout le monde en a un sous l'évier.
- Image 0 : en plein jour sous l'évier, placard ouvert, doudou par terre, le flacon couché, le bouchon qui tourne, tourne… et claque dans le vide.
- Le mécanisme l'empêche : deux bouchons l'un dans l'autre ; sans appuyer, les dents glissent (clic-clic) ; on appuie, elles s'engagent et le bouchon s'ouvre.
- Dénouement : le bouchon n'a pas bougé d'un millimètre sur le flacon. Puis la boucle.
- Peu de pièces, donc vite fait ; le clic est déjà un son doux.
- À vérifier avant tout script (agent `faits`) : la part d'enfants qui y arrivent quand même dans l'essai de la norme ISO 8317, et l'obligation sur ces produits. Rien de cela n'est lu à la source aujourd'hui. Dire aussi qu'il retarde, qu'il ne remplace pas le placard fermé.

**Réserve** : le briquet à sécurité enfant (même idée, plus petit, déjà plus vu).

---

# E09 — Le compteur d'eau : journal (orchestrateur)

Sortie prévue : lundi 28/12 à 22 h (`metrics/calendrier.json`, ligne ajoutée le 21/12).

## État au 21/12, 22 h
- Faits faits : `docs/faits/E09-compteur-d-eau.md` (30 requêtes).
- Dossier créé : `npm run eclate -- new E09 compteur-d-eau "Le compteur d'eau"` (encore le modèle de la vanne, rien de modélisé).
- Agent `eclate` PAS lancé (Merwan redémarre Claude pour une mise à jour, après les films de jeudi). Reprise : lancer l'agent `eclate` avec la consigne ci-dessous, puis relecture de la planche, `eclate -- E09 check`, `eclate -- lot E09`. Aucun crédit.

## Tranché
- **Type** : jet unique, DN15, L 110, cadran sec, entraînement magnétique. Le plus lisible en 3D (un injecteur, une turbine). Jamais « le plus courant de France » (aucune donnée de parc).
- **Accroche** : « Tout est fermé » / « Pourquoi il / *tourne* ? » — le mot « compteur » visible dès l'accroche (ligne de contexte). Angle fuite + geste du soir, pas « il ne mesure pas l'eau » (déjà fait ailleurs).
- **Organes** : ① la turbine ② l'aimant (à travers la paroi, cadran au sec) ③ le témoin (étoile).
- **Chiffre** : « Dix litres par heure : *400 €* par an » = calcul 10 × 24 × 365 = 87,6 m³ × 4,69 €/m³ (SISPEA 2023) ≈ 411 €. Écarté : le goutte-à-goutte à 5 l/h / 200 € (sous le débit de démarrage ≈ 7 l/h, le compteur peut ne pas le voir).
- **Couverture** (piste) : « Ton compteur d'eau / *tourne* encore ? »

## Points fragiles
- Le témoin : aucune notice lue ne le décrit (nom, forme, couleur, axe) → reconstitué, dit dans `sources` ; ne jamais lui donner de nom officiel.
- Témoin immobile ≠ aucune fuite (sous le débit de démarrage) : ne jamais dire « aucune fuite ».
- Faux positifs (chauffe-eau, adoucisseur, chasse qui se remplit) seulement [O] : dire « un appareil qui se remplit ».
- Sens de rotation, rapport d'engrenages, tours par litre, matière de la turbine : non sourcés → reconstitués.
- Légifrance, ADEME, ISO 4064 non lus (403) ; Warsmann lu via le Sénat.
- Pas vérifié à la main sur TikTok qu'aucun compte FR n'a fait l'angle fuite ce mois-ci.

## Consigne prête pour l'agent `eclate`
Fabrique l'éclaté E09, « Le compteur d'eau ». Dossier : episodes/E09-compteur-d-eau (déjà créé). Faits : docs/faits/E09-compteur-d-eau.md. Journal : docs/journal/E09-eclate.md. Barre : docs/standard/eclate-pilote-planche.jpg et la planche de l'E02 : C:/Users/merwa.ORDI-MERWAN/AppData/Local/Temp/claude/s/541480513027/scratchpad/e02.jpg.

Enjeu : tout est fermé chez toi, et il tourne encore ; de l'argent qui part. Le geste : tout fermer, regarder le témoin.

Objet : compteur à JET UNIQUE, DN15, L 110, cadran sec, entraînement magnétique. Ne mélange aucune pièce de jet multiple ni de piston. Empilement vertical : corps laiton (raccords 3/4", flèche) ; turbine à palettes + axe + aimant menant ; platine qui ferme l'eau (couleur claire, se lit comme UN MUR) ; aimant mené ; train d'engrenages ; 8 rouleaux (5 noirs, 3 rouges) et témoin en étoile ; couvercle transparent, bague, capot à charnière ouvert. L'éclaté vertical se fait sur cet axe.

Trois organes à nommer : 1 LA TURBINE (l'eau la pousse, elle tourne), 2 L'AIMANT (il entraîne l'autre à travers la paroi, sans la toucher ; au-dessus, c'est sec), 3 LE TÉMOIN (petite étoile). Les engrenages se voient bouger, sans quatrième étape.

Accroche : « Tout est fermé » / « Pourquoi il / *tourne* ? » (à ajuster à la place ; le mot « compteur » doit être visible dès l'accroche, en ligne de contexte par exemple). Image 0 : vrai lieu (regard ou placard sous évier : tuyau cuivre, robinet d'arrêt, mur, lumière rasante, robinet FERMÉ bien lisible), cadran tourné vers la caméra, étoile qui tourne déjà en signal. Le cadran et l'étoile doivent se reconnaître en un tiers de seconde à 270 px : agrandis l'étoile s'il le faut et dis-le dans sources.

Chiffre à retenir, sur le témoin : « Dix litres par heure : *400 €* par an. » C'est un calcul : 10 × 24 × 365 = 87,6 m³ × 4,69 €/m³ (SISPEA 2023) ≈ 411 €. NE dis PAS « goutte-à-goutte » ni 200 € : 5 l/h passe sous le débit de démarrage (≈ 7 l/h), le compteur ne le verrait pas.
Réponse : une fois l'eau vraiment coupée, l'étoile s'arrête (vert) ; idée : « Tout fermé, / elle doit être +immobile+. » puis « Elle tourne ? Tu as une fuite. » Prudence : un appareil qui se remplit (chasse, chauffe-eau, adoucisseur) la fait tourner aussi ; si la voix ne peut pas le dire, l'épinglé ou la légende le dit (le chauffe-eau et l'adoucisseur sont [O] dans les faits : seulement « un appareil qui se remplit »). Un témoin immobile n'exclut pas une toute petite fuite : ne dis jamais « aucune fuite ».
Boucle : la dernière ligne redit « Tout est fermé, ». Environ 45 mots de voix, 21 à 24 s.

Mouvements : turbine, aimants, engrenages et étoile sont liés et jamais en contresens incohérent ; chaque organe tournant fait un nombre entier de tours (ou de symétries) sur la durée pour que la boucle n'ait aucun saut ; rouleaux : retour invisible pendant un moment où ils ne se voient pas. Pas d'effet de roue inversée (angle par image sous la moitié du pas des palettes ou des dents). Sens et rapports non sourcés : sources dit « reconstitué ». Rien ne se tient en l'air sans contexte ; pièces claires détachées du fond.

Interdits : « le plus courant de France », « ne mesure pas l'eau », tours par litre, nom officiel du témoin, « 600 l/jour », « la loi te rembourse », toute allusion à la fraude ou à un aimant posé dehors, toute marque ; pas de fausse homologation lisible sur le cadran (« m³ » seul suffit).

Couverture : enjeu + mot cherché, essaie par exemple « Ton compteur d'eau / *tourne* encore ? ».

Contraintes : aucun crédit ; rien dans renders/ ; rien dans kit/, scripts/, metrics/ ni les autres épisodes. D'autres conversations rendent sur la même carte graphique : avant chaque planche, vérifie avec nvidia-smi et la liste des processus qu'aucun rendu ne tourne, attends sinon, et ne coupe jamais celui d'un autre. Chaque pièce de la carte reste affichée une seconde au moins ; aucun texte ni filet sur un autre.
Pour aller vite : lance ensemble, dans un même appel, les commandes de processeur indépendantes ; les rendus passent un par un ; planches --draft de huit instants au plus. Garde quand même toutes les vérifications.
Couvre dans ta dernière planche : 0 ; éclaté ouvert ; carte complète ; turbine ; aimant ; témoin et chiffre ; réponse ; dernière image.
