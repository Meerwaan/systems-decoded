# 077 · Le chargeur qui siffle — journal de l'architecte (15/12/2026)

## Ce que j'ai posé
- **Un lieu, pas d'établi** : une chambre la nuit (lampe de chevet basse, bandes du lampadaire par le volet, lit bas, dormeur peint), l'autopsie dans la chambre reculée (`room` 0,3) — l'idiome du 075.
- **Deux décors** : `chambre.js` (neuf : chambre pleine, table de nuit, lampe, téléphone et son écran, lit et dormeur, la main peinte ; **la prise du 075 importée telle quelle**, sa fiche et son cordon d'aspirateur cachés) et `chargeur.js` (neuf : le système, plein, coque X, éclaté sur +z, courant, découpage, anneaux, chaleur, câble USB-C).
- **Le même repère que le 075** (prise A à l'origine, axe y 20, mur z 0) : `buildPrise()` tombe à sa place sans transformation. Azimut vérifié sur bouchons : az −42, la prise B est à droite du chargeur (`p1.jpg`, `p2.jpg`).
- **Lit bas** (matelas 48, couette qui retombe à ≈ 50 au bord) : c'est ce qui laisse voir la tête endormie depuis la plinthe (calcul d'angle : avec un lit à 55–68, la tête était cachée par le bord).
- `FIRST` : `room lamp street wake charge screen reach touch` · `pull explode see flow chop gate burst ring whine buzz heart hot smoke cable unplug` · `ear cad gaps` · `fx fy fz fs mood gel` (+ `set`).
- **`ring`** est l'horloge des paquets (un anneau par paquet, `packetOf` dans plan.js) : tout ce qui bat au rythme du sifflement la lit, jamais `time` — ce qui permet « Un paquet. Une pause. Un paquet. » mot pour mot (`gate` battu à la main en acte 3).
- **L'oreille** (`#ear`, zone haute) dessinée par `main.js` : la bande « TON OREILLE » nette à 20 000, « MUET » au-delà ; `cad` fait passer le son de l'onde serrée (muette) aux paquets dans la bande ; `gaps` allume les pauses.
- En-tête : « T−37 s » en secondes réelles jusqu'à « Pleine » sur « Zéro » 36,92, puis « Seul » ; « Batterie » lit `charge` (98 → 99 → 100).
- Trois chiffres géants : 20 000 (principe), 0 (zéro), 0,1 watt (zéro).
- `index.html` : étiquettes (Économie, Redressé, Transistor, Transformateur, Contrôleur, Bobines, Noyau, Normal, Débranche), titre barré (« Il siffle parce qu'il » FORCE → FAIT DES PAUSES), duel (« Seul dans la prise, le tien… » Siffle / Rien), prochain dossier 078. `#cta-field` retiré (le film ne tape pas de réponse) ; `#net` gardé : **`likeCall` en a besoin** (la page plantait sans lui).
- `episode.json` : `cues` refaits (`tobench` → `toopen` 15,96 ; `explode` sur « ouvre » 17,32, règle du 08/12) ; `sfx` déplacés dans les souffles (`impact-lourd` sur `repos$+0.04` et `reponse$+0.04` au lieu de « Zéro » et « vibre », `impact-sec` sur `chute$+0.05` au lieu de « pas », `sig-boucle` sur `boucle$+0.02` au lieu de « dors », `riser` sur `fx`) ; `cover.cam` = `POSE0` avec `shift` −430 ; quatre `sources` de reconstitution (modèle générique, schémas, vibration exagérée, compte à rebours du récit, éclaté).
- Actes : `acte1` (0 → 15,96), `acte2` (→ 27,49), **`acte2b` ajouté** (→ 36,80), `acte3` (→ 50,49), `fin`. Bouchons minimaux qui construisent ; `model.js` du modèle supprimé.

## Poses provisoires (réglées sur bouchons, à recaler sur les vrais décors)
Toutes celles de `VIEW` et `POSE0`. Les plus fragiles : **`POSE0`/A** (la tête endormie doit se voir au-dessus de la couette — dépend du drapé), **B lampe** (l'abat-jour doit entrer sous l'en-tête), **`pillow`** (la caméra au-dessus de l'oreiller, la tête en amorce : dépend de la taille de la tête), **`xray`** (la table peut cacher le téléphone), **`wide`** (le lit doit entrer), **`exploded`** (dépend des décalages d'`EXPLODE`, que le décor du chargeur peut régler). Pas de `HAND` : la main est un état (`reach`, `touch`) qui suit `chargerAt(pull)`.

## Images lues : 2 (p1, p2), 8 vues chacune.

## Ce qui reste ouvert
- La voix dure 76 s (cible 60–65) et `npm run script` signale 21,8 s après la chute : non retouchable ici (voix faite).
- « On l'ouvre » traîne (consigne du chef : Merwan tranche à la cabine).
- Contraste : la barre des actes à 71,8 s sur bouchon clair (3,96:1, avertissement) — à revoir sur le vrai décor.

## À changer ailleurs
- `075/src/prise.js` : une option `plug: "none"` (prévue par son auteur, `void plugKind`) éviterait de cacher la fiche et le cordon de l'extérieur (repérage du cordon par sa couleur : fragile). À faire par le chef de production, pas ici.
- `kit/template/index.html` : `likeCall` plante sans `#net` — le dire dans le commentaire du modèle (ou faire tolérer son absence par `likeCall`).
- Catalogue : la chambre pleine de nuit (`077/chambre.js`) et la prise du 075 sont à y entrer une fois rendus.
