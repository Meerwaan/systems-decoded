"""sdb — le kit Blender de Système Décodé (pilote du 11/12/2026, dossier 072).

Blender ne rend que la 3D, en séquences PNG 1080 × 1920 à 30 i/s ; HyperFrames garde l'en-tête, le titre-choc, les
sous-titres, les chiffres, le son. La page Three.js du film reste la source du mouvement (kit/blender/export.mjs →
bridge.py) : les actes s'écrivent comme avant, Blender refait la matière et la lumière.

    assets     scans CC0 téléchargés et mis en cache (Poly Haven, ambientCG), crédits notés
    materials  scans posés en coordonnées monde, peinture, verre, émission ; SD_State (l'état du film)
    lights     ciels HDRI, nuit de ville, soleil bas, plateau d'autopsie, intérieur chaud ; lumières du film
    camera     caméra du film image par image, profondeur de champ en pixels de la maison
    render     EEVEE / Cycles, brouillon à mi-résolution, flou de bougé, compositing (éclat, vignette)
    cues       repères du script → numéros d'image
    bridge     la scène Three.js (glb + mouvements) refaite dans Blender
    anim       clés en masse (Blender 5), coupes propres
"""
