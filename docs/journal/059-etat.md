# 059 Canon à neige — état (chef de production, 26/11)

Consigne : de l'architecte au film rendu. Sortie dim. 29/11 20 h. Voix en place (ne pas toucher `audio/`), « MÊME TON PARTOUT » laissé à l'oreille de Merwan.
Upgrades du 26/11 : `data-labels="xl"`, 3 à 5 `keyFigure`, première image ≥ 25 % éclairé.
Sons du sujet : 5 à fabriquer (165 cr), par la conversation principale. `monteur-son` seulement quand `npm run -s sons -- 059` dit « à fabriquer : 0 ».

## Fait
- 26/11 17:32 UTC : jauge fenêtre 6 %, hebdo 71 % ; chrono `decors` démarré.

- architecte rendu (ae112139a6a4c8c43, 384 k, 29 min, 71 outils) : check passe ; 3 décors neufs (model, gerbe, piste) ; POSE0 provisoire = candidate (a) de dos 34 % ; poses dans `.cache/planches/059/architecte/candidates.json` ; 4 chiffres géants (−2 à 2,7 s, ≈7 g à 40,1 s, −2,5 à 45,8 s, −2,8 à 72,5 s).
- À reporter dans actes-maj : `keyFigure` → valeur positive + `prefix: "−"` (le kit sort un trait d'union). Au monteur-son : presque aucun souffle 54,2 → 62,1 s (vannes, hélice).
- 26/11 18:02 UTC : jauge 13 % / 72 %.

- décors rendus : piste a2223800f7c9ff8eb (317 k, 23 min, 32 images) · gerbe a8dbf168876feb389 (337 k, 26 min) · model a974dae07b842c3c4 (374 k, 33 min, 30 images). « À changer ailleurs » appliqués (LAMP/LAMP2 dans plan.js, VIEW drop/piles/exploded/valves/nucl, commentaire fog) ; check passe.
- Image 0 : planche `.cache/planches/059/image0.jpg` → POSE0 = a2 (side 80), 67 % éclairé (a 72 %, b 38 %, d2 44 %). `docs/059-actes-maj.md` écrit.
- Non traité : la dalle recouverte de 11 cm côté amont (à revoir en relecture si visible).
- 26/11 18:36 UTC : jauge 34 % / 75 %.

- décorateur rendu a018a9606e9ec6eaf (277 k, 17 min, 24 images) : sapins + jalons câblés dans piste.js, rien ailleurs ; image 0 inchangée (68 %).
- 26/11 18:55 UTC : jauge 45 % / 76 % ; chrono `actes`.

## En vol
- actes (lancés ≈ 18:56 UTC) : acte1 a52d750ca75632d9b · acte2 a7e1372396190d394 · acte3 a2de3daa62462b25a · fin ab8bfd8469a0e700e

## Reste
architecte → décors → habillage → image 0 (planche de 4) → actes-maj → 4 actes → relecture (4 planches de 8) → check → brouillon + qa → retouches → son (si sons faits) → render → qa → cover → phone → posts.mjs

## 26/11 ≈ 19:25 UTC — actes rendus, intégrés, relecture
- actes : acte1 a52d750ca75632d9b (332 k) · acte2 a7e1372396190d394 (321 k) · acte3 a2de3daa62462b25a (348 k) · fin ab8bfd8469a0e700e (274 k). Intégré : VIEW.head = pose de fin de l'acte 1 (d 770, el −10, shift −20, side −40) ; `data-layout-allow-overlap` sur la jauge (index.html) ; check passe (75/75).
- Non appliqué (interdit, pour la conversation principale) : `kit/brand.css` `[data-labels="xl"] .co__t` en XL (acte2 le contourne par `name()`).
- Relecture (`.cache/planches/059/rel1-4.jpg`) — à retoucher : acte1 11,1–13,4 (gerbe hors champ, tour coupée), 17,2–18,3 (goutte illisible, morceau de canon en haut), 3,5–4,7 (canon 25 %) ; acte2 32,5 (hélice = disque flou illisible), 29 (nucléateurs ≈ buses) ; acte3 57,3–59 (aucune pluie visible, herbe noire), 48,4–54 (halo LAMP2 éblouit la règle de la jauge). Fin : bon.
- Suite : brouillon + qa, puis UNE vague de retoucheurs (acte1, acte2, acte3).
- 26/11 19:25 UTC brouillon `renders/059-canon-a-neige-draft.mp4` (92,14 s) · qa : voix calée (écart 0 ms), −14,05 LUFS, ✗ 4 images parasites 61,57–61,70 s (acte3), heurté 25,5 / 19,7 / 7,9 / 33,3 / 44,2 / 47,0 ; première seconde éclairée 68 % ; aucun son sur un mot.
- Sons du sujet : « à fabriquer : 0 » (faits par la conversation principale).
- 26/11 19:26 UTC jauge 74 % / 80 % → vague de 3 retoucheurs seulement : acte1 a81889b2b3c5302bb · acte2 a8dcb7d77156de8e8 · acte3 a8946be7855af8877. Monteur-son APRÈS la remise à zéro (21:00 UTC), sur l'image retouchée.
- Contexte du chef ≈ 237 k (dont ≈ 72 k d'outils/système) : rester sobre.
- Retouches rendues (≈ 19:45 UTC) : acte1 a81889b2b3c5302bb (246 k ; coupes neuves 13,24 / 17,12 / 18,27 / 19,84 ; la goutte s'écrase à 18,30 ; heurté résiduel 7 s et 13 s) · acte2 a8dcb7d77156de8e8 (220 k ; coupe neuve 23,36 ; tuyaux des vannes en partie) · acte3 a8946be7855af8877 (223 k ; parasites 61,6 corrigés ; flood 0,35 sous la jauge). Second brouillon + qa en cours.
- Pour le monteur-son : la remontée 18,9 → 21,1 de l'acte 1 n'existe plus ; caler sur les coupes ci-dessus.
- 26/11 ≈ 19:44 UTC second brouillon · qa : ✓ aucune image parasite, voix calée, heurté max 18,6 à 7,9 s (moyenne 5,36). Planche des plans retouchés `.cache/planches/059/rel5.jpg` : bons (13,6 « Ta station » : panneau petit, accepté).
- Jauge 86 % / 82 % → EN FILE. Réveil programmé à la remise à zéro (21:00 UTC).

- Couverture faite : `renders/059-canon-a-neige-couverture.png` (cover.cam d 1450 → 1650, shift −430 → −520 : le capot touchait le titre). Réveil CronCreate 22830297 à 22:03 heure locale (21:03 UTC).

## À LA REPRISE (lire ceci)
1. `get_usage` ; puis lancer `monteur-son` : « Dossier 059. Sons du sujet faits (banque 059-*). Coupes de l'acte 1 retouchées : 13,24 / 17,12 / 18,27 (goutte écrasée 18,30) / 19,84 ; acte 2 coupe 23,36 ; vannes 59,93 / 60,12 / 60,30, hélice qui ralentit dès 60,36 ; peu de souffles 54,2 → 62,1. »
2. Appliquer ses « À changer ailleurs », `check`, puis `render` (final), `qa`, `phone`, `node scripts/posts.mjs`, chrono `rendu`, jauge, rapport final.
- 26/11 21:04 UTC reprise : jauge 2 % / 84 % ; monteur-son lancé a61f66b8f800af383.
- monteur-son rendu a61f66b8f800af383 (270 k, 13 min) : 17 sons ponctuels, bed refait ; 059-vannes-ferment RATÉ (souffle plat) remplacé par 069-electrovanne ; réserve 059-helice-demarre + 059-goutte-gele ajoutée à sons (reserve: true), non fabriquée. Rendu final + qa en cours.

## 26/11 ≈ 21:25 UTC — FINI
- `renders/059-canon-a-neige.mp4` (92,14 s) · qa : ✓ aucune image parasite, ✓ voix calée (corrélation min 0,978), −14,05 LUFS, crête vraie −1,68 dBTP ; première seconde éclairée 68 % ; aucun son sur un mot.
- `renders/059-canon-a-neige-couverture.png`, `renders/059-canon-a-neige-iphone.mp4`, textes (`node scripts/posts.mjs` : titre 87 car., légende IG 405 car.). Brouillon retiré de renders/.
- Reste à Merwan : écoute en cabine (accroche + 3 CTA ; voix notée « MÊME TON PARTOUT »), publication dim. 29/11 20 h.
- Pour la conversation principale : 059-vannes-ferment raté dans la banque (à refaire ou retirer) ; réserve 059-helice-demarre + 059-goutte-gele (56 cr) facultative ; kit : keyFigure négatif (trait d'union), `.co__t` XL dans brand.css.
- Jetons d'agents du dossier ≈ 4,8 M (architecte 0,38 · décors 1,03 · décorateur 0,28 · actes 1,28 · retouches 0,69 · son 0,27).
- Jauge de fin : fenêtre 13 %, hebdo 86 % (remise à zéro hebdo 27/11 07:00 UTC).

## 27/11 19:30 — passe plan de décembre (titre-choc + version TikTok)
- Titre-choc rendu : « À −2 °C, / ce canon *refuse* » (`hookTitle`, validé par Merwan le 27/11). Lisible à 270 px sans le son (gerbe grise derrière, zone haute vide, sujet éclairé 66 %). Le `check` signalait un chevauchement avec le chiffre géant « −2 DEGRÉS » (acte 1, 2,77 → 4,92 s) : `hookTitle` passe en forme objet avec `until: 2.7` (comme le 058), le texte et la scène sont inchangés ; le chiffre prend la relève à « Moins deux ». `renders/059-canon-a-neige.mp4` remplacé (92,14 s).
- Version TikTok : `renders/059-canon-a-neige-tiktok.mp4`, 78,9 s (−14 %), arrêtée sur « …ou celle du ciel ? » ; copie téléphone `…-iphone.mp4` 29,1 Mio ; textes `node scripts/posts.mjs` (titre 87 car., légende IG 405 car.).
- qa final : ✓ aucune image parasite · ✓ voix calée (écart 0 ms, corrélation min 0,978) · −14,05 LUFS, crête vraie −1,68 dBTP · première seconde éclairée 66 % · aucun son sur un mot. Reste à Merwan : écoute en cabine (voix notée « MÊME TON PARTOUT »).
