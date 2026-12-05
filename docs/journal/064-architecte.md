# 064 · Hélicoptère sans moteur — journal de l'architecte

2026-12-04. Contrat du dossier 064 : plan, monde, bouchons, page, repères, plans des décors et des actes. Voix du 18/11 (90,97 s), rien touché dans `audio/` (ni `picks.json`), ni `text` ni `vo`.

## Fait
- Lu : catalogue (aviation, extérieurs, « à décrire »), recettes agents / actes, faits 064 et contre-vérif (« À ne pas dire » : pas de « deux secondes » fixe, pas de rotor arrêté, pas de queue touchée, pilote jamais jugé, pas d'atterrissage vitrine), `voir` des beats, le 025 (journal, décors, actes, `world.js`), en-têtes de `029/pente`, `037/ciel`, `027/col`, `031/cockpit`, `L04/bord` (hélico), `036` (`rotor`/`turnsOver`).
- **Réutilisation : rien tel quel.** L04/bord n'a qu'un disque flou de pont ; 027 est une route de nuit ; 029 une pente à 38° enneigée avec avalanche ; 037 une campagne en carrés. Trois décors neufs, idiomes recopiés (dôme 037, sol-masque 027, pilotes 031, `turnsOver` 036).
- `src/plan.js` (sans import) : repère de l'hélico (origine au sol des patins sous le mât, **nez −x**, gauche +z, pilote à droite −z, levier à sa main gauche), cotes d'une silhouette d'AS350, système en maquette (roue libre ≈ 26 cm), `LEVER`, `LINKAGE`, `GAUGE` (tableau / établi), `BENCH` (at 0,−55,0 ; pales à 30 %), `COL` (replat, arêtes, paroi à −z, soleil bas), `FLIGHT`. **Azimut vérifié** (stage.js l. 381 + planche : `az −35` montre le nez à gauche du cadre ; −90 = le nez).
- `src/world.js` : `FIRST` (42 nombres), `ROTOR_SPIN` 1,5 tr/s apparent, `turnsOver`, `NR_LOW` 0,88, `BENCHCUT_ORIGIN`, `VIEW` (21 poses), `BENCHED`, `STAGED`, `LOOK` (`dof` 8 sur les seules poses `CLOSE`). L'hélico reste à l'origine, le sol bouge (`alt`, `travel`) ; `craft` tourne de `nose`.
- Ajouté en cours : **`skin`** (cellule pleine éclairée ↔ verre) — sur bouchon toutes les candidates étaient à 13–19 % « éclairé » ; une cellule de verre seule ne passera jamais 25 %. La bulle reste de verre (fidèle à l'Écureuil, et le `voir` de l'accroche le demande).
- Bouchons : `model.js`, `helico.js`, `col.js` en volumes gris, API définitive. Actes squelettes : `acte1`, `acte2`, `acte2b` (nouveau : principe + repos), `acte3`, `fin`.
- `main.js` : chrono = `clock` (secondes de l'histoire depuis la panne, au ralenti ; encre / signal / veille selon `n2` et `lever`), second compteur « Descente » = `vz` m/s (7–10 sourcé).
- `index.html` : `data-labels="xl"`, `.chip--live { opacity: 0 }`, chips `embraye`, `moteur`, `debraye`, `aiguilles`, retitle (« Tirer pour tenir » → « Descendre pour voler »), duel (« J'y remonte » / « Plus jamais »), next 065 ; retirés `#cta-field` et `#film` (inutiles, ils chevauchaient).
- `episode.json` : repères `tosystem`, `toprincipe`, `torepos`, `detonation`, `spinHit`, `verdictHit` ajoutés ; sons déplacés hors des mots (impact du climax de « tourne » à `reponse:il−0,15`, impact-sec de « cale » à `chute:sans−0,4`, sig-boucle de « part » à `boucle$`) ; `cover` en centimètres (éclaté, el 30) ; deux lignes de `sources` (en-tête, maquette).
- `npm run check -- 064` passe (0 erreur).

## Planches (12 images lues sur 25)
1. Bouchons, 8 : conventions bonnes (nez à gauche en az −35), l'éclaté et le cadran sur l'établi se placent ; candidates trop hautes (le disque sous le titre) et petites.
2. Les quatre candidates après coup : A, B, C, D toutes à 16–19 % sur bouchon gris (attendu) ; `shift` 150 → 60 et `d` −10 % appliqués ensuite, NON revus.

## Poses provisoires (réglées sur bouchons, à recaler par le chef de production)
Tout `VIEW` et `POSE0`. Les plus fragiles : `POSE0`/A (`d`, `shift`), `belly`, `above` (dépend de la montagne de col.js), `lever` et `leverBench` (dépend de la main du pilote), `panel` (cadran de 7 cm de rayon), `wheelBench`/`wheelIn`, `exploded` et la `cover` (dépend de l'éclaté réel), `door`.

## À changer ailleurs
- `docs/catalogue-notes.json` : décrire `031/cockpit.js`, `037/ciel.js` (encore « à décrire ») ; après rendu, ajouter `064/helico.js` (hélicoptère de verre à cellule pleine, levier, occupants) et `064/col.js`.
- Kit : une option `--words` à `npm run script` (la table mot à mot se lit dans `gen/episode.data.js`, déjà demandé au 021 et au 025).
- Après les décors : `docs/064-actes-maj.md` (poses vues), `POSE0` et `FIRST.alt` choisis sur la planche des quatre (`.cache/planches/064/architecte/premiere-image.json`).
