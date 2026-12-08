# B01 — Le booster de poche : une boîte dans ta main redémarre ta voiture

Dossier TikTok Shop, hors grille. Film générique, **aucune marque dans le film** ; le modèle TOPDON n'apparaît que dans la légende (section « Modèle lié »). 27 requêtes web utilisées sur 30.

Niveaux : **[P]** source primaire lue · **[S]** source secondaire · **[O]** ordre de grandeur seulement.

## Verdict sur l'angle

**Tient, avec deux ajustements.**
- Le sujet est universel (tout le monde a une voiture ou connaît quelqu'un qui en a une). Il est très vu sur les réseaux en démonstration d'achat (« je branche, ça démarre »), très peu en **ouverture du mécanisme** : pourquoi une boîte de ~500 g sort 400 à 3000 A, et pourquoi une batterie « morte » n'est pas vide. C'est là qu'est la place du compte. Aucune recherche de comptes FR n'a été faite ici : à vérifier sur TikTok avant de verrouiller.
- **Spectacle** : l'étincelle est le piège. Un booster moderne est justement fait pour qu'il n'y en ait **pas** (voir le mécanisme) : ne pas promettre une gerbe d'étincelles qu'un vrai booster ne produit pas. Le spectacle honnête, lisible sans le son dès la 1re seconde : **matin de gel, tableau de bord qui s'éteint, démarreur qui tourne au ralenti (« rrr… rrr… ») puis s'arrête**, haleine et givre sur le pare-brise, puis les pinces qui se posent et le moteur qui prend. Vue 3D aux rayons X : le courant en rouge (400 A) qui s'étrangle dans une batterie froide, puis le courant en vert qui arrive de la boîte.
- **Histoire** : quelqu'un d'en retard (école, travail, urgence), −8 °C, quelques secondes avant d'abandonner et d'appeler la dépanneuse. Raison d'envoyer à un proche : « mets-en un dans ton coffre » + « ne branche pas la pince noire là ». Les deux tests passent si la scène est le matin froid, pas le parking d'été.

## 2. La scène

**Scénario typique** (pas de cas daté trouvé, ni cherché : un événement banal). Matin d'hiver, la voiture a dormi dehors. Tu tournes la clé : le démarreur tourne trop lentement, puis plus qu'un « clic ».
Pourquoi le froid : deux effets qui s'additionnent.
- La batterie plomb donne moins : capacité typique ≈ **80 %** à 0 °C, ≈ **50 %** à −18 °C [S, Midtronics, lu] ; Battery University dit la même chose pour toute batterie : « 100 % à 27 °C, ≈ 50 % à −18 °C » [P, BU-502 lu].
- Le moteur résiste plus : l'huile épaissit. Les limites de viscosité « au démarrage à froid » de la norme SAE J300 sont définies par grade et par température : 0W ≤ 6 200 cP à −35 °C, 5W ≤ 6 600 cP à −30 °C, 10W ≤ 7 000 cP à −25 °C, 15W ≤ 7 000 cP à −20 °C [S, résumé de la norme via Wikipedia/Anton Paar, norme non lue ; ne pas citer comme lue]. Le « combien de fois plus épaisse » n'a pas été trouvé : le film dit « plus épaisse », sans facteur.
- Moins de courant disponible ET plus de courant demandé : un diesel lourd passe de 400-800 A établis à 800-1 200 A vers −18/−23 °C [O, une seule source secondaire, camions seulement ; ne pas le dire pour une voiture].
- Une batterie déchargée **gèle** vers −7 °C (20 °F), une batterie pleine vers −90 °C [S, Midtronics/cars.com ; les pages se contredisent sur le chiffre exact : dire « une batterie à moitié vide peut geler par grand froid », sans chiffre précis].

**À montrer** : le voyant batterie, le tableau qui faiblit, le démarreur (vue éclatée), la jauge de tension qui s'effondre (de ≈ 12 V à ≈ 4-8 V, voir section 4), les pinces qui entrent.

## 3. Le système qui sauve

Un **démarreur de batterie portable** (« booster », « jump starter ») : une batterie lithium dans un boîtier de poche + deux pinces + une électronique de sécurité. Il se trouve dans les rayons auto, sur les sites ; on peut le recharger sur USB. Beaucoup ont aussi une prise USB (power bank) et une lampe. Qui l'a : de plus en plus de conducteurs ; le film ne chiffre pas la diffusion (aucun chiffre sourcé).

## 4. Le mécanisme ouvert

### Combien un démarreur tire (point 1)
- **Diesel 4 cylindres, batterie à 75 % (12,7 V au repos), démarrage ≈ 2,4 s** : appel **> 650 A** quand le moteur est encore à l'arrêt, puis **≈ 400 A** établis une fois qu'il tourne, par pulsations à chaque compression ; tension qui plonge à **≈ 4,2 V** puis remonte à ≈ 8 V pendant la rotation ; puissance **≈ 3 kW** ; charge consommée **≈ 0,25 Ah** ; résistance totale du circuit ≈ **0,01 Ω** [S, PowerStream citant une thèse Ohio State, page lue].
- **Petit essence 4 cylindres** : crête ≈ **750 A**, énergie du démarrage ≈ **3 000 J ≈ 0,8 Wh** [S, même page].
- Autres mesures de forum (Honda Civic 584 A pendant 20-30 ms ; Ford 6 cylindres > 1 000 A pendant 20-30 ms) : **[O]**, ne pas citer.
- Donc : **ordre de grandeur honnête pour une voiture courante : quelques centaines d'ampères (≈ 400 à 750 A en pic), pendant quelques secondes**. Un démarrage coûte **moins d'un watt-heure** [O].

### Le « 3000 A » des emballages (point 1 bis)
- **Il n'y a pas de norme de mesure du « courant de crête » (peak amps)** : pas de température imposée, pas de tension minimale, pas de durée [S, plusieurs pages de vendeurs et de blogs, concordantes ; **aucune norme ni organisme indépendant n'a été trouvé qui le confirme, donc à dire « aucune norme que j'aie trouvée »**]. Le CCA, lui, est défini : courant à 0 °F (−18 °C) pendant 30 s en restant ≥ 7,2 V [S, Midtronics] (norme SAE J537 d'après un blog de fabricant, non lue).
- 3000 A × 12 V = 36 kW [calcul] : ≈ 10 fois la puissance de démarrage mesurée sur le diesel (≈ 3 kW). Le chiffre est une **réserve de marge**, pas ce qui circule : la voiture n'en tirera que ≈ 400-750 A. Le dire ainsi.

### Pourquoi une boîte de poche sort des centaines d'ampères (point 2)
Loi en mots simples : le courant qu'on peut sortir d'une pile est limité par sa **résistance interne** (la tension qui s'écroule = courant × résistance). Une batterie plomb froide et usée a une résistance interne élevée ; une cellule lithium haute décharge a une résistance de quelques milliohms. Avec ≈ 0,01 Ω pour tout le circuit de démarrage [S], un démarreur à 400 A fait chuter la tension de plusieurs volts (12,7 → ≈ 8 V mesuré) : plus la résistance de la source est faible, moins la tension s'effondre.
- Capacité de la boîte (modèle TOPDON JS3000) : **24 000 mAh / 88,8 Wh** [P, fiche fabricant lue] ; or 24 Ah × 3,7 V = 88,8 Wh : le fabricant compte sous forme de cellules à 3,7 V équivalentes. La **configuration exacte (3S, 4S…) n'est pas publiée dans les pages lues** : ne pas la dire. Générique : lithium-ion, 3 cellules en série ≈ 11,1 V nominaux est une configuration plausible pour imiter les 12 V **[O, non sourcé]**.
- Énergie : 88,8 Wh contre ≈ 0,8 Wh par démarrage [S/O] → ≈ 100 démarrages en théorie ; le fabricant dit **45** [P] : la différence vient des pertes et de la réserve. **La boîte contient beaucoup d'énergie, mais ce qui compte est la puissance qu'elle peut livrer d'un coup.**
- Chimies : Li-ion/LiPo haute décharge (la plupart), LiFePO4 et supercondensateurs existent chez d'autres fabricants (non sourcé dans cette passe, ne pas citer sans vérification). Taux de décharge (C) : non chiffré pour les cellules réelles, ne pas dire de C.
- Le froid pénalise aussi le lithium : « le Li-ion spécialisé travaille jusqu'à −40 °C mais à taux de décharge réduit ; la charge à ces températures est exclue » [P, Battery University BU-502 lu]. Un booster conseille de ne pas le charger au gel (fiche TOPDON : plage de service 14 à 104 °F = −10 à 40 °C, stockage −4 à 167 °F [S, résumé de la notice, notice non ouverte]).

### La « batterie morte » (point 3)
- Une batterie « morte » n'est souvent **pas vide** : tension de repos ≈ 12,4 V ≈ 50 à 80 % de charge selon les tableaux [O, tableaux de vendeurs qui se contredisent d'environ 0,2 V]. Ce qui manque, c'est le **courant** (résistance interne élevée à froid ou à l'usure, sulfatation) [S : Midtronics lu ; la sulfatation n'a **pas** pu être sourcée : BU-804 la nomme sans l'expliquer].
- Le booster ne recharge pas la batterie : il se met **en parallèle** et fournit l'essentiel du courant de démarrage pendant les ≈ 2 à 5 s ; c'est l'alternateur qui recharge ensuite [S, notices fabricant ; Harbor Freight conseille d'allumer les phares une minute pour tirer un peu de courant, notice lue].

### Pièces à montrer (5 à 8)
1. **Cellules lithium** (boîte, quelques centaines de grammes).
2. **BMS / carte de protection** (circuit imprimé : microcontrôleur).
3. **Interrupteur à semi-conducteur (MOSFET) ou relais** : la porte qui s'ouvre ou se ferme.
4. **Boîtier de pince (« smart clamp »)** avec **LED** verte/rouge et alarme.
5. **Pince rouge (+)** et **pince noire (−)** en cuivre.
6. **Capteur de polarité** et **capteur de tension** aux pinces.
7. **Sonde de température** (surchauffe).
8. **Bouton « Boost » (forçage)**.
Ordre des événements : pinces posées → l'électronique **mesure** la tension et la polarité → si c'est bon, elle **ferme** l'interrupteur → le courant part → le démarreur tourne → le moteur prend → l'alternateur remonte la tension → l'électronique **empêche le retour** du courant dans la boîte (back-charge).
- Description d'un système : « des pinces qui restent hors tension tant qu'elles ne sont pas sur une batterie » ; le BMS doit détecter une tension de 2 à 9 V pour ouvrir ; si la batterie est trop vide, le **Boost** force la sortie **en coupant l'anti-inversion et l'anti-étincelle**, donc il faut vérifier les pinces à la main [S : AstroAI, Lectron, vendeurs ; brevet US 11 447 023 B2 (2022) cité par les moteurs de recherche pour « capteur de polarité + commutateur à FET », **PDF scanné, non lu**].
- Fiche TOPDON JS3000 : protections annoncées « court-circuit, surintensité, inversion de polarité, **retour de charge** (reverse charge), surchauffe, sur-décharge » [P].
- **Anti-étincelle** : le circuit est ouvert tant que la polarité n'est pas bonne, donc pas d'arc quand on pose la pince [S].

## 5. Chiffres

| Chiffre | Source | Niveau |
| --- | --- | --- |
| Appel > 650 A puis ≈ 400 A (diesel 4 cyl., 2,4 s, 12,7 V) | PowerStream, page lue | S |
| Tension chute à ≈ 4,2 V puis ≈ 8 V pendant la rotation | idem | S |
| ≈ 750 A de crête (petit essence), ≈ 3 000 J ≈ 0,8 Wh | idem | S |
| ≈ 0,25 Ah et ≈ 0,01 Ω pour un démarrage diesel | idem | S |
| Batterie plomb : ≈ 80 % de capacité à 0 °C, ≈ 50 % à −18 °C | Midtronics (lu) ; BU-502 (50 % à −18 °C, lu) | S / P |
| CCA = courant à −18 °C, 30 s, ≥ 7,2 V | Midtronics | S |
| Huile 0W ≤ 6 200 cP à −35 °C ; 15W ≤ 7 000 cP à −20 °C | SAE J300 via résumé | S |
| Diesel poids lourd 800-1 200 A à −18/−23 °C | une source secondaire | O |
| Peak 3000 A = 36 kW à 12 V | calcul | O |
| Batterie déchargée gèle ≈ −7 °C | cars.com / Midtronics | S/O |
| JS3000 : 3000 A de crête, 24 000 mAh/88,8 Wh, 9 L essence / 7 L diesel, 45 démarrages | fiche TOPDON (PDF lus) | P |
| Notices : 5 s de lancement max ; 30 s de pause (une notice) ; ≤ 5 démarrages en 15 min puis 15 min de repos (Harbor Freight) | notices fabricants | P (HF) / S |
| Rappel CPSC (17/09/2026) : ≈ 12 500 booster/power banks d'une marque, 16 incendies, 7 avec dégâts | CPSC, page lue | P |

## 6. Ce qui retourne une idée reçue (chutes)

1. **« Ta batterie n'est pas vide. Elle ne peut plus pousser. »** Un démarrage coûte ≈ 0,25 Ah / ≈ 0,8 Wh [S] ; une batterie à 12,4 V est encore à 50-80 % [O]. Il manque la puissance, pas l'énergie.
2. **« Le 3000 A n'est pas ce que ta voiture tire. »** Elle en tire ≈ 400 à 750 [S] ; le reste est de la marge, et le chiffre n'a pas de norme [S].
3. **« La boîte ne recharge pas ta batterie : elle la remplace pendant trois secondes. »** Elle se met en parallèle ; l'alternateur recharge après [S].
(Variante : « Ce n'est pas l'étincelle qui fait le danger : c'est ce que tu fais avant qu'elle n'existe. » à ne pas retenir sans test.)

## 7. La question du commentaire

Fermées, à deux camps, une réponse d'un mot :
- « Ton booster : dans ta voiture cet été… ou à la maison ? » (réponse qui fait peur : voiture ; source : sections 4/10, fabricants et organismes parlent de chaleur, mais **aucun seuil sourcé pour une voiture**).
- « Pince noire : sur le moins de la batterie… ou sur une masse ? » (réponse qui fait peur : borne. **Attention** : les boosters à pinces intelligentes ont parfois une notice qui dit l'inverse ; Harbor Freight dit de ne PAS la mettre sur la borne ; la notice TOPDON n'a pas pu être lue. À valider avant d'utiliser cette question.)
- « Ta batterie, tu sais sa tension ce matin… 12,4 V ou moins… ou tu n'en sais rien ? » (trois camps, à éviter.)
Meilleure candidate : la première.

## 8. L'histoire du système

Les boosters au plomb (gros blocs sur roulettes) existent depuis des décennies ; les **boosters lithium de poche** se sont répandus avec la baisse du prix des cellules lithium (années 2010). Date et inventeur : **non trouvés, ne pas dire**. Brevet cité : US 11 447 023 B2 (2022), PDF scanné non lu : ne pas l'attribuer.

## 9. Pour l'annonce

À décider.

## 10. À ne pas dire

- « 3000 A sortent de la boîte pour démarrer » : faux, c'est un peak sans norme.
- « Il ne fait jamais d'étincelle » : le mode **Boost** coupe l'anti-étincelle [S].
- « La pince noire ne va **jamais** sur la borne négative » : vrai pour des câbles de jumpage (Kia, notice lue) et pour la notice Harbor Freight, **faux ou différent** pour les notices de boosters à pinces intelligentes qu'on n'a pas lues. Formuler « suis la notice ; en cas de doute, une masse métallique loin de la batterie ».
- « Il se charge en 1 seconde / ramène à la vie en 1 s » : marketing TOPDON (« 1 second », fiche).
- « 45 démarrages » comme promesse : chiffre fabricant, conditions inconnues.
- « Batterie gelée = on peut booster » : non, risque de rupture ou d'explosion (Kia/Hyundai, notices) ; ne pas booster une batterie suspecte (case gonflé, liquide qui bouge).
- Ne rien affirmer sur la sulfatation (pas sourcée).
- Pas de durée exacte pour les pauses : elles varient selon fabricant (30 s à 15 min).
- Pas de température de boîte de véhicule en été : aucun chiffre sourcé ; sources = conseils généraux du Li-ion (chaleur = emballement thermique) et rappels (CPSC).

## 11. Ce que la voix peut dire

1. Un démarrage coûte moins d'un watt-heure.
2. Ta batterie n'est pas vide : elle ne pousse plus.
3. Le froid prend la moitié de sa puissance.
4. Ton démarreur appelle des centaines d'ampères.
5. Le booster se branche en parallèle.
6. Les pinces restent mortes tant qu'elles ne sont pas sur une batterie.
7. Mauvais sens : le circuit reste ouvert.
8. Le moteur tourne : le booster se coupe.
9. Les « 3000 A » de l'emballage n'ont pas de norme.
10. Une batterie gelée ne se booste pas.

(Phrases 3 : « la moitié » = ≈ 50 % à −18 °C [S/P] ; phrase 6 : « beaucoup de boosters » si l'on veut être strict ; phrase 7 : « sur la plupart des modèles ».)

## 12. Sources

- Fiche vendeur TOPDON « JumpSurge3000 Sell Sheet V2 » (PDF, lue via pdftotext) : https://web-file.topdon.com/topdon-web/information_download/JumpSurge3000-Sell-Sheet-V2.pdf — 3000 A de crête, 24 000 mAh/88,8 Wh, 9 L essence/7 L diesel, 45 démarrages, entrées/sorties, protections.
- « JumpSurge3000 Product Profile » (PDF, lue via pdftotext) : https://web-file.topdon.com/topdon-web/information_download/JumpSurge3000-Product-Profile.pdf — mêmes chiffres, gamme JS1200/2000/3000, « 1 second », liste des protections.
- PowerStream, chute de tension au démarrage (page lue) : https://powerstream.com/voltage-sag-during-engine-starting.htm — mesures diesel/essence ci-dessus.
- Battery University, BU-502 (lue) : https://batteryuniversity.com/article/bu-502-discharging-at-high-and-low-temperatures — 50 % à −18 °C, Li-ion à −40 °C taux réduit.
- Midtronics, froid (lue) : https://www.midtronics.com/blog/what-happened-to-a-car-battery-in-cold-weather/ — 80 % à 0 °C, 50 % à −18 °C, définition du CCA, gel.
- Kia, notice « Jump starting » (lue) : https://ownersmanual.kia.com/full_webhelp/MQ4a/2026/en_US/topics/t00756.html — hydrogène, batterie gelée, pince sur masse éloignée.
- Harbor Freight, notice booster lithium (PDF lue par pdftotext) : https://manuals.harborfreight.com/manuals/59000-59999/59527-193175473431.pdf — ordre, « ne pas connecter à la borne négative », 5 démarrages/15 min, 20-30 s de pause.
- CPSC, avertissement du 17/09/2026 (lue) : https://www.cpsc.gov/Warnings/2026/CPSC-Urges-Consumers-to-Stop-Using-Hererod-Jump-Starters-Power-Banks-Immediately-Due-to-Risk-of-Serious-Injury-and-Death-from-Fire-Hazard.
- Résumés de recherche seulement (pages non ouvertes) : AstroAI et Lectron (protections, Boost), Rick's / Wolfbox (peak sans norme), SAE J300 (Wikipedia/Anton Paar), tableaux de tension (Renogy…), fiches-auto.fr (masse éloignée), Vroomly (fonctionnement d'un booster).
- **Non lues** : AAA Northeast (403), notice JS3000 sur manualshive (accès refusé) et triad-ds (404), topdon.com (429), Battery University BU-804 (n'explique pas la sulfatation), brevet US 11 447 023 (PDF scanné), normes SAE J537 / J300 / EN 50342 / BCI.

---

## Modèle lié (légende seulement) : TOPDON JumpSurge 3000 (JS3000)

Source : fiche vendeur et « Product Profile » TOPDON, PDF lus [P] ; notice : non lue (accès refusé).
- Courant de crête annoncé : **3 000 A** [P]. (Un revendeur néo-zélandais l'intitule « 3000A power bank 2500A peak » : incohérence de revendeur, non retenue.)
- Capacité : **24 000 mAh / 88,8 Wh** [P].
- Moteurs : 12 V, jusqu'à **9 L essence / 7 L diesel** [P].
- Démarrages : « **45** démarrages sur une charge » [P] ; « ramène une batterie à la vie en 1 seconde » [P, formule marketing].
- Protections [P] : court-circuit, surintensité, inversion de polarité, retour de charge (reverse charge), surchauffe, sur-décharge. Un « Stop Spark » est cité par un test presse [S] mais pas sur les fiches lues.
- Fonctions [P] : power bank (USB-C PD 45 W en entrée et en sortie, USB QC 18 W, USB 5 V/2 A, sortie DC 10 A max 16,8 V), lampe LED 400 lumens, bouton **BOOST**, pinces cuivre « heavy duty », étui EVA, adaptateur, câble USB.
- Plage de service 14-104 °F (−10 à 40 °C) [S, résumé de notice] ; l'appareil suspend l'usage après trop de démarrages en 10 min [S, test presse].
- Gamme [P] : JS1200 (1 200 A, 10 000 mAh/37 Wh, 6,5 L essence/4 L diesel), JS2000 (2 000 A, 16 000 mAh/59,2 Wh, 8 L/6 L).
- Page produit topdon.com : non lue (429). Prix : non relevé.
