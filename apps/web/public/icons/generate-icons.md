# Génération des icônes PWA

Pour générer les icônes PNG requises (`icon-192x192.png` et `icon-512x512.png`),
utilisez le SVG ci-dessous avec un outil comme Inkscape, SVGOMG ou Sharp.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="100" fill="#FF6B35"/>
  <text x="256" y="340" font-size="280" text-anchor="middle" font-family="Arial">🎰</text>
</svg>
```

## Commandes avec Sharp (Node.js)

```bash
npm install sharp
node -e "
const sharp = require('sharp');
const svg = Buffer.from('<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><rect width=\"512\" height=\"512\" rx=\"100\" fill=\"#FF6B35\"/><text x=\"256\" y=\"340\" font-size=\"280\" text-anchor=\"middle\" font-family=\"Arial\">🎰</text></svg>');
sharp(svg).resize(192).toFile('icon-192x192.png');
sharp(svg).resize(512).toFile('icon-512x512.png');
"
```

## Alternative simple

Placez manuellement deux fichiers PNG dans ce dossier :
- `icon-192x192.png` (192×192 px)  
- `icon-512x512.png` (512×512 px)
