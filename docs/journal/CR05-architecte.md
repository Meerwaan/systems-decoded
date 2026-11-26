# CR05 · Air Transat 236 — journal de l'architecte (22/11)

Consigne : de la voix (156,0 s, enregistrée) au contrat. Décor de départ : `023/src/avion.js` + `habillage.js` (l'A330 d'Air Transat 236, l'île, la piste), à copier et passer en noir chaud. Leçon du CR03 : le sujet remplit le cadre ; exigence du 15/11 : tout ce que dit la voix est à l'image, tout est étiqueté.

## Ce que j'ai posé
- **Trois décors** (un agent chacun, deux à la fois) : `avion.js` (l'A330 en argile, à l'échelle vraie, copié du 023 : carburant, vanne de crossfeed, nacelle droite qui s'ouvre sur ses deux tuyaux, fissure, jet, éolienne en argile, train, silhouette au hublot) · `cockpit.js` (lieu à part, `SET.POSTE` : le poste en diorama, les deux écrans ECAM dessinés en `CanvasTexture`, le bouton WING X FEED du plafond, le bulletin et la page de procédure sur le sol) · `piste.js` (le monde du 023 — mer, île, piste — + `habillage.js` copié, Toronto, les lignes ambre, la boucle du 360°, les camions, les toboggans). Ordre conseillé : `avion` + `cockpit`, puis `piste`. **Pas de décorateur** : `habillage.js` est à `piste.js`. `model.js` du modèle supprimé (inutile).
- **Deux lieux** : `CIEL` (l'avion à l'origine ; `site` 0 = le studio, la maquette sur le sol chaud — principe, changement de moteur, depuis : c'est là qu'il y a halo et grille — ; 1 Toronto ; 2 l'Atlantique) et `POSTE`. Le monde bouge autour de l'avion par `placeOf(S)` (loi du 023 + le 360° : rotation et décalage du monde, formule dans `world.js`, vérifiée à la main).
- **`FIRST`** (fermée, 50 nombres) : `set site fx fy fz fs · alt ahead pitch bank orbit dawn · engL engR · fuelL fuelR xfeed pumpsR wingcut bodycut · cowl rub crack leak · gear tires rat cabin look · glide route runway trucks slides · ecam fob adv caution bulletin cross page · culprit fault ok depuis · jauge jmode moteur fuite ecart`. Aucun nom de propriété GSAP. `fuelL/R` et `fob` en tonnes (plan.js `FUEL` : les totaux du rapport ; la répartition gauche/droite est illustrative et ne s'écrit jamais).
- **La jauge de la page** `#jauge` (comme les instruments du CR04) : t/h (« 2,5 » un moteur, la fuite jusqu'à 13 avec cinq crans et la note « vers 05:30 » — contre-vérif § 4) puis l'écart (« 3,5 t », alerte). Six étiquettes chiffrées, placées dès les squelettes.
- **L'en-tête** (`main.js`) : heure UTC avec « UTC » écrit à côté (`#hud-utc`), sauts dans les souffles (t−0,24 ; trois sauts au milieu d'un beat : `mayday` 81,26, `puis6` 82,56, `quarante` 101,66, repères ajoutés et vérifiés sur la table), « 2002 » à `todepuis` (SB A330-28-3080) ; T− jusqu'à 06:45. `sfx` : les clacs de l'horloge recalés de t−0,08 (sur le mot) à t−0,24 (dans le souffle), plus trois clacs pour les sauts du milieu.
- `episode.json` : trois repères (`mayday`, `puis6`, `quarante`), `cover.cam` = la candidate (a), la ligne « Image : » des `sources` précisée (maquettes d'argile, poste et documents sans texte réel, seul le FOB chiffré, répartition illustrative, toboggans et camions placés pour l'image).
- Six actes : `acte1` (0 → 29,82), `acte2` (→ 59,90), `acte2b` (→ 88,70), `acte2c` (→ 107,84), `acte3` (→ 129,91), `fin` (→ 156) ; 9 à 13 phrases chacun. Vagues de deux.

## Vérifié sur bouchons (3 planches, `.cache/planches/CR05/architecte/bouchons1-3.jpg`)
- Convention d'azimut : az −47 voit le flanc gauche par l'avant (le nez à gauche-bas), az −75 el 52 voit la maquette d'au-dessus nez vers le bas du cadre, az 90 est derrière. Juste.
- L'en-tête : « 06:26 UTC », T−19 min 00 s, T−5 h 53 min, « 02 LE DÉFAUT » au t7 ; la jauge s'écrit dans la zone haute.
- **Appris** : dans un cadre vertical, l'avion entier ne remplit le cadre que **vu d'au-dessus** (el 30 à 60 : envergure en largeur, fuselage dans la hauteur, la mer et les nuages derrière) ; vu d'en dessous il devient une diagonale fine dans le noir — c'est la faute du CR03. D'où : plans d'ensemble d'au-dessus, contre-plongée réservée à la nacelle (accroche). Écrit dans les deux docs.
- `npm run check -- CR05` : passe (0 erreur ; un avertissement « canvas au bord », bouchons).

## Provisoire — à recaler par le chef sur les journaux des décors
- **Toutes les poses de `VIEW`** (réglées sur volumes gris), `POSE0` (= `VIEW.hook`, candidate a), `cover.cam` (= a). Les plus douteuses : `hublot` (la nacelle mange le hublot), `tuyaux` (échelle vraie, d 110), `ecran`/`memo`/`plafond`/`docs` (dépendent du dessin du poste), `tour` (l'île doit lire derrière l'avion).
- `SIZE` 400 et `far` 200 000 : non éprouvés sur les vrais décors (le ciel du 023 avait un dôme de 85 000).
- Le brouillard (`world.js`, ciel : la formule du 023 ; poste : 0,0006) et le rayon du halo (900 dans le studio, 18 au poste).

## À changer ailleurs
- `kit/lib/reconstitution.js` `crHud` : une option `zone` (« UTC ») ou un suffixe à l'horloge éviterait le `#hud-utc` posé à la main dans la page (calé à `calc(50% + 166px)` pour 5 caractères ; « 2002 » a 4 caractères, d'où son extinction).
- `scripts/look.mjs` : accepter `"pose": "VIEW.nom"` (lu dans `world.js`) éviterait de recopier les poses en chiffres dans les `essais.json`.
- J'ai écrit `index.html` avec l'outil d'écriture (il s'est ouvert dans le panneau) au lieu d'un script : à éviter la prochaine fois.

## Images lues : 3 · appels d'outils : ≈ 50
