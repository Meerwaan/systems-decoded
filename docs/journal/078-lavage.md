# 078 · lavage.js — journal (agent décor, 15/12)

## Lu
recette-agents (entier), regles-image, standard-064 + planche 064, 078-decors (haut + § lavage.js), plan.js, world.js, bouchon lavage.js, tête de voiture.js, 074/habitacle.js (`buildOutside`, `skyAt`, `streetEnv`, `sunCast`), 076/douche.js (RectAreaLight), stage.js (bloom seuil 1, obturateur 0,5, 16 instants). Planche des bouchons : la brosse = un cylindre orange plein devant le nez, qui cache tout.

## Parti pris (v1)
- **Sol mouillé** : béton résiné transparent (0,9 sec → 0,5 flaques, × 0,55 en rasant) au-dessus d'un **monde miroir** (scale.y −1 : murs sombres, tubes, porte, dehors cuit, portique simplifié). Reflets plans exacts pour toute caméra, sans passe de plus.
- **Brosse du haut** : 880 lanières instanciées (612 sur chaque latérale) (orange signal, valeur variée, racine sombre, pointe moussée par `foam`), courbées en traîne ; un shader plie les lanières sur la carrosserie (profil `PROFILE` + bombé en x) et les traîne vers l'avant. L'axe **roule** sur le profil : max sur 21 points de [g − r, g + r] de profileY + √(r² − dz²) − squash, jamais sous la garde 106.
- **Brosses latérales** gris foncé, mêmes lanières, sans pli (4 cm de garde).
- **Arche des jets** : 14 buses, éventails en shader (filets qui coulent, coupés à la carrosserie, plus clairs en contre-jour).
- **Gerbes** : 1 400 gouttes en traînées (GPU), lancées tangentiellement des lanières qui quittent la carrosserie.
- **Mousse** : 72 amas (grappes de 12 bulles) posés sur le profil, derrière la brosse, qui glissent sur les pentes ; rincés 3 m derrière.
- **Lumière** : 4 RectAreaLight le long des rangées de tubes, 1 sous la traverse, 1 à la porte (le jour) ; le soleil = SpotLight lointain avec ombre (murs-écrans invisibles qui ne portent que pour lui : il n'entre que par la porte) ; un rai de soleil dans la bruine (prisme en marche de rayons, 14 pas).
- **Dehors cuit** (idiome 074) : ciel de jour bas, disque du soleil, aire de bitume avec reflet, bordure, route, bâtiments bas et arbres hors de l'axe du soleil.

## Passes (planches dans .cache/planches/078/lavage/, 30 images lues)
- p1 (8 poses VIEW) : tout noyé dans un voile blanc (rai de soleil trop fort, lumières de zone trop fortes) ; lanières = planches orange en peigne.
- p2 : AREA 7→3,5, BEAM 9→4, DAY 2,2→1,5, SHAFT 0,0011→0,00022 ; lanières 4,4 cm × 880 (40 anneaux × 22), longueurs, largeurs et inclinaisons tirées → brosse hirsute, lisible.
- p3 (diagnostic jets / mousse / bruine sur `bay`) : la mousse brillait comme des lampes (blanc 0,95 sous soleil + zones) ; les éventails d'eau invisibles (0,32 × alpha 0,15) ; un reflet flou de la porte sur le sol (spéculaire des RectAreaLight sur le béton mouillé) → sol en MeshPhysical `specularIntensity` 0,22 (le miroir porte déjà la porte, nette).
- p4/p5 : soleil 5 → 2,4 (la face blanche de la voiture saturait et le bloom faisait un voile sur `front` et `out`) ; mousse refaite en grappes de 12 bulles (plus de feuilles froissées). Le voile a disparu, la calandre se lit sous les lanières.
- p6 (avec HUD) : hook éclairé 66 %, profile 85 %, bay 77 %, climax 87 %. Eau (éventails, gouttes) effacée à moins de 70–220 cm de l'objectif (ce n'est jamais un voile).

## Poses qui cadrent (essayées)
- `POSE0`/`hook` tel quel, clock −6 : 66 % éclairé, brosse orange derrière le verre, essuie-glace, mains.
- `front` tel quel, clock −6 : la brosse occupe le haut, la face (calandre, phares) lisible dessous. **Ne pas** descendre az sous −120 à d 360 : la caméra sort par le mur gauche (x −260).
- `profile` (az −45), clock −4 : le flanc et le rétro au premier plan, la brosse au fond derrière les jets latéraux.
- `bay`, clock +7, jets/foam/mist 1 : la meilleure image du décor (portique entier, brosse sur le toit, brosses latérales, mousse en amas sur capot et pare-brise, tubes).
- `climax`, clock +5 : brosse sur le haut du verre, amas de mousse au premier plan.
- `out`, exit 700, clock 14 : la voiture sort, la baie éclairée derrière.

## Pas encore vérifié à l'image (budget d'images épuisé)
- Les éventails des jets (`jets` 1) et le rai de soleil (`mist`) n'ont pas été vus en gros ; le disque du soleil par la porte n'a été vu dans aucune pose (aucune ne regarde la porte de face).
- Les reflets dans les flaques (monde miroir) : présents, jamais jugés de près.

## À changer ailleurs
- `voiture.js` (la voiture du 067) : la **plaque porte des caractères** et la **calandre un sigle** (vus sur `front`, `bay`, `out`) — « aucune marque, aucun texte » : plaque vierge, sigle retiré.
- `index.html` / `#hud-shade` : `check` signale le contraste de la barre des actes à t = 18,4 s et 62,5 s (la baie claire derrière l'en-tête) — l'ombre de l'en-tête à renforcer sur ces plans.
- `world.js` : rien d'obligatoire. La lumière provisoire du plateau tient avec la baie (planche p6) ; `scene.environment` prend déjà `lavage.env`.

## Retouche du 15/12 (retoucheur ; défaut confié sous « voiture.js — LA MOUSSE », il est ici)
- Tas de mousse en pâtés beiges opaques (« pop-corn », 41,5 · 44 · 47,5) → `lump` : 34 petites bulles plates (Ø 0,5 à 2 cm à l'échelle) sur une traînée allongée dans le sens de la glisse, quelques mm de haut ; matière 0xf2f5f8 translucide (0,55, sans `depthWrite`), sans ombre portée ; chaque traînée couchée sur la pente (`atan2(slope, 8)`) et orientée vers la glisse (± 17°). → vérifié 41,5 · 47,5 (retouche.jpg).
