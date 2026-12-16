# 078 · habillage.js — journal (décorateur, 15/12)

## Lu
recette-decorateur (entière), recette-agents (cadre, première image, économie), regles-image, standard-064, 078-actes (haut, acte1, acte3, fin, candidates), 078-decors (lignes d'habillage), journal 078-lavage, plan.js, world.js, lavage.js (tête, matières, sol, murs, miroir, update), en-tête de details.js, 074-habillage (idiome « plein et peint »). Le catalogue `details.js` est aux rayons X : rien n'y sert sur ce décor plein ; tout est fait dans `habillage.js` (MeshStandard, gris, blanc cassé, caoutchouc noir).

## Ce que les caméras voient du lieu (projections + planche avant)
- `POSE0` : la brosse couvre toute la largeur entre y ≈ 960 et 1320 ; au-dessus, le toit de la voiture. Rien du lieu à habiller ; **l'image 0 n'est pas touchée** (58 % éclairé avant et après en `--bare`, 66 % avec l'en-tête).
- `profile`, `front`, `climax`, `bay` : la voiture, le portique et les brosses mangent tout ; les murs ne se voient qu'au-dessus de ≈ 2,5 m et le fond de la baie est derrière la brosse. Un premier jet (dévidoir sur le mur droit z 330, bidons au fond à droite) était **invisible dans tous ces plans** (planche zoom) : déplacé.
- `pov` (la chute, 42,8 → 46,2) : **la porte de face**, le jour au bout du tunnel — c'était un mur beige plat (les immeubles cuits de l'autre côté de la route). C'est là que l'habillage paie.
- `skim` : la porte au-dessus de la brosse, cramée par le jour ; seuls les hauts des bras d'aspirateur y passent.
- `out` / abo : la voiture remplit le cadre ; la baie ne se voit qu'au-dessus de son toit (murs au-dessus de ≈ 2 m).

## Les touches (posées)
1. **L'aire d'aspiration** sur le parvis, de part et d'autre de la voie de sortie : deux bornes (caisson blanc cassé, mât galvanisé, bras pivotant à 2,6 m, tuyau noir en boucle, buse dans son support) et une poubelle chacune, en (−235, −1150) et (245, −1250). Dans `pov`, elles encadrent la porte en contre-jour : on lit « station de lavage » au lieu d'un mur au soleil. Elles ne portent pas d'ombre (le soleil à 8° coucherait 8 m d'ombre dans la baie) : ombre de contact en dégradé. Suivent `bay` (0,5 + 0,5·bay, comme le dehors cuit de lavage.js).
2. **Le dévidoir de prélavage** haut sur le mur gauche près de la sortie (z −340, moyeu à 2,36 m) : tambour, tuyau enroulé, boucle, lance sur son crochet. Visible quand la fin regarde dans la baie par-dessus la voiture (orbite d'abo `{ d: 520, az: 160 }`) — **mais sous le panneau « prochain dossier »** du squelette (planche finale). Gardé : il coûte quelques centaines de triangles et l'acte peut cadrer autrement.
3. **Les produits** sur la face intérieure du mur avant, à droite de la porte : armoire de dosage (vierge), sa gaine au plafond, deux bidons blancs cassés et leurs tubes d'aspiration, un seau. En contre-jour à droite de la porte dans `pov` (en partie derrière le rétroviseur).
Toutes sont reflétées dans le sol mouillé (copies plates dans le groupe « mirror » de lavage.js, comme son portique).

## Accroche dans le décor (trois lignes, posées dans lavage.js)
`import { dressLavage } from "./habillage.js";` · `const dress = dressLavage(group);` avant le `return` de `buildLavage` · `dress.update(p, time, px);` en tête de `update`.

## Planches (.cache/planches/078/habillage/)
avant.jpg (6 : POSE0, front, profile, climax, bay, out), avant2.jpg (skim, glass, pov), apres.jpg (mêmes + pov, skim), zoom.jpg (bay, pov, deux détails), apres2.jpg (POSE0, pov, abo, bay après déplacement), final.jpg (avec zones : POSE0, pov, abo, profile). **27 images lues : 3 au-delà du budget de 24** (la planche zoom a coûté un tour pour découvrir que les murs du fond ne se voient jamais).

## Pas au niveau
- Le gain est petit : seul `pov` change vraiment (et un peu `abo`). Les bornes se lisent comme des silhouettes sombres à 270 px, pas comme un objet reconnu au premier coup d'œil ; le parvis reste baigné d'un voile beige (le dehors cuit + la bruine).
- Les plans larges (`bay`, `front`, `profile`) n'ont aucune touche visible : les poses ne montrent pas les murs bas.

## À changer ailleurs
- Rien d'obligatoire. `check` passe ; le contraste `nav span` à 62,46 s (index.html, la baie claire derrière l'en-tête) était déjà signalé par le décor.
- Si l'acte de fin veut voir le dévidoir : orbite d'abo qui finit plus à gauche (az ≈ 150) ou le panneau `nextFile` plus haut.
