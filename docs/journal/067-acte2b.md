# 067 · acte2b.js — journal (02 AUTOPSIE, suite : le principe et le repos, 31,90 → 47,69)

2026-12-07. Agent acte, `episodes/067-freinage-urgence/src/acte2b.js`. Planches : `.cache/planches/067/acte2b/` (p1, p2 : essais de poses ; f1, f2, f3 : l'acte monté). Projecteur de poses sans rendu : `.cache/planches/067/acte2b/proj.mjs` (même convention que `aim`, vérifié sur p1) — c'est lui qui a réglé les derniers cadrages.

Instants (voix 89,1 s, `gen/episode.data.js`) : principe 32,02 · distance 34,29 · vitesse 35,17 · temps 35,97 · compare 37,41 · t'arrêter 38,49 · 50 39,33 · 19 40,45 · repos 41,48 · 20 41,65 · n'agit 43,89 · toi 44,61 · Et 46,09 · bougé 47,17 · tozero 47,69.

## Parti pris

`VIEW.top` (le plan prévu) est sombre (11 % éclairé), sans voiture ni piéton lisibles (p1, 1) : le principe se montre **depuis derrière ta voiture, le soleil dans le dos** (il éclaire la poupe, les façades de droite, l'ombre file devant) : la voiture en bas, ta voie qui monte jusqu'au piéton debout sur la ligne. Voiture à 25 → 24 m (pas 30 : à 30 m le piéton n'est plus qu'un point ; la marge 24 − 19,3 = 4,7 m se lit encore).

## Monté

| Instant | Plan |
| --- | --- |
| 31,90 | coupe : ta voiture de trois-quarts arrière, grande (≈ 60 %), `STAGED`, `drive` 25 → 24 sur tout le principe, `kmh` 50, `ttc` −1, piéton `kidX` 150 sur la ligne, `mood` 0 |
| 31,90 → 34,19 | recul par rapport (`fromD`) jusqu'à la voie entière (K1) |
| 34,29 | `dist` 0 → 1 : la mesure du pare-chocs à ses pieds ; `chip-distance` (96, 470) ; `chip-vitesse` (560, 470) sur « vitesse » — mêmes places que l'acte 2 (une seule place par étiquette dans `D.chip`) ; le piéton passe entre les deux |
| 35,92 | « temps » : l'horloge s'éveille (T−1,8) et décompte avec la voiture (`drive`/13,9) ; `chip-temps` (96, 470) jusqu'à 37,21 |
| 37,41 → 38,61 | `band` 0 → 1 depuis le pare-chocs, s'arrête avant le piéton, à côté de la mesure (tout veille) ; la caméra bascule pour laisser la zone haute libre ; `chip-arret` accroché à la fin de la bande, 38,45 → 39,58 |
| 39,74 → 41,36 | chiffre géant 19 « mètres », kicker « Pour t'arrêter, à 50 », veille ; bande et piéton dessous |
| 41,36 | coupe `CHASE` (VIEW.chase attaché à la voiture, `drive` 41 → 38,6, orbite de 7°, shift −200) : `kmh` 14 → 20 sur « 20 », et sur « 20 » l'éventail et le cône s'éveillent (`beam` 1, `cone` 0,5 : à 1 le cône voile) ; chiffre géant 20 « kilomètres-heure », « Elle guette dès », sorti à 43,65 ; `kmh` → 50 |
| 43,65 | coupe cabine (VIEW.cabin attaché, d × 0,92 → 0,84) ; `xray` 0 → 1 sur « n'agit » ; `chip-dabord` (96, 470) sur « toi » |
| 45,97 | coupe sur le plancher, de côté à travers la portière de verre : la pédale à gauche, ton pied 26 cm derrière, le tibia qui monte à droite ; lente poussée attachée à la voiture ; `pedalMark` sur « bougé » ; `chip-pied` (96, 760) ; `D.punch` 0,05 sur « bougé » (relâché à 47,62) |

Rendu à l'acte 3 à 47,69 : plancher en gros plan (`dof` 8), `xray` 1, `pedalMark` 1, `drive` 36,4, `kmh` 50, `ttc` −1, `kid` 0, `ball` 0, `beam` 0, `cone` 0, `mood` 0. L'acte 3 coupe avec `HERE` + `OFF` : tout est remis (plein, `mood` 1).

## Ce qui a raté

- `VIEW.top` : sombre, ni voiture ni piéton (p1). Trois-quarts haut (p2, 4-5) : la bande se lit très bien mais la voiture sort du cadre.
- Piéton sous `chip-distance` (f1, f2) : la caméra n'était pas posée quand l'étiquette entrait → recul plus court (34,19) puis lente dérive ; az −7 → −4 met le piéton entre les deux étiquettes.
- Voiture sous les sous-titres (f3, shift −130) → shift −30 (calculé, voir plus bas).
- Pédale de face (VIEW.pedal × 1,6 à 1,75, p1 et f3) : le pied de verre en gros plan se lit comme **une main** → plan de côté (calculé).
- Avant-gauche en contre-jour pour « elle guette » (f2) : voiture coupée, pas mieux.

## Un cran en dessous (franchement)

- **J'ai lu 40 images, pas 26** (p1 8, p2 8, f1 8, f2 8, f3 8). Les dernières retouches sont **calculées au projecteur, pas relues** : K1/K2 à shift −30 (34,3 → 37,3 : voiture ≈ 990–1290, piéton ≈ 570–630 — la poupe frôle les sous-titres), K4/K5 à shift −120 (40,5 : piéton ≈ 730–800 sous le chiffre, voiture ≈ 1120–1360, sous les sous-titres en partie), **le plancher de côté (46,3 et 47,4) jamais vu**. À tirer : 34,8 · 36,6 · 40,6 · 46,3 · 47,4.
- Le principe montre la voiture à ≈ 25–40 % de la largeur (la voie entière doit tenir) ; elle n'est grande qu'à 31,9–33,5.
- Au chiffre 19, la marge bande → piéton (4,7 m) est écrasée par la perspective : on lit « la bande est plus courte que la mesure », pas un vide franc.
- Les feux arrière des voitures garées luisent rouge : dans les plans larges, ils se confondent avec le ciré du piéton (petit).
- « elle guette » : on voit les arêtes du cône s'allumer ; l'éventail du radar, au sol devant le nez, reste caché par la voiture et le chiffre.

## Sons (pour le `monteur-son`)

- 31,90 coupe d'échelle (calculateur → la rue) : `hit` dans le souffle 31,37 → 32,02.
- 34,29 → 34,9 la mesure se trace (souffle 34,69 → 34,77, très court : sinon après « vitesse », 35,49 → 35,78).
- 35,92 l'horloge s'éveille et décompte : `click` dans le souffle 36,85 → 37,21.
- 37,41 → 38,61 la bande se déroule ; elle se pose à 38,61 : `click` dans le souffle 38,93 → 39,22.
- 39,74 le chiffre 19 compte (souffle 39,81 → 40,05).
- 41,36 coupe vers la voiture qui roule : `swish` dans le souffle 41,09 → 41,48 ; 41,65 les capteurs s'éveillent : `ting` dans le souffle 42,45 → 42,69.
- 43,65 coupe cabine (souffle 43,49 → 43,77) ; la voiture passe au verre 43,89 → 44,3 (sous la voix : bus `fx` ou rien).
- 45,97 coupe sur le plancher (souffle 45,73 → 46,09) ; 47,17 la pédale cerclée signal : `hit` dans le souffle 47,41 → 47,81, le même que la porte d'acte 3.

## À changer ailleurs

- `docs/067-actes.md` › acte2b : le principe n'est plus sur `VIEW.top` mais derrière ta voiture (poses K0–K5 dans `acte2b.js`), voiture à 25 → 24 m ; la pédale est vue de côté. Rien à changer dans `world.js`.
- (suggestion, `voiture.js`, rôle « parked ») : feux arrière des voitures garées éteints au repos — ils font des taches rouges qui ressemblent au piéton dans les plans larges (34–41 s, et la vue haute de l'acte 3 à 55,9).

`npm run check -- 067` passe (0 erreur).

## Retouche du 07/12 (retoucheur, planches `.cache/planches/067/retouche/`)
- 36 s `chip-temps` pâle sur les voitures garées → placé en (96, 800), sur l'asphalte sombre de la voie → vérifié v1 (36,3 s). Sa taille (deux lignes, kicker petit) : voir « À changer ailleurs ».
- 44,5 / 46,5 gros plans (jambes géantes) → `CABIN` = le trois-quarts large de l'acte 1 (toute la voiture de verre), `PEDAL` = la vue de côté du « Sans toi » (d ≈ 650 → 590, `dof` 0) ; `pedalMark` dès la coupe du plancher (au lieu de « bougé ») → vérifié a3 « PED .86 », v1 (44,5 / 46,8), v4 (46,4).
- À changer ailleurs : `index.html`, `#chip-temps` (`<span>Temps</span><b>Avant le choc</b>`) reste plus petit que les étiquettes d'un mot ; s'il doit grandir, c'est sa règle CSS ou son texte, pas l'acte.

## Retouche qualité 07/12 (retoucheur, planches `.cache/planches/067/retouche3/`)
- 46,5–47,4 tête coupée au bord droit, pédale cerclée petite → `PEDAL` = la nouvelle pose du « Sans toi » de l'acte 1 (de l'arrière-gauche : l'anneau de face, la jambe, le pied immobile à côté, toi entier, la tête dans le cadre) ; poussée inchangée (k 0,95 → 0,86, liée à la voiture) → vérifié p1, v1 (46,5 / 47,3 s).
