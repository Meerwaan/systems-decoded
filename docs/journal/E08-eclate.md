# E08 — Le détendeur de gaz (éclaté) — journal de l'agent `eclate`

23/12. Planche brouillon, sans voix, aucun crédit. Rien dans `renders/`, aucun commit.

## L'accroche
- **Image 0** : dix candidates en brouillon, comparées à 270 px sans texte (`E08_CAND` A à J, dans `blender/eclate.py`). Premier tour A à D : de face ou d'en bas, le jet sort du cadre et le tuyau ne se voit pas ; de trois quarts côté bouteille (C), la bouche du tuyau et le jet se lisent ensemble. Deuxième tour E à H sur cet axe : F, d'en bas, cache la flamme ; H, d'en haut, la pousse sous la barre de recherche. Troisième tour I et J, bouteille rapprochée.
- **Retenue : J.** Tout se lit d'un coup : la bouteille (volant, laiton, épaule bleue), le détendeur (≈ 45 % de la largeur), le jet orange, le tuyau arraché qui se cabre, bouche ouverte, et la flamme du barbecue au-dessus. Regardée en grand : rien à cacher.
- **Titres en concurrence** : « Le tuyau / s'arrache. » (retenu) · « Ton barbecue / crache le gaz » (faux coupable) · « Le gaz sort. / Qui le coupe ? » (gardé en sous-ligne : « Qui coupe le gaz ? ») · « Tuyau arraché : / 6 bars de gaz » (laisse croire que le jet est à 6 bars) · « Plus de tuyau. / Le gaz sort. » (moins vif). Raison : le plus court, il dit l'événement qu'on voit, et la voix commence par lui.
- **Couverture** : quatre titres jugés à 170 px sur l'image 0. « Ton tuyau de gaz / *s'arrache* ? » ; en réserve : « Ton détendeur / coupe le *gaz* ? ».

## Le film (22 s)
0 l'accident · 1,5 le disque s'ouvre · 4,5 la coupe · 4,9 le gaz arrive, retenu · 8,75 le tuyau part · 9,45 → 11,3 la membrane tombe, le clapet ferme et passe au vert (le dénouement) · 13,9 le bouton · 16 le tuyau remis, PUIS 17 le bouton enfoncé · 17,2 le filet repasse · 19,35 refermé · 21,2 le tuyau s'arrache de nouveau.

## Choix qui s'écartent de la consigne
- **Pas de levier.** Une seule tige sous la membrane, un seul trou : le clapet se pose quand la membrane tombe. Avec le levier et un second clapet, deux trous bougeaient en sens contraire et on ne savait plus lequel regarder. Écrit dans `sources` (RECONSTITUÉ).
- **La boucle dit « En plein barbecue, »** et non « Le tuyau s'arrache, » : la première ligne est déjà « Le tuyau s'arrache », la voix l'aurait dit deux fois de suite.
- « Membrane, clapet, bouton. » est dit sur la carte (trois mots de plus : 48 en tout).
- Deux lignes seulement écrites : « D'abord, le tuyau. Puis on réarme. » et « On ne l'ouvre jamais. »

## Reconstitué, agrandi, ralenti
Tout l'intérieur de la sécurité et le retour du gaz au bouton ; course de 5 mm ; coupure étalée sur 2,5 s ; billes et filets orange ou verts : repères de schéma.

## Pièges
- Sculta : un ressort dont le pas est plus petit que le fil se croise (« sweep self-intersects »).
- Le tuyau et sa bouche sont calculés image par image (`hose_at`) ; l'horloge des jets et des flammes passe par `SEAM` (t, puis t − 22 après 12,5 s) : la boucle se raccorde sans couture.
- Sous le capot, l'aluminium reflétait du noir : deux petites lampes (`voute`) détachent la membrane.

## Reste à faire
Voix (après le oui de Merwan), puis les instants des `textes` en « voix:… » ; film ; boucle à mesurer ; écoute au casque.

## À changer ailleurs
- `kit/blender/sdb/eclate.py → BASE` : ajouter `laiton_alu` (déjà demandé par l'E04).
