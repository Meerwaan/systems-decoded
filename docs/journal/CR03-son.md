# CR03 Concorde : le son (monteur-son)

## Reprise du 15/11 (après la reprise de l'image et la passe « cadre plein »)

`episode.json → sfx` réécrit en entier : 32 éléments, **18 sons ponctuels** (le plafond, compté à la main : `npm run script` ne vérifie toujours pas le son d'un CR), 12 boucles, 1 `hush`, `space`. Voix inchangée (`voPartiel` : `abo` et `boucle` estimées ; rien de fin n'y est posé — seulement la fin d'une boucle de réacteurs sur `toloop` et `sig-boucle` sur `rewind`, qui suivront la voix réenregistrée par leurs repères). Lu : la recette, la banque et ses fiches, la table du script, les sections de reprise et de retouche des six journaux d'actes, et une planche de 8 instants (15,0 · 21,4 · 92,4 · 94,3 · 100,05 · 100,3 · 121,0 · 125,1).

Ce qui a changé par rapport au 13/11 :

- **21,18, coupe sur le train à l'arrêt** : la course de décollage (promesse, principe) avait son feu et sa fuite mais aucun moteur. `CR03-reacteurs` (fabriqué depuis, sur la réserve) y entre en boucle de `promesse − 0,12` à `toreservoir`, monte avec l'avion qui accélère (`apres`), et **s'arrête net sur la coupe** : l'avion au seuil, immobile, n'a plus que le vent (−14 dB mesurés entre 20,8–21,15 et 21,25–21,6). La coupe se fait par le vide, sans son ponctuel.
- **91,37 → 94,55, la chute sur l'hôtel** : le feu (`CR03-torche-feu`) ne s'arrête plus à `toissue` ; il court jusqu'à la coupe vers la lamelle (`issue:113 − 0,17` = 94,55) et **enfle** pendant que l'avion plonge sur l'hôtel (0,4 sur « tombe », 0,5 à 91,37, 0,75 sur la coupe hôtel 93,23, 1 juste avant 94,55), puis coupé sec (fondu 0,12 s). `amb-tension` tombe à 0,25 sur 94,55 au lieu de 91,37 : la piste vide commence dans un vrai blanc (−21 dB mesurés de part et d'autre de 94,55). Les coupes 91,37 et 93,23 sont portées par cette montée, sans son ponctuel.
- **100,1–100,3, le morceau sur l'intrados** : la planche montre le morceau encore en l'air à 100,05 et plaqué sur l'intrados, la bosse lisible, à 100,3 : `CR03-debris-aile` reste à `frappe2 + 0,21` (100,31), dans le creux de 80 ms entre « frappe » et « le ».
- **119,8–121,9, la montée vers le trou** : reste dans le `hush` de la chute (« Et ça, personne ne l'avait prévu », −67,7 dB de lit mesuré) ; le saut d'horloge à 2001 (121,97) tombe juste après le vide.
- **125,27, le morceau frappe la paroi doublée de Kevlar** (nouveau) : le même `CR03-debris-aile` que les deux chocs du drame, plus bas (−9), et rien après — pas d'arrachement. C'est la réponse du film à l'oreille : le même coup, la paroi tient. Placé à `depuis:pneus + 0,21`, dans le creux entre « pneus » et « changent », comme à 100,31 (même retard sur le contact, même son).
- **Pour lui faire de la place**, le saut d'horloge de t2 (40,02) est retiré : t2 → t3 ne dure que 4,5 s, deux clics s'y suivaient. Les huit autres sauts restent.
- **Le reste suit l'image reprise sans ponctuel de plus** : la boucle des réacteurs (t1 → issue) part au ralenti sur `tot1` (les dards à 0,3), s'ouvre sur « Top » / « gaz », **retombe à 0,35 sur la coupe vers la lamelle** (34,82 : l'avion est au bout de la piste), revient à 0,9 sur le train avant qui roule (`tot2`), puis suit les moteurs comme avant. Le feu reprend sous l'aile sur « l'intérieur » (8,96 → 10,67, −22). Le Concorde de 2001 qui revole a ses réacteurs (`comment:Concorde − 0,14` → `toloop`, −25, plein sur « revole », retombant en s'éloignant).

Niveaux : voix −23,1 LUFS ; lit −29,4 LUFS brut, × 0,8 (`bedVolume`) ≈ −31,4 (048 : −31,5) ; crête du lit −6,6 dBFS.

Extrait à écouter : `episodes/CR03-concorde/audio/essais/CR03-son-ecoute.mp3` (remplace celui du 13/11). Pas de « on l'ouvre » dans ce format : deux tranches bout à bout — 0 → 22,6 s (accroche, promesse, principe, la coupe sur le train à 21,18), 0,8 s de silence, puis 88,5 → 101,8 s (t8, la chute, l'hôtel, le blanc de la piste vide, le réservoir et le choc à 100,31). Mélange voix + lit à la main (aucun brouillon rendu), normalisé à −16 LUFS.

## Table de cohérence

| Instant | Ce qui bouge à l'image | Matière | Geste | Son choisi | Pourquoi il colle |
| --- | --- | --- | --- | --- | --- |
| 0 → 4,47 (boucle) | l'avion en feu qui roule et cabre, puis son train qui quitte le sol | feu, réacteurs | grondement | `CR03-torche-feu`, −16, monte sur `choc` | le feu de ce film (feu + réacteurs), déjà en cours à l'image 1 |
| 0,02 | la première image | (signature) | coup | `sig-dossier`, main −8 | signature du compte |
| 4,47 → 21,18 (boucle) | l'avion sous l'aile en l'air, puis sa course de décollage qui accélère, nez levé | réacteurs | grondement qui monte | `CR03-reacteurs`, −21, 0,45 → 1 sur « Après », coupé net à 21,18 | les quatre réacteurs de ce Concorde ; la coupe sur le train à l'arrêt se fait par leur silence |
| 8,06 | le panneau d'intrados s'ouvre en rouge sous l'aile | aluminium, liquide | arrachement, jaillissement | `CR03-panneau-arrache`, −10 | fait pour ce panneau |
| 8,34 → 10,67 (boucle) | le jet de kérosène sous l'aile | liquide | jaillissement | `CR03-kerosene-fuite`, −18 | la fuite du film |
| 8,96 → 10,67 (boucle) | le feu prend sous l'aile, la caméra tourne vers le flanc | feu | grondement | `CR03-torche-feu`, −22 | le même feu, qui prend |
| 21,18 → 30,86 | l'avion au seuil, immobile, la caméra tourne sous l'aile | air | vent | `amb-vent` seul (0,75) | rien ne tourne : le lieu |
| 30,86 → 91,37 (boucle) | les quatre tuyères : ralenti, « Top », la course, la lamelle au loin, le train avant qui roule, puis les moteurs coupés un à un | réacteurs | grondement | `CR03-reacteurs`, −19, `curve` (0,3 ralenti → 1 sur « gaz » → 0,35 sur la lamelle → 0,9 sur le train avant → 1 à l'éclatement → retombe à « coupe », « s'étouffer », « s'effondre », « tombe ») | ce qu'on voit des moteurs, à chaque plan |
| 30,90 · 44,42 · 51,84 · 62,34 · 71,92 · 78,98 · 84,66 · 91,43 | l'horloge ambre saute (t1, t3 à t8, issue) | (affichage) | déclic | `relais`, −9, 0,3 s | un afficheur qui bascule, le même à chaque saut ; t2 retiré (voir plus haut) |
| 48,40 | le pneu n° 2 éclate sur la lamelle | caoutchouc | explosion, lambeaux | `CR03-pneu-eclate`, −8 | son du sujet, sur l'image de l'éclatement |
| 50,76 | le morceau frappe le dessous de l'aile, la caméra encaisse | caoutchouc contre aluminium plein | choc sourd | `CR03-debris-aile`, −6 | fait pour ce choc |
| 54,26 → 94,55 (boucle) | le feu derrière l'avion, jusqu'au plongeon sur l'hôtel | feu | grondement | `CR03-torche-feu`, −17, retombe avec les moteurs puis enfle de « tombe » à 94,55, coupé sec | le feu qu'on voit ; il grossit quand l'avion vient sur l'hôtel et sur nous |
| 56,02 → 62,30 (boucle) | la fuite à 60 kg/s, l'aiguille qui file | liquide | jaillissement | `CR03-kerosene-fuite`, −22 | ce que dit la jauge |
| 63,40 | l'alarme feu | cloche du poste | sonnerie | `CR03-alarme-feu`, −17, 2,4 s | l'alarme du Concorde |
| 94,55 → 97,84 | coupe sur la lamelle, piste vide | air | vent | `amb-vent` ; `amb-tension` tombe à 0,25 | le blanc après l'hôtel, coupe avant l'impact |
| 100,31 | le morceau plaqué sur l'intrados, la bosse (planche 100,05 / 100,3) | caoutchouc contre aluminium | choc sourd | `CR03-debris-aile`, −6 | le même choc qu'à 50,76, on le reconnaît |
| 108,25 → 110,06 | le front traverse le kérosène | (pression) | montée | `amb-tension` à 1 sur `trigger` | aucun ponctuel ne dit juste une onde dans un liquide |
| 110,08 | **climax** : la paroi cède ailleurs, le panneau part | aluminium, liquide | arrachement | `CR03-panneau-arrache`, main −5 | le panneau de la promesse, payé par le même son |
| 119,60 → 121,95 | **chute** : la caméra monte de la roue au trou rouge | — | vide | `hush` −14 | la chute sans aucun coup |
| 121,97 | l'horloge saute à 2001 | (affichage) | déclic | `relais`, −9 | le saut, juste après le vide |
| 125,27 | le morceau frappe la paroi doublée de Kevlar, elle tient | caoutchouc contre paroi doublée | choc sourd, sans suite | `CR03-debris-aile`, −9 | le même coup que dans le drame, et rien ne s'arrache |
| 129,22 → 135,52 (boucle) | retour sur le feu (BEA, commentaire) | feu | grondement | `CR03-torche-feu`, −24 | c'est l'image, tenue basse (appel au commentaire) |
| 135,52 → 149,26 (boucle) | le Concorde de 2001 décolle sur « revole », monte, rentre son train, s'éloigne | réacteurs | grondement | `CR03-reacteurs`, −25, plein sur « revole », retombe jusqu'à `toloop` | ses réacteurs, qu'on entend partir |
| 149,26 → fin (boucle) | coupe sur le feu de l'image 0 | feu | grondement | `CR03-torche-feu`, −16 | dernière image = première image, même son |
| 149,38 (estimé) | la boucle | (signature) | aspiration | `sig-boucle`, −10, à partir de 0,6 s | signature de la boucle (sur `rewind`, se recale avec la voix) |
| tout le film | — | air ; nappe | vent ; tension | `amb-vent` −28, `amb-tension` −16 | un lieu à ciel ouvert, une tension qui monte jusqu'à l'hôtel |

Compte : `sig-dossier` + 2 `panneau-arrache` + 9 sauts d'horloge + pneu + 3 morceaux + alarme + `sig-boucle` = **18**.

## Sons à fabriquer

Aucun. `CR03-reacteurs` (réserve du 13/11) est fabriqué et posé ; sa fiche dans `episode.json → sons` porte encore `"reserve": true` (laissé tel quel). Réserve restante : 3 s, rien à demander.

## Ce qui n'est pas au niveau

- **Encore muets, faute de place** : le roulement des roues sous le train (0,2 → 3,7 ; aucun son de pneu qui roule dans la banque, et le feu le couvre), le train qui retombe sur « rentrer » (≈ 74), les feux du Bourget (83,3), la camionnette (125,9), le train qui rentre en 2001 (139,6), le filet de la fuite au seuil (« percé »).
- **Le saut d'horloge de t2 manque** : si l'oreille préfère la règle « un clic à chaque saut », remettre `relais` à `t2-0.08` et retirer le choc Kevlar (ou l'inverse).
- La coupe hôtel (93,23) n'a pas son propre son : la montée du feu la porte. Si elle s'entend mal sur téléphone, c'est elle qu'il faut regarder en premier.
- Les ponctuels tombent toujours dans des creux de moins de 0,1 s, donc en partie sur la voix (bus `fx`, −7 dB).
- Fin et boucle sur la voix estimée : `sig-boucle` et la fin des réacteurs de 2001 se recaleront d'eux-mêmes, mais à réécouter après l'enregistrement d'`abo` / `boucle`.
- Rien rendu : l'extrait est un mélange voix + lit fait à la main ; le brouillon suivant (`render --draft`) est la vraie écoute.

## À changer ailleurs

- `scripts/lib/ecriture.mjs`, l. 158 et 168 : `Number(ep.id) >= 43` saute toujours les CRnn (plafond de 18, synthés interdits, sons du sujet non vérifiés). Inchangé depuis le 13/11.
- `episodes/CR03-concorde/episode.json → sons`, `CR03-reacteurs` : `"reserve": true` à retirer (le son est fabriqué), si l'outil `sons` ne le fait pas.
