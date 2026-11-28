# Dragon Pub Receipt Desk

A mobile-friendly React + Vite receipt editor, Node.js validation API, 58mm receipt renderer, browser printing, and BLE ESC/POS bitmap printing.

## Requirements
- Node.js 22.12+
- npm
- Git

## Local development

```powershell
npm install
npm test
npm run build
npm run dev
```

Open the local Vite URL (normally `http://127.0.0.1:5173`). Vite proxies `/api/receipt` to the local Express API on port 3001. On Vercel, `api/receipt.js` runs as a serverless Node function.

## GitHub repository

Configured repository:

`https://github.com/ssvpn756-rgb/dragon-pub-receipt-mobile-bluetooth.git`

For the existing local clone:

```powershell
git add .
git commit -m "Update Dragon Pub receipt layout"
git push origin main
```

## Vercel deployment

Import the GitHub repository into Vercel with:
- Framework: Vite
- Root Directory: `./`
- Install Command: `npm install`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variables: none required

GitHub Actions runs `npm test` and `npm run build` on pushes and pull requests. Vercel Git integration deploys pushes to the configured production branch.

## Receipt design

The heading is three centered lines: Dragon Pub / Chinese / Restaurant. The receipt text uses a Roboto Condensed webfont. The layout includes spacing after the heading and between metadata rows, subtle continuous horizontal rules at section boundaries, a single-line TOTAL row, and Cash / Paid amount / Change rows. Repeating item rows do not each receive their own separator line. The page is designed for 58mm thermal paper.

Roboto Condensed is bundled locally through Fontsource, so the receipt font is consistent across Android, browser print, and Bluetooth bitmap output. See `FONT-NOTICE.md` for licensing details.

## Mobile workflow

On narrow screens, the editor uses a focused Details / Preview workflow. Enter receipt data in Details and use the fixed bottom Generate action. Preview provides Edit, Print, and BT Print actions.

## Bluetooth printing

The app captures the rendered receipt preview and converts it to a 384-dot monochrome ESC/POS raster image. It sends that image through Web Bluetooth using the BLE service/characteristic UUIDs supplied for the original printer. The printer must support the BLE GATT service/characteristic and ESC/POS `GS v 0` raster command. Use Android Chrome over HTTPS; Web Bluetooth is not supported in iOS Safari. A physical print test is required for each printer model.

## Limitations

- Receipt data is not stored in a database.
- Receipt number and receipt fields are user-editable, not generated from a server-side sequence.
- Printer compatibility depends on its BLE and ESC/POS support.
- This source archive does not include `package-lock.json`; running `npm install` creates or updates it for the local environment.


## Receipt heading font (v1.3.3)

The three-line Dragon Pub heading uses TeX Gyre Bonum Bold, a Bookman-derived family based on URW Bookman L. It is loaded from the CDNFonts stylesheet; no Bookman font file needs to be supplied locally. The receipt renderer waits for that font before generating the Bluetooth bitmap. Internet access is required to load the heading font. See `FONT-NOTICE.md`.


## Version 1.3.4
- Slightly increased vertical spacing between receipt metadata rows.
- Slightly reduced the gap between the phone number and the receipt metadata block.


## Receipt layout update (1.3.5)
Reduced the requested vertical gaps around the address, phone/metadata, item section, item count, total, and payment sections. Receipt body text is 13.5px; TOTAL is 15px. The three-line restaurant heading is unchanged.


## Version 1.3.6 — TOTAL, faster ESC/POS transfer, Fun Print export
- Increase TOTAL font size by 1px only (15px to 16px). All other receipt font sizes remain unchanged.
- Standard ESC/POS BLE writes now use conservative 20-byte packets, with an 8ms pacing interval only for write-without-response. The old 15-byte + 50ms pacing imposed a very low transfer rate.
- Added a **Save for Fun Print** action that exports the receipt preview as a 384-dot PNG, shares it where supported, or downloads it for import into Fun Print / Funny Print.
- Important: LX-D02 / BH-01 is listed in community printer references as a proprietary Funny-LX protocol family rather than generic ESC/POS. This app therefore uses the image-import workflow for that model; its direct proprietary BLE authorization/transport protocol is not implemented here. ESC/POS Bluetooth remains for standard ESC/POS-compatible printers only.
