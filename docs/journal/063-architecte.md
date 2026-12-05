# 063 · Distributeur de billets — journal de l'architecte

2026-12-01. Contrat 3D du dossier 063 (le distributeur de billets et son système de neutralisation à l'encre, nuit, station-service). Voix enregistrée (93,9 s) : rien touché dans `audio/`, ni `beats`, ni `hookTitle`, ni `sons`.

## Fait
- Lu : catalogue (rues, nuit, débris, fumée, 048/rue, 053/terminal, 061/ville en tête), recettes agents / actes (« Ce qui s'affiche », grille) / décorateur (entrée), règles d'image (titres), faits 063 et contre-vérification (« À ne pas dire »), journal, `world.js`, `main.js`, `plan.js` (tête), `index.html`, `docs/061-actes.md` et une section de `docs/061-decors.md` du 061. Azimut vérifié dans `kit/lib/stage.js` l. 381 : caméra = t + d·(sin az · cos el, sin el, cos az · cos el) → az 0 côté +z regardant −z, az −90 côté −x regardant +x.
- **Aucune rue de nuit réutilisable telle quelle** : 048/rue (rue de Paris, tunnelier, gabarit de tassement, satellite) et 061/ville (Rouen, toits) sont trop propres à leur dossier ; aucune station-service, aucun distributeur, aucune caisse au catalogue. Trois décors neufs, petits.
- `src/model.js` (démo du modèle) supprimé ; `src/` refait : `plan.js` (sans import), `world.js`, `main.js`, bouchons `station.js`, `facade.js`, `cassette.js` (API définitive), actes squelettes `acte1.js`, `acte2.js`, `acte2b.js`, `acte3.js`, `fin.js` qui construisent et tiennent les coutures.
- **Découpage des décors** : `station.js` (station aux rayons X, boutique, auvent, pompes, route, comptoir et caisse, ta main et celle du caissier, la fumée, la ligne vers la victime) ; `facade.js` (la façade pleine qui éclate, le flash, le coffre aux rayons X plus large que la façade, quatre logements) ; `cassette.js` (le système plein : coque, liasse, boîtier, réservoir, front d'encre, éclaté ; `makeNote` pour tous les billets seuls). `world.js` construit le héros + trois cassettes `lite`, et six billets (héros du principe, taché, déchiré, trois de monnaie) qu'il pose sur le banc, le comptoir ou ta paume.
- **`FIRST`** (39 nombres) : `set` ; station `shell day smoke settle palm give trace` ; distributeur `burst flash vault pull` ; système `explode core watch sense glitch drip jet ink litCase litBills litCtrl litInk` ; billets `note stain section drop pair seal` ; en-tête `marked` ; lumière `fx fy fz fs mood gel pool grid`. Aucun nom de propriété GSAP.
- **L'en-tête** : aucun délai n'est sourcé (« ne pas le transformer en durée ») → l'horloge ne compte pas de secondes, c'est une jauge « FUMÉE ■■■■■■ » (1 − `settle`, tant qu'il y a de la fumée), « VEILLE » sinon ; second compteur « Marqués 0 → 100 % » (`marked`, toute la liasse : Enderi/OCP). `#hud-clock` réduit à 38 px dans `index.html`.
- **Acte 2 coupé en deux** : `acte2.js` (ouvre, eclate) et `acte2b.js` (principe, repos), couture `toprincipe` (principe − 0,12 = 30,29).
- `index.html` : `data-labels="xl"` ajouté ; `.chip--live { opacity: 0 }` ; douze étiquettes d'un ou deux mots ; titre barré « Abîmé → Présumé volé » (kicker « Ce billet taché ») ; `next` 064 (« Moteur coupé : son rotor tourne. ») ; `duel` « Je vérifie / Jamais » (kicker « Ta monnaie ? ») ; `#cta-field` et `#film` retirés ; `#net` gardé (`likeCall` s'en sert : sans lui, `check` plante sur `append`).
- `episode.json` : 23 repères vérifiés sur la table de `npm run script` (dont `kEncre` = accroche:tachent+0.23 → 3,12 — « d'encre » est un mot élidé, on vise le mot d'avant ; `k100k` = scene:euros−0.36 → 12,70 ; `bFacade` = zero:façade−0.54 → 50,38). `cover` sur l'éclaté (eclate$). `sfx` reposé dans les souffles : riser retiré (il courait sous « un jour… ton distributeur explose ») ; l'impact du climax déplacé de `trigger` (sur « jaillit ») à `bJet` 56,66 ; l'impact du verdict de « pas » à `bVerdict` 66,72 ; `sig-boucle` à `boucle$` + 0,02 ; ajoutés : `063-facade-eclate` (0,03, `bBurst` 1,66, `toscene` 8,47, `bFacade` 50,38), `063-monnaie` (`bMonnaie` 6,54), `063-cassette` (`bClick` 23,14). `063-encre-jaillit` laissé au monteur-son (aucun souffle assez long autour de « jaillit »). Une ligne de `sources` sur la reconstitution.
- `npm run check -- 063` passe (avertissements de bouchons : toile au bord, contraste de la nav sur le banc à 26 s).

## Planches (16 images lues sur 25)
1. `p1` (8) : quatre candidates + coffre, banc éclaté, comptoir, large. À az −35 les cassettes se lisent **à gauche de la façade, à travers le mur** (calcul confirmé) ; le comptoir à d 70 est trop près (un billet = deux tiers du cadre) ; VIEW.wide à d 3 400 laisse l'auvent déborder → 5 200.
2. `p2` (8) : façade entière à POSE0 (≈ 40 % de large mais 64 % de haut à d 300 : recadrée d 340, ty 100, shift −190 — sa capuche passe sous le titre-choc) ; slot, banc, cœur, billet 20 %, climax, paume, chute. Le billet du principe et la paume trop près (d 38, 52 → 64, 78) ; la chute ne montrait qu'un billet (le taché restait « en chute » : corrigé, `pair` 1 le pose à plat).

## Décisions
- Le système est **la cassette** (pleine) ; la façade est pleine aussi parce qu'elle est la forme reconnue de l'image 0 (le `voir` le demande) ; tout le reste est aux rayons X.
- **L'encre est veille** : sa couleur n'est pas sourcée, la voix ne la nomme pas, et c'est la marque du système (le script la marque `+encre+`).
- **Deux chiffres géants seulement** (100 « mille euros », 20 « pour cent de chaque billet ») : le script n'en dit pas d'autre ; « rien » n'est pas un « 0 € ».
- La promesse (un billet qui tombe de la liasse au comptoir) se joue en **raccord sur la forme** ; la paume est une main de verre faite pour le gros plan (pas la moufle du kit).

## Provisoire (à recaler par le chef de production)
- **`POSE0` et toutes les poses de `VIEW`** sont réglées sur bouchons (`hookWide`, `vault`, `slot`, `empty`, `wide`, `climax`, `counter`, `palm`, `till`, `whole`, `exploded`, `bundle`, `ctrl`, `core`, `note`, `section`) : les journaux des décors donnent les bonnes. Les quatre candidates de `docs/063-actes.md` aussi.
- `FIRST.burst` 0,12, `FIRST.flash` 0,8, `FIRST.smoke` 0,35 : à revoir sur la planche des candidates (la barre des 25 % dépend du flash).
- `NOTEAT`, `CHANGE`, `PALM` (plan.js) et la disposition des billets au comptoir (`world.js`, `flat(…)`) : à revoir quand `station.js` aura posé la main et le comptoir.
- Brouillard de station `0.00004` et `far` 60 000 (`main.js`) : à vérifier sur VIEW.wide (la station à 52 m).

## À changer ailleurs
- `scripts/sd.mjs` (`script`) : une option `--words` qui imprime chaque mot avec son instant et sa fin (j'ai relu `gen/episode.data.js` après `node scripts/build.mjs 063` ; demandé aussi au 021, 025, 061).
- Un repère `beat:mot` ne vise pas un mot élidé (« d'encre », « l'attaque ») sans passer par le mot voisin et un décalage : accepter le mot sans son élision.
- `kit/template/index.html` : `.chip--live { opacity: 0 }` et `data-labels="xl"` par défaut (le modèle du 063 n'avait pas `data-labels`).
- Décorateur (après les décors) : `station.js` seulement — les lumières du bourg au loin (`nightLights`), un totem de station **vide**, des bacs de lave-glace, un extincteur près des pompes, une poubelle, des affiches sans texte sur la vitrine ; rien devant la façade ni dans la trajectoire des fragments, rien dans la zone haute de l'accroche.
