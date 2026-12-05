# FabriCTD

**Free tools that run in your browser.** QR codes, passwords, image compression, developer utilities, colour, text and more — no ads, no accounts, and nothing leaves your device.

🌐 [fabrictd.com](https://fabrictd.com) · 🇪🇸 Español / 🇬🇧 English

## Highlights

- **Private by design.** Files and text are processed locally (JavaScript and WebAssembly). No cookies, no analytics, no trackers.
- **Works offline.** Installable as a PWA; heavy codecs are cached the first time you use them.
- **Serious tools.** Squoosh-grade image compression (MozJPEG, WebP, AVIF, JPEG XL, OxiPNG), a styled QR generator with scan verification, 100+ barcode formats, a password strength analyser, and more.
- **Fast to navigate.** Command palette (`Ctrl K`), favourites, recents, a context-aware right-click menu, light and dark themes.

## Stack

[Astro](https://astro.build) (static output) · TypeScript · Web Workers · [jSquash](https://github.com/jamsinclair/jSquash) · [bwip-js](https://github.com/metafloor/bwip-js) · [pdf-lib](https://pdf-lib.js.org) · Vite PWA

## Development

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

Tools live in `src/tools/*.astro` and are registered in `src/data/tools.ts`; a tool appears on the site as soon as its file exists.

## Contributing

Bug reports and tool ideas are welcome in [Issues](https://github.com/FabriCTD/fabrictd-tools/issues).

## License

[MIT](LICENSE)

<sub>Built alongside Claude.</sub>
