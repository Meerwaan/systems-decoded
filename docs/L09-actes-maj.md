# L09 — Ce que les décors ont changé (à lire avant `docs/L09-actes.md` ; ceci prime)

1. **Image 1 = `VIEW.ton`** (depuis l'intérieur de TON coffre), `ton` 0,5 → 1 dès l'image 1 (grande ouverte et silhouette nette avant 1,2 s), `sLampes` 1. Boucle : `ton` 0 (« bien fermé ») → 0,5 à la dernière image, état identique à `FIRST`.
2. **Éclaté de la porte** (`VIEW.porteEclate`) : couper dessus avec `pEclate` déjà > 0,5 (au-dessus, les murs de la boîte disparaissent). `pEclate` et `bEclate` contiennent déjà leur cascade : un seul tween chacun.
3. **Boîte** : `couche` 3 → 4 pose sol, fond, droite, gauche + coffres, avant, plafond (dernier contact à 3,80) ; 4 → 5 capteurs ; `fil` : 1 à dire soi-même aux couches 5 et 6. `onde` touche le boîtier vers 0,55. `eclate:murs / sol / plafond` = `bCote` 1 / 2 / 3 ; `eclate:seul` = `bFaible` 1. `infra` se joue sur `VIEW.infraOeil`. `VIEW.traverse` → `traverseFin` : tout droit à travers le mur, jamais arrêté dedans plus de 1,5 s.
4. **Éléphant** : à `couche` 1 seulement (il touche la boîte ensuite).
5. **Porte** : `pBeton` demande `pPerce` ≥ 0,5 ; `pFumee` ≤ 0,6 ; `pChauffe` < 0,3 fait peinture : monter vite ; `pGonds` 0 → 1 (les gonds tombent) pour `gonds`. Dos de la porte seule : `VIEW.porteDosSeul` (couche ≤ 3).
6. **Salle** : `nSoude` se lit aussi en habit Nice (partir de 0,001, pas de 0). `sLampes` 0,35 fait ressortir le trou, 1 éclaire tout. Poses neuves : `trouPhoto` (calée sur la vraie photo), `trouPorte`, `trouPersonne`, `nicePhrase`, `poste`, `trouArchives` refaite.
7. **Le raccord de Gelsenkirchen** : `VIEW.trouPorte` (porte intacte) → glisser jusqu'à `VIEW.trouPhoto` → la photo plein cadre (`zoom: 1`, centrée, `entre: [0.478, 0.455]`) en fondu calé → on entre par l'alésage → on ressort côté archives (`trouArchives`).
8. **Gens** : `marche` : avancer de 4 × `pas` cm par phase ; jamais une tête de face en plein jour à moins de 5 m (pas d'yeux) : dos, contre-jour, trois quarts dos.
9. **Étiquettes** : ne jamais écrire le nom de la banque de Gelsenkirchen ; pièce 11 : « L'agence, Gelsenkirchen-Buer, 2023 ».
