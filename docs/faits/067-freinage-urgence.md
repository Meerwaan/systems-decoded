# 067 — Le freinage d'urgence automatique (AEB) : « Ta voiture pile. Ton pied n'a pas bougé. »

Niveaux : **[P]** source primaire lue · **[S]** secondaire · **[O]** ordre de grandeur. Requêtes web : 29 sur 30.

## Verdict sur l'angle

**Tient, avec trois ajustements.**
1. La phrase « depuis juillet, toute voiture neuve vendue dans l'UE doit freiner seule devant un piéton » est **vraie à une nuance près** (voir § 1 des points demandés, en bas) : le règlement dit « interdiction d'immatriculer, de mettre sur le marché, de mettre en service » une voiture sans le système ; et le système ne freine « seul » **que si le conducteur ne réagit pas, entre 20 et 60 km/h**. Dire « peut freiner seule devant un piéton » est sûr ; « évite l'accident » est faux.
2. La question « comment sait-elle que c'est un enfant, pas un sac ? » n'a pas de réponse publique chiffrée en millisecondes. Ce qu'on peut dire de sûr : la **caméra classe** (algorithmes classiques + IA), le **radar donne distance et vitesse**, la fusion compare trajectoire et temps restant. Le système classe « piéton », pas « enfant » (aucune source ne dit qu'il distingue l'âge). La chute honnête : elle ne « comprend » rien, elle calcule qu'il ne reste plus assez de temps. Reformule la question en « comment sait-elle que c'est une personne… pas un sac ? ».
3. Saturation : **non mesurable ici** (les pages YouTube/TikTok ne donnent pas les vues à la lecture ; la recherche ne trouve que des vidéos de constructeurs — Nissan, Renault — et de tests Tesla/« les piétons lui disent merci », titres sans chiffre de vues). Aucun signal d'une explication de **cet angle** à plus d'1 M, mais **à vérifier à la main** (recherche YouTube « freinage d'urgence piéton » et TikTok, tri par vues) avant le script. Le sujet « AEB » en général est vu ; l'angle « comment elle sait » (enfant / objet) paraît peu traité.

**Test du spectacle** : oui — un véhicule de 1,5 t qui s'arrête de 50 km/h à 0 sur ≈ 19 m, la pluie, le ballon, deux voitures garées : événement physique lisible sans son dès la 1re seconde (le ballon roule, le pare-chocs plonge). **Test de l'histoire** : oui — un enfant, un danger de ≈ 1 s, et une raison d'envoyer le film (« regarde si ton AEB est activé »). Passe les deux.

## La scène

Cas réel daté : **aucun cas précis sourcé** retenu (pas de rapport officiel lu). Scénario typique sourcé : **Euro NCAP, scénario « CPNCO » (Car-to-Pedestrian Nearside Child Obstructed)** : un enfant **court de derrière un obstacle (deux véhicules garés)** et traverse devant la voiture ; essai à 10, 20, 30, 40, 50, 60 km/h, de jour et de nuit, cible enfant à 5 km/h dans le tableau [P : Euro NCAP, protocole Crash Avoidance Frontal Collisions v1.1, oct. 2025, p. 52-54 ; tableau lu en texte aplati]. C'est exactement ta scène. La pluie n'est pas dans ce protocole : le règlement ONU R152 dit lui-même que les performances « ne peuvent pas être atteintes dans toutes les conditions » (météo, adhérence) [P].

À montrer : deux voitures garées (la plus petite côté trottoir), le ballon, le pare-chocs, le radar derrière le pare-chocs, la caméra derrière le pare-brise, l'enfant caché puis visible, une horloge qui compte.

## Le système qui sauve

AEBS (« advanced emergency braking system »), règlement ONU R152 pour M1/N1 (voitures et utilitaires légers) : « détecte automatiquement une collision frontale potentielle, avertit le conducteur, puis active les freins pour éviter ou atténuer la collision si le conducteur ne répond pas ». Le conducteur peut reprendre la main à tout moment (volant, accélérateur) [P : R152, introduction, via texte consolidé de la CEE-ONU lu sur PDF]. Il est dans toute voiture neuve de l'UE (cf. dates) ; les voitures déjà en circulation n'ont aucune obligation de mise à niveau [S : service-public.gouv.fr/particuliers/actualites/A18954].

## Le mécanisme ouvert

Pièces (mot de pro) :
1. **Radar frontal** (pare-chocs ou calandre) : mesure distance et vitesse relative ; large angle d'ouverture, détecte « même par mauvaise météo et faible visibilité » [P équipementier : Bosch, page « AEB on vulnerable road users »].
2. **Caméra multifonction** (haut du pare-brise) : « détecte et **classe** les piétons et cyclistes, y compris partiellement masqués » ; champ ±60°, portée jusqu'à 300 m, 8 mégapixels ; « algorithmes classiques de traitement d'image combinés à des méthodes d'intelligence artificielle » [P équipementier : Bosch, page « multi purpose camera »].
3. **Calculateur de fusion** (ECU) : rapproche les deux flux, compare cap et vitesse de la voiture à ceux du piéton [P : Bosch, même page].
4. **Module de décision (temps avant collision, TTC)** : déclenche quand le temps restant approche le temps nécessaire pour s'arrêter [S : FLIR/VSI Labs, prototype ; MathWorks].
5. **Alerte** (sonore/visuelle) puis **à-coup de frein**, **freinage partiel**, **pression accrue** [P équipementier : Bosch, page « Automatic emergency braking » via recherche ; page non ouverte directement — [S] pour le détail des étapes].
6. **Groupe hydraulique / ESP** : exécute la demande de freinage. [O : non sourcé directement ; la norme parle de « demande de freinage au système de freinage de service »].
7. **Voyant jaune + interrupteur** (menu) : indique la désactivation [P : R152 5.4].

Ce qui déclenche : un piéton traversant (jusqu'à **5 km/h** de vitesse latérale testée), détecté dans le trajet [P : R152 5.2.2.1 ; 5.2.2.4]. Plage d'activité exigée pour les piétons : **20 à 60 km/h** ; cyclistes : **20 à 60 km/h**, traversée à **10-15 km/h** [P : R152, texte consolidé 2024/2497, 5.2.2.3 et 5.2.3.3-4]. Bosch : « jusqu'à 60 km/h ».

Ordre des événements (texte R152, piéton) : détection → **alerte au plus tard au début du freinage d'urgence** (5.2.2.1) → **demande de freinage d'au moins 5,0 m/s²** (5.2.2.2). Pour véhicule/véhicule, alerte **au plus tard 0,8 s avant** le début du freinage (5.2.1.1) [P]. Aucun délai en millisecondes publié par Bosch, Continental, ZF ou Mobileye dans ce que j'ai pu lire : **ne pas en inventer**.

**Pourquoi ça marche (beat `principe`)** : la voiture ne reconnaît pas un danger, elle calcule un temps : distance divisée par vitesse de rapprochement ; quand ce temps devient plus court que celui qu'il faut pour s'arrêter, elle freine. Ordre de grandeur calculé : à 50 km/h (13,9 m/s), freiner à 5 m/s² (le minimum exigé) demande **≈ 19 m** (v²/2a) [calcul sur chiffre [P] R152 ; [O]] ; à 30 km/h, **≈ 7 m**. Un humain qui met environ une seconde à réagir [O, non sourcé ici] fait 14 m à 50 km/h avant même d'appuyer. Le calculateur n'attend pas la seconde.

## Chiffres

| Chiffre | Source | Niveau |
| --- | --- | --- |
| Demande de freinage ≥ **5,0 m/s²** (≈ 0,5 g) | R152 5.2.2.2 | [P] |
| Active de **20 à 60 km/h** (piétons, cyclistes) | R152 5.2.2.3, 5.2.3.3 | [P] |
| Alerte au plus tard **0,8 s** avant freinage (voiture/voiture) | R152 5.2.1.1 | [P] |
| Euro NCAP, enfant caché : essais **10 à 60 km/h**, jour et nuit | Euro NCAP v1.1, oct. 2025 | [P] |
| Piétons : **−27 %** d'accidents, **−30 %** avec blessés (voitures équipées) ; −32 % de jour, −33 % éclairé la nuit, **0 % la nuit sans éclairage** ; ≈ 1 500 accidents de police | IIHS, étude Cicchino, 3 fév. 2022 | [P] (États-Unis, modèles 2017-2020) |
| « Jusqu'à 30 % » des accidents de piétons pertinents réduits ; presque la moitié des accidents blessants de cyclistes en Allemagne si toutes équipées | Bosch Corporate Research 2015 | [S] (étude de l'équipementier) |
| Caméra Bosch : ±60°, 300 m, 8 MP | Bosch | [P] fabricant |
| 3e phase GSR2 : 7 juillet 2026 | EUR-Lex, voir ci-dessous | [P] |
| Stoppage à 50 km/h à 5 m/s² ≈ 19 m | calcul | [O] |

## Ce qui retourne une idée reçue (candidates de chute)

1. **« Elle ne voit pas un enfant. Elle calcule qu'il ne te reste plus assez de temps. »** (TTC : [S]/[P] équipementier ; ne pas dire « enfant reconnu »).
2. **« Tu crois pouvoir la couper pour de bon. Elle se rallume à chaque démarrage. »** R152 : le système est « automatiquement rétabli à chaque nouveau cycle d'allumage », coupure impossible avec moins de deux actions volontaires, impossible au-dessus de 10 km/h [P, versions 2020 et 2024]. Nuance : le constructeur peut prévoir des exceptions pour stop/start ; le manuel fait foi.
3. **« Elle freine. Mais pas dans le noir sans éclairage. »** IIHS : aucun effet sur routes non éclairées de nuit [P]. (À employer avec la scène de pluie : la nuit et la pluie sont la limite.)

## La question du commentaire (fermée, deux camps, un mot)

1. **« Dans le menu de ta voiture, l'aide au freinage d'urgence : activée… ou coupée ? »** (lisible chez soi ; la réponse « coupée » fait peur ; R152 impose un voyant jaune de désactivation, donc le spectateur peut vérifier le tableau de bord).
2. « Ton voyant jaune AEB : allumé… ou éteint ? » (plus risqué : un voyant allumé peut signifier panne — demande de nuance).
3. « Freinage fantôme ou accident évité : lequel te fait le plus peur ? » (deux camps, moins vérifiable chez soi).
Préférence : la 1.

## L'histoire du système

Le règlement général de sécurité (UE) 2019/2144 (« GSR2 ») applique à étapes : freinage d'urgence véhicule/obstacle (nouveaux types 6 juillet 2022, tous les neufs 7 juillet 2024) puis piétons et cyclistes (nouveaux types 7 juillet 2024, tous les neufs 7 juillet 2026) [P : EUR-Lex 32019R2144, annexe II, lignes C9 et B4 + notes B et C ; lues sur le texte aplati : l'attribution des colonnes est déduite de l'ordre des notes, à confirmer sur le PDF mis en page]. Le texte technique est le règlement ONU n° 152 (CEE-ONU), repris dans l'UE (publication au JO L, 27/09/2024, série 02) [P]. Euro NCAP teste l'AEB piéton depuis ≈ 2014 (cibles articulées adulte et enfant) [S : recherche, protocole 2014].

## Pour l'annonce

- Phrase (16 mots) : **« Depuis juillet, toute voiture neuve vendue dans l'UE doit pouvoir freiner sans toi devant un piéton. »**
- Un seul fait sûr : la date du 7 juillet 2026 (interdiction d'immatriculer une voiture neuve sans ce système, annexe II du règlement 2019/2144) [P]. Variante plus prudente : « … peut freiner sans toi devant un piéton, entre vingt et soixante kilomètres-heure. » (18 mots, trop long).

## À ne pas dire

- « Toutes les voitures freinent seules » : seules les **neuves** ; les anciennes n'y sont pas tenues [S service-public].
- « Elle évite l'accident » : elle **évite ou atténue** ; R152 reconnaît que les performances ne sont pas atteintes dans toutes les conditions (météo, adhérence) [P].
- « Elle reconnaît un enfant » : aucune source ne le dit ; elle classe un « piéton » ; Euro NCAP **teste** avec une cible enfant.
- « Elle freine à X ms » ou « en 20 ms » : aucun délai en ms publié lu ; ne pas en dire.
- « Tu peux la couper pour de bon » ou « elle ne se coupe pas » : les deux sont faux ; coupable par le menu avec deux gestes, mais **réactivée à chaque démarrage** [P].
- « Ça marche partout » : zéro effet la nuit sans éclairage (IIHS) ; plage 20-60 km/h seulement.
- Chiffres de blogs de pièces auto sur le freinage fantôme (« 300 plaintes en un mois ») : aucune source primaire.
- Honda/NHTSA (278 plaintes en février 2022, 1,7 M de véhicules, puis nettement plus) : **États-Unis, presse [S]**, à n'utiliser que comme exemple de « freinage fantôme » existant, pas comme chiffre de l'UE.
- Le mot « obligatoire » pour le conducteur : c'est le constructeur qui est obligé, pas toi.
- Les petites séries (< 1 500 véhicules/an) ont une dérogation sur certains équipements ; non vérifiée pour les piétons [S service-public : « la page ne précise pas »].

## Ce que la voix peut dire (10 phrases)

1. Depuis juillet, une voiture neuve doit pouvoir freiner sans toi.
2. Elle a deux yeux : un radar, une caméra.
3. Le radar mesure la distance. La caméra dit « c'est une personne ».
4. Elle ne comprend rien. Elle calcule un temps.
5. Quand ce temps devient trop court, elle freine.
6. La norme exige au moins cinq mètres par seconde carrée.
7. À cinquante, il lui faut dix-neuf mètres pour s'arrêter.
8. Elle agit entre vingt et soixante kilomètres-heure.
9. Tu peux la couper. Elle se rallume au démarrage.
10. Dans le noir, sans lampadaire, aucune différence mesurée.

(Phrase 7 : calcul ; si la voix le dit, c'est « à peu près dix-neuf mètres ».)

## Points demandés — réponses

**1. Dates (lues sur EUR-Lex)** [P] : annexe II du règlement (UE) 2019/2144, lignes **C9 (AEB véhicule/obstacle, M1 et N1)** : refus de réception des nouveaux types **6 juillet 2022**, interdiction d'immatriculer/mettre sur le marché les véhicules neufs **7 juillet 2024** ; **B4 (AEB piétons et cyclistes)** : nouveaux types **7 juillet 2024**, tous les neufs **7 juillet 2026**. L'article 16 renvoie à ces dates (« à compter des dates spécifiées dans l'annexe II ») [P, version FR lue]. Réserves : le tableau est ressorti aplati, l'assignation aux colonnes M1/N1 est déduite ; l'article 16 a/b n'a pas été relu en entier. **Au 07/12/2026, la phrase est vraie** si on dit « interdiction d'immatriculer une voiture neuve (M1/N1) sans freinage d'urgence piétons/cyclistes », y compris les anciens types ; la presse qui dit « mise sur le marché » ou « immatriculation » décrit le même article. Elle est **fausse** si elle sous-entend qu'elle freine toujours, partout, ou que les voitures déjà vendues sont concernées.

**2. Distinction piéton / objet** : caméra (classification IA + algos classiques, y compris piétons masqués) + radar (distance, vitesse) + fusion, comparaison des trajectoires, puis calcul du temps [P Bosch, S FLIR/MathWorks]. Un brevet Bosch décrit une classification vidéo par comparaison à une base et apprentissage, et un suivi vidéo seul quand le radar perd la cible [S : US 10 444 346]. Seuils chiffrés publics : alerte au plus tard au début du freinage, ≥ 5,0 m/s² [P]. Ms, pré-remplissage des freins, étapes en pourcentage : **non trouvés**.

**3. Freinage fantôme** : causes citées par la presse/blogs : échos radar, capteurs mal calibrés, caméras sensibles à la lumière, débris pris pour obstacles [S, non primaire]. Règlement : le système doit « minimiser les alertes et éviter le freinage autonome quand le conducteur ne reconnaîtrait pas un danger » (R152 5.1.6, « false reaction avoidance », essais en annexe 3) ; le texte dit aussi que de faux freinages ne doivent pas « encourager le conducteur à couper le système » [P]. Désactivation : permise s'il y a une commande, **deux gestes volontaires**, **pas au-dessus de 10 km/h**, **voyant jaune constant**, **réactivation automatique à chaque cycle d'allumage** [P R152 5.4]. Cas réel : NHTSA/Honda 2022 [S].

**4. Saturation** : voir verdict (non mesurée).

**5. Annonce** : voir la section.

## Sources

- EUR-Lex, règlement (UE) 2019/2144, texte FR (https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32019R2144) : lu : art. 7(2), 9, 16, 19 et annexe II (tableau aplati). Version EN consultée de même.
- CEE-ONU, Règlement n° 152, texte consolidé (https://www.marklines.com/statics/unece/pdf_202006/R152e.pdf) : PDF extrait en local : introduction, 5.1-5.5, 6.6 ; version « 00 » (2020).
- EUR-Lex 2024/2497 (https://eur-lex.europa.eu/eli/reg/2024/2497/oj/eng) : R152 série 02 : cyclistes (5.2.3), piétons 20-60 km/h, désactivation 5.4, 5.1.6.
- Service-public.fr (https://www.service-public.gouv.fr/particuliers/actualites/A18954) : 3e phase GSR2, 7 juillet 2026 ; pas d'obligation sur l'existant.
- Euro NCAP, protocole Crash Avoidance Frontal Collisions v1.1, oct. 2025 (https://cdn.euroncap.com/cars/assets/euro_ncap_protocol_crash_avoidance_frontal_collisions_v11_bc661b4bdc.pdf) : CPNCO définition p. 52, tableau 10-60 km/h p. 53.
- Bosch Mobility, AEB sur usagers vulnérables (https://www.bosch-mobility.com/en/solutions/assistance-systems/automatic-emergency-braking-on-vulnerable-road-users/) : capteurs, stats Bosch.
- Bosch Mobility, caméra multifonction (https://www.bosch-mobility.com/en/solutions/camera/multi-purpose-camera/) : classification, ±60°, 300 m, 8 MP.
- Brevet US 10 444 346 (https://patents.google.com/patent/US10444346) : lu via résumé de recherche.
- IIHS, étude Cicchino (https://www.iihs.org/news/detail/pedestrian-crash-avoidance-systems-cut-crashes--but-not-in-the-dark) : −27 %, −30 %, 32/33/0 %.
- FLIR/VSI Labs, MathWorks : TTC et freinage en étapes ([S], via recherche, non ouvert).
- Honda/NHTSA : CBS, PBS, Jalopnik (via recherche, non ouvert) [S].
- **Non lus** : Continental, ZF, Mobileye (aucune page trouvée) ; page Bosch « Automatic emergency braking » (étapes), page Euro NCAP « AEB Pedestrian » (404), protocole Euro NCAP v1.0 (404), ESV NHTSA 25-0283 (403), lesvoitures.fr (403), règlement d'exécution reliant l'annexe II à la série R152 (non ouvert).
