# 068 ravitaillement — état du chef de production

Consigne (07/12) : de l'architecte au film rendu, pas de `coupe`. Voix fixée (91,8 s), aucun crédit. `abo` = vidéo produit TikTok Shop (booster générique, suivre `voir`). Barre 064 : jusqu'à 3 passes de décor. « ≈ 600 kg/min » = tuyau qui verse, jamais débit de la nacelle (1 300 max). metrics/iterations.md : note TikTok Shop sous la ligne 067-069. Sortie 20 h.

## Journal
- 19:25 départ, jauge 58 % / hebdo 35 % (remise à zéro 22 h Paris). Chrono `decors` lancé. hookTitle déjà là (« Ravitaillement / le panier *fuit* ») : pas d'agent accroche.
- 19:26 vague 1 : architecte lancé.
- 19:53 vague 2 : décors model/phenix/rafale/ciel (ids ac850ab7, ad85378e, a391fa02, a731ae8a), rendus 20:10 ; « À changer ailleurs » appliqués (rim chaud dans apply, poses tail/next/pod/principle/linked/under/wing, plan boom/axis/probeRoot). Non appliqué : `--words` dans scripts/sd.mjs (hors mandat).
- 20:15 planches image0 a→d (.cache/planches/068/) : retenue provisoire C3 « Rafale de dos » `{tx:600,ty:-20,tz:0,d:2900,az:100,el:4,fov:40,shift:-40}` 64 % ; B5 (nez + panier en contre-jour) 26 %. Défauts vs 064 : horizon à arête dure / bande sombre (B4, chase, linked), mer de nuages en « taches » au ras, traînées en rubans blancs devant le panier en gros plan, chase sombre.
- 20:17 jauge 78 %. Vague 3 : retoucheur ciel.js (passe 2) + décorateur.
- 20:30 vague 3 rendue : retoucheur ciel (a67532ec, 110 k) — horizon continu chaud, mer de nuages en volume, traînées ≥ 6 m ; décorateur (aa4f121b, 182 k) — une traînée lointaine (VIEW.phenix seul), pas de second Rafale. Planche passe2.jpg : au niveau du 064 sur lieu/lumière/héros.
- **POSE0 collé** : Rafale de dos `{tx:600,ty:-20,tz:0,d:2900,az:100,el:4,fov:40,shift:-100}` (68 % éclairé, dérive sous le titre-choc). `docs/068-actes-maj.md` écrit. Note TikTok Shop ajoutée sous la ligne 067-069 de metrics/iterations.md.
- 20:31 jauge 85 % / hebdo 38 % → **EN FILE, reprise à 22:00** (remise à zéro). Chrono arrêté.

## Reste (dans l'ordre)
1. `npm run chrono -- 068 actes` ; get_usage ; vague : `acte` × 4 (acte1, acte2, acte3, fin) — consigne : « Dossier 068, fichier src/acteN.js. Lire docs/068-actes-maj.md. Point 7 du 064 (climax). » ; fin.js : suivre le `voir` de `abo` (câble rouge, pince, booster générique sans marque, panneau « S'abonner pour l'ouvrir » + chevrons), boucle sur POSE0.
2. Appliquer leurs « À changer ailleurs » ; `monteur-son` (riser tozero-2 → tozero à −22 dB sous la voix, cf. architecte ; rien d'agressif, ✗ oreille bloque).
3. Relecture 4 planches de 8 à 270 px à côté de docs/standard/064-planche*.jpg ; check ; render --draft ; qa --file.
4. UN retoucheur pour tout le film, y compris `model.js` : les filets `air` font de gros rubans blancs devant le panier en gros plan (diag : .cache/planches/068/ciel2/diag.jpg).
5. render, qa, cover (revérifier cover.state sur le vrai panier), phone, node scripts/posts.mjs, catalogue-notes (fiches 068 phenix/rafale/ciel/habillage, textes dans les messages des décors → journaux 068-*.md).
Écarts au 064 encore ouverts : VIEW.chase sombre ; VIEW.wing sur ciel vide ; Rafale gris-bleu qui tire au rosé en mood 1 ; tuyau sec 2 px en plan large.
