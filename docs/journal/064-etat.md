# 064 autorotation — état (chef de production)

Consigne : de l'architecte au rendu. Voix du 18/11. Titre-choc déjà là (pas d'accroche). Sons 064-* déjà en banque. Cœur : hélico, rotor, levier de pas collectif. Son : règle 6 du 04/12. `audio/picks.json` « ouvre~1 » choisi à la mesure : ne pas toucher, le signaler à Merwan.

## Fait
- 04/12 ≈ 16 h 55 : chrono `decors` lancé, jauge session 6 % / hebdo 1 % (remise à zéro 17 h).
- Catalogue : col 027, pente 029, ciel 026/037, cockpit 031, hélico de pont L04/bord.js — à l'architecte de trancher.

- Architecte rendu (acc8019bb3ef4a79b, 253 k, 20 min) : check passe ; 3 décors neufs en bouchons (model.js, helico.js, col.js), acte2b.js ajouté ; candidates image 0 dans `.cache/planches/064/architecte/premiere-image.json` (A recommandée, D concurrente), 16–19 % éclairé sur bouchons.
- Consigne de la conversation principale (buzz, Merwan) : image 0 ≥ 37 % éclairé, hélico en chute vu d'en bas, montagne qui monte ; 0→25 s une coupe toutes les 2–3 s, chrono à chaque seconde, keyFigure « 2 000 mètres » et « une à deux secondes » ; climax acte 3 + flare = plan le plus spectaculaire ; après rendu : `npm run coupe -- 064` + cover. Ne pas toucher texte/voix (noter les idées de réécriture dans le message final).

- Décors rendus : model aa9809652e9e7c303 (230 k), helico a89a6c2ee6f82df07 (228 k), col a9d611fb4c7356fc3 (212 k). « À changer ailleurs » appliqués (VIEW, GAUGE.bench, commentaire pitchUp).
- Image 0 : planche .cache/planches/064/image0.jpg, A4 45 % retenue (montagne qui monte) ; POSE0 = A4, FIRST.alt 9. docs/064-actes-maj.md écrit.

## En vol
- Vague A rendue : decorateur a1685f1b098395e2a (164 k, souffle seul, image 0 inchangée 45 %), acte2 ad4249f17ad45620e (145 k), acte2b a8a8de0d99a55f794 (171 k), fin a3966d68da9a52353 (189 k ; style retitle appliqué dans index.html). Vague B lancée (jauge 34 %) : acte1, acte3.

## Reste
décors → décorateur → image 0 → actes-maj → actes → son → relecture → check → brouillon/qa → retoucheur → rendu/qa → cover, phone, posts.
- Vague B rendue : acte1 a1b41d40a0f716e58 (173 k ; 6 coupes 0→19 s, keyFigure 2 000 m, 1 à 2 s), acte3 a241f0ad12af6d4ed (187 k ; flare sans coupe 56→59,6). Étiquettes XL : règle ajoutée dans index.html (pas kit/brand.css) → check ✗ content_overlap « IL MONTE » 37,2–38,1 s (étiquette acte2b) : au retoucheur.
- Défauts notés pour le retoucheur : acte2 pales/mât dans l'en-tête (19,9–20,8 ; 25–26), contours flous tête 23,5–24,5 ; acte2b reflet bulle 33,05, anneau déborde 36–38 ; acte3 59,0–59,6 non revu, main levier 51,5–52,7, bloc clair 48,05, chrono rouge pendant le flare ; fin « DESCENDRE POUR VOLER » déborde 68,35, disque rouge pendant like/abo (rotor < 0,88), sol rouge-orange plan door ; acte1 18,9–19,29 verre rouge + BTP dans l'en-tête.
- monteur-son lancé (jauge 45 %).
- monteur-son rendu a9b0e61e4eb7a7369 (137 k) : 17 sons, rotor/vent sur fx, aucun ✗ oreille. Réserve : `064-porte-claque` (sons → reserve, À FAIRE PAYER = question Merwan).
- Relecture : .cache/planches/064/relecture/p1–p4.jpg. Brouillon + qa : voix calée, −14,01 LUFS, ✗ 16 parasites (9,43–11,00 ; 18,67 ; 38,43–39,10), heurté 14,2/23,1/10,9 ; première ½ s mouvement 1,2 ; éclairé 46 %.
- retoucheur lancé (jauge 49 %), une consigne pour acte1, acte2, acte2b, acte3, fin.
- retoucheur rendu a11e862f808805bbe (219 k, 29 min) : brouillon 0 parasite, ½ s mouvement 3,9, éclairé 49 %, check passe. Appliqué : next-title « Le portique antivol » (index.html l. 82), VIEW.system shift 90. NON appliqué (kit/) : titre-choc qui revient à la boucle, `kit/lib/direct.js` l. 382 — à proposer à la conversation principale.
- Rendu final lancé (tâche bamgwnxix). Reste : qa, cover, coupe, phone, posts.
- Rendu final : qa 0 parasite (après retoucheur-2 a8f9dd7d2bbd735c4, 80 k : ombre de pale à 4,07), voix calée, −14,01 LUFS, ½ s 4,0, éclairé 49 %. Couverture, coupe TikTok, copie iPhone (29,4 Mio), posts.mjs ✓. Brouillon effacé.
- TERMINÉ 04/12 ≈ 19 h 15. Jauge fin : 58 % / hebdo 9 %. Agents ≈ 2,39 M. Attend Merwan : écoute « ouvre~1 » (picks.json), son de réserve `064-porte-claque` (budget sons), titre-choc à la boucle (kit/lib/direct.js l. 382, non appliqué).
