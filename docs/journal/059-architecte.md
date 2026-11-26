# 059 · Canon à neige — journal de l'architecte

2026-11-26. Contrat du dossier 059 : plan, monde, bouchons, page, repères, plans des décors et des actes. Voix réelle 92,13 s (rien touché dans `audio/`, ni `text` ni `vo`).

## Fait
- Lu : catalogue (extérieurs, kit, effets recopiés), recettes agents / actes / décorateur (« Où il entre », « Ce qu'il reçoit »), règles d'image, faits 059 (§ 4–5, § 10) et contre-vérification (image), le 025 (world, main, journal, haut des actes), les têtes de `052/ligne.js`, `052/habillage.js`, `029/pente.js`, `029/habillage.js`, `027/habillage.js`, `keyFigure` (`blocks.js`). Azimut vérifié dans `stage.js` (caméra en t + d·(sin az·cos el, sin el, cos az·cos el)) et sur planche : az −90 devant la bouche (−x), az 0 flanc +z, az +70 derrière à droite.
- **Réutilisation** : aucun décor du catalogue ne tient la piste de nuit sans le tordre (`052/ligne.js` : sol, pylônes et sièges sous un seul `line`, câble plein ; `029/pente.js` : pente d'avalanche dans son repère ; `027/col.js` : une route). `piste.js` est neuf mais léger ; il recopie des idiomes (ciel du 029, `gridMaterial`, `halo()` / `makeGlow`), la gerbe recopie `makeSpray` (025) et le piège des traînées (029). Sapins, piquets, canons lointains, lumières de station : laissés au décorateur.
- `src/plan.js` (sans import) : piste en pente 9° vers +x, canon à l'origine tirant vers −x à 20°, repère du capot (`AXIS`, `UPV`, `barrelPt`), toutes les pièces (tour, capot, hélice, couronne 24 buses / 3 rampes, 6 nucléateurs sur la moitié basse, 3 vannes, compresseur, sonde, armoire, regard), la gerbe (`plumeAt` courbe du second degré jusqu'à `LAND` à 26 m, `plumeR`, `NEAR`), maquettes (`DROP`, `BEADS`, `PILES`), `SPLASH`, `LAMP`, `SIGN`, `FOG`.
- `src/world.js` : `SET` BENCH / PISTE ; `FIRST` fermé (33 nombres + 8 de lumière) ; `START` −2,5, `DRY` {+2, −2,8}, `FOGGY` {−2, −2,0} ; `POSE0` provisoire (a, de dos) ; `VIEW` (17 poses) ; `BENCHED`, `STAGED` ; `LOOK` { dof 8 aux seuls gros plans (`CLOSE`), air 0, finish 1 }. Le canon se re-parente sur l'établi au même endroit (`benchCut`, origine [0, 0, 0]) ; gerbe et piste cachées sur l'établi.
- Bouchons, API définitive : `model.js` (`buildCanon`), `gerbe.js` (`buildGerbe`), `piste.js` (`buildPiste`) — volumes gris, tout construit.
- `src/main.js` : en-tête = thermomètre (`thermo`, « +2 °C ») + « Humide » (`humid`, une décimale, « — » avant `repos:humide`, veille ≤ −2,5, signal au-dessus) ; la **jauge** `#gauge` (deux aiguilles, échelle −4 → +3, ligne « Démarre · −2,5 ») pilotée par `gauge`. Squelettes `acte1/2/3.js`, `fin.js` qui construisent.
- `index.html` : `data-labels="xl"` ajouté ; étiquettes `chip-refuse`, `chip-oui`, `chip-non`, `chip-samedi`, `chip-eau`, `chip-gorge`, `chip-sec` (invisibles par défaut) ; `#gauge` ; titre barré « Le thermomètre » → « Froid et sec » ; duel « Du canon / Du ciel » ; prochain dossier 060 (fait : 9,3 M de foyers) ; `#cta-field` retiré (inutilisé, il chevauchait tout).
- `episode.json` : 86 repères vérifiés mot à mot (script de la table, scratchpad) ; `sfx` : trois sons qui tombaient sur un mot déplacés dans des souffles (`impact-lourd` de `trigger` → `reponse$+0.03`, `impact-sec` de `verdict` → `toverdict`, `sig-boucle` de `rewind` → `boucle$+0.03`) ; `cover` (éclaté, el 28) ; une ligne de `sources` sur ce que l'image reconstitue.
- `npm run check -- 059` passe (0 erreur, 1 avertissement : le canevas touche le bord haut).

## Planches (19 images lues sur 25)
1. Huit images sur bouchons : conventions justes (la bouche face à az −72, l'établi éclaté, la jauge, le brouillard) ; les candidates « de face » ne voient que les deux premiers mètres de gerbe — elle part au-dessus de la caméra.
2. Huit : (a) de dos 24 % éclairé mais canon coupé à droite ; (b) 19 % ; (c) 2 % ; (d) 6 % ; la jauge illisible à 270 px (valeurs 64 px).
3. Trois : jauge agrandie (valeurs 96 px) lisible ; (a) recadré **34 %** ; `LAMP` déplacé derrière la tête vue de (b).

## Décisions
- **La première image provisoire est de dos** (a) : c'est la seule candidate où la gerbe blanche (le halo) et le canon plein tiennent ensemble dans la bande ; le `voir` du script (la gerbe vers la caméra) est la candidate (b). La planche sur les vrais décors tranche.
- **Pas de chrono de vol** (le `voir` de la scène en demandait un) : la contre-vérification interdit toute durée de gel affichée, un chrono en donnerait une.
- **Pas d'écran partagé** (promesse, chute) : un second canon et une seconde gerbe coûteraient deux fois ; la promesse joue « oui / non » dans le temps sur le même canon, la chute dans le brouillard qui se lève.
- **Pas de thermomètre de tableau de bord** au like : l'en-tête à +2 °C le dit.
- L'herbe se lit par sa forme (brins), pas par une couleur : trois couleurs seulement.
- Acte 2 garde ses 12 phrases dans un fichier (sous le seuil de 14) : quatre agents d'acte à la fois, pas cinq.

## Provisoire (réglé sur bouchons, à recaler par le chef de production après les décors)
- `POSE0` (candidate a) et **toutes les poses de `VIEW`** : `under`, `sign`, `drop`, `splash`, `head`, `wide`, `fogwide` (le canon n'y est pas vu sur bouchon), `cabinet`, `probe`, `piles`, `whole`, `exploded`, `ring`, `nucl`, `valves`, `fan`.
- `LAMP` (déplacé pour (b)), `FOG`, `PILES`, `SIGN` : à recaler si le décor le demande.
- `cover.cam` : l'acte 2 proposera la sienne.

## À changer ailleurs
- `scripts/sd.mjs` (`script`) : une option `--words` (la table mot à mot avec début, fin et souffles) — redemandée (025, 021) ; j'ai repris un script de scratchpad.
- `kit/lib/blocks.js` · `keyFigure` : un signe négatif sort en trait d'union (`toFixed`) ; il faut passer `prefix: "−"` et une valeur positive. Formater le signe dans `fmt` (« − » typographique, « + » optionnel).
- Le monteur-son : l'acte 3 n'a presque aucun souffle de 54,2 à 62,1 s (le seul : 62,08 → 62,27) ; les claquements de vannes et l'hélice qui ralentit doivent s'y caser ou passer sous la voix au niveau de l'habillage.
