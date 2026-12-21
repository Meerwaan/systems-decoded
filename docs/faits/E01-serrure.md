# E01 — La serrure de ta porte : pourquoi ta clé ouvre ta porte, et pas celle du voisin

Requêtes web : 17 sur 30. Ni DIN 18252 ni EN 1303 n'ont pu être lues (payantes) : ce qui en est dit vient de fiches de fabricants [P fabricant] et de tableaux repris [S].

## Verdict sur l'angle
**Tient.** Le sujet est universel (tout le monde a une clé) et l'angle est une vraie question sans réponse intuitive. Il est assez « vu » sur les réseaux (serrure ouverte en coupe), mais l'angle « clé du voisin / combinaisons » est rarement chiffré.
- **Spectacle** : la clé entre, cinq colonnes de goupilles montent chacune à leur hauteur, la ligne de cisaillement s'aligne, le rotor tourne, la came pousse le pêne. Lisible sans le son : oui, si la ligne s'allume en vert au moment de l'alignement.
- **Histoire** : il faut un enjeu humain. La menace propre à l'angle est « la clé de quelqu'un d'autre » (voisin, ancien locataire). Raison d'envoyer à un proche : « regarde la tienne ». Sans enjeu à la 2ᵉ personne, c'est une fiche technique.

## La scène
Pas de cas daté sourcé. Scénario typique : une clé inconnue dans ta serrure, dans l'obscurité. Montrable : la clé juste (goupilles alignées pile) contre une clé presque juste (une seule colonne dépasse la ligne, le rotor bute).

## Le système
Cylindre à goupilles, profil européen (DIN 18252 / EN 1303) : le plus courant en France sur les portes d'entrée ; vendu en 30x30 (cote nominale de chaque côté de la came) en 5 goupilles (parfois 6) [P Legallais, ABUS, ASSA ABLOY]. Les cylindres « variés » ont chacun leur code de clé ; les « identiques » ou « sur passe » partagent des clés [P fiches Legallais/Vachette].

## Mécanisme ouvert : pièces
| Pièce | Rôle (une phrase) |
|---|---|
| Stator (corps) | La partie fixe, en laiton, qui reste vissée dans la porte. |
| Rotor (noyau) | Le cylindre qui tourne quand on tourne la clé. |
| Contre-goupille (« driver ») | Une tige de dessus, poussée vers le bas, qui bloque le rotor tant qu'elle est à cheval. |
| Goupille de clé (« key pin ») | Une tige de dessous, de longueur variable, que la clé soulève. |
| Ressort | Pousse chaque paire vers le bas, dans le rotor. |
| Ligne de cisaillement | Le joint entre rotor et stator : tout est libre quand chaque paire s'arrête pile dessus. |
| Came (panneton) | La pièce à l'arrière du rotor, qui tourne avec lui et tire le pêne. |
| Pêne | Le verrou de la serrure : il sort de la porte et la verrouille. |
| Vis de fixation | Une vis qui traverse la porte et tient le cylindre. |

**Ordre** : clé insérée, ses crans soulèvent chaque goupille de clé à sa hauteur, chaque paire s'arrête à la ligne de cisaillement, le rotor est libre, la clé le tourne, la came tourne avec lui, le pêne rentre ou sort.
**Pourquoi ça marche** : c'est la hauteur de chaque cran qui compte, pas la clé en entier. Si une seule goupille est à côté, la paire reste à cheval sur la ligne et bloque.

## Cotes pour la modélisation
| Cote | Valeur | Niveau et source |
|---|---|---|
| Longueur « 30x30 » | 30 mm de chaque côté de la came, soit 59 mm de longueur totale (29,5 + 29,5) | [P] fiche C2000, tableau de dimensions |
| Largeur du profil | 17 mm | [P] fiche ABUS/ASSA ABLOY CY100, dessin (17, 33, 19, 10, R15) |
| Hauteur du profil | environ 33 mm (lecture du dessin, étiquettes peu claires) | [P] CY100, à vérifier |
| Largeur de la came | environ 10 mm (lecture du dessin) | [P] CY100, à vérifier |
| Diamètre du rotor | environ 12,7 à 12,8 mm | [S] ASSA ABLOY / Locksmith Ledger (profil européen, noyau ~12,8 mm) |
| Nombre de goupilles | 5 (6 sur les cylindres de sécurité) ; 3 à 4 sur les courts 22 à 27 mm | [P] Legallais, ABUS, C2000, MACH II |
| Diamètre des goupilles | ≈ 3 mm (0,115" = 2,9 mm sur les serrures à goupilles américaines) | [O] McMaster / LAB. Non trouvé pour le profil européen |
| Pas entre goupilles | ≈ 4 mm (0,150" = 3,8 mm sur Kwikset) | [O] LockWiki. Non trouvé pour le profil européen |
| Écart entre deux hauteurs de taille | 0,4 à 0,6 mm (0,023" = 0,58 mm Yale/Kwikset ; 0,015" = 0,38 mm Schlage) | [O] LockWiki et pages de fabricants américains. Non trouvé pour le profil européen |
| Longueur des goupilles de clé | quelques millimètres, variable selon la taille | [O], aucune source |
| Longueur des contre-goupilles | environ 5 à 8 mm, têtes « champignon » sur les anti-crochetage | [O], la forme est [P] (C2000 : « mushroom-type drivers ») |
| Ressorts | bronze phosphoreux, tassés au-dessus de chaque contre-goupille | [P] fiche C2000 |
| Clé | épaisseur 2,2 mm ; profil de rainure 0,44 mm ; maillechort ou laiton nickelé | [P] fiche C2000 ; MACH II en maillechort |
| Longueur de la tige de clé | environ 30 mm (la longueur cylindre côté clé) | [O] |
| Nombre de crans | égal au nombre de goupilles (5) | [P] |
| Came | 360° quand la clé tourne (cylindres normaux) ; la clé s'insère et se retire sans verrou à des angles précis | [S] Wikipédia DE : retrait possible à « 5 à 90° » selon fabricant |
| Vis de fixation | vis à tête de cylindre M5 | [S] Wikipédia DE |

## Chiffres
- **Exigence EN 1303, « sécurité de la clé » (7ᵉ position de la classe)** : minimum de combinaisons effectives (« effective differs ») 100 (grade 1), 300 (2), 15 000 (3), 30 000 (4), 30 000 (5), 100 000 (6). Nombre de pièces mobiles minimal : 2, 3, 5, 5, 6, 6. [S] LockWiki EN 1303, Hoppe/guide DHF ; norme non lue.
- **Fabricants** : C2000 (5 goupilles), « plus de 30 000 » combinaisons, sécurité grade 3, durabilité 100 000 cycles [P] fiche C2000. CY100 : 101 000 combinaisons au maximum, 6 goupilles, EN 1303 « 1 6 0 B 0 C 6 D » [P] fiche CY100. Cylindre Legallais Europa : classé 16010C42 (7ᵉ position 4) [P]. Un cylindre haute sécurité ancien (Yale 2100) cite 60 000 variations [S, fiche Auchan].
- **Calcul simple** : 5 goupilles et 6 hauteurs donnent 6⁵ = 7 776 combinaisons, mais les règles de clés (hauteurs voisines, etc.) en retirent beaucoup [O] (mon calcul, aucune source).
- **Le plus solide** : l'exigence EN 1303 (100 à 100 000) et les chiffres de fabricants « plus de 30 000 » / « 101 000 ». À dire en ordre de grandeur : « plusieurs dizaines de milliers ».

## Idées reçues retournées (candidates de chute)
1. « Ta serrure ne reconnaît pas ta clé. Elle ne mesure que des hauteurs : cinq crans, cinq hauteurs. » [P/O]
2. « Ta clé n'est pas unique par miracle : la norme exige un minimum de clés différentes, de 100 à 100 000 selon le grade. » [S]
3. « Un cylindre « identique » ou sur passe s'ouvre avec plusieurs clés : c'est un choix du fabricant ou du bailleur. » [P fiches : varié / identique / passe]

## Question du commentaire (fermée, à deux camps)
- « Sur ta clé, tu comptes combien de crans ? Cinq… ou six ? » (le spectateur peut la lire chez lui)
- « Ton cylindre est-il « varié »… ou « sur passe » ? » (à vérifier sur la facture)
- « Ta clé est un double… ou l'originale ? »

## Histoire du système
Principe d'une serrure à goupilles ancien : Égypte, vers 2000 av. J.-C. (serrure en bois, un verrou à ouvertures verticales, des goupilles qu'une clé soulève) et la plus ancienne serrure à goupilles connue : palais de Khorsabad (Irak), règne de Sargon II (721 à 705 av. J.-C.) [S Wikipedia EN]. 1805 : Abraham Stansbury, brevet anglais d'une goupille à double action. 1848 : Linus Yale Sr. 1861 : Linus Yale Jr. brevette la petite clé plate dentelée [S Wikipedia EN]. 29/01/1861, brevet n° 31278 (cylindre rond à 4 goupilles) ; 27/06/1865, n° 48475 (5 goupilles) [S Wikipédia DE]. Cylindre de profil allemand : brevet de Sylvester Wöhrle, 1924, repris par Zeiss Ikon en 1927 [S Wikipédia DE].
Attention : la date de « 1848 » et celle de « 1861 » ne doivent pas être mélangées (voir « À ne pas dire »).

## Pour l'annonce
- **Phrase (12 à 17 mots)** : « Prochain dossier : ce qui se passe dans ta serrure quand une seule goupille est trop haute. » (16 mots ; à valider en cabine)
- **Fait sûr pour la fin du film précédent** : « Une serrure européenne exige au moins 100 clés différentes. » [S, EN 1303 grade 1, norme non lue] ; pour un cylindre de sécurité 30 000 au moins (grade 4).

## À ne pas dire
- Aucune méthode d'ouverture, de crochetage, de « bumping » ou de copie, même allusive. Ne pas parler de « casse », « anti-casse », « anti-crochetage » comme remède : on décrit le mécanisme, pas l'attaque.
- « 1848 / 1861 » : Yale Sr. a conçu le principe moderne en 1848 ; Yale Jr. a brevetté la petite clé plate en 1861. Ne dis pas « Yale a inventé la serrure ». L'Égypte est un principe, pas une serrure identique.
- Ne pas affirmer qu'« aucune clé de voisin ne peut ouvrir ta porte » : sur des cylindres identiques ou sur passe, si. La probabilité 1/30 000 est un calcul, non une statistique.
- Les cotes de goupilles (diamètre, pas, écart de hauteur) viennent de serrures américaines : ne pas les donner comme mesures du profil européen.
- Ne pas citer la norme EN 1303 comme lue : seul le tableau repris par LockWiki/Hoppe est lu.
- 6⁵ = 7 776 est un calcul, pas un chiffre de fabricant.

## Ce que la voix peut dire (dix phrases, vraies telles quelles)
1. Ta porte contient cinq petites tiges.
2. Chacune doit monter à une hauteur précise.
3. Ta clé les soulève toutes d'un coup.
4. Si une seule dépasse, le noyau reste bloqué.
5. Le noyau tourne dans un corps fixe.
6. Entre les deux, une ligne invisible.
7. La came, derrière, pousse le verrou.
8. La norme exige au moins cent clés différentes.
9. Les bons cylindres en comptent plus de trente mille.
10. Ta serrure ne lit pas ta clé. Elle mesure des hauteurs.

## Sources
- LockWiki EN 1303 : https://lockwiki.com/index.php/EN_1303 (tableau grades, différences minimales, pièces mobiles, lu).
- Hoppe BS EN 1303 : https://hoppe.com/gb-en/?p=60736 (résumé de la norme, vu en résultat de recherche seulement, non ouvert).
- Fiche C2000 : https://construnews.com/archivos/85158/pde353_scheda_c2000_gb.pdf (5 goupilles, clé 2,2 mm, 30 000 combinaisons, ressorts, dimensions 30/30 = 59 mm, lu).
- Fiche CY100 ASSA ABLOY : https://www.assaabloy.com/ae/en/product-assets/keys-and-cylinders/cy100/cy100-double-euro-cylinder/assets/datasheets/AA-CY100-Euro-Double-Cylinder-Datasheet.pdf (6 goupilles, 101 000 combinaisons, profil 17 mm, lu).
- Guide ASSA ABLOY IKON (classification EN 1303) : https://dach.assaabloy.com/at/images/catalog/mediacockpit/IKON/orig/technische_erlaeterungen_din_en_en.pdf (position 7, lu en partie).
- Legallais Europa : https://www.legallais.com/product-page-pdf//52044.pdf (5 goupilles, varié, code EN 1303 16010C42, lu).
- Foussier MACH II : https://static.foussier.fr/document/ft/FT-0000006788.pdf (6 goupilles, clé réversible, maillechort, lu).
- Wikipedia (pin tumbler) : https://en.wikipedia.org/wiki/Pin_tumbler_lock (histoire, Égypte, noms des goupilles, lu).
- Wikipédia DE Profilzylinder : https://de.wikipedia.org/wiki/Profilzylinder (brevets Yale, Wöhrle, vis M5, retrait de la clé, lu).
- LockWiki Kwikset Classic : https://lockwiki.com/index.php/Kwikset_Classic (rotor 12,65 mm, pas 3,81 mm, incrément 0,58 mm, lu).
- Non lues : DIN 18252 et EN 1303 (payantes), page ABUS (403).
