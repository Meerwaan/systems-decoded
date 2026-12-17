# Le rendu « schéma » dans Blender

Pilote : l'extrait du 079 (« Seule sortie » → « une soupape »), 17/12. Les verdicts de Merwan, dans l'ordre : « moche et impossible de comprendre » (v1), « on comprend mieux mais encore trop illisible » (v2), puis « ça tue » (v3). La version finale est la v4, avec la buanderie retouchée.

Le principe : on **repart du film déjà monté** (page Three.js, sa caméra, ses coupes, son habillage) et on ne change que la matière et la lumière. Le film passe par le pont, les pièces détaillées viennent de Sculta, et Blender éclaire.

## La chaîne

1. Copier le dossier en essai. Rebrancher ses imports `../../0…` en `../../../../episodes/0…` dans la copie. Patcher `src/main.js` comme pour le 071 : `SD_CUTS`, `SD.W`, `SD_EXPORT`, `layerMode`.
2. `node kit/blender/export.mjs <copie> --out <essai>/bridge --from A --to B` produit la scène, les mouvements et les états.
3. Écrire `blender/look<ep>.py`, qui ne contient que ce qui est propre au dossier, et `film.py`, recopié du 079.
4. Sortir les couches Three.js de l'extrait :
   - `frames3.mjs <copie> --mode fx` : le flux, les contours allumés, **et les arêtes claires**. Ne jamais les retirer : ce sont elles qui dessinent les pièces.
   - `frames3.mjs <copie> --mode hud` : l'en-tête, les sous-titres, les étiquettes.
5. Assembler avec ffmpeg : la plaque Blender, plus la couche fx en `screen`, plus la couche hud en `overlay`, plus le son du film rendu (`-ss` = première image / 30).

Mesures sur le pilote : ≈ 25 min de Cycles à 64 échantillons pour 413 images (≈ 3,6 s par image sur la RTX 3080), ≈ 5 min pour les deux couches, sans jetons.

## Les sept règles du schéma (`kit/blender/sdb/schema.py`)

| Règle | Fonction | Pourquoi |
| --- | --- | --- |
| La pièce que la voix nomme garde sa matière ; le reste passe en bronze sombre, en 6 images | `dim_curve`, `focus_mix` | On sait où regarder au mot près. Les fenêtres se prennent sur les états `lit…` du film, ou sur le mot dans `gen/episode.data.js`. |
| Les faces coupées sont couleur craie (ink), mates, et jamais assombries | `cut_mask`, `chalk_cut` | Le canal où passe l'eau se lit comme un schéma. Une coupe en laiton pâle se confond avec le reste. |
| Le mur garde le halo peint dans ses sommets | `halo_wall` | Une matière scan seule l'efface, et on obtient du sombre sur sombre (cause n° 1 de la v1). |
| Le fond que le brouillard du film assombrissait s'assombrit dans la matière | `fog_dim` | Blender n'a pas le brouillard de Three.js : sans cela, la buanderie devenait beige et plate. |
| Une ambiance par décor | `ambient_by_set` | HDRI 0,42 dans la cave, 0,28 sur l'établi. Une seule valeur pour tout le film éteint l'un ou noie l'autre. |
| Des lampes petites et le flou de champ du film | `soft=0.035` dans `lights.from_bridge`, `crisp_lens(1.6)` | Des éclats francs sur le laiton, et des pièces qui restent nettes. |
| Des éclats dans un décor sombre | `glint_sun` | Un soleil étroit accroché à la caméra, allumé seulement là où le laiton manque d'éclat. |

Matières du pilote : laiton `(0.80, 0.57, 0.24)` avec une rugosité de 0,24, laiton satiné 0,36, chrome 0,22.

## Les pièges

- `M.new` vide l'arbre d'une matière qui porte déjà ce nom, et `clean_cuts` plante alors en `EXCEPTION_ACCESS_VIOLATION`. Il faut un nom unique par combinaison (clé, état, coupe, quart, organe).
- Ne jamais vider l'animation d'un objet du pont. Pour cacher une pièce, on coupe ses rayons (`visible_camera`…).
- Quand le film change le support d'une pièce en cours de route (le groupe passe sur l'établi), le pont garde la hiérarchie de la première image : il faut un Child Of clé sur l'état `set` (`rebench` dans `look079.py`).
- Avant de montrer une version, comparer à 270 px avec le film publié aux mêmes instants. Un essai qui recule sur la lisibilité ne sort pas, même s'il est « plus réaliste ».
