# Le modèle d'un éclaté

`npm run eclate -- new E02 <slug> "Titre"` recopie ce dossier dans `episodes/E02-<slug>/` (ce fichier excepté), en remplaçant `__ID__`, `__SLUG__` et `__TITLE__`.

Ce qui en sort tourne tout de suite : une petite vanne de démonstration (`sculta/detail.sculta`), son animation (`blender/eclate.py`, sur le moteur `kit/blender/sdb/eclate.py`), ses textes, ses sons et le texte de sa voix (`eclate.json`). On peut sortir une coupe et une planche dès la première minute ; puis chaque section se remplace par l'objet du dossier, dans l'ordre de `docs/chaine-eclate.md`.

La page des textes ne se recopie pas : tous les éclatés lisent `kit/eclate/etiquettes.html`.
