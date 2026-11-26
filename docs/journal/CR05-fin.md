# CR05 · fin.js — journal de l'acte (comment → boucle, `tocta` 129,91 → fin)

Consigne : `docs/CR05-actes.md` (haut commun + § fin.js), puis `docs/CR05-actes-maj.md` (première image = `VIEW.face` ; la dernière
image lui est identique). DA noir chaud : `depuis` blanchit la lumière et fait passer la vanne du rouge au vert. Planches :
`.cache/planches/CR05/fin/` (b1, b2, b3, b4).

## Lu
recette-agents, recette-actes, regles-image, CR05-actes (haut + § fin), CR05-actes-maj, world.js, main.js, index.html (ids, chips),
squelette, API de direct.js (`cut`, `path`, `shot`, `punch`, `chip`, `loop`, `commit`), `nextFile` / `duelCall` (blocks.js), `feutre`,
`crHud` (reconstitution.js : l'en-tête revient seul à 06:26 / T−19 min après `toloop`), `createCallouts` ; journaux avion, piste,
cockpit, acte1 (le cadre des deux camps), acte2c (le chemin du carburant) ; forme : CR04 fin.js.

## Monté (les plans)
| repère | plan |
| --- | --- |
| `tocta` 129,91 → 133,80 | coupe sur LE cadre des deux camps de l'acte 1 (`around([-220,-200,-420], 9500, -60, 56)`, nuit, peaux ouvertes, `fuelL` 3,9) ; SUR « fuite » la traînée rouge (`leak` 0,85, `culprit` 1), cercle sur `A.jet`, « la fuite ? » ; SUR « procédure » la vanne et sa ligne rougissent (`culprit` 2), cercle sur `A.xfeed`, « ta procédure ? » ; SUR « Les deux » la traînée revient AVEC la vanne rouge, l'aile gauche file par la vanne jusqu'à la fissure : un seul grand cercle sur tout le chemin, les deux étiquettes, punch sur « deux » |
| 133,80 → 138,86 | le MÊME `path` continue : plongée sur la vanne (d 2800) ; SUR « fermé » elle se ferme (`xfeed` 1 → 0) et passe du rouge au vert (`depuis` 0 → 1 : la lumière blanchit), la traînée meurt, « crossfeed fermé » ; puis on glisse le long de l'aile gauche : SUR « arrivais » son carburant passe au vert (`ok` 1), `chip-quatre` ; SUR « marche » le moteur gauche s'allume (`engL` 0 → 1), « moteur gauche » en bas à gauche |
| `comment:Toi` − 0,12 → `toabo` | coupe sur l'écran du haut, moitié basse, de près (`around([-82,123,0.5], 58, 64, 10)` → d 45) : la zone d'alarme VIDE à gauche, « ADV » blanc qui clignote à droite, à y ≈ 950, sous le duel ; la caméra se penche sur le message ; `duelCall` (aucune réponse allumée ; « J'ouvre le crossfeed » SUR « ouvres », « Je cherche une fuite » SUR « cherches ») ; punch « fuite » (144,32) |
| `toabo` 145,25 → `toloop` | coupe : l'avion de face, bas (el 12 → 14), les deux moteurs morts, qui plane sous le panneau du prochain dossier ; orbite lente vers son flanc gauche (az −104 → −78) ; `nextFile` ; punch « lâché » |
| `toloop` 154,69 → fin | coupe sur `POSE0` un rien plus PRÈS (d −3,4 %, az −2,3°, el +1,2°), `FIRST` avec `engL` 0,89 : la caméra recule et la soufflante ralentit EXACTEMENT aux vitesses de l'image 0 de l'acte 1 (d +3 %/1,08 s, `engL` −0,44/s), en ligne droite (`ease: "none"`, `D.loop` aussi) → la dernière image est la première, et le mouvement passe la boucle sans à-coup |

## Rendu
La dernière image = la première : tirées côte à côte (b3 : 156,44 / 0,0 / 0,04 identiques : soufflante, nuages, réservoir rouge,
06:26 UTC, T−19 min, 01 L'HEURE). `D.commit` n'a rien signalé (`check` : aucun « [direct] la dernière image n'est pas la première »).

## Ce qui a raté, et pourquoi
- b1 135,1 : la vanne à d 6000 faisait 5 % du cadre (un fuselage avec un point vert) → plongée à d 2800 (b2).
- b1 141,0 : `VIEW.ecran` sous le duel : « ADV » coincé contre le panneau, l'étiquette « ADV · déséquilibre » sur le FOB → plan
  serré sur la moitié basse de l'écran (ADV ≈ 30 % de la largeur, y ≈ 950) ; l'étiquette retirée : le kicker du duel dit déjà
  « Un seul message : déséquilibre », juste au-dessus.
- b2 146–154 : avion vu d'au-dessus (el 30) : 800 px de haut, le nez sous 1600 et sous les sous-titres → de face, bas (el 12).
- b1 138,6 : « moteur gauche » à droite tombait sous les boutons de TikTok (x > 905) → en bas à gauche.
- b4 134,9 : la vanne encore rouge sous « crossfeed fermé » → `depuis` part 0,15 s avant « fermé ».

## Un cran en dessous (dit franchement)
- 136,58 → 138,78 : **`chip-quatre` déborde à droite** (« … À L'ARRIVÉE · U » coupé) : `.chip` est un `flex` sans retour, son `<i>`
  reste sur la ligne. Voir « À changer ailleurs » (même défaut sur `chip-vitesse`, acte 2c).
- 134,56 → 135,1 « fermé » : la vanne ≈ 12 % de la largeur ; la poignée qui tourne se lit mal à 270 px, c'est le rouge → vert qui dit
  « fermé ».
- 138,12 « marche » : vu d'au-dessus, on voit la lueur ambre derrière la nacelle gauche, pas la soufflante floue : l'étiquette porte.
- 139–145 : « ADV » baigne dans son halo (bloom fort), mais se lit très bien.

## Sons (pour le monteur-son ; rien n'est écrit dans `sfx`)
- 129,91 : retour dans la nuit (coupe, souffle 129,9–130,03).
- 131,08 « fuite » → souffle 131,4–131,8 : la traînée rouge, le cercle.
- 132,20 « procédure » → souffle 132,7–133,1 : la vanne rouge, le cercle.
- 133,20 « deux » (punch) → souffle 133,45–133,80 : tout le chemin rouge, le grand cercle — le coup.
- 134,52 → 135,02 : la vanne qui se ferme (le clac de vanne / disjoncteur), à poser à ≈ 134,80 (entre « fermé » et « dit ») ;
  la lumière qui blanchit jusqu'à ≈ 135,4.
- 138,06 → 138,7 « marche » : le réacteur qui démarre — dans le souffle 138,5–138,98.
- 138,86 : coupe sur l'écran (ADV clignote seul, à 1 Hz : pas de son sur chaque clignotement).
- 142,60 / 143,96 : les deux réponses du duel s'allument (clics) — souffles 143,2–143,64 et 144,6–145,2 ; punch « fuite » 144,32.
- 145,25 : coupe sur l'avion qui plane (vent) ; 149,62 « lâché » punch → souffle ≈ 150,0–150,38.
- 154,69 → fin : la soufflante qui ralentit — **le même son que l'image 0** (le réacteur qui s'arrête), pour que la boucle ne
  s'entende pas.

## À changer ailleurs
- `episodes/CR05-air-transat/index.html`, ligne 20 — remplacer
  `.chip i { display: block; font: 600 24px/1.3 var(--mono); color: var(--papier); font-style: normal; margin-top: 6px; }`
  par
  `.chip i { display: block; flex-basis: 100%; font: 600 24px/1.3 var(--mono); color: var(--papier); font-style: normal; margin-top: 6px; } #chip-quatre, #chip-vitesse { flex-wrap: wrap; row-gap: 0; }`
  (le `<i>` passe sous la ligne). À défaut, ligne 89 :
  `<div id="chip-quatre" class="chip chip--live"><span>L'enquête · crossfeed fermé</span><b>≈ 3,9 t</b></div>`.

## Images lues
b1 (8) + b2 (8) + b3 (8) + b4 (2) = **26**.

## Check
`npm run check -- CR05` : passé (0 erreur) ; avertissement de mise en page connu (contenu au bord du cadre, 26–130,4 s), shaders.

## Retouche du 22/11 (retoucheur ; planches `.cache/planches/CR05/retouche-fin/` r1, r2, r3)
- **134,6–135,1 vanne ≈ 12 %, floue** (la plongée d 8740 → 2800 en 1 s : flou de mouvement) → le `path` des deux camps s'arrête
  sur `cV` = `crossfeed` − 0,07 (133,97, après la disparition des étiquettes « Les deux » à 133,94) ; coupe sur la vanne de près
  (`{ ...VIEW.vanne, d 800, az −48, el 57 }` → d 720, `shot` lent) : vanne + poignée ≈ 45 %, nette, rouge ouverte puis verte en
  travers sur « fermé ». « crossfeed fermé » finit à `cW` − 0,26 (rien ne traverse la coupe). Vérifié à 134,2, 134,95, 135,733.
- **(suite)** coupe sur « arrivais » (`cW` = 135,72) : l'aile gauche d'au-dessus (`around([-260,-230,360], 6800, −46, 52)`, glisse
  vers tz 560) — vérifié à 136,6.
- **138,12 la soufflante** → coupe sur « moteur » (`cE` = 137,60) : `around(AT.engL, 3300, −58, 12, { side −50 })` → d 3050 :
  l'entrée d'air ≈ 48 %, sous `chip-quatre`, la soufflante qui démarre sur « marche », la lueur derrière. Vérifié à 138,3 / 138,4.
- **145–154,7 avion petit** → `GL` d 18500 → 12000 (→ 11550 → 11000), el 12 → 4 (→ 5), shift −120 → −300 (→ −330), side 30 :
  les ailes d'un bord à l'autre, la dérive sous le panneau (y ≈ 916 > 880), le nez ≈ 1320, rien sous 1600. Vérifié à 146,5, 153,8.
- **Boucle** non touchée : 0,04 / 156,44 identiques (r3). `check` passé (63/63 contrastes).
- Reste à voir sur le brouillon : les trois coupes 133,97 / 135,72 / 137,60 à ± 1/30 s (non lues, budget d'images) ; le fuselage
  de face à el 4 est plus mince qu'à el 12 (fuselage + moteurs ≈ 43 %, ailes 100 %).
