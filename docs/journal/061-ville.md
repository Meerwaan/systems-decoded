# 061 · ville.js — journal

## 01/12, premier jet
- Construit : rue de Rouen (deux rangs sur la rue, pignons d'ardoise et mansardes de zinc, lucarnes, souches, colombages),
  rangs et rues au-delà (≈ 90 m), îlots de verre bas jusqu'à la préfecture (U autour de sa cour, pavillon, fronton,
  colonnes, mât et drapeau, grille), l'immeuble de la sirène (terrasse en dalles, acrotère, couvertine pleine), ta
  porte pleine (s'ouvre vers l'intérieur sur un hall éclairé, claque), lanterne sur ta façade et sa flaque, voitures de
  verre, l'école (fronton, horloge, portail, fenêtres veille), toi / le parent / sept passants (figures de verre),
  neuf pigeons pleins, la fumée (`murk`), le soleil de midi sur la chaussée (ombre en escalier du rang de la sirène).
- L06 `buildQuartier` posé au nord-est (QUARTER_AT) : sa grille de sol, son horizon, ses lumières de ville (`lights`
  à l'aube seulement), ses immeubles au-delà de nos rangs.
- Planche p1 : pigeons hors cadre (trajets refaits : courbe par deux points du cadre de l'accroche A, `toHook`) ;
  fumée invisible (le ciel additif dessiné après : `renderOrder` 900) ; façades vues de biais en dalles blanches
  (rim baissé, power 3,2–3,4) ; fenêtres allumées trop nombreuses (6 % / 3 %, 0,8).
- p2–p6 : pigeons visibles (A : bas du cadre, ailes en éventail ; B : autour du mât, très lisibles) ; toits lisibles
  (lignes des toits dans leur propre jeu, façades lointaines à 0,13, fenêtres éteintes des rangs lointains retirées,
  fenêtres vues de biais effacées) ; porte : s'ouvre vers l'intérieur (de chant à 0,45), fermée à 1 ; fumée vue d'en
  haut trop couvrante (tout rouge sombre) → couches plus fines, trouées ; ventre signal vu d'en dessous seulement.
- La teinte rouge de la ville vient de `mood` (étalonnage), pas du décor : la fumée sombre ne se lit que sur ce qui
  est clair (fenêtres, flaque, vitres) et par son ventre signal vu d'en dessous.
- p7–p8 : plongée refaite (toi, ta porte, la flaque lisibles ; fumée 0,7 = la rue qui s'assombrit par plaques) ;
  préfecture lisible de haut (pavillon, fronton, drapeau, corps et ses fenêtres) ; îlots jusqu'à elle en traits ;
  rue à midi au ras du sol : l'école au bout, voitures, passants, ciel froid.
- `npm run check -- 061` passe. Images lues : 49 (au-delà des 30 : la fumée et la plongée ont coûté trois planches).

## Les nombres chez moi
- shell : verre, traits, fenêtres de toute la ville (et de L06) · day : fenêtres et lanternes éteintes, lumières
  de L06 éteintes, bande de soleil sur le trottoir d'en face (ombre en escalier du rang de la sirène), ton rang
  au soleil, traits un peu plus clairs · pigeons : 0 perchés → 0,12 au point bas du cadre de l'accroche A (image 0)
  → 1 partis au loin dans le ciel, à côté de la tête, derrière elle · you / look (main en visière, buste en arrière)
  / leave (demi-tour vers l'école, deux pas, tête basse) / home (à la porte à 0,5, dedans à 0,8, porte ouverte
  0,22→0,42, claque 0,82→0,94) · crowd (avec day ≥ 0,5) : sept passants qui marchent, tête basse, deux au téléphone ·
  school : fenêtres veille · parent : court 0→0,55, ralentit, arrêté à 0,9 · murk : quatre nappes trouées sur la rue
  (sombres d'en haut), ventre signal vu d'en dessous.

## Poses (essayées sur planche, sauf mention)
- accroche : pose A inchangée ; les trajets des pigeons sont posés dans son cadre (`HOOKCAM` en tête de ville.js :
  si POSE0 change, y recopier tx…fov). En B, les pigeons tournent autour du mât, très lisibles.
- roofs (aube et midi, même cadre) : { tx: 1500, ty: 1200, tz: 5000, d: 6200, az: -160, el: 18, fov: 46 }
- street (plongée) : { tx: 450, ty: 60, tz: 1520, d: 2277, az: -137, el: 60, fov: 40 } — vue à 2277 ; pour toi
  ≥ 150 px, d 1500 (non vue).
- under (toi qui te détournes sous la fumée) : { tx: 330, ty: 260, tz: 1480, d: 680, az: -110, el: -8, fov: 50 }
- porte (home 0,45 ouverte, 1 fermée) : { tx: 420, ty: 120, tz: 1700, d: 600, az: -165, el: 8, fov: 40 }
- school (le parent devant, l'école au bout) : { tx: 4000, ty: 400, tz: 1200, d: 2814, az: -87, el: -5, fov: 34 }
- order : { tx: -39000, ty: 800, tz: -24000, d: 17000, az: -122, el: 40, fov: 40 }
- midi au ras de la rue (passants) : { tx: 1000, ty: 120, tz: 1100, d: 2500, az: -90, el: 4, fov: 40 }
- À éviter : VIEW.street d'origine (caméra au-dessus de l'acrotère : la couvertine devant l'objectif), VIEW.under
  d'origine et toute caméra à z > 1700 (dans ton immeuble), VIEW.order à 42000 (la préfecture n'y est qu'un point).

## Pas encore au niveau
- La fumée se lit comme « la rue s'assombrit », pas comme un volume qui roule ; son ventre signal seulement d'en bas.
- Vue de haut à 400 m, la ville est faite de plaques de verre (ses traits sont dans le brouillard).
- Accroche A : les pigeons proches sont des masses grises aux ailes en éventail ; B les lit mieux.
- Midi dans le cadre des toits : seuls le ciel (panache.js) et les fenêtres éteintes le disent.

## À changer ailleurs (world.js · VIEW, lignes exactes)
  roofs: { ...P, tx: 1500, ty: 1200, tz: 5000, d: 6200, az: -160, el: 18, fov: 46, shift: 0 },
  street: { ...P, tx: 450, ty: 60, tz: 1520, d: 1500, az: -137, el: 60, fov: 40, shift: 0 },
  under: { ...P, tx: 330, ty: 260, tz: 1480, d: 680, az: -110, el: -8, fov: 50, shift: 0 },
  door: { ...P, tx: 420, ty: 120, tz: 1700, d: 600, az: -165, el: 8, fov: 40, shift: 0 },
  school: { ...P, tx: 4000, ty: 400, tz: 1200, d: 2814, az: -87, el: -5, fov: 34, shift: 0 },
  order: { ...P, tx: -39000, ty: 800, tz: -24000, d: 17000, az: -122, el: 40, fov: 40, shift: 0 },
  noon: { ...P, tx: 1000, ty: 120, tz: 1100, d: 2500, az: -90, el: 4, fov: 40, shift: 0 },

## Pour docs/catalogue.md
- Rue de Rouen aux rayons X `061/ville.js` — deux rangs de façades (pignons d'ardoise, mansardes, lucarnes, souches,
  colombages), rangs et rues au-delà, îlots jusqu'à une préfecture en U à fronton, école aux fenêtres veille, porte
  pleine qui claque, lanterne et sa flaque, voitures de verre, pigeons pleins qui s'envolent dans le cadre d'une
  pose, fumée qui descend (`murk`), midi (soleil en escalier), passants ; horizon = L06 buildQuartier.
  entrée buildVille() · état shell day pigeons you look leave home crowd school parent murk.
