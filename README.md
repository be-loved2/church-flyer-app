# Worship & Word Conference 2026 — Flyer Generator

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:3000

## What's included

- **Template**: The actual conference flyer is bundled as `public/template.png`
- **Canvas**: Fabric.js renders the photo inside the exact circle frame from the flyer
- **Text**: Title (MIN./PST./EVANG./BRO./SIS.) and full name overlaid at pixel-perfect positions
- **Export**: Full 1080×1350 PNG and JPG downloads

## Photo placement (pixel-analyzed from template)

| Property | Value |
|----------|-------|
| Circle center X | 545 |
| Circle center Y | 457 |
| Circle radius | 265 |
| Title top | 740 |
| Name top | 800 |

## Deploy to Vercel

```bash
npx vercel --prod
```

No environment variables required.
