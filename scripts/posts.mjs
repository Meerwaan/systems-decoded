// What goes with each film on Instagram (Reels) and YouTube (Shorts), next to TikTok's caption: written into
// episode.json → post.instagram { caption, hashtags } and post.youtube { title, description, hashtags }.
// Rules kept for every platform: five hashtags at most · the caption never gives the chute away · it carries the
// word people search for · it ends on the question of the comment call. A Shorts title holds in 100 characters.
//   node scripts/posts.mjs            writes them · prints what does not fit
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/env.mjs";

const POSTS = {
  "001-detecteur-fumee": {
    instagram: {
      caption: "Il n'a jamais vu de fumée de sa vie. C'est pourtant lui qui te réveille à trois heures du matin.\n\nDossier 001 : on ouvre un détecteur de fumée.\n\nSois honnête : ton dernier test, c'était quand ?",
      hashtags: ["#detecteurdefumee", "#incendie", "#securite", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Détecteur de fumée : comment ça marche vraiment (il n'a jamais « vu » de fumée)",
      description: "Dossier 001 — on ouvre un détecteur de fumée : ce qu'il surveille pendant que tu dors, et ce qui le fait hurler.\n\nTon dernier test, c'était quand ?",
      hashtags: ["#shorts", "#detecteurdefumee", "#incendie", "#commentcamarche", "#science"],
    },
  },
  "002-airbag": {
    instagram: {
      caption: "Il t'explose au visage à 300 km/h. Et c'est exactement ce qui te sauve.\n\nDossier 002 : l'airbag, milliseconde par milliseconde.\n\nTes mains, elles sont où sur le volant ?",
      hashtags: ["#airbag", "#securiteroutiere", "#voiture", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Airbag : ce qui se passe en 150 millisecondes (et pourquoi tes mains comptent)",
      description: "Dossier 002 — l'airbag ouvert, du choc au dégonflage.\n\nTes mains, elles sont où sur le volant ?",
      hashtags: ["#shorts", "#airbag", "#securiteroutiere", "#voiture", "#science"],
    },
  },
  "003-ascenseur": {
    instagram: {
      caption: "Le câble de ton ascenseur casse. Tu ne tombes pas. Et ce n'est pas un câble qui te retient.\n\nDossier 003 : ce qui arrête une cabine en une demi-seconde.\n\nToi, tu sauterais au dernier moment ?",
      hashtags: ["#ascenseur", "#ingenierie", "#securite", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ascenseur : que se passe-t-il si le câble casse ?",
      description: "Dossier 003 — douzième étage, le câble casse : ce qui retient la cabine en une demi-seconde.\n\nTu sauterais au dernier moment, toi ?",
      hashtags: ["#shorts", "#ascenseur", "#ingenierie", "#securite", "#science"],
    },
  },
  "004-differentiel": {
    instagram: {
      caption: "Ta main se referme sur le fil et ne lâche plus. Ce qui coupe le courant à ta place, ce n'est pas ton disjoncteur.\n\nDossier 004 : l'interrupteur différentiel, trente millisecondes pour te lâcher.\n\nSur ton tableau, tu lis 30 mA… ou rien ?",
      hashtags: ["#electricite", "#differentiel", "#securite", "#bricolage", "#commentcamarche"],
    },
    youtube: {
      title: "Interrupteur différentiel 30 mA : ce qui te sauve de l'électrocution (pas le disjoncteur)",
      description: "Dossier 004 — 230 volts, ta main ne lâche plus : comment le différentiel coupe en trente millisecondes.\n\nSur ton tableau, tu lis 30 mA… ou rien ?",
      hashtags: ["#shorts", "#electricite", "#differentiel", "#bricolage", "#science"],
    },
  },
  "005-arret-urgence": {
    instagram: {
      caption: "Panne de courant dans un réacteur nucléaire. Ne touche à rien : il s'arrête tout seul, en deux secondes.\n\nDossier 005 : l'arrêt automatique d'un réacteur.\n\nUne fois arrêté, il chauffe encore combien de temps, à ton avis ?",
      hashtags: ["#nucleaire", "#energie", "#ingenierie", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Réacteur nucléaire : comment il s'arrête tout seul en 2 secondes",
      description: "Dossier 005 — panne de courant, et le réacteur s'arrête sans que personne ne touche à rien.\n\nUne fois arrêté, il chauffe encore combien de temps, à ton avis ?",
      hashtags: ["#shorts", "#nucleaire", "#energie", "#ingenierie", "#science"],
    },
  },
  "006-defibrillateur": {
    instagram: {
      caption: "Quelqu'un s'effondre devant toi. Au mur, une boîte verte peut le sauver, et tu ne peux pas te tromper : c'est elle qui décide.\n\nDossier 006 : le défibrillateur. Appeler le 15, masser, défibriller.\n\nLa plus proche de chez toi, elle est où ?",
      hashtags: ["#defibrillateur", "#premierssecours", "#sante", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Défibrillateur (DAE) : comment ça marche, et pourquoi tu ne peux pas te tromper",
      description: "Dossier 006 — arrêt cardiaque : appeler le 15, masser, défibriller. La boîte verte te dicte chaque geste et refuse de choquer un cœur qui bat.\n\nLa plus proche de chez toi, elle est où ?",
      hashtags: ["#shorts", "#defibrillateur", "#premierssecours", "#sante", "#science"],
    },
  },
  "007-siege-ejectable": {
    instagram: {
      caption: "On t'offre un vol en Rafale. Au décollage, ta main agrippe une poignée : la mauvaise. Deux secondes après, tu es sous un parachute.\n\nDossier 007 : le siège éjectable. Histoire vraie, Saint-Dizier, 2019.\n\nCe vol, on te l'offre : tu y vas ?",
      hashtags: ["#rafale", "#siegeejectable", "#aviation", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Siège éjectable du Rafale : 2 secondes entre la poignée et le parachute",
      description: "Dossier 007 — en 2019, un passager de 64 ans s'éjecte d'un Rafale sans le vouloir (rapport du BEA-É). Ce qui se passe pendant ces deux secondes.\n\nCe vol, on te l'offre : tu y vas ?",
      hashtags: ["#shorts", "#rafale", "#siegeejectable", "#aviation", "#science"],
    },
  },
  "008-paratonnerre": {
    instagram: {
      caption: "Un millième de seconde avant que la foudre touche ton toit, une tige de métal va l'appeler.\n\nDossier 008 : le paratonnerre, ce millième de seconde au ralenti.\n\nEt toi, si l'orage te surprend dehors : tu vas où ?",
      hashtags: ["#paratonnerre", "#foudre", "#orage", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Paratonnerre : ce qui se passe sur ton toit une milliseconde avant la foudre",
      description: "Dossier 008 — la foudre descend par bonds, tout ce qui dépasse lui répond… et une tige de métal décide de la suite.\n\nSi l'orage te surprend dehors, tu vas où ?",
      hashtags: ["#shorts", "#paratonnerre", "#foudre", "#orage", "#science"],
    },
  },
  "009-micro-ondes": {
    instagram: {
      caption: "Mille watts de micro-ondes, à dix centimètres de ton visage. Et entre les deux : une porte pleine de trous.\n\nDossier 009 : la porte du micro-ondes, et ce qui se passe si tu l'ouvres en plein chauffage.\n\nLe tien, il a quel âge ?",
      hashtags: ["#microondes", "#cuisine", "#physique", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Micro-ondes : pourquoi la lumière sort de la porte, et (presque) pas les ondes",
      description: "Dossier 009 — la porte de ton micro-ondes : sa plaque à trous, ses crochets, et ce qui se passe en dix millionièmes de seconde quand tu l'ouvres en plein chauffage.\n\nLe tien, il a quel âge ?",
      hashtags: ["#shorts", "#microondes", "#cuisine", "#physique", "#science"],
    },
  },
  "010-scie": {
    instagram: {
      caption: "Ta main glisse. Ton doigt touche la lame d'une scie en marche… et tu le gardes.\n\nDossier 010 : la scie qui s'arrête en moins de cinq millisecondes. Son inventeur l'a testée sur son propre doigt.\n\nEt toi, tu poserais le tien ?",
      hashtags: ["#bricolage", "#menuiserie", "#sawstop", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "La scie qui s'arrête quand elle touche ton doigt (SawStop) : comment ça marche",
      description: "Dossier 010 — moins de cinq millisecondes entre ton doigt et l'arrêt de la lame : le signal, le fil, le ressort, le bloc d'aluminium. Son inventeur l'a testée sur son doigt.\n\nEt toi, tu poserais le tien ?",
      hashtags: ["#shorts", "#sawstop", "#bricolage", "#menuiserie", "#science"],
    },
  },
  "011-fusible-pyro": {
    instagram: {
      caption: "Choc. Tes airbags partent. Et sous le plancher de ta voiture électrique, une autre charge explose.\n\nDossier 011 : le fusible pyrotechnique, une milliseconde pour couper quatre cents volts.\n\nLes câbles orange, tu savais ?",
      hashtags: ["#voitureelectrique", "#tesla", "#securiteroutiere", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Voiture électrique : la charge qui explose sous le plancher au moment de l'accident",
      description: "Dossier 011 — le fusible pyrotechnique : au choc, une charge tranche le cuivre de la batterie en une milliseconde. Et les volts, ils vont où ?\n\nLes câbles orange, tu savais ?",
      hashtags: ["#shorts", "#voitureelectrique", "#tesla", "#securiteroutiere", "#science"],
    },
  },
  "012-gaziniere": {
    instagram: {
      caption: "Ta casserole déborde. La flamme s'éteint. Le gaz, lui, sort toujours.\n\nDossier 012 : la gazinière. Une minute, en temps réel, jusqu'à ce qu'il se coupe tout seul — sans prise ni pile.\n\nLa tienne, elle a la petite pointe à côté de la flamme ?",
      hashtags: ["#gaziniere", "#cuisine", "#gaz", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Gazinière : la flamme s'éteint, le gaz continue… et ce qui le coupe en une minute",
      description: "Dossier 012 — la sécurité d'une plaque à gaz, filmée en temps réel : de la flamme qui s'éteint au gaz qui se coupe, sans prise ni pile.\n\nLa tienne, elle a la petite pointe à côté de la flamme ?",
      hashtags: ["#shorts", "#gaziniere", "#cuisine", "#gaz", "#science"],
    },
  },
  "013-halo": {
    instagram: {
      caption: "Premier tour. Ta Formule 1 traverse un rail d'acier, et prend feu.\n\nDossier 013 : le Halo. 192 km/h, 67 g, le feu — et un arceau de titane entre ton casque et l'acier.\n\nToi, ce Halo, tu étais pour… ou contre ?",
      hashtags: ["#f1", "#formule1", "#halo", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Halo de Formule 1 : 192 km/h dans un rail d'acier, le feu… et l'arceau qui tient",
      description: "Dossier 013 — le Halo, raconté par un accident réel : Bahreïn 2020, premier tour. Ce que fait vraiment cet arceau de titane au-dessus du casque.\n\nToi, tu étais pour ou contre ?",
      hashtags: ["#shorts", "#f1", "#formule1", "#halo", "#science"],
    },
  },
  "014-abs": {
    instagram: {
      caption: "Sous la pluie, tu écrases le frein… et ta pédale se met à trembler.\n\nDossier 014 : l'ABS. Ce tremblement, c'est ta voiture qui travaille — jusqu'à 40 fois par seconde.\n\nTa pédale, elle a déjà tremblé ?",
      hashtags: ["#abs", "#voiture", "#securiteroutiere", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "ABS : pourquoi ta pédale de frein tremble (et pourquoi il ne faut pas la lâcher)",
      description: "Dossier 014 — l'ABS ouvert : le capteur, le calculateur, les deux vannes et la pompe, et ce qui se passe dans ta roue quand tu écrases le frein sous la pluie.\n\nTa pédale, elle a déjà tremblé ?",
      hashtags: ["#shorts", "#abs", "#voiture", "#securiteroutiere", "#science"],
    },
  },
  "015-brin-arret": {
    instagram: {
      caption: "Tes roues touchent le pont du porte-avions. Et là… tu mets plein gaz.\n\nDossier 015 : le brin d'arrêt. Un Rafale, un câble d'acier, cent mètres — et sous le pont, ce qui freine vraiment.\n\nToi, cet appontage, tu le tentes ?",
      hashtags: ["#rafale", "#porteavions", "#marinenationale", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Rafale sur porte-avions : pourquoi il met plein gaz en touchant le pont (brin d'arrêt)",
      description: "Dossier 015 — le brin d'arrêt du Charles de Gaulle : la crosse, le câble, et sous le pont le frein hydraulique qui arrête un Rafale en cent mètres.\n\nToi, cet appontage, tu le tentes ?",
      hashtags: ["#shorts", "#rafale", "#porteavions", "#marinenationale", "#science"],
    },
  },
  "016-disjoncteur": {
    instagram: {
      caption: "Dans ton mur, un fil chauffe. Et ton disjoncteur… ne coupe pas.\n\nDossier 016 : le disjoncteur. Deux pièges dans la même boîte : un lent, un rapide.\n\nLe tien, il saute sur quoi ?",
      hashtags: ["#disjoncteur", "#electricite", "#electricien", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Disjoncteur : pourquoi il ne coupe pas tout de suite (bilame, bobine, arc électrique)",
      description: "Dossier 016 — un disjoncteur ouvert : le bilame qui attend, la bobine qui frappe en moins de deux centièmes de seconde, et la chambre qui éteint l'arc.\n\nLe tien, il saute sur quoi ?",
      hashtags: ["#shorts", "#disjoncteur", "#electricite", "#electricien", "#science"],
    },
  },
  "017-irm": {
    instagram: {
      caption: "L'IRM s'est tue. Tu entres… et ta bouteille d'oxygène t'est arrachée des mains.\n\nDossier 017 : l'aimant de l'IRM. 1,5 tesla, jour et nuit — et le bouton qui l'éteint vraiment.\n\nTu as déjà passé une IRM ?",
      hashtags: ["#irm", "#hopital", "#radiologie", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "IRM : son aimant reste allumé jour et nuit (et l'arrêt d'urgence ne le coupe pas)",
      description: "Dossier 017 — l'IRM ouverte : le fil supraconducteur dans son bain d'hélium, l'arrêt d'urgence qui ne coupe pas le champ, et l'arrêt de l'aimant.\n\nTu as déjà passé une IRM ?",
      hashtags: ["#shorts", "#irm", "#hopital", "#radiologie", "#science"],
    },
  },
  "018-cocotte-minute": {
    instagram: {
      caption: "Ta cocotte-minute siffle. Sous le couvercle, la vapeur pousse : plus de 350 kilos.\n\nDossier 018 : la cocotte-minute ouverte. Ses deux soupapes, son couvercle verrouillé… et le jour où elle se tait.\n\nElle te fait peur, ta cocotte-minute ?",
      hashtags: ["#cocotteminute", "#cuisine", "#securite", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Cocotte-minute : pourquoi elle siffle, et ce qui se passe le jour où elle se tait",
      description: "Dossier 018 — la cocotte-minute ouverte : pourquoi l'eau y bout à plus de 110 degrés, ses deux soupapes, son couvercle verrouillé… et le jour où la mousse monte vers la soupape.\n\nElle te fait peur, ta cocotte-minute ?",
      hashtags: ["#shorts", "#cocotteminute", "#cuisine", "#physique", "#science"],
    },
  },
  "019-pretensionneur": {
    instagram: {
      caption: "Choc frontal. Tu n'as pas encore bougé… et ta ceinture se resserre, seule.\n\nDossier 019 : le prétensionneur de ceinture de sécurité, demandé en commentaire. Une charge explosive, une turbine, une vingtaine de millièmes de seconde — et il ne sert qu'une fois.\n\nTa voiture… elle a déjà tapé ?",
      hashtags: ["#ceinturedesecurite", "#pretensionneur", "#securiteroutiere", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Prétensionneur de ceinture de sécurité : la charge explosive qui la retend au choc",
      description: "Dossier 019 — le prétensionneur de ceinture de sécurité, ouvert : l'enrouleur, la charge, la turbine, et ce qui se passe dans la sangle en une vingtaine de millièmes de seconde, avant même que ton corps arrive.\n\nTa voiture… elle a déjà tapé ?",
      hashtags: ["#shorts", "#ceinturedesecurite", "#pretensionneur", "#securiteroutiere", "#science"],
    },
  },
  "020-taipei-101": {
    instagram: {
      caption: "Typhon sur Taipei. Tu es au sommet d'une tour… et elle se balance.\n\nDossier 020 : Taipei 101 et la boule d'acier de 660 tonnes suspendue tout en haut. Typhon Soudelor, 2015 : on la regarde bouger, centimètre par centimètre.\n\nUn jour de typhon… tu montes ?",
      hashtags: ["#taipei101", "#architecture", "#ingenierie", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Taipei 101 : la boule d'acier de 660 tonnes suspendue en haut de la tour (typhon Soudelor)",
      description: "Dossier 020 — Taipei 101, 2015 : le typhon Soudelor frappe la tour, et tout en haut une boule d'acier de 660 tonnes se met à bouger. Ses plaques, ses câbles, ses vérins, sa butée… et ce que ça donne au pic de la tempête.\n\nUn jour de typhon… tu montes ?",
      hashtags: ["#shorts", "#taipei101", "#architecture", "#ingenierie", "#science"],
    },
  },
  "021-veille-tgv": {
    instagram: {
      caption: "Ton TGV file à 255 km/h. Dans la cabine… plus personne.\n\nDossier 021 : la veille automatique du TGV (la VACMA). Une pédale sous le pupitre, un compte à rebours, et un train qui sait s'arrêter seul. Mais elle a un angle mort.\n\nCette pédale, tu connaissais ?",
      hashtags: ["#tgv", "#sncf", "#train", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "TGV sans conducteur à 255 km/h : la pédale qui arrête le train toute seule (VACMA)",
      description: "Dossier 021 — la veille automatique du TGV, ouverte : la pédale, les touches, le compte à rebours, la sonnerie, et ce qui se passe quand plus personne ne répond. Jusqu'au train arrêté, 2 320 mètres plus loin.\n\nCette pédale, tu connaissais ?",
      hashtags: ["#shorts", "#tgv", "#sncf", "#train", "#science"],
    },
  },
  "022-batterie-telephone": {
    instagram: {
      caption: "Ton téléphone charge, sous ton oreiller. Dedans, sa batterie chauffe.\n\nDossier 022 : la batterie de téléphone. Entre ses deux électrodes, un film de plastique plus fin qu'un cheveu : son dernier rempart. Et ton oreiller travaille contre lui.\n\nTu le charges où, la nuit ?",
      hashtags: ["#batterietelephone", "#smartphone", "#lithium", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Batterie de téléphone : ce qui se passe quand elle chauffe sous ton oreiller",
      description: "Dossier 022 — la batterie de téléphone ouverte : deux électrodes séparées par presque rien, un film de plastique plus fin qu'un cheveu, un petit circuit qui surveille tout. Et ce qui se passe quand tu la charges sous l'oreiller.\n\nTu le charges où, la nuit ?",
      hashtags: ["#shorts", "#batterietelephone", "#smartphone", "#lithium", "#science"],
    },
  },
  "023-eolienne-de-secours": {
    instagram: {
      caption: "Au-dessus de l'Atlantique, ton avion n'a plus un seul moteur.\n\nDossier 023 : l'éolienne de secours des avions de ligne. Une petite hélice qui sort du ventre, toute seule, et qui garde l'avion pilotable. 24 août 2001 : un Airbus plane dix-neuf minutes jusqu'aux Açores. Mais elle ne fait pas tout.\n\nEn avion, tu as peur ?",
      hashtags: ["#avion", "#aviation", "#airbus", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Plus aucun moteur au-dessus de l'Atlantique : la petite hélice qui sauve l'avion",
      description: "Dossier 023 — l'éolienne de secours d'un avion de ligne (la RAT), ouverte : la trappe, le bras, l'hélice, la pompe. Et le vol Air Transat 236, qui a plané dix-neuf minutes sans moteur jusqu'aux Açores, en 2001.\n\nEn avion, tu as peur ?",
      hashtags: ["#shorts", "#avion", "#aviation", "#airbus", "#science"],
    },
  },
  "024-bloc-operatoire": {
    instagram: {
      caption: "Tu dors, sur la table d'opération. Dans un appareil, un fil touche le métal.\n\nDossier 024 : le bloc opératoire. Chez toi, ça ferait tout sauter. Ici, rien ne coupe : c'est voulu, et ça porte un nom, le schéma IT médical. Mais ça ne marche qu'une fois.\n\nÉlectriciens : qu'est-ce qu'on a simplifié ?",
      hashtags: ["#electricite", "#electricien", "#hopital", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Au bloc opératoire, un défaut électrique ne doit RIEN couper : le schéma IT médical",
      description: "Dossier 024 — le bloc opératoire ouvert : le transformateur d'isolement, le contrôleur permanent d'isolement, l'alarme. Pourquoi, ici, le premier défaut ne coupe rien… et pourquoi le deuxième, si.\n\nÉlectriciens : qu'est-ce qu'on a simplifié ?",
      hashtags: ["#shorts", "#electricite", "#electricien", "#hopital", "#science"],
    },
  },
  "025-esp": {
    instagram: {
      caption: "Un sanglier. Tu braques d'un coup… et l'arrière de ta voiture décroche.\n\nDossier 025 : l'ESP, demandé en commentaire. Ta voiture compare où tu veux aller et où elle va, et freine une seule roue pour te remettre dans l'axe. Et ce réflexe, elle le doit à un élan.\n\nLa tienne, elle est d'avant ou d'après 2014 ?",
      hashtags: ["#esp", "#voiture", "#securiteroutiere", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta voiture décroche : l'ESP freine UNE roue pour te rattraper (et c'est grâce à un élan)",
      description: "Dossier 025 — l'ESP ouvert : le capteur d'angle du volant, le capteur de lacet, le calculateur, le bloc qui freine une roue à la fois. Et le test de l'élan, en Suède, en 1997.\n\nLa tienne, elle est d'avant ou d'après 2014 ?",
      hashtags: ["#shorts", "#esp", "#voiture", "#securiteroutiere", "#science"],
    },
  },
  "026-soyouz-ms10": {
    instagram: {
      caption: "Ta fusée lâche, en pleine montée. Et ta tour de sauvetage… vient de partir.\n\nDossier 026 : Soyouz MS-10, le 11 octobre 2018. Il te reste quatre petits moteurs. Et ce qui a fait lâcher ta fusée était là avant même le décollage.\n\nToi, tu remontes… ou plus jamais ?",
      hashtags: ["#soyouz", "#espace", "#fusee", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta fusée lâche en pleine montée… et ta tour de sauvetage vient de partir (Soyouz MS-10)",
      description: "Dossier 026 — Soyouz MS-10, 11 octobre 2018 : à cinquante kilomètres du sol, un propulseur se détache mal et frappe la fusée. La tour de sauvetage est déjà partie. Ce qui ramène l'équipage tient en quatre petits moteurs. On l'ouvre.\n\nToi, tu remontes… ou plus jamais ?",
      hashtags: ["#shorts", "#soyouz", "#espace", "#fusee", "#science"],
    },
  },
  "027-voie-de-detresse": {
    instagram: {
      caption: "Ton camion n'a plus de freins. Ils ne sont pas cassés : ils sont trop chauds.\n\nDossier 027 : la voie de détresse, le lit d'arrêt des poids lourds. Ce qui va t'arrêter, ce sont des cailloux… et pas n'importe lesquels. Et tes freins, c'est ton propre pied qui les a fait chauffer.\n\nToi, en descente : frein, ou moteur ?",
      hashtags: ["#poidslourd", "#camion", "#securiteroutiere", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton camion n'a plus de freins : ce qui va t'arrêter, ce sont des cailloux (voie de détresse)",
      description: "Dossier 027 — la voie de détresse ouverte : le lit d'arrêt, ses grains ronds, sa glissière, sa butte de terre. Pourquoi les freins d'un poids lourd lâchent dans une longue descente, et comment quarante tonnes s'arrêtent sans toucher la pédale.\n\nToi, en descente : frein, ou moteur ?",
      hashtags: ["#shorts", "#poidslourd", "#camion", "#securiteroutiere", "#science"],
    },
  },
  "028-detecteur-co": {
    instagram: {
      caption: "Ta chaudière t'empoisonne. Et ton détecteur… ne dit rien.\n\nDossier 028 : le détecteur de monoxyde de carbone. Un gaz sans odeur, une centaine de morts par an en France, et un boîtier qui a le droit d'attendre une heure avant de sonner. Pourquoi ?\n\nLe tien, au plafond : fumée… ou CO ?",
      hashtags: ["#monoxydedecarbone", "#chauffage", "#maison", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta chaudière t'empoisonne… et ton détecteur de CO a le droit d'attendre une heure",
      description: "Dossier 028 — le détecteur de monoxyde de carbone ouvert : la membrane, l'électrode où le gaz s'oxyde, la puce, la pile. Pourquoi il ne sonne pas tout de suite, et pourquoi un détecteur qui n'est que de fumée ne voit pas ce gaz.\n\nLe tien, au plafond : fumée… ou CO ?",
      hashtags: ["#shorts", "#monoxydedecarbone", "#chauffage", "#maison", "#science"],
    },
  },
  "029-airbag-avalanche": {
    instagram: {
      caption: "Sous tes skis, la neige casse. La pente part avec toi.\n\nDossier 029 : l'airbag d'avalanche. Une poignée, une cartouche, un ballon sorti de ton dos en quelques secondes… si ta main tire. Et ce qui te fait remonter n'est pas ce que tu crois.\n\nToi, en hors-piste : avec airbag… ou sans ?",
      hashtags: ["#avalanche", "#ski", "#horspiste", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "La neige casse sous tes skis… et un ballon sort de ton dos (airbag d'avalanche)",
      description: "Dossier 029 — l'airbag d'avalanche ouvert : la poignée, la cartouche, le venturi qui aspire l'air, le ballon d'au moins 150 litres. Ce qui se passe dans la neige qui coule, et pourquoi un sac sur cinq ne se gonfle pas.\n\nToi, en hors-piste : avec airbag… ou sans ?",
      hashtags: ["#shorts", "#avalanche", "#ski", "#horspiste", "#science"],
    },
  },
  "030-prise-de-terre": {
    instagram: {
      caption: "Ta machine à laver est sous tension. Et rien n'a sauté.\n\nDossier 030 : la prise de terre. Un fil vert-jaune, une broche sur ta prise, un câble de cuivre nu autour des fondations. Ton différentiel marche… mais sans elle, il attend que le courant passe par toi.\n\nChez toi : des prises avec broche… ou sans ?",
      hashtags: ["#electricite", "#electricien", "#maison", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta machine à laver est sous tension… et rien n'a sauté : la prise de terre",
      description: "Dossier 030 — la prise de terre ouverte : le conducteur de protection vert-jaune, la broche de la prise, le tableau, le câble de cuivre nu autour des fondations. Ce qu'elle fait vraiment le jour d'un défaut.\n\nÉlectriciens : qu'est-ce qu'on a simplifié ? Et chez toi : avec broche… ou sans ?",
      hashtags: ["#shorts", "#electricite", "#electricien", "#maison", "#science"],
    },
  },
  "HS01-pare-brise": {
    instagram: {
      caption: "Ton pare-brise doit casser pour réussir son test. Pourquoi ? On l'a suivi du sable jusqu'au jour où on lâche une tête de dix kilos dessus.\n\nHors-série 01 : notre tout premier grand format, près de neuf minutes. Il t'attend sur notre chaîne YouTube : le lien est en bio.\n\nTa vitre conducteur, tu sais lire le petit tampon dans son coin ?",
      hashtags: ["#parebrise", "#commentcestfait", "#voiture", "#securiteroutiere", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton pare-brise DOIT casser : notre premier grand film t'explique pourquoi",
      description: "Hors-série 01 — on a suivi ton pare-brise du sable en fusion jusqu'au test où on lâche une tête de dix kilos dessus. Le film complet (8 min 51) est sur la chaîne, lié juste sous ce Short.\n\nTa vitre conducteur, tu sais lire le petit tampon dans son coin ?",
      hashtags: ["#shorts", "#parebrise", "#commentcestfait", "#voiture", "#science"],
    },
  },
  "HS02-poste-haute-tension": {
    instagram: {
      caption: "Une ligne de 400 000 volts, coupée. Ton détecteur ne réagit pas. Tout a l'air mort… et elle peut encore te tuer.\n\nCinq gestes pour rentrer chez toi : les cinq opérations de la consignation. Et le dernier, dans le mauvais ordre, tue. Le bon, tu le connais ?\n\nNotre nouveau grand format t'emmène là où tu n'entres jamais, dans un poste électrique. Le film complet, plus de neuf minutes, t'attend sur notre chaîne YouTube : le lien est en bio.",
      hashtags: ["#electricien", "#hautetension", "#consignation", "#electricite", "#lesaviezvous"],
    },
    youtube: {
      title: "Coupée… et pourtant mortelle : 400 000 volts, et 5 gestes pour rentrer chez toi",
      description: "Une ligne de 400 000 volts coupée peut encore te tuer. Notre nouveau grand format t'emmène dans un poste électrique, là où tu n'entres jamais : les cinq gestes de la consignation, un par un. Le film complet (9 min 10) est sur la chaîne, lié juste sous ce Short.\n\nLe dernier geste, dans le mauvais ordre, tue. Le bon, tu le connais ?",
      hashtags: ["#shorts", "#electricien", "#hautetension", "#consignation", "#electricite"],
    },
  },
  "HS03-evacuation-avion": {
    instagram: {
      caption: "Évacuation d'un avion en feu : cinq portes sur huit restent fermées. Il en reste trois, pour 379 personnes, et la fumée descend du plafond.\n\nDans chaque porte dort un toboggan plié. Sa bouteille de gaz ne suffit pas à le gonfler : il avale l'air du dehors. Et ce soir-là, presque personne ne prend son sac.\n\nLe film complet, près de neuf minutes, t'attend sur notre chaîne YouTube : le lien est en bio.\n\nEt toi : ton sac… tu le laisses, ou tu le prends ?",
      hashtags: ["#evacuation", "#avion", "#aviation", "#securite", "#lesaviezvous"],
    },
    youtube: {
      keyword: "évacuation avion",
      title: "Évacuation avion : 3 portes pour 379 personnes… et toi, ton sac, tu le prends ?",
      description: "Évacuation d'un avion en feu : cinq portes sur huit fermées, trois toboggans, 379 personnes. Le toboggan se gonfle en avalant l'air ; le reste de la nuit est dans le film complet (8 min 54), lié juste sous ce Short.\n\nTon sac : tu le laisses, ou tu le prends ?",
      hashtags: ["#shorts", "#evacuation", "#avion", "#aviation", "#securite"],
    },
  },
  "HS04-porte-avions": {
    instagram: {
      caption: "Porte-avions Charles de Gaulle : tes moteurs sont à fond, et ton Rafale ne bouge pas. Une seule pièce le retient, faite pour casser. Quand elle cède : 240 km/h en 75 mètres.\n\nSous le pont, deux cylindres, deux pistons, un croc accroché à ton avion. Et la vapeur qui les pousse vient d'un endroit que tu n'imagines pas.\n\nLe film complet, dix minutes, du lancement au retour de nuit, t'attend sur notre chaîne YouTube : le lien est en bio.\n\nEt ce soir, de nuit, trois câbles t'attendent. Lequel t'attrape : Athéna, le premier… ou Andromède, le dernier avant la mer ?",
      hashtags: ["#porteavions","#charlesdegaulle","#rafale","#marinenationale","#lesaviezvous"],
    },
    youtube: {
      keyword: "porte-avions Charles de Gaulle",
      title: "Porte-avions Charles de Gaulle : moteurs à fond… et ton Rafale ne bouge pas",
      description: "Porte-avions Charles de Gaulle : moteurs à fond, ton Rafale ne bouge pas. Une seule pièce le retient, faite pour casser ; quand elle cède, 240 km/h en 75 mètres. Le film complet (10 min 28), du lancement au retour de nuit, est lié juste sous ce Short.\n\nCe soir, de nuit : Athéna, le premier câble… ou Andromède, le dernier avant la mer ?",
      hashtags: ["#shorts","#porteavions","#charlesdegaulle","#rafale","#marinenationale"],
    },
  },
  "HS05-hudson": {
    "instagram": {
      "caption": "Avion de l'Hudson, le vol US Airways 1549 : tes deux moteurs viennent d'avaler des oies, à 860 mètres au-dessus de New York. Ta check-list, elle, est écrite pour plus de 6 000.\n\nDans chacun des deux moteurs, une oie d'environ 3,6 kilos. Et le gros oiseau de ses essais de certification pesait la moitié.\n\nLe film complet, onze minutes, reconstitué seconde par seconde, t'attend sur notre chaîne YouTube : le lien est en bio.\n\nL'aéroport était juste derrière. Le demi-tour, il passait… oui ou non ?",
      "hashtags": [
        "#avionhudson",
        "#sully",
        "#aviation",
        "#amerrissage",
        "#lesaviezvous"
      ]
    },
    "youtube": {
      "keyword": "avion de l'Hudson",
      "title": "Avion de l'Hudson : tes deux moteurs viennent d'avaler des oies… demi-tour ou fleuve ?",
      "description": "Avion de l'Hudson, vol US Airways 1549 : deux moteurs qui avalent des oies à 860 mètres au-dessus de New York, une check-list écrite pour plus de 6 000, et l'aéroport derrière toi. Le film complet (11 min 20), reconstitué seconde par seconde d'après le rapport d'enquête, est lié juste sous ce Short.\n\nLe demi-tour vers l'aéroport : il passait… oui ou non ?",
      "hashtags": [
        "#shorts",
        "#avionhudson",
        "#sully",
        "#aviation",
        "#amerrissage"
      ]
    }
  },
  "032-barre-anti-panique": {
    instagram: {
      caption: "La foule t'écrase contre une porte fermée. Et c'est elle qui te sauve.\n\nDossier 032 : la barre anti-panique. Une barre-levier, un boîtier, un pêne planté dans la gâche. Elle doit lâcher même quand toute une salle pousse dessus. En 1883, à Sunderland, une porte sans elle a coûté la vie à 183 enfants.\n\nTa porte de secours, au boulot ou au lycée : barre… ou poignée ?",
      hashtags: ["#securite", "#histoire", "#portedesecours", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "La foule t'écrase contre une porte fermée… et c'est elle qui te sauve : la barre anti-panique",
      description: "Dossier 032 — la barre anti-panique ouverte : la barre-levier, le boîtier, le pêne, la gâche, le ressort. Pourquoi elle doit lâcher même sous la poussée d'une foule, et ce qui s'est passé à Sunderland en 1883.\n\nTa porte de secours, au boulot ou au lycée : barre… ou poignée ?",
      hashtags: ["#shorts", "#securite", "#histoire", "#commentcamarche", "#science"],
    },
  },
  "033-porte-avion": {
    instagram: {
      caption: "Ton voisin force la porte, en plein vol. Elle ne bouge pas.\n\nDossier 033 : la porte d'avion. Une poignée, des crochets de verrouillage… et autour, des butées. En croisière, personne ne peut l'ouvrir, même en le voulant. Pourtant, en Corée, un passager en a ouvert une.\n\nEt toi, la place près de la porte : tu la prends… ou jamais ?",
      hashtags: ["#avion", "#aviation", "#securite", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton voisin force la porte de l'avion en plein vol… et elle ne bouge pas",
      description: "Dossier 033 — la porte d'avion ouverte : poignée, crochets de verrouillage, cadre, butées. Pourquoi, en croisière, personne ne peut l'ouvrir… et pourquoi un passager en a ouvert une en Corée, à l'approche.\n\nEt toi, la place près de la porte : tu la prends… ou jamais ?",
      hashtags: ["#shorts", "#avion", "#aviation", "#securite", "#science"],
    },
  },
  "035-passage-a-niveau": {
    instagram: {
      caption: "Ta voiture est sur les rails. Et cette barrière est faite pour casser.\n\nDossier 035 : le passage à niveau. Un feu rouge qui s'allume au moins vingt secondes avant le train, une sonnerie, des demi-barrières blanc et rouge… et une lisse conçue pour céder. Pourquoi, et quoi faire, dans l'ordre, si tu es piégé entre elles.\n\nLe passage à niveau près de chez toi : un téléphone… ou une pancarte ?",
      hashtags: ["#passageaniveau", "#securiteroutiere", "#train", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta voiture est sur les rails… et cette barrière est faite pour casser : le passage à niveau",
      description: "Dossier 035 — le passage à niveau ouvert : le feu rouge R24, la sonnerie, les demi-barrières d'entrée puis de sortie, la lisse blanc et rouge conçue pour céder. Et ce qu'il faut faire, dans l'ordre, si ta voiture est piégée entre les barrières.\n\nLe passage à niveau près de chez toi : un téléphone… ou une pancarte ?",
      hashtags: ["#shorts", "#passageaniveau", "#securiteroutiere", "#train", "#science"],
    },
  },
  "031-tcas": {
    instagram: {
      caption: "Un avion fonce droit sur toi. Ta machine dit : monte. Le contrôleur : descends.\n\nDossier 031 : le TCAS, l'anticollision des avions de ligne. Une antenne qui interroge l'autre avion chaque seconde, son transpondeur qui répond, un calculateur qui compte le temps qui reste… et deux machines qui se parlent avant de te donner un ordre.\n\nCinq secondes pour obéir : tu obéis… ou tu hésites ?",
      hashtags: ["#aviation", "#avion", "#pilote", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta machine dit « monte », le contrôleur dit « descends » : le TCAS, l'anticollision des avions",
      description: "Dossier 031 — le TCAS (ACAS II) ouvert : l'antenne qui interroge l'autre avion chaque seconde, le transpondeur qui répond, le calculateur qui mesure le temps avant le point le plus proche, et les deux machines qui se mettent d'accord : l'une dit monte, l'autre descends.\n\nPilotes : qu'est-ce qu'on a simplifié ? Et toi, cinq secondes pour obéir : tu obéis… ou tu hésites ?",
      hashtags: ["#shorts", "#aviation", "#avion", "#pilote", "#science"],
    },
  },
  "034-boite-noire": {
    instagram: {
      caption: "Une boîte noire coule. On va la chercher presque deux ans.\n\nDossier 034 : la boîte noire. Sa balise, réveillée par l'eau, n'appelle que trente jours, et ne porte qu’à quelques kilomètres. Au fond de l'Atlantique, par 3 900 mètres, il ne reste qu'une chose pour tenir.\n\nTon prochain avion : d'avant 2021… ou d'après ?",
      hashtags: ["#boitenoire", "#avion", "#aviation", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Une boîte noire coule… et on va la chercher presque deux ans : la boîte noire",
      description: "Dossier 034 — la boîte noire ouverte : la balise qui s'allume au contact de l'eau, le boîtier et son électronique, et au milieu, le module mémoire blindé. Le Rio-Paris de 2009 : une épave par 3 900 mètres, retrouvée en avril 2011.\n\nPilotes, mécanos : qu'est-ce qu'on a simplifié ? Et ton prochain avion : d'avant 2021… ou d'après ?",
      hashtags: ["#shorts", "#boitenoire", "#avion", "#aviation", "#science"],
    },
  },
  "036-eolienne": {
    instagram: {
      caption: "Tempête. Au-dessus de toi, les pales s'emballent. Et il ne leur reste qu'une batterie.\n\nDossier 036 : l'éolienne. Une nacelle, un moyeu, et pour chaque pale, un moteur et sa propre batterie. Pourquoi une pale tournée de quatre-vingt-dix degrés ne pousse plus… et ce qui s'est passé à Formerie, dans l'Oise, en 2019.\n\nUne éolienne à l'arrêt par grand vent : panne… ou sécurité ?",
      hashtags: ["#eolienne", "#energie", "#tempete", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Tempête : les pales s'emballent… et il ne leur reste qu'une batterie : l'éolienne",
      description: "Dossier 036 — l'éolienne ouverte : la nacelle, le moyeu, et pour chaque pale un moteur de pitch et sa propre batterie de secours. Pourquoi une pale mise en drapeau, tournée de quatre-vingt-dix degrés, ne porte plus, et pourquoi une seule suffit à ralentir le rotor. Et Formerie, dans l'Oise, en 2019 : des batteries au tiers de leur capacité, un mât plié en deux.\n\nTechniciens éoliens : qu'est-ce qu'on a simplifié ? Et toi, une éolienne à l'arrêt par grand vent : panne… ou sécurité ?",
      hashtags: ["#shorts", "#eolienne", "#energie", "#tempete", "#science"],
    },
  },
  "037-parachute": {
    instagram: {
      caption: "Tu tombes, inconscient. Ton sac, lui, est réveillé.\n\nDossier 037 : le déclencheur du parachute de secours. Un boîtier d'environ 200 grammes, un capteur de pression, un coupe-boucle… et quatre secondes pour agir à ta place. À condition que tu l'aies allumé ce matin.\n\nTu fais confiance au boîtier… ou à ta main ?",
      hashtags: ["#parachutisme", "#parachute", "#skydiving", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Tu tombes, inconscient… et ton sac, lui, est réveillé : le déclencheur du parachute de secours",
      description: "Dossier 037 — le déclencheur automatique du parachute de secours (AAD) ouvert : le boîtier et son capteur de pression, le câble, le coupe-boucle et la boucle qui garde le secours fermé. Pourquoi plus de 35 mètres par seconde, vers 225 mètres du sol, veut dire que personne n'a tiré… et ce qu'il fait à ta place.\n\nSauteurs : qu'est-ce qu'on a simplifié ? Et toi : tu fais confiance au boîtier… ou à ta main ?",
      hashtags: ["#shorts", "#parachutisme", "#parachute", "#skydiving", "#science"],
    },
  },
  "038-sous-marin": {
    instagram: {
      caption: "Ton sous-marin fonce dans une montagne. Elle n'est pas sur ta carte.\n\nDossier 038 : la chasse d'urgence du sous-marin. Des bouteilles d'air comprimé, des vannes, des ballasts… et pourquoi un mètre cube d'eau chassé par de l'air, c'est une tonne en moins. Le 8 janvier 2005, à 160 mètres, l'USS San Francisco l'a vécu, l'avant écrasé.\n\nLa faute : à la carte… ou à ceux qui la lisent ?",
      hashtags: ["#sousmarin", "#marine", "#ocean", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton sous-marin fonce dans une montagne… qui n'est pas sur ta carte : la chasse d'urgence",
      description: "Dossier 038 — la chasse d'urgence aux ballasts ouverte : les bouteilles d'air comprimé, les vannes, les ballasts entre la coque épaisse et la coque légère. Pourquoi un mètre cube d'eau remplacé par de l'air allège le bateau d'environ une tonne (Archimède). Et le 8 janvier 2005 : l'USS San Francisco, à 160 mètres et à pleine vitesse, contre une montagne sous-marine absente de sa carte.\n\nEn mémoire de Joseph Allen Ashley, 24 ans.\n\nSous-mariniers : qu'est-ce qu'on a simplifié ? Et toi : la faute, à la carte… ou à ceux qui la lisent ?",
      hashtags: ["#shorts", "#sousmarin", "#marine", "#ocean", "#science"],
    },
  },
  "CR01-tchernobyl": {
    instagram: {
      caption: "Tchernobyl, 26 avril 1986, 1 h 23 : on appuie sur l'arrêt d'urgence… et le réacteur accélère.\n\nCompte à rebours 01 : la nuit de Tchernobyl, à la seconde près. L'essai préparé la veille, les barres retirées une à une, la turbine qui ralentit, le bouton AZ-5 — et ce qu'il a fait d'abord. Tout est vrai, reconstitué en maquette.\n\nPour toi : les hommes… ou la machine ?",
      hashtags: ["#tchernobyl", "#chernobyl", "#nucleaire", "#histoire", "#comptearebours"],
    },
    youtube: {
      title: "Tchernobyl, 1 h 23 : on appuie sur l'arrêt d'urgence… et le réacteur accélère",
      description: "Compte à rebours 01 — la nuit du 26 avril 1986 à Tchernobyl, reconstituée à la seconde : l'essai préparé à 14 h la veille, la puissance qui s'effondre, les barres retirées (8 quand le règlement en exige 15), la turbine qui ralentit, puis le bouton AZ-5 — et ce qu'il a fait d'abord. Et ce qui a changé depuis sur les réacteurs de ce type.\n\nPour toi : les hommes… ou la machine ?",
      hashtags: ["#shorts", "#tchernobyl", "#nucleaire", "#histoire", "#science"],
    },
  },
  "039-cendrier-reacteur": {
    instagram: {
      caption: "Ton réacteur nucléaire fond. L'acier lâche. Et on le laisse couler.\n\nDossier 039 : le récupérateur de corium de l'EPR. Une fosse en béton sacrificiel, une porte fusible, un canal… et une chambre de 170 m², vide. Pourquoi un cœur fondu étalé ne perce plus le sol. Une reconstitution : ce système n'a jamais servi en conditions réelles.\n\nLe réacteur près de chez toi : chambre d'étalement… ou pas ?",
      hashtags: ["#nucleaire", "#reacteur", "#energie", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton réacteur nucléaire fond… et on le laisse couler : le récupérateur de corium",
      description: "Dossier 039 — le récupérateur de corium (« core catcher ») de l'EPR ouvert : la fosse en béton sacrificiel sous la cuve, la porte fusible, le canal, la chambre d'étalement de 170 m² et la piscine du bâtiment réacteur. Pourquoi un cœur fondu étalé devient mince et ne perce plus le sol. Une reconstitution : ce système n'a jamais servi en conditions réelles.\n\nIngénieurs et techniciens du nucléaire : qu'est-ce qu'on a simplifié ? Et toi : le réacteur près de chez toi, chambre d'étalement… ou pas ?",
      hashtags: ["#shorts", "#nucleaire", "#reacteur", "#energie", "#science"],
    },
  },
  "040-abri-anti-feu": {
    instagram: {
      caption: "Le feu te passe dessus. Et tu es sous une feuille d'alu.\n\nDossier 040 : l'abri anti-feu des pompiers forestiers. Une feuille d'aluminium sur de la silice, une lame d'air, de la fibre de verre, une seconde feuille… et comment un métal qui fond bien avant les flammes te garde en vie dessous. Le 29 août 1985, sur une crête de l'Idaho, 73 pompiers encerclés s'y sont couchés.\n\nPour ne pas griller : pieds vers le feu… ou tête vers le feu ?",
      hashtags: ["#pompier", "#feudeforet", "#incendie", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Le feu te passe dessus… et tu es sous une feuille d'alu : l'abri anti-feu des pompiers",
      description: "Dossier 040 — l'abri anti-feu individuel (« fire shelter ») des pompiers forestiers ouvert : la feuille d'aluminium collée sur la silice, la lame d'air, la fibre de verre et la seconde feuille tournée vers toi. Pourquoi le feu te chauffe surtout par rayonnement, et ce que deux kilos plié sur un sac en font. Et le 29 août 1985, dans l'Idaho (Butte Fire) : 73 pompiers encerclés sur une crête, une heure et demie sous leurs abris. Une reconstitution.\n\nPompiers forestiers : qu'est-ce qu'on a simplifié ? Et toi : pieds vers le feu… ou tête vers le feu ?",
      hashtags: ["#shorts", "#pompier", "#feudeforet", "#incendie", "#science"],
    },
  },
  "041-bouclier-iss": {
    instagram: {
      caption: "Un débris fonce sur ta tête. Dix kilomètres par seconde. Ta station le laisse frapper.\n\nDossier 041 : le bouclier anti-débris de l'ISS. Une tôle d'aluminium d'un ou deux millimètres, dix centimètres de vide, un matelas de céramique et de kevlar… et pourquoi une tôle fine devant du vide arrête ce qu'une plaque épaisse laisserait passer. Et le 15 novembre 2021, quand plus de 1 500 morceaux sont arrivés.\n\nLe plus dangereux là-haut : le gros… ou le petit ?",
      hashtags: ["#espace", "#iss", "#astronaute", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Un débris fonce sur ta tête à 10 km/s… et ta station le laisse frapper : le bouclier de l'ISS",
      description: "Dossier 041 — le bouclier anti-débris de la Station spatiale internationale ouvert (le bouclier de Whipple « rembourré », imaginé par l'astronome Fred Whipple dans les années 1940) : une tôle d'aluminium d'un ou deux millimètres, une dizaine de centimètres de vide, un matelas de céramique (Nextel) et de kevlar, puis la coque, presque cinq millimètres. Pourquoi, à dix kilomètres par seconde, le débris ne perce pas la tôle fine : il s'y brise en un nuage qui s'étale avant d'arriver. Ce qu'il arrête, environ un centimètre… et ce qu'il n'arrête pas : le 15 novembre 2021.\n\nIngénieurs, passionnés d'espace : qu'est-ce qu'on a simplifié ? Et toi : le plus dangereux là-haut, le gros… ou le petit ?",
      hashtags: ["#shorts", "#espace", "#iss", "#astronaute", "#science"],
    },
  },
  "042-toit-du-char": {
    instagram: {
      caption: "Tes obus brûlent. Le toit de ton char saute. Exprès.\n\nDossier 042 : le compartiment à obus à l'arrière de la tourelle. Un panneau de toit fait pour lâcher le premier, deux portes blindées coulissantes, et une came en forme d'œuf qui les verrouille. Pourquoi un feu de poudre sort toujours là où ça résiste le moins.\n\nÀ cette porte : un homme… ou une machine ?",
      hashtags: ["#char", "#ingenierie", "#physique", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Tes obus brûlent… et le toit de ton char saute exprès",
      description: "Dossier 042 — le compartiment à obus d'un char, ouvert : le caisson à l'arrière de la tourelle, le panneau de toit qui doit lâcher le premier, les deux portes blindées coulissantes et la came qui les verrouille quand le toit s'envole (brevet de 1993). Pourquoi un feu de poudre sort là où ça résiste le moins. Scénario type, reconstitué en 3D.\n\nTankistes : qu'est-ce qu'on a simplifié ? Et toi : à cette porte, un homme… ou une machine ?",
      hashtags: ["#shorts", "#char", "#ingenierie", "#physique", "#science"],
    },
  },
  "044-gilet-pare-balles": {
    instagram: {
      caption: "Tu prends une balle. Tu crois à une pierre.\n\nDossier 044 : le gilet pare-balles souple. Une housse, des dizaines de couches de fils croisés, souvent du Kevlar… et pourquoi un tissu qui étale l'énergie sur des centaines de fils attrape une balle d'arme de poing. La nuit du 1er juillet 2023, à Nîmes, un policier a découvert une balle logée dans son gilet.\n\nUn gilet pare-balles arrête aussi un couteau : vrai… ou faux ?",
      hashtags: ["#giletpareballes", "#police", "#kevlar", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Tu prends une balle… et tu crois à une pierre : le gilet pare-balles souple",
      description: "Dossier 044 — le gilet pare-balles souple ouvert : la housse, les dizaines de couches de fibres (aramide type Kevlar, ou polyéthylène), les fils croisés et les coutures. Pourquoi un tissu arrête une balle d'arme de poing : il ne bloque pas en un point, il étale l'énergie sur des centaines de fils, et la balle s'écrase en champignon. Le revers : le tissu se creuse vers toi — la norme américaine NIJ tolère 44 mm de creux dans l'argile d'essai. Et contre un fusil, il faut une plaque dure. Le cas réel : Nîmes, nuit du 30 juin au 1er juillet 2023. Une reconstitution.\n\nPoliciers, gendarmes, secouristes : qu'est-ce qu'on a simplifié ? Et toi : un gilet pare-balles arrête aussi un couteau, vrai… ou faux ?",
      hashtags: ["#shorts", "#giletpareballes", "#police", "#kevlar", "#science"],
    },
  },
  "043-faisceau-cern": {
    instagram: {
      caption: "Ton faisceau porte l'énergie d'un train lancé. Un grain de poussière va le jeter dehors.\n\nDossier 043 : la sortie de secours du LHC, au CERN. 3 600 capteurs, 15 aimants qui s'allument dans un trou de trois microsecondes, 700 mètres de ligne, un bloc de graphite de six tonnes… et pourquoi un faisceau qui percerait n'importe quel matériau finit par y dessiner un « e ». Une reconstitution.\n\nCouper pour un grain : trop prudent… ou juste assez ?",
      hashtags: ["#cern", "#physique", "#science", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton faisceau porte l'énergie d'un train lancé… et un grain de poussière va le jeter dehors",
      description: "Dossier 043 — la sortie de secours du LHC ouverte : les 3 600 capteurs de pertes, les quinze aimants d'extraction qui s'allument dans un trou de trois microsecondes, les dix aimants de dilution, la ligne de 700 mètres et le bloc de graphite de six tonnes refroidi à l'air. Pourquoi un faisceau qui percerait n'importe quel matériau en un point est étalé en un « e » d'un mètre vingt. Et les « UFO » : ces grains de poussière qui tombent dans le faisceau et font jeter la machine. Une reconstitution.\n\nPhysiciens des accélérateurs : qu'est-ce qu'on a simplifié ? Et toi : couper pour un grain, trop prudent… ou juste assez ?",
      hashtags: ["#shorts", "#cern", "#physique", "#science", "#lhc"],
    },
  },
  "045-autodestruction-fusee": {
    instagram: {
      caption: "Ta fusée bascule et se déchire. Puis elle se détruit toute seule… comme prévu.\n\nDossier 045 : le système de destruction des fusées, et la sauvegarde du CNES à Kourou. Une antenne, un verrou de sécurité, un détonateur, un cordeau… et une charge pliée en V qui tranche deux centimètres d'acier. Le 4 juin 1996, Ariane 5 l'a déclenchée à son premier vol.\n\nUne fusée qui dévie : un humain décide… ou la machine ?",
      hashtags: ["#fusee", "#ariane5", "#espace", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta fusée se déchire… puis se détruit toute seule, comme prévu : l'autodestruction d'Ariane 5",
      description: "Dossier 045 — le système de destruction d'une fusée ouvert : l'antenne et son récepteur, le verrou de sécurité-armement, le détonateur, le cordeau détonant et la charge linéaire, pliée en V et doublée de cuivre, dont le jet de métal tranche jusqu'à 22 mm d'acier. Et le 4 juin 1996, à Kourou : le vol 501 d'Ariane 5, son guidage qui s'arrête 36,7 secondes après l'allumage, ses boosters qui s'arrachent… et la destruction qui se déclenche automatiquement, comme prévu, sous l'œil de la sauvegarde du CNES. Une reconstitution : la chaîne pyrotechnique montrée est celle, générique, des systèmes décrits par la NASA et Pyroalliance.\n\nIngénieurs, passionnés d'espace : qu'est-ce qu'on a simplifié ? Et toi : une fusée qui dévie, un humain décide… ou la machine ?",
      hashtags: ["#shorts", "#fusee", "#ariane5", "#espace", "#science"],
    },
  },
  "CR02-deepwater": {
    instagram: {
      caption: "Deepwater Horizon, 20 avril 2010, 21 h 40 : la boue jaillit jusqu'en haut du derrick. Neuf minutes plus tard, tout explose.\n\nCompte à rebours 02 : la soirée du golfe du Mexique, minute par minute. Le test de pression jugé réussi, le puits qui coule sans que personne le voie, les mâchoires du BOP qui se ferment trop tard — et la dernière sécurité qui se ferme… sans sceller le puits. Tout est vrai, reconstitué en maquette.\n\nToi : 1 400 d'un côté, zéro de l'autre… tu valides, ou tu arrêtes tout ?",
      hashtags: ["#deepwaterhorizon", "#petrole", "#histoire", "#ingenierie", "#comptearebours"],
    },
    youtube: {
      title: "Deepwater Horizon, 21 h 49 : la dernière sécurité se ferme… et le puits coule quand même",
      description: "Compte à rebours 02 — la soirée du 20 avril 2010 sur Deepwater Horizon, reconstituée minute par minute d'après l'enquête du CSB : le test de pression jugé réussi à 19 h 55, le puits qui coule dès 21 h 08, la boue dans le derrick à 21 h 40, les mâchoires du BOP, l'explosion de 21 h 49 — puis le bouton d'urgence, le dernier recours automatique, et pourquoi ses lames n'ont pas scellé le puits. Et ce qui a changé depuis sur les BOP sous-marins.\n\nToi : 1 400 d'un côté, zéro de l'autre… tu valides, ou tu arrêtes tout ?",
      hashtags: ["#shorts", "#deepwaterhorizon", "#petrole", "#histoire", "#science"],
    },
  },
  "047-lave-vaisselle": {
    instagram: {
      caption: "Ton plat de gratin a cramé. Ton lave-vaisselle a dix litres d'eau pour le décoller.\n\nDossier 047 : le lave-vaisselle ouvert. Une électrovanne, un puisard et ses filtres, une pompe, un bras qui tourne sans moteur… et une pastille qui attend son heure. En moyenne, moitié moins d'eau qu'à la main.\n\nToi : tu rinces encore tes assiettes… ou plus jamais ?",
      hashtags: ["#lavevaisselle", "#maison", "#astuce", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton plat de gratin a cramé… et ton lave-vaisselle n'a que dix litres d'eau pour le décoller",
      description: "Dossier 047 — le lave-vaisselle ouvert : l'électrovanne d'arrivée, le puisard et ses filtres, la pompe de cyclage, le bras d'aspersion qui tourne sans moteur, poussé par la réaction de ses propres jets, et la trappe de la pastille qui ne s'ouvre qu'au lavage principal. Pourquoi le programme éco est si long : le cercle de Sinner — chaleur, temps, produit, action mécanique ; à 50 °C au plus, il compense par le temps. Environ dix litres d'eau par cycle, la même eau qui repasse des centaines de fois dans la pompe. Et en moyenne, moitié moins d'eau qu'un lavage à la main (Université de Bonn, 200 foyers). Une reconstitution.\n\nRéparateurs, techniciens de l'électroménager : qu'est-ce qu'on a simplifié ? Et toi : tu rinces encore tes assiettes… ou plus jamais ?",
      hashtags: ["#shorts", "#lavevaisselle", "#maison", "#astuce", "#science"],
    },
  },
  "048-tunnelier": {
    instagram: {
      caption: "Ta rue s'enfonce. Dessous, une machine vient de lâcher la terre.\n\nDossier 048 : le tunnelier à pression de terre, celui qui creuse le Grand Paris Express. Une roue de presque dix mètres, une chambre pleine de terre, une cloison étanche, une vis… et des vérins qui s'appuient sur des anneaux de sept voussoirs. Ce qui retient la rue au-dessus du tunnel, c'est de la terre, sous pression.\n\nSous chez toi, il passe un tunnel… oui, ou non ?",
      hashtags: ["#tunnelier", "#grandparisexpress", "#metro", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta rue s'enfonce… et ce qui la retient, c'est de la terre : le tunnelier du Grand Paris",
      description: "Dossier 048 — le tunnelier à pression de terre ouvert : sa roue de coupe de près de dix mètres, la chambre d'abattage pleine de terre, la cloison étanche et ses capteurs, la vis d'extraction, les vérins de poussée qui s'appuient sur le dernier anneau de sept voussoirs. Pourquoi la rue ne tombe pas dans le trou : la chambre presse la terre aussi fort que le sol et la nappe poussent sur le front — l'eau seule, c'est un bar tous les dix mètres. Trop peu de pression, le sol s'affaisse ; trop, il se soulève. Une reconstitution : la scène (une rue qui s'enfonce de quelques millimètres) est un scénario, aucun affaissement de ce type n'est documenté sur le Grand Paris Express ; la machine et ses pièces sont celles décrites par le ministère (ligne 16), Herrenknecht, Implenia et Eiffage.\n\nIngénieurs, compagnons du tunnel : qu'est-ce qu'on a simplifié ? Et toi : sous chez toi, il passe un tunnel… oui, ou non ?",
      hashtags: ["#shorts", "#tunnelier", "#grandparisexpress", "#metro", "#science"],
    },
  },
  "049-gps": {
    instagram: {
      caption: "Ton point bleu saute dans un champ. Il a suffi d'un millionième de seconde.\n\nDossier 049 : le GPS. Ton téléphone n'envoie rien aux satellites : il écoute des horloges atomiques à vingt mille kilomètres, chronomètre leurs signaux, et en tire ta position. Pour la lumière, un millionième de seconde, c'est trois cents mètres. Et là-haut, on règle ces horloges trop lentes… exprès.\n\nToi : le point bleu… ou les panneaux ?",
      hashtags: ["#gps", "#einstein", "#science", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton point bleu saute dans un champ… pour un millionième de seconde : comment marche le GPS",
      description: "Dossier 049 — le GPS ouvert : la puce et l'antenne de ton téléphone, qui n'envoient rien et ne font qu'écouter ; à vingt mille kilomètres, le satellite, son antenne, son oscillateur et son horloge atomique. Le principe : chaque satellite dit l'heure, son signal file à la vitesse de la lumière, trois cents mètres par millionième de seconde, et le temps du trajet donne la distance. Quatre satellites : trois pour l'espace, un pour corriger l'horloge à quartz, toujours fausse, de ton téléphone. Et pourquoi on règle les horloges des satellites trop lentes avant le lancement : là-haut, le temps passe plus vite — sans réglage, trente-huit millionièmes de seconde d'avance par jour. La scène (la route de nuit, le carrefour) est un scénario reconstitué.\n\nIngénieurs, géomètres, passionnés d'espace : qu'est-ce qu'on a simplifié ? Et toi : le point bleu… ou les panneaux ?",
      hashtags: ["#shorts", "#gps", "#einstein", "#science", "#espace"],
    },
  },
  "050-induction": {
    instagram: {
      caption: "Ta main touche la plaque allumée. Et tu ne sens rien.\n\nDossier 050 : la plaque à induction ouverte. L'électronique, l'inducteur — une bobine de cuivre sous le verre —, un champ magnétique qui bat vingt-cinq mille fois par seconde… et des courants qui tournent dans le fond de ta casserole. Et pourquoi son verre peut quand même te brûler.\n\nSur ta plaque, tu lis un H… ou rien ?",
      hashtags: ["#induction", "#cuisine", "#physique", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta main touche la plaque allumée… et tu ne sens rien : la plaque à induction",
      description: "Dossier 050 — la plaque à induction ouverte : l'électronique qui transforme le courant du secteur, l'inducteur (une bobine de cuivre plate sous la vitrocéramique), et un champ magnétique qui bat environ 25 000 fois par seconde. Il traverse le verre et fait tourner des courants de Foucault dans le fond de la casserole, qui chauffe comme un fil de grille-pain. Pourquoi un foyer allumé sans casserole n'envoie rien, et pourquoi le verre peut quand même te brûler : c'est la casserole qui le réchauffe, et le voyant H le signale au-dessus d'environ 60 °C. Une scène reconstituée.\n\nÉlectriciens, cuisiniers : qu'est-ce qu'on a simplifié ? Et toi : sur ta plaque, tu lis un H… ou rien ?",
      hashtags: ["#shorts", "#induction", "#cuisine", "#physique", "#science"],
    },
  },
  "051-brise-glace": {
    instagram: {
      caption: "La glace se referme sur ton navire. Même le brise-glace venu te chercher… reste coincé.\n\nDossier 051 : le brise-glace. Une ceinture d'acier épais à la flottaison, des citernes de chaque bord, et une étrave inclinée, à vingt ou trente degrés : la glace de mer supporte qu'on l'écrase, pas qu'on la plie. Le 25 décembre 2013, en Antarctique, l'Akademik Shokalskiy est pris dans la banquise. Le brise-glace chinois venu le chercher, le Xuelong, s'y retrouve piégé six jours.\n\nCoincé là-bas, toi : tu attends le brise-glace… ou l'hélico ?",
      hashtags: ["#briseglace", "#antarctique", "#bateau", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Même le brise-glace venu te sauver reste coincé : comment un brise-glace casse la glace",
      description: "Dossier 051 — le brise-glace ouvert : la ceinture de glace, cet acier épais qui court à la flottaison ; ses citernes, de chaque bord ; et son étrave inclinée, à vingt ou trente degrés. Le principe : la glace de mer résiste à l'écrasement, mais mal à la flexion. L'étrave appuie sur la plaque, qui plie et casse — environ soixante pour cent de résistance en moins qu'avec une étrave presque droite. Pris dans la glace, il fait passer l'eau d'un bord à l'autre (quinze secondes sur l'Oden suédois), roule, recule et repart à l'élan. Et l'histoire vraie : le 25 décembre 2013, l'Akademik Shokalskiy et ses cinquante-deux passagers sont pris dans la banquise, en Antarctique ; le brise-glace chinois Xuelong, venu les chercher, y reste piégé six jours, dans une glace que le vent d'est a comprimée. Une reconstitution : les gestes montrés à la fin sont ceux des brise-glace en général, pas ceux documentés du Xuelong.\n\nMarins, ingénieurs navals : qu'est-ce qu'on a simplifié ? Et toi : coincé là-bas, tu attends le brise-glace… ou l'hélico ?",
      hashtags: ["#shorts", "#briseglace", "#antarctique", "#bateau", "#science"],
    },
  },
  "052-telesiege": {
    instagram: {
      caption: "Ton siège lâche le câble. Et tu t'assois dessus.\n\nDossier 052 : le télésiège débrayable ouvert. Une came, un levier et son galet, deux mors, un ressort… et des pneus qui te relancent jusqu'à la vitesse du câble, dix-huit kilomètres-heure. Au bout du quai, chaque pince est pesée.\n\nPour vérifier ta pince : tu fais confiance à la machine… ou au mécanicien ?",
      hashtags: ["#telesiege", "#ski", "#montagne", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton siège lâche le câble… et tu t'assois dessus : le télésiège débrayable ouvert",
      description: "Dossier 052 — le télésiège débrayable ouvert : la came de débrayage qui pousse le levier et son galet, les deux mors de la pince, le ressort de serrage, et les trains de pneus qui ralentissent le siège à environ un mètre par seconde sur le quai, puis le relancent jusqu'à la vitesse du câble, environ cinq mètres par seconde, dix-huit kilomètres-heure. À vitesse égale, la pince se referme. Au bout du quai, un dispositif pèse le serrage de chaque pince : insuffisant, l'installation s'arrête et le siège ne quitte pas la gare. La règle : une sécurité de deux au glissement, dans la pente la plus forte de la ligne. Une reconstitution : la scène (une pince qui serre mal au départ) est un scénario ; le mécanisme est celui décrit par le STRMTG, Doppelmayr et remontees-mecaniques.net.\n\nPisteurs, techniciens des remontées mécaniques : qu'est-ce qu'on a simplifié ? Et toi : pour vérifier ta pince, tu fais confiance à la machine… ou au mécanicien ?",
      hashtags: ["#shorts", "#telesiege", "#ski", "#montagne", "#science"],
    },
  },
  "CR03-concorde": {
    instagram: {
      caption: "Concorde, 25 juillet 2000, 16 h 43 : le contrôleur voit des flammes derrière l'avion. Trop tard pour freiner.\n\nCompte à rebours 03 : les deux minutes du vol AF4590, seconde par seconde. Une lamelle de titane de 43 cm sur la piste, un pneu qui éclate, un réservoir qui s'ouvre… sans que rien ne le perce. La sécurité n'avait jamais prévu ça. Tout est vrai, reconstitué en maquette.\n\nToi : du feu sous l'aile après V1… tu décolles, ou tu freines ?",
      hashtags: ["#concorde", "#aviation", "#histoire", "#ingenierie", "#comptearebours"],
    },
    youtube: {
      title: "Concorde, 16 h 43 : ton avion décolle en feu… et son réservoir s'est ouvert de l'intérieur",
      description: "Compte à rebours 03 — les deux minutes du vol Air France 4590, le 25 juillet 2000 à Roissy, reconstituées seconde par seconde d'après le BEA (transcription de l'enregistreur, rapport de 2001, synthèse de l'accident) : le « top » de 16 h 42, la vitesse V1 et sa règle, le pneu qui éclate sur une lamelle de titane perdue par un autre avion, les flammes de 16 h 43, l'alarme feu, le train qui ne rentre pas. Puis pourquoi le réservoir a cédé de l'intérieur, sous un choc transmis par le kérosène, et ce qui a changé depuis : le Kevlar dans les réservoirs, de nouveaux pneus, les pistes inspectées trois fois par jour.\n\nPilotes, mécaniciens : qu'est-ce qu'on a simplifié ? Et toi : du feu sous l'aile après V1… tu décolles, ou tu freines ?",
      hashtags: ["#shorts", "#concorde", "#aviation", "#histoire", "#science"],
    },
  },
  "CR04-lac-megantic": {
    instagram: {
      caption: "Lac-Mégantic, 6 juillet 2013, 0 h 58 : un train de 72 wagons de pétrole, garé à Nantes, au Québec, démarre tout seul. Ses freins à main sont serrés.\n\nCompte à rebours 04 : la nuit minute par minute, d'après l'enquête du BST. Les sept freins à main, l'essai jugé réussi, le feu sur la locomotive de tête, le moteur qu'on coupe comme le veulent les consignes — et cinquante-neuf minutes plus tard, le départ. Tout est vrai, reconstitué en maquette.\n\nToi : ta locomotive fume, garée en pente… tu la laisses tourner, ou tu la coupes ?",
      hashtags: ["#lacmegantic", "#train", "#histoire", "#ingenierie", "#comptearebours"],
    },
    youtube: {
      title: "Lac-Mégantic, 0 h 58 : un train garé démarre tout seul… freins à main serrés",
      description: "Compte à rebours 04 — la nuit du 5 au 6 juillet 2013 à Nantes et Lac-Mégantic (Québec), reconstituée minute par minute d'après le rapport R13D0054 du Bureau de la sécurité des transports du Canada : le train garé en haut de la pente à 22 h 49, les sept freins à main, l'essai de 23 h 03, le feu de 23 h 40, le moteur coupé à 23 h 58 et l'air des freins qui fuit — puis le départ de 0 h 58 et la descente vers le centre-ville. Comment marchent les freins à air d'un train, pourquoi l'essai a réussi, et ce qui a changé depuis au Canada. Le rapport ne nomme personne et ne désigne aucun coupable.\n\nToi : ta locomotive fume, garée en pente… tu la laisses tourner, ou tu la coupes ?",
      hashtags: ["#shorts", "#lacmegantic", "#train", "#histoire", "#science"],
    },
  },
  "053-carte-sans-contact": {
    instagram: {
      caption: "Ta carte paie. Sans sortir de ta poche.\n\nDossier 053 : la carte sans contact ouverte. Pas de pile : une bobine qui fait le tour de la carte, le module doré, la puce. Le terminal l'allume avec son champ magnétique, plus de treize millions de fois par seconde, et elle lui répond sans rien émettre.\n\nTa carte sans contact : dans un étui… ou nue ?",
      hashtags: ["#cartebancaire", "#sanscontact", "#nfc", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta carte paie… sans sortir de ta poche : la carte sans contact ouverte",
      description: "Dossier 053 — la carte sans contact ouverte : pas de pile, une bobine (un fil qui fait le tour de la carte), le module doré, la puce. Le terminal fait osciller un champ magnétique à 13,56 MHz ; ce champ qui varie fait naître un courant dans la bobine de la carte, comme dans un transformateur coupé en deux dont le terminal serait le primaire et la carte le secondaire : de quoi réveiller la puce. C'est toujours le terminal qui parle en premier ; la carte, elle, n'a pas d'émetteur : elle répond en freinant le champ par à-coups (la modulation de charge), et le terminal lit ces à-coups comme des bits. Service-Public : moins de 4 cm du terminal, 50 € au plus par paiement sans code. Une reconstitution : la scène du tram est un scénario, inspiré des cas rapportés à Montpellier en 2021 (Que Choisir) ; le mécanisme suit la norme ISO/IEC 14443 et l'étude de Galloway et Yunusov (Black Hat Europe 2019).\n\nÉlectriciens, techniciens du paiement : qu'est-ce qu'on a simplifié ? Et toi : ta carte sans contact, dans un étui… ou nue ?",
      hashtags: ["#shorts", "#cartebancaire", "#sanscontact", "#nfc", "#science"],
    },
  },
  "054-demolition": {
    instagram: {
      caption: "Devant toi, la tour plie. Elle tombe… sur elle-même.\n\nDossier 054 : le foudroyage ouvert. Une tour de quatre-vingt-quinze mètres à Loos, huit cents kilos d'explosif, dix niveaux minés : l'exploseur, les lignes de tir, les charges au fond des trous de mine, et des détonateurs à retard qui partent du bas vers le haut. En quelques secondes, elle descend sur place.\n\nLe jour du tir : tu regardes… ou tu pars ?",
      hashtags: ["#demolition", "#foudroyage", "#btp", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Devant toi, une tour de 95 mètres plie… et tombe sur elle-même : le foudroyage ouvert",
      description: "Dossier 054 — la démolition par foudroyage ouverte : l'exploseur séquentiel, les lignes de tir, les charges logées dans des trous de mine percés dans les poteaux et les voiles porteurs, et les détonateurs à retard qui partent du rez-de-chaussée vers le haut, à quelques millièmes de seconde d'écart (vingt-cinq entre deux charges à Amiens, en 2010). L'explosif ne pousse pas la tour : il lui retire ses appuis, et c'est son poids qui la fait descendre dans sa propre emprise — huit cents kilos d'explosif pour dix-neuf mille tonnes de gravats. La scène est réelle : la tour Kennedy à Loos (Nord), quatre-vingt-quinze mètres, vingt-huit étages, foudroyée le dimanche 20 juillet 2025 à 11 h 30, dans un périmètre de deux cents mètres. L'intérieur de la tour et la place des charges sont reconstitués ; sources : Batiweb, Démotivateur, préfecture du Cher, Wikipédia.\n\nBoutefeux, gens du BTP : qu'est-ce qu'on a simplifié ? Et toi : le jour du tir, tu regardes… ou tu pars ?",
      hashtags: ["#shorts", "#demolition", "#foudroyage", "#btp", "#science"],
    },
  },
  "056-canadair": {
    instagram: {
      caption: "Un avion fonce sur ton bateau. Il touche l'eau… sans se poser.\n\nDossier 056 : le Canadair ouvert. Une coque de bateau avec des ailes, des réservoirs sous le plancher, deux écopes derrière une marche de la coque, des flotteurs au bout des ailes, quatre trappes à eau. En douze secondes, à cent trente kilomètres-heure, environ six tonnes d'eau entrent dans son ventre.\n\nToi : un Canadair peut aspirer un plongeur… vrai, ou faux ?",
      hashtags: ["#canadair", "#pompiers", "#avion", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Un avion fonce sur ton bateau et touche l'eau sans se poser : le Canadair ouvert",
      description: "Dossier 056 — le Canadair ouvert, l'avion bombardier d'eau : sa coque de bateau volant, ses réservoirs sous le plancher, les deux écopes qui sortent derrière le redan, les flotteurs au bout des ailes et les quatre trappes à eau. Il touche la mer à environ cent trente kilomètres-heure, glisse sur environ quatre cents mètres et embarque 6 137 litres, environ six tonnes, en douze secondes, sans jamais s'arrêter ; puis les écopes rentrent, il redécolle, et les quatre trappes s'ouvrent au-dessus du feu. Il lui faut plus d'un kilomètre de plan d'eau libre : en mer, on se tient loin de son axe. Une reconstitution : la scène (un bateau dans l'axe d'écopage, une colline qui brûle) est un scénario ; le mécanisme est celui décrit par De Havilland Canada (fiche DHC-515), le BEAD-air (rapport S-2005-013-A) et feuxdeforet.fr.\n\nPilotes, mécaniciens de la Sécurité civile : qu'est-ce qu'on a simplifié ? Et toi : un Canadair peut aspirer un plongeur… vrai, ou faux ?",
      hashtags: ["#shorts", "#canadair", "#pompiers", "#avion", "#science"],
    },
  },
  "055-roulette-dentiste": {
    instagram: {
      caption: "Ton nerf chauffe. Et la roulette ne le touche même pas.\n\nDossier 055 : la roulette du dentiste ouverte. Pas de moteur : de l'air qui souffle sur une petite roue, la turbine, jusqu'à quatre cent mille tours par minute à vide, la moitié au travail. Autour de la fraise, trois jets d'eau. Et quand le dentiste lâche la pédale, elle ne s'arrête pas tout de suite.\n\nSon sifflement : il te glace… ou il te laisse froid ?",
      hashtags: ["#dentiste", "#dents", "#sante", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton nerf chauffe… et la roulette ne le touche même pas : la roulette du dentiste ouverte",
      description: "Dossier 055 — la roulette du dentiste ouverte : une turbine à air, pas un moteur. L'air comprimé, à quelques bars, souffle sur une petite roue montée sur roulements à billes, qui tient la fraise : jusqu'à 400 000 tours par minute à vide, plus de vingt fois le régime d'un moteur de Formule 1, mais presque sans force, et environ la moitié au travail. Le frottement chauffe la dent, et la chaleur file vers la pulpe, derrière l'émail et la dentine. Trois jets d'eau, de l'ordre de 50 ml par minute, l'emportent : en laboratoire, sur des dents extraites, la pulpe ne prend qu'environ un degré et demi. L'air et l'eau ne se rejoignent qu'à la sortie de la tête. Et quand le dentiste lâche la pédale, l'air se coupe, pas la rotation : la fraise tourne encore une fraction de seconde, parfois deux. Une reconstitution : la scène est un scénario typique ; les chiffres viennent de W&H, Morita, Wikipedia et d'une revue sur l'échauffement des dents (rde.ac, 2013).\n\nDentistes, assistantes dentaires : qu'est-ce qu'on a simplifié ? Et toi : son sifflement, il te glace… ou il te laisse froid ?",
      hashtags: ["#shorts", "#dentiste", "#dents", "#sante", "#science"],
    },
  },
  "057-machine-a-laver": {
    instagram: {
      caption: "Ta machine avance. Pourtant, elle cache environ vingt-cinq kilos de béton.\n\nDossier 057 : le lave-linge ouvert. Le tambour, la cuve qui pend sur ses ressorts et ses amortisseurs, et ses contrepoids : deux blocs de béton vissés dessus et devant. À l'essorage, un kilo de linge mal placé tire comme cinq cents kilos.\n\nDerrière ta machine, les boulons de transport : retirés… ou encore là ?",
      hashtags: ["#machinealaver", "#lavelinge", "#maison", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta machine avance… avec environ 25 kilos de béton dedans : le lave-linge ouvert",
      description: "Dossier 057 — la machine à laver ouverte : le tambour inox, la cuve qui le contient, suspendue sur des ressorts et freinée par des amortisseurs, et ses contrepoids, deux blocs de béton d'environ vingt-cinq kilos en tout, vissés dessus et devant. À 1 400 tours par minute, vingt-trois tours par seconde, un kilo de linge mal placé tire comme cinq cents kilos : plus la cuve est lourde, moins ce coup la bouge, et ses ressorts encaissent le reste. Si les boulons de transport sont restés en place, la cuve est bloquée : c'est toute la machine qui tape et avance. Une reconstitution : la scène (un premier essorage après un déménagement) est un scénario ; le mécanisme est celui décrit par GE Appliances, Siemens, Whitegoods Help et Electrolux Professional.\n\nRéparateurs, techniciens de l'électroménager : qu'est-ce qu'on a simplifié ? Et toi : derrière ta machine, les boulons de transport, retirés… ou encore là ?",
      hashtags: ["#shorts", "#machinealaver", "#lavelinge", "#maison", "#science"],
    },
  },
  "059-canon-a-neige": {
    instagram: {
      caption: "Plus deux degrés : ce canon neige. Moins deux, parfois : ta piste reste verte.\n\nDossier 059 : le canon à neige ouvert. Ses vannes, une couronne de buses, des buses de nucléation qui gèlent les premiers grains, l'hélice qui lance les gouttes dans la nuit… et des sondes qui lisent l'air. Un gramme d'eau qui s'évapore suffit à en geler environ sept.\n\nToi : tu préfères la neige du canon… ou celle du ciel ?",
      hashtags: ["#canonaneige", "#ski", "#montagne", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Plus deux degrés et ce canon neige… moins deux et il s'arrête : le canon à neige ouvert",
      description: "Dossier 059 — le canon à neige ouvert, un enneigeur à ventilateur : ses électrovannes, sa couronne de buses, des buses de nucléation où de l'air comprimé, en se détendant, gèle les premiers grains de glace, et l'hélice qui lance les gouttes. Le reste gèle en vol : l'air arrache de l'eau à chaque goutte, et cette évaporation la refroidit — un gramme évaporé suffit à en geler environ sept. Ses sondes mesurent la température et l'humidité de l'air pour en tirer la température humide ; un canon démarre vers moins deux et demi. Une reconstitution : la scène (une nuit avant l'ouverture, le brouillard qui monte) est un scénario ; le mécanisme suit Wikipédia (Snowmaking, Canon à neige), le brevet US 2 676 471 déposé en 1950, l'article de Rougeaux (Revue générale du froid, 2010) et TechnoAlpin.\n\nPisteurs, techniciens de l'enneigement : qu'est-ce qu'on a simplifié ? Et toi : tu préfères la neige du canon… ou celle du ciel ?",
      hashtags: ["#shorts", "#canonaneige", "#ski", "#montagne", "#science"],
    },
  },
  "058-hors-jeu": {
    instagram: {
      caption: "Tu marques. Un orteil te l'annule. Et ce n'est même pas le tien.\n\nDossier 058 : le hors-jeu semi-automatique ouvert. Sous le toit, des caméras font des vingt-deux joueurs des squelettes de vingt-neuf points ; au cœur du ballon, un capteur suspendu mesure chaque mouvement cinq cents fois par seconde. Euro 2024, Allemagne-Danemark : ce but-là a existé.\n\nCinq centimètres de marge pour l'attaquant : tu les rends… ou jamais ?",
      hashtags: ["#horsjeu", "#football", "#var", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Un orteil annule ton but… et ce n'est même pas le tien : le hors-jeu semi-automatique ouvert",
      description: "Dossier 058 — le hors-jeu semi-automatique ouvert : des caméras de suivi sous le toit du stade (une dizaine à l'Euro 2024) font de chacun des vingt-deux joueurs un squelette de vingt-neuf points, cinquante fois par seconde ; au cœur du ballon de l'Euro, un capteur inertiel suspendu mesure chaque mouvement cinq cents fois par seconde. La loi 11 juge la position à l'instant où un coéquipier touche le ballon ; or entre deux images de caméra, un attaquant lancé avance d'environ seize centimètres. Ce que le capteur fait de ces seize centimètres, et qui a vraiment refusé ce but, le film te le montre. La scène est réelle, reconstituée : Allemagne-Danemark, huitième de finale de l'Euro 2024 (29 juin 2024), le but de Joachim Andersen annulé parce que Thomas Delaney était hors-jeu d'une pointe de pied quand Andreas Christensen a prolongé le ballon ; selon ESPN, l'ancien système, avec sa marge de cinq centimètres pour l'attaquant, l'aurait validé. Sources : FIFA, UEFA, loi 11 (The FA), ESPN, heise.\n\nArbitres, joueurs : qu'est-ce qu'on a simplifié ? Et toi : cinq centimètres de marge pour l'attaquant, tu les rends… ou jamais ?",
      hashtags: ["#shorts", "#horsjeu", "#football", "#var", "#science"],
    },
  },
  "060-heures-creuses": {
    instagram: {
      caption: "Ton tableau électrique fait clac. Personne n'y a touché.\n\nDossier 060 : les heures creuses ouvertes. Dans ton Linky, un contact sec ; dans ton tableau, un disjoncteur de deux ampères et le contacteur jour-nuit, sa bobine et son circuit de vingt ampères. Un petit courant en commande un gros. Et le calendrier, c'est Enedis qui l'écrit : dès décembre, il déplace les heures creuses de 9,3 millions de foyers.\n\nLa manette de ton contacteur : auto… ou marche forcée ?",
      hashtags: ["#heurescreuses", "#electricien", "#electricite", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton tableau électrique fait clac… personne n'y a touché : les heures creuses ouvertes",
      description: "Dossier 060 — les heures creuses ouvertes : ton compteur Linky suit un calendrier d'heures creuses fixé par Enedis, le gestionnaire du réseau. À l'heure dite, il ferme un relais interne, le contact sec, sans tension propre ; ce contact commande la bobine du contacteur jour-nuit, dans ton tableau, sur un circuit protégé par un disjoncteur de deux ampères ; la bobine ferme deux contacts de vingt ampères, et le courant part vers la résistance du chauffe-eau. Un petit courant en commande un gros : le contact du compteur ne voit jamais le courant du chauffe-eau. Huit heures creuses par jour, dont au moins cinq d'affilée la nuit. À partir du 1er décembre 2026, et progressivement jusqu'à fin octobre 2027, Enedis déplace à distance celles de 9,3 millions de foyers ; en hiver, elles se placent entre 11 h et 17 h et entre 21 h et 7 h, et le fournisseur prévient au moins un mois avant. Ce levier a déjà servi : de l'automne 2022 au printemps 2023, à la demande de RTE, Enedis a suspendu par Linky la chauffe des ballons de 4,3 millions de clients de midi à 14 h, jusqu'à 2,4 GW de moins à 12 h 30. Sur le contacteur, la manette : en auto, le ballon suit le compteur ; en marche forcée, il chauffe aussi en heures pleines. Une reconstitution : la scène (un ballon qui démarre à midi pile) est un scénario ; les faits viennent d'Enedis, de la CRE, de Choisir, Selectra et TotalEnergies.\n\nÉlectriciens : qu'est-ce qu'on a simplifié ? Et toi : la manette de ton contacteur, auto… ou marche forcée ?",
      hashtags: ["#shorts", "#heurescreuses", "#electricien", "#electricite", "#science"],
    },
  },
  "062-appel-112": {
    instagram: {
      caption: "Ta voiture est sur le toit. Ton téléphone parle à ta place.\n\nDossier 062 : l'appel au 112 ouvert. Une puce qui écoute les satellites, une puce Wi-Fi qui écoute les bornes autour, et un message que tu n'as pas écrit, parti seul vers les secours en vingt secondes au plus. En Lituanie, en 2017, l'antenne situait l'appel à quatorze kilomètres près. Le téléphone, à six mètres.\n\nSous ton pouce, le bouton vert, c'est le téléphone… ou WhatsApp ?",
      hashtags: ["#112", "#securiteroutiere", "#smartphone", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta voiture est sur le toit… et ton téléphone parle à ta place : l'appel au 112 ouvert",
      description: "Dossier 062 — l'appel au 112 ouvert : quand tu composes un numéro d'urgence depuis l'application Téléphone, ton smartphone déclenche l'AML (Advanced Mobile Location). Il rallume seul sa localisation et son Wi-Fi s'ils étaient coupés, cherche sa position pendant vingt secondes au plus avec sa puce satellites et les bornes Wi-Fi autour, puis envoie aux secours un message de données, sans que tu aies rien à faire. Ce n'est pas une application : c'est une fonction du système, sur Android comme sur iPhone, active en France depuis 2020 et obligatoire sur les smartphones vendus dans l'Union européenne depuis mars 2022. Sans elle, les secours ne voient que la zone de l'antenne : en Lituanie, en janvier 2017, un rayon de quatorze kilomètres par l'antenne, de six mètres par le téléphone. Au Royaume-Uni (2018), environ 85 % des positions tombaient à cinquante mètres ou moins. Il faut un téléphone allumé, du réseau, et l'appel passé par l'application Téléphone. Une reconstitution : la scène (une sortie de route de nuit) est un scénario ; le mécanisme suit l'EENA (l'association européenne du numéro d'urgence), l'ETSI et Google (Android).\n\nPompiers, opérateurs du 112 : qu'est-ce qu'on a simplifié ? Et toi : sous ton pouce, le bouton vert, c'est le téléphone… ou WhatsApp ?",
      hashtags: ["#shorts", "#112", "#securiteroutiere", "#smartphone", "#science"],
    },
  },
  "063-distributeur": {
    instagram: {
      caption: "Ton distributeur explose. Et ses billets se tachent d'encre. Tout seuls.\n\nDossier 063 : le distributeur de billets ouvert. Une cassette, sa liasse, un boîtier qui décide seul… et un réservoir d'encre indélébile qui couvre au moins vingt pour cent de chaque billet, avant que la fumée retombe.\n\nTa monnaie : tu la vérifies… ou jamais ?",
      hashtags: ["#distributeur", "#argent", "#billet", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton distributeur explose… et ses billets se tachent tout seuls : le distributeur de billets ouvert",
      description: "Dossier 063 — le distributeur de billets ouvert : certains distributeurs, et des coffres de fourgons, portent un système antivol de neutralisation des billets. Quand une attaque est détectée, sans intervention humaine, une encre indélébile marque toute la liasse, au moins vingt pour cent de la surface de chaque billet (norme citée par le fabricant OCP) : le butin devient inutilisable avant même d'être emporté, et l'encre ne s'enlève pas sans abîmer le papier. Un distributeur peut contenir jusqu'à cent mille euros (franceinfo). Un billet taché par cette encre n'est pas un billet abîmé : c'est un billet présumé volé. La Banque centrale européenne ne le remplace qu'à la demande de son premier détenteur, la victime, et il peut servir de preuve. La scène est reconstituée d'après un cas réel : à Houssen (Haut-Rhin), dans la nuit du 13 au 14 novembre 2025, un distributeur a explosé et ses billets ont été marqués à l'encre, selon une source proche du dossier (France 3 Grand Est). L'intérieur de la cassette est une reconstitution : aucune source ouverte ne le détaille. Sources : BCE, Banque de France, SICPA, Enderi, Wikipédia, France 3, franceinfo.\n\nConvoyeurs, techniciens des distributeurs : qu'est-ce qu'on a simplifié ? Et toi : ta monnaie, tu la vérifies… ou jamais ?",
      hashtags: ["#shorts", "#distributeur", "#argent", "#billet", "#science"],
    },
  },
  "061-sirene": {
    instagram: {
      caption: "Ta sirène hurle. Une usine brûle. Le feu a cinq heures d'avance.\n\nDossier 061 : la sirène d'alerte ouverte. L'armoire qui reçoit l'ordre de la préfecture, le moteur, le rotor, un disque percé de huit trous, et le stator, percé lui aussi, mais fixe : trois cent quatre-vingts bouffées d'air par seconde, c'est sa note. Le test du premier mercredi, c'est un seul cycle d'une minute quarante et une. La vraie alerte en fait trois.\n\nDemain, chez toi : tu l'entends… ou rien ?",
      hashtags: ["#sirene", "#alerte", "#securite", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta sirène hurle… et le feu a cinq heures d'avance : la sirène d'alerte ouverte",
      description: "Dossier 061 — la sirène d'alerte ouverte, une sirène électromécanique : l'ordre part du logiciel de la préfecture vers l'armoire de commande, qui lance le moteur ; le moteur fait tourner le rotor, un disque percé, en général de huit trous, face au stator, un disque percé fixe. À chaque trou qui passe devant un trou fixe, une bouffée d'air : la note, trois cent quatre-vingts hertz, c'est la vitesse de rotation fois le nombre de trous, soit près de trois mille tours par minute. Le signal national d'alerte : un cycle d'une minute quarante et une secondes, répété trois fois, avec cinq secondes de silence entre deux. Le test du premier mercredi du mois, à midi ou autour, n'en joue qu'un. La fin d'alerte : un son continu de trente secondes. À Rouen, le 26 septembre 2019, l'incendie de Lubrizol et de NL Logistique a commencé vers 2 h 40 ; les sirènes ont sonné environ cinq heures plus tard. Une reconstitution : Rouen et l'incendie sont réels, la rue, le chrono et le décompte du silence sont reconstitués ; le signal suit l'arrêté du 23 mars 2007, la chronologie Santé publique France et le rapport du Sénat n° 480.\n\nÉlectriciens, pompiers, agents des préfectures : qu'est-ce qu'on a simplifié ? Et toi : demain, chez toi, tu l'entends… ou rien ?",
      hashtags: ["#shorts", "#sirene", "#alerte", "#securite", "#science"],
    },
  },
  "065-antivol": {
    instagram: {
      caption: "Ton sac passe. Le portique sonne. Et tu as tout payé.\n\nDossier 065 : le portique antivol ouvert. Dans les bornes, une antenne qui appelle et une autre qui écoute. Dans certaines étiquettes, une bande aimantée et une lamelle de métal qui vibre cinquante-huit mille fois par seconde, comme un diapason. Le portique ne sait pas si tu as payé : il n'entend que sa note.\n\nLe portique sonne : tu t'arrêtes… ou tu continues ?",
      hashtags: ["#antivol", "#magasin", "#noel", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Tu as tout payé… et le portique sonne : le portique antivol ouvert",
      description: "Dossier 065 — le portique antivol ouvert : les deux bornes à la sortie du magasin ne cherchent pas un voleur et ne savent pas si tu as payé. Une antenne envoie de brèves salves de champ magnétique, une autre écoute juste après. Il existe deux grandes familles d'étiquettes ; dans la famille acousto-magnétique, sous une coque de plastique, une bande aimantée règle une lamelle de métal amorphe, libre dans sa cavité. Aimanté, ce métal change de longueur (la magnétostriction) : comme un diapason, la lamelle a sa note, 58 000 vibrations par seconde. Quand la salve s'arrête, elle vibre encore un instant ; c'est cet écho, à la bonne fréquence et au bon moment, qui déclenche l'alarme. À la caisse, l'étiquette ne quitte pas l'article : un champ démagnétise la bande de réglage, la lamelle n'est plus accordée et ne répond plus. L'autre famille, dite RF, est un petit circuit accordé vers 8,2 MHz, mis hors d'usage à la caisse par un champ fort. Une alarme sans vol vient le plus souvent d'une étiquette mal ou pas désactivée, parfois d'une étiquette d'un autre magasin. Une reconstitution : la scène est un scénario ; le mécanisme suit le brevet US7626502, Wikipédia (Electronic article surveillance), Futura-sciences et Hellopro.\n\nCaissiers, agents de sécurité : qu'est-ce qu'on a simplifié ? Et toi : le portique sonne, tu t'arrêtes… ou tu continues ?",
      hashtags: ["#shorts", "#antivol", "#magasin", "#noel", "#science"],
    },
  },
  "064-autorotation": {
    instagram: {
      caption: "Ton moteur lâche. Et ton hélico ne tombe pas comme une pierre.\n\nDossier 064 : l'autorotation ouverte. Un levier, le pas collectif, qui change l'angle de toutes les pales d'un coup ; une boîte de transmission ; et entre elle et le moteur, une roue libre qui laisse le rotor tourner seul. En descendant, l'air qui traverse le rotor le fait tourner, comme un moulin. Savoie, 2019 : quatre personnes à bord, pas un blessé.\n\nToi, après ça : tu remontes en hélico… ou plus jamais ?",
      hashtags: ["#helicoptere", "#aviation", "#pilote", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ton moteur lâche… et ton hélico ne tombe pas comme une pierre : l'autorotation décodée",
      description: "Dossier 064 — l'autorotation, ou comment un hélicoptère se pose sans moteur. Entre le moteur et la boîte de transmission principale, une roue libre débraie dès que le moteur tourne moins vite que le rotor : le rotor continue de tourner seul. Le pilote baisse aussitôt le levier de pas collectif, qui change l'angle de toutes les pales d'un coup : l'hélicoptère descend, typiquement de sept à dix mètres par seconde, et l'air qui traverse le rotor de bas en haut entretient sa rotation. Près du sol, il cabre, remet à plat, puis tire le levier : la seule énergie qui reste pour freiner, c'est celle qui tourne dans les pales. La certification suppose environ une seconde de réaction en croisière ; les pilotes en mettent souvent deux à trois. La scène est réelle, reconstituée : le 26 septembre 2019, un AS350 B2 avec un pilote et trois passagers perd son moteur au-dessus des Alpes et se pose en glissant au col de Véry, en Savoie, vers 2 000 mètres ; aucun blessé, l'hélicoptère endommagé (BEA, rapport BEA2019-0585). Sources : BEA, FAA Helicopter Flying Handbook (ch. 7 et 11), Robinson Safety Notice SN-10, SKYbrary et AOPA.\n\nPilotes d'hélicoptère, mécaniciens : qu'est-ce qu'on a simplifié ? Et toi : après ça, tu remontes en hélico… ou plus jamais ?",
      hashtags: ["#shorts", "#helicoptere", "#aviation", "#pilote", "#science"],
    },
  },
  "066-pneus-hiver": {
    instagram: {
      caption: "Tu freines à cinquante : ta voiture continue. Pneus été, sur la neige. En pneus hiver ? Arrêtée.\n\nDossier 066 : le pneu hiver ouvert. Une bande de roulement, des pavés, des rainures, des lamelles qui s'ouvrent en arêtes… et une gomme qui reste souple quand le froid durcit celle d'un pneu été. Sur la neige, à cinquante : environ trente mètres pour s'arrêter, contre près de cinquante.\n\nSur tes pneus : le flocon dans la montagne… ou rien ?",
      hashtags: ["#pneushiver", "#loimontagne", "#voiture", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Sur la neige, tu freines à cinquante… et ta voiture continue : le pneu hiver ouvert",
      description: "Dossier 066 — le pneu hiver ouvert : sa bande de roulement, ses pavés de gomme séparés par des rainures qui évacuent l'eau et la neige fondue, ses lamelles, ces fentes fines qui s'ouvrent au contact du sol et font des arêtes qui agrippent la neige et la glace, et son mélange de gomme (caoutchouc, silice, résines) formulé pour rester souple au froid. Le froid durcit la gomme d'un pneu été, qui épouse moins bien la route : pour un pneu, disent les fabricants, l'hiver commence à sept degrés (un repère de fabricant, pas une loi physique). Sur la neige, de cinquante à zéro, un essai Autobild de 2025 (Audi Q3 Sportback quattro, piste de Vidsel, en Suède) donne environ trente mètres aux meilleurs pneus hiver et près de cinquante à un pneu été. Quand la voiture en pneus hiver s'arrête, celle en pneus été roule encore à environ trente kilomètres-heure (notre calcul, à décélération constante). Pour la loi Montagne, du 1er novembre au 31 mars, dans les communes de 34 départements de massifs, seuls comptent les pneus marqués du flocon dans une montagne à trois pics (3PMSF), ou des chaînes ou chaussettes sur deux roues motrices au moins ; depuis le 1er novembre 2024, un pneu marqué seulement M+S ne suffit plus. Une reconstitution : la scène (un passage piéton sur une route de montagne enneigée) est un scénario ; les distances viennent de l'essai Autobild relayé par testpneus.fr, le mécanisme de Michelin, de Continental, du TCS et de Service-Public.\n\nGaragistes, moniteurs d'auto-école : qu'est-ce qu'on a simplifié ? Et toi : sur tes pneus, le flocon… ou rien ?",
      hashtags: ["#shorts", "#pneushiver", "#loimontagne", "#voiture", "#science"],
    },
  },
  "CR05-air-transat": {
    instagram: {
      caption: "Air Transat 236, 24 août 2001, 6 h 26 : au-dessus de l'Atlantique, le deuxième moteur d'un Airbus A330 s'éteint. Il n'a rien : l'avion n'a plus de carburant.\n\nCompte à rebours 05 : la nuit minute par minute, d'après le rapport d'enquête du GPIAA portugais. Le moteur changé quelques jours plus tôt, le bulletin qui ne s'ouvre pas, le tuyau qui frotte, le seul message blanc de l'écran, la vanne qu'on ouvre comme le dit la procédure — et dix-neuf minutes de plané vers les Açores. Tout est vrai, reconstitué en maquette.\n\nToi : un seul message, déséquilibre… tu ouvres le crossfeed, ou tu cherches une fuite ?",
      hashtags: ["#airtransat", "#aviation", "#histoire", "#ingenierie", "#comptearebours"],
    },
    youtube: {
      title: "Air Transat 236, 6 h 26 : le deuxième moteur s'éteint… et l'Airbus n'a plus de carburant",
      description: "Compte à rebours 05 — la nuit du 24 août 2001 à bord du vol Air Transat 236, Toronto → Lisbonne, reconstituée minute par minute (heures UTC du rapport) d'après le rapport final 22/ACCID/2001 du GPIAA portugais : le moteur droit changé quelques jours plus tôt sans que le bulletin de service puisse être ouvert, le tuyau hydraulique d'ancien modèle qui frotte contre le tuyau de carburant et le fissure vers 4 h 38, une fuite qui monte à environ treize tonnes par heure, le seul message blanc de l'écran à 5 h 33, la vanne de crossfeed ouverte à 5 h 36, les deux moteurs éteints à 6 h 13 et 6 h 26, l'éolienne de secours, et dix-neuf minutes de plané jusqu'à Lajes, aux Açores. Comment un A330 répartit son carburant entre ses ailes, à quoi sert le crossfeed, et ce qui a changé depuis. 306 personnes à bord, aucun mort.\n\nToi : un seul message, déséquilibre… tu ouvres le crossfeed, ou tu cherches une fuite ?",
      hashtags: ["#shorts", "#airtransat", "#aviation", "#histoire", "#science"],
    },
  },
  "HS08-lentille-de-contact": {
    "instagram": {
      "caption": "Lentilles de contact, comment on les fabrique : ton œil respire, et tu poses un plastique dessus. Ta cornée n'a aucun vaisseau sanguin : elle prend son oxygène directement dans l'air.\n\nLe plus souvent, ta lentille naît d'une goutte de 60 microlitres, entre deux coques de plastique. Une seule bulle d'air prise entre les deux, et elle naît trouée.\n\nLe film complet, dix minutes, du moule au blister, t'attend sur notre chaîne YouTube : le lien est en bio.\n\nChez toi, un liquide ne doit jamais toucher ta lentille. Tu le croises tous les jours… ou presque jamais ?",
      "hashtags": [
        "#lentillesdecontact",
        "#lentilles",
        "#commentcestfait",
        "#fabrication",
        "#lesaviezvous"
      ]
    },
    "youtube": {
      "keyword": "lentilles de contact",
      "title": "Lentilles de contact : un liquide de chez toi ne doit jamais les toucher… tu sais lequel ?",
      "description": "Lentilles de contact : ton œil respire à travers ce plastique, souvent plus fin qu'une feuille de papier au centre. Le plus souvent, il naît d'une goutte, entre deux coques, sans une seule bulle d'air, puis passe devant une caméra qui ne laisse rien passer. Le film complet (9 min 50), du moule au blister, est lié juste sous ce Short.\n\nChez toi, un liquide ne doit jamais toucher ta lentille : tu le croises tous les jours… ou presque jamais ?",
      "hashtags": [
        "#shorts",
        "#lentillesdecontact",
        "#lentilles",
        "#fabrication",
        "#commentcestfait"
      ]
    }
  },
  "069-coup-de-belier": {
    instagram: {
      caption: "Ton mur cogne. Personne n'y touche : c'est l'eau qui frappe.\n\nDossier 069 : le coup de bélier ouvert. En fin de remplissage, l'électrovanne de ta machine arrête net l'eau qui roulait dans le tuyau. L'eau ne se comprime presque pas : sa vitesse devient pression, et une onde remonte tes tuyaux à plus de trois mille kilomètres-heure. Sur le robinet, un petit cylindre de laiton l'attend.\n\nDerrière ta machine, sur le robinet, un petit cylindre de laiton… ou rien ?",
      hashtags: ["#plomberie", "#maison", "#bricolage", "#plombier", "#lavelinge"],
    },
    youtube: {
      title: "Ton mur cogne… et personne n'y touche : le coup de bélier ouvert",
      description: "Dossier 069 — le coup de bélier ouvert : pourquoi ton mur cogne quand le lave-linge ou le lave-vaisselle finit de remplir. En fin de remplissage, l'électrovanne de la machine se ferme en une fraction de seconde et arrête net l'eau qui roulait dans le tuyau. L'eau ne se comprime presque pas : sa vitesse devient pression (la relation de Joukowsky, 1898), environ dix bars de plus pour chaque mètre par seconde d'eau arrêtée net, une valeur idéalisée. Cette surpression part de la vanne et remonte la tuyauterie à la vitesse d'une onde : environ 885 mètres par seconde dans du PER, environ 1 400 dans du cuivre, soit plus de 3 000 km/h. La fermeture est dite brusque quand elle dure moins que l'aller-retour de l'onde (environ 14 millièmes de seconde pour 10 m de cuivre, dans l'exemple du fabricant) : le coup part alors en entier. L'anti-bélier se visse sur l'arrivée d'eau de la machine : un corps en laiton, un piston à deux joints toriques, d'un côté l'eau du réseau, de l'autre une chambre fermée avec de l'air et un ressort. Quand l'onde arrive, le piston recule et comprime l'air : plus de 60 % du coup absorbé, selon l'essai KIWA cité par le fabricant. Une reconstitution : la scène est un scénario ; le mécanisme suit les fiches Caleffi (série 525), Wikipédia (Coup de bélier, Water hammer), lmnoeng.com et ISTA.\n\nPlombiers, chauffagistes : qu'est-ce qu'on a simplifié ? Et toi : derrière ta machine, sur le robinet, un petit cylindre de laiton… ou rien ?",
      hashtags: ["#shorts", "#plomberie", "#maison", "#bricolage", "#science"],
    },
  },
  "067-freinage-urgence": {
    instagram: {
      caption: "Ta voiture pile. Ton pied n'a pas bougé. Elle a freiné sans toi.\n\nDossier 067 : le freinage d'urgence automatique ouvert. Dans la calandre, un radar qui mesure la distance et la vitesse. Derrière le pare-brise, une caméra qui trie ce qu'elle voit. Au milieu, un calculateur qui divise la distance par ta vitesse : le temps avant le choc. Depuis juillet, dans l'Union européenne, plus aucune voiture neuve ne s'immatricule sans lui.\n\nDans le menu de ta voiture, l'aide au freinage d'urgence : activée… ou coupée ?",
      hashtags: ["#freinagedurgence", "#voiture", "#securiteroutiere", "#commentcamarche", "#lesaviezvous"],
    },
    youtube: {
      title: "Ta voiture pile… et ton pied n'a pas bougé : le freinage d'urgence automatique ouvert",
      description: "Dossier 067 — le freinage d'urgence automatique ouvert (l'AEB, « AEBS » dans le règlement ONU n° 152) : dans la calandre ou le pare-chocs, un radar mesure la distance et la vitesse ; en haut du pare-brise, une caméra détecte et classe les piétons et les cyclistes, même partiellement masqués, avec des algorithmes de traitement d'image et des méthodes d'intelligence artificielle ; entre les deux, un calculateur rapproche les deux flux et compare la trajectoire de la voiture à celle du piéton. Il calcule le temps avant le choc (la distance divisée par la vitesse de rapprochement) et le compare à ce qu'il faut pour s'arrêter : à 50 km/h, en freinant à 5 m/s², la demande minimale fixée par le règlement, environ 19 mètres (notre calcul). Il alerte le conducteur au plus tard au début du freinage d'urgence, puis freine si personne ne réagit ; le conducteur peut reprendre la main à tout moment. Devant un piéton, le règlement l'exige de 20 à 60 km/h, et reconnaît qu'il ne marche pas dans toutes les conditions (météo, adhérence). Depuis le 7 juillet 2026, une voiture neuve ne peut plus être immatriculée dans l'Union européenne sans freinage d'urgence piétons et cyclistes (règlement 2019/2144) ; les voitures déjà en circulation n'y sont pas tenues. Il se coupe dans le menu, avec deux gestes, jamais au-dessus de 10 km/h, un voyant allumé, et se rallume à chaque démarrage. Une reconstitution : la scène est un scénario, celui de l'essai Euro NCAP de l'enfant qui sort de derrière deux voitures garées ; le mécanisme suit le règlement ONU n° 152, le règlement (UE) 2019/2144, Bosch Mobility, Euro NCAP et Service-Public.\n\nGaragistes, moniteurs d'auto-école : qu'est-ce qu'on a simplifié ? Et toi : dans le menu de ta voiture, l'aide au freinage d'urgence… activée, ou coupée ?",
      hashtags: ["#shorts", "#freinagedurgence", "#voiture", "#securiteroutiere", "#science"],
    },
  },
  "068-ravitaillement": {
    instagram: {
      caption: "Ta perche vise un panier. En plein vol, derrière un avion de ligne.\n\nDOSSIER 068 · RAVITAILLEMENT EN VOL\n\n▸ Au bout de l'aile du Phénix, l'A330 ravitailleur de l'armée de l'Air, une nacelle déroule vingt-sept mètres de tuyau.\n▸ Au bout, un panier que personne ne tient : l'air le tire en arrière, comme un parachute.\n▸ Ton Rafale y prend environ six cents kilos de carburant par minute… à condition d'y entrer presque au pas.\n\nUn dossier ouvert chaque soir, à 20 h.\n\nTu rates le panier : tu insistes… ou tu recules ?",
      hashtags: ["#rafale", "#aviation", "#armeedelair", "#avionsdechasse", "#pilotedechasse"],
    },
    youtube: {
      title: "Ta perche vise un panier… en plein vol : le ravitaillement en vol ouvert",
      description: "Ravitaillement en vol : la perche de ton Rafale vise un panier qui danse au bout d'un tuyau, à environ 500 km/h. Et quand tu approches, il s'écarte.\nDossier 068, ouvert en 3D.\n\n▸ LE TUYAU ET LE PANIER\nLe Phénix, l'A330 MRTT de l'armée de l'Air, porte deux nacelles en bout d'aile ; chacune déroule un tuyau souple de 27 mètres terminé par un panier, l'entonnoir que vise la perche du chasseur. Dans la nacelle, un enrouleur freiné reprend le mou du tuyau ; au bout, personne ne tient le panier : l'air le tire en arrière, comme un parachute, et garde le tuyau tendu.\n\n▸ L'APPROCHE\nÀ 250-300 nœuds, environ 500 km/h, le chasseur ne fonce pas : il rattrape le panier à environ deux nœuds, la vitesse d'un piéton. Trop doucement, le contact reste incomplet et rien ne passe ; trop fort, le tuyau part en fouet et peut abîmer la perche. En approchant, l'onde de proue, l'air que le nez du chasseur pousse devant lui, peut repousser le panier.\n\n▸ LE PLEIN\nAu contact, l'embout et le panier s'ouvrent ensemble et le carburant passe : une nacelle peut donner jusqu'à 1,3 tonne par minute ; lors d'un exercice, chaque Rafale en a pris environ trois tonnes en cinq minutes, près de 600 kilos par minute. La grande perche rigide du Phénix, elle, sert aux avions qui ne peuvent pas prendre les nacelles.\n\nUne reconstitution : la scène est un scénario.\nSources : fiche technique A330 Phénix de l'armée de l'Air, Airbus (A330 MRTT), Public Sénat, Le Petit Journal Jakarta, Outremers 360, brevets américains sur les paniers de ravitaillement.\n\n▸ Un dossier chaque soir à 20 h. Les films de 12 minutes sont sur la chaîne.\n\nPilotes, mécaniciens, ravitailleurs : qu'est-ce qu'on a simplifié ? Et toi : tu rates le panier, tu insistes… ou tu recules ?",
      hashtags: ["#shorts", "#rafale", "#aviation", "#armeedelair", "#science"],
    },
  },
  "070-obus": {
    instagram: {
      caption: "Ta charrue heurte un obus. Cent ans sans exploser : c'est pour ça qu'il peut encore partir.\n\nDossier 070 : l'obus de 14-18 ouvert. Dans son nez, la fusée : un percuteur, un détonateur, un relais, et des verrous qui ne s'ouvrent qu'au tir, sous l'accélération puis la rotation. Près d'un milliard d'obus tirés pendant la Grande Guerre, jusqu'à un sur quatre restés sans exploser : la France en retire encore environ cinq cents tonnes par an. Si tu en trouves un : tu n'y touches pas, tu coupes le moteur, tu préviens la mairie ou la gendarmerie.\n\nL'obus sur la cheminée de ton grand-père : tu le gardes… ou tu appelles les démineurs ?",
      hashtags: ["#histoire", "#premiereguerremondiale", "#agriculture", "#1418", "#deminage"],
    },
    youtube: {
      title: "Ta charrue heurte un obus de 14-18… et il peut encore partir : la fusée décodée",
      description: "Dossier 070 — l'obus de 14-18 ouvert : pourquoi un obus de la Grande Guerre resté sans exploser peut encore partir, plus de cent ans après. Pendant la guerre, près d'un milliard d'obus sont tirés ; selon les sources, de 10 % à un sur quatre n'ont pas explosé. Chaque année, la France en retire encore environ 500 tonnes, surtout lors de travaux agricoles ou forestiers près des anciennes zones de combat. Dans le nez de l'obus, la fusée : un percuteur, une amorce (le détonateur), un relais qui transmet la flamme à la charge. Elle n'a pas d'interrupteur : ce sont les conditions du tir qui l'arment. À l'accélération, des masselottes restent en arrière par inertie ; la rotation donnée par les rayures du canon écarte les dernières sécurités (sur une fusée Schneider de 1916 pour le canon de 75, plus de 12 000 tours par minute, selon un site de collectionneurs). Avant le tir, des verrous la bloquent : au transport, elle reste inerte. Un obus tiré a pu s'armer sans exploser, d'autres n'ont jamais été tirés : à l'œil, rien ne dit dans quel état est sa fusée. Et en vieillissant, l'explosif peut devenir plus sensible au choc, à la friction ou à la chaleur. Quatre accidents sur cinq viennent d'une manipulation imprudente. La consigne des préfectures : ne pas toucher ni déplacer, ne pas jeter d'eau, éviter les vibrations, prévenir la mairie, la gendarmerie ou la police ; les démineurs de la Sécurité civile s'en chargent et le détruisent, sur place ou sur un site dédié. La scène est un scénario reconstitué. Sources : DDRM Haut-Rhin 2023, rapport d'information du Sénat n° 429 (2000-2001), réponse ministérielle à la question écrite AN n° 19354, Revue Conflits, Wikipédia (Artillery fuze), Passion Compassion 1418.\n\nDémineurs, agriculteurs, historiens : qu'est-ce qu'on a simplifié ? Et toi : l'obus sur la cheminée de ton grand-père, tu le gardes… ou tu appelles les démineurs ?",
      hashtags: ["#shorts", "#histoire", "#premiereguerremondiale", "#agriculture", "#science"],
    },
  },
  "071-bouilloire": {
    instagram: {
      caption: "Ton eau bout. Clac : ta bouilloire s'éteint. Mais elle n'a aucun thermomètre.\n\nDossier 071 : la bouilloire ouverte. Elle ne mesure pas l'eau : elle attend la vapeur. Avant l'ébullition, il s'en forme très peu ; dès que l'eau bout, un jet file dans un petit conduit jusqu'à un disque bilame, deux métaux collés qui se dilatent différemment. Un peu sous cent degrés, il se retourne d'un coup, pousse un levier et ouvre les contacts : c'est le clac. Mais si le couvercle ferme mal, la vapeur n'y arrive plus… et l'eau continue de bouillir.\n\nEt toi : ta bouilloire, tu la lances couvercle fermé… ou ouvert ?",
      hashtags: ["#bouilloire", "#maison", "#cuisine", "#electromenager", "#science"],
    },
    youtube: {
      title: "Ta bouilloire s'éteint quand l'eau bout… sans aucun thermomètre : la bouilloire ouverte",
      description: "Dossier 071 — la bouilloire électrique ouverte : comment elle s'éteint toute seule quand l'eau bout, alors qu'aucun thermomètre ne trempe dans l'eau. Elle ne mesure pas l'eau, elle détecte la vapeur. Avant l'ébullition, il s'en forme très peu ; dès que l'eau bout, un jet de vapeur est canalisé par un passage étroit, souvent dans la poignée, jusqu'au contrôleur. Là attend un disque bilame à claquement : deux métaux collés qui se dilatent différemment, si bien que le disque se tord à une température précise, réglée sous 100 °C pour fonctionner aussi en altitude. Il se retourne d'un coup, pousse un levier et ouvre une paire de contacts en série avec la résistance : c'est le clac. En refroidissant, il se réarme. Si le couvercle ferme mal, la vapeur s'échappe par le haut et n'atteint plus le disque : l'eau peut bouillir jusqu'à sec. C'est alors une deuxième pièce, séparée, au contact du fond ou de la résistance, qui coupe : un bilame réglé bien plus haut, ou un fusible thermique selon les modèles. Une reconstitution : la scène est un scénario. Sources : Wikipédia (Electric kettle), Morphy Richards (How does a kettle work), brevets US6914514 et US4645910, Strix.\n\nÉlectriciens, réparateurs : qu'est-ce qu'on a simplifié ? Et toi : ta bouilloire, tu la lances couvercle fermé… ou ouvert ?",
      hashtags: ["#shorts", "#bouilloire", "#maison", "#cuisine", "#science"],
    },
  },
  "072-feu-rouge": {
    instagram: {
      caption: "Tu arrives : ton feu passe au vert. Ce n'est pas de la chance.\n\nDossier 072 : le feu rouge ouvert. La nuit, quand le carrefour est calme, ses feux attendent au rouge. Avant la ligne, un rectangle découpé dans l'asphalte cache un fil de cuivre : la boucle de détection. Le métal de ta voiture change sa fréquence, le détecteur le sent, et le contrôleur calcule ton vert pour que tu n'aies pas à t'arrêter. Mais à vélo, avec peu de métal, il peut t'oublier au rouge.\n\nÀ ton feu : tu t'arrêtes sur le rectangle… ou juste avant ?",
      hashtags: ["#feurouge", "#voiture", "#velo", "#codedelaroute", "#permisdeconduire"],
    },
    youtube: {
      title: "Tu arrives, ton feu passe au vert… ce n'est pas de la chance : le feu rouge décodé",
      description: "Dossier 072 — le feu rouge ouvert : pourquoi, la nuit, ton feu passe au vert pile quand tu arrives. Aux heures creuses, beaucoup de carrefours passent en micro-régulation : leurs feux restent au rouge tant qu'aucun véhicule n'est détecté, puis donnent le vert au premier arrivé (fiche Cerema n° 38, août 2021). En circulation dense, c'est au contraire un plan de feux fixe : ce n'est donc vrai qu'au carrefour calme. Avant la ligne d'arrêt, un rectangle découpé dans l'enrobé cache la boucle de détection : un câble isolé, en cuivre, noyé dans une saignée et relié à l'armoire du carrefour. Dans l'armoire, le détecteur fait osciller un courant dans la boucle (entre environ 10 et 200 kHz selon les modèles) : le métal d'un véhicule y fait naître des courants induits, l'inductance de la boucle baisse et la fréquence de résonance monte. Le détecteur sent ce décalage (et se recale en continu pour la température et l'humidité), puis envoie une demande au contrôleur, qui quitte le rouge un délai calculé après la détection, pour que le véhicule n'ait pas à s'arrêter. Une boucle est peu sensible aux petites masses de métal : un vélo, un scooter ou une moto arrêtés peuvent ne pas être détectés ; la fiche Cerema prévoit pour les cyclistes un capteur thermique ou vidéo près du feu. Passer au rouge reste une infraction. La scène est un scénario reconstitué. Sources : Cerema fiche n° 38 « Micro-régulation des feux », arrêté du 18 juin 2003 (contrôleurs de carrefour), fiche Pepperl+Fuchs LC10-2-D, Wikipédia (Induction loop).\n\nÉlectriciens, techniciens de la signalisation : qu'est-ce qu'on a simplifié ? Et toi : à ton feu, tu t'arrêtes sur le rectangle… ou juste avant ?",
      hashtags: ["#shorts", "#feurouge", "#voiture", "#velo", "#science"],
    },
  },
  "079-groupe-de-securite": {
    instagram: {
      caption: "Ton chauffe-eau goutte. Ce n'est pas une fuite.\n\nDossier 079 : le groupe de sécurité ouvert. Vissé sur l'arrivée d'eau froide de ton ballon : un robinet, un clapet qui empêche l'eau de repartir vers le réseau, et une soupape tenue fermée par un ressort taré autour de sept bars. Quand le ballon chauffe, l'eau prend de la place : environ trois litres de plus pour deux cents litres. Le ballon est fermé, elle ne se laisse pas écraser : sa seule sortie, c'est la soupape, qui laisse partir l'eau en trop par le petit tuyau.\n\nEt chez toi : sous ton chauffe-eau, ça goutte… ou c'est sec ?",
      hashtags: ["#chauffeeau", "#plomberie", "#plombier", "#groupedesecurite", "#chauffagiste"],
    },
    youtube: {
      title: "Ton chauffe-eau goutte… et ce n'est pas une fuite : le groupe de sécurité décodé",
      description: "Dossier 079 — le groupe de sécurité ouvert : pourquoi le petit tuyau sous ton chauffe-eau goutte pendant la chauffe, et pourquoi c'est lui qui te protège. Le groupe de sécurité est vissé sur l'arrivée d'eau froide du ballon : un robinet d'arrêt, un clapet anti-retour qui empêche l'eau chaude de remonter dans le réseau, et une soupape, un clapet plaqué par un ressort taré à 7 bar (Thermor la donne ouverte entre 5 et 7 bar). Quand la résistance chauffe, l'eau se dilate : chauffés de 15 à 60 °C, 200 litres gagnent environ 1,6 %, à peu près 3 litres (ordre de grandeur calculé). Le ballon est plein, le clapet interdit le retour, et l'eau ne se comprime presque pas : la pression monte jusqu'au tarage, la soupape s'ouvre, l'eau en trop part par l'évacuation, la pression redescend et la soupape se referme. Les fabricants parlent d'un écoulement qui peut atteindre 3 % du volume de la cuve. Quelques gouttes pendant la chauffe sont normales et s'arrêtent à la fin de la chauffe ; un écoulement continu, ou un groupe qui ne laisse rien sortir quand tu le manœuvres, se font contrôler. Le calcaire peut coller la soupape : Thermor conseille de manœuvrer le groupe au moins une fois par mois (soulever la manette ou tourner la molette quelques secondes, l'eau qui sort peut être très chaude). Ne jamais boucher l'évacuation, ni démonter ou régler le groupe : c'est le travail d'un pro. La scène est un scénario reconstitué. Sources : Thermor (FAQ groupe de sécurité), Jechange, Watts, Selectra.\n\nPlombiers, chauffagistes : qu'est-ce qu'on a simplifié ? Et toi : sous ton chauffe-eau, ça goutte… ou c'est sec ?",
      hashtags: ["#shorts", "#chauffeeau", "#plomberie", "#plombier", "#groupedesecurite"],
    },
  },
  "076-mitigeur-thermostatique": {
    instagram: {
      caption: "Quelqu'un tire la chasse : ta douche peut brûler. Sauf si un bloc de cire veille.\n\nDossier 076 : le mitigeur thermostatique ouvert. Quand le réservoir se remplit, il boit ton eau froide et, sur un mitigeur classique, le chaud peut prendre le dessus. Derrière la manette d'un thermostatique, une cartouche en laiton : un tiroir dose le chaud et le froid, et l'eau mélangée baigne une coupelle de cire. En fondant, la cire gonfle dix à vingt fois plus qu'un liquide ordinaire et pousse un piston, qui décale le tiroir vers le froid. Son ennemi : le calcaire.\n\nCe soir, tourne ta manette d'un bout à l'autre : elle glisse… ou accroche ?",
      hashtags: ["#plombier", "#plomberie", "#chauffagiste", "#salledebain", "#douche"],
    },
    youtube: {
      title: "Quelqu'un tire la chasse : ta douche peut brûler… sauf avec ce bloc de cire",
      description: "Dossier 076 — le mitigeur thermostatique ouvert : ce qui empêche ta douche de te brûler quand quelqu'un tire la chasse. Quand le réservoir se remplit, la pression de l'eau froide peut chuter et, sur un mitigeur classique, la température de sortie peut monter. À 60 °C, l'eau brûle un enfant en une seconde, un adulte en cinq (INSPQ). Derrière la manette d'un thermostatique, une cartouche en laiton : un tiroir (ou navette) glisse entre deux sièges et dose le chaud et le froid. L'eau déjà mélangée baigne l'élément thermostatique : une coupelle de laiton remplie de cire chargée de poudre de cuivre, fermée par une membrane. En fondant, la cire gonfle environ dix à vingt fois plus que les fluides courants ; elle pousse un piston de quelques millimètres, qui décale le tiroir : plus de froid, moins de chaud. Un ressort de rappel le ramène quand la cire refroidit. Si l'eau froide est coupée net, le mélange monte, la cire pousse le tiroir en fin de course et le chaud se ferme, sous conditions (un écart de plus de 10 °C entre l'eau chaude et l'eau mitigée, selon Watts). La cire est la technologie la plus courante ; certains mitigeurs utilisent un bilame. Le calcaire grippe la cartouche : tourner sa manette d'un bout à l'autre régulièrement l'entretient. Une reconstitution : la scène est un scénario. Sources : brevets EP1875073 et EP0936524, fiche Watts ULTRAMIX TX94, Aubade, INSPQ, Santé Canada, NHS HTM 04-01 D08, Wikipédia (Wax thermostatic element).\n\nPlombiers, chauffagistes : qu'est-ce qu'on a simplifié ? Et toi : ce soir, ta manette, elle glisse… ou accroche ?",
      hashtags: ["#shorts", "#plombier", "#plomberie", "#chauffagiste", "#salledebain"],
    },
  },
  "078-essuie-glace-auto": {
    instagram: {
      caption: "Tes essuie-glaces démarrent en plein lavage. Personne n'a touché.\n\nDossier 078 : le capteur de pluie ouvert. Derrière ton rétroviseur, un boîtier collé au verre envoie de l'infrarouge dans ton pare-brise, à environ quarante-cinq degrés. Sur du verre sec, la lumière est trop penchée pour sortir : elle revient vers une photodiode, c'est la réflexion totale. Une goutte lui ouvre une sortie, la photodiode reçoit moins, et le calculateur lance les balais. Sous les jets d'un lavage, il fait exactement pareil. D'après les manuels, avant un lavage automatique, on passe les essuie-glaces sur Off.\n\nEt toi : ta manette, Auto… ou Off ?",
      hashtags: ["#essuieglace", "#capteurdepluie", "#lavageauto", "#voiture", "#garagiste"],
    },
    youtube: {
      title: "Tes essuie-glaces démarrent en plein lavage… personne n'a touché : le capteur de pluie ouvert",
      description: "Dossier 078 — l'essuie-glace automatique ouvert : comment tes balais démarrent seuls quand il pleut, et pourquoi ils peuvent partir sous les rouleaux d'un lavage. Derrière le rétroviseur, un capteur de pluie est collé à l'intérieur du pare-brise par une couche optique (colle ou silicone, environ un millimètre). Ses diodes envoient de l'infrarouge, invisible, dans le verre, à environ 45 degrés. Sur du verre sec, ce faisceau est trop incliné pour sortir : il est renvoyé en entier vers une photodiode, c'est la réflexion totale (angle limite d'environ 42 degrés entre verre et air). Une goutte sur la face extérieure relève cette limite vers 60 degrés : une partie de la lumière fuit dans l'eau, la photodiode en reçoit moins, et le calculateur lance les balais, à une cadence réglée sur la vitesse à laquelle l'eau s'accumule. Il ne mesure pas la quantité de pluie : il voit le verre perdre sa lumière. Dans un lavage automatique, il réagit donc comme sous un orage ; les manuels Polestar et Kia (et, d'après leurs pages, Volvo et Tesla) demandent de couper le mode automatique avant d'entrer. Une reconstitution : la scène est un scénario. Sources : Wikipédia (Rain sensor), Hella, brevets US5414257, US6526820 et US6084519, manuels Polestar 2 et Kia.\n\nGaragistes, pare-brisiers : qu'est-ce qu'on a simplifié ? Et toi : ta manette, Auto… ou Off ?",
      hashtags: ["#shorts", "#essuieglace", "#capteurdepluie", "#voiture", "#lavageauto"],
    },
  },
  "077-chargeur-qui-siffle": {
    instagram: {
      caption: "Ton chargeur siffle, près de ton lit. Tu penses au feu. Ce sifflement, c'est souvent son mode économie : il ne fait presque rien.\n\nDossier 077 : le chargeur ouvert. Dedans, le courant du secteur est redressé, puis un transistor le découpe des dizaines de milliers de fois par seconde, bien au-delà de ce que l'oreille entend : d'habitude, silence. Mais quand ton téléphone est presque plein, ou quand le chargeur reste seul dans la prise, il n'a presque plus rien à donner. Pour ne presque rien consommer, son contrôleur envoie alors le courant par paquets, avec des pauses. Et la cadence de ces paquets peut tomber dans ce que tu entends : les bobines et le noyau du transformateur vibrent à ce rythme. Le signe qui doit te le faire débrancher, ce n'est pas le bruit : c'est la chaleur, une odeur, un crépitement.\n\nEt toi : ton chargeur, seul dans la prise, il siffle… ou rien ?",
      hashtags: ["#chargeur", "#electricien", "#electronique", "#smartphone", "#coilwhine"],
    },
    youtube: {
      title: "Ton chargeur siffle près de ton lit : quel signe doit te le faire débrancher ?",
      description: "Dossier 077 — le chargeur qui siffle, ouvert : d'où vient ce petit sifflement aigu qu'on entend la nuit, près du lit, quand le téléphone est presque plein ou quand le chargeur reste seul dans la prise, et quel signe doit vraiment te le faire débrancher. Un chargeur de téléphone est une alimentation à découpage : le courant du secteur est redressé, puis un transistor (MOSFET ou GaN) le découpe des dizaines de milliers de fois par seconde vers un transformateur à noyau de ferrite. À fréquence constante au-dessus de 20 kHz, c'est inaudible : l'oreille humaine s'arrête vers 20 000 vibrations par seconde. Mais à faible charge, le contrôleur passe en mode « burst » : il envoie ses impulsions par paquets, séparés de pauses, pour réduire sa consommation (en Europe, un chargeur AC-DC de 49 W au plus ne doit pas dépasser 0,10 W branché à vide, règlement 2019/1782). Si la cadence de ces paquets tombe dans la plage audible, les forces entre les bobines font vibrer bobinages, noyau et ruban isolant à ce rythme : on entend la cadence des pauses, pas la fréquence de découpage. Le vrai signe d'alerte n'est pas le bruit : un chargeur trop chaud, une odeur de plastique chaud ou un crépitement, on le débranche. La scène est un scénario reconstitué. Sources : onsemi/Fairchild AN4148, règlement (UE) 2019/1782, Wikipédia (Alimentation à découpage, Hearing range), Anker, Meilleure-Innovation.\n\nÉlectriciens, électroniciens : qu'est-ce qu'on a simplifié ? Et toi : ton chargeur, seul dans la prise, il siffle… ou rien ?",
      hashtags: ["#shorts", "#chargeur", "#electricien", "#electronique", "#smartphone"],
    },
  },
  "073-siphon": {
    instagram: {
      caption: "Tes toilettes donnent sur l'égout. Rien ne les ferme… et ça ne sent rien.\n\nDossier 073 : le siphon ouvert. Sous ta cuvette, aucun clapet, aucune porte : un coude moulé dans la porcelaine, qui garde toujours un fond d'eau. Ta douche, ton lavabo, ton évier ont le même. Pour remonter, l'air de l'égout devrait chasser ce bouchon d'environ cinq centimètres : il ne pousse pas assez fort. Mais une douche qu'on n'utilise plus, personne ne la remplit : son eau s'évapore, et l'odeur remonte par la bonde. Le geste : y faire couler de l'eau.\n\nTa douche la moins utilisée : siphon plein… ou sec ?",
      hashtags: ["#plomberie", "#plombier", "#salledebain", "#bricolage", "#maison"],
    },
    youtube: {
      title: "Tes toilettes donnent sur l'égout… et ça ne sent rien : le siphon décodé",
      description: "Dossier 073 — le siphon ouvert : pourquoi tes toilettes, reliées à l'égout sans clapet ni porte, ne sentent rien. Une cuvette classique a un siphon intégré : un coude moulé dans la céramique, qui garde en permanence un fond d'eau, la garde d'eau (ou joint hydraulique). Ta douche, ton lavabo, ton évier en ont un aussi, sous la bonde ; tous se déversent dans la chute d'eaux usées, la colonne qui descend vers l'égout. L'air ne traverse pas ce bouchon : pour passer, il devrait le chasser du coude, donc pousser plus fort que le poids de l'eau. Les normes de siphons de lavabo, d'évier (NF EN 274) et de sol (NF EN 1253-1) prévoient une garde d'environ 50 mm ; pour une cuvette, c'est un ordre de grandeur. Cinq centimètres d'eau pèsent à peu près 490 pascals, un demi-pour-cent de la pression de l'air : peu, mais plus que ce que pousse l'air d'un réseau ventilé, dont la colonne monte jusqu'au toit pour éviter qu'une vidange n'aspire l'eau des siphons voisins. Chaque chasse, chaque douche refait le niveau. Mais une douche, une salle d'eau ou un évier de cave qu'on n'utilise plus, personne ne les remplit : en quelques semaines à quelques mois selon la chaleur et l'air sec, l'eau s'évapore et l'air du réseau remonte par la bonde. Le geste : y faire couler de l'eau. Si l'odeur revient sans absence, la ventilation est peut-être en cause : c'est l'affaire d'un plombier. La scène est un scénario reconstitué. Sources : Futura (Siphon ; Ventilation primaire, NF DTU 60.11 P2), This Old House (How a trap can lose water), notice Wavin HepvO, NF EN 274 et NF EN 1253-1 (fiches fabricants), INRS fiche toxicologique n° 32.\n\nPlombiers, chauffagistes : qu'est-ce qu'on a simplifié ? Et toi : ta douche la moins utilisée, son siphon est plein… ou sec ?",
      hashtags: ["#shorts", "#plomberie", "#plombier", "#salledebain", "#science"],
    },
  },
  "075-etincelle-prise": {
    instagram: {
      caption: "Tu débranches : une étincelle. Mais ta prise n'est pas cassée.\n\nDossier 075 : la prise ouverte. Derrière les deux alvéoles, une pince à ressort serre chaque broche de ta fiche. Quand tu débranches un appareil qui tourne, le contact rétrécit jusqu'à un dernier point de métal, qui fond : le courant ne s'arrête pas sur commande, il saute l'écart en emportant du métal. C'est un arc. Il s'éteint quand le courant s'annule, cent fois par seconde. Un moteur, lui, est une bobine qui l'entretient. Et chaque arc arrache un peu de métal à tes contacts.\n\nToi, autour de tes prises : propre… ou noir ?",
      hashtags: ["#electricien", "#electricite", "#prise", "#bricolage", "#maison"],
    },
    youtube: {
      title: "Tu débranches, une étincelle… et ta prise n'est pas cassée : l'arc de la prise décodé",
      description: "Dossier 075 — l'étincelle quand tu débranches une prise : ce n'est pas une prise cassée, c'est un arc électrique. Quand tu retires la fiche d'un appareil en marche, la surface de contact entre la broche et la pince à ressort de la prise rétrécit jusqu'à un dernier point. Tout le courant y passe : il chauffe, fond, s'étire en pont de métal puis se vaporise, et le courant continue à travers cette vapeur métallique : c'est l'arc. En alternatif à 50 Hz, le courant passe par zéro cent fois par seconde, et l'arc s'éteint près de l'un de ces zéros (il peut se réamorcer). Le moteur d'un aspirateur est une bobine : elle s'oppose à l'arrêt du courant et entretient l'arc, d'où une étincelle plus forte. Petite et brève, l'étincelle est normale ; mais chaque arc fond et arrache un peu de métal aux contacts. Le bon geste : éteindre l'appareil avant de débrancher, puis tirer sur la fiche, jamais sur le câble. Noir autour des trous, odeur de plastique chaud, fiche qui tient mal : coupe le disjoncteur. La scène est un scénario reconstitué. Sources : TE Connectivity (Contact Arcing Phenomenon ; inductance des bobines de relais), fiche Schneider Electric Unica NU505918F, INRS ED 6344, Selectra, Anker, ASUS.\n\nÉlectriciens : qu'est-ce qu'on a simplifié ? Et toi : autour de tes prises, propre… ou noir ?",
      hashtags: ["#shorts", "#electricien", "#electricite", "#prise", "#science"],
    },
  },
  "074-vitre-electrique": {
    instagram: {
      caption: "Ton doigt est coincé. Ta vitre redescend toute seule. Mais elle ne sent pas ton doigt.\n\nDossier 074 : la vitre anti-pincement ouverte. Aucun capteur sur la glace : dans ta porte, un moteur et sa vis sans fin enroulent un câble qui hisse la vitre, et le calculateur de porte écoute le moteur. Plus la glace est freinée, plus le moteur force et tire de courant : passé sa limite, le calculateur inverse. Quand elle recule, la règle fixe le seuil : avant cent newtons de serrage, environ dix kilos.\n\nTon bouton de vitre : tu le tires… ou tu le pousses ?",
      hashtags: ["#vitreelectrique", "#voiture", "#mecanique", "#mecanicien", "#parents"],
    },
    youtube: {
      title: "Ton doigt est coincé… et ta vitre redescend toute seule : l'anti-pincement ouvert",
      description: "Dossier 074 — la vitre électrique anti-pincement ouverte : pourquoi ta vitre de voiture redescend toute seule quand un doigt est coincé, alors qu'aucun capteur n'est posé sur la glace. Dans la porte, un moteur à courant continu et sa vis sans fin enroulent un câble sur un tambour, et le câble hisse la glace dans ses rails. Le calculateur de porte mesure le courant et la vitesse du moteur : plus la glace est freinée, plus le moteur ralentit et tire de courant. Le calculateur compare ce courant à une référence apprise (elle suit le gel et l'usure) plus une marge ; au-dessus, il arrête le moteur et l'inverse. Le règlement ONU R21 fixe le seuil : inverser avant de serrer à plus de 100 newtons (environ dix kilos), sur une zone de 200 à 4 millimètres au-dessus du bord de la glace ; sous 4 millimètres, rien n'est exigé. Mais la règle n'impose pas ce recul : sans dispositif d'inversion, la fermeture n'est permise que dans des cas encadrés, comme un interrupteur qu'il faut tenir. La scène est un scénario reconstitué d'après la NHTSA (2004) : des enfants ferment la vitre en s'agenouillant ou en s'appuyant sur l'interrupteur. Sources : UN R21, FMVSS 118, Federal Register du 15/09/2004, note d'application Microchip AVR480, notices Kia et Polestar.\n\nMécaniciens, électroniciens auto : qu'est-ce qu'on a simplifié ? Et toi : ton bouton de vitre, tu le tires… ou tu le pousses ?",
      hashtags: ["#shorts", "#voiture", "#mecanique", "#vitreelectrique", "#science"],
    },
  },
  "090-eolienne-en-mer": {
    instagram: {
      caption: "Ton ancre traîne au fond de la mer. Juste dessous, un câble haute tension.\n\nDossier 090 : le câble de l'éolien en mer, ouvert. Vingt-cinq centimètres de large, jusqu'à cent trente kilos le mètre : une armure d'acier, du plomb contre l'eau, un isolant, et trois conducteurs de cuivre. Il porte le courant de dizaines d'éoliennes jusqu'à la côte, et on l'enterre dans le fond, contre les ancres. Mais en alternatif, le courant fait l'aller-retour cinquante fois par seconde : à chaque fois, il doit remplir puis vider ce câble, comme un condensateur. Plus le câble est long, plus ce remplissage prend de place. Le courant continu, lui, ne le remplit qu'une fois.\n\nUn parc à 150 km de la côte : câble alternatif… ou continu ?",
      hashtags: ["#eolienneenmer", "#cablesousmarin", "#electricien", "#hautetension", "#marinemarchande"],
    },
    youtube: {
      title: "Ton ancre traîne sur un câble haute tension… le câble de l'éolien en mer ouvert",
      description: "Dossier 090 — le câble de l'éolien en mer ouvert : comment le courant d'un parc éolien en mer arrive jusqu'à la côte, et pourquoi on ne peut pas l'envoyer aussi loin qu'on veut. Les parcs posés français déjà raccordés le sont en courant alternatif, à 225 000 volts : un poste électrique en mer élève la tension, puis un câble d'export sous-marin à trois conducteurs, de 25 à 27 centimètres de diamètre et de 80 à 130 kilos par mètre, traverse le fond jusqu'à la côte. Dedans : du cuivre, un isolant, une gaine de plomb contre l'eau, une armure de fils d'acier, et une ou deux fibres optiques. Un câble porte environ 250 à 300 mégawatts. On l'enfouit dans le fond (charrue, jet d'eau ou trancheuse), ou on le couvre de matelas de béton ou d'enrochements, pour éviter qu'il soit endommagé par les ancres des navires et les engins de pêche. Sa limite, elle, est électrique : en alternatif, le courant fait l'aller-retour 50 fois par seconde, et le câble (du cuivre, un isolant, du métal autour) se charge et se décharge à chaque cycle, comme un condensateur. Ce courant de charge grandit avec la longueur du câble et prend la place du courant utile ; en continu, il n'existe pas. D'après RTE, au-delà de 80 à 100 km de raccordement, l'alternatif présente des limites technico-économiques ; ses premiers raccordements en courant continu, Centre Manche 1 et 2 (±320 000 volts, 1 250 mégawatts chacun), sont attendus au début des années 2030. Depuis la loi du 30 décembre 2017, c'est RTE qui finance, construit et exploite ces raccordements ; son plan prévoit 37 milliards d'euros d'ici 2040 pour raccorder l'éolien en mer (22 GW installés en 2040), d'après la consultation de la CRE de septembre 2025. La scène est un scénario reconstitué : aucun incident français n'est documenté. Le cas réel le plus connu est ailleurs, et ce n'est pas un câble d'éolien : Estlink 2, interconnexion en courant continu entre la Finlande et l'Estonie, endommagée le 25 décembre 2024 (l'ancre du tanker Eagle S est soupçonnée), remise en service fin juin 2025. Sources : RTE (fiche 11 du débat public « Éoliennes en mer au large de la Normandie », SDDR 2019), CRE (consultation n° 2025-08), ABB Revue, Hitachi Energy, Fingrid, Nexans.\n\nÉlectriciens, gens de mer : qu'est-ce qu'on a simplifié ? Et toi : un parc à 150 km de la côte, câble alternatif… ou continu ?",
      hashtags: ["#shorts", "#eolienneenmer", "#cablesousmarin", "#electricite", "#hautetension"],
    },
  },
  "080-porte-lave-linge": {
    instagram: {
      caption: "Ta machine essore. Ton enfant tire la porte. Derrière : mille tours par minute.\n\nDossier 080 : le verrou du hublot, ouvert. Dans beaucoup de machines, le crochet de la porte entre dans un petit boîtier où une pièce coulisse et le bloque. À côté, une résistance chauffe un bilame : deux métaux collés, qui ne s'allongent pas pareil à la chaleur. Chaude, la lame se courbe et tient le verrou. À la fin du cycle, elle doit refroidir pour se redresser : compte deux à trois minutes, selon les machines. D'autres modèles ont un verrou piloté par la carte électronique.\n\nSi elle ne s'ouvre toujours pas, ne force pas : regarde d'abord s'il reste de l'eau dedans.\n\nLa tienne : elle s'ouvre tout de suite… ou elle te fait attendre ?",
      hashtags: ["#machinealaver", "#lavelinge", "#electromenager", "#reparateur", "#buanderie"],
    },
    youtube: {
      title: "Porte de machine à laver bloquée : ton enfant tire, le tambour tourne à mille tours",
      description: "Dossier 080 — porte de machine à laver bloquée : ton enfant tire dessus en plein essorage, et derrière, le tambour tourne à mille tours par minute. Voici ce qui la retient, et pourquoi le hublot attend encore, même machine finie, alors que rien n'est en panne. Dans beaucoup de machines, le verrou de porte est thermique : une petite résistance (CTP) chauffe un bilame, deux métaux collés qui ne se dilatent pas pareil. Chaud, il se courbe et bloque la pièce qui retient le crochet du hublot. Quand le courant est coupé, il refroidit et se redresse : environ deux minutes, de une à cinq selon les fabricants. Le brevet US4032180 (Texas Instruments, 1977) l'explique : ce délai de refroidissement est calculé sur le temps que met le tambour à s'arrêter après l'essorage, et il tient même si le courant est coupé. Toutes les machines ne font pas ainsi : certaines ont un verrou à solénoïde, piloté par la carte électronique, qui vérifie l'arrêt du tambour, le niveau d'eau et la température. Le bon geste : attendre deux à trois minutes ; si la porte tient toujours, regarder s'il reste de l'eau et vidanger par le filtre. Ne jamais forcer ni contourner le verrou. La scène est un scénario reconstitué. Sources : brevet US4032180, Samsung, manuels Electrolux et LG, Whitegoods Help, EngineerFix.\n\nRéparateurs : qu'est-ce qu'on a simplifié ? Et toi : la tienne s'ouvre tout de suite… ou elle te fait attendre ?",
      hashtags: ["#shorts", "#machinealaver", "#lavelinge", "#electromenager", "#reparateur"],
    },
  },
  "081-radar-tourelle": {
    instagram: {
      caption: "Tu viens de te faire flasher, et tu n'as rien vu.\n\nDossier 081 : le radar tourelle, ouvert. Une antenne envoie des ondes vers la route, chaque voiture renvoie un écho. Plus elle arrive vite, plus cet écho revient aigu : c'est l'effet Doppler, celui de la sirène qui approche. Un calculateur suit chaque voiture à la trace, sur sa voie, et lit sa vitesse au passage d'une ligne virtuelle. Une photo est prise, en général sous une lumière infrarouge que ton œil ne perçoit pas (des flashs visibles ont été testés en 2026). Puis le cliché part, chiffré, vers Rennes, où des agents constatent l'infraction avant l'envoi de l'avis.\n\nTu connais quelqu'un qui prend la route ? Envoie-lui, et qu'il lève le pied.\n\nToi, l'avis arrive : tu demandes la photo… ou tu paies ?",
      hashtags: ["#radartourelle", "#radar", "#codedelaroute", "#permisdeconduire", "#automobiliste"],
    },
    youtube: {
      title: "Radar tourelle : deux voitures côte à côte, comment sait-il laquelle flasher ?",
      description: "Dossier 081 — le radar tourelle, ouvert : comment il mesure la vitesse de plusieurs voitures à la fois, et comment il sait laquelle roulait trop vite. L'antenne envoie des ondes vers la route ; l'écho d'une voiture qui approche revient plus aigu, d'autant plus qu'elle va vite (effet Doppler). À 90 km/h, sur un radar à 24 GHz pris en exemple, l'écart est d'environ 4 000 vibrations par seconde ; la fréquence exacte de la tourelle n'est pas publiée. L'appareil suit la trajectoire de chaque véhicule et détermine la vitesse, voie par voie, sur une ligne virtuelle en travers de la route ; l'homologation exige que chaque vitesse soit rattachée sans ambiguïté à son véhicule. La photo se fait en général en infrarouge ; des flashs visibles ont été expérimentés en 2026. Le cliché part ensuite, chiffré, au centre national de traitement de Rennes, où des agents constatent l'infraction avant tout avis. Pour un excès retenu de 20 à 29 km/h : 135 € et 2 points. La scène est un scénario et l'intérieur de l'appareil est reconstitué. Sources : décision DGE 16.00.251.001.1 (2016), ANTAI, ONISR, service-public.gouv.fr, Actiroute, Clubic.\n\nToi, l'avis arrive : tu demandes la photo… ou tu paies ?",
      hashtags: ["#shorts", "#radartourelle", "#radar", "#codedelaroute", "#permisdeconduire"],
    },
  },
  "082-sapin-qui-s-embrase": {
    instagram: {
      caption: "Ton sapin prend feu. Chez ton voisin, le même s'éteint tout seul.\n\nDossier 082 : le sapin de Noël ouvert. L'eau du pied entre par la coupe du tronc, monte par les canaux du bois et remplit chaque aiguille. Pour brûler, une aiguille doit d'abord changer cette eau en vapeur, et ça mange la chaleur. Sèche, plus rien ne freine : dans un essai du NIST, un laboratoire américain, l'arbre sec atteint sept mégawatts en trente et une secondes.\n\nCe soir : l'eau toujours au-dessus de la coupe, la guirlande éteinte avant de dormir. Aiguilles cassantes : on sort le sapin. Si ça prend : tout le monde dehors, porte fermée, puis le 18 ou le 112.\n\nEt le tien : ses aiguilles, elles plient… ou elles cassent ?",
      hashtags: ["#sapindenoel", "#sapinnaturel", "#nordmann", "#pompiers", "#preventionincendie"],
    },
    youtube: {
      title: "Ton sapin de Noël peut s'embraser en 30 secondes : ce qui se joue sous le tronc",
      description: "Dossier 082 — le sapin de Noël naturel ouvert : pourquoi un sapin sec devient un brasier, et pourquoi la flamme s'éteint seule sur un sapin arrosé. Dans l'essai du NIST (note technique 2131), un Douglas sec d'environ deux mètres atteint un pic de 7 362 kW 31 secondes après le départ du feu ; sur l'arbre arrosé, la flamme s'éteint d'elle-même, avec un pic de 6,7 kW. Un seul arbre sec et un seul arrosé ont été comparés : c'est un essai, pas une garantie, et un sapin arrosé reste à surveiller.\n\nLes gestes de ce soir : plie une aiguille (cassante, on sort le sapin), garde l'eau au-dessus de la base du tronc, éteins les guirlandes la nuit et quand tu sors, éloigne l'arbre du radiateur, de la cheminée et des bougies. Tu l'achètes aujourd'hui ? Au-delà de douze heures après l'abattage, Penn State conseille de recouper une fine tranche bien plate avant de le mettre dans l'eau. En cas de feu : tout le monde dehors, porte fermée, puis le 18 ou le 112.\n\nLa scène du salon est un scénario reconstitué. Sources : NIST (TN 2131 et page de 2010), Penn State Extension, ministère de la Transition écologique, sante.fr.\n\nEt le tien : ses aiguilles, elles plient… ou elles cassent ?",
      hashtags: ["#shorts", "#sapindenoel", "#sapinnaturel", "#nordmann", "#pompiers"],
    },
  },
  "087-grille-pain": {
    instagram: {
      caption: "Ton grille-pain fume, ta tartine est coincée. Et le courant, lui, est-il coupé ?\n\nDossier 087 : le grille-pain, ouvert. Le levier descend un chariot et ferme des contacts : le courant chauffe les fils. Sur beaucoup de modèles, une bobine devient un aimant et retient le chariot en bas. Quand le temps est écoulé, elle lâche, et c'est un ressort qui remonte ton pain.\n\nSi la tranche coince, certains montages coupent quand même le courant. D'autres peuvent continuer de chauffer, et tu ne sais pas forcément lequel tu as. Donc jamais de couteau ni de fourchette dedans : tu débranches, tu laisses refroidir, puis une pince en bois.\n\nEnvoie-le à celui qui pêche sa tartine au couteau.\n\nEt le tien, là : débranché… ou branché ?",
      hashtags: ["#grillepain", "#petitdejeuner", "#electromenager", "#electricien", "#reparation"]
    },
    youtube: {
      title: "Tartine coincée, ton grille-pain fume : est-ce que le courant est coupé ?",
      description: "Dossier 087 — le grille-pain ouvert : ta tartine est coincée, elle fume, le temps est écoulé… et le courant ? Le levier descend le chariot qui porte le pain et ferme des contacts, qui alimentent les fils chauffants. Sur beaucoup de modèles électroniques, un électroaimant retient le chariot en bas. À la fin du temps, la carte coupe l'électroaimant et un ressort remonte le tout : le grille-pain ne lance pas le pain, il le lâche.\n\nEt si la tranche bloque le chariot ? Dans le montage du brevet US6429407, la commande garde un peu de jeu : elle remonte seule et ouvre les contacts. Ce n'est pas vrai de tous les appareils : un autre brevet, US5385082, décrit des grille-pain où, pain coincé, les résistances restent alimentées. Les éléments chauffants peuvent dépasser 600 °C et rester sous tension.\n\nLe bon geste : jamais de métal dedans. Débranche, laisse refroidir, puis sors la tranche avec une pince en bois. Vide aussi souvent le tiroir à miettes, et débranche l'appareil quand il ne sert pas. La scène est un scénario reconstitué. Sources : brevet US6429407, Electrical Safety First, iFixit, brevet US5385082.\n\nRéparateurs, électriciens : qu'est-ce qu'on a simplifié ? Et le tien, là : débranché… ou branché ?",
      hashtags: ["#shorts", "#grillepain", "#electromenager", "#electricien", "#reparation"]
    }
  },
};

const problems = [];
for (const [dir, post] of Object.entries(POSTS)) {
  const file = path.join(ROOT, "episodes", dir, "episode.json");
  const ep = JSON.parse(fs.readFileSync(file, "utf8"));
  ep.post = { ...(ep.post ?? {}), instagram: post.instagram, youtube: post.youtube };
  for (const [where, tags] of [["tiktok", ep.post.hashtags ?? []], ["instagram", post.instagram.hashtags], ["youtube", post.youtube.hashtags]]) {
    if (tags.length > 5) problems.push(`${dir} · ${where} : ${tags.length} hashtags (5 au plus)`);
  }
  if (post.youtube.title.length > 100) problems.push(`${dir} · titre YouTube : ${post.youtube.title.length} caractères (100 au plus)`);
  if (post.instagram.caption.length > 2200) problems.push(`${dir} · légende Instagram trop longue`);
  fs.writeFileSync(file, JSON.stringify(ep, null, 2) + "\n");
  console.log(`  ${dir} · titre ${String(post.youtube.title.length).padStart(3)} car. · légende Instagram ${post.instagram.caption.length} car.`);
}
console.log(problems.length ? `\n  ✗ ${problems.join("\n  ✗ ")}\n` : "\n  ✓ tout tient : 5 hashtags au plus, titres de 100 caractères au plus\n");
