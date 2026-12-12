# 080 — La porte du lave-linge : elle refuse de s'ouvrir parce qu'un bout de métal chauffé la retient

Niveaux : **[P]** source primaire lue · **[S]** secondaire · **[O]** ordre de grandeur. 30 requêtes environ utilisées.

## Verdict sur l'angle

**À ajuster, mais ça tient.** Le fait vécu est universel (tout le monde a tiré sur un hublot qui ne cède pas). Mais « la porte reste bloquée par sécurité eau / chaleur / tambour » est la réponse que donnent déjà les SAV : le ressort de l'angle, c'est **le minuteur sans électronique** : un bilame chauffé par une CTP qui, en refroidissant, fait attendre la porte. C'est ça qu'on ouvre, pas « c'est la sécurité ».

**« Déjà vu en français » : partiellement.** Trouvé : des tutoriels de réparation et de déblocage (YouTube, TikTok, Samsung, Spareka, Test-Achats), et au moins un Short YouTube francophone dont le titre est « Voilà comment fonctionne le verrouillage de porte de machine… » (https://www.youtube.com/shorts/h5r7ZtwD6-U, **non lu : redirection vers le consentement YouTube**, contenu, chaîne et vues inconnus) et une vidéo « C'est quoi un verrou de porte de lave linge ? Démontage, explication et test ! » (youtube.com/watch?v=EkLSThRroNE, page non lisible, seul le titre est connu). Ce sont des chaînes de réparation, pas de la vulgarisation « tu l'as déjà vu chez toi ». Aucune vidéo TikTok de vulgarisation trouvée (recherche non connecté, partielle). **Risque moyen** ; Merwan doit le savoir. Angle de défense : ne pas parler panne ni déblocage, parler du minuteur de métal.

**Test du spectacle** : oui, à condition de montrer le tambour qui tourne vite derrière le verre (≈ 1 000 tr/min en essorage, soit ≈ 94 km/h au bord du tambour, voir chiffres), la main qui tire la poignée et le verrou qui retient : un événement physique en cours, lisible sans le son. **Test de l'histoire** : quelqu'un (un enfant, ou toi pressé avec une chaussette qui dépasse), un danger (un tambour à pleine vitesse, ou l'eau sur le sol), quelques secondes ; raison d'envoyer : « c'est pour ça que ta porte met deux minutes ». Passe les deux. Aucun cas réel d'accident sourcé n'a été trouvé, donc la scène est un scénario typique, le dire ainsi.

## La scène

Aucun cas daté et sourcé trouvé (pas d'enquête publique lue). **Scénario typique** : ton cycle est fini, le voyant s'éteint, tu tires sur la poignée : rien. Sourcé pour la partie « elle ne s'ouvre pas tout de suite » : Samsung FR [P-constructeur] : « Il faut environ 2 à 3 minutes pour que la porte s'ouvre. »

À montrer : la porte hublot de face puis un tiers-arrière, le tambour qui tourne à pleine vitesse en rayons X (essorage), la main sur la poignée, la porte qui ne bouge pas ; en coupe, le verrou : la lame de métal qui se courbe.

## Le système qui sauve

C'est **le verrou de hublot** (« sécurité de porte », « interlock » en anglais) : un petit boîtier fixé sur le cadre de la porte, qui accroche le crochet du hublot. Tous les lave-linge à hublot en ont un. Deux familles : verrou **thermique** (CTP + bilame, sans électronique, le plus répandu selon les sources secondaires) et verrou à **solénoïde** piloté par la carte (Electrolux « instantané », cf. plus bas). [S, P pour les manuels]

## Le mécanisme ouvert (5 à 8 pièces)

1. **Le crochet** (ou « pêne ») du hublot, qui entre dans le boîtier : il retient la porte.
2. **La gâche / coulisseau** : la pièce qui coulisse et que le verrou immobilise (brevet : « slide », « pawl » = cliquet).
3. **La résistance CTP** (« Heating PTC ») : un petit élément qui chauffe quand on le branche, et se limite lui-même en température. Résistance de bobine ≈ 1 000 Ω sur un modèle cité (Whitegoods Help, [S], « varie selon le modèle »).
4. **Le bilame** : deux métaux collés qui ne se dilatent pas pareil : chauffé, il se courbe ; refroidi, il se redresse.
5. **Le contact à action rapide** : il se ferme seulement quand le verrouillage est fait, et il autorise l'alimentation du moteur (brevet US4032180).
6. **Le solénoïde** (sur les modèles LG) : verrouille la porte par impulsion, avec une **CTP de protection** et une **came** qui force la coupure.
7. **La carte électronique** : décide d'envoyer le courant au verrou ; sur Electrolux, vérifie tambour immobile, niveau d'eau, température avant déverrouillage.

**Ce qui déclenche** : la carte alimente la CTP. **Ordre** : courant → la CTP chauffe → le bilame se courbe → il pousse la pièce qui bloque le crochet → le contact se ferme → le moteur peut démarrer. Pendant le cycle une diode limite la puissance de chauffe à la moitié (brevet). **Fin du cycle** : la carte coupe le courant → la CTP et le bilame refroidissent → le bilame se redresse → le crochet est libre. Le refroidissement **est** le minuteur.

**Délais sourcés**
- Samsung FR : 2 à 3 minutes ; Samsung BE : « verrou en métal » 3 à 5 minutes [P constructeur, Samsung BE lu].
- Electrolux (manuel TC2, [P] lu) : déverrouillage automatique « 1 à 4 minutes » par refroidissement de la CTP après une coupure de courant.
- Whitegoods Help et EngineerFix [S] : une à deux minutes, environ deux minutes pour que le bilame reprenne sa forme.
- LG (manuel WM3360H, [P] lu) : la CTP chauffe 1,5 à 5 s au verrouillage (donc le verrou se ferme en quelques secondes ; il met bien plus longtemps à s'ouvrir).

**Pourquoi ça marche (beat principe)** : le brevet Texas Instruments **US4032180** [P, lu sur Google Patents] dit que le **délai de refroidissement du bilame est calculé sur le temps que met le tambour à s'arrêter** après un essorage à pleine vitesse, et qu'il tient le verrou « jusqu'à l'arrêt complet » du tambour **même si le courant est coupé**. En mots simples : un métal chaud se refroidit lentement, tout seul, sans courant ; donc la porte ne peut pas s'ouvrir avant que le tambour ne soit arrêté, même en cas de coupure. Un ordre de grandeur à retenir : environ deux minutes.

## Chiffres

| Fait | Source | Niveau |
| --- | --- | --- |
| 2 à 3 minutes pour que la porte s'ouvre | Samsung FR, https://www.samsung.com/fr/support/home-appliances/la-porte-de-mon-lave-linge-ne-s-ouvre-pas-comment-puis-je-resoudre-ce-probleme/ | P (constructeur) |
| Verrou en métal : 3 à 5 minutes | Samsung BE | P (constructeur) |
| Électrolux : déverrouillage par refroidissement de la CTP en 1 à 4 min | Manuel Electrolux TC2, p. 47 (manualslib) | P (manuel de service, via manualslib) |
| Essorage ≈ 1 000 tr/min ou plus | EngineerFix | S |
| ≈ 94 km/h au bord d'un tambour de ≈ 50 cm à 1 000 tr/min (π × 0,5 m × 16,7 tr/s ≈ 26 m/s) | **calcul maison**, diamètre non sourcé | **O** (dire « plus de 80 km/h » ou ne pas le dire) |
| CTP de verrouillage chauffe 1,5 à 5 s | Manuel LG WM3360H | P |
| Bobine ≈ 1 000 Ω (varie) | Whitegoods Help | S |
| Brevet US4032180, Walter Pohl, Texas Instruments, priorité italienne 21/08/1973, dépôt US 16/08/1974, publié 28/06/1977 | Google Patents | P |
| Miele : ne se déverrouille pas au-dessus de **55 °C** | Résumé de recherche seulement ; **page Miele non lue : erreur 403** | S, **à ne pas citer comme lu** |
| Miele : le tambour peut tourner jusqu'à 30 min après la fin (anti-froissage) | idem, non lue (403) | S, idem |
| Electrolux « instantané » : la carte vérifie tambour arrêté, eau sous le bas de la porte, eau ≤ 40 °C avant d'ouvrir | Manuel Electrolux TC2 | P |

## Ce qui retourne une idée reçue (chute)

1. **« Ta porte est bloquée parce que ta machine est en panne. »** Faux : c'est ce qui marche. Un morceau de métal chauffé refroidit pendant ~2 minutes, et tant qu'il n'est pas refroidi, il tient le crochet. [S/P : brevet, Electrolux, Samsung]
2. **« Le verrou attend la fin du lavage. »** Non : sur les verrous thermiques, il attend **le refroidissement d'un bilame**, calculé pour que le tambour ait fini de tourner (brevet US4032180). Il n'est pas informé que le tambour est arrêté : il a juste un chrono en métal. (Ne pas dire « aucun capteur » pour tous les modèles : Electrolux instantané en a.)
3. **« Il n'y a pas d'électronique là-dedans. »** Vrai pour la famille CTP + bilame : la sécurité tient même quand le courant est coupé. Attention : pas vrai des serrures pilotées par la carte.

## La question du commentaire (fermée, deux camps)

- « Ton lave-linge : le hublot s'ouvre juste après le cycle… ou tu attends ? » (lecture chez soi, un mot : « attends » / « s'ouvre » ; réponse qui fait peur : « s'ouvre » = verrou HS ou contourné, d'où le danger).
- « Sur ta machine, il reste de l'eau dans le filtre en bas… oui ou non ? » (lecture faisable ; sert le réflexe).
- « Porte bloquée : tu tires… ou tu attends ? »

## Réflexe à emporter (079-style, une phrase, sourcée)

- **Ce soir** : attends 2 à 3 minutes avant de tirer (Samsung) ; si ça ne cède pas, regarde s'il reste de l'eau et vide par le **filtre en bas à droite** (Samsung FR) ; sinon débranche 10 à 20 minutes (Samsung FR). Jamais de force pendant un cycle.
- **Regard nouveau** : « La prochaine fois que ta porte attend, c'est un morceau de métal qui refroidit. »
- À ne pas faire : le sécuriser en le contournant (Whitegoods Help : un pontage permet d'ouvrir « pleine d'eau ou en rotation », commentaire d'un lecteur, S).

## L'histoire du système

Le brevet TI (Pohl) vise en 1973-77 le verrou à bilame chauffé par CTP : même principe qu'aujourd'hui. [P] La norme d'ensemble est la famille IEC / EN 60335-2-7 (lave-linge) ; **non lue** (aperçus IEC : 403 / sans texte), donc aucun seuil de norme n'est cité ici.

## Pour l'annonce

> **« Ta machine a fini, mais pendant deux minutes encore, elle refuse de lâcher ta porte. »** (16 mots, finit sur « porte »)

Un seul fait sûr (à dire en fin du 079) : Samsung dit « environ 2 à 3 minutes pour que la porte s'ouvre ». Si le mot promis par le 080 est « verrou » ou « s'ouvrir », remplacer le dernier mot : « …elle garde ta porte fermée : un verrou. »

## À ne pas dire

- « Elle attend que le tambour s'arrête » comme règle générale : sur CTP + bilame, c'est un **minuteur de refroidissement** calibré (brevet), pas une mesure ; sur d'autres machines, c'est la carte qui vérifie.
- « C'est à cause de la chaleur de la porte » : Samsung BE le dit, mais la page FR de Samsung ne dit rien de la chaleur, et le brevet parle du tambour. Dire « et parfois l'eau chaude », sourcé Samsung BE seulement.
- « 55 °C » (Miele) : page non lue.
- « 94 km/h » comme chiffre sourcé : c'est un calcul ; sinon « plus de 80 km/h ».
- « Toutes les machines ont un bilame » : faux ; il y a aussi des solénoïdes pilotés. Ne pas parler de « cire » : aucune source lue.
- Un accident réel : aucun lu, n'en pas inventer.

## Ce que la voix peut dire (dix phrases)

1. Ton cycle est fini. Ta porte ne s'ouvre pas.
2. Ce n'est pas une panne.
3. Dans la porte, un petit morceau de métal chauffe.
4. Deux métaux collés. Ils ne se dilatent pas pareil.
5. Chauds, ils se courbent et bloquent le crochet.
6. Le cycle finit. Le courant coupe.
7. Le métal refroidit. Il met environ deux minutes.
8. Pendant ce temps, ton tambour finit de tourner.
9. Même sans courant, la porte reste fermée.
10. Ta porte ne bloque pas. Elle attend que le métal refroidisse.

(Phrases 5, 8, 9 : vraies **pour les verrous CTP + bilame** ; le film doit dire « dans beaucoup de machines » ou montrer un tel verrou.)

## Sources

- Samsung FR (lue) : 2 à 3 min ; eau ; sécurité enfant ; débrancher 10 à 20 min ; rien sur la chaleur.
- Samsung BE (lue) : porte « extrêmement chaude » ; eau ; verrou en métal 3 à 5 min.
- Brevet US4032180, https://patents.google.com/patent/US4032180 (lue) : mécanisme CTP + bilame, délai calé sur l'arrêt du tambour.
- Manuel LG WM3360H, https://www.manualslib.com/manual/939379/Lg-Wm3360h-Ca.html?page=38 (lue) : pièces du verrou, impulsion 1,5 à 5 s.
- Manuel Electrolux TC2, https://www.manualslib.com/manual/738738/Electrolux-Tc2.html?page=47 (lue) : CTP refroidit 1 à 4 min ; carte vérifie tambour, eau, 40 °C.
- Whitegoods Help, https://www.whitegoodshelp.co.uk/washing-machine-door-lock/comment-page-1 (lue) : bilame, bobine ≈ 1 000 Ω, 1 à 2 min.
- EngineerFix, https://engineerfix.com/why-do-washing-machines-lock-during-a-cycle/ (lue) : 1 000 tr/min, ≈ 2 min.
- Siemens CH (lue) : aucune durée, pas de mention du délai.
- GE (lue) : verrouillage dès le départ.
- Miele FR : **non lue : erreur 403** (55 °C, 30 min : via résumé de recherche seulement).
- US4286811 (uspto.report) : non lue, 403.
- IEC 60335-2-7 (webstore IEC, iteh) : non lue, aperçus sans texte.
- Short YouTube h5r7ZtwD6-U : non lu (consentement). Vidéo EkLSThRroNE : titre seul.
