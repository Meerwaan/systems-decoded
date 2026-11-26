# 059 Canon à neige — état (chef de production, 26/11)

Consigne : de l'architecte au film rendu. Sortie dim. 29/11 20 h. Voix en place (ne pas toucher `audio/`), « MÊME TON PARTOUT » laissé à l'oreille de Merwan.
Upgrades du 26/11 : `data-labels="xl"`, 3 à 5 `keyFigure`, première image ≥ 25 % éclairé.
Sons du sujet : 5 à fabriquer (165 cr), par la conversation principale. `monteur-son` seulement quand `npm run -s sons -- 059` dit « à fabriquer : 0 ».

## Fait
- 26/11 17:32 UTC : jauge fenêtre 6 %, hebdo 71 % ; chrono `decors` démarré.

- architecte rendu (ae112139a6a4c8c43, 384 k, 29 min, 71 outils) : check passe ; 3 décors neufs (model, gerbe, piste) ; POSE0 provisoire = candidate (a) de dos 34 % ; poses dans `.cache/planches/059/architecte/candidates.json` ; 4 chiffres géants (−2 à 2,7 s, ≈7 g à 40,1 s, −2,5 à 45,8 s, −2,8 à 72,5 s).
- À reporter dans actes-maj : `keyFigure` → valeur positive + `prefix: "−"` (le kit sort un trait d'union). Au monteur-son : presque aucun souffle 54,2 → 62,1 s (vannes, hélice).
- 26/11 18:02 UTC : jauge 13 % / 72 %.

## En vol
- décors (lancés 26/11 ≈ 18:03 UTC) : model.js a974dae07b842c3c4 · gerbe.js a8dbf168876feb389 · piste.js a2223800f7c9ff8eb

## Reste
architecte → décors → habillage → image 0 (planche de 4) → actes-maj → 4 actes → relecture (4 planches de 8) → check → brouillon + qa → retouches → son (si sons faits) → render → qa → cover → phone → posts.mjs
