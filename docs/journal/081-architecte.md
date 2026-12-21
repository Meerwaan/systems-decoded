# 081 · Radar tourelle — journal de l'architecte (21/12/2026)

## Fait
- `src/plan.js`, `src/world.js`, `src/main.js`, `src/vue.js` (écran partagé, fini), quatre décors bouchons à l'API définitive (`tourelle`, `voie`, `voitures`, `interieurs`), cinq actes squelettes (coupes et poses). `model.js` du modèle supprimé. `index.html` : étiquettes, titre barré, duel, prochain dossier ; `#film` et `#cta-field` retirés.
- `episode.json` : `cues`, `cover`, une ligne de `sources`. Ni `text`, ni `vo`, ni `hold`, ni prise.
- Repères : `tobench` `ouvre:on-0.14` → `ouvre-0.2` (13,26) ; `tozero` −0,12 → −0,21 (36,66) ; `toloop` −0,12 → −0,2 (61,31) : les trois tombaient sur ou contre un mot. `explode` inchangé (14,24).

## Décisions
- **Pas d'établi** : la tourelle s'ouvre en haut de son mât, au crépuscule, vue du côté route : deux faces dorées, champ sombre derrière. Le `voir` demandait la route et ses phares flous derrière : de ce côté-là on ne verrait que la porte (essayé, `show` de p1 et p2, terne) ; les phares passent dessous.
- **Le 080 donne le lieu et la tourelle fermée, le 067 les voitures** : planches déjà proches du 064 sur bouchons.
- **L'écran partagé** : un seul cadre, une seule voiture coupée en deux par le trait. `vue.js` redessine la scène en infrarouge après l'obturateur, sans flou de mouvement : c'est une photo.
- **Le flash** : fausse couleur en signal (`burst`, `ir`) pendant « Flash infrarouge » seulement ; la vue caméra est grise.
- **`voir` adaptés** : le like montre ta voiture qui ralentit derrière la sienne ; la main sur l'enveloppe est exclue ; l'accroche se passe à T+1,2 s (voir la réserve sur la première image, `docs/081-actes.md`).
- Trois chiffres géants : 25, 90, + 4 000.

## Provisoire (réglé sur bouchons), à recaler
- `POSE0` et toutes les poses de `VIEW` ; surtout `antenna` (refaite après p5 : la façade ouverte cachait la moitié du cadre ; à revoir), `optics`, `brain`, `exploded`, `desk`, `table`, `tree`, `profile` (la voiture y est trop à droite).
- `EXPLODE`, `ORGANS` ; `spot.intensity` 1,6 de `voie.infrared` ; `CLOCK` (main.js) ; `cover.cam` (vue avec `look`, jamais exportée).
- La grille `sfx` est celle du modèle : le `monteur-son` la refait après les actes. Ses `impact-lourd` à `tozero` et `trigger` touchent un mot.

## Les sons du sujet (`kit/sons/`, tous présents)
| Son | Durée | Plan |
| --- | --- | --- |
| `081-deux-voitures` | 3,85 s, −12,6 LUFS (fort : bus `fx`, bas) | 0 → 0,24 puis souffle 3,98 → 4,16 ; passage devant la caméra à 36,54 → 36,74 et 37,16 → 37,34 ; boucle 62,98 → 63,7 |
| `081-clignotant` | 2 s, −28 LUFS | acte 1, `blink`, dans les souffles 8,33 → 8,44 et 9,86 → 10,08 |
| `081-obturateur` | 0,31 s | acte 3, juste après « si », 45,08 → 45,24 (le souffle fait 0,16 s) ; pas sur `trigger`, qui est dans un mot |
| `081-enveloppe` | 2 s | fin, l'enveloppe se pose : 51,64 → 51,80 et 52,54 → 52,70 ; l'ouverture tomberait sous la voix |

Souffles mesurés sur `audio/voix.wav` (seuil −42 dB) : 1,08–1,32 · 1,98–2,20 · 3,98–4,16 · 4,88–5,06 · 6,54–6,70 · 7,20–7,46 · 8,08–8,44 · 9,86–10,08 · 11,56–11,70 · 12,72–13,34 · 14,04–14,22 · 14,76–15,38 · 16,72–16,90 · 18,32–18,52 · 20,12–20,38 · 21,78–22,14 · 25,74–25,90 · 30,22–30,40 · 33,34–33,54 · 35,20–35,40 · 35,92–36,10 · 36,54–36,74 · 38,24–38,44 · 39,48–39,64 · 40,42–40,74 · 41,80–42,00 · 42,88–43,04 · 43,90–44,06 · 45,08–45,24 · 46,70–47,04 · 48,54–48,70 · 49,60–50,02 · 51,64–51,80 · 52,54–52,70 · 55,18–55,52 · 57,36–57,56 · 61,10–61,40 · 62,98–63,7.

## Planches
`.cache/planches/081/architecte/` : p1 (14, conventions), p2 (17, cadres), p3 (12, candidates), p4 (7, première et dernière image, corrections), p5 (4 : antenne, optique, couverture, plongée) ; 54 vignettes en cinq planches, au-dessus des 25 prévues. Lus en plus : la planche du 064 et `p6` du 080.

## À changer ailleurs
- `docs/catalogue.md` : quatre décors et `vue.js` à ficher (`npm run catalogue`) ; `080/route.js` et `067/voiture.js` à marquer « repris par 081 ».
- `kit/template/episode.json` : `tobench` `ouvre:on-0.14` coupe entre « Alors… » et « on » (déjà signalé au 080).
- `look` : une `pose` tenue ne reçoit pas le `ride` du film (contourné en poses absolues).
- `npm run camera -- 081` sur les squelettes : ✗ 11 %, plage fixe 15,5 → 22,1 (l'éclaté du squelette, un seul mouvement lent) ; le plan des actes y met trois coupes.
