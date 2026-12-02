<div align="center">

  <h1>Penstroke · Signature Animation Studio</h1>
  <p><a href="./README.md">简体中文</a> &nbsp;·&nbsp; <strong>English</strong></p>
  <p><strong>Write your name, your way.</strong></p>
  <p>Design stroke-by-stroke animated signatures from English names, pinyin, or initials and export directly to MP4 or transparent GIF in the browser.</p>

  <p>
    <img src="assets/showcase/badges/react.svg" alt="React 19" height="24">
    <img src="assets/showcase/badges/typescript.svg" alt="TypeScript 5.9" height="24">
    <a href="LICENSE"><img src="assets/showcase/badges/mit.svg" alt="MIT License" height="24"></a>
  </p>

  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/showcase/signature-poster.webp">
    <img src="assets/showcase/signature-demo.gif" alt="Signature animation preview" width="960">
  </picture>

  <p><sub>Real exported animation · 5s · 1080p / 30 fps</sub></p>

</div>

---

## Quick Start

1. **Enter Names**: Choose Solo or Couple mode and input English names, pinyin, or initials.
2. **Customize**: Fine-tune stroke style, ornaments, aspect ratio, duration, and background. Enable free-drag placement to arrange elements freely.
3. **Export**: Export as **MP4** (with optional background music) or **transparent GIF** directly in the browser.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 + TypeScript 5.9 + Vite |
| Rendering | HTML5 Canvas / SVG stroke-by-stroke synthesis |
| Export | In-browser MP4 & transparent GIF encoding |

## License

Licensed under the [MIT License](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for third-party attributions.
