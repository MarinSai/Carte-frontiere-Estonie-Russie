# Carte statique : points de passage frontaliers avec la Russie (1er décembre 2026)

Fichier HTML unique par langue, prévu pour une intégration en iframe (hauteur automatique via iframe-resizer v5).

- Textes (FR, ES, IT) : `src/textes.js`. Colonnes de points, positions des étiquettes et cadres : `src/App.svelte`.
- Données : `python3 donnees/build_data.py <dossier Natural Earth 10 m> src/data.json` (pays, lacs, zones urbaines, routes ; points calés sur la frontière Natural Earth la plus proche). Globe : `node globe.mjs`.
- Compiler : `npm install` puis `./build.sh` (sorties : `dist-fr`, `dist-es`, `dist-it`). Captures : `node capture.mjs fr [embarque]` ; chevauchements et débordements : `node verif.mjs fr`.

Sources : Police et garde-frontières d'Estonie (PPA), kriis.ee, Maksu- ja Tolliamet (passages 2025), gouvernement finlandais, ministère letton des Affaires étrangères, ERR, LSM, Natural Earth.
